import { learnerQuizLiveBody, quizIsVisibleToLearners, resolveLearnerQuiz } from "@/lib/course-editor";
import { toRoute } from "@/lib/clone";
import { courseLessonDone, teachQuizzes } from "@/lib/domain";
import type { CourseLesson, CoursePack, TeachCourse, TeachQuiz, TrainingData } from "@/types/training";

export type LearnerProgressUnit = {
  id: string;
  label: string;
  kind: "step" | "quiz";
  done: boolean;
  locked?: boolean;
};

export type LearnerChapterFlatUnit = LearnerProgressUnit & {
  si: number;
  li?: number;
  g?: number;
};

function applySequentialLocks(units: LearnerProgressUnit[]) {
  let prevComplete = true;
  for (const u of units) {
    u.locked = !u.done && !prevComplete;
    if (!u.done) prevComplete = false;
  }
}

function visibleCourseQuizzes(data: TrainingData, teach: TeachCourse) {
  return teachQuizzes(data, teach).filter(quizIsVisibleToLearners);
}

/** 章节目录顺序：课时 → 章末测，含顺序锁定 */
export function learnerChapterFlatUnits(data: TrainingData, courseId: string): LearnerChapterFlatUnit[] | null {
  const teach = data.teachCourses.find((t) => t.id === courseId);
  const pack = teach?.pack;
  if (!teach || !pack?.sections?.length) return null;

  const quizList = visibleCourseQuizzes(data, teach);
  const pxzDoneIds = data.session.pxzPractice?.doneIds || [];
  const pxzFin =
    courseId === "pxz-annual" && (!!data.session.pxzPractice?.finished || !!data.session.sim.done.pxz);

  const flat: LearnerChapterFlatUnit[] = [];
  let g = 0;

  for (let si = 0; si < pack.sections.length; si++) {
    const section = pack.sections[si];
    for (let li = 0; li < section.lessons.length; li++) {
      const lesson = section.lessons[li];
      const stepId = (lesson.stepId || lesson.no || "").toUpperCase();
      let done = false;
      if (courseId === "pxz-annual") {
        done =
          pxzFin ||
          (stepId ? pxzDoneIds.includes(stepId) : false) ||
          courseLessonDone(data, courseId, g);
      } else {
        done = courseLessonDone(data, courseId, g);
      }
      flat.push({
        id: stepId || `L${g}`,
        label: lesson.title || stepId || lesson.no || `第 ${g + 1} 节`,
        kind: "step",
        done,
        si,
        li,
        g,
      });
      g += 1;
    }

    const bound = sectionBoundQuiz(teach, section, quizList);
    if (bound && bound.kind !== "sim") {
      const passed = phaseQuizPassed(data, bound.id);
      flat.push({
        id: bound.id,
        label: bound.title || "阶段随堂测",
        kind: "quiz",
        done: pxzFin || passed,
        si,
      });
    }
  }

  applySequentialLocks(flat);
  return flat;
}

/** 已通过随堂测：理论课进课程解析页，三维年度进场景回看 */
export function learnerQuizOpenHref(courseId: string, quizId: string, done: boolean) {
  if (done && courseId === "pxz-annual") {
    return toRoute(`/sim/pxz-annual?reviewQid=${encodeURIComponent(quizId)}`);
  }
  if (done) {
    return toRoute(`/course/${courseId}?tab=quiz&qid=${encodeURIComponent(quizId)}`);
  }
  return toRoute(`/course/${courseId}?tab=quiz&qid=${encodeURIComponent(quizId)}`);
}

export function learnerLessonOpenHref(courseId: string, lesson: CourseLesson, done: boolean) {
  if (courseId === "pxz-annual" && lesson.stepId) {
    const step = lesson.stepId.toUpperCase();
    const practiceJump = `/sim/pxz-annual?mode=practice&step=${encodeURIComponent(step)}`;
    if (done) return toRoute(practiceJump);
    return toRoute(lesson.href || "/sim/pxz-annual");
  }
  return toRoute(lesson.href);
}

export type LearnerCourseProgressBreakdown = {
  done: number;
  total: number;
  pct: number;
  sections: {
    key: string;
    title: string;
    done: number;
    total: number;
    units: LearnerProgressUnit[];
  }[];
};

export const PXZ_PHASES: { id: string; title: string; stepIds: string[] }[] = [
  { id: "P01", title: "技术准备", stepIds: ["S01"] },
  { id: "P02", title: "隔离验能", stepIds: ["S02", "S03", "S04", "S05", "S06"] },
  { id: "P03", title: "许可清料", stepIds: ["S07", "S08", "S09", "S10"] },
];

export function coursePhases(course?: TeachCourse): { id: string; title: string; stepIds: string[] }[] {
  const pack = course?.pack;
  if (pack?.sections?.some((s) => s.phaseId && s.lessons.length)) {
    return pack.sections
      .filter((s) => s.phaseId)
      .map((s) => ({
        id: s.phaseId!,
        title: s.title,
        stepIds: s.lessons
          .map((l) => (l.stepId || l.no || "").toUpperCase())
          .filter((id) => /^S\d+$/.test(id)),
      }));
  }
  return PXZ_PHASES;
}

export function phaseOfStep(stepId: string, course?: TeachCourse) {
  return coursePhases(course).find((p) => p.stepIds.includes(stepId)) || null;
}

export function lastStepOfPhase(phaseId: string, course?: TeachCourse) {
  const p = coursePhases(course).find((x) => x.id === phaseId);
  return p ? p.stepIds[p.stepIds.length - 1] : null;
}

export function phaseQuizOf(course: TeachCourse, phaseId: string): TeachQuiz | null {
  const hit =
    (course.quizzes || []).find((q) => q.kind !== "sim" && quizIsVisibleToLearners(q) && q.phaseId === phaseId) || null;
  return hit ? learnerQuizLiveBody(hit) : null;
}

/** 章节目录：阶段/章节绑定的已发布随堂测 */
export function sectionBoundQuiz(
  teach: TeachCourse | undefined,
  section: { phaseId?: string; quizId?: string },
  quizzes: TeachQuiz[],
) {
  if (section.quizId) {
    const hit = quizzes.find((q) => q.id === section.quizId);
    if (hit) return hit;
  }
  if (section.phaseId && teach) return phaseQuizOf(teach, section.phaseId);
  return null;
}

function sectionLessonOffset(pack: CoursePack, si: number) {
  let g = 0;
  for (let i = 0; i < si; i++) g += pack.sections[i].lessons.length;
  return g;
}

export function sectionLessonsAllDone(data: TrainingData, courseId: string, pack: CoursePack, si: number) {
  const g = sectionLessonOffset(pack, si);
  const sec = pack.sections[si];
  if (!sec) return false;
  return sec.lessons.every((_, li) => courseLessonDone(data, courseId, g + li));
}

/** 学员端：阶段后随堂测是否尚未开放 */
export function learnerSectionQuizLocked(
  data: TrainingData,
  courseId: string,
  teach: TeachCourse | undefined,
  pack: CoursePack,
  si: number,
  quiz: TeachQuiz,
) {
  const section = pack.sections[si];
  if (!section) return true;
  if (quiz.kind === "sim") return false;
  if (courseId === "pxz-annual" && section.phaseId) {
    const pxzDoneIds = data.session.pxzPractice?.doneIds || [];
    const pxzFinished = !!data.session.pxzPractice?.finished || !!data.session.sim.done.pxz;
    return !pxzFinished && !phaseStepsDone(pxzDoneIds, section.phaseId, teach);
  }
  return !sectionLessonsAllDone(data, courseId, pack, si);
}

export function phaseQuizPassed(data: TrainingData, quizId: string) {
  return !!(data.session.quizById && data.session.quizById[quizId]);
}

/** 练习：未过关的阶段卷拦住进入该阶段之后的步骤。考核 / 演示不拦。 */
export function practiceStepBlocked(
  data: TrainingData | null,
  course: TeachCourse | undefined,
  targetStepId: string,
  mode: "demo" | "practice" | "exam",
) {
  if (mode !== "practice" || !data || !course) return false;
  const phases = coursePhases(course);
  const target = phaseOfStep(targetStepId, course);
  if (!target) return false;
  const idx = phases.findIndex((p) => p.id === target.id);
  for (let i = 0; i < idx; i++) {
    const prev = phases[i];
    const quiz = phaseQuizOf(course, prev.id);
    if (quiz && !phaseQuizPassed(data, quiz.id)) return true;
  }
  return false;
}

export function pendingPhaseQuizAfterStep(
  data: TrainingData | null,
  course: TeachCourse | undefined,
  stepId: string,
  mode: "demo" | "practice" | "exam",
): TeachQuiz | null {
  if (mode !== "practice" || !data || !course) return null;
  const phase = phaseOfStep(stepId, course);
  if (!phase || lastStepOfPhase(phase.id, course) !== stepId) return null;
  const quiz = phaseQuizOf(course, phase.id);
  if (!quiz || phaseQuizPassed(data, quiz.id)) return null;
  return resolveLearnerQuiz(data, quiz);
}

export function phaseStepsDone(doneIds: string[], phaseId: string, course?: TeachCourse) {
  const p = coursePhases(course).find((x) => x.id === phaseId);
  if (!p) return false;
  return p.stepIds.every((id) => doneIds.includes(id));
}

/** 学员进度：章节步骤 + 章末随堂测，按 pack 顺序计入同一套任务点 */
export function learnerCourseProgressBreakdown(data: TrainingData, courseId: string): LearnerCourseProgressBreakdown | null {
  const teach = data.teachCourses.find((t) => t.id === courseId);
  const pack = teach?.pack;
  const flat = learnerChapterFlatUnits(data, courseId);
  if (!teach || !pack?.sections?.length || !flat) return null;

  const pxzFin =
    courseId === "pxz-annual" && (!!data.session.pxzPractice?.finished || !!data.session.sim.done.pxz);

  const sections: LearnerCourseProgressBreakdown["sections"] = [];
  for (let si = 0; si < pack.sections.length; si++) {
    const section = pack.sections[si];
    const units = flat.filter((u) => u.si === si).map(({ si: _si, li, g, ...rest }) => rest);
    if (!units.length) continue;
    sections.push({
      key: section.phaseId || `sec-${si}`,
      title: section.title,
      done: units.filter((u) => u.done).length,
      total: units.length,
      units,
    });
  }

  const done = flat.filter((u) => u.done).length;
  const total = flat.length;
  let pct = total ? Math.round((done / total) * 100) : 0;
  if (pxzFin) pct = 100;

  return { done, total, pct, sections };
}

export function clearPxzPhaseQuizMarks(data: TrainingData) {
  const next = { ...data.session.quizById };
  Object.keys(next).forEach((k) => {
    if (k.startsWith("pxz-annual-p")) delete next[k];
  });
  data.session.quizById = next;
}
