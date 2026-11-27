import { hitAll } from "@/lib/clone";
import { computePersonEval } from "@/lib/competency";
import { isPaperTplTask, itemDisplayName, planMatchesBatch } from "@/lib/domain";
import { instIsRetrain } from "@/lib/training-plan";
import type { PersonTask, PlanInstance, TrainingData } from "@/types/training";

export type StatBoardFilter = {
  "f-post": string;
  "f-dept": string;
  "f-batch": string;
  "f-inst": string;
  "f-retrain": string;
};

export const STAT_INST_STATUS = ["进行中", "已结束"];
export const STAT_RETRAIN_OPTS = ["是", "否"];

function taskDone(t: PersonTask) {
  return t.status === "已完成" || t.status === "免修";
}

function scopedInstances(data: TrainingData, vals: StatBoardFilter) {
  return data.planInstances.filter((inst) => {
    if (!hitAll(vals["f-post"]) && inst.post !== vals["f-post"]) return false;
    if (!hitAll(vals["f-batch"]) && !planMatchesBatch(inst, vals["f-batch"])) return false;
    if (hitAll(vals["f-inst"])) {
      if (inst.status === "草稿" || inst.status === "待发布") return false;
    } else if (inst.status !== vals["f-inst"]) return false;
    if (vals["f-retrain"] === "是" && !instIsRetrain(data, inst)) return false;
    if (vals["f-retrain"] === "否" && instIsRetrain(data, inst)) return false;
    return true;
  });
}

function rosterNames(instances: PlanInstance[]) {
  const names: Record<string, boolean> = {};
  instances.forEach((inst) => {
    (inst.peopleNames || []).forEach((n) => {
      names[n] = true;
    });
  });
  return names;
}

export function statBoard(data: TrainingData, vals: StatBoardFilter) {
  const instancesAll = scopedInstances(data, vals);
  const narrowed = !hitAll(vals["f-batch"]) || !hitAll(vals["f-inst"]) || vals["f-retrain"] !== "全部";
  const roster = narrowed ? rosterNames(instancesAll) : null;
  const people = data.people.filter((p) => {
    if (!hitAll(vals["f-post"]) && p.post !== vals["f-post"]) return false;
    if (!hitAll(vals["f-dept"]) && p.dept !== vals["f-dept"]) return false;
    if (roster && !roster[p.name]) return false;
    return true;
  });
  const nameSet: Record<string, boolean> = {};
  people.forEach((p) => {
    nameSet[p.name] = true;
  });
  const instances = instancesAll.filter((inst) => (inst.peopleNames || []).some((n) => nameSet[n]));
  const instIds = new Set(instances.map((x) => x.id));
  const personTasks = data.personTasks.filter((t) => instIds.has(t.planId) && nameSet[t.person]);
  const courses = personTasks.filter((t) => !isPaperTplTask(t.type));
  const papers = personTasks.filter((t) => isPaperTplTask(t.type));
  const courseDone = courses.filter(taskDone).length;
  const examOk = papers.filter((t) => t.status === "已完成").length;
  const examJudged = papers.filter((t) => t.status === "已完成" || t.status === "不及格").length;
  const overdueN = personTasks.filter((t) => t.status === "逾期").length;
  const instRows = instances.map((inst) => {
    const rows = personTasks.filter((t) => t.planId === inst.id);
    const courseRows = rows.filter((t) => !isPaperTplTask(t.type));
    const paperRows = rows.filter((t) => isPaperTplTask(t.type));
    const paperTask = paperRows[0];
    return {
      inst,
      retrain: instIsRetrain(data, inst),
      courseDone: courseRows.filter(taskDone).length,
      courseN: courseRows.length,
      examOk: paperRows.filter((t) => t.status === "已完成").length,
      examN: paperRows.length,
      examFail: paperRows.filter((t) => t.status === "不及格").length,
      overdue: rows.filter((t) => t.status === "逾期").length,
      statsTo: paperTask ? `/admin/plan/${inst.id}?task=${encodeURIComponent(paperTask.tplTaskId)}&tab=stats` : `/admin/plan/${inst.id}`,
    };
  });
  const gapMap = new Map<string, { name: string; kind: string; n: number; post: string }>();
  people.forEach((p) => {
    computePersonEval(data, p).items.forEach((row) => {
      if (row.pass) return;
      const name = itemDisplayName(data, row.item);
      const hit = gapMap.get(row.item.id) || { name, kind: row.item.kind, n: 0, post: p.post };
      hit.n += 1;
      gapMap.set(row.item.id, hit);
    });
  });
  const gaps = [...gapMap.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, "zh")).slice(0, 6);
  return {
    people,
    instances,
    personTasks,
    courseDone,
    courseN: courses.length,
    examOk,
    examJudged,
    overdueN,
    instRows,
    gaps,
  };
}

export function evalBoardHref(vals: StatBoardFilter, extra?: { st?: string; post?: string }) {
  const s = new URLSearchParams();
  const post = extra?.post && extra.post !== "全部" ? extra.post : vals["f-post"];
  if (post && post !== "全部") s.set("post", post);
  if (!hitAll(vals["f-dept"])) s.set("dept", vals["f-dept"]);
  if (extra?.st) s.set("st", extra.st);
  const q = s.toString();
  return q ? `/admin/comp/people?${q}` : "/admin/comp/people";
}

export function planOverdueHref(vals: StatBoardFilter) {
  const s = new URLSearchParams();
  s.set("overdue", "1");
  if (!hitAll(vals["f-post"])) s.set("post", vals["f-post"]);
  return `/admin/plan?${s.toString()}`;
}
