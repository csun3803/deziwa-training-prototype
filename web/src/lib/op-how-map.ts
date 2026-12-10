import { HOW_SCENE_MULTI, HOW_SCENE_MULTI_LEGACY, normalizePackHow } from "@/lib/sim-pack-how";
import type { CourseSimOp } from "@/types/training";

/** 课包 how ↔ 实体 JSON 操作字段（与 docs conventions.howPackMapping 一致） */

export type EntityOpFields = {
  kind?: string;
  questionType?: string;
  actionType?: string;
};

export function effectivePackHow(op: CourseSimOp & EntityOpFields): string {
  const raw = op.how?.trim();
  if (raw) return normalizePackHow(raw) || raw;
  const derived = packHowFromEntity(op);
  return derived || "";
}

/** 浮层闸门单选（含实体 kind=question 且未写 how 的课包） */
export function isFloatChoiceOp(op: CourseSimOp & EntityOpFields): boolean {
  const how = effectivePackHow(op);
  if (how === "浮层单选") return true;
  if (op.kind === "浮层选择题" || op.kind === "浮层题" || op.kind === "题目") return true;
  if (op.kind === "question" && (op.questionType === "choice" || op.questionType === "judge")) return true;
  if (op.quizId && op.stem?.trim() && (op.options?.filter(Boolean).length ?? 0) >= 2 && op.answer !== undefined) {
    return true;
  }
  return false;
}

export const PACK_SIM_HOW = [
  "场景点选",
  "拿起工具",
  "持工具点选",
  HOW_SCENE_MULTI,
  HOW_SCENE_MULTI_LEGACY,
  "浮层单选",
] as const;

export type PackSimHow = (typeof PACK_SIM_HOW)[number];

/** 由实体字段推导课包 how */
export function packHowFromEntity(op: EntityOpFields): PackSimHow | "" {
  if (op.kind === "question") {
    if (op.questionType === "scene_select") return HOW_SCENE_MULTI;
    if (op.questionType === "choice" || op.questionType === "judge") return "浮层单选";
    return "";
  }
  if (op.kind === "action") {
    if (op.actionType === "hold_tool") return "拿起工具";
    if (op.actionType === "use_tool") return "持工具点选";
    if (op.actionType === "pick") return "场景点选";
  }
  return "";
}

/** 由课包 how 推导实体 kind 等（导入/校验用） */
export function entityFieldsFromPackHow(how: string): EntityOpFields {
  switch (normalizePackHow(how)) {
    case HOW_SCENE_MULTI:
      return { kind: "question", questionType: "scene_select" };
    case "浮层单选":
      return { kind: "question", questionType: "choice" };
    case "场景点选":
      return { kind: "action", actionType: "pick" };
    case "拿起工具":
      return { kind: "action", actionType: "hold_tool" };
    case "持工具点选":
      return { kind: "action", actionType: "use_tool" };
    default:
      return {};
  }
}