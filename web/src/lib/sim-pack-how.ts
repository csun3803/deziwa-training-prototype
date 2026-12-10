/** 课包操作类型 how：展示名与历史别名 */

export const HOW_SCENE_MULTI = "场景多选题";
export const HOW_SCENE_MULTI_LEGACY = "场景点选题";

export function normalizePackHow(how: string | undefined): string {
  if (!how) return "场景点选";
  if (how === HOW_SCENE_MULTI_LEGACY) return HOW_SCENE_MULTI;
  if (how === "浮层确认") return "场景点选";
  return how;
}

export function isSceneMultiHow(how: string | undefined) {
  return how === HOW_SCENE_MULTI || how === HOW_SCENE_MULTI_LEGACY;
}