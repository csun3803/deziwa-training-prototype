import { isSopPaperKind, isTheoryPaperKind } from "@/lib/paper-kind";
import type { Paper, TeachCourse, TrainingData } from "@/types/training";

export function isTheoryTeachCourse(c: Pick<TeachCourse, "type">) {
  return c.type === "理论";
}

export function isSimTeachCourse(c: Pick<TeachCourse, "type">) {
  return c.type === "三维实训";
}

export function theoryTeachCourses(data: TrainingData) {
  return data.teachCourses.filter(isTheoryTeachCourse);
}

export function simTeachCourses(data: TrainingData) {
  return data.teachCourses.filter(isSimTeachCourse);
}

export function paperShowsTheoryCourse(kind: string) {
  return isTheoryPaperKind(kind);
}

export function paperShowsSimCourse(kind: string) {
  return isSopPaperKind(kind);
}

export function paperRequiresSimCourse(kind: string) {
  return isSopPaperKind(kind);
}

export function applyPaperTheoryCourse(p: Paper, course?: TeachCourse | null) {
  p.theoryCourseId = course?.id || "";
  p.theoryCourse = course?.title || "";
  if (!paperShowsTheoryCourse(p.kind)) {
    p.theoryCourseId = "";
    p.theoryCourse = "";
  }
  syncPaperCourseFields(p);
}

export function applyPaperSimCourse(p: Paper, course?: TeachCourse | null) {
  p.simCourseId = course?.id || "";
  p.simCourse = course?.title || "";
  if (!paperShowsSimCourse(p.kind)) {
    p.simCourseId = "";
    p.simCourse = "";
  }
  syncPaperCourseFields(p);
}

export function clearHiddenPaperCourses(p: Paper) {
  if (!paperShowsTheoryCourse(p.kind)) {
    p.theoryCourseId = "";
    p.theoryCourse = "";
  }
  if (!paperShowsSimCourse(p.kind)) {
    p.simCourseId = "";
    p.simCourse = "";
  }
  syncPaperCourseFields(p);
}

export function syncPaperCourseFields(p: Paper) {
  const titles = [p.theoryCourse, p.simCourse].filter((x) => Boolean(x && x.trim()));
  p.course = titles.join(" / ");
  p.courseId = p.simCourseId || p.theoryCourseId || "";
}

export function paperLinkedCourseIds(p: Paper) {
  const ids: string[] = [];
  if (p.theoryCourseId) ids.push(p.theoryCourseId);
  if (p.simCourseId && p.simCourseId !== p.theoryCourseId) ids.push(p.simCourseId);
  return ids;
}

export function paperCourseLabel(p: Paper) {
  return [p.theoryCourse, p.simCourse].filter(Boolean).join(" / ") || p.course || "—";
}

export function paperSimCourseId(p?: Pick<Paper, "simCourseId" | "courseId" | "kind"> | null) {
  if (!p) return "";
  if (p.simCourseId) return p.simCourseId;
  return isSopPaperKind(p.kind) ? p.courseId || "" : "";
}

export function paperTheoryCourseId(p?: Pick<Paper, "theoryCourseId" | "courseId" | "kind"> | null) {
  if (!p) return "";
  if (p.theoryCourseId) return p.theoryCourseId;
  return isTheoryPaperKind(p.kind) ? p.courseId || "" : "";
}

export function migratePaperCourseFields(data: TrainingData) {
  data.papers.forEach((p) => {
    if (!p.theoryCourseId && !p.simCourseId && p.courseId) {
      const course = data.teachCourses.find((c) => c.id === p.courseId);
      if (course) {
        if (isSimTeachCourse(course)) {
          p.simCourseId = course.id;
          p.simCourse = course.title;
        } else {
          p.theoryCourseId = course.id;
          p.theoryCourse = course.title;
        }
      }
    }
    clearHiddenPaperCourses(p);
  });
}
