import {
  courseProgress,
  examCourseHref,
  examPassLine,
  learnerCourses,
  teachCourseTitle,
} from "@/lib/domain";
import type { TrainingData } from "@/types/training";

export function parseCourseHoursMinutes(hours: string) {
  const m = hours.match(/([\d.]+)/);
  if (!m) return 0;
  return Math.round(parseFloat(m[1]) * 60);
}

export function formatLearnDuration(totalMin: number) {
  if (totalMin <= 0) return "—";
  if (totalMin < 60) return `${totalMin} 分钟`;
  const h = Math.floor(totalMin / 60);
  const r = totalMin % 60;
  return r ? `${h} 小时 ${r} 分钟` : `${h} 小时`;
}

export function courseLearnStatus(pct: number) {
  if (pct >= 100) return "已完成";
  if (pct > 0) return "进行中";
  return "未开始";
}

export function courseLearnedMinutes(data: TrainingData, courseId: string, pct: number, hours?: string) {
  const recorded = data.session.learnMinutes?.[courseId];
  if (typeof recorded === "number" && recorded > 0) return recorded;
  const planned = parseCourseHoursMinutes(hours || "");
  if (planned <= 0) return 0;
  return Math.max(pct > 0 ? 1 : 0, Math.round((planned * pct) / 100));
}

export function courseLastLearnAt(data: TrainingData, name: string, courseId: string) {
  const tasks = data.personTasks.filter((t) => t.person === name && t.type === "课程" && t.objectId === courseId);
  const stamps = tasks
    .map((t) => (t.lastLearnAt || "").trim() || (t.status === "已完成" || t.status === "免修" ? t.doneAt : ""))
    .filter(Boolean);
  if (!stamps.length) return "";
  return stamps.sort().pop() || "";
}

export function learnerExamPassStats(data: TrainingData, name: string) {
  let pass = 0;
  let done = 0;
  data.sessions.forEach((ex) => {
    if (ex.cancelled) return;
    const row = (ex.rows || []).find((r) => r.name === name);
    if (!row || row.score == null) return;
    done += 1;
    if (row.score >= examPassLine(ex)) pass += 1;
  });
  return { pass, done };
}

export interface LearnerLearnRow {
  id: string;
  title: string;
  kind: string;
  pct: number;
  status: string;
  minutes: number;
  lastLearn: string;
  href: string;
}

export function learnerLearnRows(data: TrainingData, name: string): LearnerLearnRow[] {
  const teach = (id: string) => data.teachCourses.find((c) => c.id === id);
  return learnerCourses(data).map((c) => {
    const pct = courseProgress(data, c.id);
    const tc = teach(c.id);
    return {
      id: c.id,
      title: teachCourseTitle(data, c.id),
      kind: c.kind,
      pct,
      status: courseLearnStatus(pct),
      minutes: courseLearnedMinutes(data, c.id, pct, tc?.hours || c.hours),
      lastLearn: courseLastLearnAt(data, name, c.id),
      href: examCourseHref(data, c.id),
    };
  });
}

export function learnerLearnSummary(data: TrainingData, name: string) {
  const rows = learnerLearnRows(data, name);
  const courseDone = rows.filter((r) => r.pct >= 100).length;
  const totalMin = rows.reduce((n, r) => n + r.minutes, 0);
  const exam = learnerExamPassStats(data, name);
  const lastLearn = rows
    .map((r) => r.lastLearn)
    .filter(Boolean)
    .sort()
    .pop();
  const courseInProgress = rows.filter((r) => r.pct > 0 && r.pct < 100).length;
  return {
    totalMin,
    courseDone,
    courseN: rows.length,
    courseInProgress,
    examPass: exam.pass,
    examDone: exam.done,
    lastLearn: lastLearn || "",
  };
}