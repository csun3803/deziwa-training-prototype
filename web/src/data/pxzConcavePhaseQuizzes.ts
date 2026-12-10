import type { TeachQuiz } from "@/types/training";

function q(
  id: string,
  text: string,
  options: string[],
  a: number,
  explain?: string,
): TeachQuiz["questions"][number] {
  return { id, q: text, type: "单选", options, a, explain };
}

/** 阶段小结卷：P01、P03 仅演示。P02 无阶段卷。题面复习本阶段已出现内容。 */
export const PXZ_CONCAVE_PHASE_QUIZ_SEEDS: TeachQuiz[] = [
  {
    id: "pxz-concave-p01",
    title: "作业准备 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 8,
    kind: "paper",
    phaseId: "P01",
    questions: [
      q(
        "cp01-1",
        "更换定锥衬板前，对偏心套部区域的首要要求是？",
        ["拆卸偏心套便于清扫", "覆盖保护，防止切割碎屑与背衬掉入", "先浇注背衬再覆盖", "仅在有风向标时覆盖"],
        1,
        "手册 5.7.1；本阶段 S03/Q01：须覆盖保护偏心套部。",
      ),
    ],
  },
  {
    id: "pxz-concave-p03",
    title: "安装与维护要点 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 10,
    kind: "paper",
    phaseId: "P03",
    questions: [
      q(
        "cp03-1",
        "安装 2#～4# 层前做层间试堆（S13）时，层间标出的填料理论厚度约为？",
        ["1 mm", "5 mm", "10 mm", "50～75 mm"],
        1,
        "S13.OP1 / 手册 5.7.3 层间填料：试堆列层间标出理论 5 mm。",
      ),
      q(
        "cp03-2",
        "背衬浇注步骤（S12）的风险提示中，浇注高度不当、重缝或配比错误较直接导致？",
        ["衬板颜色变深", "背衬失效、衬板松动", "环衬板无法采购", "皮带跑偏"],
        1,
        "S12 步骤风险：浇注高度不当、重缝或配比错误导致背衬失效、衬板松动。",
      ),
    ],
  },
];