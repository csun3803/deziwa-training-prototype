import { courseVerSnapshotForInst } from "@/lib/course-editor";
import { addDaysYmd, nowStamp, uid } from "@/lib/clone";
import { evalItem, matchModelItem, matchPostModelItem, publishedModelForPost } from "@/lib/competency";
import {
  instDef,
  isPaperTplTask,
  normalizeTplTaskType,
  paperById,
  personClass,
  planTplDefById,
  sessionStatus,
  sessionsForTplPaper,
  taskObjectTitle,
  tplPaperIds,
  tplPeople,
  tplTaskList,
} from "@/lib/domain";
import { paperLinkedCourseIds, paperSimCourseId, paperTheoryCourseId } from "@/lib/paper-course";
import { isSopOnlyKind, isTheoryPaperKind, paperKindDefaults } from "@/lib/paper-kind";
import type {
  EvidenceMode,
  ExamRow,
  ExamSession,
  Paper,
  PlanExamRule,
  PersonTask,
  PlanInstance,
  PlanTpl,
  Question,
  TrainingData,
  TplTask,
} from "@/types/training";

function cloneQs(q: Question): Question {
  return {
    ...q,
    options: (q.options || []).slice(),
    a: Array.isArray(q.a) ? q.a.slice() : q.a,
  };
}

export { taskObjectTitle };

export function taskPreLabel(data: TrainingData, tasks: TplTask[], preId: string) {
  if (!preId) return "—";
  const pre = tasks.find((t) => t.id === preId);
  return pre ? taskObjectTitle(data, pre.type, pre.objectId) : preId;
}

export function planOwnerOptions(data: TrainingData): string[] {
  const names = new Set<string>(["刘管理员", "陈管理员"]);
  for (const p of data.people) {
    if (p.role === "培训管理员" || p.role === "课程审核人") names.add(p.name);
  }
  for (const inst of data.planInstances) {
    for (const part of inst.owner.split(/[、,，]/)) {
      const t = part.trim();
      if (t) names.add(t);
    }
  }
  return [...names].sort((a, b) => a.localeCompare(b, "zh"));
}

export function isExamTaskType(type: string) {
  return isPaperTplTask(type);
}

export function tplTaskCounts(data: TrainingData, tpl: PlanTpl) {
  const list = tplTaskList(data, tpl);
  return {
    course: list.filter((t) => !isPaperTplTask(t.type)).length,
    paper: list.filter((t) => isPaperTplTask(t.type)).length,
  };
}

export function tplRefInstances(data: TrainingData, tplId: string) {
  return data.planInstances.filter((p) => p.tplId === tplId);
}

export function canDeleteTpl(data: TrainingData, tplId: string) {
  return tplRefInstances(data, tplId).length === 0;
}

export function publishedPapers(data: TrainingData) {
  return data.papers.filter((p) => p.status === "已发布");
}

export function publishedCourses(data: TrainingData) {
  return data.teachCourses.filter((c) => c.status === "已发布");
}

export function objectOptions(data: TrainingData, type: string) {
  if (isPaperTplTask(type)) return publishedPapers(data).map((p) => ({ id: p.id, title: p.title }));
  return publishedCourses(data).map((c) => ({ id: c.id, title: c.title }));
}

export function peopleOnPost(data: TrainingData, post: string) {
  return data.people.filter((p) => p.enabled !== "禁用" && (!post || p.post === post));
}

export function defaultPlanScopeNames(data: TrainingData, post: string) {
  return peopleOnPost(data, post).map((p) => p.name);
}

export function defaultModelForPost(data: TrainingData, post: string) {
  return data.models.find((m) => m.post === post && m.status === "已发布") || data.models.find((m) => m.post === post);
}

export function defaultExamRule(paper: Paper, data?: TrainingData, post?: string): PlanExamRule {
  const defs = paperKindDefaults(paper.kind);
  return {
    paperId: paper.id,
    windowMode: "open",
    start: "",
    end: "",
    pass: paper.pass || defs.pass,
    minutes: defs.minutes,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    retrain: false,
    shuffleQ: isTheoryPaperKind(paper.kind) && !isSopOnlyKind(paper.kind),
    switchLimit: 0,
    allowEarly: true,
  };
}

export function examRulesFromPapers(data: TrainingData, paperIds: string[], prev?: PlanExamRule[], post?: string) {
  const keep = new Map((prev || []).map((r) => [r.paperId, r]));
  return paperIds
    .map((id) => {
      const paper = paperById(data, id);
      return paper ? keep.get(id) || defaultExamRule(paper, data, post) : keep.get(id);
    })
    .filter((r): r is PlanExamRule => Boolean(r));
}

function ruleFromSession(sess: ExamSession, paperId: string): PlanExamRule {
  return {
    paperId,
    windowMode: sess.windowMode === "window" ? "window" : "open",
    start: sess.start || "",
    end: sess.end || "",
    pass: sess.pass,
    minutes: sess.minutes,
    attempts: sess.attempts || 1,
    makeup: Boolean(sess.makeup),
    makeupN: sess.makeupN || 0,
    retrain: Boolean(sess.retrain),
    shuffleQ: Boolean(sess.shuffleQ),
    switchLimit: sess.switchLimit || 0,
    allowEarly: sess.allowEarly !== false,
  };
}

export function examRulesForInst(data: TrainingData, inst: PlanInstance): PlanExamRule[] {
  const paperIds = tplPaperIds(data, inst);
  if (inst.examRules?.length) return examRulesFromPapers(data, paperIds, inst.examRules, inst.post);
  return paperIds.map((pid) => {
    const sess = sessionsForTplPaper(data, inst, pid)[0];
    const paper = paperById(data, pid);
    const base = sess
      ? ruleFromSession(sess, pid)
      : paper
        ? defaultExamRule(paper, data, inst.post)
        : defaultExamRule({ id: pid, kind: "理论", courseId: "", theoryCourseId: "", simCourseId: "" } as Paper, data, inst.post);
    return base;
  });
}

export function passLineForPlanPaper(data: TrainingData, planId: string, paperId: string) {
  const inst = data.planInstances.find((p) => p.id === planId);
  if (!inst) return paperById(data, paperId)?.pass ?? 60;
  const rule = examRulesForInst(data, inst).find((r) => r.paperId === paperId);
  return rule?.pass ?? paperById(data, paperId)?.pass ?? 60;
}

/** 试卷只回写本班次任务；课程共用见 syncPersonObjectProgress。 */
export function applyPaperScoreForPlan(
  data: TrainingData,
  person: string,
  planId: string,
  paperId: string,
  score: number,
  part: { doneAt: string; scoreRef: string },
) {
  if (!person || !paperId || !planId) return;
  const line = passLineForPlanPaper(data, planId, paperId);
  data.personTasks.forEach((t) => {
    if (t.person !== person || t.planId !== planId || t.objectId !== paperId) return;
    if (normalizeTplTaskType(t.type) !== "试卷") return;
    t.progress = 100;
    t.doneAt = part.doneAt;
    t.scoreRef = part.scoreRef;
    t.status = score >= line ? "已完成" : "不及格";
  });
}

export function examRuleSummary(rule: PlanExamRule, makeup?: { makeup: boolean; makeupN: number }) {
  const open = rule.windowMode === "open" ? "学完开放" : `统考 ${rule.start || "—"} – ${rule.end || "—"}`;
  const mk = makeup || rule;
  const mkText = mk.makeup ? `补考 ${mk.makeupN || 1}` : "不可补考";
  return `${open} · 及格 ${rule.pass} · ${rule.minutes} 分钟 · ${rule.attempts} 次 · ${mkText}`;
}

export function examOpenShort(rule: PlanExamRule) {
  const open = rule.windowMode === "open" ? "学完开放" : "统考";
  return `${open} · 及格 ${rule.pass}`;
}

export function taskExamScore(data: TrainingData, t: PersonTask) {
  if (normalizeTplTaskType(t.type) !== "试卷") return null;
  let hit: { score: number; at: string } | null = null;
  for (const ex of data.sessions) {
    if (ex.cancelled || ex.tplId !== t.planId || ex.paperId !== t.objectId) continue;
    const row = (ex.rows || []).find((r) => r.name === t.person);
    if (!row || row.score == null) continue;
    const at = row.submittedAt || ex.end || ex.start || t.doneAt || "";
    if (!hit || at >= hit.at) hit = { score: row.score, at };
  }
  if (hit) return hit.score;
  if (!t.scoreRef) return null;
  const ex = data.sessions.find((s) => s.id === t.scoreRef);
  const row = ex?.rows.find((r) => r.name === t.person);
  return row?.score ?? null;
}

export function personPlanProgress(data: TrainingData, name: string, planId: string) {
  const rows = data.personTasks.filter((t) => t.person === name && t.planId === planId);
  if (!rows.length) return "";
  const done = rows.filter((t) => t.status === "已完成" || t.status === "免修").length;
  return done + " / " + rows.length;
}

export function instPeopleRows(data: TrainingData, instId: string) {
  const rows = data.planTasks.filter((t) => t.tplId === instId);
  const latest = new Map<string, (typeof rows)[number]>();
  rows.forEach((t) => {
    const prev = latest.get(t.name);
    if (!prev || (t.period || 1) >= (prev.period || 1)) latest.set(t.name, t);
  });
  return [...latest.values()];
}

export function instPeopleProgress(data: TrainingData, inst: PlanInstance) {
  if (inst.status === "草稿" || inst.status === "待发布") return "";
  const rows = instPeopleRows(data, inst.id);
  if (!rows.length) return "";
  const done = rows.filter((t) => t.status === "已完成").length;
  return done + " / " + rows.length;
}

export function instObjectProgress(data: TrainingData, instId: string, tplTaskId: string) {
  const rows = data.personTasks.filter((t) => t.planId === instId && t.tplTaskId === tplTaskId);
  if (!rows.length) return "";
  const done = rows.filter((t) => t.status === "已完成" || t.status === "免修").length;
  return done + " / " + rows.length;
}

export const EVIDENCE_MODE_OPTS: { id: EvidenceMode; label: string }[] = [
  { id: "inherit", label: "沿用有效证" },
  { id: "gaps", label: "只补缺口" },
];

export function instEvidenceMode(inst: PlanInstance): EvidenceMode {
  return inst.evidenceMode === "gaps" ? "gaps" : "inherit";
}

export function instIsRetrain(data: TrainingData, inst: PlanInstance) {
  if (inst.retrain === true) return true;
  if (inst.retrain === false) return false;
  return instDef(data, inst)?.kind === "复训" || (inst.batch || "").indexOf("复训") >= 0;
}

export function instRetrainLabel(on: boolean) {
  return on ? "是" : "否";
}

export function evidenceModeLabel(mode: EvidenceMode) {
  return EVIDENCE_MODE_OPTS.find((x) => x.id === mode)?.label || "沿用有效证";
}

function seedPaperMakeup(type: string, prev?: TplTask): Pick<TplTask, "makeup" | "makeupN"> {
  if (!isPaperTplTask(type)) return {};
  const on = prev?.makeup !== false;
  return { makeup: on, makeupN: on ? Math.max(1, prev?.makeupN || 1) : 0 };
}

export function paperMakeupOf(task?: TplTask | null) {
  if (!task || !isPaperTplTask(task.type) || task.makeup === false) return { makeup: false, makeupN: 0 };
  return { makeup: true, makeupN: Math.max(1, task.makeupN || 1) };
}

export function paperMakeupLabel(task?: TplTask | null) {
  const mk = paperMakeupOf(task);
  return mk.makeup ? `允许 · ${mk.makeupN} 次` : "不允许";
}

export function paperMakeupForInst(data: TrainingData, inst: PlanInstance, paperId: string) {
  const tt = tplTaskList(data, inst).find((t) => isPaperTplTask(t.type) && t.objectId === paperId);
  return paperMakeupOf(tt);
}

export function examRowForName(data: TrainingData, name: string, post?: string): ExamRow {
  const p = data.people.find((x) => x.name === name);
  return {
    name,
    post: p?.post || post || "",
    className: personClass(data, name),
    score: null,
    status: "未开考",
  };
}

export function generatePlanTasks(data: TrainingData, inst: PlanInstance) {
  const due = inst.end || addDaysYmd(instDef(data, inst)?.dueDays || 30);
  tplPeople(data, inst).forEach((p, n) => {
    if (data.planTasks.some((t) => t.tplId === inst.id && t.name === p.name && (t.period || 1) === 1)) return;
    data.planTasks.push({
      id: `${uid("tk")}-${n}`,
      tplId: inst.id,
      name: p.name,
      post: p.post,
      dept: p.dept,
      due,
      status: "未开始",
      period: 1,
      doneIds: [],
    });
  });
}

function waiveFromHistory(data: TrainingData, inst: PlanInstance, person: string, tt: TplTask, same: TrainingData["personTasks"]) {
  const mode = instEvidenceMode(inst);
  const done = same.find((x) => x.status === "已完成" || x.status === "免修");
  if (mode === "inherit") return done;
  const def = instDef(data, inst);
  const item =
    data.items.find((i) => i.id === tt.itemId) ||
    matchPostModelItem(data, inst.post, tt.type, tt.objectId) ||
    matchModelItem(data, def?.modelId || inst.snapshot?.modelId, tt.type, tt.objectId);
  if (!item) return done;
  const ev = evalItem(data, person, item);
  if (!ev.pass) return undefined;
  return done || { doneAt: ev.doneAt, scoreRef: "", waiveReason: "已达标" };
}

export function seedPersonTasks(data: TrainingData, inst: PlanInstance) {
  const tasks = tplTaskList(data, inst);
  const due = inst.end || addDaysYmd(instDef(data, inst)?.dueDays || 30);
  tplPeople(data, inst).forEach((p) => {
    tasks.forEach((tt) => {
      if (data.personTasks.some((x) => x.planId === inst.id && x.person === p.name && x.tplTaskId === tt.id)) return;
      const kind = normalizeTplTaskType(tt.type);
      const same = data.personTasks.filter((x) => x.person === p.name && x.objectId === tt.objectId && normalizeTplTaskType(x.type) === kind);
      const doneSame = waiveFromHistory(data, inst, p.name, tt, same);
      const inProg = same.find((x) => x.status === "进行中" || x.status === "逾期");
      const examHit = same.find((x) => x.scoreRef);
      data.personTasks.push({
        id: uid("pt"),
        person: p.name,
        planId: inst.id,
        tplTaskId: tt.id,
        type: kind,
        objectId: tt.objectId,
        itemId: tt.itemId,
        countEval: Boolean(tt.itemId),
        status: doneSame ? "免修" : inProg ? inProg.status : "未开始",
        progress: doneSame ? 100 : inProg ? inProg.progress : 0,
        due: inProg && inProg.due && (!due || inProg.due < due) ? inProg.due : due,
        doneAt: doneSame ? doneSame.doneAt : "",
        scoreRef: examHit?.scoreRef || doneSame?.scoreRef || "",
        waiveReason: doneSame ? doneSame.waiveReason || "沿用已通过成绩" : "",
      });
    });
  });
}

function applyRuleToSession(sess: ExamSession, rule: PlanExamRule) {
  sess.windowMode = rule.windowMode;
  sess.start = rule.windowMode === "window" ? rule.start : "";
  sess.end = rule.windowMode === "window" ? rule.end : "";
  sess.when = sess.start;
  sess.pass = rule.pass;
  sess.minutes = rule.minutes;
  sess.attempts = rule.attempts;
  sess.makeup = rule.makeup;
  sess.makeupN = rule.makeup ? rule.makeupN : 0;
  sess.retrain = rule.retrain;
  sess.shuffleQ = rule.shuffleQ;
  sess.switchLimit = rule.switchLimit;
  sess.allowEarly = rule.allowEarly !== false;
  if (sess.snapshot) {
    sess.snapshot.pass = rule.pass;
    sess.snapshot.minutes = rule.minutes;
  }
  sess.status = sessionStatus(sess);
}

function syncExamRoster(data: TrainingData, sess: ExamSession, inst: PlanInstance) {
  const names = tplPeople(data, inst).map((p) => p.name);
  const keep: Record<string, ExamRow> = {};
  sess.rows.forEach((r) => {
    keep[r.name] = r;
  });
  const next = names.map((name) => keep[name] || examRowForName(data, name, inst.post));
  sess.rows.forEach((r) => {
    if (r.score != null && names.indexOf(r.name) < 0) next.push(r);
  });
  sess.rows = next;
  sess.n = next.length;
}

export function newPlanExamSession(
  data: TrainingData,
  inst: PlanInstance,
  paper: Paper,
  rule: PlanExamRule,
  period = 1,
): ExamSession {
  const names = tplPeople(data, inst).map((p) => p.name);
  const simId = paperSimCourseId(paper);
  const theoryId = paperTheoryCourseId(paper);
  const sess: ExamSession = {
    id: `ex-plan-${inst.id}-${paper.id}-p${period}`,
    title: paper.title.replace(/试卷$|卷$/, "") + "达标考" + (period > 1 ? ` · 第${period}期` : ""),
    kind: paper.kind,
    course: paper.course || paper.simCourse || paper.theoryCourse || "",
    courseId: simId || theoryId || paper.courseId || "",
    paperId: paper.id,
    paperTitle: paper.title,
    assemble: "固定试卷",
    start: "",
    end: "",
    when: "",
    windowMode: "open",
    retrain: false,
    posts: inst.post,
    tplId: inst.id,
    period,
    n: names.length,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: isSopOnlyKind(paper.kind),
    ueCourseId: isSopOnlyKind(paper.kind) ? simId || undefined : undefined,
    ueCourse: isSopOnlyKind(paper.kind) && simId ? paper.simCourse || "" : undefined,
    status: "考试中",
    pass: rule.pass,
    minutes: rule.minutes,
    snapshot: {
      paperId: paper.id,
      pass: rule.pass,
      minutes: rule.minutes,
      questions: (paper.questions || []).map(cloneQs),
    },
    rows: names.map((name) => examRowForName(data, name, inst.post)),
  };
  applyRuleToSession(sess, rule);
  return sess;
}

export function ensurePlanExamSessions(data: TrainingData, inst: PlanInstance) {
  if (["草稿", "待发布", "已结束", "已归档", "停用"].indexOf(inst.status) >= 0) return;
  const ruleMap = new Map(examRulesForInst(data, inst).map((r) => [r.paperId, r]));
  tplPaperIds(data, inst).forEach((pid) => {
    const paper = paperById(data, pid);
    if (!paper) return;
    const base = ruleMap.get(pid) || defaultExamRule(paper, data, inst.post);
    const mk = paperMakeupForInst(data, inst, pid);
    const rule = { ...base, makeup: mk.makeup, makeupN: mk.makeupN, retrain: false };
    const list = sessionsForTplPaper(data, inst, pid, 1);
    if (list.length) {
      list.forEach((ex) => {
        syncExamRoster(data, ex, inst);
        applyRuleToSession(ex, rule);
      });
    } else {
      data.sessions.push(newPlanExamSession(data, inst, paper, rule, 1));
    }
  });
}

export function publishPlanInstance(data: TrainingData, inst: PlanInstance) {
  const def = planTplDefById(data, inst.tplId);
  const model = publishedModelForPost(data, inst.post) || publishedModelForPost(data, def?.post);
  inst.snapshot = {
    modelId: model?.id || def?.modelId || inst.snapshot?.modelId || "",
    modelVer: model?.ver || def?.modelVer || inst.snapshot?.modelVer || "",
    tplVer: def?.ver || inst.snapshot?.tplVer || "v1.0",
    courseVers: courseVerSnapshotForInst(data, inst),
  };
  inst.status = "进行中";
  generatePlanTasks(data, inst);
  seedPersonTasks(data, inst);
  ensurePlanExamSessions(data, inst);
}

export function personCourseLastLearn(t: PersonTask) {
  if (normalizeTplTaskType(t.type) === "试卷") return "";
  const live = (t.lastLearnAt || "").trim();
  if (live) return live;
  if (t.status === "已完成" || t.status === "免修") return t.doneAt || "";
  return "";
}

export function saveInstExamRule(data: TrainingData, inst: PlanInstance, rule: PlanExamRule) {
  const next = rule;
  const liveRules = examRulesForInst(data, inst);
  inst.examRules = liveRules.map((r) => (r.paperId === next.paperId ? { ...next } : r));
  sessionsForTplPaper(data, inst, next.paperId).forEach((ex) => applyRuleToSession(ex, next));
}

export function validateExamRules(rules: PlanExamRule[]) {
  for (const r of rules) {
    if (r.windowMode === "window" && (!r.start || !r.end)) return "统考须填写开考起止时间";
  }
  return "";
}

export function validatePublishInst(data: TrainingData, inst: PlanInstance) {
  if (!tplPeople(data, inst).length) return "请选择培训人员";
  return validateExamRules(examRulesForInst(data, inst));
}

export function reindexTplTasks(data: TrainingData, tplId: string) {
  data.tplTasks
    .filter((t) => t.tplId === tplId)
    .sort((a, b) => a.order - b.order)
    .forEach((t, i) => {
      t.order = i + 1;
    });
}

export function moveTplTask(data: TrainingData, tplId: string, id: string, dir: -1 | 1) {
  const list = data.tplTasks.filter((t) => t.tplId === tplId).sort((a, b) => a.order - b.order);
  const i = list.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  const tmp = list[i].order;
  list[i].order = list[j].order;
  list[j].order = tmp;
}

function nextTplTaskOrder(data: TrainingData, tplId: string) {
  const list = data.tplTasks.filter((t) => t.tplId === tplId);
  return (list.length ? Math.max(...list.map((x) => x.order)) : 0) + 1;
}

function insertCourseTplTask(data: TrainingData, tpl: PlanTpl, courseId: string) {
  const list = tplTaskList(data, tpl);
  const hit = list.find((t) => !isPaperTplTask(t.type) && t.objectId === courseId);
  if (hit) return hit;
  const item = matchPostModelItem(data, tpl.post, "课程", courseId);
  const row: TplTask = {
    id: uid("tt"),
    tplId: tpl.id,
    type: "课程",
    objectId: courseId,
    itemId: item?.id || "",
    countEval: Boolean(item),
    locked: Boolean(item),
    order: nextTplTaskOrder(data, tpl.id),
    preId: "",
  };
  data.tplTasks.push(row);
  return row;
}

function wirePaperTaskPrereqs(data: TrainingData, tpl: PlanTpl, paperTask: TplTask) {
  if (paperTask.preId) return;
  const paper = paperById(data, paperTask.objectId);
  if (!paper) return;
  const tasks = tplTaskList(data, tpl);
  const linked = paperLinkedCourseIds(paper)
    .map((cid) => tasks.find((t) => !isPaperTplTask(t.type) && t.objectId === cid))
    .filter((t): t is TplTask => Boolean(t));
  if (!linked.length) return;
  for (let i = 1; i < linked.length; i += 1) {
    if (!linked[i].preId) linked[i].preId = linked[i - 1].id;
  }
  paperTask.preId = linked[linked.length - 1].id;
  if (paperTask.retrainOnFail == null) paperTask.retrainOnFail = true;
}

export function ensurePaperLinkedCourses(data: TrainingData, tpl: PlanTpl, paperId: string, paperTask?: TplTask | null) {
  const paper = paperById(data, paperId);
  if (!paper) return;
  paperLinkedCourseIds(paper).forEach((cid) => insertCourseTplTask(data, tpl, cid));
  const task = paperTask || tplTaskList(data, tpl).find((t) => isPaperTplTask(t.type) && t.objectId === paperId);
  if (task) wirePaperTaskPrereqs(data, tpl, task);
}

export function addTplTask(data: TrainingData, tpl: PlanTpl, type: string, objectId: string) {
  const list = tplTaskList(data, tpl);
  const kind = normalizeTplTaskType(type);
  if (list.some((t) => t.objectId === objectId && normalizeTplTaskType(t.type) === kind)) return null;
  if (isPaperTplTask(kind)) ensurePaperLinkedCourses(data, tpl, objectId);
  const item = matchPostModelItem(data, tpl.post, kind, objectId);
  const row: TplTask = {
    id: uid("tt"),
    tplId: tpl.id,
    type: kind,
    objectId,
    itemId: item?.id || "",
    countEval: Boolean(item),
    locked: Boolean(item),
    order: nextTplTaskOrder(data, tpl.id),
    preId: "",
    ...seedPaperMakeup(kind),
  };
  data.tplTasks.push(row);
  if (isPaperTplTask(kind)) wirePaperTaskPrereqs(data, tpl, row);
  tpl.updatedAt = nowStamp();
  return row;
}

export function rematchTplTasksToPost(data: TrainingData, tpl: PlanTpl) {
  const model = publishedModelForPost(data, tpl.post);
  tpl.modelId = model?.id || "";
  tpl.modelVer = model?.ver || "";
  data.tplTasks
    .filter((t) => t.tplId === tpl.id)
    .forEach((t) => {
      const item = matchPostModelItem(data, tpl.post, t.type, t.objectId);
      t.itemId = item?.id || "";
      t.countEval = Boolean(item);
    });
  data.personTasks.forEach((pt) => {
    const tt = data.tplTasks.find((t) => t.id === pt.tplTaskId);
    if (!tt || tt.tplId !== tpl.id) return;
    pt.itemId = tt.itemId;
    pt.countEval = tt.countEval;
  });
  tpl.updatedAt = nowStamp();
}

export function removeTplTask(data: TrainingData, tplId: string, taskId: string) {
  data.tplTasks = data.tplTasks.filter((n) => n.id !== taskId);
  data.tplTasks.forEach((n) => {
    if (n.tplId === tplId && n.preId === taskId) n.preId = "";
  });
  reindexTplTasks(data, tplId);
}

export function instDueEnd(def?: PlanTpl | null, start?: string) {
  return addDaysYmd(def?.dueDays || 30, start);
}

export function defaultWindowRange(startYmd: string, endYmd: string) {
  return {
    start: startYmd ? `${startYmd} 09:00` : "",
    end: endYmd ? `${endYmd} 18:00` : "",
  };
}
