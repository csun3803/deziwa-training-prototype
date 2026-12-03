import { todayYmd, uniq } from "@/lib/clone";
import { instDef, isPaperTplTask, planTplById, sessionHref, taskObjectTitle } from "@/lib/domain";
import { examSessionForPersonPaper } from "@/lib/training-plan";
import type { PersonTask, PlanInstance, PlanTpl, TrainingData } from "@/types/training";

export const DEFAULT_REMIND_DAYS = [7, 3, 1];

/** 方案模板临期提醒可选「提前天数」（多选，非自由文本） */
export const REMIND_DAY_PICKS = [30, 14, 7, 3, 1] as const;

const OPEN_FOR_REMIND = new Set(["未开始", "进行中", "逾期", "待考", "不及格"]);

export type DueRemind = { kind: "临期" | "逾期"; daysLeft: number };

export function isOpenForRemind(status?: string) {
  return !!status && OPEN_FOR_REMIND.has(status);
}

export function parseRemindDays(raw: string) {
  return uniq(
    raw
      .split(/[,/，、\s]+/)
      .map((x) => Number(x))
      .filter((n) => Number.isFinite(n) && n > 0 && n < 366)
      .map((n) => Math.round(n)),
  ).sort((a, b) => b - a);
}

export function formatRemindDays(days?: number[]) {
  return planRemindDays({ remindDays: days } as PlanTpl).join(", ");
}

export function planRemindDays(tpl?: Pick<PlanTpl, "remindDays"> | null) {
  return (tpl?.remindDays || []).filter((n) => n > 0).sort((a, b) => b - a);
}

export function planRemindOn(tpl?: Pick<PlanTpl, "remindDays"> | null) {
  return planRemindDays(tpl).length > 0;
}

export function planRemindLabel(tpl?: Pick<PlanTpl, "remindDays"> | null) {
  const days = planRemindDays(tpl);
  if (!days.length) return "关";
  return `提前 ${days.join("/")} 天`;
}

export type InstRemindProfile = { remindDays: number[]; overdueRemind: boolean };

export function instRemindProfile(data: TrainingData, inst?: PlanInstance | null): InstRemindProfile {
  const tpl = instDef(data, inst);
  const remindDays =
    inst?.remindDays != null ? inst.remindDays.filter((n) => n > 0) : planRemindDays(tpl);
  const overdueRemind = inst?.overdueRemind ?? tpl?.overdueRemind ?? true;
  return { remindDays, overdueRemind };
}

export function instRemindLabel(data: TrainingData, inst: PlanInstance) {
  const { remindDays } = instRemindProfile(data, inst);
  return planRemindLabel({ remindDays });
}

export function instOverdueRemindLabel(data: TrainingData, inst: PlanInstance) {
  return instRemindProfile(data, inst).overdueRemind ? "开" : "关";
}

export function daysUntilYmd(due?: string, from = todayYmd()) {
  if (!due) return null;
  const a = new Date(from.replace(/-/g, "/") + " 00:00").getTime();
  const b = new Date(due.slice(0, 10).replace(/-/g, "/") + " 00:00").getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / 86400000);
}

export function dueRemind(due?: string, profile?: Pick<PlanTpl, "remindDays" | "overdueRemind"> | InstRemindProfile | null): DueRemind | null {
  if (!due) return null;
  const daysLeft = daysUntilYmd(due);
  if (daysLeft == null) return null;
  if (daysLeft < 0) {
    if (profile?.overdueRemind === false) return null;
    return { kind: "逾期", daysLeft };
  }
  const days = planRemindDays(profile);
  if (!days.length) return null;
  if (daysLeft <= days[0]) return { kind: "临期", daysLeft };
  return null;
}

export function instDueRemind(data: TrainingData, inst: PlanInstance | undefined, due?: string, status?: string) {
  if (!isOpenForRemind(status)) return null;
  return dueRemind(due, instRemindProfile(data, inst));
}

export interface LearnerRemindItem {
  id: string;
  title: string;
  taskKind: "课程" | "考试";
  kind: "临期" | "逾期";
  daysLeft: number;
  due: string;
  href: string;
}

function learnerTaskHref(data: TrainingData, pt: PersonTask) {
  if (isPaperTplTask(pt.type)) {
    const ex = examSessionForPersonPaper(data, pt.planId, pt.objectId, pt.scoreRef);
    return ex ? sessionHref(ex) : "/learn?tab=exam";
  }
  return "/course/" + pt.objectId;
}

function planRowOpen(data: TrainingData, planId: string, name: string, status: string) {
  const tasks = data.personTasks.filter((t) => t.person === name && t.planId === planId);
  if (!tasks.length) return isOpenForRemind(status);
  if (tasks.every((t) => t.status === "已完成" || t.status === "免修")) return false;
  if (tasks.some((t) => t.status === "待批阅" || t.status === "已提交") && !tasks.some((t) => isOpenForRemind(t.status))) {
    return false;
  }
  return tasks.some((t) => isOpenForRemind(t.status));
}

export function learnerPlanReminds(data: TrainingData, name: string): LearnerRemindItem[] {
  const out: LearnerRemindItem[] = [];
  data.personTasks.forEach((pt) => {
    if (pt.person !== name) return;
    if (!isOpenForRemind(pt.status)) return;
    const inst = planTplById(data, pt.planId);
    const r = dueRemind(pt.due, instRemindProfile(data, inst));
    if (!r || !pt.due) return;
    const paper = isPaperTplTask(pt.type);
    out.push({
      id: pt.id,
      title: taskObjectTitle(data, pt.type, pt.objectId),
      taskKind: paper ? "考试" : "课程",
      kind: r.kind,
      daysLeft: r.daysLeft,
      due: pt.due,
      href: learnerTaskHref(data, pt),
    });
  });
  return out.sort((a, b) => a.daysLeft - b.daysLeft || a.title.localeCompare(b.title, "zh"));
}

export function learnerObjectRemind(data: TrainingData, name: string, objectId: string) {
  const row = data.personTasks.find((t) => t.person === name && t.objectId === objectId && isOpenForRemind(t.status));
  if (!row) return null;
  const inst = planTplById(data, row.planId);
  return dueRemind(row.due, instRemindProfile(data, inst));
}

export function instRemindCounts(data: TrainingData, inst: PlanInstance, people: { name: string; due: string; status: string }[]) {
  const profile = instRemindProfile(data, inst);
  let dueSoon = 0;
  let overdue = 0;
  people.forEach((p) => {
    if (!planRowOpen(data, inst.id, p.name, p.status)) return;
    const r = dueRemind(p.due, profile);
    if (r?.kind === "临期") dueSoon += 1;
    if (r?.kind === "逾期") overdue += 1;
  });
  return { dueSoon, overdue };
}
