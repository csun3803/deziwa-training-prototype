import type {
  ExamSession,
  Paper,
  Question,
  SessionState,
  SimSess,
  SysParam,
  TrainingData,
} from "@/types/training";
import { clone } from "@/lib/clone";
import { ensurePaperEdit } from "@/lib/paper-editor";
import { courseVerSnapshotForInst, migrateCourseContent } from "@/lib/course-editor";
import { PXZ_ID_LEGACY_MAP } from "@/data/pxzPipelineIds";
import { clearHiddenPaperCourses, migratePaperCourseFields, syncPaperCourseFields } from "@/lib/paper-course";
import { matchPostModelItem, publishedModelForPost } from "@/lib/competency";
import { normalizeTplTaskType } from "@/lib/domain";
import { isSopScoreItem, normalizePaperKind } from "@/lib/paper-kind";
import {
  COMPETENCY_ITEMS,
  COMPETENCY_MODELS,
  COURSE_RETRAINS,
  EVAL_RESULTS,
  EXAM,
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
  const sessions = clone(EXAM_SESSIONS) as ExamSession[];
  sessions.forEach((ex) => {
    const paper = papers.find((p) => p.id === ex.paperId);
    if (paper && !ex.paperTitle) ex.paperTitle = paper.title;
    if (paper && !ex.snapshot) {
      ex.snapshot = {
        paperId: paper.id,
        pass: ex.pass || paper.pass,
        minutes: ex.minutes || paper.minutes,
        questions: (paper.questions || []).map(cloneQuestion),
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
          point: "结构",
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
    personTasks: clone(PERSON_TASKS),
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
    const model = publishedModelForPost(target, tpl.post);
    tpl.modelId = model?.id || "";
    tpl.modelVer = model?.ver || "";
    target.tplTasks
      .filter((t) => t.tplId === tpl.id)
      .forEach((t) => {
        const item = matchPostModelItem(target, tpl.post, t.type, t.objectId);
        t.itemId = item?.id || "";
        t.countEval = Boolean(item);
      });
  });
  target.personTasks.forEach((pt) => {
    const tt = target.tplTasks.find((t) => t.id === pt.tplTaskId);
    if (!tt) return;
    pt.itemId = tt.itemId;
    pt.countEval = tt.countEval;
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
      const row = { ...t, type: normalizeTplTaskType(t.type) };
      valid.add(row.id);
      return row;
    });
  target.tplTasks.forEach((t) => {
    if (t.preId && !valid.has(t.preId)) t.preId = "";
  });
  target.personTasks = target.personTasks
    .filter((pt) => !REMOVED_TPL_TASK_IDS.has(pt.tplTaskId) && valid.has(pt.tplTaskId))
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

function migratePxzCourse(target: TrainingData) {
  migratePxzSessionIds(target);
  if (!target.teachCourses.some((c) => c.id === "pxz-annual")) {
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
      locked: false,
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
      locked: false,
      order: 9,
      preId: "",
      makeup: true,
      makeupN: 1,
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
        inst.snapshot = { modelId: "", modelVer: "", tplVer: "v1.0" };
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
    if (t.makeup == null) t.makeup = true;
    if (t.makeup && !t.makeupN) t.makeupN = 1;
    if (t.makeup === false) t.makeupN = 0;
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
    const tt = target.tplTasks.find((t) => t.tplId === inst.tplId && t.objectId === ex.paperId && normalizeTplTaskType(t.type) === "试卷");
    const makeup = !tt || tt.makeup !== false;
    ex.makeup = makeup;
    ex.makeupN = makeup ? Math.max(1, tt?.makeupN || 1) : 0;
    ex.retrain = false;
  });
}

/** 学员端演示：刚工有一条可进入的理论待考（学完开放） */
function ensureLearnerTheoryPendingExam(target: TrainingData) {
  let ex = target.sessions.find((s) => s.id === "ex-mx-next");
  if (!ex) return;
  ex.windowMode = "open";
  ex.start = "";
  ex.end = "";
  ex.when = "";
  ex.status = "考试中";
  if (!ex.kind || ex.kind === "实操") ex.kind = "理论";
  const row = (ex.rows || []).find((r) => r.name === "刚工");
  if (row && row.score == null) {
    row.status = "待考";
    row.inProgress = false;
  }
}

function mergeTrainingDemo(target: TrainingData) {
  migrateTplTasks(target);
  migrateCompetency(target);
  migratePaperKinds(target);
  migratePaperCourseFields(target);
  migratePxzCourse(target);
  migrateEvidenceAndMakeup(target);
  migrateEvalOverrides(target);
  migrateCourseContent(target);
  ensureLearnerTheoryPendingExam(target);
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
    mergePapers(data);
    return data;
  }
  const live = loadLive<TrainingData>();
  data = live && live.people && live.session ? live : createSeedData();
  mergeSysParams(data);
  mergeDicts(data);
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
