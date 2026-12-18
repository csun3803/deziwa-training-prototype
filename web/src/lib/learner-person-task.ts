import { todayYmd } from "@/lib/clone";
import { learnerUserKey, normalizeTplTaskType } from "@/lib/domain";
import { isLearnerPrototypeCourse } from "@/lib/sop-sim-session";
import {
  dispatchCoursePersonTasksForUser,
  dispatchJobById,
  effectiveDispatchJobStatus,
  isDispatchPlanId,
  syncAllDispatchJobStatuses,
} from "@/lib/dispatch-jobs";
import type { DispatchJob, LearnCompleteState, PersonTask, TrainingData } from "@/types/training";
import { nowStamp } from "@/lib/clone";

export type { LearnCompleteState };

const PLAN_DONE = new Set(["已完成", "免修"]);

export function isCoursePersonTask(pt: PersonTask) {
  return normalizeTplTaskType(pt.type) === "课程";
}

export function isDispatchCoursePersonTask(pt: PersonTask) {
  return isDispatchPlanId(pt.planId) && isCoursePersonTask(pt);
}

export function ensurePersonTaskUserId(data: TrainingData, pt: PersonTask) {
  if (!pt.userId?.trim()) pt.userId = learnerUserKey(data, pt.person);
}

export function coursePersonTasksForLearner(data: TrainingData, person: string, courseId: string) {
  return data.personTasks.filter(
    (t) => t.person === person && t.objectId === courseId && isCoursePersonTask(t),
  );
}

/** 培训计划仍可能有「未开始」；学员卡片展示对齐为「待学习」 */
export function courseTaskStatusDisplay(status: string) {
  if (status === "未开始") return "待学习";
  return status;
}

const STATUS_RANK: Record<string, number> = {
  逾期: 0,
  进行中: 1,
  待学习: 2,
  未开放: 3,
  未开始: 2,
  已完成: 4,
  免修: 4,
};

export function pickCourseCardStatus(tasks: PersonTask[]) {
  if (!tasks.length) return "";
  if (tasks.every((t) => t.status === "已完成" || t.status === "免修")) return "已完成";
  const open = tasks.filter((t) => !PLAN_DONE.has(t.status));
  if (!open.length) return "已完成";
  let best = open[0]!.status;
  let rank = STATUS_RANK[courseTaskStatusDisplay(best)] ?? 9;
  for (const t of open) {
    const disp = courseTaskStatusDisplay(t.status);
    const r = STATUS_RANK[disp] ?? 9;
    if (r < rank) {
      rank = r;
      best = t.status;
    }
  }
  return courseTaskStatusDisplay(best);
}

export function courseCardSortBucket(status: string) {
  return STATUS_RANK[courseTaskStatusDisplay(status)] ?? 2;
}

function dueYmd(due: string) {
  return (due || "").trim().slice(0, 10);
}

function dispatchCourseOverdue(job: DispatchJob | undefined, due: string) {
  if (!job || job.status === "已结束") return false;
  const d = dueYmd(due);
  if (!d) return false;
  return todayYmd() > d;
}

/** 派发窗口未开放 vs 可学未进课 */
export function dispatchCourseWindowStatus(job: DispatchJob): "未开放" | "待学习" {
  if (job.status === "已结束") return "待学习";
  return effectiveDispatchJobStatus(job) === "未开始" ? "未开放" : "待学习";
}

export function recomputeDispatchCoursePersonStatus(data: TrainingData, pt: PersonTask) {
  if (!isDispatchCoursePersonTask(pt)) return;
  ensurePersonTaskUserId(data, pt);
  if (pt.learnComplete === "已完成" && pt.practiceMet) {
    pt.status = "已完成";
    return;
  }
  const job = dispatchJobById(data, pt.planId);
  if (!job) return;
  const window = dispatchCourseWindowStatus(job);
  if (window === "未开放") {
    pt.status = "未开放";
    return;
  }
  if (pt.status === "未开放") pt.status = "待学习";
  if (pt.status === "未开始") pt.status = "待学习";
  if (dispatchCourseOverdue(job, pt.due) && pt.status !== "已完成") {
    pt.status = "逾期";
    return;
  }
  if (pt.status === "逾期") return;
  if (pt.status === "进行中") return;
  if (pt.learnComplete === "已完成" && !pt.practiceMet) {
    pt.status = "进行中";
    return;
  }
  if (pt.status === "已完成" && (!pt.learnComplete || !pt.practiceMet)) {
    pt.status = pt.learnComplete === "已完成" ? "进行中" : "待学习";
    return;
  }
  if (pt.status === "待学习" || pt.status === "未开始") return;
  if (!PLAN_DONE.has(pt.status)) pt.status = "待学习";
}

export function syncDispatchCoursePersonStatuses(data: TrainingData) {
  syncAllDispatchJobStatuses(data);
  data.personTasks.forEach((pt) => {
    if (isDispatchCoursePersonTask(pt)) recomputeDispatchCoursePersonStatus(data, pt);
  });
}

export function learnerCanEnterCourse(data: TrainingData, person: string, courseId: string) {
  if (!isLearnerPrototypeCourse(courseId)) return { ok: false as const, reason: "no-task" };
  const tasks = coursePersonTasksForLearner(data, person, courseId);
  if (!tasks.length) return { ok: false as const, reason: "no-task" };
  syncDispatchCoursePersonStatuses(data);
  const dispatch = tasks.filter(isDispatchCoursePersonTask);
  const planOpen = tasks.some((t) => !isDispatchPlanId(t.planId) && !PLAN_DONE.has(t.status) && t.status !== "未开放");
  if (dispatch.length && dispatch.every((t) => t.status === "未开放") && !planOpen) {
    return { ok: false as const, reason: "未开放" as const };
  }
  return { ok: true as const };
}

export function touchCourseLearning(data: TrainingData, person: string, courseId: string) {
  if (!person) return;
  const stamp = nowStamp();
  coursePersonTasksForLearner(data, person, courseId).forEach((pt) => {
    ensurePersonTaskUserId(data, pt);
    pt.lastLearnAt = stamp;
    if (isDispatchCoursePersonTask(pt)) {
      recomputeDispatchCoursePersonStatus(data, pt);
      if (pt.status === "待学习") pt.status = "进行中";
      else if (pt.status === "未开放") {
        /* 不应进页；保留状态 */
      } else if (pt.status !== "逾期" && pt.status !== "已完成" && pt.status !== "免修") {
        pt.status = "进行中";
      }
    } else if (pt.status === "未开始" || pt.status === "待学习") {
      pt.status = "进行中";
    }
  });
  if (!data.session.learnMinutes) data.session.learnMinutes = {};
}

export function addCourseLearnMinutes(data: TrainingData, person: string, courseId: string, minutes: number) {
  const n = Math.max(0, Math.round(minutes));
  if (n <= 0) return;
  if (!data.session.learnMinutes) data.session.learnMinutes = {};
  data.session.learnMinutes[courseId] = (data.session.learnMinutes[courseId] || 0) + n;
  coursePersonTasksForLearner(data, person, courseId).forEach((pt) => {
    pt.totalLearnMinutes = (pt.totalLearnMinutes || 0) + n;
  });
}

export function migratePersonTasksPrd(data: TrainingData) {
  data.personTasks.forEach((pt) => ensurePersonTaskUserId(data, pt));
  const legacyMin = data.session.learnMinutes || {};
  Object.entries(legacyMin).forEach(([courseId, min]) => {
    const n = Number(min) || 0;
    if (n <= 0) return;
    data.personTasks
      .filter((t) => isCoursePersonTask(t) && t.objectId === courseId && (t.totalLearnMinutes || 0) <= 0)
      .forEach((t) => {
        t.totalLearnMinutes = n;
      });
  });
  data.personTasks.forEach((pt) => {
    if (!isDispatchCoursePersonTask(pt)) return;
    if (pt.status === "未开始") pt.status = "待学习";
    if (pt.learnComplete == null) {
      pt.learnComplete = pt.status === "已完成" || pt.progress >= 100 ? "已完成" : "未完成";
    }
    if (pt.practiceMet == null) {
      pt.practiceMet = pt.status === "已完成";
    }
  });
  syncDispatchCoursePersonStatuses(data);
}

export function initialDispatchCoursePersonStatus(
  data: TrainingData,
  job: DispatchJob,
  personName: string,
  due: string,
  inherited?: PersonTask | null,
) {
  if (inherited && (inherited.status === "进行中" || inherited.status === "逾期")) {
    return inherited.status;
  }
  if (inherited?.learnComplete === "已完成") {
    return inherited.practiceMet ? "已完成" : "进行中";
  }
  const window = dispatchCourseWindowStatus(job);
  if (window === "未开放") return "未开放";
  if (dispatchCourseOverdue(job, due)) return "逾期";
  return "待学习";
}

export function personCourseLearnMinutes(data: TrainingData, person: string, courseId: string) {
  const tasks = coursePersonTasksForLearner(data, person, courseId);
  const fromTasks = tasks.reduce((n, t) => n + (t.totalLearnMinutes || 0), 0);
  if (fromTasks > 0) return fromTasks;
  return data.session.learnMinutes?.[courseId] || 0;
}

export function personCourseLearnCompleteLabel(data: TrainingData, person: string, courseId: string) {
  const tasks = coursePersonTasksForLearner(data, person, courseId);
  const anyDone = tasks.some((t) => t.learnComplete === "已完成");
  const allDone = tasks.length > 0 && tasks.every((t) => t.learnComplete === "已完成" || PLAN_DONE.has(t.status));
  if (allDone && anyDone) return "已完成";
  if (anyDone) return "进行中";
  return "未完成";
}