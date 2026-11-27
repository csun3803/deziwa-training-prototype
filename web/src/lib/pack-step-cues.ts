import type { PxzStep } from "@/data/pxzAnnual";
import { isSceneMultiSelect, resolveOpId, resolveQuizId, type SimRuntimeState } from "@/lib/sim-op-engine";
import type { CourseLesson, CourseSimOp } from "@/types/training";

export type DiagnosisConfirmCue = {
  title: string;
  items: string[];
  confirmLabel: string;
};

export const DEFAULT_DIAGNOSIS_DWELL_SEC = 5;

export function findDiagnosisListOp(lesson: CourseLesson | undefined): CourseSimOp | undefined {
  return (
    lesson?.operations?.find((o) => o.bindFlag === "listGen" && o.diagnosisList?.length) ||
    lesson?.operations?.find((o) => o.how === "浮层确认" && o.diagnosisList?.length) ||
    lesson?.operations?.find((o) => o.diagnosisList?.length)
  );
}

/** S10：listGen 后只读展示诊断清单（无确认步，读 pack diagnosisList） */
export function diagnosisConfirmFromPack(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  flags: Record<string, boolean>,
): (DiagnosisConfirmCue & { dwellSec: number }) | null {
  if (step.id !== "S10" || !flags.listGen || flags.listConfirm) return null;
  const op = findDiagnosisListOp(lesson);
  let items = (op?.diagnosisList || []).map((r) => r.label).filter(Boolean);
  if (!items.length && step.id === "S10") {
    items = ["定锥衬板磨损超限", "油样含铜/青铜颗粒，解体后重点查铜套"];
  }
  if (!items.length) return null;
  const dwell = op?.diagnosisDwellSec;
  return {
    title: op?.stem?.trim() || "诊断记录",
    items,
    confirmLabel: op.confirmLabel?.trim() || "确认",
    dwellSec: dwell && dwell > 0 ? dwell : DEFAULT_DIAGNOSIS_DWELL_SEC,
  };
}

export function shouldOpenDiagnosisConfirm(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  flags: Record<string, boolean>,
): boolean {
  return !!diagnosisConfirmFromPack(lesson, step, flags);
}

export type BarrierHoistCue = {
  active: boolean;
  placed: string[];
  next: string | null;
};

/** S06：Q03 通过后警示牌悬空（读 OP4 targets，闸门读 pack 浮层题 Q03） */
export function barrierHoistFromPack(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
): BarrierHoistCue | undefined {
  if (step.id !== "S06" || !lesson?.operations?.length) return undefined;
  const q03 = lesson.operations.find((o) => resolveQuizId(o, step) === "Q03");
  const qid = q03 ? resolveQuizId(q03, step) : "Q03";
  if (!state.quizOk[qid]) return undefined;
  const barrierOp = lesson.operations.find((op, i) => {
    const id = resolveOpId(step.id, op, i);
    return (
      id === "S06.OP4" ||
      (isSceneMultiSelect(op) && (op.targets || []).some((t) => /^MD01[89]|^MD02[01]/.test(t.modelId || "")))
    );
  });
  const ids = (barrierOp?.targets || [])
    .map((t) => t.modelId)
    .filter(Boolean) as string[];
  if (!ids.length) return undefined;
  return {
    active: true,
    placed: ids.filter((id) => state.collected.includes(id)),
    next: ids.find((id) => !state.collected.includes(id)) || null,
  };
}