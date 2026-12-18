import type { PxzStep } from "@/data/pxzAnnual";
import { isFloatChoiceOp } from "@/lib/op-how-map";
import { currentOpIdResolved, resolveOpId, resolveQuizId, type SimRuntimeState } from "@/lib/sim-op-engine";
import type { CourseLesson, CourseSimOp } from "@/types/training";

/** 课包机位编号 → CrusherCanvas view 键 */
export const CAM_ID_TO_VIEW: Record<string, string> = {
  "JWPXZ01001": "tools",
  "JWPXZ01002": "safety",
  "JWPXZ01003": "electrical",
  "JWPXZ01004": "local",
  "JWPXZ01005": "hydraulic",
  "JWPXZ01006": "lube",
  "JWPXZ01007": "overview",
  "JWPXZ01008": "hopper",
  "JWPXZ01009": "discharge",
  JWPXZ02001: "concave-over",
  JWPXZ02002: "concave-layer",
  JWPXZ02003: "concave-pour",
  JWPXZ02004: "concave-gap",
  JWPXZ03001: "beam-top",
  JWPXZ03002: "beam-flange",
  JWPXZ03003: "beam-wood",
  JWPXZ03004: "beam-rim",
};

const LESSON_CAMERA_ZH: Record<string, string> = {
  工装区: "tools",
  控制室侧: "safety",
  高压柜: "electrical",
  就地盘: "local",
  液压站: "hydraulic",
  "润滑与气源": "lube",
  厂区全景: "overview",
  "受料斗 / 腔上": "hopper",
  出料仓: "discharge",
  破碎腔俯视: "concave-over",
  一层衬板作业: "concave-layer",
  浇注侧视: "concave-pour",
  层间间隙: "concave-gap",
  横梁顶部: "beam-top",
  法兰周圈: "beam-flange",
  木垛解体: "beam-wood",
  环衬底部: "beam-rim",
};

export function cameraIdToView(cameraId: string | undefined): string | null {
  if (!cameraId) return null;
  return CAM_ID_TO_VIEW[cameraId] || null;
}

/** 步骤机位：课包 lesson.cameraId / 中文 camera / 第一条操作 */
export function lessonCameraToView(lesson: CourseLesson | undefined): string | null {
  if (!lesson) return null;
  const fromId = cameraIdToView(lesson.cameraId);
  if (fromId) return fromId;
  if (lesson.camera) return LESSON_CAMERA_ZH[lesson.camera] || null;
  return firstOpCameraToView(lesson);
}

/** 进入步骤：第一条操作的机位 */
export function firstOpCameraToView(lesson: CourseLesson | undefined): string | null {
  return cameraIdToView(lesson?.operations?.[0]?.cameraId);
}

function opIndex(lesson: CourseLesson, step: PxzStep, state: SimRuntimeState) {
  const ops = lesson.operations || [];
  const cur = currentOpIdResolved(lesson, step, state);
  if (!cur) return ops.length;
  return ops.findIndex((op, i) => resolveOpId(step.id, op, i) === cur);
}

function viewFromOp(op: CourseSimOp | undefined) {
  return op ? cameraIdToView(op.cameraId) : null;
}

/** 有课包时按步骤/当前 OP / onPass 机位；无则返回 null 走 legacy */
export function viewFromPack(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
): string | null {
  const ops = lesson?.operations;
  if (!ops?.length) return null;
  const idx = opIndex(lesson!, step, state);
  const curOp = idx < ops.length ? ops[idx] : undefined;
  const curView = viewFromOp(curOp);
  if (curView) return curView;

  for (let i = Math.min(idx, ops.length - 1); i >= 0; i--) {
    const v = viewFromOp(ops[i]);
    if (v) return v;
  }

  for (let i = ops.length - 1; i >= 0; i--) {
    const op = ops[i];
    if (!isFloatChoiceOp(op)) continue;
    const qid = resolveQuizId(op, step);
    if (!qid || !state.quizOk[qid]) continue;
    const passCam = op.onPass?.cameraId;
    if (passCam && i < idx) return cameraIdToView(passCam);
  }

  return lessonCameraToView(lesson) || firstOpCameraToView(lesson) || step.view;
}

function nextBeat(step: PxzStep, flags: Record<string, boolean>) {
  return (step.sequence || []).find((b) => !flags[b.flag]) || null;
}

/** 无 pack 时的步骤内切镜（sequence.beat.view、S03/S06 特例） */
export function viewLegacy(step: PxzStep, flags: Record<string, boolean>, quizOk: Record<string, boolean>) {
  const beat = nextBeat(step, flags);
  if (beat?.view) return beat.view;
  if (step.id === "S03") {
    if (!flags.hvLocked) return "electrical";
    if (!flags.ctrlLoop) return "local";
    return "safety";
  }
  if (step.id === "S06") {
    if (!flags.localMode || !quizOk.Q03) return "local";
    return "overview";
  }
  return step.view;
}

export function viewForStep(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
): string {
  const fromPack = viewFromPack(lesson, step, state);
  if (fromPack) return fromPack;
  return viewLegacy(step, state.flags, state.quizOk);
}