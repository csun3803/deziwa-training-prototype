/**
 * 考试场次成绩统计 · 固定分数段（全平台一致）
 * 前提：@场次作答.得分 为百分制 0–100（理论发布卷面合计 100；计见 theory-exam 归一）
 * @see docs/产品设计_仿真培训/01_逻辑模型/通用规则_考试场次成绩统计.md §2
 */
export const EXAM_EXCELLENT_MIN = 90;

export const EXAM_SCORE_BAND_DEFS: { lab: string; min: number; maxExclusive: number }[] = [
  { lab: "0–59", min: 0, maxExclusive: 60 },
  { lab: "60–69", min: 60, maxExclusive: 70 },
  { lab: "70–79", min: 70, maxExclusive: 80 },
  { lab: "80–89", min: 80, maxExclusive: 90 },
  { lab: "90–100", min: 90, maxExclusive: 101 },
];

export function scoreInExamBand(score: number, min: number, maxExclusive: number) {
  return score >= min && score < maxExclusive;
}

export function countExamScoreBands(scores: number[]) {
  return EXAM_SCORE_BAND_DEFS.map((b) => ({
    lab: b.lab,
    n: scores.filter((s) => scoreInExamBand(s, b.min, b.maxExclusive)).length,
  }));
}