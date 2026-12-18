import { QUIZ, SOP, USERS } from "@/data/seed";
import {
  courseVisibleToLearners,
  ensureCoursePack,
  ensureCourseQuizzes,
  quizIsVisibleToLearners,
  resolveLearnerQuiz,
} from "@/lib/course-editor";
import { cloneQuestion, questionsForPaper } from "@/data/runtime";
import { addDaysYmd, hitAll, nowStamp, todayYmd, toRoute, uniq } from "@/lib/clone";
import { isSubjectiveQ } from "@/lib/paper-editor";
import { fillTheoryQuestionScores } from "@/lib/paper-editor";
import { isSopOnlyKind } from "@/lib/paper-kind";
import { learnerCourseProgressBreakdown } from "@/lib/phase-quiz";
import {
  clearSopPhaseQuizMarks,
  clearSopSimProgress,
  isLearnerPrototypeCourse,
  isLearnerPrototypeSimTarget,
  isSopPackSim,
  sopDemo,
  sopPractice,
  sopSimFinished,
} from "@/lib/sop-sim-session";
import type {
  CompItem,
  CoursePack,
  ExamRow,
  ExamSession,
  LearnerCourse,
  Person,
  PlanInstance,
  PlanTpl,
  Question,
  Retrain,
  TplTask,
  TeachCourse,
  TeachQuiz,
  TrainingData,
  User,
} from "@/types/training";

export { nowStamp } from "@/lib/clone";

export function userOf(data: TrainingData): User | null {
  if (!data.session.userId) return null;
  return (USERS as Record<string, User>)[data.session.userId] || null;
}

/** 原型：人员任务外键对齐用户ID 时用 account；无 account 则退回姓名 */
export function learnerUserKey(data: TrainingData, personName: string) {
  const p = data.people.find((x) => x.name === personName);
  if (p?.account?.trim()) return p.account.trim();
  return personName;
}

export function sysParamValue(data: TrainingData, id: string, fallback: string) {
  return data.params.find((p) => p.id === id)?.value?.trim() || fallback;
}

function paramScore(data: TrainingData, id: string, fallback: number) {
  const v = Number(sysParamValue(data, id, String(fallback)));
  if (!Number.isFinite(v)) return fallback;
  return Math.min(100, Math.max(0, Math.round(v)));
}

export function quizPassLine(data: TrainingData) {
  return paramScore(data, "p-quiz", 60);
}

export function isStaffRole(role?: string) {
  return role === "admin";
}

export function teachCourseTitle(data: TrainingData, id: string) {
  return data.teachCourses.find((x) => x.id === id)?.title || id;
}

export function learnerCourse(data: TrainingData, id: string): LearnerCourse | null {
  const t = data.teachCourses.find((c) => c.id === id);
  if (!t) return null;
  const lessons = (t.pack?.sections || []).reduce((n, s) => n + s.lessons.length, 0);
  return {
    id: t.id,
    type: t.type === "三维实训" ? "sop" : t.type === "设备认知" ? "cogn" : "web",
    title: t.title,
    kind: t.type,
    hours: t.hours,
    org: t.posts,
    points: lessons || (t.chapters || []).length || 4,
    desc: "",
  };
}

export function coursePackOf(data: TrainingData, id: string): CoursePack | null {
  const t = data.teachCourses.find((c) => c.id === id);
  if (!t) return null;
  return t.pack || null;
}

export function normalizeTplTaskType(type: string): "课程" | "试卷" {
  if (type === "试卷" || type === "理论考试" || type === "综合考试") return "试卷";
  return "课程";
}

export function isPaperTplTask(type: string) {
  return normalizeTplTaskType(type) === "试卷";
}

export function taskObjectTitle(data: TrainingData, type: string, objectId: string) {
  const kind = normalizeTplTaskType(type);
  if (kind === "试卷") return paperById(data, objectId)?.title || objectId || "—";
  return teachCourseTitle(data, objectId) || objectId || "—";
}

export function tplTaskList(data: TrainingData, tplOrInst?: PlanTpl | PlanInstance | null) {
  if (!tplOrInst) return [];
  const defId = "tplId" in tplOrInst && tplOrInst.tplId ? tplOrInst.tplId : tplOrInst.id;
  const instId = "tplId" in tplOrInst ? tplOrInst.id : "";
  const fromDef = data.tplTasks.filter((t) => t.tplId === defId || t.tplId === tplOrInst.id);
  if (fromDef.length) return fromDef;
  return data.tplTasks.filter((t) => t.tplId === instId);
}

export function tplCourseIds(data: TrainingData, tpl?: PlanTpl | PlanInstance | null) {
  const ids: string[] = [];
  tplTaskList(data, tpl).forEach((t) => {
    if (!isPaperTplTask(t.type) && ids.indexOf(t.objectId) < 0) ids.push(t.objectId);
  });
  return ids;
}

export function tplPaperIds(data: TrainingData, tpl?: PlanTpl | PlanInstance | null) {
  const ids: string[] = [];
  tplTaskList(data, tpl).forEach((t) => {
    if (isPaperTplTask(t.type) && ids.indexOf(t.objectId) < 0) ids.push(t.objectId);
  });
  return ids;
}

export function planTplById(data: TrainingData, id?: string) {
  if (!id) return undefined;
  return data.planInstances.find((t) => t.id === id);
}

export function planTplDefById(data: TrainingData, id?: string) {
  if (!id) return undefined;
  return data.planTpls.find((t) => t.id === id);
}

export function instDef(data: TrainingData, inst?: PlanInstance | null) {
  if (!inst) return undefined;
  if (inst.kind) return inst as unknown as PlanTpl;
  return planTplDefById(data, inst.tplId) || (inst as unknown as PlanTpl);
}

export function planKindOf(data: TrainingData, t?: PlanInstance | PlanTpl | null) {
  if (!t) return "在岗";
  const d = "tplId" in t ? instDef(data, t) : t;
  return (d && d.kind) || "在岗";
}

export function planMatchesFlag(data: TrainingData, t: PlanInstance | PlanTpl, flag: string) {
  if (hitAll(flag)) return true;
  if (!("batch" in t)) return false;
  const inst = t as PlanInstance;
  return planMatchesBatch(inst, flag);
}

export function planMatchesBatch(inst: PlanInstance, batch: string) {
  if (hitAll(batch)) return true;
  return inst.batch === batch || (inst.batch || "").indexOf(batch) >= 0;
}

export function planPassLine(_t: PlanInstance | PlanTpl | undefined, kind: string) {
  return kind === "实训" || kind === "实操" ? 80 : 60;
}

export function planPassLabel(t?: PlanInstance | PlanTpl | null) {
  return t ? "综合达标 · 60 / 80" : "综合达标 · 60";
}

export function planPassShort(t?: PlanInstance | PlanTpl | null) {
  return t ? "60 / 80" : "—";
}

export function courseNames(data: TrainingData, ids: string[]) {
  return ids.map((id) => teachCourseTitle(data, id)).join(" / ") || "—";
}

export function paperById(data: TrainingData, id?: string) {
  return data.papers.find((p) => p.id === id);
}

export function paperKinds(data: TrainingData, ids: string[]) {
  const kinds: string[] = [];
  ids.forEach((id) => {
    const k = paperById(data, id)?.kind || "";
    if (k && kinds.indexOf(k) < 0) kinds.push(k);
  });
  return kinds.join(" / ") || "—";
}

export function paperNames(data: TrainingData, ids: string[]) {
  return ids.map((id) => paperById(data, id)?.title || id).join(" / ") || "—";
}

export function tplPeople(data: TrainingData, tpl?: PlanInstance | null) {
  if (!tpl) return [];
  const names = tpl.peopleNames || [];
  return data.people.filter((p) => names.indexOf(p.name) >= 0);
}

export function tasksOfTpl(data: TrainingData, tplId: string) {
  return data.planTasks.filter((t) => t.tplId === tplId);
}

export function tplOverdueCount(data: TrainingData, t: PlanInstance) {
  return data.planTasks.filter((x) => x.tplId === t.id && x.status === "逾期").length;
}

export function learnerCourses(data: TrainingData) {
  const u = userOf(data);
  if (!u) return [];
  const ids: string[] = [];
  data.personTasks.forEach((t) => {
    if (t.person !== u.name) return;
    if (isPaperTplTask(t.type)) return;
    if (!isLearnerPrototypeCourse(t.objectId)) return;
    if (ids.indexOf(t.objectId) < 0) ids.push(t.objectId);
  });
  return ids
    .map((id) => {
      const teach = data.teachCourses.find((c) => c.id === id);
      if (!teach || !courseVisibleToLearners(teach)) return null;
      return learnerCourse(data, id);
    })
    .filter((c): c is LearnerCourse => Boolean(c));
}

export function courseProgress(data: TrainingData, id: string) {
  const breakdown = learnerCourseProgressBreakdown(data, id);
  if (breakdown) return breakdown.pct;
  const s = data.session;
  if (id === "safe") return s.quiz.safe ? 100 : s.courseDone.safe ? 60 : 0;
  if (id === "cogn") return s.sim.done.cogn ? 100 : s.courseDone.cogn ? 40 : 0;
  if (id === "liner") {
    if (s.sim.done.liner) return 100;
    if (s.sim.step > 1) return Math.round(((s.sim.step - 1) / 6) * 100);
    return s.courseDone.liner ? 20 : 0;
  }
  return 0;
}

export function courseLessonDone(data: TrainingData, courseId: string, globalIndex: number) {
  if (courseId === "liner") return globalIndex < Math.max(0, data.session.sim.step - 1) || !!data.session.sim.done.liner;
  if (courseId === "cogn") return !!data.session.sim.done.cogn;
  if (courseId === "safe") return !!data.session.quiz.safe;
  if (isSopPackSim(courseId)) {
    if (data.session.courseDone[courseId]) return true;
    const demo = sopDemo(data.session, courseId);
    const teach = data.teachCourses.find((c) => c.id === courseId);
    const pack = teach?.pack;
    if (pack?.sections?.length && demo) {
      let g = 0;
      for (const sec of pack.sections) {
        for (const les of sec.lessons) {
          if (g === globalIndex) {
            const sid = (les.stepId || les.no || "").toUpperCase();
            return /^S\d+$/.test(sid) ? demo.doneIds.includes(sid) : false;
          }
          g += 1;
        }
      }
    }
    return globalIndex < (demo?.doneIds.length || 0);
  }
  return false;
}

export function courseQuizDone(data: TrainingData, courseId: string) {
  if (courseId === "safe") return !!data.session.quiz.safe;
  if (courseId === "cogn") return !!data.session.quiz.cogn;
  if (courseId === "liner") return !!data.session.sim.done.liner;
  if (isSopPackSim(courseId)) return sopSimFinished(data.session, courseId);
  return false;
}

export function teachPack(data: TrainingData, c: TeachCourse): CoursePack {
  return c.pack || ensureCoursePack(data, c);
}

export function teachQuizzes(data: TrainingData, c: TeachCourse): TeachQuiz[] {
  return c.quizzes || ensureCourseQuizzes(data, c);
}

export function learnerQuizzes(data: TrainingData, c: LearnerCourse) {
  const teach = data.teachCourses.find((t) => t.id === c.id);
  if (!teach) return [];
  return teachQuizzes(data, teach)
    .filter(quizIsVisibleToLearners)
    .map((q) => resolveLearnerQuiz(data, q));
}

export function parsePlanTime(s?: string) {
  if (!s) return NaN;
  return Date.parse(String(s).trim().replace(/-/g, "/"));
}

export function examWindowOpen(ex?: ExamSession | null) {
  return !!(ex && ex.windowMode === "open");
}

export function sessionStatus(ex: ExamSession) {
  if (ex.cancelled) return "已取消";
  if (examWindowOpen(ex)) return "考试中";
  const start = parsePlanTime(ex.start || ex.when);
  const end = parsePlanTime(ex.end || ex.when);
  const now = Date.now();
  if (Number.isFinite(start) && now < start) return "待开考";
  if (Number.isFinite(end) && now > end) return "已结束";
  return "考试中";
}

export function examOpenKind(ex: ExamSession) {
  if (examWindowOpen(ex) && examCourseId(ex)) return "学完开放";
  if (examWindowOpen(ex)) return "随时考";
  return "统考";
}

export function planPhase(ex: ExamSession) {
  const st = sessionStatus(ex);
  if (st === "已取消") return "已取消";
  if (st === "待开考") return "未开始";
  if (st === "考试中") return "进行中";
  if (st === "已结束") return "已结束";
  return st;
}

export function examWindowLabel(ex: ExamSession) {
  if (examWindowOpen(ex)) return "不限";
  const a = ex.start || ex.when || "";
  const b = ex.end || "";
  if (a && b) return `${a} – ${b}`;
  return a || "—";
}

export function personClass(data: TrainingData, name: string) {
  const p = data.people.find((x) => x.name === name);
  return (p && (p.group || p.post)) || "—";
}

export function personPost(data: TrainingData, name: string, row?: { post?: string }) {
  const fromRow = row?.post?.trim();
  if (fromRow) return fromRow;
  const p = data.people.find((x) => x.name === name);
  return p?.post?.trim() || "—";
}

export function examFollowsPlan(ex: ExamSession) {
  return !!(ex && ex.tplId && examWindowOpen(ex) && !ex.cancelled);
}

export function paperNameOf(data: TrainingData, ex: ExamSession) {
  if (ex.paperTitle) return ex.paperTitle;
  return paperById(data, ex.paperId)?.title || "—";
}

export function refreshSessionStatus(data: TrainingData, ex: ExamSession) {
  ex.status = sessionStatus(ex);
  if (ex.cancelled) return ex;
  const st = ex.status;
  ex.rows.forEach((r) => {
    if (!r.className) r.className = personClass(data, r.name);
    if (st === "待开考") {
      if (r.score == null) r.status = "未开考";
      return;
    }
    if (st === "已结束") {
      r.status = r.score == null ? "逾期" : "已交卷";
      return;
    }
    if (r.score != null) r.status = "已交卷";
    else r.status = "未考";
  });
  return ex;
}

export function examCourseId(ex?: ExamSession | null) {
  return (ex && (ex.ueCourseId || ex.courseId)) || "";
}

export function examSimCourseId(ex?: ExamSession | null) {
  if (!ex) return "";
  if (ex.ueCourseId) return ex.ueCourseId;
  return isSopOnlyKind(ex.kind) ? ex.courseId || "" : "";
}

function courseIdsFromPreChain(tasks: TplTask[], preId: string) {
  const ids: string[] = [];
  const seen = new Set<string>();
  let cur = preId;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const t = tasks.find((x) => x.id === cur);
    if (!t) break;
    if (!isPaperTplTask(t.type) && t.objectId) ids.push(t.objectId);
    cur = t.preId;
  }
  return ids;
}

export function examPlanCoursePrereqs(data: TrainingData, ex: ExamSession) {
  if (!ex.tplId || !ex.paperId) return [] as string[];
  const inst = data.planInstances.find((p) => p.id === ex.tplId);
  if (!inst) return [];
  const tasks = tplTaskList(data, inst);
  const paperTask = tasks.find((t) => isPaperTplTask(t.type) && t.objectId === ex.paperId);
  if (!paperTask?.preId) return [];
  return courseIdsFromPreChain(tasks, paperTask.preId);
}

export function paperTplTaskForExam(data: TrainingData, ex: ExamSession) {
  if (!ex.tplId || !ex.paperId) return null;
  const inst = data.planInstances.find((p) => p.id === ex.tplId);
  if (!inst) return null;
  return tplTaskList(data, inst).find((t) => isPaperTplTask(t.type) && t.objectId === ex.paperId) || null;
}

export function examFailRetrainEnabled(_data: TrainingData, _ex: ExamSession) {
  return false;
}

export function examRetrainCourseIds(data: TrainingData, ex: ExamSession) {
  if (ex.tplId) return examPlanCoursePrereqs(data, ex);
  if (ex.retrain && examCourseId(ex)) return [examCourseId(ex)];
  return [] as string[];
}

export function examRetrainOn(ex?: ExamSession | null, data?: TrainingData) {
  if (!ex) return false;
  if (data && ex.tplId) return examFailRetrainEnabled(data, ex);
  if (ex.retrain && examCourseId(ex) && !ex.tplId) return examRetrainCourseIds(data || ({} as TrainingData), ex).length > 0;
  return false;
}

export function examRetrainLabel(ex?: ExamSession | null, data?: TrainingData) {
  return examRetrainOn(ex, data) ? "允许" : "不允许";
}

export function examAllowsMakeup(ex?: ExamSession | null) {
  return examWindowOpen(ex) && !!(ex && ex.makeup);
}

export function examMakeupLabel(ex: ExamSession) {
  if (!examWindowOpen(ex)) return "不允许（指定时段）";
  if (!ex.makeup) return "不允许";
  return "允许 · " + (ex.makeupN || 1) + " 次";
}

export function makeupBlockText(ex: ExamSession) {
  if (!examWindowOpen(ex)) return "指定时段不可补考。";
  if (!ex.makeup) return "本场不允许补考。";
  return "本场补考次数已用完。";
}

export function examPassLine(ex: ExamSession) {
  return (ex.snapshot && ex.snapshot.pass) || ex.pass || 60;
}

/** 学员考试中心本期不做补考/补学；管理员卷面「补考次数」不在学员侧生效 */
export const LEARNER_EXAM_MAKEUP_ENABLED = false;

export function makeupLeft(ex: ExamSession, row?: ExamRow | null) {
  if (!examAllowsMakeup(ex)) return 0;
  const used = (row && row.attemptsUsed) || 0;
  return Math.max(0, (ex.makeupN || 1) - Math.max(0, used - 1));
}

export function examRowCanMakeup(
  ex: ExamSession,
  row: ExamRow | undefined,
  score: number | null,
  passLine: number,
  data?: TrainingData,
) {
  if (!LEARNER_EXAM_MAKEUP_ENABLED) return false;
  if (score == null || score >= passLine) return false;
  if (!makeupLeft(ex, row)) return false;
  if (examRetrainOn(ex, data)) return !!(row && row.retrainStatus === "复训完成");
  return true;
}

export function examFailHint(ex: ExamSession, data?: TrainingData) {
  const rt = examRetrainOn(ex, data);
  const mk = examAllowsMakeup(ex);
  if (mk) return "未及格，本场允许补考。";
  if (rt) return "未及格。";
  if (mk) return "未及格，可补考。";
  return "未及格，本场不允许补考。";
}

export function examCourseHref(data: TrainingData, courseId: string) {
  const c = learnerCourse(data, courseId);
  if (c && c.type === "sop") return `/sim/${c.id}`;
  if (c && c.type === "cogn") return "/sim/cogn";
  return courseId ? "/course/" + courseId : "/learn";
}

export function sessionHref(ex: ExamSession) {
  const simId = examSimCourseId(ex);
  if (isSopOnlyKind(ex.kind)) return `/sim/${simId || "liner"}?mode=exam&sid=${encodeURIComponent(ex.id)}`;
  return `/exam?sid=${encodeURIComponent(ex.id)}`;
}

/** 学员考试中心：首次进入作答前是否弹出确认（回看、待开考、逾期等直接点链） */
export function learnerExamNeedsEnterConfirm(
  sessionSt: string,
  done: boolean,
  block: ReturnType<typeof examEnterBlock>,
) {
  if (done) return false;
  if (block?.type === "nomakeup") return false;
  if (sessionSt === "待开考" || sessionSt === "已结束" || sessionSt === "已取消") return false;
  return true;
}

export function sessionById(data: TrainingData, id?: string) {
  return data.sessions.find((x) => x.id === id);
}

function isPxzExamSession(ex: ExamSession) {
  return ex.courseId === "pxz-annual" || ex.paperId === "paper-pxz";
}

/** 学员考试列表：旋回破碎机年度实训考置顶 */
export function learnerSessions(data: TrainingData) {
  const u = userOf(data);
  if (!u) return [];
  return data.sessions
    .map((ex, i) => ({ ex, i }))
    .filter(
      ({ ex }) =>
        Boolean(ex.tplId?.trim()) &&
        ex.rows.some((r) => r.name === u.name) &&
        isLearnerPrototypeSimTarget(examSimCourseId(ex)),
    )
    .sort((a, b) => {
      const ap = isPxzExamSession(a.ex) ? 0 : 1;
      const bp = isPxzExamSession(b.ex) ? 0 : 1;
      if (ap !== bp) return ap - bp;
      return a.i - b.i;
    })
    .map(({ ex }) => ex);
}

export function examRec(data: TrainingData, sid: string) {
  if (!data.session.examBySession[sid]) data.session.examBySession[sid] = { ans: {}, score: null };
  return data.session.examBySession[sid];
}

/** 学员作答同步到场次名册（管理端阅卷、名册读 row，不读 examBySession） */
export function mirrorTheoryAnswersToRow(data: TrainingData, exId: string, personName: string, ans: Record<string, unknown>) {
  const ex = data.sessions.find((s) => s.id === exId);
  if (!ex || ex.kind !== "理论") return;
  const row = ensureExamRow(data, ex, personName);
  if (row.score != null) return;
  row.ans = { ...ans };
  row.inProgress = true;
}

/** 理论交卷：分数、答案、提交时间写入场次 row，供管理端名册与作答详情 */
export function persistTheoryExamRow(
  data: TrainingData,
  ex: ExamSession,
  personName: string,
  part: { score: number; ans: Record<string, unknown>; questions: Question[] },
) {
  const sess = data.sessions.find((s) => s.id === ex.id) ?? ex;
  const row = ensureExamRow(data, sess, personName);
  const at = nowStamp();
  const hasSubjective = part.questions.some((q) => isSubjectiveQ(q));
  row.score = part.score;
  row.ans = { ...part.ans };
  row.submittedAt = at;
  row.inProgress = false;
  row.online = false;
  row.attemptsUsed = (row.attemptsUsed || 0) + 1;
  row.status = "已交卷";
  if (hasSubjective) row.reviewed = false;
  else if (row.reviewed == null) row.reviewed = true;
}

function ensureExamRow(data: TrainingData, ex: ExamSession, personName: string): ExamRow {
  let row = ex.rows.find((r) => r.name === personName);
  if (row) return row;
  const p = data.people.find((x) => x.name === personName);
  row = { name: personName, post: p?.post || "", score: null, status: "未考" };
  ex.rows.push(row);
  return row;
}

export function examTaskDone(data: TrainingData, id: string) {
  const ex = sessionById(data, id);
  if (!ex) return false;
  const u = userOf(data);
  const row = u && ex.rows.find((r) => r.name === u.name);
  if (row && row.status !== "未考" && row.score != null) return true;
  if ((ex.kind === "实训" || ex.kind === "实操") && ex.paperId === "paper-liner") return !!(data.session.sopExam && data.session.sopExam.done.liner);
  const rec = data.session.examBySession[id];
  if (rec && rec.score != null) return true;
  return false;
}

export function examAttemptPassed(
  row: { score: number | null; passed?: boolean } | undefined,
  passLine: number,
) {
  if (!row || row.score == null) return false;
  if (row.passed === false) return false;
  return row.score >= passLine;
}

export function examTaskScore(data: TrainingData, id: string) {
  const ex = sessionById(data, id);
  if (!ex) return null;
  const u = userOf(data);
  const row = u && ex.rows.find((r) => r.name === u.name);
  if (row && row.score != null) return row.score;
  if ((ex.kind === "实训" || ex.kind === "实操") && ex.paperId === "paper-liner" && data.session.sopExam?.done.liner) return data.session.sopExam.score;
  const rec = data.session.examBySession[id];
  if (rec && rec.score != null) return rec.score;
  return null;
}

export function personCourseDone(data: TrainingData, name: string, courseId: string, tplId?: string) {
  if (!courseId) return true;
  if (tplId) {
    const t = data.planTasks.find((x) => x.tplId === tplId && x.name === name);
    if (t) return (t.doneIds || []).indexOf(courseId) >= 0;
  }
  return data.planTasks.some((t) => t.name === name && (t.doneIds || []).indexOf(courseId) >= 0);
}

export function examPrereqIds(ex: ExamSession, data?: TrainingData) {
  if (!examWindowOpen(ex)) return [] as string[];
  if (data && ex.tplId) return examPlanCoursePrereqs(data, ex);
  const id = examCourseId(ex);
  return id ? [id] : [];
}

export function examMissingPrereqs(data: TrainingData, ex: ExamSession, name: string, live = true) {
  return examPrereqIds(ex, data).filter((id) => {
    if (personCourseDone(data, name, id, ex.tplId)) return false;
    if (live) {
      const u = userOf(data);
      if (u && u.name === name && courseProgress(data, id) >= 100) return false;
    }
    return true;
  });
}

export function isMakeupRetrain(r: Retrain) {
  return r.kind === "补学" || r.kind === "补考";
}

export function makeupRetrains(rows: Retrain[]) {
  return rows.filter(isMakeupRetrain);
}

export function openRetrain(data: TrainingData, name: string, courseId: string) {
  return (
    data.retrains.find(
      (r) => isMakeupRetrain(r) && r.name === name && r.courseId === courseId && r.status === "复训中",
    ) || null
  );
}

export function retrainsOf(data: TrainingData, name: string) {
  return makeupRetrains(data.retrains.filter((r) => r.name === name));
}

export function retrainsForCourse(data: TrainingData, courseId: string) {
  return makeupRetrains(data.retrains.filter((r) => r.courseId === courseId));
}

export function retrainsForExam(data: TrainingData, ex: ExamSession) {
  const cid = examCourseId(ex);
  const names = new Set((ex.rows || []).map((r) => r.name));
  return makeupRetrains(
    data.retrains.filter((r) => r.examId === ex.id || (!!cid && r.courseId === cid && names.has(r.name))),
  );
}

export function retrainsForPlan(data: TrainingData, planId: string) {
  return makeupRetrains(data.retrains.filter((r) => r.tplId === planId));
}

export function retrainsForTplTask(data: TrainingData, inst: PlanInstance, tt: TplTask) {
  const all = retrainsForPlan(data, inst.id);
  if (isPaperTplTask(tt.type)) {
    const sessIds = new Set(sessionsForTplPaper(data, inst, tt.objectId).map((s) => s.id));
    return all.filter((r) => (r.examId && sessIds.has(r.examId)) || (!!tt.itemId && r.itemId === tt.itemId));
  }
  return all.filter((r) => r.courseId === tt.objectId || (!!tt.itemId && r.itemId === tt.itemId));
}

export function retrainsForPlanPerson(data: TrainingData, planId: string, name: string) {
  return retrainsForPlan(data, planId).filter((r) => r.name === name);
}

export function openRetrainCount(rows: Retrain[]) {
  return rows.filter((r) => r.status === "复训中").length;
}

export function openExamRetrain(data: TrainingData, ex: ExamSession, name: string) {
  for (const id of examRetrainCourseIds(data, ex)) {
    const rt = openRetrain(data, name, id);
    if (rt) return rt;
  }
  return null;
}

export function examRowRetrainMark(data: TrainingData, ex: ExamSession, row: ExamRow) {
  if (!examRetrainOn(ex, data)) return null;
  const rt = openExamRetrain(data, ex, row.name);
  if (rt) return { label: "补学中", round: rt.round };
  if (row.retrainStatus === "复训完成") return { label: makeupLeft(ex, row) ? "可补考" : "已补学" };
  return null;
}

export function retrainLabel(rt: Retrain) {
  if (rt.kind === "补考") return "待补考";
  if (rt.kind === "补学") return "补学中";
  return "复训中";
}

export function retrainStatusLabel(status: string) {
  if (status === "复训中") return "进行中";
  if (status === "复训完成") return "已完成";
  return status;
}

export function examEnterBlock(data: TrainingData, ex: ExamSession, name: string) {
  const row = (ex.rows || []).find((r) => r.name === name);
  // 本期考试无前置课 / 列表「未开放」（学员端·考试 PRD §2.4、全局 PRD）
  if (!row || row.score == null) return null;
  if (row.score >= examPassLine(ex)) return null;
  if (LEARNER_EXAM_MAKEUP_ENABLED) {
    if (makeupLeft(ex, row)) return null;
    if (examAllowsMakeup(ex)) return { type: "nomakeup" as const, text: makeupBlockText(ex) };
  }
  return null;
}

export function itemObjectId(it: CompItem) {
  return it.objectId || (it.links && it.links[0] && it.links[0].id) || "";
}

export function itemDisplayName(data: TrainingData, it: CompItem) {
  if (it.name) return it.name;
  const oid = itemObjectId(it);
  if (it.kind === "考试") return paperById(data, oid)?.title || oid;
  return teachCourseTitle(data, oid);
}

export function competencyPlanByPost(data: TrainingData, post?: string) {
  return (
    data.planTpls.find((t) => t.post === post && t.status === "已发布") ||
    data.planTpls.find((t) => t.post === post)
  );
}

export function pushArchive(data: TrainingData, text: string) {
  data.session.archive.unshift({ stamp: todayYmd() + " " + new Date().toTimeString().slice(0, 5), text });
}

export function pushAudit(data: TrainingData, module: string, action: string, target?: string) {
  const u = userOf(data);
  data.audits.unshift({
    id: "au-" + Date.now(),
    time: todayYmd() + " " + new Date().toTimeString().slice(0, 5),
    user: u ? u.name : "—",
    role: u ? u.roleName : "—",
    module,
    action,
    target: target || "—",
    ip: "10.12.8.21",
  });
}

export function maybeFinishRetrain(data: TrainingData, name: string, courseId: string) {
  const rt = openRetrain(data, name, courseId);
  if (!rt) return;
  if (courseProgress(data, courseId) < 100) return;
  rt.status = "复训完成";
  rt.result = "待补考";
  const ex = rt.examId ? sessionById(data, rt.examId) : undefined;
  const row = ex?.rows.find((r) => r.name === name);
  if (!row || !ex) return;
  const ids = examRetrainCourseIds(data, ex);
  const allDone = ids.every((id) => {
    const hit = data.retrains.find((r) => isMakeupRetrain(r) && r.name === name && r.courseId === id && r.examId === ex.id);
    return !hit || hit.status === "复训完成";
  });
  if (allDone) row.retrainStatus = "复训完成";
}

export function applyExamFail(_data: TrainingData, _ex: ExamSession, _name: string) {
  // 不及格仅依场次补考次数，不生成补学、不重置关联课程进度（周期复训另开班次）。
}

export type LearnerExamFilterKey =
  | "all"
  | "wait"
  | "review"
  | "pending"
  | "makeup"
  | "pass"
  | "fail"
  | "miss";

export function learnerExamFilterKey(data: TrainingData, ex: ExamSession, name: string): LearnerExamFilterKey {
  const st = sessionStatus(ex);
  const score = examTaskScore(data, ex.id);
  const done = examTaskDone(data, ex.id);
  const passLine = examPassLine(ex);
  const row = ex.rows.find((r) => r.name === name);
  const pass = examAttemptPassed(row, passLine);
  const block = examEnterBlock(data, ex, name);
  const canMakeup = examRowCanMakeup(ex, row, score, passLine, data);
  if (st === "待开考") return "wait";
  if (row && row.score != null && row.reviewed === false) return "review";
  if (canMakeup) return "makeup";
  if (row?.status === "不及格" || row?.passed === false) return "fail";
  if (done && pass) return "pass";
  if (st === "已结束" && !done) return "miss";
  if (done && score != null && !pass) return "fail";
  if (block?.type === "nomakeup") return "fail";
  return "pending";
}

export function resetCourseProgress(data: TrainingData, courseId: string) {
  if (courseId === "liner") data.session.sim = { step: 1, tool: "wrench", score: 100, done: {}, deduct: [], slim: data.session.sim.slim, log: [] };
  if (courseId === "cogn") data.session.sim.done = { ...data.session.sim.done, cogn: false };
  if (isSopPackSim(courseId)) {
    clearSopSimProgress(data.session, courseId);
    clearSopPhaseQuizMarks(data.session, courseId);
  }
  data.session.quiz[courseId] = false;
  data.session.courseDone[courseId] = false;
}

/** 课程：同一课在各班次共用进度。试卷不要走这里，用 applyPaperScoreForPlan。 */
export function syncPersonObjectProgress(
  data: TrainingData,
  person: string,
  type: string,
  objectId: string,
  part: {
    status?: string;
    progress?: number;
    doneAt?: string;
    scoreRef?: string;
    learnComplete?: import("@/types/training").LearnCompleteState;
    practiceMet?: boolean;
    lastLearnAt?: string;
    totalLearnMinutes?: number;
  },
  opts?: { onlyOpen?: boolean; planId?: string },
) {
  if (!person || !objectId) return;
  const want = normalizeTplTaskType(type);
  if (want === "试卷") return;
  data.personTasks.forEach((t) => {
    if (t.person !== person || t.objectId !== objectId || normalizeTplTaskType(t.type) !== want) return;
    if (opts?.planId && t.planId !== opts.planId) return;
    if (opts?.onlyOpen && (t.status === "已完成" || t.status === "免修")) return;
    if (part.status != null) t.status = part.status;
    if (part.progress != null) t.progress = part.progress;
    if (part.doneAt != null) t.doneAt = part.doneAt;
    if (part.scoreRef != null) t.scoreRef = part.scoreRef;
    if (part.learnComplete != null) t.learnComplete = part.learnComplete;
    if (part.practiceMet != null) t.practiceMet = part.practiceMet;
    if (part.lastLearnAt != null) t.lastLearnAt = part.lastLearnAt;
    if (part.totalLearnMinutes != null) t.totalLearnMinutes = part.totalLearnMinutes;
  });
}

export function syncLearnerScores(data: TrainingData) {
  const u = userOf(data);
  data.sessions.forEach((ex) => {
    const name = u?.name || "刚工";
    const g = ex.rows.find((r) => r.name === name);
    if (!g) return;
    if (ex.kind === "理论") {
      const rec = data.session.examBySession[ex.id];
      const score = rec && rec.score != null ? rec.score : null;
      if (score != null && g.score == null) {
        const qs = examQuestions(ex, data);
        persistTheoryExamRow(data, ex, name, { score, ans: rec.ans || {}, questions: qs });
      } else if (score != null) {
        g.score = score;
        if (!g.submittedAt) g.submittedAt = nowStamp();
        if (!g.ans || !Object.keys(g.ans).length) g.ans = { ...(rec?.ans || {}) };
        if (g.status === "未考" || g.status === "未开考" || g.status === "逾期" || g.status === "待考") g.status = "已交卷";
        g.inProgress = false;
        g.online = false;
      }
    }
    if ((ex.kind === "实训" || ex.kind === "实操") && ex.paperId === "paper-liner" && data.session.sopExam?.done.liner) {
      g.score = data.session.sopExam.score;
      g.deduct = (data.session.sopExam.deduct || []).slice();
      g.log = (data.session.sopExam.log || []).slice();
      if (g.status === "未考" || g.status === "未开考" || g.status === "逾期" || g.status === "待考") g.status = "已交卷";
    }
    if ((ex.kind === "实训" || ex.kind === "实操") && ex.ueCourseId && sopPractice(data.session, ex.ueCourseId)?.finished) {
      const pxz = sopPractice(data.session, ex.ueCourseId)!;
      g.score = pxz.score;
      g.deduct = (pxz.deduct || []).slice();
      if (pxz.errorLog?.length) g.errorLog = pxz.errorLog.slice();
      if (g.status === "未考" || g.status === "未开考" || g.status === "逾期" || g.status === "待考") g.status = "已交卷";
    }
  });
}

function paperQuestionsForExam(data: TrainingData, paperId: string): Question[] {
  const p = paperById(data, paperId);
  if (!p) return [];
  const questions = p.questions?.length ? p.questions : questionsForPaper(data.banks, p);
  if (!questions.length) return [];
  const map = Object.fromEntries(questions.map((q) => [q.id, q]));
  const out: Question[] = [];
  const seen = new Set<string>();
  (p.sections || []).forEach((sec) => {
    (sec.qids || []).forEach((id) => {
      if (seen.has(id) || !map[id]) return;
      seen.add(id);
      out.push(map[id]);
    });
  });
  const ordered = out.length ? out : questions;
  return ordered.filter((q) => q.type === "单选" || q.type === "多选" || q.type === "判断" || q.type === "简答");
}

export function examQuestions(ex: ExamSession, data?: TrainingData): Question[] {
  if (ex.snapshot?.questions?.length) return fillTheoryQuestionScores(ex.snapshot.questions);
  if (data && ex.paperId) {
    const qs = paperQuestionsForExam(data, ex.paperId);
    if (qs.length) return fillTheoryQuestionScores(qs);
  }
  return fillTheoryQuestionScores(EXAM_FALLBACK() as Question[]);
}

export function examQuestionCount(ex: ExamSession, data: TrainingData) {
  return examQuestions(ex, data).length;
}

function EXAM_FALLBACK(): Question[] {
  return [
    { id: "sq1", q: "衬板更换前必须先完成哪一项？", type: "单选", options: ["清理周围杂物", "停电挂牌并验电", "直接拆螺栓加快进度", "先起吊衬板"], a: 1 },
    { id: "sq2", q: "拆衬板螺栓应使用的工具是？", type: "单选", options: ["活扳手随意拧", "力矩扳手", "手锤敲击", "气焊切割"], a: 1 },
    { id: "sq3", q: "带压状态下拆卸属于？", type: "单选", options: ["可接受的快捷方法", "遗漏检查类错误", "与顺序无关", "仅扣 1 分"], a: 1 },
    { id: "sq4", q: "吊装衬板时禁止？", type: "单选", options: ["使用额定吊带", "作业区站人", "确认吊点", "指挥一人一令"], a: 1 },
    { id: "sq5", q: "复位试车前必须？", type: "单选", options: ["先送电再装防护", "防护罩复位并撤除挂牌条件确认", "留下开口观察", "取消隔离即可"], a: 1 },
  ];
}

export function sopSteps() {
  return SOP as Array<{
    id: number;
    title: string;
    pick: string;
    tool: string | null;
    hint: string;
    checks: string[];
    risk: string;
    highlight: string;
  }>;
}

export function theoryBanks(data: TrainingData) {
  return data.banks.filter((b) => b.kind === "理论");
}

export function sessionsForTplPaper(data: TrainingData, inst: PlanInstance, paperId: string, period?: number) {
  return data.sessions.filter((ex) => ex.tplId === inst.id && ex.paperId === paperId && (period == null || (ex.period || 1) === period));
}

export function evalOf(data: TrainingData, name: string) {
  return data.evals.find((e) => e.person === name);
}

export function isEvalException(e?: { postStatus: string } | null) {
  return !e || e.postStatus === "不合格" || e.postStatus === "复训中" || e.postStatus === "未评价" || e.postStatus === "已过期";
}

export function deptNames(data: TrainingData) {
  return uniq(data.depts.map((d) => d.name));
}

export function postNames(data: TrainingData) {
  return uniq(data.posts.map((p) => p.name));
}

export function groupNames(data: TrainingData) {
  return uniq(data.groups.map((g) => g.name));
}

export function roleNames(data: TrainingData) {
  return uniq(data.people.map((p) => p.role || "学员"));
}

export function peopleInDept(data: TrainingData, name: string) {
  return data.people.filter((p) => p.dept === name).length;
}

export function peopleInPost(data: TrainingData, name: string) {
  return data.people.filter((p) => p.post === name).length;
}

export function learnRateOf(p: Person) {
  const parts = String(p.learn || "").split("/");
  const a = Number(parts[0]) || 0;
  const b = Number(parts[1]) || 0;
  return b ? a / b : 0;
}

export function statSlice(data: TrainingData, vals: Record<string, string>) {
  const post = vals["f-post"];
  const dept = vals["f-dept"];
  const batch = vals["f-batch"] || vals["f-type"];
  let names: Record<string, boolean> | null = null;
  if (!hitAll(batch)) {
    names = {};
    data.planInstances.filter((t) => planMatchesBatch(t, batch)).forEach((t) => {
      (t.peopleNames || []).forEach((n) => {
        names![n] = true;
      });
    });
  }
  const people = data.people.filter((p) => {
    if (!hitAll(post) && p.post !== post) return false;
    if (!hitAll(dept) && p.dept !== dept) return false;
    if (names && !names[p.name]) return false;
    return true;
  });
  const nameSet: Record<string, boolean> = {};
  people.forEach((p) => {
    nameSet[p.name] = true;
  });
  const tasks = data.planTasks.filter((t) => {
    if (!nameSet[t.name]) return false;
    if (!hitAll(batch)) {
      const inst = planTplById(data, t.tplId);
      if (!inst || !planMatchesBatch(inst, batch)) return false;
    }
    return true;
  });
  const examRows: { ex: ExamSession; row: ExamRow }[] = [];
  data.sessions.forEach((ex) => {
    (ex.rows || []).forEach((r) => {
      if (!nameSet[r.name]) return;
      examRows.push({ ex, row: r });
    });
  });
  return { people, tasks, examRows };
}

export { cloneQuestion, toRoute };
