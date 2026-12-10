import {
  examEnterBlock,
  examTaskDone,
  instDef,
  isPaperTplTask,
  normalizeTplTaskType,
  planTplById,
  sessionHref,
  sessionStatus,
  taskObjectTitle,
  tplTaskList,
} from "@/lib/domain";
import { dispatchJobById } from "@/lib/dispatch-jobs";
import { examSessionForPersonPaper } from "@/lib/training-plan";
import type { PersonTask, TrainingData } from "@/types/training";
import { dueRemind, instRemindProfile, type DueRemind } from "@/lib/plan-remind";

export interface LearnerTodoItem {
  id: string;
  title: string;
  taskKind: "课程" | "考试";
  status: string;
  planTitle: string;
  due: string;
  href: string;
  /** 本期无置灰；保留字段供待办演示 */
  dimmed: boolean;
  blockText?: string;
  remind?: DueRemind | null;
}

function planInstTitle(data: TrainingData, planId: string) {
  const dj = dispatchJobById(data, planId);
  if (dj) return dj.title;
  return planTplById(data, planId)?.title || planId;
}

function personTplTaskDone(data: TrainingData, person: string, planId: string, tplTaskId: string) {
  const pt = data.personTasks.find((t) => t.person === person && t.planId === planId && t.tplTaskId === tplTaskId);
  return pt?.status === "已完成" || pt?.status === "免修";
}

export function learnerPersonTaskAccess(data: TrainingData, person: string, pt: PersonTask) {
  const inst = planTplById(data, pt.planId);
  const def = instDef(data, inst);
  const tasks = def ? tplTaskList(data, def) : [];
  const tt = tasks.find((t) => t.id === pt.tplTaskId);

  if (tt?.preId) {
    const pre = tasks.find((t) => t.id === tt.preId);
    if (pre && !personTplTaskDone(data, person, pt.planId, pre.id)) {
      const preTitle = taskObjectTitle(data, pre.type, pre.objectId);
      return {
        dimmed: false,
        blockText: `须先完成：${preTitle}`,
        href: isPaperTplTask(pt.type) ? "/learn?tab=exam" : "/course/" + pt.objectId,
      };
    }
  }

  if (isPaperTplTask(pt.type)) {
    const ex = examSessionForPersonPaper(data, pt.planId, pt.objectId, pt.scoreRef);
    if (!ex) return { dimmed: false, href: "/learn?tab=exam" };
    if (sessionStatus(ex) === "待开考") {
      return { dimmed: false, blockText: "尚未开考", href: sessionHref(ex) };
    }
    if (sessionStatus(ex) === "已结束" && !examTaskDone(data, ex.id)) {
      return { dimmed: true, blockText: "已逾期，不可再考", href: "/learn?tab=exam" };
    }
    const block = examEnterBlock(data, ex, person);
    if (block?.type === "prereq") {
      return { dimmed: false, blockText: block.text, href: sessionHref(ex) };
    }
    return { dimmed: false, href: sessionHref(ex) };
  }

  return { dimmed: false, href: "/course/" + pt.objectId };
}

export function learnerPlanOpenTodos(data: TrainingData, name: string): LearnerTodoItem[] {
  const out: LearnerTodoItem[] = [];
  data.personTasks.forEach((pt) => {
    if (pt.person !== name) return;
    if (pt.status === "已完成" || pt.status === "免修") return;
    const inst = planTplById(data, pt.planId);
    const access = learnerPersonTaskAccess(data, name, pt);
    const paper = isPaperTplTask(pt.type);
    out.push({
      id: pt.id,
      title: taskObjectTitle(data, pt.type, pt.objectId),
      taskKind: paper ? "考试" : "课程",
      status: pt.status,
      planTitle: planInstTitle(data, pt.planId),
      due: pt.due,
      href: access.href || "",
      dimmed: access.dimmed,
      blockText: access.blockText,
      remind: pt.due ? dueRemind(pt.due, instRemindProfile(data, inst)) : null,
    });
  });
  return out.sort((a, b) => {
    const ao = a.remind?.kind === "逾期" ? 0 : a.remind ? 1 : 2;
    const bo = b.remind?.kind === "逾期" ? 0 : b.remind ? 1 : 2;
    if (ao !== bo) return ao - bo;
    const ad = a.due || "9999";
    const bd = b.due || "9999";
    if (ad !== bd) return ad.localeCompare(bd);
    return a.title.localeCompare(b.title, "zh");
  });
}

/** 课程中心卡片排序：逾期(0) → 进行(1) → 完成(2)；同档按任务派发 publishedAt/createdAt 倒序 */
export function learnerCourseCardSortRank(data: TrainingData, name: string, courseId: string) {
  const tasks = data.personTasks.filter(
    (t) => t.person === name && t.objectId === courseId && normalizeTplTaskType(t.type) === "课程",
  );
  const open = tasks.filter((t) => t.status !== "已完成" && t.status !== "免修");
  let bucket = 1;
  if (tasks.length && !open.length) bucket = 2;
  else {
    for (const pt of open) {
      const inst = planTplById(data, pt.planId);
      const r = dueRemind(pt.due, instRemindProfile(data, inst));
      if (r?.kind === "逾期" || pt.status === "逾期") {
        bucket = 0;
        break;
      }
    }
  }
  let dispatchAt = "";
  for (const pt of tasks) {
    const dj = dispatchJobById(data, pt.planId);
    const at = dj?.publishedAt || dj?.createdAt || "";
    if (at > dispatchAt) dispatchAt = at;
  }
  return { bucket, dispatchAt };
}

export function sortLearnerCourseList<T extends { id: string; title: string }>(
  data: TrainingData,
  name: string,
  courses: T[],
): T[] {
  return courses.slice().sort((a, b) => {
    const sa = learnerCourseCardSortRank(data, name, a.id);
    const sb = learnerCourseCardSortRank(data, name, b.id);
    if (sa.bucket !== sb.bucket) return sa.bucket - sb.bucket;
    if (sa.dispatchAt !== sb.dispatchAt) return sb.dispatchAt.localeCompare(sa.dispatchAt);
    return a.title.localeCompare(b.title, "zh");
  });
}

export function learnerCourseCardMeta(data: TrainingData, name: string, courseId: string) {
  const tasks = data.personTasks.filter(
    (t) => t.person === name && t.objectId === courseId && normalizeTplTaskType(t.type) === "课程",
  );
  const openTasks = tasks.filter((t) => t.status !== "已完成" && t.status !== "免修");
  const planTitles = [...new Set(tasks.map((t) => planInstTitle(data, t.planId)).filter(Boolean))];
  let planHint = planTitles.slice(0, 2).join(" · ");
  if (planTitles.length > 2) planHint += "…";

  let blockText = "";
  for (const pt of openTasks) {
    const access = learnerPersonTaskAccess(data, name, pt);
    if (access.blockText && !blockText) blockText = access.blockText;
  }
  const status = openTasks[0]?.status || tasks.find((t) => t.status === "进行中")?.status || "";
  return { blockText, planHint, status, href: `/course/${courseId}` };
}