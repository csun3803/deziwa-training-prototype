import { HOW_SCENE_MULTI, HOW_SCENE_MULTI_LEGACY, normalizePackHow } from "@/lib/sim-pack-how";

/** 课包 how ↔ 实体 JSON 操作字段（与 docs conventions.howPackMapping 一致） */

export type EntityOpFields = {
  kind?: string;
  questionType?: string;
  actionType?: string;
  completion?: string;
};

export const PACK_SIM_HOW = [
  "场景点选",
  "拿起工具",
  "持工具点选",
  HOW_SCENE_MULTI,
  HOW_SCENE_MULTI_LEGACY,
  "浮层单选",
  "浮层确认",
] as const;

export type PackSimHow = (typeof PACK_SIM_HOW)[number];

/** 由实体字段推导课包 how */
export function packHowFromEntity(op: EntityOpFields): PackSimHow | "" {
  if (op.kind === "question") {
    if (op.questionType === "scene_select") return HOW_SCENE_MULTI;
    if (op.questionType === "confirm") return "浮层确认";
    if (op.questionType === "choice" || op.questionType === "judge") return "浮层单选";
    return "";
  }
  if (op.kind === "action") {
    if (op.actionType === "hold_tool") return "拿起工具";
    if (op.actionType === "use_tool") return "持工具点选";
    if (op.actionType === "pick") {
      if (op.completion === "all_any_order") return HOW_SCENE_MULTI;
      return "场景点选";
    }
  }
  return "";
}

/** 由课包 how 推导实体 kind 等（导入/校验用） */
export function entityFieldsFromPackHow(how: string): EntityOpFields {
  switch (normalizePackHow(how)) {
    case HOW_SCENE_MULTI:
      return { kind: "question", questionType: "scene_select", completion: "all_any_order" };
    case "浮层单选":
      return { kind: "question", questionType: "choice" };
    case "浮层确认":
      return { kind: "question", questionType: "confirm" };
    case "场景点选":
      return { kind: "action", actionType: "pick", completion: "single" };
    case "拿起工具":
      return { kind: "action", actionType: "hold_tool", completion: "single" };
    case "持工具点选":
      return { kind: "action", actionType: "use_tool", completion: "single" };
    default:
      return {};
  }
}