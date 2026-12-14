import { addDaysYmd, nowStamp, todayYmd, uid } from "@/lib/clone";
import { learnerUserKey, normalizeTplTaskType, paperById, refreshSessionStatus } from "@/lib/domain";
import {
  ensurePersonTaskUserId,
  initialDispatchCoursePersonStatus,
  syncDispatchCoursePersonStatuses,
} from "@/lib/learner-person-task";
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

/** 任务派发 · 课程：全库同一用户 + 课程仅一条人员任务（培训计划任务不计入） */
export function dispatchCoursePersonTasksForUser(
  data: TrainingData,
  personName: string,
  courseId: string,
) {
  const key = learnerUserKey(data, personName);
  return data.personTasks.filter((pt) => {
    if (!isDispatchPlanId(pt.planId)) return false;
    if (normalizeTplTaskType(pt.type) !== "课程") return false;
    if (pt.objectId !== courseId) return false;
    return learnerUserKey(data, pt.person) === key;
  });
}

export function dispatchCourseAssignConflict(data: TrainingData, job: DispatchJob) {
  if (job.kind !== "课程" || !job.objectId) return "";
  for (const name of job.peopleNames || []) {
    const others = dispatchCoursePersonTasksForUser(data, name, job.objectId).filter((t) => t.planId !== job.id);
    if (!others.length) continue;
    const prev = dispatchJobById(data, others[0].planId);
    return `学员「${name}」已在任务派发「${prev?.title || others[0].planId}」中学习该课程；请先删除原派发后再派给该学员。`;
  }
  return "";
}

/** 未结束派发：未开始或进行中（用于引用/锁定，与 PRD「有效派发」一致） */
export function isActiveDispatchJob(job: DispatchJob | null | undefined) {
  return Boolean(job && (job.status === "未开始" || job.status === "进行中"));
}

export function effectiveDispatchJobStatus(job: DispatchJob): DispatchJob["status"] {
  if (job.status === "已结束") return "已结束";
  const start = (job.start || "").trim();
  if (start && todayYmd() < start) return "未开始";
  return "进行中";
}

export function syncDispatchJobStatus(job: DispatchJob) {
  if (job.status === "已结束") return false;
  const next = effectiveDispatchJobStatus(job);
  if (job.status === next) return false;
  job.status = next;
  return true;
}

export function syncAllDispatchJobStatuses(data: TrainingData) {
  let changed = false;
  (data.dispatchJobs || []).forEach((j) => {
    if (syncDispatchJobStatus(j)) changed = true;
  });
  return changed;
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

export function buildDispatchExamRule(job: DispatchJob, paper: Paper, data: TrainingData): PlanExamRule {
  const base = job.examRule?.paperId === paper.id ? job.examRule : defaultExamRule(paper, data, job.post);
  const start = (job.start || "").trim();
  const end = (job.end || "").trim();
  const windowMode = start || end ? "window" : "open";
  return {
    ...base,
    paperId: paper.id,
    windowMode,
    start,
    end,
    makeup: false,
    makeupN: 0,
    shuffleQ: false,
    switchLimit: 0,
  };
}

export function validateDispatchJob(job: DispatchJob, data: TrainingData) {
  if (!job.title.trim()) return "请填写任务名称";
  if (!job.objectId) return job.kind === "考试" ? "请选择试卷" : "请选择课程";
  if (!(job.peopleNames || []).length) return "请选择学员";
  if (job.start && job.end && job.start > job.end) return "开始时间不能晚于截止日期";
  if (job.kind === "考试") {
    const paper = paperById(data, job.objectId);
    if (!paper || !paperSelectableInPlan(paper)) return "须选择已发布试卷";
    const rule = buildDispatchExamRule(job, paper, data);
    if (rule.pass < 0 || rule.pass > 100) return "及格线须在 0–100";
    if (rule.minutes < 1) return "请填写考试时长（分钟）";
  } else {
    const course = data.teachCourses.find((c) => c.id === job.objectId);
    if (!course || course.status !== "已发布") return "须选择已发布课程";
    const dup = dispatchCourseAssignConflict(data, job);
    if (dup) return dup;
  }
  return "";
}

function sameRoster(a: string[], b: string[]) {
  const sa = [...(a || [])].sort();
  const sb = [...(b || [])].sort();
  if (sa.length !== sb.length) return false;
  return sa.every((n, i) => n === sb[i]);
}

export type DispatchJobEditInput = {
  title: string;
  start: string;
  end: string;
  owner: string;
  peopleNames: string[];
  pass?: number;
  minutes?: number;
};

function assertEndExtended(prevEnd: string, nextEnd: string) {
  const p = (prevEnd || "").trim();
  const n = (nextEnd || "").trim();
  if (!n) return "请填写截止日期";
  if (p && n < p) return "截止日期只能延后，不能早于当前截止日";
  return "";
}

function rosterAddOnly(prev: string[], next: string[]) {
  return prev.every((n) => next.includes(n));
}

function finishDispatchJobUpdate(data: TrainingData, job: DispatchJob, rosterPrune: boolean) {
  const err = validateDispatchJob(job, data);
  if (err) return err;

  if (rosterPrune) {
    const names = new Set(job.peopleNames);
    data.personTasks = data.personTasks.filter((t) => t.planId !== job.id || names.has(t.person));
    const sess = dispatchPaperSession(data, job);
    if (sess) {
      sess.rows = sess.rows.filter((r) => names.has(r.name));
      sess.n = sess.rows.length;
    }
  }

  const pubErr = publishDispatchJob(data, job);
  if (pubErr) return pubErr;

  const due = job.end || addDaysYmd(30);
  data.personTasks
    .filter((t) => t.planId === job.id)
    .forEach((t) => {
      t.due = due;
    });

  const sess = dispatchPaperSession(data, job);
  if (sess && job.kind === "考试") refreshSessionStatus(data, sess);

  syncDispatchJobStatus(job);
  return "";
}

/** 未开始可全量编辑（类型/对象除外）；进行中仅延后截止+加人；已结束仅延后截止 */
export function updateDispatchJob(data: TrainingData, jobId: string, input: DispatchJobEditInput) {
  const job = dispatchJobById(data, jobId);
  if (!job) return "未找到任务";

  const prevNames = (job.peopleNames || []).slice();
  const wasEnded = job.status === "已结束";
  if (!wasEnded) syncDispatchJobStatus(job);
  const running = !wasEnded && effectiveDispatchJobStatus(job) === "进行中";

  if (wasEnded) {
    const endErr = assertEndExtended(job.end, input.end);
    if (endErr) return endErr;
    job.end = input.end.trim();
    if (job.end >= todayYmd()) job.status = "进行中";
    return finishDispatchJobUpdate(data, job, false);
  }

  if (running) {
    if (input.title.trim() !== job.title) return "进行中的任务仅可延后截止日与添加学员";
    if (input.owner !== job.owner) return "进行中的任务仅可延后截止日与添加学员";
    if (input.start !== (job.start || "")) return "进行中的任务不可修改开始时间";
    if (job.kind === "考试") {
      const prev = job.examRule;
      if (input.pass != null && input.pass !== prev?.pass) return "进行中的任务不可修改考试规则";
      if (input.minutes != null && input.minutes !== prev?.minutes) return "进行中的任务不可修改考试规则";
    }
    const endErr = assertEndExtended(job.end, input.end);
    if (endErr) return endErr;
    if (!rosterAddOnly(prevNames, input.peopleNames)) return "进行中的任务不可移除学员，仅可添加";
    job.end = input.end.trim();
    job.peopleNames = input.peopleNames.slice();
    return finishDispatchJobUpdate(data, job, false);
  }

  const rosterChanged = !sameRoster(prevNames, input.peopleNames);
  job.title = input.title.trim();
  job.start = input.start;
  job.end = input.end;
  job.owner = input.owner;
  job.peopleNames = input.peopleNames.slice();

  if (job.kind === "考试") {
    const paper = paperById(data, job.objectId);
    if (!paper) return "须选择已发布试卷";
    const base = buildDispatchExamRule(job, paper, data);
    const prev = job.examRule;
    job.examRule = {
      ...base,
      ...prev,
      pass: input.pass ?? prev?.pass ?? base.pass,
      minutes: input.minutes ?? prev?.minutes ?? base.minutes,
    };
  }

  return finishDispatchJobUpdate(data, job, rosterChanged);
}

export function publishDispatchJob(data: TrainingData, job: DispatchJob) {
  const err = validateDispatchJob(job, data);
  if (err) return err;
  if (job.kind === "课程") {
    const dup = dispatchCourseAssignConflict(data, job);
    if (dup) return dup;
  }
  const due = job.end || addDaysYmd(30);
  const ttId = dispatchTplTaskId(job.id);
  const type = job.kind === "考试" ? "试卷" : "课程";

  if (job.kind === "考试") {
    const paper = paperById(data, job.objectId)!;
    const rule = buildDispatchExamRule(job, paper, data);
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
    const inherited = same.find((x) => isDispatchPlanId(x.planId)) || same.find((x) => x.status === "进行中" || x.status === "逾期");
    const examHit = same.find((x) => x.scoreRef);
    const taskDue = inherited?.due && (!due || inherited.due < due) ? inherited.due : due;
    const status =
      job.kind === "考试"
        ? inherited?.status === "进行中" || inherited?.status === "逾期"
          ? inherited.status
          : "未开始"
        : initialDispatchCoursePersonStatus(data, job, name, taskDue, inherited);
    const row = {
      id: uid("pt"),
      person: name,
      userId: learnerUserKey(data, name),
      planId: job.id,
      tplTaskId: ttId,
      type,
      objectId: job.objectId,
      itemId: "",
      countEval: false,
      status,
      progress: inherited ? inherited.progress : 0,
      due: taskDue,
      doneAt: inherited?.doneAt || "",
      learnComplete: inherited?.learnComplete || "未完成",
      practiceMet: inherited?.practiceMet ?? false,
      totalLearnMinutes: inherited?.totalLearnMinutes,
      lastLearnAt: inherited?.lastLearnAt,
      scoreRef: job.kind === "考试" ? job.sessionId || "" : examHit?.scoreRef || "",
      waiveReason: "",
    };
    data.personTasks.push(row);
    ensurePersonTaskUserId(data, row);
  });

  syncDispatchJobStatus(job);
  if (job.kind === "课程") syncDispatchCoursePersonStatuses(data);
  job.publishedAt = job.publishedAt || nowStamp();
  return "";
}

export function dispatchObjectOptions(data: TrainingData, kind: "课程" | "考试") {
  return kind === "考试" ? publishedPapers(data) : publishedCourses(data);
}

/** 结束进行中任务：考试类同步收口场次窗口并刷新名册逾期 */
export function endDispatchJob(data: TrainingData, jobId: string) {
  const job = dispatchJobById(data, jobId);
  if (!job) return "未找到任务";
  if (job.status === "已结束") return "任务已结束";
  syncDispatchJobStatus(job);
  if (job.status !== "进行中") return "仅进行中的任务可结束";

  job.status = "已结束";

  if (job.kind === "考试") {
    const paper = paperById(data, job.objectId);
    const sess = dispatchPaperSession(data, job);
    if (paper && sess) {
      const today = todayYmd();
      if (!job.end || job.end > today) job.end = today;
      const rule = buildDispatchExamRule(job, paper, data);
      rule.end = job.end;
      job.examRule = { ...(job.examRule || rule), ...rule, end: job.end };
      applyRuleToSession(sess, rule);
      refreshSessionStatus(data, sess);
    }
  }

  const due = job.end || addDaysYmd(30);
  data.personTasks
    .filter((t) => t.planId === job.id)
    .forEach((t) => {
      t.due = due;
    });

  if (job.kind === "课程") syncDispatchCoursePersonStatuses(data);
  return "";
}

/** 删除派发任务及关联人员任务、场次；学员端课/考卡片随之消失 */
export function deleteDispatchJob(data: TrainingData, jobId: string): string {
  const job = dispatchJobById(data, jobId);
  if (!job) return "未找到任务";
  const sessionIds = new Set<string>();
  if (job.sessionId) sessionIds.add(job.sessionId);
  data.sessions.forEach((s) => {
    if (s.tplId === jobId) sessionIds.add(s.id);
  });
  data.personTasks = data.personTasks.filter((t) => t.planId !== jobId);
  if (sessionIds.size) {
    data.sessions = data.sessions.filter((s) => !sessionIds.has(s.id));
    sessionIds.forEach((sid) => {
      delete data.session.examBySession[sid];
    });
  }
  data.dispatchJobs = (data.dispatchJobs || []).filter((j) => j.id !== jobId);
  return "";
}
