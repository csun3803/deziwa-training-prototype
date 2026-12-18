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

/** 由 docs/旋回破碎机定锥衬板更换/pxz-concave-phase-quiz-seeds.json 生成；勿手改 */
export const PXZ_CONCAVE_PHASE_QUIZ_SEEDS: TeachQuiz[] = [
  {
    id: "pxz-concave-p01",
    title: "现场开工 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 10,
    kind: "paper",
    phaseId: "P01",
    questions: [
      q("p01-1", "停机确认须覆盖破碎机与皮带机，主要是为了防止什么？", ["关联工艺仍向作业区域来料", "漏记停机设备无法追溯", "试启动按钮失灵无法复位", "液压油温偏高需强制冷却"], 0, "破碎机、皮带未停稳时，腔体与输送侧仍有物料与动能风险。"),
      q("p01-2", "进入吊装与高处交叉作业前，作业许可应如何确认？", ["仅办理起重许可", "起重与高许可二选一", "起重许可与高处许可均须确认", "个体防护齐全视同许可"], 2, "本阶段涉及起重与高处交叉作业，两项许可均须落实。"),
    ],
  },
  {
    id: "pxz-concave-p02",
    title: "作业准备 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 8,
    kind: "paper",
    phaseId: "P02",
    questions: [
      q("cp01-1", "更换定锥衬板前，对偏心套部区域的首要要求是？", ["拆卸偏心套便于清扫", "覆盖保护，防止切割碎屑与背衬掉入", "先浇注背衬再覆盖", "仅在有风向标时覆盖"], 1, "手册 5.7.1；本阶段 S05/Q01：须覆盖保护偏心套部。"),
    ],
  },
  {
    id: "pxz-concave-p04",
    title: "安装与维护要点 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 10,
    kind: "paper",
    phaseId: "P04",
    questions: [
      q("cp03-1", "安装 2#～4# 层前做层间试堆（S15）时，层间标出的填料理论厚度约为？", ["1 mm", "5 mm", "10 mm", "50～75 mm"], 1, "S15.OP1 / 手册 5.7.3 层间填料：试堆列层间标出理论 5 mm。"),
      q("cp03-2", "背衬浇注步骤（S14）的风险提示中，浇注高度不当、重缝或配比错误较直接导致？", ["衬板颜色变深", "背衬失效、衬板松动", "环衬板无法采购", "皮带跑偏"], 1, "S14 步骤风险：浇注高度不当、重缝或配比错误导致背衬失效、衬板松动。"),
    ],
  },
];
