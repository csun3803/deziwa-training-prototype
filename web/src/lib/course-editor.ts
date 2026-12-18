import { COURSE_PACKS, QUIZ } from "@/data/seed";
import { PXZ_ANNUAL_PACK } from "@/data/pxzAnnualPack";
import { PXZ_CONCAVE_PACK } from "@/data/pxzConcavePack";
import { PXZ_BEAM_PACK } from "@/data/pxzBeamPack";
import { PXZ_SHAFT_PACK } from "@/data/pxzShaftPack";
import {
  PXZ_CAMERA_MASTER,
  PXZ_MODEL_MASTER,
  applyPackPipelineIds,
  packContainsLegacyIds,
} from "@/data/pxzPipelineIds";
import { PXZ_CONCAVE_CAMERA_MASTER, PXZ_CONCAVE_MODEL_MASTER } from "@/data/pxzConcavePipelineIds";
import { PXZ_BEAM_CAMERA_MASTER, PXZ_BEAM_MODEL_MASTER } from "@/data/pxzBeamPipelineIds";
import { PXZ_SHAFT_CAMERA_MASTER, PXZ_SHAFT_MODEL_MASTER } from "@/data/pxzShaftPipelineIds";
import { PXZ_PHASE_QUIZ_SEEDS } from "@/data/pxzPhaseQuizzes";
import { PXZ_CONCAVE_PHASE_QUIZ_SEEDS } from "@/data/pxzConcavePhaseQuizzes";
import { PXZ_BEAM_PHASE_QUIZ_SEEDS } from "@/data/pxzBeamPhaseQuizzes";
import { PXZ_SHAFT_PHASE_QUIZ_SEEDS } from "@/data/pxzShaftPhaseQuizzes";
import { clone, nowStamp, uid } from "@/lib/clone";
import {
  applyQuestionType,
  defaultOptionsForType,
  judgeOptionsCopy,
  normalizeJudgeAnswer,
  type QuestionDraft,
} from "@/lib/question-bank";
import { packHowFromEntity } from "@/lib/op-how-map";
import { isSceneMultiSelect } from "@/lib/sim-op-engine";
import { HOW_SCENE_MULTI, isSceneMultiHow, normalizePackHow } from "@/lib/sim-pack-how";
import type {
  CheckListStyle,
  CourseCheckList,
  CourseCameraEntry,
  CourseLesson,
  CourseLessonSceneProps,
  CourseModelEntry,
  CoursePack,
  CourseSimOp,
  CourseSimTarget,
  PersonTask,
  PlanInstance,
  Question,
  CourseQuizRec,
  TeachCourse,
  TeachCourseVersion,
  TeachQuiz,
  TeachQuizLive,
  TeachQuizQuestion,
  TrainingData,
} from "@/types/training";

export const SIM_CAMERAS = [
  "工装区",
  "控制室侧",
  "高压柜",
  "就地盘",
  "液压站",
  "润滑与气源",
  "厂区全景",
  "受料斗 / 腔上",
  "出料仓",
];

export const SIM_HOW = ["场景点选", "拿起工具", "持工具点选", HOW_SCENE_MULTI, "浮层单选"];

/** 操作表「类型」列：与实体 md/xlsx 一致，JSON 仍用 kind=question + questionType */
export function simOpKindFromHow(how: string): string {
  if (isSceneMultiHow(how)) return "三维选择题";
  if (how === "浮层单选") return "浮层选择题";
  return "具体操作";
}

export const SIM_COMPLETION = ["点一次即可", "乱序点齐"];

export const SIM_CHECK_LIST_STYLES: { id: CheckListStyle; label: string }[] = [
  { id: "named", label: "逐项名称" },
  { id: "progress", label: "仅进度" },
  { id: "off", label: "不显示" },
];

export const SIM_CAMERA_OPTIONS: { label: string; id: string }[] = PXZ_CAMERA_MASTER.map((c) => ({
  label: c.label,
  id: c.cameraId,
}));

export function cameraLabelToId(label: string | undefined) {
  return SIM_CAMERA_OPTIONS.find((c) => c.label === label)?.id;
}

export function cameraIdToLabel(id: string | undefined, pack?: CoursePack) {
  if (!id) return undefined;
  const fromPack = pack?.cameras?.find((c) => c.cameraId === id)?.label;
  if (fromPack) return fromPack;
  return SIM_CAMERA_OPTIONS.find((c) => c.id === id)?.label;
}

/** 步骤/操作机位下拉：优先课包机位清单 */
export function packCamerasForOptions(pack: CoursePack | undefined): { label: string; id: string }[] {
  if (pack?.cameras?.length) {
    return pack.cameras.map((c) => ({ label: c.label, id: c.cameraId }));
  }
  return SIM_CAMERA_OPTIONS;
}

/** 遗留 JW001 或 v2 JWPXZ01001 */
export const CONVENTIONAL_CAMERA_ID = /^(JW\d{3}|JWPXZ\d{5})$/i;
/** 遗留 MD001 或 v2 MDPXZ01001 */
export const CONVENTIONAL_MODEL_ID = /^(MD|GF|TG)(\d{3}|PXZ\d{5})$/i;

export function nextPackCameraId(pack: CoursePack | undefined) {
  const used = new Set((pack?.cameras || []).map((c) => c.cameraId));
  SIM_CAMERA_OPTIONS.forEach((c) => used.add(c.id));
  for (let i = 1; i < 1000; i++) {
    const id = `JW${String(i).padStart(3, "0")}`;
    if (!used.has(id)) return id;
  }
  return "JW999";
}

export function nextPackModelId(pack: CoursePack | undefined, series: "MD" | "GF" | "TG" = "MD") {
  const used = new Set((pack?.models || []).map((m) => m.modelId));
  for (let i = 1; i < 1000; i++) {
    const id = `${series}${String(i).padStart(3, "0")}`;
    if (!used.has(id)) return id;
  }
  return `${series}999`;
}

export const SIM_SCENE_PROP_OPTS: { key: keyof CourseLessonSceneProps; label: string }[] = [
  { key: "showToolsPallet", label: "工装托盘" },
  { key: "showStopConfirm", label: "停机确认体" },
  { key: "showIsoTools", label: "隔离工具台" },
  { key: "showPermit", label: "许可与 PPE" },
  { key: "showHopperClear", label: "上部清料" },
  { key: "showDischarge", label: "出料仓清料" },
  { key: "showDiagnose", label: "诊断层" },
];

export const SIM_SCENE_REVEAL_OPTS = [
  { id: "", label: "无" },
  { id: "toolsPallet", label: "工装托盘" },
  { id: "stopConfirm", label: "停机确认体" },
] as const;

export function formatDiagnosisList(rows?: { id: string; label: string }[]) {
  return (rows || []).map((r) => (r.id ? `${r.label}|${r.id}` : r.label)).join("\n");
}

export function parseDiagnosisList(text: string): { id: string; label: string }[] | undefined {
  const rows = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, i) => {
      const cut = line.indexOf("|");
      if (cut < 0) return { id: `row-${i + 1}`, label: line };
      const label = line.slice(0, cut).trim();
      const id = line.slice(cut + 1).trim() || `row-${i + 1}`;
      return { id, label };
    })
    .filter((r) => r.label);
  return rows.length ? rows : undefined;
}

export function scenePropsFromFlags(flags: CourseLessonSceneProps): CourseLessonSceneProps | undefined {
  const next: CourseLessonSceneProps = {};
  let any = false;
  SIM_SCENE_PROP_OPTS.forEach(({ key }) => {
    if (flags[key]) {
      next[key] = true;
      any = true;
    }
  });
  return any ? next : undefined;
}

export function sanitizeSimOp(raw: CourseSimOp): CourseSimOp {
  const how = normalizePackHow(raw.how);
  const op: CourseSimOp = {
    id: raw.id,
    order: raw.order,
    doneLabel: (raw.doneLabel || "").trim(),
    kind: simOpKindFromHow(how),
    how,
    guide: raw.guide || "",
    clipNote: raw.clipNote || "",
  };
  if (raw.brief?.trim()) op.brief = raw.brief.trim();
  if (raw.cameraId) op.cameraId = raw.cameraId;
  if (raw.clipId?.trim()) op.clipId = raw.clipId.trim();
  const pickish = how === "场景点选" || isSceneMultiHow(how) || how === "拿起工具" || how === "持工具点选";
  if (pickish && raw.targets?.length) op.targets = raw.targets.map((t) => ({ ...t }));
  if (how === "场景点选" && raw.diagnosisList?.length) op.diagnosisList = raw.diagnosisList.map((r) => ({ ...r }));
  if (how === "场景点选" && raw.diagnosisDwellSec && raw.diagnosisDwellSec > 0) {
    op.diagnosisDwellSec = raw.diagnosisDwellSec;
  }
  if (how === "场景点选" && raw.stem?.trim()) op.stem = raw.stem.trim();
  if (how === "场景点选" && raw.confirmLabel?.trim()) op.confirmLabel = raw.confirmLabel.trim();
  if (
    (isSceneMultiHow(how) || how === "拿起工具" || how === "场景点选" || how === "持工具点选") &&
    raw.distractors?.length
  ) {
    op.distractors = raw.distractors.map((t) => ({ ...t }));
  }
  if (isSceneMultiHow(how)) {
    if (raw.unlockQuizId) op.unlockQuizId = raw.unlockQuizId;
    if (raw.sceneReveal) op.sceneReveal = raw.sceneReveal;
    const legacyOff = (raw as CourseSimOp & { demoCheckList?: boolean }).demoCheckList === false;
    if (legacyOff) {
      op.checkList = normalizeCheckList({ demo: "progress", practice: raw.checkList?.practice || "progress" });
    } else if (raw.checkList) {
      op.checkList = normalizeCheckList(raw.checkList);
    }
  }
  if (how !== "浮层单选" && raw.prompt) op.prompt = raw.prompt;
  if (how === "场景点选" || how === "持工具点选") {
    if (raw.bindFlag) op.bindFlag = raw.bindFlag;
  }
  if (how === "持工具点选" && raw.requireToolId) op.requireToolId = raw.requireToolId;
  if (how === "浮层单选") {
    if (raw.stem) op.stem = raw.stem;
    if (raw.options) op.options = raw.options;
    if (raw.answer !== undefined) op.answer = raw.answer;
    if (raw.explain) op.explain = raw.explain;
    if (raw.quizId) op.quizId = raw.quizId;
    if (raw.onPass) op.onPass = { ...raw.onPass };
    if (raw.examVeto) op.examVeto = true;
  }
  return op;
}

export function validateSimOp(op: CourseSimOp): string | null {
  const name = op.doneLabel.trim() || "未命名操作";
  if (!op.id?.trim()) return `${name}：请填写操作编号。`;
  if (!op.doneLabel.trim()) return "请填写操作名称。";
  if (isSceneMultiHow(op.how)) {
    if ((op.targets?.length || 0) < 2) return `${name}：场景多选题正选至少两个。`;
  }
  if (op.how === "场景点选" || op.how === "拿起工具" || op.how === "持工具点选") {
    if (!op.targets?.[0]?.label && !op.targets?.[0]?.modelId) return `${name}：请勾选正选对象。`;
  }
  if (op.how === "持工具点选" && !op.requireToolId?.trim()) return `${name}：请选择须持工具。`;
  if (op.how === "浮层单选") {
    if (!op.stem?.trim()) return `${name}：请填写题干。`;
    if ((op.options || []).filter((o) => o.trim()).length < 2) return `${name}：至少填写两个选项。`;
  }
  return null;
}

export function validateSopLesson(input: { title: string; operations: CourseSimOp[] }): string | null {
  if (!input.title.trim()) return "请填写步骤名称。";
  const seenIds = new Set<string>();
  for (const op of input.operations) {
    const err = validateSimOp(op);
    if (err) return err;
    const oid = op.id.trim();
    if (seenIds.has(oid)) return `${nameFromOp(op)}：操作编号与本步其它操作重复。`;
    seenIds.add(oid);
  }
  return null;
}

function nameFromOp(op: CourseSimOp) {
  return op.doneLabel.trim() || op.id.trim() || "未命名操作";
}

export function nextSimPhaseId(pack: CoursePack) {
  const used = new Set(pack.sections.map((s) => s.phaseId).filter(Boolean));
  for (let i = 1; i < 100; i++) {
    const id = `P${String(i).padStart(2, "0")}`;
    if (!used.has(id)) return id;
  }
  return "P99";
}

export function hasSceneSelectOp(ops: CourseSimOp[] | undefined) {
  return (ops || []).some((o) => isSceneMultiHow(o.how));
}

export function packLessonByStep(pack: CoursePack | undefined, stepId: string): CourseLesson | undefined {
  return findPackLessonLoc(pack, stepId)?.lesson;
}

export function findPackLessonLoc(pack: CoursePack | undefined, stepId: string) {
  if (!pack) return null;
  const key = stepId.trim();
  if (!key) return null;
  for (let si = 0; si < pack.sections.length; si++) {
    const lessons = pack.sections[si].lessons;
    for (let li = 0; li < lessons.length; li++) {
      const lesson = lessons[li];
      if (lesson.stepId === key || lesson.no === key) return { si, li, lesson };
    }
  }
  return null;
}

export function packStepIdTaken(pack: CoursePack | undefined, stepId: string, skipSi?: number, skipLi?: number) {
  const id = stepId.trim();
  if (!id || !pack) return false;
  for (let si = 0; si < pack.sections.length; si++) {
    for (let li = 0; li < pack.sections[si].lessons.length; li++) {
      if (si === skipSi && li === skipLi) continue;
      const les = pack.sections[si].lessons[li];
      if (les.stepId === id) return true;
    }
  }
  return false;
}

export function packPhaseIdTaken(pack: CoursePack | undefined, phaseId: string, skipSi?: number) {
  const id = phaseId.trim();
  if (!id || !pack) return false;
  return pack.sections.some((s, si) => si !== skipSi && s.phaseId === id);
}

export function renameLessonStepId(pack: CoursePack, si: number, li: number, stepId: string) {
  const les = pack.sections[si]?.lessons[li];
  if (!les) return false;
  const next = stepId.trim();
  if (!next) return false;
  const old = les.stepId || "";
  if (next === old) return true;
  if (packStepIdTaken(pack, next, si, li)) return false;
  les.stepId = next;
  (les.operations || []).forEach((op) => {
    if (old && op.id?.startsWith(`${old}.`)) op.id = op.id.replace(`${old}.`, `${next}.`);
    else if (op.order) op.id = `${next}.OP${op.order}`;
  });
  return true;
}

/** 场景点选题右栏逐项清单标题（全课统一，不按步骤改文案） */
export const SCENE_CHECK_LIST_TITLE = "点选清单";

export function sceneCheckListTitle(_list?: CourseCheckList): string {
  return SCENE_CHECK_LIST_TITLE;
}

export function normalizeCheckList(list?: CourseCheckList): CourseCheckList | undefined {
  if (!list) return undefined;
  if (list.demo === "off" && list.practice === "off") return undefined;
  return { title: "点选清单", demo: list.demo, practice: list.practice };
}

export function checkListStyleOf(list: CourseCheckList | undefined, mode: "demo" | "practice" | "exam"): CheckListStyle {
  if (!list) return "off";
  if (mode === "demo") return list.demo;
  return list.practice;
}

/** 点选清单：仅当前操作为场景多选 */
export function opDemoCheckListOn(op: CourseSimOp | undefined, mode: "demo" | "practice" | "exam"): boolean {
  return sceneCheckListStyle(op, mode) === "named";
}

const DEFAULT_SCENE_CHECK_LIST: CourseCheckList = { demo: "named", practice: "progress" };

/** 场景多选右栏清单：演示逐项名称；练习/考核 progress 为点一项清单出现一项；可由操作 checkList 覆盖 */
export function sceneCheckListStyle(
  op: CourseSimOp | undefined,
  mode: "demo" | "practice" | "exam",
): CheckListStyle {
  if (!op || !isSceneMultiHow(op.how)) return "off";
  const list = op.checkList || DEFAULT_SCENE_CHECK_LIST;
  return mode === "demo" ? list.demo : list.practice;
}

type LegacyLesson = CourseLesson & {
  camera?: string;
  cameraId?: string;
  checkList?: CourseCheckList;
  implStatus?: string;
};
type LegacyOp = CourseSimOp & { demoCheckList?: boolean; implCatalog?: boolean };

/** 步骤去掉默认机位、点选清单、实现状态；机位与清单归操作 */
export function flattenLessonPackFields(pack: CoursePack) {
  pack.sections.forEach((sec) => {
    sec.lessons.forEach((rawLes) => {
      const les = rawLes as LegacyLesson;
      const ops = (les.operations || []) as LegacyOp[];
      const first = ops[0];
      if (first && !first.cameraId && les.cameraId) first.cameraId = les.cameraId;
      const stepList = les.checkList;
      ops.forEach((op) => {
        if (isSceneMultiHow(op.how)) {
          if (op.demoCheckList === false) {
            op.checkList = normalizeCheckList({
              demo: "progress",
              practice: op.checkList?.practice || stepList?.practice || "progress",
            });
          } else if (!op.checkList && stepList) {
            op.checkList = normalizeCheckList(stepList);
          }
        } else {
          delete op.checkList;
        }
        delete op.demoCheckList;
        delete op.implCatalog;
      });
      delete les.cameraId;
      delete les.camera;
      delete les.checkList;
      delete les.implStatus;
    });
  });
}

export function sceneCheckListRows(
  op: CourseSimOp | undefined,
  style: CheckListStyle,
  collected: string[],
): CourseSimTarget[] {
  if (!op?.targets?.length || style === "off") return [];
  if (style === "named") return op.targets;
  return op.targets.filter((t) => t.modelId && collected.includes(t.modelId));
}

export function namedCheckTargets(lesson: CourseLesson | undefined): CourseSimTarget[] {
  if (!lesson?.operations?.length) return [];
  const merged: CourseSimTarget[] = [];
  lesson.operations.forEach((o) => {
    if (!isSceneMultiSelect(o)) return;
    (o.targets || []).forEach((t) => {
      if (!t.modelId) return;
      if (!merged.some((x) => x.modelId === t.modelId)) merged.push(t);
    });
  });
  if (merged.length) return merged;
  const op = lesson.operations.find((o) => (o.targets || []).length > 0);
  return op?.targets || [];
}

export function formatSimTargets(targets?: CourseSimTarget[]): string {
  return (targets || []).map((t) => (t.modelId ? `${t.label}|${t.modelId}` : t.label)).join("\n");
}

export function parseSimTargets(text: string): CourseSimTarget[] | undefined {
  const rows = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const cut = line.indexOf("|");
      if (cut < 0) return { label: line };
      const label = line.slice(0, cut).trim();
      const modelId = line.slice(cut + 1).trim();
      return modelId ? { label, modelId } : { label };
    });
  return rows.length ? rows : undefined;
}

export function simTargetKey(t: CourseSimTarget) {
  return t.modelId || t.label;
}

/** 操作列表排序号：步骤编号 + 操作序，如 1.2.3 */
export function simOpSortNo(lessonNo: string, order: number) {
  return `${lessonNo}.${order}`;
}

export function packOpIdTaken(lesson: CourseLesson | undefined, opId: string, skipIndex?: number) {
  const id = opId.trim();
  if (!id || !lesson?.operations?.length) return false;
  return lesson.operations.some((op, i) => i !== skipIndex && op.id === id);
}

export function collectCameraIdsFromPack(pack: CoursePack | undefined): string[] {
  const set = new Set<string>();
  pack?.sections.forEach((sec) =>
    sec.lessons.forEach((les) => {
      les.operations?.forEach((op) => {
        if (op.cameraId) set.add(op.cameraId);
        if (op.onPass?.cameraId) set.add(op.onPass.cameraId);
      });
    }),
  );
  return [...set].sort((a, b) => a.localeCompare(b));
}

/** 本课三维应显示的 modelId：正选、干扰、持工具、答对后显露 */
export function collectCourseSceneModelIds(pack: CoursePack | undefined): string[] {
  const set = new Set<string>();
  const touch = (modelId?: string) => {
    const id = modelId?.trim();
    if (id) set.add(id);
  };
  pack?.sections.forEach((sec) =>
    sec.lessons.forEach((les) =>
      les.operations?.forEach((op) => {
        op.targets?.forEach((t) => touch(t.modelId));
        op.distractors?.forEach((t) => touch(t.modelId));
        touch(op.requireToolId);
        op.onPass?.revealModelIds?.forEach(touch);
      }),
    ),
  );
  return [...set];
}

/** 课包步骤/操作里出现过的 modelId（含 requireToolId） */
export function collectModelEntriesFromPack(pack: CoursePack | undefined): CourseModelEntry[] {
  const map = new Map<string, CourseModelEntry>();
  const touch = (modelId?: string, label?: string) => {
    const id = modelId?.trim();
    if (!id) return;
    const name = label?.trim();
    const prev = map.get(id);
    if (!prev) {
      map.set(id, { modelId: id, label: name || id });
      return;
    }
    if (name && (prev.label === id || !prev.label)) prev.label = name;
  };
  pack?.sections.forEach((sec) =>
    sec.lessons.forEach((les) =>
      les.operations?.forEach((op) => {
        op.targets?.forEach((t) => touch(t.modelId, t.label));
        op.distractors?.forEach((t) => touch(t.modelId, t.label));
        touch(op.requireToolId);
      }),
    ),
  );
  return [...map.values()].sort((a, b) => a.modelId.localeCompare(b.modelId));
}

/** 按课包实际引用重建 cameras / models；meta 用于名称、备注、viewKey */
export function rebuildPackCatalog(
  pack: CoursePack,
  cameraMeta: CourseCameraEntry[] = [],
  modelMeta: CourseModelEntry[] = [],
) {
  const camMeta = new Map(cameraMeta.map((c) => [c.cameraId, c]));
  const modMeta = new Map(modelMeta.map((m) => [m.modelId, m]));
  pack.cameras = collectCameraIdsFromPack(pack).map((cameraId) => {
    const hit = camMeta.get(cameraId);
    if (hit) return { cameraId: hit.cameraId, label: hit.label, note: hit.note, viewKey: hit.viewKey };
    return { cameraId, label: cameraIdToLabel(cameraId) || cameraId };
  });
  pack.models = collectModelEntriesFromPack(pack).map((row) => {
    const hit = modMeta.get(row.modelId);
    return {
      modelId: row.modelId,
      label: hit?.label || row.label,
      note: hit?.note,
    };
  });
}

export function packModelsForCatalog(pack: CoursePack | undefined): CourseSimTarget[] {
  return (pack?.models || []).map((m) => ({ label: m.label, modelId: m.modelId }));
}

/** 课包内已用过的正选/干扰项，供操作编辑下拉多选 */
export function simTargetCatalogFromPack(pack: CoursePack | undefined): CourseSimTarget[] {
  const map = new Map<string, CourseSimTarget>();
  const add = (t: CourseSimTarget | undefined) => {
    if (!t?.label && !t?.modelId) return;
    const key = simTargetKey(t);
    if (!map.has(key)) map.set(key, { label: t.label, modelId: t.modelId });
  };
  packModelsForCatalog(pack).forEach(add);
  pack?.sections.forEach((sec) =>
    sec.lessons.forEach((les) =>
      les.operations?.forEach((op) => {
        op.targets?.forEach(add);
        op.distractors?.forEach(add);
      }),
    ),
  );
  if (!map.size) {
    PXZ_ANNUAL_PACK.sections.forEach((sec) =>
      sec.lessons.forEach((les) =>
        les.operations?.forEach((op) => {
          op.targets?.forEach(add);
          op.distractors?.forEach(add);
        }),
      ),
    );
  }
  return [...map.values()].sort((a, b) => a.label.localeCompare(b.label, "zh"));
}

/** 阶段弹窗绑定随堂测时，同步卷的 phaseId（运行时用 phaseQuizOf 读该字段） */
export function syncPhaseQuizBinding(
  course: TeachCourse,
  phaseId: string | undefined,
  quizId: string | undefined,
  prevQuizId?: string,
) {
  const quizzes = course.quizzes;
  if (!quizzes?.length || !phaseId) return;
  if (prevQuizId && prevQuizId !== quizId) {
    const prev = quizzes.find((q) => q.id === prevQuizId);
    if (prev?.phaseId === phaseId) prev.phaseId = undefined;
  }
  quizzes.forEach((q) => {
    if (q.kind === "sim") return;
    if (q.phaseId === phaseId && q.id !== quizId) q.phaseId = undefined;
  });
  if (quizId) {
    const hit = quizzes.find((x) => x.id === quizId);
    if (hit && hit.kind !== "sim") hit.phaseId = phaseId;
  }
}

export function nextSimStepId(pack: CoursePack) {
  const used = new Set(
    pack.sections.flatMap((s) => s.lessons.map((l) => l.stepId || (/^S\d+$/i.test(l.no) ? l.no.toUpperCase() : ""))).filter(Boolean),
  );
  for (let i = 1; i < 100; i++) {
    const id = `S${String(i).padStart(2, "0")}`;
    if (!used.has(id)) return id;
  }
  return "S99";
}

/** 操作 UE 片段 ID，与实体 JSON clipId 一致（如 clip.pxz-annual.s01.op1） */
export function clipIdForOpId(opId: string): string | undefined {
  const m = /^S(\d+)\.OP(\d+)$/i.exec(opId.trim());
  if (!m) return undefined;
  return `clip.pxz-annual.s${m[1]}.op${m[2]}`;
}

export function blankSimOp(order: number): CourseSimOp {
  return {
    id: `OP${order}`,
    order,
    doneLabel: "",
    kind: "具体操作",
    how: "场景点选",
    guide: "",
    clipNote: "",
  };
}

export function migratePxzAnnualPack(c: TeachCourse) {
  if (c.id !== "pxz-annual") return;
  const hasS10 = c.pack?.sections.some((s) => s.lessons.some((l) => l.stepId === "S10" || l.title.includes("诊断")));
  const hasOps = c.pack?.sections.some((s) => s.lessons.some((l) => (l.operations || []).length > 0));
  if (!hasS10 || !hasOps) {
    const files = c.pack?.files?.length ? c.pack.files : PXZ_ANNUAL_PACK.files;
    c.pack = JSON.parse(JSON.stringify(PXZ_ANNUAL_PACK)) as CoursePack;
    c.pack.files = files;
    syncChaptersFromPack(c);
    rebuildPackCatalog(c.pack, PXZ_CAMERA_MASTER, PXZ_MODEL_MASTER);
    return;
  }
  if (c.pack && packContainsLegacyIds(c.pack)) {
    c.pack = applyPackPipelineIds(c.pack);
  }
  if (c.pack && !c.pack.scoring) {
    c.pack.scoring = JSON.parse(JSON.stringify(PXZ_ANNUAL_PACK.scoring || {}));
  } else if (c.pack?.scoring && c.pack.scoring.practicePassLine == null) {
    c.pack.scoring.practicePassLine = PXZ_ANNUAL_PACK.scoring?.practicePassLine ?? 0;
  }
  c.pack?.sections.forEach((s, i) => {
    const src = PXZ_ANNUAL_PACK.sections[i];
    if (!src) return;
    if (!s.phaseId) s.phaseId = src.phaseId;
    if (!s.quizId) s.quizId = src.quizId;
    s.lessons.forEach((les) => {
      (les.operations || []).forEach((op) => {
        if (
          op.how &&
          (op.kind === "题目" ||
            op.kind === "浮层题" ||
            op.kind === "三维题" ||
            op.kind === "具体操作" ||
            !op.kind)
        ) {
          op.kind = simOpKindFromHow(op.how);
        }
      });
    });
    s.lessons.forEach((les, j) => {
      const srcLes = src.lessons[j];
      if (!srcLes) return;
      if (!les.sceneProps && srcLes.sceneProps) les.sceneProps = { ...srcLes.sceneProps };
      (les.operations || []).forEach((op, k) => {
        const srcOp = srcLes.operations?.[k];
        if (srcOp?.targets?.length && !op.targets?.length) {
          op.targets = srcOp.targets.map((t) => ({ ...t }));
        }
        if (srcOp?.quizId && !op.quizId) op.quizId = srcOp.quizId;
        if (srcOp?.unlockQuizId && !op.unlockQuizId) op.unlockQuizId = srcOp.unlockQuizId;
        if (srcOp?.sceneReveal && !op.sceneReveal) op.sceneReveal = srcOp.sceneReveal;
        if (srcOp?.prompt && !op.prompt) op.prompt = srcOp.prompt;
        if (srcOp?.distractors?.length && !op.distractors?.length) {
          op.distractors = srcOp.distractors.map((t) => ({ ...t }));
        }
        if (srcOp?.bindFlag && !op.bindFlag) op.bindFlag = srcOp.bindFlag;
        if (srcOp?.requireToolId && !op.requireToolId) op.requireToolId = srcOp.requireToolId;
        if (srcOp?.diagnosisList?.length && !op.diagnosisList?.length) {
          op.diagnosisList = srcOp.diagnosisList.map((r) => ({ ...r }));
        }
        if (srcOp?.confirmLabel && !op.confirmLabel) op.confirmLabel = srcOp.confirmLabel;
        if (srcOp?.onPass && !op.onPass) op.onPass = { ...srcOp.onPass };
        if (srcOp?.cameraId && !op.cameraId) op.cameraId = srcOp.cameraId;
        if (srcOp?.checkList && !op.checkList) op.checkList = normalizeCheckList(srcOp.checkList);
        if (srcOp?.clipId && !op.clipId) op.clipId = srcOp.clipId;
        if (!op.clipId) {
          const derived = clipIdForOpId(op.id || srcOp?.id || "");
          if (derived) op.clipId = derived;
        }
        if (srcOp?.id && /^S\d+\.OP\d+$/i.test(srcOp.id)) {
          const cur = op.id || "";
          if (!/^S\d+\.OP\d+$/i.test(cur)) op.id = srcOp.id;
        }
      });
    });
  });
  if (c.pack) {
    flattenLessonPackFields(c.pack);
    rebuildPackCatalog(c.pack, PXZ_CAMERA_MASTER, PXZ_MODEL_MASTER);
  }
}

/** 实体 JSON 导入的课包可能只有 kind/questionType，补全 how/kind 供仿真引擎识别 */
export function hydratePackHowFromEntity(pack: CoursePack) {
  pack.sections.forEach((sec) => {
    sec.lessons.forEach((les) => {
      (les.operations || []).forEach((op) => {
        if (!op.how?.trim()) {
          const how = packHowFromEntity(op);
          if (how) op.how = how;
        }
        const how = op.how?.trim();
        if (how && (op.kind === "question" || op.kind === "action" || op.kind === "题目" || !op.kind)) {
          op.kind = simOpKindFromHow(how);
        }
      });
    });
  });
}

export function migratePxzConcavePack(c: TeachCourse) {
  if (c.id !== "pxz-concave") return;
  c.pack = JSON.parse(JSON.stringify(PXZ_CONCAVE_PACK)) as CoursePack;
  syncChaptersFromPack(c);
  hydratePackHowFromEntity(c.pack);
  flattenLessonPackFields(c.pack);
  rebuildPackCatalog(c.pack, PXZ_CONCAVE_CAMERA_MASTER, PXZ_CONCAVE_MODEL_MASTER);
}

export function migratePxzBeamPack(c: TeachCourse) {
  if (c.id !== "pxz-beam") return;
  c.pack = JSON.parse(JSON.stringify(PXZ_BEAM_PACK)) as CoursePack;
  syncChaptersFromPack(c);
  hydratePackHowFromEntity(c.pack);
  flattenLessonPackFields(c.pack);
  rebuildPackCatalog(c.pack, PXZ_BEAM_CAMERA_MASTER, PXZ_BEAM_MODEL_MASTER);
}

export function migratePxzShaftPack(c: TeachCourse) {
  if (c.id !== "pxz-shaft") return;
  c.pack = JSON.parse(JSON.stringify(PXZ_SHAFT_PACK)) as CoursePack;
  syncChaptersFromPack(c);
  hydratePackHowFromEntity(c.pack);
  flattenLessonPackFields(c.pack);
  rebuildPackCatalog(c.pack, PXZ_SHAFT_CAMERA_MASTER, PXZ_SHAFT_MODEL_MASTER);
}

export function migratePxzAnnualQuizzes(c: TeachCourse, data?: TrainingData) {
  if (c.id !== "pxz-annual") return;
  let list = c.quizzes || [];
  list = list.filter((q) => {
    if (q.kind === "sim" || q.phaseId) return true;
    if (PXZ_PHASE_QUIZ_SEEDS.some((s) => s.id === q.id)) return true;
    return !/^pxz-annual-q\d+$/.test(q.id);
  });
  const seedIds = new Set(PXZ_PHASE_QUIZ_SEEDS.map((s) => s.id));
  list = list.filter((q) => !q.phaseId || seedIds.has(q.id));
  PXZ_PHASE_QUIZ_SEEDS.forEach((seed) => {
    const i = list.findIndex((q) => q.id === seed.id);
    const snap = JSON.parse(JSON.stringify(seed)) as TeachQuiz;
    if (i < 0) {
      list.push(snap);
      return;
    }
    if (!list[i].phaseId) list[i].phaseId = seed.phaseId;
    const changed = JSON.stringify(list[i].questions) !== JSON.stringify(snap.questions);
    list[i].questions = snap.questions;
    list[i].minutes = snap.minutes;
    list[i].pass = snap.pass;
    list[i].title = snap.title;
    if (changed && data?.session) {
      if (data.session.quizPin) delete data.session.quizPin[seed.id];
      if (data.session.quizRecById) delete data.session.quizRecById[seed.id];
    }
  });
  c.quizzes = list;
}

export function migratePxzConcaveQuizzes(c: TeachCourse, data?: TrainingData) {
  if (c.id !== "pxz-concave") return;
  let list = c.quizzes || [];
  list = list.filter((q) => {
    if (q.kind === "sim" || q.phaseId) return true;
    if (PXZ_CONCAVE_PHASE_QUIZ_SEEDS.some((s) => s.id === q.id)) return true;
    return !/^pxz-concave-q\d+$/.test(q.id);
  });
  const seedIds = new Set(PXZ_CONCAVE_PHASE_QUIZ_SEEDS.map((s) => s.id));
  list = list.filter((q) => !q.phaseId || seedIds.has(q.id));
  PXZ_CONCAVE_PHASE_QUIZ_SEEDS.forEach((seed) => {
    const i = list.findIndex((q) => q.id === seed.id);
    const snap = JSON.parse(JSON.stringify(seed)) as TeachQuiz;
    if (i < 0) {
      list.push(snap);
      return;
    }
    if (!list[i].phaseId) list[i].phaseId = seed.phaseId;
    const changed = JSON.stringify(list[i].questions) !== JSON.stringify(snap.questions);
    list[i].questions = snap.questions;
    list[i].minutes = snap.minutes;
    list[i].pass = snap.pass;
    list[i].title = snap.title;
    if (changed && data?.session) {
      if (data.session.quizPin) delete data.session.quizPin[seed.id];
      if (data.session.quizRecById) delete data.session.quizRecById[seed.id];
    }
  });
  c.quizzes = list;
}

export function migratePxzBeamQuizzes(c: TeachCourse, data?: TrainingData) {
  if (c.id !== "pxz-beam") return;
  let list = c.quizzes || [];
  list = list.filter((q) => {
    if (q.kind === "sim" || q.phaseId) return true;
    if (PXZ_BEAM_PHASE_QUIZ_SEEDS.some((s) => s.id === q.id)) return true;
    return !/^pxz-beam-q\d+$/.test(q.id);
  });
  const seedIds = new Set(PXZ_BEAM_PHASE_QUIZ_SEEDS.map((s) => s.id));
  list = list.filter((q) => !q.phaseId || seedIds.has(q.id));
  PXZ_BEAM_PHASE_QUIZ_SEEDS.forEach((seed) => {
    const i = list.findIndex((q) => q.id === seed.id);
    const snap = JSON.parse(JSON.stringify(seed)) as TeachQuiz;
    if (i < 0) {
      list.push(snap);
      return;
    }
    if (!list[i].phaseId) list[i].phaseId = seed.phaseId;
    const changed = JSON.stringify(list[i].questions) !== JSON.stringify(snap.questions);
    list[i].questions = snap.questions;
    list[i].minutes = snap.minutes;
    list[i].pass = snap.pass;
    list[i].title = snap.title;
    if (changed && data?.session) {
      if (data.session.quizPin) delete data.session.quizPin[seed.id];
      if (data.session.quizRecById) delete data.session.quizRecById[seed.id];
    }
  });
  c.quizzes = list;
}

export function migratePxzShaftQuizzes(c: TeachCourse, data?: TrainingData) {
  if (c.id !== "pxz-shaft") return;
  let list = c.quizzes || [];
  list = list.filter((q) => {
    if (q.kind === "sim" || q.phaseId) return true;
    if (PXZ_SHAFT_PHASE_QUIZ_SEEDS.some((s) => s.id === q.id)) return true;
    return !/^pxz-shaft-q\d+$/.test(q.id);
  });
  const seedIds = new Set(PXZ_SHAFT_PHASE_QUIZ_SEEDS.map((s) => s.id));
  list = list.filter((q) => !q.phaseId || seedIds.has(q.id));
  PXZ_SHAFT_PHASE_QUIZ_SEEDS.forEach((seed) => {
    const i = list.findIndex((q) => q.id === seed.id);
    const snap = JSON.parse(JSON.stringify(seed)) as TeachQuiz;
    if (i < 0) {
      list.push(snap);
      return;
    }
    if (!list[i].phaseId) list[i].phaseId = seed.phaseId;
    const changed = JSON.stringify(list[i].questions) !== JSON.stringify(snap.questions);
    list[i].questions = snap.questions;
    list[i].minutes = snap.minutes;
    list[i].pass = snap.pass;
    list[i].title = snap.title;
    if (changed && data?.session) {
      if (data.session.quizPin) delete data.session.quizPin[seed.id];
      if (data.session.quizRecById) delete data.session.quizRecById[seed.id];
    }
  });
  c.quizzes = list;
}

export const QUIZ_STATUSES = ["草稿", "已发布"] as const;
/** 随堂测仅支持单选题 */
export const QUIZ_EDITOR_TYPES = ["单选"] as const;

export const QUIZ_SECTION_TITLES = ["单选题"] as const;

export function quizSectionTitleForType(_type: string) {
  return "单选题";
}

/** 随堂测仅单选：插入到卷末 */
export function insertQuizQuestionsByType(questions: TeachQuizQuestion[], items: TeachQuizQuestion[]) {
  const next = questions.slice();
  items.forEach((item) => {
    item.type = "单选";
    next.push(item);
  });
  return next;
}

export { applyQuestionType } from "@/lib/question-bank";

function isCourseTplTask(type: string) {
  return !(type === "试卷" || type === "理论考试" || type === "综合考试");
}

export function courseLessonHref(courseId: string, type: string) {
  if (type === "三维实训" || type === "设备认知") return `/sim/${courseId}`;
  return `/course/${courseId}`;
}

export function tplRefsForCourse(data: TrainingData, courseId: string) {
  return data.tplTasks.filter((t) => isCourseTplTask(t.type) && t.objectId === courseId);
}

export function courseRefCount(data: TrainingData, courseId: string) {
  return tplRefsForCourse(data, courseId).length;
}

export function canDeleteCourse(data: TrainingData, c: TeachCourse) {
  return courseRefCount(data, c.id) === 0;
}

export function canUnpublishCourse(data: TrainingData, c: TeachCourse) {
  return c.status === "已发布" && courseRefCount(data, c.id) === 0;
}

/** 进行中培训班次已引用该课：不可就地改当前版，只能升版 */
const LIVE_PLAN_INST_FOR_COURSE = ["进行中"] as const;

function courseTasksForPlanInst(data: TrainingData, inst: PlanInstance) {
  const defId = inst.tplId || inst.id;
  return data.tplTasks.filter((t) => (t.tplId === defId || t.tplId === inst.id) && isCourseTplTask(t.type));
}

export function activePlanInstsUsingCourse(data: TrainingData, courseId: string) {
  return data.planInstances.filter(
    (inst) =>
      (LIVE_PLAN_INST_FOR_COURSE as readonly string[]).includes(inst.status) &&
      courseTasksForPlanInst(data, inst).some((t) => t.objectId === courseId),
  );
}

export function courseContentLocked(data: TrainingData, c: TeachCourse) {
  if (c.status !== "已发布") return false;
  return activePlanInstsUsingCourse(data, c.id).length > 0;
}

export function courseLockHint(data: TrainingData, c: TeachCourse) {
  const insts = activePlanInstsUsingCourse(data, c.id);
  if (!insts.length) return "";
  const names = insts.map((i) => i.title).join("」「");
  return `已被培训班次「${names}」使用，仅可升版。`;
}

export function canEditCourseContent(c: TeachCourse) {
  return c.status === "草稿" || c.status === "修订中";
}

/** 学员课程中心是否展示（派发到人且课可见时） */
export function courseVisibleToLearners(c: TeachCourse) {
  if (c.status === "已发布" || c.status === "修订中") return true;
  if (c.status === "草稿" && (c.history?.length ?? 0) > 0) return true;
  return false;
}

export function quizContentSnapshot(quiz: TeachQuiz): TeachQuizLive {
  return {
    title: quiz.title,
    pass: quiz.pass,
    minutes: quiz.minutes,
    questions: JSON.parse(JSON.stringify(quiz.questions || [])),
  };
}

export function quizIsVisibleToLearners(quiz: TeachQuiz) {
  if (quiz.status === "已发布" && !quiz.revising) return true;
  return !!(quiz.revising && quiz.publishedLive);
}

export function learnerQuizLiveBody(quiz: TeachQuiz): TeachQuiz {
  if (quiz.revising && quiz.publishedLive) {
    const live = quiz.publishedLive;
    return { ...quiz, title: live.title, pass: live.pass, minutes: live.minutes, questions: live.questions };
  }
  return quiz;
}

export function resolveLearnerQuiz(data: TrainingData, quiz: TeachQuiz): TeachQuiz {
  const pin = data.session.quizPin?.[quiz.id];
  if (pin) {
    return { ...quiz, title: pin.title, pass: pin.pass, minutes: pin.minutes, questions: pin.questions };
  }
  return learnerQuizLiveBody(quiz);
}

/** 学员首次进入作答页时锁定当前线上版本 */
export function syntheticPassedQuizReview(quiz: TeachQuiz): CourseQuizRec {
  const rows = (quiz.questions || []).map((item) => ({
    item,
    ok: true,
    ans: item.a,
  }));
  return { score: 100, passed: true, rows };
}

export function ensureLearnerQuizPin(data: TrainingData, quiz: TeachQuiz) {
  if (data.session.quizPin?.[quiz.id]) return;
  const snap = quizContentSnapshot(learnerQuizLiveBody(quiz));
  data.session.quizPin = { ...(data.session.quizPin || {}), [quiz.id]: snap };
}

export function canEditQuiz(course: TeachCourse, quiz: TeachQuiz) {
  return canEditCourseContent(course) && quiz.status !== "已发布";
}

export function beginQuizRevise(quiz: TeachQuiz) {
  if (quiz.status !== "已发布" || quiz.revising) return false;
  quiz.publishedLive = quizContentSnapshot(quiz);
  quiz.revising = true;
  quiz.status = "草稿";
  return true;
}

export function publishQuizItem(quiz: TeachQuiz) {
  quiz.status = "已发布";
  quiz.revising = false;
  quiz.publishedLive = undefined;
}

export function quizStatusLabel(quiz: TeachQuiz) {
  if (quiz.revising) return "修订中";
  return quiz.status;
}

export function beginCourseReviseCurrent(data: TrainingData, c: TeachCourse) {
  if (c.status !== "已发布") return false;
  if (courseContentLocked(data, c)) return false;
  c.status = "修订中";
  return true;
}

export function finishCourseRevise(c: TeachCourse) {
  c.status = "已发布";
}

export function courseVerSnapshotForInst(data: TrainingData, inst: PlanInstance) {
  const map: Record<string, string> = { ...(inst.snapshot?.courseVers || {}) };
  courseTasksForPlanInst(data, inst).forEach((t) => {
    const row = data.teachCourses.find((x) => x.id === t.objectId);
    if (row?.ver) map[t.objectId] = row.ver;
  });
  return map;
}

export function bumpCourseVer(ver: string) {
  const m = ver.match(/^v(\d+)\.(\d+)$/);
  if (!m) return "v0.2";
  return `v${m[1]}.${Number(m[2]) + 1}`;
}

export function courseVerKey(ver: string) {
  const s = String(ver || "").replace(/^v/i, "").trim();
  if (!s) return "";
  const n = Number(s);
  return Number.isFinite(n) ? String(n) : s;
}

export function parseCourseVerInput(raw: string) {
  const s = raw.trim();
  if (!s) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n <= 0) return null;
  return String(n);
}

export function suggestNextCourseVer(ver: string) {
  const n = Number(String(ver || "").replace(/^v/i, "").trim());
  if (!Number.isFinite(n) || n <= 0) return "1";
  if (Number.isInteger(n)) return String(n + 1);
  return String(Math.round((n + 0.1) * 10) / 10);
}

export function ensureCourseHistory(c: TeachCourse) {
  if (!Array.isArray(c.history)) c.history = [];
}

export function snapshotCourseVersion(c: TeachCourse, savedAt = nowStamp()): TeachCourseVersion {
  return {
    ver: c.ver,
    savedAt,
    title: c.title,
    type: c.type,
    posts: c.posts,
    hours: c.hours,
    chapters: clone(c.chapters || []),
    pack: clone(c.pack || { code: "", sections: [], files: [] }),
    quizzes: clone(c.quizzes || []),
  };
}

export function takenCourseVerKeys(c: TeachCourse) {
  const keys = new Set<string>();
  (c.history || []).forEach((h) => {
    if (h.ver) keys.add(courseVerKey(h.ver));
  });
  if (c.ver) keys.add(courseVerKey(c.ver));
  return keys;
}

export function beginCourseUpgrade(c: TeachCourse) {
  if (c.status !== "已发布") return;
  ensureCourseHistory(c);
  const key = courseVerKey(c.ver);
  if (c.ver && !c.history!.some((h) => courseVerKey(h.ver) === key)) {
    c.history!.unshift(snapshotCourseVersion(c));
  }
  c.status = "草稿";
}

export function applyCourseHistory(c: TeachCourse, snap: TeachCourseVersion) {
  ensureCourseHistory(c);
  if (c.status === "已发布") {
    const key = courseVerKey(c.ver);
    if (c.ver && !c.history!.some((h) => courseVerKey(h.ver) === key)) {
      c.history!.unshift(snapshotCourseVersion(c));
    }
  }
  c.ver = snap.ver;
  c.title = snap.title;
  c.type = snap.type;
  c.posts = snap.posts;
  c.hours = snap.hours;
  c.chapters = clone(snap.chapters || []);
  c.pack = clone(snap.pack);
  c.quizzes = clone(snap.quizzes || []);
  c.status = "已发布";
}

export function publishCourseVersion(c: TeachCourse, ver: string) {
  c.ver = ver;
  c.status = "已发布";
}

function defaultPackForCourse(data: TrainingData, c: TeachCourse): CoursePack {
  const packs = COURSE_PACKS as Record<string, CoursePack>;
  if (packs[c.id]) {
    return JSON.parse(JSON.stringify(packs[c.id])) as CoursePack;
  }
  const href = courseLessonHref(c.id, c.type);
  return {
    code: String(c.id).toUpperCase(),
    sections: (c.chapters || ["第一章"]).map((title, i) => ({
      title,
      lessons: [{ no: `${i + 1}.1`, title, href }],
    })),
    files: [],
  };
}

function buildDefaultQuizzes(c: TeachCourse): TeachQuiz[] {
  const chapters = (c.chapters || []).slice(0, 3);
  const seedQuiz = QUIZ as Record<string, Array<{ q: string; options?: string[]; a?: number }>>;
  const quizzes = chapters.map((ch, i) => ({
    id: c.id + "-q" + (i + 1),
    title: ch + " 随堂测",
    status: c.status === "草稿" ? "草稿" : i ? "草稿" : "已发布",
    pass: 60,
    minutes: 0,
    kind: "paper",
    questions:
      i === 0 && seedQuiz[c.id]
        ? seedQuiz[c.id].map((item) => ({
            id: uid("tqq"),
            q: item.q,
            type: "单选",
            options: item.options?.slice() || defaultOptionsForType("单选"),
            a: item.a ?? 0,
          }))
        : [
            {
              id: uid("tqq"),
              q: `进入「${ch}」相关作业前，应先完成哪项确认？`,
              type: "单选",
              options: ["查阅检修方案并对照现场", "直接凭经验开工", "先送电再挂牌", "跳过隔离快速进入"],
              a: 0,
            },
            {
              id: uid("tqq"),
              q: `「${ch}」相关关键步骤可否跳过？`,
              type: "单选",
              options: ["可以，时间紧时允许", "不可以，须按检修方案逐步确认", "仅班组长口头同意即可", "先开工后补记录"],
              a: 1,
            },
          ],
  }));
  if (c.type === "三维实训" && c.id === "liner") {
    quizzes.unshift({
      id: "liner-sim",
      title: "三维随堂练习",
      status: "已发布",
      pass: 80,
      minutes: 0,
      kind: "sim",
      questions: [],
    });
  }
  if (!quizzes.length) {
    quizzes.push({
      id: c.id + "-q1",
      title: c.title + " 随堂测",
      status: "草稿",
      pass: 60,
      minutes: 0,
      kind: "paper",
      questions: [],
    });
  }
  return quizzes.slice(0, 5);
}

function rebuildKnownPackCatalog(c: TeachCourse) {
  if (!c.pack) return;
  if (c.id === "pxz-annual") rebuildPackCatalog(c.pack, PXZ_CAMERA_MASTER, PXZ_MODEL_MASTER);
  if (c.id === "pxz-concave") rebuildPackCatalog(c.pack, PXZ_CONCAVE_CAMERA_MASTER, PXZ_CONCAVE_MODEL_MASTER);
  if (c.id === "pxz-beam") rebuildPackCatalog(c.pack, PXZ_BEAM_CAMERA_MASTER, PXZ_BEAM_MODEL_MASTER);
  if (c.id === "pxz-shaft") rebuildPackCatalog(c.pack, PXZ_SHAFT_CAMERA_MASTER, PXZ_SHAFT_MODEL_MASTER);
}

export function ensureCoursePack(data: TrainingData, c: TeachCourse): CoursePack {
  if (c.pack) {
    rebuildKnownPackCatalog(c);
    return c.pack;
  }
  c.pack = defaultPackForCourse(data, c);
  rebuildKnownPackCatalog(c);
  syncChaptersFromPack(c);
  refreshLessonHrefs(c);
  return c.pack;
}

export function ensureCourseQuizzes(_data: TrainingData, c: TeachCourse): TeachQuiz[] {
  if (c.quizzes) return c.quizzes;
  c.quizzes = buildDefaultQuizzes(c);
  return c.quizzes;
}

function optionLabel(i: number) {
  return `选项 ${String.fromCharCode(65 + i)}`;
}

export function normalizeQuizQuestion(item: TeachQuizQuestion, _hint?: { chapter?: string }) {
  if (!item.id) item.id = uid("tqq");
  if (item.type === "判断") {
    item.type = "单选";
    item.options = judgeOptionsCopy();
    item.a = normalizeJudgeAnswer(item.a);
  } else if (item.type === "多选") {
    item.type = "单选";
    const optLen = (item.options || []).length;
    const keys = Array.isArray(item.a) ? item.a.filter((i) => i >= 0 && i < optLen) : [];
    item.a = keys.length ? keys[0] : typeof item.a === "number" ? item.a : 0;
  } else {
    item.type = "单选";
  }

  item.q = item.q?.trim() || "（未填写题干）";

  let opts = (item.options || []).map((o) => o.trim());
  if (opts.length < 2) opts = defaultOptionsForType("单选").slice();
  while (opts.length < 4) opts.push("");
  item.options = opts.map((o, i) => o || optionLabel(i));
  const a = typeof item.a === "number" ? item.a : 0;
  item.a = a >= 0 && a < item.options.length ? a : 0;
}

export function normalizeQuiz(quiz: TeachQuiz, course?: TeachCourse) {
  const chapter = course?.chapters?.[0];
  (quiz.questions || []).forEach((item, i) => {
    normalizeQuizQuestion(item, { chapter: course?.chapters?.[i] || chapter });
  });
  fillQuizQuestionScores(quiz.questions || []);
}

export function ensureQuizQuestionIds(quiz: TeachQuiz) {
  normalizeQuiz(quiz);
}

/** 课程管理列表：破碎机相关课程置顶（旋回年度检修 → 结构认知） */
const TEACH_COURSE_LIST_PRIORITY = ["pxz-annual", "pxz-concave", "pxz-beam", "pxz-shaft", "crush-cogn"] as const;

export function sortTeachCoursesCrusherFirst(courses: TeachCourse[]): TeachCourse[] {
  const priority = TEACH_COURSE_LIST_PRIORITY;
  return courses
    .map((c, i) => ({ c, i }))
    .sort((a, b) => {
      const ap = priority.indexOf(a.c.id as (typeof priority)[number]);
      const bp = priority.indexOf(b.c.id as (typeof priority)[number]);
      const ar = ap >= 0 ? ap : priority.length + a.i;
      const br = bp >= 0 ? bp : priority.length + b.i;
      return ar - br;
    })
    .map((x) => x.c);
}

export function migrateCourseContent(target: TrainingData) {
  target.teachCourses.forEach((c) => {
    const legacy = c as TeachCourse & { revising?: boolean };
    if (legacy.revising) {
      if (c.status === "已发布") c.status = "修订中";
      delete legacy.revising;
    }
    ensureCoursePack(target, c);
    migratePxzAnnualPack(c);
    migratePxzConcavePack(c);
    migratePxzBeamPack(c);
    migratePxzShaftPack(c);
    if (c.pack) flattenLessonPackFields(c.pack);
    (c.history || []).forEach((snap) => {
      if (snap.pack && packContainsLegacyIds(snap.pack)) snap.pack = applyPackPipelineIds(snap.pack);
      if (snap.pack) flattenLessonPackFields(snap.pack);
      if (snap.pack && c.id === "pxz-annual") rebuildPackCatalog(snap.pack, PXZ_CAMERA_MASTER, PXZ_MODEL_MASTER);
      if (snap.pack && c.id === "pxz-concave") rebuildPackCatalog(snap.pack, PXZ_CONCAVE_CAMERA_MASTER, PXZ_CONCAVE_MODEL_MASTER);
      if (snap.pack && c.id === "pxz-beam") rebuildPackCatalog(snap.pack, PXZ_BEAM_CAMERA_MASTER, PXZ_BEAM_MODEL_MASTER);
      if (snap.pack && c.id === "pxz-shaft") rebuildPackCatalog(snap.pack, PXZ_SHAFT_CAMERA_MASTER, PXZ_SHAFT_MODEL_MASTER);
    });
    ensureCourseQuizzes(target, c);
    migratePxzAnnualQuizzes(c, target);
    migratePxzConcaveQuizzes(c, target);
    migratePxzBeamQuizzes(c, target);
    migratePxzShaftQuizzes(c, target);
    ensureCourseHistory(c);
    (c.quizzes || []).forEach((q) => {
      normalizeQuiz(q, c);
      q.minutes = 0;
    });
    refreshLessonHrefs(c);
  });
  target.teachCourses = sortTeachCoursesCrusherFirst(target.teachCourses);
}

export function quizAnswerMatch(expected: number | number[] | undefined, actual: number | number[] | undefined) {
  if (Array.isArray(expected)) {
    const got = Array.isArray(actual) ? [...actual].sort((x, y) => x - y) : [];
    const want = [...expected].sort((x, y) => x - y);
    return want.length === got.length && want.every((v, i) => v === got[i]);
  }
  return actual === expected;
}

export function syncChaptersFromPack(c: TeachCourse) {
  c.chapters = (c.pack?.sections || []).map((s) => s.title);
}

export function renumberLessons(pack: CoursePack, courseId: string, type: string) {
  const href = courseLessonHref(courseId, type);
  if (type === "三维实训") {
    pack.sections.forEach((s, si) => {
      s.lessons.forEach((les, li) => {
        if (!les.stepId) {
          les.stepId = /^S\d+$/i.test(les.no) ? les.no.toUpperCase() : nextSimStepId(pack);
        } else {
          les.stepId = les.stepId.trim();
        }
        les.no = `${si + 1}.${li + 1}`;
        les.href = href;
        (les.operations || []).forEach((op, i) => {
          op.order = i + 1;
          if (!op.id) op.id = `${les.stepId}.OP${op.order}`;
        });
      });
    });
    return;
  }
  pack.sections.forEach((s, si) => {
    s.lessons.forEach((les, li) => {
      les.no = `${si + 1}.${li + 1}`;
      les.href = href;
    });
  });
}

export function refreshLessonHrefs(c: TeachCourse) {
  if (!c.pack) return;
  renumberLessons(c.pack, c.id, c.type);
}

export function movePackSections(pack: CoursePack, from: number, dir: -1 | 1) {
  const to = from + dir;
  if (to < 0 || to >= pack.sections.length) return;
  const copy = pack.sections.slice();
  const [row] = copy.splice(from, 1);
  copy.splice(to, 0, row);
  pack.sections = copy;
}

export function movePackLessons(section: CoursePack["sections"][number], from: number, dir: -1 | 1) {
  const to = from + dir;
  if (to < 0 || to >= section.lessons.length) return;
  const copy = section.lessons.slice();
  const [row] = copy.splice(from, 1);
  copy.splice(to, 0, row);
  section.lessons = copy;
}

export function coursePublishIssues(c: TeachCourse) {
  const issues: string[] = [];
  if (!c.title.trim()) issues.push("缺少课程名称");
  if (!c.type) issues.push("缺少课程类型");
  if (!String(c.posts || "").trim()) issues.push("至少选择一个岗位");
  return issues;
}

export function cloneCourseRecord(data: TrainingData, c: TeachCourse, opts?: { asNewVersion?: boolean }) {
  ensureCoursePack(data, c);
  ensureCourseQuizzes(data, c);
  const n = JSON.parse(JSON.stringify(c)) as TeachCourse;
  n.id = uid("c");
  n.history = [];
  if (opts?.asNewVersion) {
    n.ver = bumpCourseVer(c.ver);
    n.status = "草稿";
  } else {
    n.title = `${c.title}（副本）`;
    n.ver = "";
    n.status = "草稿";
  }
  if (n.quizzes) {
    n.quizzes = n.quizzes.map((q) => ({
      ...q,
      id: `${n.id}-q-${uid("q")}`,
      questions: JSON.parse(JSON.stringify(q.questions || [])),
    }));
  }
  return n;
}

export function planTitleForCourse(data: TrainingData, planId: string) {
  return data.planInstances.find((p) => p.id === planId)?.title || planId;
}

export function personTasksForCourse(data: TrainingData, courseId: string) {
  return data.personTasks.filter((t) => isCourseTplTask(t.type) && t.objectId === courseId);
}

const PERSON_TASK_STATUS_WEIGHT: Record<string, number> = {
  逾期: 50,
  不及格: 40,
  进行中: 30,
  未开始: 20,
  已完成: 10,
  免修: 5,
};

/** 同一学员多条计划任务合并为课程维度学情行 */
export function rollupPersonCourseTasks(tasks: PersonTask[]) {
  const progress = tasks.length ? Math.max(0, ...tasks.map((t) => t.progress || 0)) : 0;
  let status = "—";
  let weight = 0;
  for (const t of tasks) {
    const w = PERSON_TASK_STATUS_WEIGHT[t.status] ?? 0;
    if (w > weight) {
      weight = w;
      status = t.status;
    }
  }
  let lastLearn = "";
  for (const t of tasks) {
    const live = (t.lastLearnAt || "").trim();
    const stamp = live || ((t.status === "已完成" || t.status === "免修") && t.doneAt ? t.doneAt : "");
    if (stamp && (!lastLearn || stamp > lastLearn)) lastLearn = stamp;
  }
  const open = tasks.filter((t) => t.status !== "已完成" && t.status !== "免修");
  const due = open.length
    ? open
        .map((t) => t.due)
        .filter(Boolean)
        .sort()[0] || ""
    : "";
  return { progress, status, lastLearn, due };
}

export function unpublishCourse(c: TeachCourse) {
  c.status = "草稿";
}

export function draftFromQuizQuestion(item?: TeachQuizQuestion): QuestionDraft {
  const type = item?.type || "单选";
  const options = item?.options?.length
    ? item.options.slice()
    : defaultOptionsForType(type);
  return {
    q: item?.q || "",
    type,
    options,
    a:
      item?.type === "多选"
        ? Array.isArray(item.a)
          ? item.a.slice()
          : typeof item.a === "number"
            ? [item.a]
            : []
        : typeof item?.a === "number"
          ? item.a
          : 0,
    explain: item?.explain || "",
    refAnswer: "",
    rubric: "",
  };
}

export function isQuizObjectiveType(type: string) {
  return type === "单选";
}

export function newBlankQuizQuestion(): TeachQuizQuestion {
  return { id: uid("tqq"), q: "", type: "单选", options: ["", "", "", ""], a: 0, score: 0, explain: "" };
}

/** 单题分值；未设或为 0 时在 fillQuizQuestionScores 中均分卷面 */
export function quizQuestionPoints(q: TeachQuizQuestion) {
  return Math.max(0, Number(q.score) || 0);
}

/** 与试卷 fillTheoryQuestionScores 一致：无分值时把 100 分均分到各题 */
export function fillQuizQuestionScores(questions: TeachQuizQuestion[]) {
  if (!questions.length) return;
  const sum = questions.reduce((acc, q) => acc + quizQuestionPoints(q), 0);
  if (sum > 0) return;
  quizEvenScores(questions);
}

/** 卷面 100 分均分到各题（编辑页「均分」） */
export function quizEvenScores(questions: TeachQuizQuestion[]) {
  const n = questions.length;
  if (!n) return;
  const even = Math.floor(100 / n);
  const rem = 100 - even * n;
  questions.forEach((q, i) => {
    q.score = even + (i < rem ? 1 : 0);
  });
}

export function quizTotalPoints(questions: TeachQuizQuestion[]) {
  const filled = questions.map((q) => ({ ...q }));
  fillQuizQuestionScores(filled);
  return filled.reduce((acc, q) => acc + quizQuestionPoints(q), 0);
}

/** 按答对分值合计 / 卷面分值合计折百分（0–100） */
export function quizScorePercent(
  questions: TeachQuizQuestion[],
  graded: { ok: boolean; item: TeachQuizQuestion }[],
) {
  const byId = new Map<string, TeachQuizQuestion>();
  const filled = questions.map((q) => ({ ...q }));
  fillQuizQuestionScores(filled);
  filled.forEach((q) => {
    if (q.id) byId.set(q.id, q);
  });
  let total = 0;
  let got = 0;
  graded.forEach((r, i) => {
    const item = (r.item.id && byId.get(r.item.id)) || filled[i] || r.item;
    const pts = quizQuestionPoints(item);
    if (pts <= 0) return;
    total += pts;
    if (r.ok) got += pts;
  });
  if (total <= 0) {
    const correct = graded.filter((r) => r.ok).length;
    return questions.length ? Math.round((correct / questions.length) * 100) : 0;
  }
  return Math.round((got / total) * 100);
}

export function gradeQuizAnswers(
  questions: TeachQuizQuestion[],
  answers: Record<string, number | number[] | undefined>,
  keyOf: (item: TeachQuizQuestion, index: number) => string,
) {
  return questions.map((item, i) => {
    const key = keyOf(item, i);
    const ans = answers[key];
    return {
      key,
      item,
      ok: quizAnswerMatch(item.a, ans),
      ans,
    };
  });
}

export function applyTypeToQuizQuestion(item: TeachQuizQuestion, type: string) {
  const draft = applyQuestionType(draftFromQuizQuestion(item), type);
  item.type = draft.type;
  item.options = draft.options.slice();
  if (draft.type === "多选") {
    item.a = Array.isArray(draft.a) ? draft.a.slice() : [];
  } else {
    item.a = typeof draft.a === "number" ? draft.a : 0;
  }
  normalizeQuizQuestion(item);
}

export function quizIssues(quiz: TeachQuiz): string[] {
  const issues: string[] = [];
  if (quiz.kind === "sim") return issues;
  if (!quiz.questions.length) issues.push("至少添加一题");
  const qs = (quiz.questions || []).map((q) => ({ ...q }));
  fillQuizQuestionScores(qs);
  qs.forEach((q, i) => {
    const n = i + 1;
    if (!q.q.trim()) issues.push(`第 ${n} 题题干为空`);
    if (!isQuizObjectiveType(q.type)) {
      issues.push(`第 ${n} 题题型不支持`);
      return;
    }
    const options = (q.options || []).map((o) => o.trim()).filter(Boolean);
    if (options.length < 2) issues.push(`第 ${n} 题至少两个选项`);
    const a = typeof q.a === "number" ? q.a : -1;
    if (a < 0 || a >= options.length) issues.push(`第 ${n} 题未设正确答案`);
    if (quizQuestionPoints(q) <= 0) issues.push(`第 ${n} 题分值须大于 0`);
  });
  return issues;
}

export function quizQuestionFromBank(q: Question): TeachQuizQuestion | null {
  if (q.type !== "单选") return null;
  const opts = (q.options || []).map((o) => o.trim()).filter(Boolean);
  if (opts.length < 2) return null;
  const a = typeof q.a === "number" ? q.a : 0;
  return {
    id: uid("tqq"),
    bankQid: q.id,
    q: q.q,
    type: "单选",
    options: opts,
    a: a >= 0 && a < opts.length ? a : 0,
    explain: q.explain?.trim() || q.refAnswer?.trim() || "",
    score: Math.max(0, Number(q.score) || 0) || undefined,
  };
}

export function quizQuestionFromDraft(draft: QuestionDraft): { ok: true; item: TeachQuizQuestion } | { ok: false; error: string } {
  const q = draft.q.trim();
  if (!q) return { ok: false, error: "请填写题干" };
  const type = draft.type;
  const explain = draft.explain.trim();
  if (type === "判断") {
    return {
      ok: true,
      item: { q, type, options: judgeOptionsCopy(), a: normalizeJudgeAnswer(draft.a), explain: explain || undefined },
    };
  }
  if (type === "单选") {
    const options = draft.options.map((o) => o.trim()).filter(Boolean);
    if (options.length < 2) return { ok: false, error: "至少填写两个选项" };
    const a = typeof draft.a === "number" ? draft.a : 0;
    if (a < 0 || a >= options.length) return { ok: false, error: "请选择正确答案" };
    return {
      ok: true,
      item: { q, type, options, a, score: 0, explain: explain || undefined },
    };
  }
  if (type === "多选") {
    const options = draft.options.map((o) => o.trim()).filter(Boolean);
    if (options.length < 2) return { ok: false, error: "至少填写两个选项" };
    const keys = Array.isArray(draft.a) ? draft.a.filter((i) => i >= 0 && i < options.length) : [];
    if (!keys.length) return { ok: false, error: "请选择正确答案" };
    return { ok: true, item: { q, type, options, a: [...new Set(keys)].sort((x, y) => x - y), explain: explain || undefined } };
  }
  return { ok: false, error: "不支持的题型" };
}

export function newCourseRow(
  data: TrainingData,
  form: { title: string; type: string; posts: string; hours: string },
): TeachCourse {
  const id = uid("c");
  const row: TeachCourse = {
    id,
    title: form.title.trim(),
    type: form.type,
    ver: "",
    status: "草稿",
    posts: form.posts,
    hours: form.hours.trim() || "1.0 h",
    chapters: [],
    history: [],
    pack: {
      code: String(id).toUpperCase(),
      sections: [],
      files: [],
    },
    quizzes: [
      {
        id: `${id}-q1`,
        title: form.title.trim() + " 随堂测",
        status: "草稿",
        pass: 60,
        minutes: 0,
        kind: "paper",
        questions: [],
      },
    ],
  };
  if (form.type === "三维实训" && row.quizzes) {
    row.quizzes.unshift({
      id: `${id}-sim`,
      title: "三维随堂练习",
      status: "草稿",
      pass: 80,
      minutes: 0,
      kind: "sim",
      questions: [],
    });
  }
  ensureCoursePack(data, row);
  return row;
}