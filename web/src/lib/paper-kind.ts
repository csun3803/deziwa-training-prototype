import type { Question } from "@/types/training";

export const PAPER_KINDS = ["理论", "实训"] as const;

export function normalizePaperKind(kind: string) {
  if (kind === "实操") return "实训";
  if (kind === "理论+实训") return "理论";
  return kind;
}

export function isSopOnlyKind(kind: string) {
  return normalizePaperKind(kind) === "实训";
}

/** @deprecated 与 isSopOnlyKind 同义，保留以免大范围改名 */
export function isSopPaperKind(kind: string) {
  return isSopOnlyKind(kind);
}

export function isTheoryPaperKind(kind: string) {
  return normalizePaperKind(kind) === "理论";
}

export function isSopScoreItem(q: Question | null | undefined) {
  return Boolean(q && (q.type === "关键安全" || q.type === "扣分"));
}

export function paperKindDefaults(kind: string) {
  if (isTheoryPaperKind(kind)) return { pass: 60, minutes: 20, halfOnMiss: true };
  return { pass: 80, minutes: 40, halfOnMiss: false };
}
