import { PXZ_PLAYABLE, PXZ_STEPS, type PxzStep } from "@/data/pxzAnnual";
import { coursePhases } from "@/lib/phase-quiz";
import type { CoursePack, TeachCourse } from "@/types/training";

export function lessonStepIds(pack?: CoursePack): string[] {
  if (!pack?.sections?.length) return PXZ_PLAYABLE.map((s) => s.id);
  return pack.sections.flatMap((sec) =>
    sec.lessons.map((l) => (l.stepId || l.no || "").toUpperCase()).filter((id) => /^S\d+$/.test(id)),
  );
}

export function overlayStepFromPack(base: PxzStep, course: TeachCourse | undefined, stepId: string): PxzStep {
  const pack = course?.pack;
  if (!pack) return base;
  let lessonTitle = "";
  let risk = base.risk;
  let phase = base.phase;
  for (const sec of pack.sections) {
    const les = sec.lessons.find((l) => (l.stepId || l.no) === stepId);
    if (les) {
      lessonTitle = les.title || lessonTitle;
      if (les.risk) risk = les.risk;
      phase = sec.title || phase;
      break;
    }
  }
  return {
    ...base,
    title: lessonTitle || base.title,
    risk,
    phase,
  };
}

export function playableSteps(course?: TeachCourse): PxzStep[] {
  const ids = new Set(lessonStepIds(course?.pack));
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
    steps: sec.lessons
      .map((les) => {
        const id = (les.stepId || les.no || "").toUpperCase();
        const base = PXZ_STEPS.find((s) => s.id === id);
        if (!base || !base.playable) return null;
        return overlayStepFromPack(base, course, id);
      })
      .filter((s): s is PxzStep => !!s),
  }));
}