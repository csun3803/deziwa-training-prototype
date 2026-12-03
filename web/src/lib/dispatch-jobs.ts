import { addDaysYmd, nowStamp, uid } from "@/lib/clone";
import { normalizeTplTaskType, paperById } from "@/lib/domain";
import { paperSimCourseId, paperTheoryCourseId } from "@/lib/paper-course";
import { paperSelectableInPlan } from "@/lib/paper-editor";
import { isSopOnlyKind } from "@/lib/paper-kind";
import {
  defaultExamRule,
  examRowForName,
  publishedCourses,
  publishedPapers,
} from "@/lib/training-plan";
import type { DispatchJob, ExamSession, Paper, PlanExamRule, PlanInstance, TrainingData, TplTask } from "@/types/training";
import type { Question } from "@/types/training";

function cloneQs(q: Question): Question {
  return {
    ...q,
    options: q.options?.slice(),
    items: q.items?.map((x) => ({ ...x })),
  };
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
}

export function isDispatchPlanId(planId?: string) {
  return Boolean(planId && planId.startsWith("dj-"));
}

export function dispatchJobById(data: TrainingData, id?: string) {
  if (!id) return undefined;
  const hit = (data.dispatchJobs || []).find((j) => j.id === id);
  if (!hit) return undefined;
  if (!hit.peopleNames) hit.peopleNames = [];
  return hit;
}

export function dispatchTplTaskId(jobId: string) {
  return `dt-${jobId}`;
}

export function dispatchJobToInst(job: DispatchJob): PlanInstance {
  return {
    id: job.id,
    title: job.title,
    tplId: "",
    batch: "任务派发",
    post: job.post || "机电部",
    peopleNames: (job.peopleNames || []).slice(),
    groups: [],
    start: job.start,
    end: job.end,
    owner: job.owner || "培训管理",
    status: job.status,
    examRules: job.kind === "考试" && job.examRule ? [job.examRule] : undefined,
  };
}

export function dispatchJobToTplTask(job: DispatchJob): TplTask {
  return {
    id: dispatchTplTaskId(job.id),
    tplId: job.id,
    type: job.kind === "考试" ? "试卷" : "课程",
    objectId: job.objectId,
    itemId: "",
    countEval: false,
    order: 1,
    preId: "",
  };
}

export function dispatchPaperSession(data: TrainingData, job: DispatchJob) {
  if (job.sessionId) {
    const hit = data.sessions.find((s) => s.id === job.sessionId);
    if (hit) return hit;
  }
  return data.sessions.find((s) => s.tplId === job.id && s.paperId === job.objectId && (s.period || 1) === 1);
}

function buildDispatchExamSession(data: TrainingData, job: DispatchJob, paper: Paper, rule: PlanExamRule): ExamSession {
  const simId = paperSimCourseId(paper);
  const theoryId = paperTheoryCourseId(paper);
  const sess: ExamSession = {
    id: job.sessionId || `ex-dispatch-${job.id}`,
    title: (job.title || paper.title).replace(/试卷$|卷$/, "") + " · 任务考",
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
    posts: job.post,
    tplId: job.id,
    period: 1,
    n: (job.peopleNames || []).length,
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
    rows: (job.peopleNames || []).map((name) => examRowForName(data, name, job.post)),
  };
  applyRuleToSession(sess, rule);
  return sess;
}

export function validateDispatchJob(job: DispatchJob, data: TrainingData) {
  if (!job.title.trim()) return "请填写任务名称";
  if (!job.objectId) return job.kind === "考试" ? "请选择试卷" : "请选择课程";
  if (!(job.peopleNames || []).length) return "请选择学员";
  if (job.kind === "考试") {
    const paper = paperById(data, job.objectId);
    if (!paper || !paperSelectableInPlan(paper)) return "须选择已发布试卷";
  } else {
    const course = data.teachCourses.find((c) => c.id === job.objectId);
    if (!course || course.status !== "已发布") return "须选择已发布课程";
  }
  return "";
}

export function publishDispatchJob(data: TrainingData, job: DispatchJob) {
  const err = validateDispatchJob(job, data);
  if (err) return err;
  const due = job.end || addDaysYmd(30);
  const ttId = dispatchTplTaskId(job.id);
  const type = job.kind === "考试" ? "试卷" : "课程";

  if (job.kind === "考试") {
    const paper = paperById(data, job.objectId)!;
    const rule = job.examRule || defaultExamRule(paper, data, job.post);
    job.examRule = rule;
    let sess = dispatchPaperSession(data, job);
    if (!sess) {
      sess = buildDispatchExamSession(data, job, paper, rule);
      job.sessionId = sess.id;
      data.sessions.push(sess);
    } else {
      job.sessionId = sess.id;
      const names = new Set(job.peopleNames || []);
      names.forEach((name) => {
        if (!sess!.rows.some((r) => r.name === name)) {
          sess!.rows.push(examRowForName(data, name, job.post));
        }
      });
      applyRuleToSession(sess, rule);
    }
  }

  (job.peopleNames || []).forEach((name) => {
    if (data.personTasks.some((x) => x.planId === job.id && x.person === name && x.tplTaskId === ttId)) return;
    const kind = normalizeTplTaskType(type);
    const same = data.personTasks.filter((x) => x.person === name && x.objectId === job.objectId && normalizeTplTaskType(x.type) === kind);
    const inProg = same.find((x) => x.status === "进行中" || x.status === "逾期");
    const examHit = same.find((x) => x.scoreRef);
    data.personTasks.push({
      id: uid("pt"),
      person: name,
      planId: job.id,
      tplTaskId: ttId,
      type,
      objectId: job.objectId,
      itemId: "",
      countEval: false,
      status: inProg ? inProg.status : "未开始",
      progress: inProg ? inProg.progress : 0,
      due: inProg?.due && (!due || inProg.due < due) ? inProg.due : due,
      doneAt: "",
      scoreRef: job.kind === "考试" ? job.sessionId || "" : examHit?.scoreRef || "",
      waiveReason: "",
    });
  });

  job.status = "进行中";
  job.publishedAt = job.publishedAt || nowStamp();
  return "";
}

export function dispatchObjectOptions(data: TrainingData, kind: "课程" | "考试") {
  return kind === "考试" ? publishedPapers(data) : publishedCourses(data);
}
