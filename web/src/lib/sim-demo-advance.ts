import type { PxzStep } from "@/data/pxzAnnual";
import {
  currentOpIdResolved,
  isSceneMultiSelect,
  resolveOpId,
  resolveQuizId,
  resolveTargets,
  type SimRuntimeState,
} from "@/lib/sim-op-engine";
import { isFloatChoiceOp } from "@/lib/op-how-map";
import { floatOpAfterLastSceneMulti } from "@/lib/sim-scene-select";
import type { CourseLesson } from "@/types/training";

export type DemoAdvanceAction =
  | { type: "none" }
  | { type: "pick"; id: string; tool?: string }
  | { type: "quiz"; quizId: string }
  | { type: "confirm" };

/** 演示模式单步：按课包当前 OP 推一次交互（无 pack 时返回 none 走 legacy） */
export function demoPackAdvanceAction(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
): DemoAdvanceAction {
  const ops = lesson?.operations;
  if (!ops?.length) return { type: "none" };
  const curId = currentOpIdResolved(lesson, step, state);
  if (!curId) return { type: "none" };
  const idx = ops.findIndex((op, i) => resolveOpId(step.id, op, i) === curId);
  if (idx < 0) return { type: "none" };
  const op = ops[idx];

  if (isFloatChoiceOp(op)) {
    const qid = resolveQuizId(op, step);
    if (qid && !state.quizOk[qid]) return { type: "quiz", quizId: qid };
    return { type: "none" };
  }
  if (step.id === "S10" && state.flags.listGen && !state.flags.listConfirm) {
    return { type: "none" };
  }
  if (op.how === "拿起工具") {
    const want = op.targets?.[0]?.modelId;
    if (want && state.tool !== want) return { type: "pick", id: want };
    return { type: "none" };
  }
  if (op.how === "持工具点选") {
    if (op.requireToolId && state.tool !== op.requireToolId) {
      return { type: "pick", id: op.requireToolId };
    }
    const want = op.targets?.[0]?.modelId;
    if (want) return { type: "pick", id: want, tool: state.tool };
    return { type: "none" };
  }
  if (isSceneMultiSelect(op)) {
    if (op.requireToolId && state.tool !== op.requireToolId) {
      return { type: "pick", id: op.requireToolId };
    }
    const ids = resolveTargets(step.id, op, idx, step)
      .map((t) => t.modelId)
      .filter(Boolean) as string[];
    const next = ids.find((id) => !state.collected.includes(id));
    if (next) return { type: "pick", id: next };
    const floatAfter = floatOpAfterLastSceneMulti(lesson);
    if (floatAfter) {
      const qid = resolveQuizId(floatAfter, step);
      if (qid && !state.quizOk[qid]) return { type: "quiz", quizId: qid };
    }
    return { type: "none" };
  }
  if (op.how === "场景点选") {
    const want = op.targets?.[0]?.modelId;
    if (want) return { type: "pick", id: want };
  }
  return { type: "none" };
}