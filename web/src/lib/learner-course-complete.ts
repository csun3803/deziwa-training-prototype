import { courseProgress, syncPersonObjectProgress } from "@/lib/domain";
import { learnerCourseProgressBreakdown } from "@/lib/phase-quiz";
import {
  coursePersonTasksForLearner,
  isDispatchCoursePersonTask,
  recomputeDispatchCoursePersonStatus,
} from "@/lib/learner-person-task";
import { effectivePracticePassLine, normalizeCourseScoring } from "@/lib/sim-scoring";
import { isSopPackSim, sopPractice } from "@/lib/sop-sim-session";
import { nowStamp } from "@/lib/clone";
import type { TrainingData } from "@/types/training";

/** 演示路径任务点是否已满（§4.5） */
export function learnerDemoPathFull(data: TrainingData, courseId: string) {
  const b = learnerCourseProgressBreakdown(data, courseId);
  if (!b || b.total <= 0) return false;
  return b.done >= b.total;
}

/** 练习路径是否达标（§4.5） */
export function learnerPracticePathMet(data: TrainingData, courseId: string) {
  const teach = data.teachCourses.find((c) => c.id === courseId);
  if (!teach || teach.type !== "三维实训") return false;
  if (!isSopPackSim(courseId)) {
    const pr = data.session.sim?.done?.[courseId as keyof typeof data.session.sim.done];
    return !!pr;
  }
  const pr = sopPractice(data.session, courseId);
  if (!pr?.finished) return false;
  const passLine = teach.pack ? effectivePracticePassLine(normalizeCourseScoring(teach.pack)) : null;
  if (passLine == null) return true;
  return (pr.score ?? 100) >= passLine;
}

export function learnerCoursePersonComplete(data: TrainingData, courseId: string) {
  const demoFull = learnerDemoPathFull(data, courseId);
  if (!isSopPackSim(courseId)) return demoFull;
  return demoFull && learnerPracticePathMet(data, courseId);
}

/** 按 §4.5 写回同学号+课程ID 的全部课程类人员任务 */
export function syncLearnerCoursePersonTasks(data: TrainingData, person: string, courseId: string) {
  if (!person) return;
  const b = learnerCourseProgressBreakdown(data, courseId);
  const pct = b?.pct ?? courseProgress(data, courseId);
  const demoFull = learnerDemoPathFull(data, courseId);
  const practiceMet = learnerPracticePathMet(data, courseId);
  const learnComplete: "未完成" | "已完成" = demoFull ? "已完成" : "未完成";
  const courseDone = isSopPackSim(courseId) ? demoFull && practiceMet : demoFull;

  coursePersonTasksForLearner(data, person, courseId).forEach((pt) => {
    if (pt.status === "免修") return;
    pt.learnComplete = learnComplete;
    pt.practiceMet = practiceMet;
    pt.progress = pct;
    if (isDispatchCoursePersonTask(pt)) {
      if (courseDone && pt.status !== "未开放") {
        pt.status = "已完成";
        pt.doneAt = pt.doneAt || nowStamp();
      } else {
        recomputeDispatchCoursePersonStatus(data, pt);
        if (pt.status !== "未开放" && pt.status !== "逾期" && pt.status !== "已完成") {
          if (learnComplete === "已完成" && !practiceMet) pt.status = "进行中";
          else if (pct > 0 || learnComplete === "已完成") pt.status = "进行中";
        }
      }
      return;
    }
    if (courseDone) {
      pt.status = "已完成";
      pt.doneAt = pt.doneAt || nowStamp();
    } else if (pt.status === "已完成") {
      pt.status = learnComplete === "已完成" && !practiceMet ? "进行中" : pct > 0 ? "进行中" : "未开始";
    } else if (pct > 0 || learnComplete === "已完成") {
      pt.status = "进行中";
    }
  });

  syncPersonObjectProgress(
    data,
    person,
    "课程",
    courseId,
    { progress: pct, learnComplete, practiceMet, ...(courseDone ? { doneAt: nowStamp() } : {}) },
    { onlyOpen: !courseDone },
  );

  if (courseDone) data.session.courseDone[courseId] = true;
  else if (isSopPackSim(courseId)) data.session.courseDone[courseId] = false;
}