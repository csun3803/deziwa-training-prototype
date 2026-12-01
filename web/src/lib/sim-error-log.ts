import type { CourseSimOp, SimOpErrorRecord } from "@/types/training";
import type { PxzStep } from "@/data/pxzAnnual";
import { pxzNo } from "@/data/pxzAnnual";
import type { ScoringHit } from "@/lib/sim-scoring";

export type { SimOpErrorRecord };

export function buildSimErrorRecord(
  step: PxzStep,
  hit: ScoringHit,
  ctx: { op?: CourseSimOp | null; quizId?: string; opHow?: string },
): SimOpErrorRecord {
  const op = ctx.op;
  return {
    stepId: step.id,
    stepTitle: `${pxzNo(step)} ${step.title}`,
    opId: ctx.quizId ? op?.id : op?.id,
    opDoneLabel: ctx.quizId ? `浮层题 ${ctx.quizId}` : op?.doneLabel || op?.id,
    opHow: ctx.quizId ? "浮层单选" : op?.how || ctx.opHow,
    scoringOpKind: hit.scoringOpKind,
    faultKind: hit.faultKind,
    points: hit.deduct,
    summary: hit.label,
  };
}

export function errorLogSummaries(log: SimOpErrorRecord[]): string[] {
  return log.map((e) => e.summary);
}

export type PickErrorPayload = {
  deduct: number;
  label: string;
  scoringOpKind: string;
  faultKind: string;
  opId: string;
  opDoneLabel: string;
  opHow: string;
};

export function buildSimErrorRecordFromPick(step: PxzStep, pick: PickErrorPayload): SimOpErrorRecord {
  return {
    stepId: step.id,
    stepTitle: `${pxzNo(step)} ${step.title}`,
    opId: pick.opId,
    opDoneLabel: pick.opDoneLabel,
    opHow: pick.opHow,
    scoringOpKind: pick.scoringOpKind,
    faultKind: pick.faultKind,
    points: pick.deduct,
    summary: pick.label,
  };
}

/** 旧存档仅有 deduct 文案时还原为明细（字段不全） */
export function migrateErrorLog(deduct: string[] | undefined, stepId: string, stepTitle: string): SimOpErrorRecord[] {
  return (deduct || []).map((summary) => {
    const m = summary.match(/^(.+?)\s*−\s*(\d+)\s*$/);
    const faultKind = m ? m[1].trim() : summary;
    const points = m ? Number(m[2]) || 0 : 0;
    return {
      stepId,
      stepTitle,
      scoringOpKind: "—",
      faultKind,
      points,
      summary,
    };
  });
}