import type { CourseSimOp, ExamRow, ExamSession, SimOpErrorRecord, TrainingData } from "@/types/training";
import { rowDeducts } from "@/lib/exam-plan";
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

export function simErrorOpDetail(row: SimOpErrorRecord): string {
  const op =
    row.opDoneLabel && row.opId && row.opDoneLabel !== row.opId
      ? `${row.opId} ${row.opDoneLabel}`
      : row.opDoneLabel || row.opId;
  const parts = [op, row.opHow].filter((x) => x && x !== "—");
  if (parts.length) return parts.join(" · ");
  return row.summary || "—";
}

/** 管理端作答详情：与学员端「操作记录」同源，仅扣分项 */
export function examRowErrorLog(data: TrainingData, ex: ExamSession, row: ExamRow): SimOpErrorRecord[] {
  if (row.errorLog?.length) return row.errorLog;
  const deduct = rowDeducts(data, ex, row);
  if (!deduct.length) return [];
  return migrateErrorLog(deduct, "", "");
}

export function migrateExamRowErrorLogs(target: TrainingData) {
  target.sessions.forEach((ex) => {
    const sop = ex.kind === "实训" || ex.kind === "实操";
    if (!sop) return;
    ex.rows.forEach((row) => {
      if (row.errorLog?.length) return;
      const deduct = row.deduct?.length ? row.deduct : undefined;
      if (!deduct?.length) return;
      row.errorLog = migrateErrorLog(deduct, "", "");
    });
  });
}

/** 无扣分明细的已交卷实训作答，得分与「尚无记录」一致，应为满分（修补旧种子 88/92） */
export function migrateSopRowsScoreFromErrorLog(target: TrainingData) {
  target.sessions.forEach((ex) => {
    if (ex.kind !== "实训" && ex.kind !== "实操") return;
    ex.rows.forEach((row) => {
      if (row.score == null || !row.submittedAt) return;
      const log = row.errorLog?.length
        ? row.errorLog
        : row.deduct?.length
          ? migrateErrorLog(row.deduct, "", "")
          : [];
      const deduct = log.reduce((s, e) => s + e.points, 0);
      if (row.passed === false) return;
      if (!log.length) row.score = 100;
      else row.score = Math.max(0, 100 - deduct);
    });
  });
}