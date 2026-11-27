import { useParams, useSearch } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useMemo, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData } from "@/hooks/useTrainingData";
import { hitAll, hitKw, todayYmd, uniq } from "@/lib/clone";
import {
  ITEM_STATUS_OPTS,
  computePersonEval,
  removeOverride,
  upsertOverride,
  type ItemEval,
} from "@/lib/competency";
import {
  deptNames,
  groupNames,
  itemDisplayName,
  normalizeTplTaskType,
  paperById,
  postNames,
  pushAudit,
  retrainsOf,
  retrainStatusLabel,
  teachCourseTitle,
  userOf,
} from "@/lib/domain";
import { personPlanProgress, taskExamScore } from "@/lib/training-plan";
import type { Person, PersonTask, TrainingData } from "@/types/training";

const PERSON_PANES = [
  { id: "basic", name: "基本信息" },
  { id: "plan", name: "培训" },
  { id: "comp", name: "岗位能力" },
] as const;

type PersonPane = (typeof PERSON_PANES)[number]["id"];

function withCurrent(names: string[], current?: string) {
  if (current && names.indexOf(current) < 0) return [current, ...names];
  return names;
}

function roleOpts(data: TrainingData, current?: string) {
  return withCurrent(uniq(["学员", ...data.roles.map((r) => r.name)]), current);
}

function taskObjectName(data: TrainingData, t: PersonTask) {
  return normalizeTplTaskType(t.type) === "试卷" ? paperById(data, t.objectId)?.title || t.objectId : teachCourseTitle(data, t.objectId);
}

function openPlanN(data: TrainingData, name: string) {
  return data.planTasks.filter((t) => t.name === name && t.status !== "已完成").length;
}

function PersonForm({ p, data }: { p?: Person; data: TrainingData }) {
  const depts = withCurrent(data.depts.map((d) => d.name), p?.dept);
  const posts = withCurrent(data.posts.map((x) => x.name), p?.post);
  const groups = withCurrent(data.groups.map((g) => g.name), p?.group);
  return (
    <>
      <label className="field-lab">
        姓名
        <input className="field" id="m-name" defaultValue={p?.name || ""} />
      </label>
      <label className="field-lab">
        账号
        <input className="field" id="m-account" defaultValue={p?.account || ""} />
      </label>
      <div className="plan-form-grid">
        <label className="field-lab">
          部门
          <select className="field" id="m-dept" defaultValue={p?.dept || depts[0] || ""}>
            {depts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label className="field-lab">
          岗位
          <select className="field" id="m-post" defaultValue={p?.post || posts[0] || ""}>
            {posts.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label className="field-lab">
          角色
          <select className="field" id="m-role" defaultValue={p?.role || "学员"}>
            {roleOpts(data, p?.role).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
        <label className="field-lab">
          分组
          <select className="field" id="m-group" defaultValue={p?.group || ""}>
            <option value="">无</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
        <label className="field-lab">
          启用
          <select className="field" id="m-enabled" defaultValue={p?.enabled === "禁用" ? "禁用" : "启用"}>
            <option>启用</option>
            <option>禁用</option>
          </select>
        </label>
      </div>
    </>
  );
}

function readPerson(root: HTMLElement, prev?: Person): Person {
  const val = (id: string) => (root.querySelector("#" + id) as HTMLInputElement | HTMLSelectElement)?.value.trim() || "";
  return {
    name: val("m-name"),
    account: val("m-account"),
    dept: val("m-dept"),
    post: val("m-post"),
    role: val("m-role") || "学员",
    group: val("m-group"),
    enabled: val("m-enabled") || "启用",
    learn: prev?.learn || "0/0",
    exam: prev?.exam || "—",
    sop: prev?.sop || "—",
    status: prev?.status || "待达标",
  };
}

export function PeoplePage() {
  const { data, commit } = useTrainingData();
  const search = useSearch({ strict: false }) as { post?: string; dept?: string };
  const initialDraft = useMemo(
    () => ({
      "f-post": search.post || "全部",
      "f-dept": search.dept || "全部",
      "f-role": "全部",
      "f-group": "全部",
      "f-enabled": "全部",
      "f-q": "",
    }),
    [search.post, search.dept],
  );
  const [draft, setDraft] = useState(initialDraft);
  const [applied, setApplied] = useState(initialDraft);
  const [edit, setEdit] = useState<Person | null | "new">(null);
  const [importOpen, setImportOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [importText, setImportText] = useState("姓名,账号,部门,岗位\n示例,demo,机电部,机修");

  if (!data) return null;

  const list = data.people.filter((p) => {
    if (!hitAll(applied["f-post"]) && p.post !== applied["f-post"]) return false;
    if (!hitAll(applied["f-dept"]) && p.dept !== applied["f-dept"]) return false;
    if (!hitAll(applied["f-role"]) && (p.role || "学员") !== applied["f-role"]) return false;
    if (!hitAll(applied["f-group"]) && (p.group || "") !== applied["f-group"]) return false;
    if (!hitAll(applied["f-enabled"]) && (p.enabled || "启用") !== applied["f-enabled"]) return false;
    return hitKw(applied["f-q"], [p.name, p.post, p.dept, p.account, p.role, p.group]);
  });

  return (
    <AppChrome opts={{ crumb: ["系统管理", "人员档案"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const next = { "f-post": "全部", "f-dept": "全部", "f-role": "全部", "f-group": "全部", "f-enabled": "全部", "f-q": "" };
          setDraft(next);
          setApplied(next);
        }}
        extra={
          <>
            <button type="button" className="btn" onClick={() => setImportOpen(true)}>
              批量导入
            </button>
            <button type="button" className="btn" onClick={() => setExportOpen(true)}>
              导出
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setEdit("new")}>
              新建
            </button>
          </>
        }
      >
        <FilterSelect label="岗位" value={draft["f-post"]} options={postNames(data)} onChange={(v) => setDraft({ ...draft, "f-post": v })} />
        <FilterSelect label="部门" value={draft["f-dept"]} options={deptNames(data)} onChange={(v) => setDraft({ ...draft, "f-dept": v })} />
        <FilterSelect label="角色" value={draft["f-role"]} options={roleOpts(data)} onChange={(v) => setDraft({ ...draft, "f-role": v })} />
        <FilterSelect label="分组" value={draft["f-group"]} options={groupNames(data)} onChange={(v) => setDraft({ ...draft, "f-group": v })} />
        <FilterSelect label="启用" value={draft["f-enabled"]} options={["启用", "禁用"]} onChange={(v) => setDraft({ ...draft, "f-enabled": v })} />
        <FilterSearch label="人员" value={draft["f-q"]} placeholder="姓名 / 账号 / 部门" onChange={(v) => setDraft({ ...draft, "f-q": v })} onEnter={() => setApplied({ ...draft })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>人员</th>
              <th>账号</th>
              <th>部门</th>
              <th>岗位</th>
              <th>角色</th>
              <th>分组</th>
              <th>启用</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? list.map((p) => (
                  <tr key={p.name}>
                    <td>
                      <Link className="btn-link" to={`/admin/people/who/${encodeURIComponent(p.name)}`}>
                        {p.name}
                      </Link>
                    </td>
                    <td className="num">{p.account || "—"}</td>
                    <td>{p.dept}</td>
                    <td>{p.post}</td>
                    <td>{p.role || "学员"}</td>
                    <td>{p.group || "—"}</td>
                    <td>
                      <StatusTag label={p.enabled || "启用"} />
                    </td>
                    <td className="col-act">
                      <button type="button" className="btn-link" onClick={() => setEdit(p)}>
                        编辑
                      </button>
                      <Link className="btn-link" to={`/admin/people/who/${encodeURIComponent(p.name)}`}>
                        档案
                      </Link>
                    </td>
                  </tr>
                ))
              : emptyRow(8)}
          </tbody>
        </table>
      </div>
      {edit ? (
        <Modal
          title={edit === "new" ? "新建人员" : "编辑人员"}
          extraClass="modal-form modal-plan"
          onClose={() => setEdit(null)}
          onConfirm={() => {
            const dlg = document.querySelector(".modal") as HTMLElement;
            const next = readPerson(dlg, edit === "new" ? undefined : edit);
            if (!next.name) return false;
            commit((d) => {
              if (edit === "new") {
                d.people.push(next);
                pushAudit(d, "系统管理", "新建人员", next.name);
              } else {
                Object.assign(edit, next);
                pushAudit(d, "系统管理", "编辑人员", next.name);
              }
            });
          }}
        >
          <PersonForm p={edit === "new" ? undefined : edit} data={data} />
        </Modal>
      ) : null}
      {importOpen ? (
        <Modal
          title="批量导入"
          onClose={() => setImportOpen(false)}
          onConfirm={() => {
            const lines = importText.split(/\n/).slice(1);
            commit((d) => {
              lines.forEach((line) => {
                const [name, account, dept, post] = line.split(",").map((s) => s.trim());
                if (!name || d.people.some((x) => x.name === name)) return;
                d.people.push({
                  name,
                  account: account || "",
                  dept: dept || "",
                  post: post || "",
                  role: "学员",
                  group: "",
                  enabled: "启用",
                  learn: "0/0",
                  exam: "—",
                  sop: "—",
                  status: "待达标",
                });
              });
              pushAudit(d, "系统管理", "导入人员", lines.length + " 行");
            });
          }}
        >
          <textarea className="field" rows={8} value={importText} onChange={(e) => setImportText(e.target.value)} />
        </Modal>
      ) : null}
      {exportOpen ? (
        <Modal
          title="导出名单"
          cancel={false}
          okLabel="关闭"
          onClose={() => setExportOpen(false)}
          onConfirm={() => {
            commit((d) => pushAudit(d, "系统管理", "导出名单", list.length + " 人"));
          }}
        >
          <p>
            当前 <b className="num">{list.length}</b> 人。演示不下载文件。
          </p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}

function evidenceText(row: ItemEval) {
  return row.score != null ? row.score + " 分" : row.doneAt ? "已完成" : "—";
}

export function PersonDetailPage() {
  const { name } = useParams({ strict: false }) as { name: string };
  const search = useSearch({ strict: false }) as { pane?: string; from?: string; inst?: string };
  const { data, commit } = useTrainingData();
  const [edit, setEdit] = useState(false);
  const [reviewing, setReviewing] = useState<ItemEval | null>(null);
  const [revStatus, setRevStatus] = useState("");
  const [revNote, setRevNote] = useState("");
  const [revErr, setRevErr] = useState("");
  if (!data) return null;
  const decoded = decodeURIComponent(name || "");
  const p = data.people.find((x) => x.name === decoded);
  if (!p) return <AppChrome opts={{ crumb: ["系统管理", "人员档案"] }}>未找到人员。</AppChrome>;

  const pane: PersonPane =
    search.pane === "retrain"
      ? "plan"
      : PERSON_PANES.some((x) => x.id === search.pane)
        ? (search.pane as PersonPane)
        : "basic";
  const fromEval = search.from === "eval";
  const paneQs = fromEval ? "&from=eval" : "";
  const who = `/admin/people/who/${encodeURIComponent(p.name)}`;
  const instId = pane === "plan" ? search.inst || "" : "";
  const inst = instId ? data.planInstances.find((x) => x.id === instId) : undefined;
  const view = computePersonEval(data, p);
  const e = view.result;
  const model = view.model;
  const compItems = view.items;
  const planRows = data.planTasks.filter((t) => t.name === p.name);
  const openN = openPlanN(data, p.name);

  function openReview(row: ItemEval) {
    setReviewing(row);
    setRevStatus(row.status);
    setRevNote(row.note || "");
    setRevErr("");
  }

  const paneNav = (
    <div className="page-head is-tabs">
      <nav className="board-tabs" aria-label="档案栏目">
        {PERSON_PANES.map((item) => (
          <Link key={item.id} className={`board-tab${pane === item.id ? " is-active" : ""}`} to={`${who}?pane=${item.id}${paneQs}`}>
            {item.name}
          </Link>
        ))}
      </nav>
      {pane === "basic" ? (
        <div>
          <button type="button" className="btn" onClick={() => setEdit(true)}>
            编辑
          </button>
        </div>
      ) : (
        <div />
      )}
    </div>
  );

  let body = null;
  if (pane === "basic") {
    body = (
      <dl className="meta-list meta-list--plan">
        <dt>账号</dt>
        <dd className="num">{p.account || "—"}</dd>
        <dt>部门</dt>
        <dd>{p.dept}</dd>
        <dt>岗位</dt>
        <dd>{p.post}</dd>
        <dt>角色</dt>
        <dd>{p.role || "学员"}</dd>
        <dt>分组</dt>
        <dd>{p.group || "—"}</dd>
        <dt>启用</dt>
        <dd>
          <StatusTag label={p.enabled || "启用"} />
        </dd>
        <dt>岗位状态</dt>
        <dd>
          <Link className="btn-link" to={`${who}?pane=comp${paneQs}`}>
            {e.postStatus || "未评价"}
          </Link>
        </dd>
        <dt>在途安排</dt>
        <dd>
          <Link className="btn-link num" to={`${who}?pane=plan${paneQs}`}>
            {openN}
          </Link>
        </dd>
      </dl>
    );
  } else if (pane === "plan" && instId) {
    const objectTasks = data.personTasks.filter((t) => t.person === p.name && t.planId === instId);
    const rts = retrainsOf(data, p.name).filter((r) => r.tplId === instId);
    body = (
      <>
        <div className="pane-label-row">
          <p className="pane-label">任务</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>对象</th>
                <th>类型</th>
                <th>状态</th>
                <th>到期</th>
                <th>成绩</th>
              </tr>
            </thead>
            <tbody>
              {objectTasks.length
                ? objectTasks.map((t) => {
                    const score = taskExamScore(data, t);
                    return (
                      <tr key={t.id}>
                        <td>{taskObjectName(data, t)}</td>
                        <td>{normalizeTplTaskType(t.type)}</td>
                        <td>
                          <StatusTag label={t.status} />
                        </td>
                        <td className="num">{t.due || "—"}</td>
                        <td className="num">{score == null ? "—" : score}</td>
                      </tr>
                    );
                  })
                : emptyRow(5)}
            </tbody>
          </table>
        </div>
        {rts.length ? (
          <>
            <div className="pane-label-row" style={{ marginTop: 16 }}>
              <p className="pane-label">补学补考</p>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>能力项</th>
                    <th>课程</th>
                    <th>类型</th>
                    <th>轮次</th>
                    <th>原因</th>
                    <th>期限</th>
                    <th>结果</th>
                  </tr>
                </thead>
                <tbody>
                  {rts.map((r) => {
                    const it = data.items.find((x) => x.id === r.itemId);
                    return (
                      <tr key={r.id}>
                        <td>{it ? itemDisplayName(data, it) : r.itemId || "—"}</td>
                        <td>{teachCourseTitle(data, r.courseId)}</td>
                        <td>{r.kind || "补学补考"}</td>
                        <td className="num">{r.round}</td>
                        <td>{(r.reasons || []).join("、") || "—"}</td>
                        <td className="num">{r.due || "—"}</td>
                        <td>
                          <StatusTag label={retrainStatusLabel(r.status)} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </>
    );
  } else if (pane === "plan") {
    body = (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>安排</th>
              <th>批次</th>
              <th>状态</th>
              <th>到期</th>
              <th>完成</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {planRows.length
              ? planRows.map((t) => {
                  const rowInst = data.planInstances.find((x) => x.id === t.tplId);
                  const prog = personPlanProgress(data, p.name, t.tplId);
                  return (
                    <tr key={t.id}>
                      <td>{rowInst?.title || t.tplId}</td>
                      <td className="num">{rowInst?.batch || "—"}</td>
                      <td>
                        <StatusTag label={t.status} />
                      </td>
                      <td className="num">{t.due}</td>
                      <td className="num">{prog || "—"}</td>
                      <td className="col-act">
                        <Link className="btn-link" to={`${who}?pane=plan&inst=${encodeURIComponent(t.tplId)}${paneQs}`}>
                          完成情况
                        </Link>
                      </td>
                    </tr>
                  );
                })
              : emptyRow(6)}
          </tbody>
        </table>
      </div>
    );
  } else {
    body = (
      <>
        <div className="kpi-row kpi-row-3">
          <div className="kpi">
            <span>岗位状态</span>
            <strong>{e.postStatus || "未评价"}</strong>
          </div>
          <div className="kpi">
            <span>能力项</span>
            <strong className="num">{e.allN ? e.okN + " / " + e.allN : "—"}</strong>
          </div>
          <div className="kpi">
            <span>最近取证</span>
            <strong className="num">{view.lastAt ? view.lastAt.slice(0, 10) : "—"}</strong>
          </div>
        </div>
        <div className="pane-label-row">
          <p className="pane-label">能力项</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>能力项</th>
                <th className="col-now">类型</th>
                <th className="col-now">达标线</th>
                <th className="col-now">状态</th>
                <th className="col-now">证据</th>
                <th className="col-now">取证日</th>
                <th>来源</th>
                <th className="col-act">操作</th>
              </tr>
            </thead>
            <tbody>
              {compItems.length
                ? compItems.map((row) => (
                    <tr key={row.item.id}>
                      <td>{itemDisplayName(data, row.item)}</td>
                      <td className="col-now">{row.item.kind}</td>
                      <td className="num col-now">{row.passLine != null ? row.passLine : "—"}</td>
                      <td className="col-now">
                        <StatusTag label={row.status} />
                        {row.overridden ? <span className="muted-count">复核</span> : null}
                      </td>
                      <td className="num col-now">{evidenceText(row)}</td>
                      <td className="num col-now">{row.doneAt ? row.doneAt.slice(0, 10) : "—"}</td>
                      <td>{row.source || "—"}</td>
                      <td className="col-act">
                        <button type="button" className="btn-link" onClick={() => openReview(row)}>
                          {row.overridden ? "查看复核" : "复核"}
                        </button>
                      </td>
                    </tr>
                  ))
                : emptyRow(8, model ? "未配置能力项。" : "该岗位尚无已发布模型。")}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  return (
    <AppChrome
      opts={{
        crumb: fromEval ? ["岗位能力", "人员评价", p.name] : ["系统管理", "人员档案", p.name],
        back: instId ? `${who}?pane=plan${paneQs}` : fromEval ? "/admin/comp/people" : "/admin/people",
        title: instId ? inst?.title || instId : p.name,
        hideHead: true,
      }}
    >
      {paneNav}
      {body}
      {edit ? (
        <Modal
          title="编辑人员"
          extraClass="modal-form modal-plan"
          onClose={() => setEdit(false)}
          onConfirm={() => {
            const dlg = document.querySelector(".modal") as HTMLElement;
            const next = readPerson(dlg, p);
            if (!next.name) return false;
            commit((d) => {
              const row = d.people.find((x) => x.name === p.name);
              if (row) Object.assign(row, next);
              pushAudit(d, "系统管理", "编辑人员", next.name);
            });
          }}
        >
          <PersonForm p={p} data={data} />
        </Modal>
      ) : null}
      {reviewing ? (
        <Modal
          title="复核能力项"
          extraClass="modal-form modal-plan"
          error={revErr}
          onClose={() => {
            setReviewing(null);
            setRevErr("");
          }}
          footerExtra={
            reviewing.overridden ? (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  commit((d) => {
                    removeOverride(d, p.name, reviewing.item.id);
                    pushAudit(d, "岗位能力", "取消复核", p.name + " · " + itemDisplayName(d, reviewing.item));
                  });
                  setReviewing(null);
                  setRevErr("");
                }}
              >
                取消覆盖
              </button>
            ) : null
          }
          onConfirm={() => {
            const statusDiff = revStatus !== reviewing.liveStatus;
            if (!statusDiff) {
              if (reviewing.overridden) {
                commit((d) => {
                  removeOverride(d, p.name, reviewing.item.id);
                  pushAudit(d, "岗位能力", "取消复核", p.name + " · " + itemDisplayName(d, reviewing.item));
                });
              }
              return;
            }
            if (!revNote.trim()) {
              setRevErr("改动系统结论时请填写说明。");
              return false;
            }
            commit((d) => {
              upsertOverride(d, {
                person: p.name,
                itemId: reviewing.item.id,
                status: revStatus,
                validUntil: "",
                note: revNote.trim(),
                by: userOf(d)?.name || "刘管理员",
                at: todayYmd(),
              });
              pushAudit(d, "岗位能力", "复核能力项", p.name + " · " + itemDisplayName(d, reviewing.item));
            });
          }}
        >
          <p className="pane-label">{itemDisplayName(data, reviewing.item)}</p>
          <dl className="meta-list">
            <dt>系统状态</dt>
            <dd>
              <StatusTag label={reviewing.liveStatus} />
            </dd>
            <dt>证据</dt>
            <dd className="num">{evidenceText(reviewing)}</dd>
            <dt>取证日</dt>
            <dd className="num">{reviewing.doneAt ? reviewing.doneAt.slice(0, 10) : "—"}</dd>
            <dt>来源</dt>
            <dd>{reviewing.source || "—"}</dd>
          </dl>
          <label className="field-lab">
            复核状态
            <select className="field" value={revStatus} onChange={(ev) => setRevStatus(ev.target.value)}>
              {ITEM_STATUS_OPTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="field-lab">
            说明
            <textarea className="field" rows={3} value={revNote} onChange={(ev) => setRevNote(ev.target.value)} placeholder="与系统结论不同时必填" />
          </label>
        </Modal>
      ) : null}
    </AppChrome>
  );
}
