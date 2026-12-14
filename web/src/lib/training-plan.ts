import { courseVerSnapshotForInst } from "@/lib/course-editor";
import { addDaysYmd, nowStamp, uid } from "@/lib/clone";
import { examSessionHasSubmission, rowNeedsReview, rowPhase } from "@/lib/exam-plan";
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
import { paperIsReleased, paperSelectableInPlan } from "@/lib/paper-editor";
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

/** 培训计划添加「试卷」任务时下拉选项（排除草稿） */
export function publishedPapers(data: TrainingData) {
  return data.papers.filter((p) => paperSelectableInPlan(p));
}

export function publishedCourses(data: TrainingData) {
  return data.teachCourses.filter((c) => c.status === "已发布");
}

export function objectOptions(data: TrainingData, type: string) {
  if (isPaperTplTask(type)) return publishedPapers(data).map((p) => ({ id: p.id, title: p.title }));
  return publishedCourses(data).map((c) => ({ id: c.id, title: c.title }));
}

export function planTplPosts(tpl?: Pick<PlanTpl, "post" | "posts"> | null): string[] {
  if (!tpl) return [];
  if (tpl.posts?.length) return tpl.posts.filter(Boolean);
  if (!tpl.post?.trim()) return [];
  return tpl.post
    .split(/[、,，]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function planTplPostsLabel(tpl?: Pick<PlanTpl, "post" | "posts"> | null) {
  return planTplPosts(tpl).join("、") || tpl?.post || "";
}

export function peopleOnPost(data: TrainingData, post: string) {
  return data.people.filter((p) => p.enabled !== "禁用" && (!post || p.post === post));
}

export function peopleOnPosts(data: TrainingData, posts: string[]) {
  const set = new Set(posts.filter(Boolean));
  if (!set.size) return [];
  return data.people.filter((p) => p.enabled !== "禁用" && set.has(p.post));
}

export function allPlantPeopleNames(data: TrainingData) {
  return data.people.filter((p) => p.enabled !== "禁用").map((p) => p.name);
}

export function makeupCountValue(row: { makeup?: boolean; makeupN?: number }) {
  if (row.makeupN != null) return Math.max(0, row.makeupN);
  return row.makeup === false ? 0 : 1;
}

export function applyMakeupCount(n: number) {
  const c = Math.max(0, Math.floor(Number(n) || 0));
  return { makeup: c > 0, makeupN: c };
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
    pass: defs.pass,
    minutes: defs.minutes,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    retrain: false,
    shuffleQ: false,
    switchLimit: 0,
    allowEarly: true,
  };
}

function seedPaperMakeup(type: string, prev?: TplTask): Pick<TplTask, "makeup" | "makeupN"> {
  if (!isPaperTplTask(type)) return {};
  return applyMakeupCount(prev ? makeupCountValue(prev) : 1);
}

export function paperMakeupOf(task?: TplTask | null) {
  if (!task || !isPaperTplTask(task.type)) return { makeup: false, makeupN: 0 };
  return applyMakeupCount(makeupCountValue(task));
}

export function paperMakeupLabel(task?: TplTask | null) {
  const mk = paperMakeupOf(task);
  return mk.makeup ? `${mk.makeupN} 次` : "不允许";
}

export function tplTaskPaperMakeup(data: TrainingData, tpl: PlanTpl | null | undefined, paperId: string) {
  const tt = tpl ? tplTaskList(data, tpl).find((t) => isPaperTplTask(t.type) && t.objectId === paperId) : undefined;
  return paperMakeupOf(tt);
}

export function examRulesFromPapers(
  data: TrainingData,
  paperIds: string[],
  prev?: PlanExamRule[],
  post?: string,
  tpl?: PlanTpl | null,
) {
  const keep = new Map((prev || []).map((r) => [r.paperId, r]));
  return paperIds
    .map((id) => {
      const paper = paperById(data, id);
      if (!paper) return keep.get(id);
      const hit = keep.get(id);
      if (hit) return hit;
      const rule = defaultExamRule(paper, data, post);
      if (tpl) {
        const mk = tplTaskPaperMakeup(data, tpl, id);
        rule.makeup = mk.makeup;
        rule.makeupN = mk.makeupN;
      }
      return rule;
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

/** 考试中心行副文案 · 任务派发名（优先 sessionId 反查） */
export function learnerExamDispatchLabel(data: TrainingData, ex: ExamSession) {
  const bySession = (data.dispatchJobs || []).find((j) => j.sessionId === ex.id);
  if (bySession?.title) return bySession.title;
  if (ex.tplId?.startsWith("dj-")) {
    const dj = (data.dispatchJobs || []).find((j) => j.id === ex.tplId);
    if (dj?.title) return dj.title;
  }
  return "";
}

export function passLineForPlanPaper(data: TrainingData, planId: string, paperId: string) {
  const inst = data.planInstances.find((p) => p.id === planId);
  if (!inst) {
    if (planId.startsWith("dj-")) {
      const dj = (data.dispatchJobs || []).find((j) => j.id === planId);
      if (dj?.examRule) return dj.examRule.pass;
    }
    return paperById(data, paperId)?.pass ?? 60;
  }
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
  const ex = data.sessions.find((s) => s.id === part.scoreRef);
  const er = ex?.rows.find((r) => r.name === person);
  const pending = Boolean(ex && er && rowNeedsReview(ex, er));
  const inst = data.planInstances.find((p) => p.id === planId);
  const canonical = inst ? primaryPlanPaperSession(data, inst, paperId) : undefined;
  const scoreRef = canonical && !data.sessions.some((s) => s.id === part.scoreRef) ? canonical.id : part.scoreRef;
  data.personTasks.forEach((t) => {
    if (t.person !== person || t.planId !== planId || t.objectId !== paperId) return;
    if (normalizeTplTaskType(t.type) !== "试卷") return;
    t.progress = 100;
    t.doneAt = part.doneAt;
    t.scoreRef = scoreRef;
    t.status = pending ? "待批阅" : er?.passed === false ? "不及格" : score >= line ? "已完成" : "不及格";
  });
  syncPlanTaskStatus(data, planId, person);
}

/** 理论交卷后：班次个人任务与人员汇总（row 已由 persistTheoryExamRow 写入） */
export function syncPlanFromExamSubmit(
  data: TrainingData,
  ex: ExamSession,
  person: string,
  score: number,
  part: { doneAt: string },
) {
  if (!ex.tplId || !ex.paperId) return;
  applyPaperScoreForPlan(data, person, ex.tplId, ex.paperId, score, {
    doneAt: part.doneAt,
    scoreRef: ex.id,
  });
}

export function examRuleSummary(rule: PlanExamRule, makeup?: { makeup: boolean; makeupN: number }) {
  const mk = makeup || rule;
  const mkText = mk.makeup ? `补考 ${mk.makeupN || 1}` : "不可补考";
  return `及格 ${rule.pass} · ${rule.minutes} 分钟 · ${mkText}`;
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

const PERSON_TASK_DONE = new Set(["已完成", "免修", "不及格", "待批阅", "已提交"]);

export function personPlanProgress(data: TrainingData, name: string, planId: string) {
  const rows = data.personTasks.filter((t) => t.person === name && t.planId === planId);
  if (!rows.length) return "";
  const done = rows.filter((t) => PERSON_TASK_DONE.has(t.status) || t.progress >= 100).length;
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

export function examSessionForPersonPaper(data: TrainingData, instId: string, paperId: string, scoreRef?: string) {
  const inst = data.planInstances.find((p) => p.id === instId);
  if (!inst) {
    if (scoreRef) return data.sessions.find((s) => s.id === scoreRef);
    return undefined;
  }
  const candidates = sessionsForTplPaper(data, inst, paperId);
  if (scoreRef) {
    const byRef = candidates.find((s) => s.id === scoreRef) || data.sessions.find((s) => s.id === scoreRef);
    if (byRef) return byRef;
  }
  return primaryPlanPaperSession(data, inst, paperId);
}

/** 名册读 row：合并 scoreRef 场次与全部同班次同试卷场次，取已有交卷记录者 */
export function examPersonPaperRow(
  data: TrainingData,
  instId: string,
  paperId: string,
  person: string,
  scoreRef?: string,
) {
  const inst = data.planInstances.find((p) => p.id === instId);
  const sessions: ExamSession[] = [];
  if (scoreRef) {
    const byId = data.sessions.find((s) => s.id === scoreRef);
    if (byId) sessions.push(byId);
  }
  if (inst) {
    sessionsForTplPaper(data, inst, paperId).forEach((s) => {
      if (!sessions.some((x) => x.id === s.id)) sessions.push(s);
    });
  }
  let fallbackEx: ExamSession | undefined;
  let fallbackRow: ExamRow | undefined;
  for (const ex of sessions) {
    const row = ex.rows.find((r) => r.name === person);
    if (!row) continue;
    if (row.score != null || row.submittedAt) return { ex, row };
    if (!fallbackRow) {
      fallbackEx = ex;
      fallbackRow = row;
    }
  }
  if (inst) {
    const ex = primaryPlanPaperSession(data, inst, paperId);
    const row = ex?.rows.find((r) => r.name === person);
    if (row && (row.score != null || row.submittedAt)) return { ex, row };
    if (!fallbackRow && row) return { ex, row };
  }
  return { ex: fallbackEx, row: fallbackRow };
}

/** 同班次同试卷可能有多场次（种子 id 与发布生成 id）；管理端须与学员 scoreRef 对齐 */
export function primaryPlanPaperSession(data: TrainingData, inst: PlanInstance, paperId: string) {
  const list = sessionsForTplPaper(data, inst, paperId);
  if (!list.length) return undefined;
  if (list.length === 1) return list[0];
  const refIds = new Set(
    data.personTasks
      .filter((t) => t.planId === inst.id && t.objectId === paperId && t.scoreRef)
      .map((t) => t.scoreRef as string),
  );
  for (const id of refIds) {
    const hit = list.find((s) => s.id === id);
    if (hit) return hit;
  }
  return list.find((s) => examSessionHasSubmission(s)) || list.find((s) => s.rows.some((r) => r.submittedAt || r.score != null)) || list[0];
}

export function syncPlanTaskStatus(data: TrainingData, planId: string, person: string) {
  const row = data.planTasks.find((t) => t.tplId === planId && t.name === person);
  if (!row) return;
  row.status = personInstStatus(data, planId, person);
  const done = data.personTasks.filter(
    (t) => t.person === person && t.planId === planId && (t.status === "已完成" || t.status === "免修"),
  ).length;
  const total = data.personTasks.filter((t) => t.person === person && t.planId === planId).length;
  if (total && done === total) row.completedAt = row.completedAt || nowStamp();
}

/** 人员在该班次上的汇总状态（与学员端考试「待考」、名册 rowPhase 对齐） */
export function personInstStatus(data: TrainingData, instId: string, name: string, draft = false) {
  const tasks = data.personTasks.filter((t) => t.person === name && t.planId === instId);
  if (draft) return "草稿";
  if (!tasks.length) {
    const pt = data.planTasks.find((t) => t.tplId === instId && t.name === name);
    return pt?.status || "未开始";
  }
  if (tasks.every((t) => t.status === "已完成" || t.status === "免修")) return "已完成";
  if (tasks.some((t) => t.status === "逾期")) return "逾期";
  if (tasks.some((t) => t.status === "待批阅" || t.status === "已提交")) return "待批阅";
  if (tasks.some((t) => t.status === "不及格")) return "不及格";

  const open = tasks.filter(
    (t) =>
      t.status !== "已完成" &&
      t.status !== "免修" &&
      t.status !== "不及格" &&
      t.status !== "逾期" &&
      t.status !== "待批阅" &&
      t.status !== "已提交",
  );
  if (open.length && open.every((t) => normalizeTplTaskType(t.type) === "试卷")) {
    let fallback = "未开始";
    for (const t of open) {
      const { ex, row: er } = examPersonPaperRow(data, instId, t.objectId, name, t.scoreRef);
      if (!ex || !er) continue;
      const ph = rowPhase(ex, er);
      if (ph === "进行中") return "进行中";
      if (ph === "待考") return "待考";
      if (ph === "待批阅" || ph === "已提交") return "待批阅";
      if (ph === "已批阅") return "已完成";
      if (ph === "逾期") return "逾期";
      fallback = ph;
    }
    return fallback;
  }

  if (open.some((t) => t.status === "进行中")) return "进行中";
  if (open.every((t) => t.status === "未开始")) return "未开始";
  return "进行中";
}

export function instPeopleDoneCount(data: TrainingData, inst: PlanInstance) {
  if (inst.status === "草稿" || inst.status === "待发布") return null;
  const rows = instPeopleRows(data, inst.id);
  if (!rows.length) return null;
  return rows.filter((t) => t.status === "已完成").length;
}

export function instPeopleProgress(data: TrainingData, inst: PlanInstance) {
  const done = instPeopleDoneCount(data, inst);
  if (done == null) return "";
  const rows = instPeopleRows(data, inst.id);
  return done + " / " + rows.length;
}

export function instObjectDoneCount(data: TrainingData, instId: string, tplTaskId: string) {
  const rows = data.personTasks.filter((t) => t.planId === instId && t.tplTaskId === tplTaskId);
  if (!rows.length) return null;
  return rows.filter((t) => t.status === "已完成" || t.status === "免修").length;
}

export function instObjectProgress(data: TrainingData, instId: string, tplTaskId: string) {
  const done = instObjectDoneCount(data, instId, tplTaskId);
  if (done == null) return "";
  const rows = data.personTasks.filter((t) => t.planId === instId && t.tplTaskId === tplTaskId);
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

export function paperMakeupForInst(data: TrainingData, inst: PlanInstance, paperId: string) {
  const rule = examRulesForInst(data, inst).find((r) => r.paperId === paperId);
  if (!rule) return { makeup: true, makeupN: 1 };
  const on = rule.makeup !== false;
  return { makeup: on, makeupN: on ? Math.max(1, rule.makeupN || 1) : 0 };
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
  const due = inst.end || addDaysYmd(30);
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

function waiveFromHistory(inst: PlanInstance, same: TrainingData["personTasks"]) {
  const mode = instEvidenceMode(inst);
  const done = same.find((x) => x.status === "已完成" || x.status === "免修");
  if (mode === "inherit") return done;
  return undefined;
}

export function seedPersonTasks(data: TrainingData, inst: PlanInstance) {
  const tasks = tplTaskList(data, inst);
  const due = inst.end || addDaysYmd(30);
  tplPeople(data, inst).forEach((p) => {
    tasks.forEach((tt) => {
      if (data.personTasks.some((x) => x.planId === inst.id && x.person === p.name && x.tplTaskId === tt.id)) return;
      const kind = normalizeTplTaskType(tt.type);
      const same = data.personTasks.filter((x) => x.person === p.name && x.objectId === tt.objectId && normalizeTplTaskType(x.type) === kind);
      const doneSame = waiveFromHistory(inst, same);
      const inProg = same.find((x) => x.status === "进行中" || x.status === "逾期");
      const examHit = same.find((x) => x.scoreRef);
      data.personTasks.push({
        id: uid("pt"),
        person: p.name,
        planId: inst.id,
        tplTaskId: tt.id,
        type: kind,
        objectId: tt.objectId,
        itemId: "",
        countEval: false,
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
  sess.retrain = false;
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
    const rule = { ...base, retrain: false };
    const list = sessionsForTplPaper(data, inst, pid, 1);
    if (list.length) {
      const primary = primaryPlanPaperSession(data, inst, pid) || list[0];
      syncExamRoster(data, primary, inst);
      applyRuleToSession(primary, rule);
      list.forEach((ex) => {
        if (ex.id === primary.id) return;
        syncExamRoster(data, ex, inst);
        applyRuleToSession(ex, rule);
      });
    } else {
      data.sessions.push(newPlanExamSession(data, inst, paper, rule, 1));
    }
  });
}

export function publishPlanInstance(data: TrainingData, inst: PlanInstance) {
  inst.snapshot = {
    modelId: "",
    modelVer: "",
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
  const row: TplTask = {
    id: uid("tt"),
    tplId: tpl.id,
    type: "课程",
    objectId: courseId,
    itemId: "",
    countEval: false,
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
  if (paperTask.retrainOnFail == null) paperTask.retrainOnFail = false;
}

export function canUnpublishPlanTpl(data: TrainingData, tplId: string) {
  const tpl = planTplDefById(data, tplId);
  if (!tpl || tpl.status !== "已发布") return false;
  return tplRefInstances(data, tplId).length === 0;
}

export function unpublishPlanTpl(tpl: PlanTpl) {
  tpl.status = "草稿";
  tpl.updatedAt = nowStamp();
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
  if (isPaperTplTask(kind)) {
    if (!paperSelectableInPlan(paperById(data, objectId))) return null;
    ensurePaperLinkedCourses(data, tpl, objectId);
  }
  const row: TplTask = {
    id: uid("tt"),
    tplId: tpl.id,
    type: kind,
    objectId,
    itemId: "",
    countEval: false,
    order: nextTplTaskOrder(data, tpl.id),
    preId: "",
    ...seedPaperMakeup(kind),
  };
  data.tplTasks.push(row);
  if (isPaperTplTask(kind)) wirePaperTaskPrereqs(data, tpl, row);
  tpl.updatedAt = nowStamp();
  return row;
}

export function appendBlankTplTask(data: TrainingData, tpl: PlanTpl) {
  const row: TplTask = {
    id: uid("tt"),
    tplId: tpl.id,
    type: "课程",
    objectId: "",
    itemId: "",
    countEval: false,
    order: nextTplTaskOrder(data, tpl.id),
    preId: "",
  };
  data.tplTasks.push(row);
  tpl.updatedAt = nowStamp();
  return row;
}

export function syncTplTaskEvalTags(data: TrainingData, tpl: PlanTpl) {
  data.tplTasks
    .filter((t) => t.tplId === tpl.id)
    .forEach((t) => {
      if (!t.objectId) {
        t.itemId = "";
        t.countEval = false;
      }
    });
  tpl.updatedAt = nowStamp();
}

export type TplTaskBindPatch = Partial<Pick<TplTask, "type" | "objectId" | "preId" | "makeup" | "makeupN">>;

export function patchTplTask(
  data: TrainingData,
  tpl: PlanTpl,
  taskId: string,
  patch: TplTaskBindPatch,
): string | null {
  const row = data.tplTasks.find((t) => t.id === taskId && t.tplId === tpl.id);
  if (!row) return "未找到任务";
  const list = tplTaskList(data, tpl);

  if (patch.type != null) {
    const kind = normalizeTplTaskType(patch.type);
    row.type = kind;
    if (!patch.objectId) {
      row.objectId = "";
      row.itemId = "";
      row.countEval = false;
      delete row.makeup;
      delete row.makeupN;
    }
    if (!isPaperTplTask(kind)) {
      delete row.makeup;
      delete row.makeupN;
    }
  }

  if (patch.objectId !== undefined) {
    const objectId = patch.objectId;
    if (!objectId) {
      row.objectId = "";
      row.itemId = "";
      row.countEval = false;
      delete row.makeup;
      delete row.makeupN;
    } else {
      const kind = normalizeTplTaskType(row.type);
      if (list.some((t) => t.id !== taskId && t.objectId === objectId && normalizeTplTaskType(t.type) === kind)) {
        return "该对象已在任务清单中";
      }
      if (isPaperTplTask(kind)) {
        const paper = paperById(data, objectId);
        if (!paperSelectableInPlan(paper)) return "草稿试卷不可加入方案";
        ensurePaperLinkedCourses(data, tpl, objectId, row);
      }
      row.objectId = objectId;
      Object.assign(row, seedPaperMakeup(kind));
      row.itemId = "";
      row.countEval = false;
      if (isPaperTplTask(kind)) wirePaperTaskPrereqs(data, tpl, row);
    }
  }

  if (patch.preId !== undefined) row.preId = patch.preId;

  if (patch.makeupN !== undefined) Object.assign(row, applyMakeupCount(patch.makeupN));
  else if (patch.makeup !== undefined) Object.assign(row, applyMakeupCount(patch.makeup ? makeupCountValue(row) || 1 : 0));

  tpl.updatedAt = nowStamp();
  return null;
}

export function importTplTaskDrafts(
  data: TrainingData,
  tpl: PlanTpl,
  drafts: { id: string; type: string; objectId: string; preId: string; makeup?: boolean; makeupN?: number }[],
) {
  const idMap = new Map<string, string>();
  drafts
    .filter((d) => d.objectId.trim())
    .forEach((d) => {
      const added = addTplTask(data, tpl, d.type, d.objectId);
      if (added) {
        idMap.set(d.id, added.id);
        if (isPaperTplTask(d.type) && (d.makeupN !== undefined || d.makeup !== undefined)) {
          Object.assign(added, applyMakeupCount(d.makeupN != null ? d.makeupN : d.makeup === false ? 0 : 1));
        }
      }
    });
  drafts.forEach((d) => {
    const tid = idMap.get(d.id);
    if (!tid || !d.preId) return;
    const mapped = idMap.get(d.preId) || d.preId;
    const row = data.tplTasks.find((t) => t.id === tid);
    if (row) row.preId = mapped;
  });
  syncTplTaskEvalTags(data, tpl);
}

export function removeTplTask(data: TrainingData, tplId: string, taskId: string) {
  data.tplTasks = data.tplTasks.filter((n) => n.id !== taskId);
  data.tplTasks.forEach((n) => {
    if (n.tplId === tplId && n.preId === taskId) n.preId = "";
  });
  reindexTplTasks(data, tplId);
}

export function instDueEnd(_def?: PlanTpl | null, start?: string) {
  return addDaysYmd(30, start);
}

export function defaultWindowRange(startYmd: string, endYmd: string) {
  return {
    start: startYmd ? `${startYmd} 09:00` : "",
    end: endYmd ? `${endYmd} 18:00` : "",
  };
}
