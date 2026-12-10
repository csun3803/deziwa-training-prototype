import { PXZ_PLAYABLE, PXZ_STEPS, type PxzMode, type PxzStep } from "@/data/pxzAnnual";
import { lessonCameraToView } from "@/lib/sim-camera-view";
import type { CourseLesson, CoursePack, TeachCourse } from "@/types/training";

export function lessonStepIds(pack?: CoursePack): string[] {
  if (!pack?.sections?.length) return PXZ_PLAYABLE.map((s) => s.id);
  return pack.sections.flatMap((sec) =>
    sec.lessons.map((l) => (l.stepId || l.no || "").toUpperCase()).filter((id) => /^S\d+$/.test(id)),
  );
}

export function stepFromPackLesson(les: CourseLesson, phase: string): PxzStep {
  const id = (les.stepId || les.no || "").toUpperCase();
  const firstOp = les.operations?.[0];
  return {
    id,
    title: les.title || id,
    phase,
    hint: firstOp?.prompt || firstOp?.guide || les.title || "",
    risk: les.risk || "",
    view: lessonCameraToView(les) || "overview",
    playable: true,
  };
}

export function overlayStepFromPack(base: PxzStep, course: TeachCourse | undefined, stepId: string): PxzStep {
  const pack = course?.pack;
  if (!pack) return base;
  let lessonTitle = "";
  let risk = base.risk;
  let phase = base.phase;
  let view = base.view;
  for (const sec of pack.sections) {
    const les = sec.lessons.find((l) => (l.stepId || l.no) === stepId);
    if (les) {
      lessonTitle = les.title || lessonTitle;
      if (les.risk) risk = les.risk;
      phase = sec.title || phase;
      view = lessonCameraToView(les) || view;
      break;
    }
  }
  return {
    ...base,
    id: stepId || base.id,
    title: lessonTitle || base.title,
    risk,
    phase,
    view,
  };
}

export function playableSteps(course?: TeachCourse): PxzStep[] {
  const pack = course?.pack;
  if (pack?.sections?.length) {
    return pack.sections.flatMap((sec) =>
      sec.lessons.map((les) => {
        const id = (les.stepId || les.no || "").toUpperCase();
        const packDrives = (les.operations?.length ?? 0) > 0;
        if (packDrives) return overlayStepFromPack(stepFromPackLesson(les, sec.title), course, id);
        const base = PXZ_STEPS.find((s) => s.id === id);
        if (base?.playable) return overlayStepFromPack(base, course, id);
        return stepFromPackLesson(les, sec.title);
      }),
    );
  }
  const ids = new Set(lessonStepIds(pack));
  return PXZ_STEPS.filter((s) => s.playable && (ids.size === 0 || ids.has(s.id)));
}

export function groupStepsForCourse(course?: TeachCourse): { phase: string; steps: PxzStep[] }[] {
  const pack = course?.pack;
  if (!pack?.sections?.length) {
    const groups: { phase: string; steps: PxzStep[] }[] = [];
    PXZ_STEPS.filter((s) => Number(s.id.slice(1)) <= 10).forEach((s) => {
      const last = groups[groups.length - 1];
      if (!last || last.phase !== s.phase) groups.push({ phase: s.phase, steps: [s] });
      else last.steps.push(s);
    });
    return groups;
  }
  return pack.sections.map((sec) => ({
    phase: sec.title,
    steps: sec.lessons.map((les) => {
      const id = (les.stepId || les.no || "").toUpperCase();
      const packDrives = (les.operations?.length ?? 0) > 0;
      if (packDrives) return overlayStepFromPack(stepFromPackLesson(les, sec.title), course, id);
      const base = PXZ_STEPS.find((s) => s.id === id);
      if (base?.playable) return overlayStepFromPack(base, course, id);
      return stepFromPackLesson(les, sec.title);
    }),
  }));
}

/** 练习 / 考核左树：仅展示已进入步骤（含当前）；演示展示全部 */
export function treeGroupsForSimMode(
  groups: { phase: string; steps: PxzStep[] }[],
  playableList: PxzStep[],
  currentStepId: string,
  mode: PxzMode,
): { phase: string; steps: PxzStep[] }[] {
  if (mode === "demo") return groups;
  const currentIdx = playableList.findIndex((s) => s.id === currentStepId);
  const maxIdx = currentIdx < 0 ? 0 : currentIdx;
  return groups
    .map((g) => ({
      phase: g.phase,
      steps: g.steps.filter((s) => {
        const idx = playableList.findIndex((x) => x.id === s.id);
        return idx >= 0 && idx <= maxIdx;
      }),
    }))
    .filter((g) => g.steps.length > 0);
}