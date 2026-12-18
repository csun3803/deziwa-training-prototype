import type { PxzStep } from "@/data/pxzAnnual";
import { isFloatChoiceOp } from "@/lib/op-how-map";
import { currentOpIdResolved } from "@/lib/sim-op-engine";
import type { CourseLesson, CourseSimOp, CourseSimTarget } from "@/types/training";
import { isSceneMultiSelect, resolveOpId, resolveQuizId } from "@/lib/sim-op-engine";
import type { SimRuntimeState } from "@/lib/sim-op-engine";
import { pendingGateFloatQuiz } from "@/lib/gate-quiz";

const SCENE_REVEAL_CUE: Record<string, { showToolsPallet?: boolean; showStopConfirm?: boolean }> = {
  toolsPallet: { showToolsPallet: true },
  stopConfirm: { showStopConfirm: true },
};

export function sceneMultiOps(lesson: CourseLesson | undefined) {
  return (lesson?.operations || []).filter((op) => isSceneMultiSelect(op));
}

/** 当前进行中的场景点选题（多选点齐） */
export function currentSceneMultiOp(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
): { op: CourseSimOp; index: number } | null {
  const ops = lesson?.operations;
  if (!ops?.length) return null;
  const cur = currentOpIdResolved(lesson, step, state);
  if (!cur) return null;
  const idx = ops.findIndex((op, i) => resolveOpId(step.id, op, i) === cur);
  if (idx < 0) return null;
  const op = ops[idx];
  if (!isSceneMultiSelect(op)) return null;
  return { op, index: idx };
}

export function sceneSelectUnlocked(op: CourseSimOp, quizOk: Record<string, boolean>) {
  if (!op.unlockQuizId) return true;
  return !!quizOk[op.unlockQuizId];
}

/** 进入步骤时是否应先弹出浮层题（浮层在前、点选在后） */
export function entryFloatOp(lesson: CourseLesson | undefined, step: PxzStep): CourseSimOp | null {
  const ops = lesson?.operations;
  if (!ops?.length) return null;
  const firstScene = ops.findIndex((o) => isSceneMultiSelect(o));
  const floatIdx = ops.findIndex((o) => isFloatChoiceOp(o));
  if (floatIdx < 0) return null;
  if (firstScene >= 0 && floatIdx > firstScene) return null;
  return ops[floatIdx];
}

export function entryFloatQuizId(lesson: CourseLesson | undefined, step: PxzStep) {
  const op = entryFloatOp(lesson, step);
  if (!op) return "";
  return resolveQuizId(op, step);
}

/** 场景点齐之后紧接的浮层题（如 S01 点完工装 → Q01） */
export function floatOpAfterLastSceneMulti(lesson: CourseLesson | undefined): CourseSimOp | undefined {
  const ops = lesson?.operations;
  if (!ops?.length) return undefined;
  let lastScene = -1;
  ops.forEach((op, i) => {
    if (isSceneMultiSelect(op)) lastScene = i;
  });
  if (lastScene < 0) return undefined;
  const next = ops[lastScene + 1];
  if (!next) return undefined;
  if (isFloatChoiceOp(next)) return next;
  return undefined;
}

function opByCurrentId(lesson: CourseLesson, step: PxzStep, state: SimRuntimeState): CourseSimOp | undefined {
  const curId = currentOpIdResolved(lesson, step, state);
  if (!curId) return undefined;
  return lesson.operations?.find((op, i) => resolveOpId(step.id, op, i) === curId);
}

export function highlightFromPackOp(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
): string | null {
  if (!lesson?.operations?.length) return null;
  const cur = currentSceneMultiOp(lesson, step, state);
  if (cur && isSceneMultiSelect(cur.op)) return null;
  const op = opByCurrentId(lesson, step, state);
  if (!op) return null;
  if (isSceneMultiSelect(op)) return null;
  if (isFloatChoiceOp(op)) return null;
  if (op.how === "拿起工具") return op.targets?.[0]?.modelId || null;
  if (op.how === "持工具点选") {
    if (op.requireToolId && state.tool !== op.requireToolId) return op.requireToolId;
    return op.targets?.[0]?.modelId || null;
  }
  if (op.how === "场景点选") {
    if (op.unlockQuizId && !state.quizOk[op.unlockQuizId]) return null;
    return op.targets?.[0]?.modelId || null;
  }
  return null;
}

export function distractorsForStep(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
  fallback?: string[],
): string[] {
  if (lesson?.operations?.length) {
    const curOp = opByCurrentId(lesson, step, state);
    const fromCur = (curOp?.distractors || []).map((t) => t.modelId).filter(Boolean) as string[];
    if (fromCur.length) return fromCur;
  }
  const cur = currentSceneMultiOp(lesson, step, state);
  const fromOp = (cur?.op.distractors || []).map((t) => t.modelId).filter(Boolean) as string[];
  if (fromOp.length) return fromOp;
  const any = lesson?.operations?.find((o) => (o.distractors || []).length)?.distractors || [];
  const ids = any.map((t) => t.modelId).filter(Boolean) as string[];
  if (ids.length) return ids;
  return fallback || [];
}

export function distractorFlashMessage(distractors: CourseSimTarget[] | undefined) {
  const labels = (distractors || []).map((t) => t.label).filter(Boolean);
  if (labels.length === 3) return `${labels.join("、")}不在本次清单。`;
  return "本课浅做不用。";
}

export function collectTargetsUnlocked(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
  pickId: string,
): { ok: boolean; teachMsg?: string } {
  const sceneOps = sceneMultiOps(lesson);
  if (!sceneOps.length) return { ok: true };
  const touching = sceneOps.some((op) =>
    [...(op.targets || []), ...(op.distractors || [])].some((t) => t.modelId === pickId),
  );
  if (!touching) return { ok: true };
  const gated = sceneOps.filter((op) => op.unlockQuizId);
  if (!gated.length) return { ok: true };
  for (const op of gated) {
  if (!sceneSelectUnlocked(op, state.quizOk)) {
      return { ok: false, teachMsg: "请先完成本题。" };
    }
  }
  return { ok: true };
}

/** 三维层显隐：步骤 sceneProps + 各场景点选题 sceneReveal / 解锁 */
export function sceneVisualCues(
  lesson: CourseLesson | undefined,
  quizOk: Record<string, boolean>,
): { showToolsPallet: boolean; showStopConfirm: boolean } {
  let showToolsPallet = !!lesson?.sceneProps?.showToolsPallet;
  let showStopConfirm = !!lesson?.sceneProps?.showStopConfirm;
  (lesson?.operations || []).forEach((op) => {
    if (!isSceneMultiSelect(op) || !op.sceneReveal) return;
    if (!sceneSelectUnlocked(op, quizOk)) return;
    const cue = SCENE_REVEAL_CUE[op.sceneReveal];
    if (cue?.showToolsPallet) showToolsPallet = true;
    if (cue?.showStopConfirm) showStopConfirm = true;
  });
  return { showToolsPallet, showStopConfirm };
}

export function practiceSceneSelectPrompt(lesson: CourseLesson | undefined, step: PxzStep, state: SimRuntimeState): string | null {
  const cur = currentSceneMultiOp(lesson, step, state);
  if (!cur || !sceneSelectUnlocked(cur.op, state.quizOk)) return null;
  return cur.op.prompt?.trim() || null;
}

/** 右栏「操作提示」：演示/练习/考核展示当前 OP 的 prompt */
export function dockOpPromptText(lesson: CourseLesson | undefined, step: PxzStep, state: SimRuntimeState): string | null {
  const cur = currentOpIdResolved(lesson, step, state);
  if (cur && lesson?.operations?.length) {
    const op = lesson.operations.find((o, i) => resolveOpId(step.id, o, i) === cur);
    const prompt = op?.prompt?.trim();
    if (prompt) return prompt;
  }
  return practiceSceneSelectPrompt(lesson, step, state);
}

export function highlightNextSceneTarget(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
  nextCollect: (step: PxzStep, collected: string[]) => string | null,
): string | null {
  const cur = currentSceneMultiOp(lesson, step, state);
  if (cur && isSceneMultiSelect(cur.op)) {
    if (!sceneSelectUnlocked(cur.op, state.quizOk)) return null;
    if (cur.op.requireToolId && state.tool !== cur.op.requireToolId) return cur.op.requireToolId;
    const ids = (cur.op.targets || []).map((t) => t.modelId).filter(Boolean) as string[];
    return ids.find((id) => !state.collected.includes(id)) || null;
  }
  const pendingQ = pendingGateFloatQuiz(lesson, step, state);
  if (pendingQ && !state.quizOk[pendingQ]) {
    const cur = currentOpIdResolved(lesson, step, state);
    if (cur) {
      const op = lesson?.operations?.find((o, i) => resolveOpId(step.id, o, i) === cur);
      const qid = op ? resolveQuizId(op, step) : "";
      if (qid === pendingQ) return null;
    }
  }
  const packH = highlightFromPackOp(lesson, step, state);
  if (packH) return packH;
  return nextCollect(step, state.collected);
}