import { hitAll } from "@/lib/clone";
import { computePersonEval } from "@/lib/competency";
import { isPaperTplTask, itemDisplayName, planMatchesBatch, taskObjectTitle } from "@/lib/domain";
import { instIsRetrain } from "@/lib/training-plan";
import type { PersonTask, PlanInstance, TrainingData } from "@/types/training";

export type StatBoardFilter = {
  "f-post": string;
  "f-dept": string;
  "f-batch": string;
  "f-inst": string;
  "f-retrain": string;
};

export type StatRankRow = {
  id: string;
  name: string;
  kind?: string;
  done: number;
  n: number;
  pct: number;
  href: string;
};

export const STAT_INST_STATUS = ["进行中", "已结束"];
export const STAT_RETRAIN_OPTS = ["是", "否"];

const RANK_LIMIT = 8;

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

function groupByObject(tasks: PersonTask[]) {
  const map = new Map<string, PersonTask[]>();
  tasks.forEach((t) => {
    if (!t.objectId) return;
    const rows = map.get(t.objectId);
    if (rows) rows.push(t);
    else map.set(t.objectId, [t]);
  });
  return map;
}

function groupByPerson(tasks: PersonTask[]) {
  const map = new Map<string, PersonTask[]>();
  tasks.forEach((t) => {
    const rows = map.get(t.person);
    if (rows) rows.push(t);
    else map.set(t.person, [t]);
  });
  return map;
}

function sortShortboard(rows: StatRankRow[]) {
  return rows.sort((a, b) => a.pct - b.pct || b.n - a.n || a.name.localeCompare(b.name, "zh"));
}

function courseRanks(data: TrainingData, tasks: PersonTask[]): StatRankRow[] {
  const rows: StatRankRow[] = [];
  groupByObject(tasks).forEach((list, id) => {
    const people = [...groupByPerson(list).values()];
    const done = people.filter((rows) => rows.every(taskDone)).length;
    const n = people.length;
    if (!n) return;
    rows.push({
      id,
      name: taskObjectTitle(data, "课程", id),
      done,
      n,
      pct: Math.round((done / n) * 100),
      href: `/teach/courses/${id}?tab=chapters`,
    });
  });
  return sortShortboard(rows);
}

function paperStatsHref(id: string, list: PersonTask[]) {
  const hit = list.find((t) => t.planId && t.tplTaskId);
  if (hit) return `/admin/plan/${hit.planId}?task=${encodeURIComponent(hit.tplTaskId)}&tab=stats`;
  return `/teach/papers/${id}`;
}

const SCORE_BANDS = [
  { lab: "0–59", lo: 0, hi: 60 },
  { lab: "60–69", lo: 60, hi: 70 },
  { lab: "70–79", lo: 70, hi: 80 },
  { lab: "80–89", lo: 80, hi: 90 },
  { lab: "90–100", lo: 90, hi: 101 },
];

function personHasCourseDone(courses: PersonTask[], name: string) {
  const rows = courses.filter((t) => t.person === name);
  if (!rows.length) return false;
  return [...groupByObject(rows).values()].some((list) => list.every(taskDone));
}

function collectScores(data: TrainingData, nameSet: Record<string, boolean>, instIds: Set<string>, narrowed: boolean) {
  const out: { name: string; score: number }[] = [];
  const seen = new Set<string>();
  const refs = new Set(
    data.personTasks.filter((t) => instIds.has(t.planId) && nameSet[t.person] && t.scoreRef).map((t) => t.scoreRef),
  );
  data.sessions.forEach((ex) => {
    const linked = instIds.has(ex.tplId) || refs.has(ex.id);
    const inScope = ex.rows.some((r) => nameSet[r.name]);
    if (narrowed ? !linked : !linked && !inScope) return;
    ex.rows.forEach((r) => {
      if (!nameSet[r.name] || r.score == null) return;
      const key = ex.id + ":" + r.name;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ name: r.name, score: r.score });
    });
  });
  return out;
}

function monthTrend(months: string[]) {
  const now = new Date();
  const keys: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  const count: Record<string, number> = {};
  months.forEach((m) => {
    if (!m) return;
    count[m] = (count[m] || 0) + 1;
  });
  return keys.map((lab) => ({ lab, n: count[lab] || 0 }));
}

function paperRanks(data: TrainingData, tasks: PersonTask[]): StatRankRow[] {
  const rows: StatRankRow[] = [];
  groupByObject(tasks).forEach((list, id) => {
    const people = [...groupByPerson(list).values()];
    const judged = people.filter((rows) => rows.some((t) => t.status === "已完成" || t.status === "不及格"));
    const done = judged.filter((rows) => rows.some((t) => t.status === "已完成") && !rows.some((t) => t.status === "不及格")).length;
    const n = judged.length;
    if (!n) return;
    rows.push({
      id,
      name: taskObjectTitle(data, "试卷", id),
      done,
      n,
      pct: judged.length ? Math.round((done / judged.length) * 100) : 0,
      href: paperStatsHref(id, list),
    });
  });
  return sortShortboard(rows);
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
  const courseRankAll = courseRanks(data, courses);
  const paperRankAll = paperRanks(data, papers);
  const courseN = courseRankAll.reduce((s, r) => s + r.n, 0);
  const courseDone = courseRankAll.reduce((s, r) => s + r.done, 0);
  const examJudged = paperRankAll.reduce((s, r) => s + r.n, 0);
  const examOk = paperRankAll.reduce((s, r) => s + r.done, 0);
  const courseRank = courseRankAll.slice(0, RANK_LIMIT);
  const paperRank = paperRankAll.slice(0, RANK_LIMIT);

  const gapMap = new Map<string, StatRankRow>();
  people.forEach((p) => {
    computePersonEval(data, p).items.forEach((row) => {
      if (row.pass) return;
      const name = itemDisplayName(data, row.item);
      const hit = gapMap.get(row.item.id) || {
        id: row.item.id,
        name,
        kind: row.item.kind,
        done: 0,
        n: 0,
        pct: 0,
        href: evalBoardHref(vals, { post: p.post, st: "不合格" }),
      };
      hit.n += 1;
      gapMap.set(row.item.id, hit);
    });
  });
  const gapHits = [...gapMap.values()].reduce((s, g) => s + g.n, 0);
  const maxGap = Math.max(1, ...[...gapMap.values()].map((g) => g.n));
  const gaps = [...gapMap.values()]
    .map((g) => ({ ...g, pct: Math.round((g.n / maxGap) * 100) }))
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, "zh"))
    .slice(0, RANK_LIMIT);

  const scores = collectScores(data, nameSet, instIds, narrowed);
  const scoreN = scores.length;
  const scoreSum = scores.reduce((s, x) => s + x.score, 0);
  const scoreAvg = scoreN ? Math.round(scoreSum / scoreN) : null;
  const scoreGood = scores.filter((x) => x.score >= 90).length;
  const scoreBands = SCORE_BANDS.map((b) => ({
    lab: b.lab,
    n: scores.filter((x) => x.score >= b.lo && x.score < b.hi).length,
  }));

  const startedN = people.filter((p) => personTasks.some((t) => t.person === p.name && t.status !== "未开始")).length;
  const coursePeopleDone = people.filter((p) => personHasCourseDone(courses, p.name)).length;
  const examPeople = people.filter((p) => papers.some((t) => t.person === p.name && (t.status === "已完成" || t.status === "不及格")));
  const examPeopleOk = examPeople.filter((p) => {
    const rows = papers.filter((t) => t.person === p.name);
    return rows.some((t) => t.status === "已完成") && !rows.some((t) => t.status === "不及格");
  }).length;
  const funnel = [
    { name: "范围内", n: people.length },
    { name: "已开始", n: startedN },
    { name: "完成过课", n: coursePeopleDone },
    { name: "已出分", n: examPeople.length },
    { name: "考试达标", n: examPeopleOk },
  ];

  const postNames = [...new Set(people.map((p) => p.post).filter(Boolean))].sort((a, b) => a.localeCompare(b, "zh"));
  const postCompare = postNames.map((post) => {
    const names = new Set(people.filter((p) => p.post === post).map((p) => p.name));
    const cTasks = courses.filter((t) => names.has(t.person));
    const pTasks = papers.filter((t) => names.has(t.person));
    const cAll = courseRanks(data, cTasks);
    const pAll = paperRanks(data, pTasks);
    const cn = cAll.reduce((s, r) => s + r.n, 0);
    const cd = cAll.reduce((s, r) => s + r.done, 0);
    const pn = pAll.reduce((s, r) => s + r.n, 0);
    const pd = pAll.reduce((s, r) => s + r.done, 0);
    return {
      name: post,
      course: cn ? Math.round((cd / cn) * 100) : 0,
      exam: pn ? Math.round((pd / pn) * 100) : 0,
      hasCourse: cn > 0,
      hasExam: pn > 0,
    };
  }).filter((r) => r.hasCourse || r.hasExam);

  const finished = personTasks.filter((t) => t.doneAt && (t.status === "已完成" || t.status === "免修"));
  const onTimeN = finished.filter((t) => t.due && t.doneAt.slice(0, 10) <= t.due).length;
  const trend = monthTrend(finished.map((t) => t.doneAt.slice(0, 7)));

  return {
    people,
    courseDone,
    courseN,
    examOk,
    examJudged,
    gapHits,
    courseRank,
    paperRank,
    gaps,
    scoreAvg,
    scoreN,
    scoreGood,
    scoreBands,
    funnel,
    postCompare,
    onTimeN,
    onTimeD: finished.length,
    trend,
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
