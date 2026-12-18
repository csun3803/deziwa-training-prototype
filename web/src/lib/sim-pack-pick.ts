import type { PxzStep } from "@/data/pxzAnnual";
import { isFloatChoiceOp } from "@/lib/op-how-map";
import {
  currentOpIdResolved,
  isSceneMultiSelect,
  resolveOpId,
  resolveQuizId,
  resolveTargets,
  SINGLE_OP_FLAG,
  type SimRuntimeState,
} from "@/lib/sim-op-engine";
import { collectTargetsUnlocked, distractorFlashMessage } from "@/lib/sim-scene-select";
import { pickScoring, type PickScoringKind } from "@/lib/sim-scoring";
import type { CourseLesson, CourseScoring, CourseSimOp } from "@/types/training";
import { pxzPickLabel } from "@/data/pxzAnnual";

const ISO_TOOL_IDS = new Set(["TGPXZ01017", "TGPXZ01015", "TGPXZ01016"]);

export type PackPickScore = {
  deduct: number;
  label: string;
  scoringOpKind: string;
  faultKind: string;
  opId: string;
  opDoneLabel: string;
  opHow: string;
};

export type PackPickResult =
  | { kind: "unhandled" }
  | { kind: "ok"; collected?: string[]; flags?: Record<string, boolean>; openQuizId?: string; setTool?: string; clearTool?: boolean }
  | ({ kind: "wrong"; teachMsg?: string } & PackPickScore)
  | ({ kind: "blocked"; teachMsg?: string } & PackPickScore);

function currentOpIndex(lesson: CourseLesson, step: PxzStep, state: SimRuntimeState) {
  const ops = lesson.operations || [];
  const cur = currentOpIdResolved(lesson, step, state);
  if (!cur) return -1;
  return ops.findIndex((op, i) => resolveOpId(step.id, op, i) === cur);
}

function targetIds(stepId: string, op: CourseSimOp, index: number, step: PxzStep) {
  return resolveTargets(stepId, op, index, step)
    .map((t) => t.modelId)
    .filter(Boolean) as string[];
}

function mergeReveal(collected: string[], op: CourseSimOp, done: boolean) {
  if (!done) return collected;
  const extra = (op.onPass?.revealModelIds || []).map((id) => id.trim()).filter(Boolean);
  if (!extra.length) return collected;
  return [...new Set([...collected, ...extra])];
}

function pickMeta(scoring: CourseScoring, kind: PickScoringKind, op: CourseSimOp, stepId: string, opId: string): PackPickScore {
  const s = pickScoring(scoring, kind, op.how);
  return {
    deduct: s.deduct,
    label: s.label,
    scoringOpKind: s.scoringOpKind,
    faultKind: s.faultKind,
    opId,
    opDoneLabel: op.doneLabel || opId,
    opHow: op.how,
  };
}

/** 当前 pack 操作范围内的场景点选 / 点齐 */
export function applyPackPick(
  pickId: string,
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
  scoring: CourseScoring,
): PackPickResult {
  if (!lesson?.operations?.length) return { kind: "unhandled" };
  const idx = currentOpIndex(lesson, step, state);
  if (idx < 0) return { kind: "unhandled" };
  const op = lesson.operations[idx];
  const opId = resolveOpId(step.id, op, idx);

  if (op.how === "拿起工具") {
    const want = op.targets?.[0]?.modelId;
    if (!want) return { kind: "unhandled" };
    const distIds = (op.distractors || []).map((d) => d.modelId).filter(Boolean) as string[];
    if (distIds.includes(pickId)) {
      return {
        kind: "wrong",
        teachMsg: distractorFlashMessage(op.distractors),
        ...pickMeta(scoring, "distractor", op, step.id, opId),
      };
    }
    if (pickId === "TGPXZ01016") {
      return {
        kind: "wrong",
        teachMsg: "开口扳手不能用于电气隔离。",
        ...pickMeta(scoring, "toolWrong", op, step.id, opId),
      };
    }
    if (pickId === want) return { kind: "ok", setTool: want, flags: { [opId]: true } };
    if (ISO_TOOL_IDS.has(pickId)) {
      const teachMsg =
        opId === "S03.OP2" && !state.flags.hvOpen
          ? `请先点${pxzPickLabel("MDPXZ01014")}；未分闸前不要拿验电笔。`
          : opId === "S03.OP4" && !state.flags.hvTested
            ? `请先点${pxzPickLabel("MDPXZ01018")}；未验电前不要拿挂锁牌。`
            : "请点当前可点对象。";
      return { kind: "wrong", teachMsg, ...pickMeta(scoring, "sequenceBlock", op, step.id, opId) };
    }
    return { kind: "unhandled" };
  }

  if (op.how === "持工具点选") {
    const want = op.targets?.[0]?.modelId;
    if (!want) return { kind: "unhandled" };
    if (pickId !== want) {
      if (ISO_TOOL_IDS.has(pickId)) {
        return { kind: "wrong", teachMsg: "请点当前可点对象。", ...pickMeta(scoring, "sequenceBlock", op, step.id, opId) };
      }
      return { kind: "wrong", teachMsg: "请点当前可点对象。", ...pickMeta(scoring, "objectWrong", op, step.id, opId) };
    }
    const need = op.requireToolId;
    if (need && state.tool !== need) {
      return {
        kind: "wrong",
        teachMsg: `请先点场景中的 ${pxzPickLabel(need)}。`,
        ...pickMeta(scoring, "sequenceBlock", op, step.id, opId),
      };
    }
    if (opId === "S03.OP5" && !state.flags.hvTested) {
      return { kind: "blocked", teachMsg: "未验电，不能挂锁。", ...pickMeta(scoring, "sequenceBlock", op, step.id, opId) };
    }
    const flags: Record<string, boolean> = { [opId]: true };
    if (op.bindFlag) flags[op.bindFlag] = true;
    const next = lesson.operations[idx + 1];
    const held = state.tool?.trim();
    const keepTool =
      !!held && next?.how === "持工具点选" && next.requireToolId?.trim() === held;
    return { kind: "ok", flags, clearTool: !keepTool };
  }

  if (ISO_TOOL_IDS.has(pickId) && op.how !== "拿起工具") {
    const teachMsg =
      step.id === "S03" && !state.flags.hvOpen
        ? `请先点${pxzPickLabel("MDPXZ01014")}；未分闸、未验电前不要拿工具。`
        : "请点当前可点对象。";
    const kind: PickScoringKind = pickId === "TGPXZ01016" && op.how === "拿起工具" ? "toolWrong" : "sequenceBlock";
    return { kind: "wrong", teachMsg, ...pickMeta(scoring, kind, op, step.id, opId) };
  }

  if (isSceneMultiSelect(op)) {
    const gate = collectTargetsUnlocked(lesson, step, state, pickId);
    if (!gate.ok) {
      return { kind: "blocked", teachMsg: gate.teachMsg, ...pickMeta(scoring, "sequenceBlock", op, step.id, opId) };
    }
    if (op.unlockQuizId && !state.quizOk[op.unlockQuizId]) {
      return { kind: "blocked", teachMsg: "请先完成本题。", ...pickMeta(scoring, "sequenceBlock", op, step.id, opId) };
    }
    if (op.requireToolId && state.tool !== op.requireToolId) {
      if (pickId === op.requireToolId) {
        return { kind: "ok", setTool: op.requireToolId };
      }
      return {
        kind: "wrong",
        teachMsg: `请先点场景中的 ${pxzPickLabel(op.requireToolId)}。`,
        ...pickMeta(scoring, "sequenceBlock", op, step.id, opId),
      };
    }
    const ids = targetIds(step.id, op, idx, step);
    if (!ids.includes(pickId)) {
      if (ids.length) {
        return { kind: "wrong", teachMsg: "请点当前可点对象。", ...pickMeta(scoring, "objectWrong", op, step.id, opId) };
      }
      return { kind: "unhandled" };
    }
    if (state.collected.includes(pickId)) return { kind: "ok" };
    const nextCollected = mergeReveal(state.collected.concat(pickId), op, ids.every((id) => state.collected.concat(pickId).includes(id)));
    const done = ids.every((id) => nextCollected.includes(id));
    let openQuizId: string | undefined;
    if (done) {
      const next = lesson.operations[idx + 1];
      if (next && isFloatChoiceOp(next)) {
        openQuizId = resolveQuizId(next, step);
      }
    }
    return { kind: "ok", collected: nextCollected, openQuizId };
  }

  if (op.how === "场景点选") {
    const want = op.targets?.[0]?.modelId;
    if (!want) return { kind: "unhandled" };
    if (pickId !== want) {
      return { kind: "wrong", teachMsg: "请点当前可点对象。", ...pickMeta(scoring, "objectWrong", op, step.id, opId) };
    }
    let openQuizId: string | undefined;
    const next = lesson.operations[idx + 1];
    const listCueAfterPick =
      op.bindFlag === "listGen" || (op.diagnosisList?.length && (op.diagnosisDwellSec ?? 0) > 0);
    if (next && !listCueAfterPick && isFloatChoiceOp(next)) {
      openQuizId = resolveQuizId(next, step);
    }
    const nextCollected = mergeReveal(
      state.collected.includes(pickId) ? state.collected : state.collected.concat(pickId),
      op,
      true,
    );
    const flags: Record<string, boolean> = { [opId]: true };
    if (opId === "S04.OP4") flags.accAsked = true;
    if (op.bindFlag) flags[op.bindFlag] = true;
    else if (!op.targets?.length && SINGLE_OP_FLAG[opId]) flags[SINGLE_OP_FLAG[opId]] = true;
    return { kind: "ok", collected: nextCollected, flags, openQuizId };
  }

  return { kind: "unhandled" };
}