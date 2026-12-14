import { PXZ_QUIZZES, type PxzQuiz, type PxzStep } from "@/data/pxzAnnual";
import { isFloatChoiceOp } from "@/lib/op-how-map";
import { currentOpIdResolved, isOpComplete, resolveOpId, resolveQuizId, type SimRuntimeState } from "@/lib/sim-op-engine";
import type { CourseLesson, CourseSimOp } from "@/types/training";

export function pxzQuizFromOp(op: CourseSimOp, quizId: string): PxzQuiz | null {
  if (!isFloatChoiceOp(op)) return null;
  const stem = op.stem?.trim();
  const options = op.options?.filter(Boolean);
  if (!stem || !options?.length || op.answer === undefined) return null;
  return {
    id: quizId,
    q: stem,
    options,
    a: op.answer,
    explain: op.explain?.trim() || "",
  };
}

export function floatOpByQuizId(lesson: CourseLesson | undefined, step: PxzStep, quizId: string): CourseSimOp | undefined {
  if (!lesson?.operations?.length) return undefined;
  return lesson.operations.find((op) => {
    const id = op.quizId || resolveQuizId(op, step);
    return id === quizId;
  });
}

function packFloatOpForQuiz(lesson: CourseLesson | undefined, step: PxzStep, quizId: string): CourseSimOp | undefined {
  if (!lesson?.operations?.length) return undefined;
  return lesson.operations.find((op) => {
    const id = op.quizId || resolveQuizId(op, step);
    return id === quizId && isFloatChoiceOp(op);
  });
}

/** 浮层单选题：优先课包操作题干；有课包操作链时不回落年度课同名 Q（如定锥 Q03 吊运） */
export function resolveGateQuiz(quizId: string, step: PxzStep, lesson?: CourseLesson): PxzQuiz | null {
  if (!quizId) return null;
  const op = packFloatOpForQuiz(lesson, step, quizId) || floatOpByQuizId(lesson, step, quizId);
  const fromOp = op ? pxzQuizFromOp(op, quizId) : null;
  const legacy = PXZ_QUIZZES[quizId as keyof typeof PXZ_QUIZZES];
  if (fromOp) {
    const vetoFromOp = !!(op?.examVeto || legacy?.veto);
    return {
      ...fromOp,
      veto: vetoFromOp || undefined,
      q: fromOp.q,
      explain: fromOp.explain || legacy?.explain || "",
    };
  }
  if (lesson?.operations?.length) return null;
  return legacy || null;
}

/** 演示浮层：一票否决题标识（课包 examVeto / 题库 veto） */
export function floatQuizVetoLabel(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  quizId: string,
  quiz?: PxzQuiz | null,
): string | null {
  const op = floatOpByQuizId(lesson, step, quizId);
  if (op?.examVeto) return "否决项";
  if (quiz?.veto) return "否决项";
  return null;
}

/**
 * 前置操作均完成后、当前轮到或未过关的下一道浮层单选题（含 S03 Q17、S10 Q04；不含「入口即答」误判）。
 */
export function pendingGateFloatQuiz(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
): string | null {
  if (step.id === "S10" && state.flags.listGen && !state.flags.listConfirm) return null;
  const ops = lesson?.operations;
  if (!ops?.length) return null;
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    if (!isFloatChoiceOp(op)) continue;
    const qid = resolveQuizId(op, step);
    if (!qid || state.quizOk[qid]) continue;
    const priorDone = ops.slice(0, i).every((p, j) => isOpComplete(step.id, p, j, step, state));
    if (!priorDone) return null;
    const cur = currentOpIdResolved(lesson, step, state);
    const opId = resolveOpId(step.id, op, i);
    if (cur === opId || cur === null) return qid;
    return null;
  }
  return null;
}

export function floatQuizIdsInLesson(lesson: CourseLesson | undefined, step: PxzStep): string[] {
  const ids: string[] = [];
  lesson?.operations?.forEach((op) => {
    if (!isFloatChoiceOp(op)) return;
    const qid = op.quizId || resolveQuizId(op, step);
    if (qid) ids.push(qid);
  });
  return ids;
}