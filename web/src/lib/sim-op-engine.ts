import type { PxzMode, PxzStep } from "@/data/pxzAnnual";
import { currentOpId, pxzPickLabel } from "@/data/pxzAnnual";
import { isFloatChoiceOp } from "@/lib/op-how-map";
import { isSceneMultiHow } from "@/lib/sim-pack-how";
import type { CourseLesson, CourseSimOp, CourseSimTarget } from "@/types/training";

/** 单次场景点选 ↔ runtime flag（与 pxzAnnual sequence 一致） */
export const SINGLE_OP_FLAG: Record<string, string> = {
  "S03.OP1": "hvOpen",
  "S03.OP6": "ctrlLoop",
  "S04.OP1": "pumpOff",
  "S04.OP2": "valveClosed",
  "S04.OP3": "hydZero",
  "S04.OP6": "accZero",
  "S06.OP1": "localMode",
  "S06.OP2": "tryStart",
  "S07.OP1": "permitOpen",
  "S08.OP1": "hopperClear",
  "S08.OP2": "cavityClear",
  "S08.OP3": "armClear",
  "S09.OP1": "dischargeClear",
  "S09.OP2": "beltLocked",
  "S10.OP3": "listGen",
};

export const SINGLE_OP_COLLECT: Record<string, string> = {
  "S10.OP1": "MDPXZ01048",
  "S10.OP2": "MDPXZ01049",
};

function s03ToolOpComplete(opId: string, state: SimRuntimeState): boolean {
  switch (opId) {
    case "S03.OP2":
      return state.tool === "TGPXZ01015" || !!state.flags.hvTested;
    case "S03.OP3":
      return !!state.flags.hvTested;
    case "S03.OP4":
      return state.tool === "TGPXZ01017" || !!state.flags.hvLocked;
    case "S03.OP5":
      return !!state.flags.hvLocked;
    default:
      return false;
  }
}

export type SimRuntimeState = {
  collected: string[];
  flags: Record<string, boolean>;
  quizOk: Record<string, boolean>;
  tool: string;
};

export type DockCheckRow = { label: string; done: boolean };

const QUIZ_BY_DONE_PREFIX: [string, string][] = [
  ["Q16", "Q16"],
  ["Q17", "Q17"],
  ["Q02", "Q02"],
  ["Q03", "Q03"],
  ["Q04", "Q04"],
  ["现场题", "Q01"],
];

/** 课程包未填 targets 时的正选 modelId（与 pxzAnnual 场景一致） */
const COLLECT_FALLBACK: Record<string, string[]> = {
  "S02.OP2": ["MDPXZ01011", "MDPXZ01012", "MDPXZ01013"],
  "S05.OP1": ["MDPXZ01026", "MDPXZ01027", "MDPXZ01028"],
  "S06.OP4": ["MDPXZ01031", "MDPXZ01032", "MDPXZ01033", "MDPXZ01034"],
  "S07.OP2": ["MDPXZ01035", "MDPXZ01036"],
  "S07.OP3": ["MDPXZ01038", "MDPXZ01039", "MDPXZ01040", "MDPXZ01041"],
};

export function resolveOpId(stepId: string, op: CourseSimOp, index: number) {
  const order = op.order || index + 1;
  if (op.id && /^S\d+\.OP\d+$/i.test(op.id)) return op.id.toUpperCase();
  return `${stepId}.OP${order}`;
}

export function resolveQuizId(op: CourseSimOp, step: PxzStep): string {
  if (op.quizId) return op.quizId;
  for (const [prefix, qid] of QUIZ_BY_DONE_PREFIX) {
    if (op.doneLabel.includes(prefix)) return qid;
  }
  return step.quiz?.id || "";
}

export function isSceneMultiSelect(op: CourseSimOp) {
  return isSceneMultiHow(op.how);
}

export function resolveTargets(stepId: string, op: CourseSimOp, index: number, step: PxzStep): CourseSimTarget[] {
  if (op.targets?.length) {
    return op.targets.filter((t) => t.modelId) as CourseSimTarget[];
  }
  const opId = resolveOpId(stepId, op, index);
  const ids = COLLECT_FALLBACK[opId];
  if (ids) return ids.map((modelId) => ({ label: pxzPickLabel(modelId), modelId }));
  if (isSceneMultiSelect(op) && step.collect?.length) {
    return step.collect.map((modelId) => ({ label: pxzPickLabel(modelId), modelId }));
  }
  return [];
}

function opPast(stepId: string, ops: CourseSimOp[], opIndex: number, currentId: string | null) {
  if (!currentId) return true;
  const ids = ops.map((o, i) => resolveOpId(stepId, o, i));
  const cur = ids.indexOf(currentId);
  if (cur < 0) return true;
  return opIndex < cur;
}

export function isOpComplete(
  stepId: string,
  op: CourseSimOp,
  opIndex: number,
  step: PxzStep,
  state: SimRuntimeState,
): boolean {
  if (isFloatChoiceOp(op)) {
    const qid = resolveQuizId(op, step);
    return qid ? !!state.quizOk[qid] : false;
  }
  const targets = resolveTargets(stepId, op, opIndex, step);
  if (isSceneMultiSelect(op) && targets.length) {
    if (op.unlockQuizId && !state.quizOk[op.unlockQuizId]) return false;
    return targets.every((t) => t.modelId && state.collected.includes(t.modelId));
  }
  const opId = resolveOpId(stepId, op, opIndex);
  if (stepId === "S03" && (op.how === "拿起工具" || op.how === "持工具点选")) {
    if (s03ToolOpComplete(opId, state)) return true;
  }
  if (opId === "S04.OP4") {
    return !!state.flags.accAsked || !!state.quizOk.Q02;
  }
  if (state.flags[opId]) return true;
  if (op.bindFlag === "listGen") return !!state.flags.listGen && !!state.flags.listConfirm;
  if (op.bindFlag) return !!state.flags[op.bindFlag];
  const flagKey = SINGLE_OP_FLAG[opId];
  if (flagKey === "listGen") return !!state.flags.listGen && !!state.flags.listConfirm;
  /** 年度课无 targets 的回落；有 targets 的新课（定锥）用 flags[opId]，避免 S03–S10 与年度 flag 撞车 */
  if (flagKey && !op.targets?.length) return !!state.flags[flagKey];
  const collectId = SINGLE_OP_COLLECT[opId];
  if (collectId) return state.collected.includes(collectId);
  if (op.how === "拿起工具") {
    const want = op.targets?.[0]?.modelId;
    return !!want && state.tool === want;
  }
  return false;
}

/** 由课包操作链推导当前 OP；无法推导时返回 undefined 走 legacy */
export function currentOpIdFromPack(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
): string | null | undefined {
  const ops = lesson?.operations;
  if (!ops?.length) return undefined;
  if (step.id === "S10" && state.flags.listGen && !state.flags.listConfirm) {
    const genIdx = ops.findIndex((o) => o.bindFlag === "listGen" || o.diagnosisList?.length);
    if (genIdx >= 0) return resolveOpId(step.id, ops[genIdx], genIdx);
  }
  for (let i = 0; i < ops.length; i++) {
    if (!isOpComplete(step.id, ops[i], i, step, state)) {
      return resolveOpId(step.id, ops[i], i);
    }
  }
  return null;
}

export function currentOpIdResolved(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
): string | null {
  const fromPack = currentOpIdFromPack(lesson, step, state);
  if (fromPack !== undefined) return fromPack;
  return currentOpId(step, state.collected, state.flags, state.quizOk, state.tool);
}

/** 右栏「当前步骤」进度行：由课程包 operations 推导 */
export function buildDockChecks(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
  mode: PxzMode,
): DockCheckRow[] {
  const ops = lesson?.operations;
  if (!ops?.length) return legacyDockChecks(step, state);

  const stepId = step.id;
  const currentId = currentOpIdResolved(lesson, step, state);
  const demo = mode === "demo";

  return ops.map((op, i) => {
    const opId = resolveOpId(stepId, op, i);
    const past = opPast(stepId, ops, i, currentId);
    const isCurrent = currentId === opId;
    const multi = isSceneMultiSelect(op);
    const targets = multi ? resolveTargets(stepId, op, i, step) : [];

    let label = op.doneLabel;
    if (multi && targets.length) {
      const n = targets.filter((t) => t.modelId && state.collected.includes(t.modelId)).length;
      if (demo || isCurrent || past) label = `${op.doneLabel} ${n}/${targets.length}`;
    }

    let done = past;
    if (isCurrent) done = isOpComplete(stepId, op, i, step, state);
    return { label, done };
  });
}

/** 课包有 operations 时按操作链判定整步完成 */
export function stepCompleteFromPack(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
): boolean | null {
  const ops = lesson?.operations;
  if (!ops?.length) return null;
  const stepId = step.id;
  return ops.every((op, i) => isOpComplete(stepId, op, i, step, state));
}

export function currentOpGuideFromPack(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
  fallback: (step: PxzStep, collected: string[], flags: Record<string, boolean>, quizOk: Record<string, boolean>, tool: string) => string,
): string {
  const id = currentOpIdResolved(lesson, step, state);
  if (!id) return "";
  const op = lesson?.operations?.find((o, i) => resolveOpId(step.id, o, i) === id);
  if (op?.guide?.trim()) return op.guide.trim();
  return fallback(step, state.collected, state.flags, state.quizOk, state.tool);
}

/** 无课程包操作表时回退（旧硬编码） */
function legacyDockChecks(step: PxzStep, state: SimRuntimeState): DockCheckRow[] {
  const { collected, flags, quizOk } = state;
  if (step.id === "S01") {
    const n = collected.filter((id) => step.collect?.includes(id)).length;
    return [
      { label: `工装核对 ${n}/7`, done: (step.collect || []).every((id) => collected.includes(id)) },
      { label: "现场题", done: !!quizOk.Q01 },
    ];
  }
  if (step.id === "S02") {
    const n = (step.collect || []).filter((id) => collected.includes(id)).length;
    return [
      { label: "Q16 停机要点", done: !!quizOk.Q16 },
      { label: `设备已停确认 ${n}/3`, done: (step.collect || []).every((id) => collected.includes(id)) },
    ];
  }
  if (step.id === "S03") {
    return [
      { label: "主回路（高压柜）", done: !!flags.hvLocked },
      { label: "控制回路（就地盘）", done: !!flags.ctrlLoop },
      { label: "Q17 远程许可", done: !!quizOk.Q17 },
    ];
  }
  if (step.id === "S04") {
    return [
      { label: "停泵", done: !!flags.pumpOff },
      { label: "关截止阀", done: !!flags.valveClosed },
      { label: "泵站泄压", done: !!flags.hydZero },
      { label: "Q02 蓄能器泄压", done: !!quizOk.Q02 },
      { label: "蓄能器回零", done: !!flags.accZero },
    ];
  }
  if (step.id === "S05") {
    return [
      { label: "润滑", done: collected.includes("MDPXZ01026") },
      { label: "干油", done: collected.includes("MDPXZ01027") },
      { label: "气源", done: collected.includes("MDPXZ01028") },
    ];
  }
  if (step.id === "S06") {
    const barriers = step.collect || [];
    const barrierN = barriers.filter((id) => collected.includes(id)).length;
    const barriersDone = barriers.length > 0 && barrierN === barriers.length;
    return [
      { label: "就地模式", done: !!flags.localMode },
      { label: "试启动验能", done: !!flags.tryStart && !!quizOk.Q03 },
      { label: `四角警示牌 ${barrierN}/${barriers.length || 4}`, done: barriersDone },
    ];
  }
  if (step.id === "S07") {
    const permits = ["MDPXZ01035", "MDPXZ01036"].every((id) => collected.includes(id));
    const ppe = ["MDPXZ01038", "MDPXZ01039", "MDPXZ01040", "MDPXZ01041"].every((id) => collected.includes(id));
    return [
      { label: "许可箱", done: !!flags.permitOpen },
      { label: "作业许可", done: permits },
      { label: "PPE", done: ppe },
    ];
  }
  if (step.id === "S08") {
    return [
      { label: "受料斗清料", done: !!flags.hopperClear },
      { label: "腔内清料", done: !!flags.cavityClear },
      { label: "臂衬板清料", done: !!flags.armClear },
    ];
  }
  if (step.id === "S09") {
    return [
      { label: "出料仓清料", done: !!flags.dischargeClear },
      { label: "皮带锁定", done: !!flags.beltLocked },
    ];
  }
  if (step.id === "S10") {
    return [
      { label: "查看衬板", done: collected.includes("MDPXZ01048") },
      { label: "油样", done: collected.includes("MDPXZ01049") },
      { label: "生成清单", done: !!flags.listGen },
      { label: "诊断清单", done: !!flags.listConfirm },
      { label: "Q04 衬板处置", done: !!quizOk.Q04 },
    ];
  }
  return [{ label: "后续步骤稍后接入", done: false }];
}

/** 右栏「当前持有」：仅拿起工具 / 持工具点选当前操作时出现 */
export function showCurrentHeldDock(op: CourseSimOp | undefined): boolean {
  return op?.how === "拿起工具" || op?.how === "持工具点选";
}

/** 拿起工具：本操作点选正确后才显示工具名；持工具点选：已持 requireToolId 才显示 */
export function currentHeldDockText(
  lesson: CourseLesson | undefined,
  step: PxzStep,
  state: SimRuntimeState,
  labelFor: (modelId: string) => string,
): { show: boolean; text: string } {
  const ops = lesson?.operations;
  if (!ops?.length) return { show: false, text: "" };
  const cur = currentOpIdResolved(lesson, step, state);
  if (!cur) return { show: false, text: "" };
  const idx = ops.findIndex((op, i) => resolveOpId(step.id, op, i) === cur);
  if (idx < 0) return { show: false, text: "" };
  const op = ops[idx];
  if (!showCurrentHeldDock(op)) return { show: false, text: "" };
  const opId = resolveOpId(step.id, op, idx);
  if (op.how === "拿起工具") {
    const want = op.targets?.[0]?.modelId?.trim();
    if (!want) return { show: true, text: "未拿起" };
    if (state.flags[opId]) return { show: true, text: labelFor(want) };
    return { show: true, text: "未拿起" };
  }
  const need = op.requireToolId?.trim();
  if (!need || state.tool !== need) return { show: true, text: "未拿起" };
  return { show: true, text: labelFor(need) };
}