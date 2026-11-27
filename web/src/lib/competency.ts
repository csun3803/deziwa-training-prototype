import { todayYmd } from "@/lib/clone";
import {
  examPassLine,
  isMakeupRetrain,
  itemDisplayName,
  itemObjectId,
  normalizeTplTaskType,
  personCourseDone,
} from "@/lib/domain";
import type { CompItem, CompModel, EvalOverride, EvalResult, Person, PlanTpl, TrainingData } from "@/types/training";

export type ItemEvalStatus = "达标" | "未取证" | "未达线" | "已过期" | "复训中";

export interface ItemEval {
  item: CompItem;
  pass: boolean;
  status: ItemEvalStatus;
  score: number | null;
  passLine: number | null;
  doneAt: string;
  validUntil: string;
  source: string;
  liveStatus: ItemEvalStatus;
  liveValidUntil: string;
  overridden?: boolean;
  note?: string;
}

export interface PersonEvalView {
  model?: CompModel;
  result: EvalResult;
  items: ItemEval[];
  lastAt: string;
}

export const POST_STATUS_OPTS = ["合格", "不合格", "复训中", "已过期", "未评价"] as const;
export const ITEM_STATUS_OPTS: ItemEvalStatus[] = ["达标", "未取证", "未达线", "已过期", "复训中"];

export function publishedModelForPost(data: TrainingData, post?: string) {
  if (!post) return undefined;
  return data.models.find((m) => m.post === post && m.status === "已发布");
}

export function modelItemsOf(data: TrainingData, modelId?: string) {
  if (!modelId) return [] as CompItem[];
  return data.items.filter((i) => i.modelId === modelId);
}

export function itemTaskType(item: CompItem): "课程" | "试卷" {
  return item.kind === "考试" ? "试卷" : "课程";
}

export function normalizeJudge(judge?: string) {
  return judge === "一票否决" ? "一票否决" : "必达";
}

export function matchModelItem(data: TrainingData, modelId: string | undefined, type: string, objectId: string) {
  if (!modelId || !objectId) return undefined;
  const want = normalizeTplTaskType(type);
  return modelItemsOf(data, modelId).find((it) => itemObjectId(it) === objectId && itemTaskType(it) === want);
}

export function matchPostModelItem(data: TrainingData, post: string | undefined, type: string, objectId: string) {
  return matchModelItem(data, publishedModelForPost(data, post)?.id, type, objectId);
}

export function tplBindsModel(tpl?: PlanTpl | null) {
  return Boolean(tpl?.modelId);
}

function betterStamp(a: string, b: string) {
  return !a ? b : !b ? a : a >= b ? a : b;
}

function planTitle(data: TrainingData, planId?: string) {
  if (!planId) return "";
  return data.planInstances.find((p) => p.id === planId)?.title || "";
}

function latestPaperScore(data: TrainingData, name: string, paperId: string) {
  let hit: { score: number; at: string; key: string; source: string; passLine: number } | null = null;
  for (const ex of data.sessions) {
    if (ex.paperId !== paperId || ex.cancelled) continue;
    const row = (ex.rows || []).find((r) => r.name === name);
    if (!row || row.score == null) continue;
    const next = {
      score: row.score,
      at: row.submittedAt || ex.end || ex.start || "",
      key: "ex:" + ex.id,
      source: ex.title || planTitle(data, ex.tplId),
      passLine: examPassLine(ex),
    };
    if (!hit || next.at > hit.at || (next.at === hit.at && next.key > hit.key)) hit = next;
  }
  if (hit) return { score: hit.score, at: hit.at, source: hit.source, passLine: hit.passLine };
  let score: number | null = null;
  let at = "";
  let source = "";
  let passLine: number | null = null;
  data.personTasks
    .filter((t) => t.person === name && t.objectId === paperId && normalizeTplTaskType(t.type) === "试卷")
    .forEach((t) => {
      if (t.status !== "已完成" && t.status !== "免修") return;
      const ex = t.scoreRef ? data.sessions.find((s) => s.id === t.scoreRef) : undefined;
      const row = ex?.rows.find((r) => r.name === name);
      const from = ex?.title || planTitle(data, t.planId) || (t.status === "免修" ? "免修" : "培训任务");
      const line = ex
        ? examPassLine(ex)
        : data.planInstances.find((p) => p.id === t.planId)?.examRules?.find((r) => r.paperId === paperId)?.pass ?? 60;
      if (row && row.score != null) {
        const stamp = row.submittedAt || t.doneAt || "";
        if (score == null || stamp >= at) {
          score = row.score;
          at = stamp;
          source = from;
          passLine = line;
        }
      } else if (t.doneAt && t.doneAt >= at) {
        at = t.doneAt;
        source = from;
        passLine = t.status === "免修" ? null : line;
      }
    });
  return { score, at, source, passLine };
}

function courseDoneAt(data: TrainingData, name: string, courseId: string) {
  let at = "";
  let done = false;
  let source = "";
  data.personTasks
    .filter((t) => t.person === name && t.objectId === courseId && normalizeTplTaskType(t.type) === "课程")
    .forEach((t) => {
      if (t.status !== "已完成" && t.status !== "免修") return;
      done = true;
      if (!at || t.doneAt >= at) {
        at = t.doneAt;
        source = planTitle(data, t.planId) || (t.status === "免修" ? "免修" : "培训任务");
      }
    });
  if (personCourseDone(data, name, courseId)) {
    done = true;
    const row = data.planTasks.find((t) => t.name === name && (t.doneIds || []).indexOf(courseId) >= 0);
    const stamp = row?.completedAt || "";
    if (stamp && stamp >= at) {
      at = stamp;
      source = planTitle(data, row?.tplId) || "学习进度";
    } else if (!at) {
      source = source || "学习进度";
    }
  }
  return { done, at, source };
}

function openRetrain(data: TrainingData, name: string, item: CompItem) {
  return data.retrains.find(
    (r) =>
      isMakeupRetrain(r) &&
      r.name === name &&
      r.status === "复训中" &&
      (r.itemId === item.id || r.courseId === itemObjectId(item)),
  );
}

function liveItemEval(data: TrainingData, name: string, item: CompItem): ItemEval {
  const oid = itemObjectId(item);
  const retraining = Boolean(openRetrain(data, name, item));
  const blank = (status: ItemEvalStatus, extra: Partial<ItemEval> = {}): ItemEval => ({
    item,
    pass: false,
    status,
    score: null,
    passLine: null,
    doneAt: "",
    validUntil: "",
    source: "",
    liveStatus: status,
    liveValidUntil: "",
    ...extra,
  });
  if (itemTaskType(item) === "试卷") {
    const { score, at, source, passLine } = latestPaperScore(data, name, oid);
    if (score == null) {
      const status: ItemEvalStatus = retraining ? "复训中" : "未取证";
      return blank(status, { source: source || "", passLine });
    }
    const line = passLine ?? 60;
    if (score < line) {
      const status: ItemEvalStatus = retraining ? "复训中" : "未达线";
      return blank(status, { score, passLine: line, doneAt: at, source, liveStatus: status });
    }
    return {
      item,
      pass: true,
      status: "达标",
      score,
      passLine: line,
      doneAt: at,
      validUntil: "",
      source,
      liveStatus: "达标",
      liveValidUntil: "",
    };
  }
  const { done, at, source } = courseDoneAt(data, name, oid);
  if (!done) {
    const status: ItemEvalStatus = retraining ? "复训中" : "未取证";
    return blank(status, { source: source || "" });
  }
  return {
    item,
    pass: true,
    status: "达标",
    score: null,
    passLine: null,
    doneAt: at,
    validUntil: "",
    source,
    liveStatus: "达标",
    liveValidUntil: "",
  };
}

export function overrideOf(data: TrainingData, person: string, itemId: string) {
  return (data.evalOverrides || []).find((x) => x.person === person && x.itemId === itemId);
}

function applyItemOverride(live: ItemEval, ov?: EvalOverride): ItemEval {
  if (!ov) return live;
  const status = ITEM_STATUS_OPTS.indexOf(ov.status as ItemEvalStatus) >= 0 ? (ov.status as ItemEvalStatus) : live.status;
  return {
    ...live,
    status,
    pass: status === "达标",
    validUntil: ov.validUntil || live.validUntil,
    overridden: true,
    note: ov.note,
  };
}

export function evalItem(data: TrainingData, name: string, item: CompItem): ItemEval {
  const live = liveItemEval(data, name, item);
  return applyItemOverride(live, overrideOf(data, name, item.id));
}

export function computePersonEval(data: TrainingData, person: Person): PersonEvalView {
  const model = publishedModelForPost(data, person.post);
  const saved = data.evals.find((e) => e.person === person.name);
  const items = modelItemsOf(data, model?.id).map((it) => evalItem(data, person.name, it));
  const gaps = items.filter((x) => !x.pass).map((x) => itemDisplayName(data, x.item));
  const okN = items.filter((x) => x.pass).length;
  const hasProof = items.some((x) => x.pass || x.doneAt || x.score != null || x.status === "未达线" || x.status === "已过期");
  const retraining = items.some((x) => x.status === "复训中");
  let postStatus = "未评价";
  if (!model || !items.length) {
    postStatus = "未评价";
  } else if (!hasProof && !retraining) {
    postStatus = "未评价";
  } else if (!gaps.length) {
    postStatus = "合格";
  } else if (retraining) {
    postStatus = "复训中";
  } else if (items.some((x) => x.status === "已过期") && items.every((x) => x.pass || x.status === "已过期")) {
    postStatus = "已过期";
  } else {
    postStatus = "不合格";
  }
  const result: EvalResult = {
    person: person.name,
    post: person.post,
    modelId: model?.id || "",
    postStatus,
    okN,
    allN: items.length,
    gaps,
    at: saved?.at || "",
    review: saved?.review || "",
    reviewer: saved?.reviewer || "",
  };
  const lastAt = items.reduce((acc, row) => betterStamp(acc, row.doneAt), "");
  return { model, result, items, lastAt };
}

export function personEvalOf(data: TrainingData, name: string) {
  const person = data.people.find((p) => p.name === name);
  if (!person) return data.evals.find((e) => e.person === name);
  return computePersonEval(data, person).result;
}

export function upsertOverride(data: TrainingData, ov: EvalOverride) {
  if (!data.evalOverrides) data.evalOverrides = [];
  const i = data.evalOverrides.findIndex((x) => x.person === ov.person && x.itemId === ov.itemId);
  if (i >= 0) data.evalOverrides[i] = ov;
  else data.evalOverrides.push(ov);
}

export function removeOverride(data: TrainingData, person: string, itemId: string) {
  data.evalOverrides = (data.evalOverrides || []).filter((x) => !(x.person === person && x.itemId === itemId));
}

export function recomputeAllEvals(data: TrainingData) {
  const at = todayYmd();
  data.people.forEach((p) => {
    const view = computePersonEval(data, p);
    const row = data.evals.find((e) => e.person === p.name);
    const next = { ...view.result, at };
    if (row) Object.assign(row, next, { review: row.review, reviewer: row.reviewer });
    else data.evals.push(next);
  });
}

