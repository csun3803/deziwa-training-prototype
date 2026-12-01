import type { PxzStep } from "@/data/pxzAnnual";
import {
  currentOpIdResolved,
  isSceneMultiSelect,
  resolveOpId,
  resolveQuizId,
  resolveTargets,
  SINGLE_OP_COLLECT,
  SINGLE_OP_FLAG,
  type SimRuntimeState,
} from "@/lib/sim-op-engine";
import { collectTargetsUnlocked, distractorFlashMessage } from "@/lib/sim-scene-select";
import { pickScoring, type PickScoringKind } from "@/lib/sim-scoring";
import type { CourseLesson, CourseScoring, CourseSimOp } from "@/types/training";
import { pxzPickLabel } from "@/data/pxzAnnual";

const ISO_TOOL_IDS = new Set(["TG001", "TG002", "TG003"]);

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
    if (pickId === "TG003") {
      return {
        kind: "wrong",
        teachMsg: "开口扳手不能用于电气隔离。",
        ...pickMeta(scoring, "toolWrong", op, step.id, opId),
      };
    }
    if (pickId === want) return { kind: "ok", setTool: want };
    if (ISO_TOOL_IDS.has(pickId)) {
      const teachMsg =
        opId === "S03.OP2" && !state.flags.hvOpen
          ? `请先点${pxzPickLabel("MD004")}；未分闸前不要拿验电笔。`
          : opId === "S03.OP4" && !state.flags.hvTested
            ? `请先点${pxzPickLabel("MD005")}；未验电前不要拿挂锁牌。`
            : "请点当前高亮对象。";
      return { kind: "wrong", teachMsg, ...pickMeta(scoring, "sequenceBlock", op, step.id, opId) };
    }
    return { kind: "unhandled" };
  }

  if (op.how === "持工具点选") {
    const want = op.targets?.[0]?.modelId;
    if (!want) return { kind: "unhandled" };
    if (pickId !== want) {
      if (ISO_TOOL_IDS.has(pickId)) {
        return { kind: "wrong", teachMsg: "请点当前高亮对象。", ...pickMeta(scoring, "sequenceBlock", op, step.id, opId) };
      }
      return { kind: "wrong", teachMsg: "请点当前高亮对象。", ...pickMeta(scoring, "objectWrong", op, step.id, opId) };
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
    const flag = op.bindFlag;
    return { kind: "ok", flags: flag ? { [flag]: true } : undefined, clearTool: step.id === "S03" };
  }

  if (ISO_TOOL_IDS.has(pickId) && op.how !== "拿起工具") {
    const teachMsg =
      step.id === "S03" && !state.flags.hvOpen
        ? `请先点${pxzPickLabel("MD004")}；未分闸、未验电前不要拿工具。`
        : "请点当前高亮对象。";
    const kind: PickScoringKind = pickId === "TG003" && op.how === "拿起工具" ? "toolWrong" : "sequenceBlock";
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
    const ids = targetIds(step.id, op, idx, step);
    if (!ids.includes(pickId)) {
      if (ids.length) {
        return { kind: "wrong", teachMsg: "请点当前高亮对象。", ...pickMeta(scoring, "objectWrong", op, step.id, opId) };
      }
      return { kind: "unhandled" };
    }
    if (state.collected.includes(pickId)) return { kind: "ok" };
    const nextCollected = state.collected.concat(pickId);
    const done = ids.every((id) => nextCollected.includes(id));
    let openQuizId: string | undefined;
    if (done) {
      const next = lesson.operations[idx + 1];
      if (next && (next.how === "浮层单选" || next.kind === "浮层选择题")) {
        openQuizId = resolveQuizId(next, step);
      }
    }
    return { kind: "ok", collected: nextCollected, openQuizId };
  }

  if (op.how === "场景点选") {
    const want = op.targets?.[0]?.modelId;
    if (!want || pickId !== want) return { kind: "unhandled" };
    let openQuizId: string | undefined;
    const next = lesson.operations[idx + 1];
    const listCueAfterPick =
      op.bindFlag === "listGen" || (op.diagnosisList?.length && (op.diagnosisDwellSec ?? 0) > 0);
    if (next && !listCueAfterPick && (next.how === "浮层单选" || next.kind === "浮层选择题")) {
      openQuizId = resolveQuizId(next, step);
    }
    if (opId === "S04.OP4") {
      return { kind: "ok", flags: { accAsked: true }, openQuizId };
    }
    const collectKey = SINGLE_OP_COLLECT[opId];
    if (collectKey && pickId === collectKey) {
      return {
        kind: "ok",
        collected: state.collected.includes(pickId) ? state.collected : state.collected.concat(pickId),
        openQuizId,
      };
    }
    const flag = op.bindFlag || SINGLE_OP_FLAG[opId];
    if (flag) return { kind: "ok", flags: { [flag]: true }, openQuizId };
    return { kind: "unhandled" };
  }

  return { kind: "unhandled" };
}