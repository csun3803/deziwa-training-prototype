import type {
  ExamSession,
  Paper,
  Question,
  SessionState,
  SimSess,
  SysParam,
  TrainingData,
  TplTask,
} from "@/types/training";
import { clone, nowStamp } from "@/lib/clone";
import { ensurePaperEdit, fillTheoryQuestionScores, migratePaperLifecycle } from "@/lib/paper-editor";
import { courseVerSnapshotForInst, migrateCourseContent } from "@/lib/course-editor";
import { PXZ_ID_LEGACY_MAP } from "@/data/pxzPipelineIds";
import { clearHiddenPaperCourses, migratePaperCourseFields, syncPaperCourseFields } from "@/lib/paper-course";
import { migrateJudgeQuestions } from "@/lib/question-bank";
import { normalizeTplTaskType, sessionsForTplPaper } from "@/lib/domain";
import { migratePersonTasksPrd } from "@/lib/learner-person-task";
import { demoTheoryAns } from "@/lib/exam-plan";
import { migrateExamRowErrorLogs, migrateSopRowsScoreFromErrorLog } from "@/lib/sim-error-log";
import {
  applyPaperScoreForPlan,
  examRulesForInst,
  examSessionForPersonPaper,
  personInstStatus,
  planTplPosts,
  primaryPlanPaperSession,
} from "@/lib/training-plan";
import { isSopScoreItem, normalizePaperKind } from "@/lib/paper-kind";
import {
  COMPETENCY_ITEMS,
  COMPETENCY_MODELS,
  COURSE_RETRAINS,
  EVAL_RESULTS,
  EXAM,
  DISPATCH_EXAM_SESSIONS,
  DISPATCH_JOBS,
  DISPATCH_PERSON_TASKS,
  EXAM_SESSIONS,
  ORG_DEPTS,
  ORG_GROUPS,
  ORG_POSTS,
  PAPERS,
  PEOPLE,
  PERSON_TASKS,
  PLAN_INSTANCES,
  PLAN_TASKS,
  PLAN_TPLS,
  QUESTION_BANKS,
  SOP_SCORE_ITEMS,
  SYS_AUDIT,
  SYS_DICTS,
  SYS_PARAMS,
  SYS_ROLES,
  TEACH_COURSES,
  TPL_TASKS,
} from "@/data/seed";
import { hasLive, loadLive, resetLive, saveLive, subscribeLive, type LiveMessage } from "@/data/store";

function emptySim(slim = false): SimSess {
  return { step: 1, tool: "wrench", score: 100, done: {}, deduct: [], slim, log: [] };
}

export function defaultSession(): SessionState {
  return {
    userId: null,
    courseDone: {},
    quiz: {},
    quizById: {},
    sim: emptySim(false),
    sopExam: emptySim(true),
    examAns: {},
    examScore: null,
    examBySession: {},
    archive: [],
    railFold: false,
    learnMinutes: {},
  };
}

function cloneQuestion(q: Question): Question {
  return {
    ...q,
    options: (q.options || []).slice(),
    a: Array.isArray(q.a) ? q.a.slice() : q.a,
  };
}

function questionById(banks: TrainingData["banks"], qid: string): Question | undefined {
  for (const bank of banks) {
    const hit = bank.questions.find((q) => q.id === qid);
    if (hit) return hit;
  }
  return (SOP_SCORE_ITEMS as Question[]).find((x) => x.id === qid);
}

function questionsForPaper(banks: TrainingData["banks"], paper: Paper): Question[] {
  return (paper.qids || [])
    .map((id) => questionById(banks, id))
    .filter((q): q is Question => Boolean(q))
    .map(cloneQuestion);
}

export function createSeedData(): TrainingData {
  const banks = clone(QUESTION_BANKS) as TrainingData["banks"];
  const papers = clone(PAPERS) as Paper[];
  papers.forEach((p) => {
    if (!p.questions && p.qids?.length) p.questions = questionsForPaper(banks, p);
  });
  const paperBootstrap = { banks, papers } as TrainingData;
  papers.forEach((p) => ensurePaperEdit(paperBootstrap, p));
  const sessions = clone([...EXAM_SESSIONS, ...DISPATCH_EXAM_SESSIONS]) as ExamSession[];
  sessions.forEach((ex) => {
    const paper = papers.find((p) => p.id === ex.paperId);
    if (paper && !ex.paperTitle) ex.paperTitle = paper.title;
    if (paper && !ex.snapshot) {
      ex.snapshot = {
        paperId: paper.id,
        pass: ex.pass || paper.pass,
        minutes: ex.minutes || paper.minutes,
        questions: fillTheoryQuestionScores(paper.questions || []),
      };
    }
    if (ex.id === "ex-cogn-09" && !ex.snapshot?.questions?.length) {
      ex.snapshot = {
        paperId: "",
        pass: 60,
        minutes: 20,
        questions: (EXAM as Array<{ id: number; q: string; options: string[]; a: number }>).map((e) => ({
          id: "sq" + e.id,
          q: e.q,
          type: "单选",
          options: e.options.slice(),
          a: e.a,
        })),
      };
    }
  });
  return {
    people: clone(PEOPLE),
    depts: clone(ORG_DEPTS),
    posts: clone(ORG_POSTS),
    groups: clone(ORG_GROUPS),
    teachCourses: clone(TEACH_COURSES),
    banks,
    papers,
    sessions,
    models: clone(COMPETENCY_MODELS),
    items: clone(COMPETENCY_ITEMS),
    planTpls: clone(PLAN_TPLS),
    tplTasks: clone(TPL_TASKS),
    planInstances: clone(PLAN_INSTANCES as TrainingData["planInstances"]),
    planTasks: clone(PLAN_TASKS),
    personTasks: clone([...PERSON_TASKS, ...DISPATCH_PERSON_TASKS]),
    dispatchJobs: clone(DISPATCH_JOBS),
    retrains: clone(COURSE_RETRAINS),
    evals: clone(EVAL_RESULTS),
    evalOverrides: [],
    roles: clone(SYS_ROLES),
    audits: clone(SYS_AUDIT),
    dicts: clone(SYS_DICTS),
    params: clone(SYS_PARAMS),
    session: defaultSession(),
  };
}

let data: TrainingData | null = null;
const listeners = new Set<() => void>();
let unsubscribeLive: (() => void) | null = null;

function mergeSysParams(target: TrainingData) {
  (SYS_PARAMS as SysParam[]).forEach((def) => {
    if (!target.params.some((p) => p.id === def.id)) {
      target.params.push(clone(def));
    }
  });
}

function mergeDicts(target: TrainingData) {
  const qtype = target.dicts.find((d) => d.id === "d-qtype");
  if (qtype && !qtype.items.includes("简答")) qtype.items.push("简答");
}

function renameShicao(s: string) {
  return s.replace(/实操/g, "实训");
}

const REMOVED_TPL_TASK_IDS = new Set(["tt-mx-2"]);

function migrateCompetency(target: TrainingData) {
  target.items.forEach((it) => {
    if (it.judge === "加权") it.judge = "必达";
  });
  if (!target.planTasks.some((t) => t.id === "tk-fat-1")) {
    target.planTasks.push({
      id: "tk-fat-1",
      tplId: "tpl-sf",
      name: "法蒂玛",
      post: "安全",
      dept: "安环部",
      due: "2026-10-02",
      status: "已完成",
      period: 1,
      doneIds: ["leach-risk", "safe"],
      completedAt: "2026-10-02",
    });
  }
  if (!target.planTasks.some((t) => t.id === "tk-jz-1")) {
    target.planTasks.push({
      id: "tk-jz-1",
      tplId: "tpl-wh",
      name: "若泽",
      post: "仓储",
      dept: "仓储",
      due: "2026-10-28",
      status: "进行中",
      period: 1,
      doneIds: ["store-safe"],
    });
  }
  target.planTpls.forEach((tpl) => {
    delete (tpl as { ver?: string }).ver;
    const posts = planTplPosts(tpl);
    if (posts.length) {
      tpl.posts = posts;
      tpl.post = posts.join("、");
    }
  });
  target.planInstances.forEach((inst) => {
    if (inst.snapshot) delete (inst.snapshot as { tplVer?: string }).tplVer;
    if (!inst.posts?.length) {
      const def = target.planTpls.find((t) => t.id === inst.tplId);
      inst.posts = def ? planTplPosts(def) : planTplPosts({ post: inst.post });
    }
    if (inst.overdueRemind === undefined) {
      const def = target.planTpls.find((t) => t.id === inst.tplId);
      inst.overdueRemind = def?.overdueRemind !== false;
    }
  });
  const elec = target.planTpls.find((t) => t.id === "ptpl-elec");
  if (elec && (elec.desc.indexOf("不计入") >= 0 || elec.desc.indexOf("不绑定") >= 0 || elec.desc.indexOf("模型达标线") >= 0)) {
    elec.desc = "电气隔离专项。考试达标线在培训班次配置。";
  }
}

function migrateTplTasks(target: TrainingData) {
  const valid = new Set<string>();
  target.tplTasks = target.tplTasks
    .filter((t) => !REMOVED_TPL_TASK_IDS.has(t.id))
    .map((t) => {
      const { locked: _drop, makeup: _mk, makeupN: _mkn, ...rest } = t as TplTask & {
        locked?: boolean;
        makeup?: boolean;
        makeupN?: number;
      };
      const row = { ...rest, type: normalizeTplTaskType(t.type) };
      valid.add(row.id);
      return row;
    });
  target.tplTasks.forEach((t) => {
    if (t.preId && !valid.has(t.preId)) t.preId = "";
  });
  const dispatchIds = new Set((target.dispatchJobs || []).map((j) => j.id));
  target.personTasks = target.personTasks
    .filter(
      (pt) =>
        dispatchIds.has(pt.planId) ||
        pt.planId.startsWith("dj-") ||
        (!REMOVED_TPL_TASK_IDS.has(pt.tplTaskId) && valid.has(pt.tplTaskId)),
    )
    .map((pt) => ({ ...pt, type: normalizeTplTaskType(pt.type) }));
}

function migratePaperKinds(target: TrainingData) {
  target.papers.forEach((p) => {
    if (p.kind === "实操") p.kind = "实训";
    if (p.kind === "理论+实训") {
      const qs = p.questions || [];
      const hasTheory = qs.some((q) => !isSopScoreItem(q));
      if (hasTheory || p.theoryCourseId || p.bankId) {
        p.kind = "理论";
        p.simCourseId = "";
        p.simCourse = "";
        if (qs.length) {
          p.questions = qs.filter((q) => !isSopScoreItem(q));
          p.qids = (p.qids || []).filter((id) => p.questions!.some((q) => q.id === id));
        }
      } else {
        p.kind = "实训";
        p.theoryCourseId = "";
        p.theoryCourse = "";
      }
    }
    p.kind = normalizePaperKind(p.kind);
    clearHiddenPaperCourses(p);
    syncPaperCourseFields(p);
    if (p.title) p.title = renameShicao(p.title);
  });
  target.sessions.forEach((ex) => {
    if (ex.kind === "实操") ex.kind = "实训";
    if (ex.kind === "理论+实训") ex.kind = ex.ue ? "实训" : "理论";
    if (ex.title) ex.title = renameShicao(ex.title);
    if (ex.paperTitle) ex.paperTitle = renameShicao(ex.paperTitle);
  });
  target.items.forEach((it) => {
    if (it.name) it.name = renameShicao(it.name);
  });
  const sop = target.params.find((p) => p.id === "p-sop");
  if (sop && sop.name === "实操默认及格") sop.name = "实训默认及格";
}

function migratePxzSessionIds(target: TrainingData) {
  const lift = (id: string) => PXZ_ID_LEGACY_MAP[id] ?? id;
  const sess = target.session.pxzPractice;
  if (sess) {
    sess.collected = (sess.collected || []).map(lift);
    if (sess.tool) sess.tool = lift(sess.tool);
  }
}

function migratePxzShaftCourse(target: TrainingData) {
  const chapters = [
    "现场开工",
    "作业准备",
    "拆吊主轴",
    "检查",
    "平台深拆",
    "平台回装",
    "主轴回装入腔",
  ];
  const row = target.teachCourses.find((c) => c.id === "pxz-shaft");
  if (!row) {
    target.teachCourses.push({
      id: "pxz-shaft",
      title: "旋回破碎机主轴部更换",
      type: "三维实训",
      ver: "v0.1",
      status: "已发布",
      posts: "机修",
      hours: "3.5 h",
      chapters,
    });
  }
  if (!target.tplTasks.some((t) => t.id === "tt-mx-pxz-shaft")) {
    target.tplTasks.push({
      id: "tt-mx-pxz-shaft",
      tplId: "ptpl-mx-onboard",
      type: "课程",
      objectId: "pxz-shaft",
      itemId: "",
      countEval: false,
      order: 12,
      preId: "",
    });
  }
  if (!target.personTasks.some((t) => t.id === "pt-g-pxz-shaft")) {
    target.personTasks.push({
      id: "pt-g-pxz-shaft",
      person: "刚工",
      planId: "tpl-mx-onboard",
      tplTaskId: "tt-mx-pxz-shaft",
      type: "课程",
      objectId: "pxz-shaft",
      itemId: "",
      countEval: false,
      status: "未开始",
      progress: 0,
      due: "2026-12-20",
      doneAt: "",
      scoreRef: "",
      waiveReason: "",
    });
  }
}

function migratePxzBeamCourse(target: TrainingData) {
  const chapters = [
    "现场开工",
    "作业准备",
    "横梁总成拆除",
    "检查与判废",
    "木垛子件",
    "横梁帽、臂衬与环衬",
    "横梁总成回装",
  ];
  const row = target.teachCourses.find((c) => c.id === "pxz-beam");
  if (!row) {
    target.teachCourses.push({
      id: "pxz-beam",
      title: "旋回破碎机横梁部更换",
      type: "三维实训",
      ver: "v0.1",
      status: "已发布",
      posts: "机修",
      hours: "3.0 h",
      chapters,
    });
  }
  if (!target.tplTasks.some((t) => t.id === "tt-mx-pxz-beam")) {
    target.tplTasks.push({
      id: "tt-mx-pxz-beam",
      tplId: "ptpl-mx-onboard",
      type: "课程",
      objectId: "pxz-beam",
      itemId: "",
      countEval: false,
      order: 11,
      preId: "",
    });
  }
  if (!target.personTasks.some((t) => t.id === "pt-g-pxz-beam")) {
    target.personTasks.push({
      id: "pt-g-pxz-beam",
      person: "刚工",
      planId: "tpl-mx-onboard",
      tplTaskId: "tt-mx-pxz-beam",
      type: "课程",
      objectId: "pxz-beam",
      itemId: "",
      countEval: false,
      status: "未开始",
      progress: 0,
      due: "2026-12-20",
      doneAt: "",
      scoreRef: "",
      waiveReason: "",
    });
  }
}

function migratePxzConcaveCourse(target: TrainingData) {
  const row = target.teachCourses.find((c) => c.id === "pxz-concave");
  if (!row) {
    target.teachCourses.push({
      id: "pxz-concave",
      title: "旋回破碎机定锥衬板更换",
      type: "三维实训",
      ver: "v0.1",
      status: "已发布",
      posts: "机修",
      hours: "2.0 h",
      chapters: ["现场开工", "作业准备", "拆除", "安装背衬"],
    });
  }
  if (!target.tplTasks.some((t) => t.id === "tt-mx-pxz-concave")) {
    target.tplTasks.push({
      id: "tt-mx-pxz-concave",
      tplId: "ptpl-mx-onboard",
      type: "课程",
      objectId: "pxz-concave",
      itemId: "",
      countEval: false,
      order: 10,
      preId: "",
    });
  }
  if (!target.personTasks.some((t) => t.id === "pt-g-pxz-concave")) {
    target.personTasks.push({
      id: "pt-g-pxz-concave",
      person: "刚工",
      planId: "tpl-mx-onboard",
      tplTaskId: "tt-mx-pxz-concave",
      type: "课程",
      objectId: "pxz-concave",
      itemId: "",
      countEval: false,
      status: "未开始",
      progress: 0,
      due: "2026-12-20",
      doneAt: "",
      scoreRef: "",
      waiveReason: "",
    });
  }
}

function migratePxzCourse(target: TrainingData) {
  migratePxzSessionIds(target);
  const pxz = target.teachCourses.find((c) => c.id === "pxz-annual");
  if (!pxz) {
    target.teachCourses.push({
      id: "pxz-annual",
      title: "旋回破碎机年度主要机械检修",
      type: "三维实训",
      ver: "v0.2",
      status: "已发布",
      posts: "机修",
      hours: "2.0 h",
      chapters: ["技术准备", "隔离验能", "许可清料"],
    });
  }
  if (!target.tplTasks.some((t) => t.id === "tt-mx-pxz")) {
    target.tplTasks.push({
      id: "tt-mx-pxz",
      tplId: "ptpl-mx-onboard",
      type: "课程",
      objectId: "pxz-annual",
      itemId: "",
      countEval: false,
      order: 8,
      preId: "",
    });
  }
  if (!target.personTasks.some((t) => t.id === "pt-g-pxz")) {
    target.personTasks.push({
      id: "pt-g-pxz",
      person: "刚工",
      planId: "tpl-mx-onboard",
      tplTaskId: "tt-mx-pxz",
      type: "课程",
      objectId: "pxz-annual",
      itemId: "",
      countEval: false,
      status: "未开始",
      progress: 0,
      due: "2026-11-20",
      doneAt: "",
      scoreRef: "",
      waiveReason: "",
    });
  }
  if (!target.papers.some((p) => p.id === "paper-pxz")) {
    target.papers.push({
      id: "paper-pxz",
      title: "旋回破碎机实训卷",
      kind: "实训",
      course: "旋回破碎机年度主要机械检修",
      courseId: "pxz-annual",
      simCourseId: "pxz-annual",
      simCourse: "旋回破碎机年度主要机械检修",
      bankId: "",
      posts: "机修",
      status: "已发布",
      pass: 80,
      minutes: 40,
      attempts: 1,
      shuffleQ: false,
      shuffleOpt: false,
      halfOnMiss: false,
      switchLimit: 0,
      publishStart: "",
      publishEnd: "",
      qids: ["pq1", "pq2", "pq3", "pq4", "pq5", "pq6"],
      questions: null,
    });
  }
  if (!target.tplTasks.some((t) => t.id === "tt-mx-pxz-exam")) {
    target.tplTasks.push({
      id: "tt-mx-pxz-exam",
      tplId: "ptpl-mx-onboard",
      type: "试卷",
      objectId: "paper-pxz",
      itemId: "",
      countEval: false,
      order: 9,
      preId: "",
      retrainOnFail: false,
    });
  }
  if (!target.personTasks.some((t) => t.id === "pt-g-pxz-exam")) {
    target.personTasks.push({
      id: "pt-g-pxz-exam",
      person: "刚工",
      planId: "tpl-mx-onboard",
      tplTaskId: "tt-mx-pxz-exam",
      type: "试卷",
      objectId: "paper-pxz",
      itemId: "",
      countEval: false,
      status: "未开始",
      progress: 0,
      due: "2026-11-20",
      doneAt: "",
      scoreRef: "ex-pxz-open",
      waiveReason: "",
    });
  }
  if (!target.sessions.some((ex) => ex.id === "ex-pxz-open")) {
    target.sessions.push({
      id: "ex-pxz-open",
      title: "旋回破碎机实训考试",
      kind: "实训",
      course: "旋回破碎机年度主要机械检修",
      courseId: "pxz-annual",
      paperId: "paper-pxz",
      paperTitle: "旋回破碎机实训卷",
      assemble: "固定试卷",
      start: "",
      end: "",
      when: "",
      windowMode: "open",
      retrain: false,
      posts: "机修",
      tplId: "tpl-mx-onboard",
      n: 1,
      attempts: 1,
      makeup: true,
      makeupN: 1,
      ue: true,
      ueCourseId: "pxz-annual",
      ueCourse: "旋回破碎机年度主要机械检修",
      status: "考试中",
      pass: 80,
      minutes: 40,
      snapshot: null,
      rows: [{ name: "刚工", post: "机修", score: null, status: "待考" }],
    });
  } else {
    const ex = target.sessions.find((s) => s.id === "ex-pxz-open");
    if (ex && !ex.rows.some((r) => r.name === "刚工")) {
      ex.rows.push({ name: "刚工", post: "机修", score: null, status: "待考" });
      ex.n = ex.rows.length;
    }
  }
}

function migrateEvalOverrides(target: TrainingData) {
  if (!target.evalOverrides) target.evalOverrides = [];
}

function migrateEvidenceAndMakeup(target: TrainingData) {
  target.planInstances.forEach((inst) => {
    if (!inst.evidenceMode || (inst.evidenceMode as string) === "force") inst.evidenceMode = "inherit";
    if (inst.retrain == null) {
      const def = target.planTpls.find((t) => t.id === inst.tplId);
      inst.retrain = def?.kind === "复训" || (inst.batch || "").indexOf("复训") >= 0;
    }
    if (inst.status === "进行中" || inst.status === "已结束") {
      if (!inst.snapshot) {
        inst.snapshot = { modelId: "", modelVer: "" };
      } else {
        inst.snapshot.modelId = "";
        inst.snapshot.modelVer = "";
      }
      const live = inst.snapshot.courseVers;
      if (!live || !Object.keys(live).length) {
        inst.snapshot.courseVers = courseVerSnapshotForInst(target, inst);
      }
    }
  });
  target.roles.forEach((r) => {
    r.menus = (r.menus || []).filter((m) => m !== "考试计划");
  });
  target.tplTasks.forEach((t) => {
    if (normalizeTplTaskType(t.type) !== "试卷") return;
    const legacy = t as TplTask & { makeup?: boolean; makeupN?: number };
    delete legacy.makeup;
    delete legacy.makeupN;
    if (t.preId && t.retrainOnFail == null) t.retrainOnFail = true;
    if (!t.preId) t.retrainOnFail = false;
  });
  target.sessions.forEach((ex) => {
    if (ex.id === "ex-liner-open") {
      const musa = (ex.rows || []).find((r) => r.name === "穆萨");
      if (musa && musa.score != null && !musa.deduct?.length) {
        musa.deduct = ["工具错误 −8", "吊装区有人停留"];
      }
    }
    if (!ex.tplId || !ex.paperId) return;
    const inst = target.planInstances.find((p) => p.id === ex.tplId);
    if (!inst) return;
    const rule = examRulesForInst(target, inst).find((r) => r.paperId === ex.paperId);
    const on = rule ? rule.makeup !== false : true;
    ex.makeup = on;
    ex.makeupN = on ? Math.max(1, rule?.makeupN || 1) : 0;
    ex.retrain = Boolean(rule?.retrain);
  });
}

/** 学员端演示：刚工有一条可进入的理论待考（学完开放） */
/** 未交卷却带 inProgress：与学员端「待考」、管理端名册对齐 */
function migrateDedupePlanPaperSessions(target: TrainingData) {
  const groups = new Map<string, ExamSession[]>();
  target.sessions.forEach((ex) => {
    if (!ex.tplId?.trim() || !ex.paperId) return;
    const key = `${ex.tplId}\0${ex.paperId}`;
    const bucket = groups.get(key);
    if (bucket) bucket.push(ex);
    else groups.set(key, [ex]);
  });
  groups.forEach((list) => {
    if (list.length < 2) return;
    const inst = target.planInstances.find((p) => p.id === list[0].tplId);
    if (!inst) return;
    const primary = primaryPlanPaperSession(target, inst, list[0].paperId!);
    if (!primary) return;
    list.forEach((ex) => {
      if (ex.id === primary.id) return;
      ex.rows.forEach((r) => {
        let dest = primary.rows.find((d) => d.name === r.name);
        if (!dest) {
          primary.rows.push({ ...r });
          return;
        }
        const destDone = dest.score != null || dest.submittedAt;
        const srcDone = r.score != null || r.submittedAt;
        if (!destDone && srcDone) Object.assign(dest, r);
      });
      target.sessions = target.sessions.filter((s) => s.id !== ex.id);
    });
    primary.n = primary.rows.length;
    target.personTasks.forEach((t) => {
      if (t.planId !== primary.tplId || t.objectId !== primary.paperId) return;
      if (normalizeTplTaskType(t.type) !== "试卷") return;
      if (!t.scoreRef || !target.sessions.some((s) => s.id === t.scoreRef)) t.scoreRef = primary.id;
    });
  });
}

function migrateReconcilePaperScoreRefs(target: TrainingData) {
  target.planInstances.forEach((inst) => {
    const paperIds = new Set(
      target.tplTasks
        .filter((t) => t.tplId === inst.tplId && (t.type === "试卷" || t.type === "理论考试"))
        .map((t) => t.objectId),
    );
    paperIds.forEach((paperId) => {
      const canonical = primaryPlanPaperSession(target, inst, paperId);
      if (!canonical) return;
      target.personTasks.forEach((t) => {
        if (t.planId !== inst.id || t.objectId !== paperId) return;
        if (normalizeTplTaskType(t.type) !== "试卷") return;
        if (!t.scoreRef || !target.sessions.some((s) => s.id === t.scoreRef)) t.scoreRef = canonical.id;
      });
    });
  });
}

function migrateSyncPlanPersonStatus(target: TrainingData) {
  target.planTasks.forEach((t) => {
    t.status = personInstStatus(target, t.tplId, t.name);
  });
}

/** 已有交卷记录但个人任务仍为「未开始/待考」时，从场次名册回写 */
function migratePaperSubmissionsToPersonTasks(target: TrainingData) {
  target.sessions.forEach((ex) => {
    if (!ex.tplId?.trim() || !ex.paperId) return;
    ex.rows.forEach((r) => {
      if (r.score == null && !r.submittedAt) return;
      const stale = target.personTasks.some(
        (t) =>
          t.person === r.name &&
          t.planId === ex.tplId &&
          t.objectId === ex.paperId &&
          normalizeTplTaskType(t.type) === "试卷" &&
          (t.status === "未开始" || t.progress < 100),
      );
      if (!stale) return;
      applyPaperScoreForPlan(target, r.name, ex.tplId, ex.paperId, r.score ?? 0, {
        doneAt: r.submittedAt || nowStamp(),
        scoreRef: ex.id,
      });
    });
  });
}

function migrateExamRowInProgress(target: TrainingData) {
  target.sessions.forEach((ex) => {
    ex.rows.forEach((r) => {
      if (r.score != null || r.submittedAt) return;
      const waiting = r.status === "待考" || r.status === "未考" || r.status === "未开考";
      const hasAns = r.ans && Object.keys(r.ans).length > 0;
      if (waiting && !hasAns && (r.inProgress || r.online)) {
        r.inProgress = false;
        r.online = false;
      }
    });
  });
  const ex11 = target.sessions.find((s) => s.id === "ex-theory-11");
  const gangRow = ex11?.rows.find((r) => r.name === "刚工");
  const gangSubmitted = gangRow?.score != null || gangRow?.submittedAt;
  target.planTasks.forEach((t) => {
    if (t.tplId !== "tpl-mx-202611" || t.name !== "刚工") return;
    if (gangSubmitted) return;
    if (t.status === "进行中" && !t.doneIds?.length) t.status = "待考";
  });
}

/** 演示：刚工 11 月理论考已交卷、简答待批阅 */
function migrateGangTheoryPendingReview(target: TrainingData) {
  const ex = target.sessions.find((s) => s.id === "ex-theory-11");
  if (!ex || ex.tplId !== "tpl-mx-202611") return;
  let row = ex.rows.find((r) => r.name === "刚工");
  if (!row) {
    row = { name: "刚工", post: "机修", className: "2026 机修入岗班", score: null, status: "待考" };
    ex.rows.push(row);
  }
  const paper = target.papers.find((p) => p.id === ex.paperId);
  const qs = (ex.snapshot?.questions?.length ? ex.snapshot.questions : paper?.questions) || [];
  const demo = demoTheoryAns(qs, row.score ?? 52);
  const keep = row.ans || {};
  if (row.reviewed === false && row.submittedAt) {
    row.ans = {
      ...demo,
      ...keep,
      sq12: keep.sq12 || "先确认挂牌上锁，再验明无电后方可作业。",
      sq16: keep.sq16 || "试车前确认人员撤离，并与控制室确认许可。",
    };
    return;
  }
  if (row.score != null && row.reviewed !== false) return;
  Object.assign(row, {
    score: 52,
    status: "已交卷",
    submittedAt: row.submittedAt || "2026-12-01 16:20",
    durationMin: row.durationMin || 32,
    cheatSwitch: row.cheatSwitch ?? 0,
    reviewed: false,
    inProgress: false,
    online: false,
    className: row.className || "2026 机修入岗班",
    ans: {
      ...demo,
      sq12: "先确认挂牌上锁，再验明无电后方可作业。",
      sq16: "试车前确认人员撤离，并与控制室确认许可。",
      ...keep,
    },
  });
  applyPaperScoreForPlan(target, "刚工", ex.tplId, ex.paperId!, row.score, {
    doneAt: row.submittedAt!,
    scoreRef: ex.id,
  });
}

function migrateBankQuestionsFromSeed(target: TrainingData) {
  QUESTION_BANKS.forEach((seed) => {
    const live = target.banks.find((b) => b.id === seed.id);
    if (!live) return;
    const have = new Set((live.questions || []).map((q) => q.id));
    seed.questions.forEach((q) => {
      if (have.has(q.id)) return;
      live.questions.push(cloneQuestion(q as Question));
      have.add(q.id);
    });
  });
}

function migratePaperQidsFromSeed(target: TrainingData) {
  (PAPERS as Paper[]).forEach((seed) => {
    if (!seed.qids?.length) return;
    const live = target.papers.find((p) => p.id === seed.id);
    if (!live) return;
    const liveN = Math.max(live.qids?.length || 0, live.questions?.length || 0);
    if (liveN >= seed.qids.length) return;
    live.qids = seed.qids.slice();
    live.questions = questionsForPaper(target.banks, live);
  });
}

function migrateExamSnapshotFromPaper(target: TrainingData) {
  target.sessions.forEach((ex) => {
    if (!ex.paperId) return;
    const paper = target.papers.find((p) => p.id === ex.paperId);
    if (!paper) return;
    const fromPaper = paper.questions?.length ? paper.questions : questionsForPaper(target.banks, paper);
    const snapN = ex.snapshot?.questions?.length || 0;
    if (!fromPaper.length || snapN >= fromPaper.length) return;
    ex.snapshot = {
      paperId: paper.id,
      pass: ex.pass || paper.pass,
      minutes: ex.minutes || paper.minutes,
      questions: fillTheoryQuestionScores(fromPaper),
    };
  });
}

/** 试卷个人任务：有简答待批 →「待批阅」；否则按分数线 →「已完成/不及格」 */
function migratePaperTaskReviewStatus(target: TrainingData) {
  target.personTasks.forEach((t) => {
    if (normalizeTplTaskType(t.type) !== "试卷") return;
    const ex = examSessionForPersonPaper(target, t.planId, t.objectId, t.scoreRef);
    const row = ex?.rows.find((r) => r.name === t.person);
    if (!row || (row.score == null && !row.submittedAt)) {
      if (t.status === "已提交") t.status = "待批阅";
      return;
    }
    applyPaperScoreForPlan(target, t.person, t.planId, t.objectId, row.score ?? 0, {
      doneAt: t.doneAt || row.submittedAt || nowStamp(),
      scoreRef: ex.id,
    });
  });
}

function migrateExamSnapshotScores(target: TrainingData) {
  target.sessions.forEach((ex) => {
    if (ex.kind !== "理论" && ex.kind !== "认知") return;
    const qs = ex.snapshot?.questions;
    if (!qs?.length) return;
    const sum = qs.reduce((s, q) => s + (Number(q.score) || 0), 0);
    if (sum > 0) return;
    ex.snapshot!.questions = fillTheoryQuestionScores(qs);
  });
}

const ORPHAN_EXAM_IDS = new Set(["ex-mx-next", "ex-sop-11", "ex-pump-08"]);

const LEGACY_EXAM_TPL: Record<string, string> = {
  "ex-elec-10": "tpl-elec",
  "ex-cogn-09": "tpl-mx-onboard",
  "ex-cancel-11": "tpl-wh",
};

/** 考试场次须由培训班次发布；清理旧种子里的「试卷直发」场次 */
function mergeSeedRow<T extends { id: string }>(list: T[], row: T) {
  if (list.some((x) => x.id === row.id)) return;
  list.push(clone(row));
}

/** 2026-11 机修岗理论考试班次（与场次 ex-theory-11） */
function migratePlanTheory202611(target: TrainingData) {
  const instId = "tpl-mx-202611";
  const tplDefId = "ptpl-mx-theory-202611";
  const examId = "ex-theory-11";
  const tplDef = (PLAN_TPLS as TrainingData["planTpls"]).find((p) => p.id === tplDefId);
  const tplTask = (TPL_TASKS as TrainingData["tplTasks"]).find((t) => t.id === "tt-11-e");
  const inst = (PLAN_INSTANCES as TrainingData["planInstances"]).find((p) => p.id === instId);
  const exam = (EXAM_SESSIONS as ExamSession[]).find((e) => e.id === examId);
  if (tplDef) mergeSeedRow(target.planTpls, tplDef);
  if (tplTask) mergeSeedRow(target.tplTasks, tplTask);
  if (inst) mergeSeedRow(target.planInstances, inst);
  (PLAN_TASKS as TrainingData["planTasks"]).filter((t) => t.tplId === instId).forEach((t) => mergeSeedRow(target.planTasks, t));
  (PERSON_TASKS as TrainingData["personTasks"]).filter((t) => t.planId === instId).forEach((t) => mergeSeedRow(target.personTasks, t));
  if (exam) {
    const hit = target.sessions.find((s) => s.id === examId);
    if (!hit) target.sessions.push(clone(exam));
    else if (!hit.tplId) hit.tplId = instId;
  }
}

/** 旋回破碎机检修实训考试班次（与场次 ex-pxz-exam） */
function migratePlanPxzExam(target: TrainingData) {
  const instId = "tpl-pxz-exam";
  const tplDefId = "ptpl-pxz-exam";
  const examId = "ex-pxz-exam";
  const tplDef = (PLAN_TPLS as TrainingData["planTpls"]).find((p) => p.id === tplDefId);
  const tplTask = (TPL_TASKS as TrainingData["tplTasks"]).find((t) => t.id === "tt-pxz-e");
  const inst = (PLAN_INSTANCES as TrainingData["planInstances"]).find((p) => p.id === instId);
  const exam = (EXAM_SESSIONS as ExamSession[]).find((e) => e.id === examId);
  if (tplDef) mergeSeedRow(target.planTpls, tplDef);
  if (tplTask) mergeSeedRow(target.tplTasks, tplTask);
  if (inst) mergeSeedRow(target.planInstances, inst);
  (PLAN_TASKS as TrainingData["planTasks"]).filter((t) => t.tplId === instId).forEach((t) => mergeSeedRow(target.planTasks, t));
  (PERSON_TASKS as TrainingData["personTasks"]).filter((t) => t.planId === instId).forEach((t) => mergeSeedRow(target.personTasks, t));
  if (exam) {
    const hit = target.sessions.find((s) => s.id === examId);
    if (!hit) target.sessions.push(clone(exam));
    else Object.assign(hit, clone(exam));
  }
}

function migratePlanLinkedExamSessions(target: TrainingData) {
  target.sessions.forEach((ex) => {
    if (!ex.tplId?.trim() && LEGACY_EXAM_TPL[ex.id]) ex.tplId = LEGACY_EXAM_TPL[ex.id];
  });
  target.sessions = target.sessions.filter((ex) => !ORPHAN_EXAM_IDS.has(ex.id) && Boolean(ex.tplId?.trim()));
}

function ensureLearnerTheoryPendingExam(target: TrainingData) {
  const ex = target.sessions.find((s) => s.id === "ex-safe-open");
  if (!ex || ex.tplId !== "tpl-mx-onboard") return;
  ex.windowMode = "open";
  ex.start = "";
  ex.end = "";
  ex.when = "";
  ex.status = "考试中";
  ex.minutes = 45;
  ex.pass = ex.pass || 60;
}

const SEED_DRAFT_PAPER_IDS = ["paper-draft-mx", "paper-draft-elec"] as const;

function mergeSeedDraftPapers(target: TrainingData) {
  const seedPapers = clone(PAPERS) as Paper[];
  SEED_DRAFT_PAPER_IDS.forEach((id) => {
    if (target.papers.some((p) => p.id === id)) return;
    const row = seedPapers.find((p) => p.id === id);
    if (row) target.papers.push(clone(row));
  });
}

function migrateBankSeedExplains(target: TrainingData) {
  const fromSeed = new Map<string, string>();
  QUESTION_BANKS.forEach((bank) =>
    bank.questions.forEach((q) => {
      const text = q.explain?.trim();
      if (text) fromSeed.set(q.id, text);
    }),
  );
  target.banks.forEach((bank) =>
    bank.questions.forEach((q) => {
      if (q.type === "简答" || q.explain?.trim()) return;
      const hit = fromSeed.get(q.id);
      if (hit) q.explain = hit;
    }),
  );
}

function mergeTrainingDemo(target: TrainingData) {
  migrateTplTasks(target);
  migrateCompetency(target);
  migratePaperKinds(target);
  migratePaperCourseFields(target);
  migratePxzCourse(target);
  migratePxzConcaveCourse(target);
  migratePxzBeamCourse(target);
  migratePxzShaftCourse(target);
  migrateEvidenceAndMakeup(target);
  migrateEvalOverrides(target);
  migrateCourseContent(target);
  migrateJudgeQuestions(target);
  migrateBankSeedExplains(target);
  migrateBankQuestionsFromSeed(target);
  migratePaperQidsFromSeed(target);
  migratePaperLifecycle(target);
  mergeSeedDraftPapers(target);
  migrateExamSnapshotScores(target);
  migrateExamRowInProgress(target);
  migratePlanTheory202611(target);
  migratePlanPxzExam(target);
  migrateExamRowErrorLogs(target);
  migrateSopRowsScoreFromErrorLog(target);
  migratePlanLinkedExamSessions(target);
  migrateDedupePlanPaperSessions(target);
  migrateReconcilePaperScoreRefs(target);
  migrateExamSnapshotFromPaper(target);
  migratePaperSubmissionsToPersonTasks(target);
  migrateGangTheoryPendingReview(target);
  migratePaperTaskReviewStatus(target);
  migrateSyncPlanPersonStatus(target);
  ensureLearnerTheoryPendingExam(target);
  migrateDispatchDemo(target);
  migratePersonTasksPrd(target);
}

function migrateDispatchDemo(target: TrainingData) {
  if (!target.dispatchJobs) target.dispatchJobs = [];
  (DISPATCH_JOBS as TrainingData["dispatchJobs"]).forEach((row) => mergeSeedRow(target.dispatchJobs!, row));
  (DISPATCH_PERSON_TASKS as TrainingData["personTasks"]).forEach((row) => mergeSeedRow(target.personTasks, row));
  (DISPATCH_EXAM_SESSIONS as ExamSession[]).forEach((ex) => {
    const hit = target.sessions.find((s) => s.id === ex.id);
    if (!hit) {
      target.sessions.push(clone(ex));
      return;
    }
    const seedGang = ex.rows.find((r) => r.name === "刚工");
    const liveGang = hit.rows.find((r) => r.name === "刚工");
    if (seedGang && liveGang && seedGang.ans && !liveGang.ans) {
      liveGang.ans = clone(seedGang.ans);
      if (liveGang.reviewed == null && seedGang.reviewed === false) liveGang.reviewed = false;
    }
  });
}

function mergeDispatchJobs(target: TrainingData) {
  migrateDispatchDemo(target);
  target.dispatchJobs?.forEach((j) => {
    if (!j.peopleNames) j.peopleNames = [];
  });
}

function mergePapers(target: TrainingData) {
  mergeTrainingDemo(target);
  target.papers.forEach((p) => {
    if (!p.sections?.length && (p.qids?.length || p.questions?.length)) {
      ensurePaperEdit(target, p);
    }
  });
}

function emit() {
  listeners.forEach((fn) => fn());
}

function handleLiveMessage(message: LiveMessage) {
  if (message.reset || !hasLive()) {
    location.reload();
    return;
  }
  const live = loadLive<TrainingData>();
  if (live) {
    data = live;
    mergeSysParams(data);
    mergeDicts(data);
    mergeDispatchJobs(data);
    mergePapers(data);
    emit();
  }
}

export function getTrainingData() {
  return data;
}

export function ensureTrainingData() {
  if (data) {
    mergeSysParams(data);
    mergeDicts(data);
    mergeDispatchJobs(data);
    mergePapers(data);
    return data;
  }
  const live = loadLive<TrainingData>();
  data = live && live.people && live.session ? live : createSeedData();
  mergeSysParams(data);
  mergeDicts(data);
  mergeDispatchJobs(data);
  mergePapers(data);
  if (!live) saveLive(data);
  if (!unsubscribeLive) unsubscribeLive = subscribeLive(handleLiveMessage);
  return data;
}

export function commitTrainingData(mutator: (next: TrainingData) => void) {
  const current = ensureTrainingData();
  mutator(current);
  saveLive(current);
  emit();
}

export function resetTrainingData(keepUser = true) {
  const uid = keepUser ? data?.session.userId ?? null : null;
  const fold = keepUser ? data?.session.railFold ?? false : false;
  resetLive();
  data = createSeedData();
  data.session.userId = uid;
  data.session.railFold = fold;
  saveLive(data);
  emit();
}

export function subscribeTrainingData(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export { cloneQuestion, questionsForPaper, questionById };
