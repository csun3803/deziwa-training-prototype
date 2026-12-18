import type { PxzDemoSess, PxzPracticeSess, SessionState } from "@/types/training";

/** 原型学员端挂课：年度 + 定锥 + 横梁 + 主轴 */
export const LEARNER_PROTOTYPE_COURSE_IDS = ["pxz-annual", "pxz-concave", "pxz-beam", "pxz-shaft"] as const;

export function isLearnerPrototypeCourse(courseId: string) {
  return (LEARNER_PROTOTYPE_COURSE_IDS as readonly string[]).includes(courseId);
}

/** 三维实训卷：无 sim 课（理论）放行；有 sim 课则须在学员白名单内 */
export function isLearnerPrototypeSimTarget(simCourseId?: string | null) {
  if (!simCourseId) return true;
  return isLearnerPrototypeCourse(simCourseId);
}

export function isSopPackSim(courseId: string) {
  return isLearnerPrototypeCourse(courseId);
}

function bundleOf(session: SessionState, courseId: string) {
  return session.simSop?.[courseId];
}

export function sopPractice(session: SessionState, courseId: string): PxzPracticeSess | undefined {
  if (courseId === "pxz-annual") return session.pxzPractice ?? bundleOf(session, courseId)?.practice;
  return bundleOf(session, courseId)?.practice;
}

export function sopDemo(session: SessionState, courseId: string): PxzDemoSess | undefined {
  if (courseId === "pxz-annual") return session.pxzDemo ?? bundleOf(session, courseId)?.demo;
  return bundleOf(session, courseId)?.demo;
}

function ensureBundle(session: SessionState, courseId: string) {
  if (!session.simSop) session.simSop = {};
  const cur = session.simSop[courseId] || {};
  session.simSop[courseId] = cur;
  return cur;
}

export function setSopPractice(session: SessionState, courseId: string, snap: PxzPracticeSess | undefined) {
  if (courseId === "pxz-annual") session.pxzPractice = snap;
  if (snap) {
    ensureBundle(session, courseId).practice = snap;
    return;
  }
  const b = bundleOf(session, courseId);
  if (b) delete b.practice;
}

export function setSopDemo(session: SessionState, courseId: string, snap: PxzDemoSess | undefined) {
  if (courseId === "pxz-annual") session.pxzDemo = snap;
  if (snap) {
    ensureBundle(session, courseId).demo = snap;
    return;
  }
  const b = bundleOf(session, courseId);
  if (b) delete b.demo;
}

export function sopSimFinished(session: SessionState, courseId: string) {
  if (courseId === "pxz-annual" && session.sim.done.pxz) return true;
  if (session.courseDone[courseId]) return true;
  return !!sopPractice(session, courseId)?.finished || !!sopDemo(session, courseId)?.finished;
}

export function markSopSimComplete(session: SessionState, courseId: string) {
  session.courseDone[courseId] = true;
  if (courseId === "pxz-annual") session.sim.done.pxz = true;
}

export function clearSopSimProgress(session: SessionState, courseId: string) {
  setSopPractice(session, courseId, undefined);
  setSopDemo(session, courseId, undefined);
  session.courseDone[courseId] = false;
  if (courseId === "pxz-annual") session.sim.done = { ...session.sim.done, pxz: false };
}

export function clearSopPhaseQuizMarks(session: SessionState, courseId: string) {
  const next = { ...session.quizById };
  const prefix = `${courseId}-p`;
  Object.keys(next).forEach((k) => {
    if (k.startsWith(prefix)) delete next[k];
  });
  session.quizById = next;
}
