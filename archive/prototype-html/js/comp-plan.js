function personPlanTasks(name, planId) {
  return PERSON_TASKS.filter((t) => t.person === name && (!planId || t.planId === planId));
}

function personPlanProgress(name, planId) {
  const rows = personPlanTasks(name, planId);
  if (!rows.length) return "0/0";
  const done = rows.filter((t) => t.status === "已完成" || t.status === "免修").length;
  return done + "/" + rows.length;
}

function instRate(inst) {
  const people = tplPeople(inst);
  if (!people.length) return 0;
  let ok = 0;
  people.forEach((p) => {
    const rows = personPlanTasks(p.name, inst.id);
    if (rows.length && rows.every((t) => t.status === "已完成" || t.status === "免修")) ok += 1;
  });
  return Math.round(ok / people.length * 100);
}

function instOverdueN(inst) {
  return PERSON_TASKS.filter((t) => t.planId === inst.id && t.status === "逾期").length;
}

function instPendingReview(inst) {
  let n = 0;
  tplPaperIds(inst).forEach((pid) => {
    sessionsForTplPaper(inst, pid).forEach((ex) => {
      n += (ex.rows || []).filter((r) => rowNeedsReview(ex, r)).length;
    });
  });
  return n;
}

function taskHref(t) {
  if (t.type === "理论考试" || t.type === "综合考试") {
    const inst = planInstById(t.planId);
    const sess = inst ? sessionsForTplPaper(inst, t.objectId)[0] : null;
    return sess ? "#/exam?sid=" + sess.id : "#/learn?tab=exam";
  }
  if (t.type === "SOP实训") return "#/sim/" + t.objectId;
  if (t.objectId) return "#/course/" + t.objectId;
  return "#/learn";
}

function itemNameOf(id) {
  const it = compItemById(id);
  return it ? itemDisplayName(it) : "—";
}

function bumpVer(v) {
  const m = String(v || "v1.0").match(/^v?(\d+)\.(\d+)$/);
  if (!m) return "v1.1";
  return "v" + m[1] + "." + (Number(m[2]) + 1);
}

function nowStamp() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + " "
    + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

function instListRow(t) {
  const def = instDef(t);
  const overdue = instOverdueN(t);
  return `<tr>
    <td>${esc(t.title)}</td>
    <td>${esc(def ? def.title : "—")}</td>
    <td class="num">${esc(t.batch || "—")}</td>
    <td>${esc(t.post)}</td>
    <td class="num">${tplPeople(t).length}</td>
    <td class="num">${t.start || "—"} – ${t.end || "—"}</td>
    <td class="num">${instRate(t)}%</td>
    <td class="num">${overdue ? `<a class="btn-link" href="#/admin/plan/${t.id}">${overdue}</a>` : "0"}</td>
    <td>${statusTag(t.status)}</td>
    <td class="col-act"><a class="btn btn-sm" href="#/admin/plan/${t.id}">详情</a></td>
  </tr>`;
}

function pagePlan() {
  const overSel = parseHash().q.overdue === "1" ? "有逾期" : "";
  shell("plan", crumb(["培训计划", "培训安排"]), `
    ${filterBar(
      filterSelect("f-type", "培训类型", PLAN_KIND_OPTS) +
      filterSelect("f-post", "岗位", uniqVals(PLAN_INSTANCES, "post")) +
      filterSelect("f-status", "状态", INST_STATUS_OPTS) +
      filterSelect("f-over", "逾期", ["有逾期"], overSel) +
      filterSearch("f-q", "名称", "计划 / 批次"),
      `<a class="btn btn-primary" href="#/admin/plan/new">新建安排</a>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>计划名称</th><th>关联方案</th><th>批次</th><th>岗位</th><th>人数</th><th>起止</th><th>完成率</th><th>逾期</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody id="tpl-body">${PLAN_INSTANCES.map(instListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(["f-type", "f-post", "f-status", "f-over", "f-q"], (vals) => {
    const list = PLAN_INSTANCES.filter((t) => {
      if (!hitAll(vals["f-type"]) && planKindOf(t) !== vals["f-type"]) return false;
      if (!hitAll(vals["f-post"]) && t.post !== vals["f-post"]) return false;
      if (!hitAll(vals["f-status"]) && t.status !== vals["f-status"]) return false;
      if (vals["f-over"] === "有逾期" && !instOverdueN(t)) return false;
      return hitKw(vals["f-q"], [t.title, t.batch, t.post, (instDef(t) || {}).title]);
    });
    const body = document.getElementById("tpl-body");
    if (body) body.innerHTML = list.length ? list.map(instListRow).join("") : emptyRow(10);
  });
}

function validateInstance(inst) {
  const issues = [];
  const def = instDef(inst);
  const model = modelOfPlan(inst);
  if (model) {
    const required = compItemsOf(model.id);
    const covered = {};
    tplTaskList(inst).forEach((t) => { if (t.itemId) covered[t.itemId] = true; });
    required.forEach((i) => {
      if (!covered[i.id]) issues.push({ level: "block", text: "必修能力项未覆盖：" + i.name });
    });
  }
  const seen = {};
  tplTaskList(inst).forEach((t) => {
    const k = t.type + ":" + t.objectId;
    if (seen[k]) issues.push({ level: "warn", text: "重复任务：" + taskObjectTitle(t.type, t.objectId) });
    seen[k] = true;
  });
  if (def && def.kind !== "专项") {
    tplPaperIds(inst).forEach((pid) => {
      EXAM_SESSIONS.forEach((ex) => {
        if (ex.paperId !== pid || examWindowOpen(ex) || ex.cancelled) return;
        const end = parsePlanTime(ex.end || "");
        const planEnd = parsePlanTime((inst.end || "") + " 23:59");
        if (Number.isFinite(end) && Number.isFinite(planEnd) && end > planEnd) {
          issues.push({ level: "warn", text: "统考「" + ex.title + "」结束晚于计划期限，不计入达标" });
        }
      });
    });
  }
  return issues;
}

function snapshotOf(inst) {
  const def = instDef(inst);
  const model = modelOfPlan(inst);
  const courses = {};
  tplCourseIds(inst).forEach((id) => {
    const c = TEACH_COURSES.find((x) => x.id === id);
    courses[id] = c ? c.ver : "";
  });
  const papers = {};
  tplPaperIds(inst).forEach((id) => {
    const p = paperById(id);
    papers[id] = p ? (p.ver || p.status) : "";
  });
  return {
    modelId: model ? model.id : "",
    modelVer: model ? model.ver : "",
    tplVer: def ? def.ver : "",
    courses,
    papers,
    at: nowStamp()
  };
}

function seedPersonTasks(inst) {
  const tasks = tplTaskList(inst);
  const due = inst.end || addDaysYmd(instDueDays(inst));
  tplPeople(inst).forEach((p) => {
    tasks.forEach((tt) => {
      if (PERSON_TASKS.some((x) => x.planId === inst.id && x.person === p.name && x.tplTaskId === tt.id)) return;
      const same = PERSON_TASKS.filter((x) => x.person === p.name && x.objectId === tt.objectId && x.type === tt.type);
      const allowWaive = !!inst.allowWaive;
      const doneSame = allowWaive ? same.find((x) => x.status === "已完成" || x.status === "免修") : null;
      const inProg = same.find((x) => x.status === "进行中" || x.status === "逾期");
      if (inProg && due && inProg.due && due < inProg.due) inProg.due = due;
      const examHit = same.find((x) => x.scoreRef);
      const waiveNote = allowWaive && doneSame ? (doneSame.waiveReason || "沿用已通过成绩") : "";
      PERSON_TASKS.push({
        id: "pt-" + Date.now() + "-" + Math.random().toString(16).slice(2, 6),
        person: p.name,
        planId: inst.id,
        tplTaskId: tt.id,
        type: tt.type,
        objectId: tt.objectId,
        itemId: tt.itemId,
        countEval: !!tt.countEval,
        status: doneSame ? "免修" : (inProg ? inProg.status : "未开始"),
        progress: doneSame ? 100 : (inProg ? inProg.progress : 0),
        due: inProg && inProg.due && (!due || inProg.due < due) ? inProg.due : due,
        doneAt: doneSame ? doneSame.doneAt : "",
        scoreRef: examHit ? examHit.scoreRef : (doneSame ? doneSame.scoreRef : ""),
        waiveReason: waiveNote || (inProg ? "进行中同一对象已合并，截止取最早" : "")
      });
    });
  });
}

function instTplPreviewHtml(tplId) {
  const def = planTplDefById(tplId);
  if (!def) return `<p class="muted">请选择已发布的培训方案。</p>`;
  const list = tplTaskList(def);
  const courseTypes = ["课程", "SOP实训", "章节测试"];
  const examTypes = ["理论考试", "综合考试"];
  const courseRows = list.filter((t) => courseTypes.indexOf(t.type) >= 0).map((t) => `<tr>
    <td>${esc(t.type)}</td>
    <td>${esc(taskObjectTitle(t.type, t.objectId))}</td>
    <td>${tplTaskRequired(t) ? statusTag("必修") : statusTag("选修")}</td>
    <td class="num">${tplTaskPassLine(t)}</td>
  </tr>`).join("");
  const examRows = list.filter((t) => examTypes.indexOf(t.type) >= 0).map((t) => `<tr>
    <td>${esc(t.type)}</td>
    <td>${esc(taskObjectTitle(t.type, t.objectId))}</td>
    <td>${tplTaskRequired(t) ? statusTag("必修") : statusTag("选修")}</td>
    <td class="num">${tplTaskPassLine(t)}</td>
  </tr>`).join("");
  return `
    <p class="pane-label">方案课程（只读）</p>
    <div class="table-wrap"><table>
      <thead><tr><th>类型</th><th>对象</th><th>属性</th><th>及格线</th></tr></thead>
      <tbody>${courseRows || emptyRow(4)}</tbody>
    </table></div>
  <p class="pane-label" style="margin-top:12px">方案考试（只读）</p>
    <div class="table-wrap"><table>
      <thead><tr><th>类型</th><th>对象</th><th>属性</th><th>及格线</th></tr></thead>
      <tbody>${examRows || emptyRow(4)}</tbody>
    </table></div>`;
}

function pageInstCreate() {
  const tpls = PLAN_TPLS.filter((t) => t.status === "已发布");
  const first = tpls[0];
  const opts = tpls.map((t) => `<option value="${esc(t.id)}">${esc(t.title)} · ${esc(t.post)}</option>`).join("");
  shell("plan", crumb(["培训计划", "新建安排"]), `
      <div class="page-head">
      <div><h2 class="course-focus-title">新建培训安排</h2></div>
      <div>
        <a class="btn" href="#/admin/plan">取消</a>
        <button type="button" class="btn btn-primary" id="inst-ok">创建</button>
      </div>
    </div>
    <div class="plan-form-grid" id="inst-form">
      <label class="field-lab">关联方案<select class="field" id="m-tpl">${opts}</select></label>
      <label class="field-lab">批次<input class="field" id="m-batch" value="${esc(first ? first.post + "-" + todayYmd().slice(0, 7) : "")}"></label>
      <label class="field-lab">开始日期<input class="field" id="m-start" value="${esc(todayYmd())}"></label>
      <label class="field-lab">结束日期<input class="field" id="m-end" value="${esc(addDaysYmd(first ? first.dueDays : 30))}"></label>
      <label class="field-lab">负责人<input class="field" id="m-owner" value="刘管理员"></label>
      <label class="field-lab span-all">名称<input class="field" id="m-title" value="${esc(first ? first.title : "")}"></label>
      <label class="field-lab span-all people-checks"><input type="checkbox" id="m-waive"> 允许免修 <span class="muted">（开启后沿用有效期内已通过的课程/考试成绩）</span></label>
    </div>
    <div id="inst-tpl-preview">${instTplPreviewHtml(first ? first.id : "")}</div>
    <p class="pane-label">发布范围</p>
    <div class="people-checks" id="m-people">${peopleCheckHtml(first ? peopleOnPost(first.post).map((p) => p.name) : [], first ? peopleOnPost(first.post) : PEOPLE)}</div>`);
  const paintInstPreview = () => {
    const el = document.getElementById("inst-tpl-preview");
    if (el) el.innerHTML = instTplPreviewHtml(document.getElementById("m-tpl").value);
  };
  document.getElementById("m-tpl").onchange = () => {
    const def = planTplDefById(document.getElementById("m-tpl").value);
    if (!def) return;
    document.getElementById("m-title").value = def.title;
    document.getElementById("m-end").value = addDaysYmd(def.dueDays);
    document.getElementById("m-people").innerHTML = peopleCheckHtml(peopleOnPost(def.post).map((p) => p.name), peopleOnPost(def.post));
    paintInstPreview();
  };
  paintInstPreview();
  document.getElementById("inst-ok").onclick = () => {
    const def = planTplDefById(document.getElementById("m-tpl").value);
    if (!def) return;
    const people = [];
    document.querySelectorAll("#m-people input[data-name]:checked").forEach((inp) => people.push(inp.getAttribute("data-name")));
    if (!people.length) return;
    const inst = {
      id: "pi-" + Date.now(),
      title: document.getElementById("m-title").value.trim() || def.title,
      tplId: def.id,
      batch: document.getElementById("m-batch").value.trim() || "批次",
      post: def.post,
      peopleNames: people,
      groups: [],
      start: document.getElementById("m-start").value,
      end: document.getElementById("m-end").value,
      owner: document.getElementById("m-owner").value.trim() || "刘管理员",
      allowWaive: !!document.getElementById("m-waive").checked,
      status: "草稿",
      snapshot: snapshotOf({ tplId: def.id, post: def.post })
    };
    PLAN_INSTANCES.unshift(inst);
    go("#/admin/plan/" + inst.id);
  };
}

function pagePlanTemplate(id) {
  const t = planInstById(id);
  if (!t) return go("#/admin/plan");
  const def = instDef(t);
  const model = modelOfPlan(t);
  const issues = validateInstance(t);
  const people = tplPeople(t);
  const qWho = parseHash().q.who || "";
  const issueHtml = issues.length
    ? `<div class="issue-list">${issues.map((x) => `<p class="${x.level === "block" ? "issue-block" : "muted"}">${esc(x.text)}</p>`).join("")}</div>`
    : "";
  const kpis = `<div class="kpi-row kpi-row-6">
    <div class="kpi"><span>参与人数</span><strong class="num">${people.length}</strong></div>
    <div class="kpi"><span>完成率</span><strong class="num">${instRate(t)}%</strong></div>
    <div class="kpi"><span>逾期</span><strong class="num">${instOverdueN(t)}</strong></div>
    <div class="kpi"><span>待批阅</span><strong class="num">${instPendingReview(t)}</strong></div>
    <div class="kpi"><span>状态</span><strong>${esc(t.status)}</strong></div>
    <div class="kpi"><span>方案版本</span><strong class="num">${esc(t.snapshot && t.snapshot.tplVer || (def && def.ver) || "—")}</strong></div>
  </div>`;
  const rows = people.map((p) => {
    const tk = PLAN_TASKS.find((x) => x.tplId === t.id && x.name === p.name);
    const prog = personPlanProgress(p.name, t.id);
    const pts = personPlanTasks(p.name, t.id);
    const cur = pts.find((x) => x.status === "进行中" || x.status === "逾期") || pts.find((x) => x.status === "未开始");
    const st = tk ? tk.status : (pts.every((x) => x.status === "已完成" || x.status === "免修") ? "已完成" : "未开始");
    const open = qWho === p.name;
    const detail = pts.map((x) => `<tr>
      <td>${esc(x.type)}</td>
      <td>${esc(taskObjectTitle(x.type, x.objectId))}</td>
      <td>${esc(itemNameOf(x.itemId))}</td>
      <td>${x.countEval ? statusTag("计入评价") : "<span class=\"muted\">不计入</span>"}</td>
      <td>${statusTag(x.status)}</td>
      <td class="num">${esc(x.doneAt || "—")}</td>
      <td class="num">${esc(x.due)}</td>
    </tr>`).join("");
    return `<tr data-who="${esc(p.name)}" class="plan-person${open ? " is-open" : ""}">
      <td><button type="button" class="btn-link expand-who" data-who="${esc(p.name)}">${esc(p.name)}</button></td>
      <td class="num">${esc(p.account || "—")}</td>
      <td>${esc(p.dept)}</td>
      <td>${esc(p.post)}</td>
      <td class="num">${prog}</td>
      <td>${cur ? esc(taskObjectTitle(cur.type, cur.objectId)) : "—"}</td>
      <td>${statusTag(st)}</td>
      <td class="num">${esc(tk ? tk.due : t.end)}</td>
    </tr>
    <tr class="plan-person-detail${open ? "" : " is-hidden"}" data-for="${esc(p.name)}"><td colspan="8">
      <div class="table-wrap"><table>
        <thead><tr><th>任务类型</th><th>关联对象</th><th>能力项</th><th>计入评价</th><th>状态</th><th>完成</th><th>截止</th></tr></thead>
        <tbody>${detail || emptyRow(7)}</tbody>
      </table></div>
    </td></tr>`;
  }).join("");
  const canPub = t.status === "草稿" || t.status === "待发布";
  const block = issues.some((x) => x.level === "block");
  shell("plan", crumb(["培训计划", t.title]), `
    <div class="page-head">
      <div><h2 class="course-focus-title">${esc(t.title)}</h2></div>
      <div>
        ${planFlagsTags(t)}
        ${statusTag(t.status)}
        ${canPub ? `<button type="button" class="btn btn-primary" id="pub-inst"${block ? " disabled" : ""}>发布</button>` : ""}
        ${t.status === "进行中" ? `<button type="button" class="btn" id="end-inst">结束计划</button>` : ""}
        ${t.status === "已结束" ? `<button type="button" class="btn" id="arch-inst">归档</button>` : ""}
        <button type="button" class="btn" id="remind-inst">提醒</button>
        <button type="button" class="btn" id="export-inst">导出进度</button>
        <a class="btn" href="#/admin/plan">返回</a>
      </div>
    </div>
    ${kpis}
    <dl class="meta-list meta-list--plan">
      <dt>关联方案</dt><dd>${def ? `<a class="btn-link" href="#/admin/templates/${def.id}">${esc(def.title)}</a> · ${esc(def.ver)}` : "—"}</dd>
      <dt>批次</dt><dd class="num">${esc(t.batch || "—")}</dd>
      <dt>岗位</dt><dd>${esc(t.post)}</dd>
      <dt>发布范围</dt><dd class="num">${people.length} 人 · <button type="button" class="btn-link" id="edit-people">编辑名单</button></dd>
      <dt>起止</dt><dd class="num">${esc(t.start || "—")} – ${esc(t.end || "—")}</dd>
      <dt>负责人</dt><dd>${esc(t.owner || "—")}</dd>
      <dt>允许免修</dt><dd>${canPub ? `<label class="people-checks"><input type="checkbox" id="inst-waive"${t.allowWaive ? " checked" : ""}> 开启</label>` : (t.allowWaive ? statusTag("启用") : "关")}</dd>
      <dt>能力模型</dt><dd>${model ? `<a class="btn-link" href="#/admin/comp/model?post=${encodeURIComponent(model.post)}">${esc(model.post)} ${esc(model.ver)}</a>` : "—"}</dd>
      <dt>达标条件</dt><dd>${esc(planPassLabel(t))}</dd>
      <dt>版本快照</dt><dd class="num">${esc((t.snapshot && t.snapshot.at) || "未发布")}</dd>
    </dl>
    ${issueHtml}
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">人员进度</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>姓名</th><th>工号</th><th>部门</th><th>岗位</th><th>任务</th><th>当前任务</th><th>状态</th><th>截止</th></tr></thead>
      <tbody>${rows || emptyRow(8)}</tbody>
    </table></div>`);
  document.querySelectorAll(".expand-who").forEach((btn) => {
    btn.onclick = () => {
      const who = btn.getAttribute("data-who");
      const next = parseHash().q.who === who ? "" : who;
      go("#/admin/plan/" + t.id + (next ? "?who=" + encodeURIComponent(next) : ""));
    };
  });
  const waiveEl = document.getElementById("inst-waive");
  if (waiveEl) waiveEl.onchange = () => { t.allowWaive = waiveEl.checked; };
  const peopleBtn = document.getElementById("edit-people");
  if (peopleBtn) peopleBtn.onclick = () => {
    openPlanPeopleModal(t, () => {
      seedPersonTasks(t);
      ensurePlanExamSessions(t);
      render();
    });
  };
  const pub = document.getElementById("pub-inst");
  if (pub) pub.onclick = () => {
    if (block) return;
    if (!people.length) return openPlanPeopleModal(t, () => render());
    t.snapshot = snapshotOf(t);
    t.status = "进行中";
    generatePlanTasks(t);
    seedPersonTasks(t);
    ensurePlanExamSessions(t);
    pushAudit("培训计划", "发布安排", t.title);
    render();
  };
  const end = document.getElementById("end-inst");
  if (end) end.onclick = () => {
    openModal({ title: "结束计划", body: "<p>进行中任务将保持当前状态，不再下发新任务。</p>", ok: "结束", onOk: () => { t.status = "已结束"; render(); } });
  };
  const arch = document.getElementById("arch-inst");
  if (arch) arch.onclick = () => { t.status = "已归档"; render(); };
  const remind = document.getElementById("remind-inst");
  if (remind) remind.onclick = () => {
    openModal({ title: "提醒", body: `<p>将按培训方案规则提醒本人和主管（提前 ${esc(planRemindLabel(def || t))}）。演示不下发消息。</p>`, ok: "发送", onOk: () => { pushAudit("培训计划", "发送提醒", t.title); } });
  };
  const exp = document.getElementById("export-inst");
  if (exp) exp.onclick = () => {
    openModal({ title: "导出进度", body: `<p>导出 ${people.length} 人任务明细。演示不下载文件。</p>`, ok: "导出", onOk: () => { pushAudit("培训计划", "导出进度", t.title); } });
  };
}

function pagePlanTask(id) {
  const t = planTaskById(id);
  if (!t) return go("#/admin/plan");
  go("#/admin/plan/" + t.tplId + "?who=" + encodeURIComponent(t.name));
}

function tplListRow(t) {
  const n = tplTaskList(t);
  const cN = n.filter((x) => x.type === "课程").length;
  const sN = n.filter((x) => x.type === "SOP实训").length;
  const eN = n.filter((x) => x.type === "理论考试" || x.type === "综合考试").length;
  return `<tr>
    <td>${esc(t.title)}</td>
    <td>${esc(t.post)}</td>
    <td>${statusTag(t.kind)}</td>
    <td class="num">${cN} / ${sN} / ${eN}</td>
    <td class="num">${tplRefCount(t.id)}</td>
    <td class="num">${esc(t.ver)}</td>
    <td>${statusTag(t.status)}</td>
    <td class="num">${esc(t.updatedAt || "—")}</td>
    <td class="col-act"><a class="btn btn-sm" href="#/admin/templates/${t.id}">编辑</a></td>
  </tr>`;
}

function pageTplList() {
  shell("plan", crumb(["培训计划", "培训方案"]), `
    ${filterBar(
      filterSelect("f-post", "岗位", POST_OPTS) +
      filterSelect("f-kind", "培训类型", PLAN_KIND_OPTS) +
      filterSelect("f-status", "状态", TPL_STATUS_OPTS) +
      filterSearch("f-q", "名称", "方案名称"),
      `<a class="btn btn-primary" href="#/admin/templates/new">新建方案</a>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>方案名称</th><th>适用岗位</th><th>培训类型</th><th>课程/实训/考试</th><th>引用次数</th><th>版本</th><th>状态</th><th>最近修改</th><th class="col-act">操作</th></tr></thead>
      <tbody id="def-body">${PLAN_TPLS.map(tplListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(["f-post", "f-kind", "f-status", "f-q"], (vals) => {
    const list = PLAN_TPLS.filter((t) => {
      if (!hitAll(vals["f-post"]) && t.post !== vals["f-post"]) return false;
      if (!hitAll(vals["f-kind"]) && t.kind !== vals["f-kind"]) return false;
      if (!hitAll(vals["f-status"]) && t.status !== vals["f-status"]) return false;
      return hitKw(vals["f-q"], [t.title, t.post, t.kind]);
    });
    const body = document.getElementById("def-body");
    if (body) body.innerHTML = list.length ? list.map(tplListRow).join("") : emptyRow(9);
  });
}

function applyModelTasks(tpl, replace) {
  const model = compModelById(tpl.modelId);
  if (!model) return;
  const gen = tasksFromModel(model.id, tpl.kind !== "专项");
  if (tpl.kind === "专项") gen.forEach((t) => { t.countEval = false; t.locked = false; });
  if (replace) {
    for (let i = TPL_TASKS.length - 1; i >= 0; i -= 1) {
      if (TPL_TASKS[i].tplId === tpl.id) TPL_TASKS.splice(i, 1);
    }
  }
  gen.forEach((t, i) => {
    const item = compItemById(t.itemId);
    if (item && (t.passLine == null || t.passLine === "")) t.passLine = item.threshold || 60;
    t.id = "tt-" + tpl.id + "-" + (i + 1);
    t.tplId = tpl.id;
    t.order = i + 1;
    TPL_TASKS.push(t);
  });
}

function tplTaskTable(tpl) {
  const list = tplTaskList(tpl);
  return list.map((t, i) => {
    const item = compItemById(t.itemId);
    const preOpts = [`<option value="">无</option>`].concat(list.filter((x) => x.id !== t.id).map((x) =>
      `<option value="${esc(x.id)}"${t.preId === x.id ? " selected" : ""}>${esc(taskObjectTitle(x.type, x.objectId))}</option>`
    )).join("");
    const required = tplTaskRequired(t);
    const passCell = required
      ? `<span class="num">${tplTaskPassLine(t)}</span>`
      : `<input class="field num" type="number" min="0" max="100" data-pass="${esc(t.id)}" value="${tplTaskPassLine(t)}" style="width:72px">`;
    return `<tr data-id="${esc(t.id)}">
      <td class="num">${t.order}</td>
      <td>${esc(t.type)}</td>
      <td>${esc(taskObjectTitle(t.type, t.objectId))}</td>
      <td>${esc(item ? itemDisplayName(item) : "—")}</td>
      <td>${required ? statusTag("必修") : statusTag("选修")}</td>
      <td>${passCell}</td>
      <td>${t.countEval ? "是" : "否"}</td>
      <td>${t.locked ? statusTag("已锁定") : `<select class="field" data-pre="${esc(t.id)}">${preOpts}</select>`}</td>
      <td class="col-act">
        ${i ? `<button type="button" class="btn-link" data-up="${esc(t.id)}">上移</button>` : ""}
        ${i < list.length - 1 ? `<button type="button" class="btn-link" data-down="${esc(t.id)}">下移</button>` : ""}
        ${t.locked ? "" : `<button type="button" class="btn-link" data-del="${esc(t.id)}">删除</button>`}
      </td>
    </tr>`;
  }).join("");
}

function pageTplDef(id) {
  const isNew = !id || id === "new";
  let t = isNew ? {
    id: "ptpl-" + Date.now(),
    title: "",
    post: POST_OPTS[0],
    kind: "入职",
    modelId: (compModelByPost(POST_OPTS[0]) || {}).id,
    modelVer: (compModelByPost(POST_OPTS[0]) || {}).ver,
    ver: "v1.0",
    status: "草稿",
    desc: "",
    dueMode: "days",
    dueDays: 30,
    remindDays: [7, 3, 1],
    overdueRemind: true,
    updatedAt: nowStamp()
  } : planTplDefById(id);
  if (!t) return go("#/admin/templates");
  if (isNew && !planTplDefById(t.id)) {
    PLAN_TPLS.unshift(t);
    applyModelTasks(t, true);
    go("#/admin/templates/" + t.id);
    return;
  }
  const model = compModelById(t.modelId);
  const posts = POST_OPTS.map((p) => `<option${t.post === p ? " selected" : ""}>${p}</option>`).join("");
  const published = t.status === "已发布";
  shell("plan", crumb(["培训计划", "培训方案", t.title || "新建"]), `
      <div class="page-head">
      <div><h2 class="course-focus-title">${esc(t.title || "未命名方案")}</h2></div>
      <div>
        ${statusTag(t.status)}
        ${statusTag(t.ver)}
        ${t.status === "草稿" ? `<button type="button" class="btn btn-primary" id="tpl-pub">发布</button>` : ""}
        ${published ? `<button type="button" class="btn" id="tpl-bump">复制为新版本</button>` : ""}
        ${published ? `<button type="button" class="btn" id="tpl-stop">停用</button>` : ""}
        <button type="button" class="btn" id="tpl-save">保存</button>
        <a class="btn" href="#/admin/templates">返回</a>
      </div>
    </div>
    <div class="plan-form-grid">
      <label class="field-lab">方案名称<input class="field" id="m-title" value="${esc(t.title)}"></label>
      <label class="field-lab">适用岗位<select class="field" id="m-post">${posts}</select></label>
      <label class="field-lab">完成时限（天）<input class="field" id="m-days" value="${t.dueDays}"></label>
      <label class="field-lab span-all">说明<input class="field" id="m-desc" value="${esc(t.desc || "")}"></label>
    </div>
    <p class="pane-label">达标条件</p>
    <p>${model ? `引用 <a class="btn-link" href="#/admin/comp/model?post=${encodeURIComponent(model.post)}">${esc(model.post)} 能力模型 ${esc(model.ver)}</a>。模型项为<strong>必修</strong>，及格线随模型；可自由添加<strong>选修</strong>课程/考试并自填及格线。` : "请先发布该岗位能力模型。"}</p>
    <div class="pane-label-row"><p class="pane-label">任务清单</p>
      <button type="button" class="btn" id="tpl-extra">添加选修任务</button>
      <button type="button" class="btn" id="tpl-regen">从能力模型重新生成</button>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>#</th><th>类型</th><th>对象</th><th>能力项</th><th>属性</th><th>及格线</th><th>计入评价</th><th>前置任务</th><th class="col-act">操作</th></tr></thead>
      <tbody id="tpl-tasks">${tplTaskTable(t) || emptyRow(9)}</tbody>
    </table></div>
    <p class="muted" style="margin-top:8px">提醒：提前 ${(t.remindDays || []).join("/") || "关"} 天；逾期提醒 ${t.overdueRemind ? "开" : "关"}。已发布方案改内容需升版本，在途安排不随改版变化。</p>`);
  const saveFields = () => {
    t.title = document.getElementById("m-title").value.trim() || t.title;
    t.post = document.getElementById("m-post").value;
    t.dueDays = Number(document.getElementById("m-days").value) || 30;
    t.desc = document.getElementById("m-desc").value.trim();
    t.updatedAt = nowStamp();
    const m = compModelByPost(t.post);
    if (m) { t.modelId = m.id; t.modelVer = m.ver; }
  };
  const bindTasks = () => {
    document.querySelectorAll("[data-up]").forEach((btn) => {
      btn.onclick = () => {
        const list = tplTaskList(t);
        const i = list.findIndex((x) => x.id === btn.getAttribute("data-up"));
        if (i < 1) return;
        const a = list[i - 1].order;
        list[i - 1].order = list[i].order;
        list[i].order = a;
        render();
      };
    });
    document.querySelectorAll("[data-down]").forEach((btn) => {
      btn.onclick = () => {
        const list = tplTaskList(t);
        const i = list.findIndex((x) => x.id === btn.getAttribute("data-down"));
        if (i < 0 || i >= list.length - 1) return;
        const a = list[i + 1].order;
        list[i + 1].order = list[i].order;
        list[i].order = a;
        render();
      };
    });
    document.querySelectorAll("[data-del]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-del");
        const row = TPL_TASKS.find((x) => x.id === id);
        if (row && !row.locked) {
          TPL_TASKS.splice(TPL_TASKS.indexOf(row), 1);
          render();
        }
      };
    });
    document.querySelectorAll("[data-pre]").forEach((sel) => {
      sel.onchange = () => {
        const row = TPL_TASKS.find((x) => x.id === sel.getAttribute("data-pre"));
        if (row) row.preId = sel.value;
      };
    });
    document.querySelectorAll("[data-pass]").forEach((inp) => {
      inp.onchange = () => {
        const row = TPL_TASKS.find((x) => x.id === inp.getAttribute("data-pass"));
        if (row && !row.itemId) row.passLine = Number(inp.value) || 60;
      };
    });
  };
  bindTasks();
  document.getElementById("tpl-save").onclick = () => { saveFields(); render(); };
  const extra = document.getElementById("tpl-extra");
  if (extra) extra.onclick = () => {
    const courseOpts = TEACH_COURSES.map((c) => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join("");
    const paperOpts = publishedPapers().map((p) => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join("");
    const typeOpts = TASK_TYPE_OPTS.map((k) => `<option>${k}</option>`).join("");
    openModal({
      title: "添加选修任务",
      body: `<div class="plan-form-grid">
        <label class="field-lab">类型<select class="field" id="m-type">${typeOpts}</select></label>
        <label class="field-lab">课程 / SOP<select class="field" id="m-c">${courseOpts}</select></label>
        <label class="field-lab">试卷<select class="field" id="m-p">${paperOpts}</select></label>
        <label class="field-lab">及格线<input class="field num" id="m-pass" value="60"></label>
      </div>
      <p class="muted">选修项可自行选择课程或考试并填写及格线，不计入岗位能力评价。</p>`,
      onOk: (dlg) => {
        const type = dlg.querySelector("#m-type").value;
        const objectId = (type === "理论考试" || type === "综合考试") ? dlg.querySelector("#m-p").value : dlg.querySelector("#m-c").value;
        if (!objectId) return false;
        const list = tplTaskList(t);
        TPL_TASKS.push({
          id: "tt-" + t.id + "-" + Date.now(),
          tplId: t.id,
          type,
          objectId,
          itemId: "",
          countEval: false,
          locked: false,
          passLine: Number(dlg.querySelector("#m-pass").value) || 60,
          order: (list.length ? list[list.length - 1].order : 0) + 1,
          preId: ""
        });
        t.updatedAt = nowStamp();
        render();
      }
    });
  };
  const regen = document.getElementById("tpl-regen");
  if (regen) regen.onclick = () => {
    saveFields();
    applyModelTasks(t, true);
    render();
  };
  document.getElementById("m-post").onchange = () => {
    saveFields();
    applyModelTasks(t, true);
    render();
  };
  const pub = document.getElementById("tpl-pub");
  if (pub) pub.onclick = () => { saveFields(); t.status = "已发布"; pushAudit("培训计划", "发布方案", t.title); render(); };
  const bump = document.getElementById("tpl-bump");
  if (bump) bump.onclick = () => {
    saveFields();
    const copy = JSON.parse(JSON.stringify(t));
    copy.id = "ptpl-" + Date.now();
    copy.ver = bumpVer(t.ver);
    copy.status = "草稿";
    copy.title = t.title;
    copy.updatedAt = nowStamp();
    PLAN_TPLS.unshift(copy);
    tplTaskList(t).forEach((row, i) => {
      TPL_TASKS.push(Object.assign({}, row, { id: "tt-" + copy.id + "-" + (i + 1), tplId: copy.id }));
    });
    go("#/admin/templates/" + copy.id);
  };
  const stop = document.getElementById("tpl-stop");
  if (stop) stop.onclick = () => { t.status = "停用"; t.updatedAt = nowStamp(); render(); };
}

function itemRowKind(it) {
  return itemKindOf(it) === "考试" ? "考试" : "课程";
}

function itemTypeLabel(it) {
  const id = itemObjectId(it);
  if (itemRowKind(it) === "考试") {
    const p = paperById(id);
    return p ? p.kind : "理论";
  }
  const c = TEACH_COURSES.find((x) => x.id === id);
  return c ? c.type : "课程";
}

function modelItemRows(items, kind) {
  const list = items.filter((it) => itemRowKind(it) === kind);
  const nameTh = kind === "考试" ? "试卷" : "课程";
  const typeTh = kind === "考试" ? "卷种" : "课型";
  if (!list.length) return `<p class="pane-label">${esc(kind)}</p><p class="muted">暂无</p>`;
  return `<p class="pane-label">${esc(kind)}</p>
    <div class="table-wrap"><table>
      <thead><tr><th>${nameTh}</th><th>${typeTh}</th><th>权重</th><th>及格线</th><th>有效期</th><th class="col-act">操作</th></tr></thead>
      <tbody>${list.map((it) => `<tr>
        <td>${esc(itemDisplayName(it))}</td>
        <td>${esc(itemTypeLabel(it))}</td>
        <td class="num">${it.weight}%</td>
        <td class="num">${it.threshold}</td>
        <td class="num">${it.validMonths} 月</td>
        <td class="col-act">
          <button type="button" class="btn-link" data-item="${esc(it.id)}">编辑</button>
          <button type="button" class="btn-link" data-rm-item="${esc(it.id)}">删除</button>
        </td>
      </tr>`).join("")}</tbody>
    </table></div>`;
}

function pageCompModel() {
  const qPost = parseHash().q.post || POST_OPTS[0];
  const model = COMPETENCY_MODELS.find((m) => m.post === qPost) || COMPETENCY_MODELS[0];
  const items = compItemsOf(model.id);
  const tabs = POST_OPTS.map((p) => `<a class="board-tab${p === model.post ? " is-active" : ""}" href="#/admin/comp/model?post=${encodeURIComponent(p)}">${esc(p)}</a>`).join("");
  shell("comp", crumb(["岗位能力评价", "能力模型"]), `
    <div class="page-head">
      <div><h2 class="course-focus-title">${esc(model.post)}岗位能力模型</h2></div>
      <div>
        ${statusTag(model.status)}
        <span class="num muted">${esc(model.ver)}</span>
        ${model.status === "草稿" ? `<button type="button" class="btn btn-primary" id="pub-model">发布</button>` : ""}
        <button type="button" class="btn" id="recalc-model">按新版本重算</button>
        <button type="button" class="btn" id="add-course">新增课程</button>
        <button type="button" class="btn" id="add-exam">新增考试</button>
      </div>
    </div>
    <nav class="board-tabs" aria-label="岗位">${tabs}</nav>
    ${modelItemRows(items, "课程")}
    ${modelItemRows(items, "考试")}`);
  const openItem = (it, isNew, kind) => {
    const k = kind || itemRowKind(it);
    const objectId = itemObjectId(it);
    const opts = k === "考试"
      ? PAPERS.map((p) => `<option value="${esc(p.id)}"${objectId === p.id ? " selected" : ""}>${esc(p.title)}</option>`).join("")
      : TEACH_COURSES.map((c) => `<option value="${esc(c.id)}"${objectId === c.id ? " selected" : ""}>${esc(c.title)}</option>`).join("");
    openModal({
      title: isNew ? (k === "考试" ? "新增考试" : "新增课程") : (k === "考试" ? "编辑考试" : "编辑课程"),
      klass: "modal-plan",
      body: `<div class="plan-form-grid">
        <label class="field-lab">${k === "考试" ? "试卷" : "课程"}<select class="field" id="m-obj">${opts}</select></label>
        <label class="field-lab">权重<input class="field" id="m-w" value="${it.weight || 20}"></label>
        <label class="field-lab">及格线<input class="field num" id="m-th" value="${it.threshold || 60}"></label>
        <label class="field-lab">有效期（月）<input class="field" id="m-vm" value="${it.validMonths || 12}"></label>
      </div>`,
      onOk: (dlg) => {
        const oid = dlg.querySelector("#m-obj").value;
        if (!oid) return false;
        const dup = COMPETENCY_ITEMS.find((x) => x.modelId === model.id && x.id !== it.id && itemRowKind(x) === k && itemObjectId(x) === oid);
        if (dup) return false;
        it.kind = k;
        it.objectId = oid;
        it.judge = "必达";
        it.weight = Number(dlg.querySelector("#m-w").value) || 20;
        it.threshold = Number(dlg.querySelector("#m-th").value) || 60;
        it.validMonths = Number(dlg.querySelector("#m-vm").value) || 12;
        it.links = [itemLinkOf(it)];
        it.name = itemDisplayName(it);
        if (isNew) {
          it.id = "ci-" + Date.now();
          it.modelId = model.id;
          COMPETENCY_ITEMS.push(it);
        }
        render();
      }
    });
  };
  document.querySelectorAll("[data-item]").forEach((btn) => {
    btn.onclick = () => openItem(compItemById(btn.getAttribute("data-item")), false);
  });
  document.querySelectorAll("[data-rm-item]").forEach((btn) => {
    btn.onclick = () => {
      const row = COMPETENCY_ITEMS.find((x) => x.id === btn.getAttribute("data-rm-item"));
      if (row) COMPETENCY_ITEMS.splice(COMPETENCY_ITEMS.indexOf(row), 1);
      render();
    };
  });
  document.getElementById("add-course").onclick = () => openItem({ kind: "课程", objectId: "", judge: "必达", weight: 20, threshold: 60, validMonths: 12, links: [] }, true, "课程");
  document.getElementById("add-exam").onclick = () => openItem({ kind: "考试", objectId: "", judge: "必达", weight: 20, threshold: 60, validMonths: 12, links: [] }, true, "考试");
  const pubM = document.getElementById("pub-model");
  if (pubM) pubM.onclick = () => { model.status = "已发布"; model.updatedAt = nowStamp(); pushAudit("岗位能力评价", "发布模型", model.post); render(); };
  const recalc = document.getElementById("recalc-model");
  if (recalc) recalc.onclick = () => recalcEvalPlaceholder(model);
}

function recalcEvalPlaceholder(model) {
  EVAL_RESULTS.forEach((e) => {
    if (model && e.modelId && e.modelId !== model.id) return;
    e.at = todayYmd();
  });
  pushAudit("岗位能力评价", "按新版本重算", model ? model.post + " " + model.ver : "全部");
  render();
}

function evalOf(name) {
  return EVAL_RESULTS.find((e) => e.person === name);
}

function evalRowOfPerson(p) {
  const e = evalOf(p.name);
  if (e) return e;
  const model = compModelByPost(p.post);
  const allN = model ? compItemsOf(model.id).length : 0;
  return { person: p.name, post: p.post, postStatus: "未评价", okN: 0, allN, gaps: [], at: "", review: "" };
}

function isEvalException(e) {
  if (!e) return true;
  if (e.postStatus === "合格") return (e.gaps || []).length > 0;
  return true;
}

function exceptEvalRow(e) {
  return `<tr>
    <td><a class="btn-link" href="#/admin/comp/people/${encodeURIComponent(e.person)}">${esc(e.person)}</a></td>
    <td>${esc(e.post)}</td>
    <td class="num">${e.okN} / ${e.allN}</td>
    <td>${statusTag(e.postStatus)}</td>
    <td>${esc((e.gaps || []).join("、") || "—")}</td>
    <td class="num">${esc(e.at || "—")}</td>
    <td class="col-act">
      <button type="button" class="btn-link" data-rev="${esc(e.person)}">复核</button>
    </td>
  </tr>`;
}

function bindEvalReview() {
  document.querySelectorAll("[data-rev]").forEach((btn) => {
    btn.onclick = () => {
      const e = evalOf(btn.getAttribute("data-rev"));
      if (!e) return;
      openModal({
        title: "评价复核",
        body: `<p>${esc(e.person)} · ${esc(e.post)} · ${statusTag(e.postStatus)}</p>
          <label class="field-lab">复核意见<textarea class="field paper-area" id="m-rev">${esc(e.review || "")}</textarea></label>`,
        onOk: (dlg) => {
          e.review = dlg.querySelector("#m-rev").value.trim();
          e.reviewer = (user() || {}).name || "刘管理员";
          e.at = e.at || todayYmd();
          pushAudit("岗位能力评价", "复核", e.person);
          render();
        }
      });
    };
  });
}

function pageCompPeople() {
  const q = parseHash().q;
  const tab = q.tab === "except" ? "except" : "all";
  const stSel = q.st || "";
  const tabs = `<nav class="board-tabs" aria-label="档案视图">
    <a class="board-tab${tab === "all" ? " is-active" : ""}" href="#/admin/comp/people">全员</a>
    <a class="board-tab${tab === "except" ? " is-active" : ""}" href="#/admin/comp/people?tab=except">待评价异常</a>
  </nav>`;
  if (tab === "except") {
    const exceptRows = PEOPLE.filter((p) => isEvalException(evalRowOfPerson(p))).map((p) => exceptEvalRow(evalRowOfPerson(p))).join("");
    shell("comp", crumb(["岗位能力评价", "人员能力档案"]), `
      ${tabs}
      ${filterBar(
        filterSelect("f-post", "岗位", POST_OPTS) +
        filterSelect("f-st", "岗位状态", ["合格", "不合格", "复训中", "未评价", "已过期"], stSel) +
        filterSearch("f-q", "人员", "姓名"),
        `<button type="button" class="btn" id="recalc-eval">按新版本重算</button>`
      )}
      <div class="table-wrap"><table>
        <thead><tr><th>人员</th><th>岗位</th><th>能力项</th><th>岗位状态</th><th>缺口</th><th>评价时间</th><th class="col-act">操作</th></tr></thead>
        <tbody id="cp-body">${exceptRows || emptyRow(7)}</tbody>
      </table></div>`);
    bindFilterBar(["f-post", "f-st", "f-q"], paintExceptPeople);
    bindEvalReview();
    const rec = document.getElementById("recalc-eval");
    if (rec) rec.onclick = () => recalcEvalPlaceholder();
    if (stSel) paintExceptPeople({ "f-post": "全部", "f-st": stSel, "f-q": "" });
    return;
  }
  const rows = PEOPLE.map((p) => {
    const e = evalOf(p.name);
    const rt = COURSE_RETRAINS.some((r) => r.name === p.name && r.status === "复训中");
    return `<tr>
      <td>${esc(p.name)}</td>
      <td class="num">${esc(p.account)}</td>
      <td>${esc(p.dept)}</td>
      <td>${esc(p.post)}</td>
      <td>${e ? statusTag(e.postStatus) : statusTag("未评价")}</td>
      <td class="num">${e ? e.okN + " / " + e.allN : "—"}</td>
      <td class="num">${esc(e && e.at || "—")}</td>
      <td>${rt ? statusTag("复训中") : "—"}</td>
      <td class="col-act"><a class="btn btn-sm" href="#/admin/comp/people/${encodeURIComponent(p.name)}">详情</a></td>
    </tr>`;
  }).join("");
  shell("comp", crumb(["岗位能力评价", "人员能力档案"]), `
    ${tabs}
    ${filterBar(
      filterSelect("f-post", "岗位", POST_OPTS) +
      filterSelect("f-dept", "部门", deptNames()) +
      filterSearch("f-q", "人员", "姓名 / 工号"),
      ""
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>姓名</th><th>工号</th><th>部门</th><th>岗位</th><th>岗位合格</th><th>能力项</th><th>最近评价</th><th>复训</th><th class="col-act">操作</th></tr></thead>
      <tbody id="cp-body">${rows}</tbody>
    </table></div>`);
  bindFilterBar(["f-post", "f-dept", "f-q"], paintAllPeople);
}

function paintExceptPeople(vals) {
  const list = PEOPLE.filter((p) => {
    const e = evalRowOfPerson(p);
    if (!isEvalException(e)) return false;
    if (!hitAll(vals["f-post"]) && p.post !== vals["f-post"]) return false;
    if (!hitAll(vals["f-st"]) && e.postStatus !== vals["f-st"]) return false;
    return hitKw(vals["f-q"], [p.name, p.post, p.dept]);
  });
  const body = document.getElementById("cp-body");
  if (!body) return;
  body.innerHTML = list.length ? list.map((p) => exceptEvalRow(evalRowOfPerson(p))).join("") : emptyRow(7);
  bindEvalReview();
}

function paintAllPeople(vals) {
  const list = PEOPLE.filter((p) => {
    if (!hitAll(vals["f-post"]) && p.post !== vals["f-post"]) return false;
    if (!hitAll(vals["f-dept"]) && p.dept !== vals["f-dept"]) return false;
    return hitKw(vals["f-q"], [p.name, p.account, p.dept, p.post]);
  });
  const body = document.getElementById("cp-body");
  if (!body) return;
  body.innerHTML = list.length ? list.map((p) => {
    const e = evalOf(p.name);
    const rt = COURSE_RETRAINS.some((r) => r.name === p.name && r.status === "复训中");
    return `<tr>
      <td>${esc(p.name)}</td>
      <td class="num">${esc(p.account)}</td>
      <td>${esc(p.dept)}</td>
      <td>${esc(p.post)}</td>
      <td>${e ? statusTag(e.postStatus) : statusTag("未评价")}</td>
      <td class="num">${e ? e.okN + " / " + e.allN : "—"}</td>
      <td class="num">${esc(e && e.at || "—")}</td>
      <td>${rt ? statusTag("复训中") : "—"}</td>
      <td class="col-act"><a class="btn btn-sm" href="#/admin/comp/people/${encodeURIComponent(p.name)}">详情</a></td>
    </tr>`;
  }).join("") : emptyRow(9);
}

function radarHtml(items, e) {
  const ok = e ? e.okN / Math.max(e.allN, 1) : 0;
  return items.map((it) => {
    const label = itemDisplayName(it);
    const pass = e && (e.gaps || []).indexOf(label) < 0 && e.postStatus !== "未评价";
    const pct = pass ? 100 : (e && e.postStatus === "复训中" ? 40 : 8);
    return `<div class="task-row"><span>${esc(label)}</span><div class="task-bar" aria-hidden="true"><i style="width:${pct}%"></i></div><span class="num">${it.weight}%</span></div>`;
  }).join("") + `<p class="muted">能力雷达占位 · 完成度 ${Math.round(ok * 100)}%</p>`;
}

function pageCompPerson(name) {
  const p = PEOPLE.find((x) => x.name === name);
  if (!p) return go("#/admin/comp/people");
  const e = evalOf(name);
  const model = compModelByPost(p.post);
  const items = model ? compItemsOf(model.id) : [];
  const tasks = personPlanTasks(name);
  const exams = personExams(name);
  const rts = retrainsOf(name);
  const taskRows = tasks.map((t) => {
    const inst = planInstById(t.planId);
    return `<tr>
      <td>${esc(inst ? inst.title : t.planId)}</td>
      <td>${esc(t.type)}</td>
      <td>${esc(taskObjectTitle(t.type, t.objectId))}</td>
      <td>${esc(itemNameOf(t.itemId))}</td>
      <td>${t.countEval ? "是" : "否"}</td>
      <td>${statusTag(t.status)}</td>
      <td class="num">${esc(t.due)}</td>
    </tr>`;
  }).join("");
  shell("comp", crumb(["岗位能力评价", "人员能力档案", name]), `
    <div class="page-head">
      <div><h2 class="course-focus-title">${esc(p.name)}</h2></div>
      <div>
        ${e ? statusTag(e.postStatus) : statusTag("未评价")}
        <a class="btn" href="#/admin/people/who/${encodeURIComponent(p.name)}">组织档案</a>
        <a class="btn" href="#/admin/comp/people">返回</a>
      </div>
    </div>
    <dl class="meta-list meta-list--plan">
      <dt>工号</dt><dd class="num">${esc(p.account)}</dd>
      <dt>部门</dt><dd>${esc(p.dept)}</dd>
      <dt>岗位</dt><dd>${esc(p.post)}</dd>
      <dt>模型</dt><dd>${model ? esc(model.ver) : "—"}</dd>
      <dt>岗位状态</dt><dd>${e ? statusTag(e.postStatus) : "—"}</dd>
      <dt>缺口</dt><dd>${esc(e && e.gaps && e.gaps.length ? e.gaps.join("、") : "无")}</dd>
      <dt>复核</dt><dd>${esc(e && e.review || "—")}</dd>
    </dl>
    <div class="split-2 stat-split" style="margin-top:16px">
      <section class="panel"><h3>能力项</h3><div class="panel-body comp-radar">${radarHtml(items, e)}</div></section>
      <section class="panel"><h3>当前任务</h3><div class="panel-body">
        <div class="table-wrap"><table class="table-dense">
          <thead><tr><th>来源计划</th><th>类型</th><th>对象</th><th>能力项</th><th>计入</th><th>状态</th><th>截止</th></tr></thead>
          <tbody>${taskRows || emptyRow(7)}</tbody>
        </table></div>
      </div></section>
    </div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">证据快照</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>类型</th><th>对象</th><th>能力项</th><th>成绩/进度</th><th>完成</th></tr></thead>
      <tbody>${tasks.map((t) => `<tr>
        <td>${esc(t.type)}</td>
        <td>${esc(taskObjectTitle(t.type, t.objectId))}</td>
        <td>${esc(itemNameOf(t.itemId))}</td>
        <td class="num">${t.scoreRef || t.progress + "%"}</td>
        <td class="num">${esc(t.doneAt || t.waiveReason || "—")}</td>
      </tr>`).join("") || emptyRow(5)}</tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">考试成绩</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>场次</th><th>类型</th><th>成绩</th><th>状态</th></tr></thead>
      <tbody>${exams.map(({ ex, row }) => `<tr>
        <td>${esc(ex.title)}</td><td>${esc(ex.kind)}</td>
        <td class="num">${row.score == null ? "—" : row.score}</td>
        <td>${statusTag(row.status)}</td>
      </tr>`).join("") || emptyRow(4)}</tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">复训记录</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>能力项</th><th>原因</th><th>类型</th><th>期限</th><th>结果</th></tr></thead>
      <tbody>${rts.map((r) => `<tr>
        <td>${esc(itemNameOf(r.itemId))}</td>
        <td>${esc((r.reasons || []).join("、"))}</td>
        <td>${esc(r.kind || "复训")}</td>
        <td class="num">${esc(r.due || "—")}</td>
        <td>${statusTag(r.status)}</td>
      </tr>`).join("") || emptyRow(5)}</tbody>
    </table></div>`);
}

function finishRetrainItem(rt) {
  rt.status = "复训完成";
  rt.result = "仅重算对应能力项";
  const e = evalOf(rt.name);
  const item = itemNameOf(rt.itemId);
  if (e && item && item !== "—") {
    e.gaps = (e.gaps || []).filter((g) => g !== item);
    e.okN = Math.min(e.allN, (e.okN || 0) + 1);
    if (!e.gaps.length) e.postStatus = "合格";
    e.at = todayYmd();
  }
  PERSON_TASKS.forEach((t) => {
    if (t.person === rt.name && t.itemId === rt.itemId && (t.status === "不及格" || t.status === "逾期" || t.status === "进行中")) {
      t.status = "已完成";
      t.progress = 100;
      t.doneAt = todayYmd();
    }
  });
  pushAudit("岗位能力评价", "完成复训", rt.name + " · " + item);
}

function genRetrainsFromGaps() {
  let n = 0;
  EVAL_RESULTS.forEach((e) => {
    (e.gaps || []).forEach((gap) => {
      const item = COMPETENCY_ITEMS.find((i) => (!e.modelId || i.modelId === e.modelId) && (i.name === gap || itemDisplayName(i) === gap));
      if (!item) return;
      if (COURSE_RETRAINS.some((r) => r.name === e.person && r.itemId === item.id && r.status === "复训中")) return;
      const link = (item.links || [])[0] || {};
      COURSE_RETRAINS.unshift({
        id: "rt-" + Date.now() + "-" + n,
        name: e.person,
        courseId: link.type === "考试" ? "" : (link.id || ""),
        itemId: item.id,
        examId: "",
        tplId: "",
        kind: item.judge === "一票否决" ? "补考" : "补学",
        round: 1,
        reasons: ["不合格"],
        status: "复训中",
        due: addDaysYmd(14),
        result: "",
        history: [{ round: 1, reason: "不合格", at: todayYmd() }]
      });
      n += 1;
    });
  });
  if (n) pushAudit("岗位能力评价", "按缺口生成复训", n + " 条");
}

function pageCompRetrain() {
  shell("comp", crumb(["岗位能力评价", "复训管理"]), `
    <div class="filter-bar"><div class="filter-actions"><button type="button" class="btn btn-primary" id="gen-rt">按缺口生成</button></div></div>
    <div class="table-wrap"><table>
      <thead><tr><th>人员</th><th>能力项</th><th>触发原因</th><th>补学/复训/补考</th><th>期限</th><th>结果</th><th class="col-act">操作</th></tr></thead>
      <tbody>${COURSE_RETRAINS.map((r) => `<tr>
        <td>${esc(r.name)}</td>
        <td>${esc(itemNameOf(r.itemId))}</td>
        <td>${esc((r.reasons || []).join("、"))}</td>
        <td>${esc(r.kind || "复训")}</td>
        <td class="num">${esc(r.due || "—")}</td>
        <td>${statusTag(r.status)}${r.result ? ` <span class="muted">${esc(r.result)}</span>` : ""}</td>
        <td class="col-act">
          ${r.status === "复训中" ? `<button type="button" class="btn-link" data-done="${esc(r.id)}">完成并重算</button>` : ""}
          <a class="btn-link" href="#/admin/comp/people/${encodeURIComponent(r.name)}">档案</a>
        </td>
      </tr>`).join("")}</tbody>
    </table></div>`);
  document.getElementById("gen-rt").onclick = () => { genRetrainsFromGaps(); render(); };
  document.querySelectorAll("[data-done]").forEach((btn) => {
    btn.onclick = () => {
      const rt = COURSE_RETRAINS.find((x) => x.id === btn.getAttribute("data-done"));
      if (rt) { finishRetrainItem(rt); render(); }
    };
  });
}

function pageLearn(tab) {
  const u = user();
  if (u) learnerCourses().forEach((c) => maybeFinishRetrain(u.name, c.id));
  if (tab === "exam") {
    shell("learn", "", `
      <div class="course-board">
        <div class="course-board-head"><h2>考试</h2></div>
        <div class="exam-rows">${examCenterRows()}</div>
      </div>`, { hideHead: true });
    bindExamFilter();
    return;
  }
  const tasks = u ? personPlanTasks(u.name) : [];
  const rows = tasks.map((t) => {
    const inst = planInstById(t.planId);
    const overdue = t.status === "逾期";
    return `<a class="exam-row" href="${taskHref(t)}" data-done="${t.status === "已完成" || t.status === "免修" ? "1" : "0"}">
      <span class="tag tag-info">${esc(t.type)}</span>
      <span class="exam-row-copy">
        <strong>${esc(taskObjectTitle(t.type, t.objectId))}</strong>
        <em>来源 ${esc(inst ? inst.title : "—")} · 能力项 ${esc(itemNameOf(t.itemId))} · ${t.countEval ? "计入评价" : "不计入评价"}${t.waiveReason ? " · " + esc(t.waiveReason) : ""} · 截止 ${esc(t.due)}${overdue ? " · 已逾期" : ""}</em>
      </span>
      ${statusTag(t.status)}
    </a>`;
  }).join("");
  shell("learn", "", `
    <div class="course-board">
      <div class="course-board-head"><h2>我的任务</h2></div>
      <div class="exam-rows">${rows || "<p class=\"muted\">暂无任务</p>"}</div>
      <div class="course-board-head" style="margin-top:20px"><h2>课程</h2></div>
      <div class="course-grid">${learnerCourses().map(courseCard).join("")}</div>
    </div>`, { hideHead: true });
}

function learnerRailTab() {
  const h = parseHash();
  const a = h.parts[0] || "";
  if (a === "exam" || (a === "learn" && h.q.tab === "exam") || (a === "sim" && h.q.mode === "exam")) return "exam";
  if (a === "learn" || a === "course" || a === "sim") return "task";
  return "";
}

function learnerRail(u) {
  const tab = learnerRailTab();
  const items = [
    { id: "task", name: "我的任务", href: "#/learn" },
    { id: "exam", name: "考试", href: "#/learn?tab=exam" }
  ];
  const links = items.map((t) => `<a class="rail-link${tab === t.id ? " is-active" : ""}" href="${t.href}">
      ${railIcon(t.id === "exam" ? "exam" : "course")}<span>${esc(t.name)}</span>
    </a>`).join("");
  return `
    <a class="rail-user" href="#/archive">
      <span class="rail-avatar">${esc(u.name.slice(0, 1))}</span>
      <strong>${esc(u.name)}</strong>
    </a>
    <nav class="rail-nav" aria-label="学员功能">${links}</nav>
    <button type="button" class="rail-fold" id="fold-rail" aria-label="${state.railFold ? "展开导航" : "收起导航"}">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M10 3.5 5.5 8 10 12.5"/></svg>
    </button>`;
}

function pagePerson(name) {
  const p = PEOPLE.find((x) => x.name === name);
  if (!p) return go("#/admin/people");
  const e = evalOf(p.name);
  shell("sys", crumb(["系统管理", "人员档案", p.name]), `
    <div class="page-head">
      <div><h2 class="course-focus-title">${esc(p.name)}</h2></div>
      <div>
        ${statusTag(p.enabled || "启用")}
        <button type="button" class="btn" id="edit-person">编辑</button>
        <a class="btn" href="#/admin/people">返回</a>
      </div>
    </div>
    <dl class="meta-list meta-list--plan">
      <dt>账号</dt><dd class="num">${esc(p.account || "—")}</dd>
      <dt>角色</dt><dd>${esc(p.role || "学员")}</dd>
      <dt>部门</dt><dd>${esc(p.dept)}</dd>
      <dt>岗位</dt><dd>${esc(p.post)}</dd>
      <dt>分组</dt><dd>${esc(p.group || "—")}</dd>
      <dt>能力评价</dt><dd>${e ? statusTag(e.postStatus) + ` · <a class="btn-link" href="#/admin/comp/people/${encodeURIComponent(p.name)}">打开能力档案</a>` : `<a class="btn-link" href="#/admin/comp/people/${encodeURIComponent(p.name)}">打开能力档案</a>`}</dd>
    </dl>`);
  const editBtn = document.getElementById("edit-person");
  if (editBtn) editBtn.onclick = () => openPersonModal(p);
}

function pageArchive() {
  const u = user();
  const e = evalOf(u.name);
  const items = state.archive.length
    ? state.archive.map((a) => `<li><time class="num">${esc(a.stamp)}</time><p>${esc(a.text)}</p></li>`).join("")
    : `<li><time>尚无记录</time><p>完成课程、实训或考试后，记录会出现在这里。</p></li>`;
  const tasks = personPlanTasks(u.name);
  shell("archive", crumb(["档案", "培训档案"]), `
    <div class="kpi-row">
      <div class="kpi"><span>人员</span><strong>${esc(u.name)}</strong></div>
      <div class="kpi"><span>岗位状态</span><strong>${e ? esc(e.postStatus) : "未评价"}</strong></div>
      <div class="kpi"><span>能力项</span><strong class="num">${e ? e.okN + "/" + e.allN : "—"}</strong></div>
      <div class="kpi"><span>在途任务</span><strong class="num">${tasks.filter((t) => t.status === "进行中" || t.status === "未开始" || t.status === "逾期").length}</strong></div>
    </div>
    <div class="split-2">
      <div class="panel"><h3>履历时间线</h3><div class="panel-body"><ol class="timeline">${items}</ol></div></div>
      <div class="panel"><h3>达标条件</h3><div class="panel-body">
        <p>${esc(planPassLabel({ post: u.post }))}</p>
        <p>缺口：${esc(e && e.gaps && e.gaps.length ? e.gaps.join("、") : "无")}</p>
      </div></div>
    </div>`);
}

function boardTimeHit(at, range) {
  if (hitAll(range) || !at) return true;
  const t = parsePlanTime(String(at).slice(0, 10) + " 00:00");
  if (!Number.isFinite(t)) return true;
  const now = Date.now();
  if (range === "近30天") return now - t <= 30 * 86400000;
  if (range === "近90天") return now - t <= 90 * 86400000;
  if (range === "本年度") return String(at).slice(0, 4) === String(new Date().getFullYear());
  return true;
}

function paintBoard(vals) {
  const { people, tasks, examRows, errors, weak } = statSlice(vals);
  const planId = vals["f-plan"];
  const timeR = vals["f-time"];
  const nameOk = (name) => people.some((p) => p.name === name);
  const evals = EVAL_RESULTS.filter((e) => nameOk(e.person) && boardTimeHit(e.at, timeR));
  const planMatch = (t) => hitAll(planId) || t.id === planId || t.title === planId;
  const insts = PLAN_INSTANCES.filter(planMatch);
  const passN = evals.filter((e) => e.postStatus === "合格").length;
  const failN = evals.filter((e) => e.postStatus === "不合格" || e.postStatus === "复训中").length;
  const retrainN = COURSE_RETRAINS.filter((r) => nameOk(r.name) && r.status === "复训中").length;
  const overdueN = PERSON_TASKS.filter((t) => t.status === "逾期" && nameOk(t.person) && (hitAll(planId) || planMatch(planInstById(t.planId) || { id: t.planId }))).length;
  const learnAvg = people.length ? Math.round(people.reduce((s, p) => s + learnRateOf(p), 0) / people.length * 100) : 0;
  const scored = examRows.filter((x) => x.row.score != null);
  const examPass = scored.filter((x) => x.row.score >= (x.ex.pass || 60)).length;
  const coverPool = PERSON_TASKS.filter((t) => nameOk(t.person) && (hitAll(planId) || planMatch(planInstById(t.planId) || { id: t.planId })));
  const coverDone = coverPool.filter((t) => t.status === "已完成" || t.status === "免修").length;
  const kpi = document.getElementById("board-kpi");
  if (kpi) {
    kpi.innerHTML = `
      <a class="kpi" href="#/admin/people"><span>应学人数</span><strong class="num">${people.length}</strong></a>
      <a class="kpi" href="#/admin/comp/people"><span>已达标</span><strong class="num">${passN}</strong></a>
      <a class="kpi" href="#/admin/comp/people?tab=except"><span>不合格</span><strong class="num">${failN}</strong></a>
      <a class="kpi" href="#/admin/comp/retrain"><span>复训中</span><strong class="num">${retrainN}</strong></a>
      <a class="kpi" href="#/admin/plan?overdue=1"><span>逾期任务</span><strong class="num warn">${overdueN}</strong></a>
      <div class="kpi"><span>课程完成率</span><strong class="num">${learnAvg}%</strong></div>
      <div class="kpi"><span>考试通过率</span><strong class="num">${pctLabel(examPass, scored.length)}</strong></div>
      <div class="kpi"><span>覆盖完成</span><strong class="num">${pctLabel(coverDone, coverPool.length)}</strong></div>`;
  }
  const posts = uniqVals(people, "post");
  const postRows = posts.map((post) => {
    const n = people.filter((p) => p.post === post).length;
    const ok = evals.filter((e) => e.post === post && e.postStatus === "合格").length;
    return { name: post, pct: n ? Math.round(ok / n * 100) : 0, label: ok + "/" + n };
  });
  const postEl = document.getElementById("board-post");
  if (postEl) postEl.innerHTML = statRankHtml(postRows);
  const kinds = PLAN_KIND_OPTS.map((k) => {
    const listInst = insts.filter((t) => planKindOf(t) === k);
    const names = {};
    listInst.forEach((t) => (t.peopleNames || []).forEach((n) => { names[n] = true; }));
    const list = Object.keys(names).filter(nameOk);
    const done = list.filter((n) => {
      const rows = PERSON_TASKS.filter((t) => t.person === n && listInst.some((i) => i.id === t.planId));
      return rows.length && rows.every((t) => t.status === "已完成" || t.status === "免修");
    }).length;
    return { name: k, pct: list.length ? Math.round(done / list.length * 100) : 0, label: done + "/" + list.length };
  }).filter((r) => r.label !== "0/0");
  const typeEl = document.getElementById("board-type");
  if (typeEl) typeEl.innerHTML = statRankHtml(kinds);
  const failEl = document.getElementById("board-fail");
  if (failEl) {
    const fails = evals.filter((e) => e.postStatus === "不合格" || e.postStatus === "复训中");
    failEl.innerHTML = fails.length ? fails.map((e) => `<tr>
      <td>${esc(e.person)}</td><td>${esc(e.post)}</td>
      <td>${statusTag(e.postStatus)}</td>
      <td>${esc((e.gaps || []).join("、") || "—")}</td>
      <td class="col-act"><a class="btn-link" href="#/admin/comp/people/${encodeURIComponent(e.person)}">档案</a></td>
    </tr>`).join("") : emptyRow(5);
  }
  const rtEl = document.getElementById("board-rt");
  if (rtEl) {
    const rts = COURSE_RETRAINS.filter((r) => nameOk(r.name));
    rtEl.innerHTML = rts.length ? rts.map((r) => `<tr>
      <td>${esc(r.name)}</td>
      <td>${esc(itemNameOf(r.itemId))}</td>
      <td>${esc(r.kind || "复训")}</td>
      <td>${statusTag(r.status)}</td>
      <td class="num">${esc(r.due || "—")}</td>
    </tr>`).join("") : emptyRow(5);
  }
  const err = document.getElementById("board-err");
  if (err) err.innerHTML = errors.length ? errors.map((e) => `<tr>
    <td>${esc(e.item)}</td><td>${esc(e.kind)}</td><td>${courseTitleLink(e.course)}</td>
    <td class="num">${e.n}</td>
    <td class="col-act"><a class="btn-link" href="#/admin/people?post=${encodeURIComponent(e.post)}">${esc(e.post)}</a></td>
  </tr>`).join("") : emptyRow(5);
  const wk = document.getElementById("board-weak");
  if (wk) {
    wk.innerHTML = weak.length ? weak.map((e) => `<tr>
      <td>${esc(e.item)}</td>
      <td>${courseTitleLink(e.course)}</td>
      <td class="num">${e.miss}%</td>
      <td class="col-act"><a class="btn-link" href="#/admin/people?post=${encodeURIComponent(e.post)}">${esc(e.post)}</a></td>
    </tr>`).join("") : emptyRow(4);
  }
}

function pageAdmin() {
  const ids = ["f-post", "f-dept", "f-type", "f-plan", "f-time"];
  const planOpts = PLAN_INSTANCES.map((t) => t.title);
  shell("stat", crumb(["统计分析", "培训看板"]), `
    ${filterBar(
      filterSelect("f-post", "岗位", uniqVals(PEOPLE, "post")) +
      filterSelect("f-dept", "部门", uniqVals(PEOPLE, "dept")) +
      filterSelect("f-type", "培训类型", PLAN_FLAG_OPTS) +
      filterSelect("f-plan", "计划", planOpts) +
      filterSelect("f-time", "时间", ["近30天", "近90天", "本年度"]),
      `<button type="button" class="btn" id="export-board">导出</button>`
    )}
    <div class="kpi-row kpi-row-6" id="board-kpi"></div>
    <div class="split-2 stat-split">
      <div class="panel"><h3>岗位达标</h3><div class="panel-body" id="board-post"></div></div>
      <div class="panel"><h3>计划完成</h3><div class="panel-body" id="board-type"></div></div>
    </div>
    <div class="pane-label-row"><p class="pane-label">不合格人员</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>人员</th><th>岗位</th><th>状态</th><th>缺口</th><th class="col-act">操作</th></tr></thead>
      <tbody id="board-fail"></tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">复训统计</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>人员</th><th>能力项</th><th>类型</th><th>状态</th><th>期限</th></tr></thead>
      <tbody id="board-rt"></tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">高频错误</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>问题</th><th>类型</th><th>课程</th><th>人次</th><th>岗位</th></tr></thead>
      <tbody id="board-err"></tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">薄弱知识点</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>知识点</th><th>课程</th><th>错过率</th><th>岗位</th></tr></thead>
      <tbody id="board-weak"></tbody>
    </table></div>`);
  bindFilterBar(ids, paintBoard);
  paintBoard({ "f-post": "全部", "f-dept": "全部", "f-type": "全部", "f-plan": "全部", "f-time": "全部" });
  document.getElementById("export-board").onclick = () => {
    const { people, tasks } = statSlice(currentFilterVals(ids));
    openModal({
      title: "导出统计快照",
      body: `<p>当前范围 <b class="num">${people.length}</b> 人、<b class="num">${tasks.length}</b> 条任务。演示不下载文件。</p>`,
      ok: "确认导出",
      onOk: () => { pushAudit("统计分析", "导出快照", people.length + " 人"); }
    });
  };
}

function plansForPaper(p) {
  if (!p) return [];
  return PLAN_INSTANCES.filter((t) => {
    if (["已结束", "已归档", "草稿"].indexOf(t.status) >= 0) return false;
    if (tplPaperIds(t).indexOf(p.id) >= 0) return true;
    return p.courseId && tplCourseIds(t).indexOf(p.courseId) >= 0;
  });
}
