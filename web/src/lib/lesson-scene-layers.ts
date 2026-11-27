import { sceneVisualCues } from "@/lib/sim-scene-select";
import type { CourseLesson } from "@/types/training";

export type CrusherSceneLayers = {
  showToolsPallet: boolean;
  showStopConfirm: boolean;
  showIsoTools: boolean;
  showPermit: boolean;
  showHopperClear: boolean;
  showDischarge: boolean;
  showDiagnose: boolean;
};

export function lessonSceneLayers(
  lesson: CourseLesson | undefined,
  quizOk: Record<string, boolean>,
  stepId: string,
): CrusherSceneLayers {
  const cue = sceneVisualCues(lesson, quizOk);
  const p = lesson?.sceneProps;
  return {
    showToolsPallet: cue.showToolsPallet,
    showStopConfirm: cue.showStopConfirm,
    showIsoTools: p?.showIsoTools ?? stepId === "S03",
    showPermit: p?.showPermit ?? stepId === "S07",
    showHopperClear: p?.showHopperClear ?? stepId === "S08",
    showDischarge: p?.showDischarge ?? stepId === "S09",
    showDiagnose: p?.showDiagnose ?? stepId === "S10",
  };
}