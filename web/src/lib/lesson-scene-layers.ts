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
  const needsPallet = (lesson?.operations || []).some((op) => {
    const ids = [
      ...(op.targets || []).map((t) => t.modelId),
      ...(op.distractors || []).map((t) => t.modelId),
      op.requireToolId,
    ].filter(Boolean) as string[];
    return ids.some((id) => /^(TGPXZ|GFPXZ)0[23]/.test(id));
  });
  return {
    showToolsPallet: cue.showToolsPallet || needsPallet,
    showStopConfirm: cue.showStopConfirm,
    showIsoTools: p?.showIsoTools ?? (!lesson && stepId === "S03"),
    showPermit: p?.showPermit ?? (!lesson && stepId === "S07"),
    showHopperClear: p?.showHopperClear ?? (!lesson && stepId === "S08"),
    showDischarge: p?.showDischarge ?? (!lesson && stepId === "S09"),
    showDiagnose: p?.showDiagnose ?? (!lesson && stepId === "S10"),
  };
}