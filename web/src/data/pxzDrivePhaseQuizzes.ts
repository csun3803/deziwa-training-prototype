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

/** 由 docs/旋回破碎机传动部与联轴部更换/pxz-drive-phase-quiz-seeds.json 生成；勿手改 */
export const PXZ_DRIVE_PHASE_QUIZ_SEEDS: TeachQuiz[] = [
  {
    id: "pxz-drive-p01",
    title: "现场开工 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 8,
    kind: "paper",
    phaseId: "P01",
    questions: [
      q("p01-1", "停机确认须覆盖破碎机与皮带机，主要是为了防止什么？", ["漏记停机台账影响物料统计", "油位读数偏高影响加油量", "远程或误送电造成设备突然启动", "锤头磨损过快缩短检修周期"], 2, "出处 S01 风险：未办停机或电气未断电关闸就拆传动，远程启动可造成人身伤害。"),
    ],
  },
  {
    id: "pxz-drive-p02",
    title: "入口与断润滑 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 8,
    kind: "paper",
    phaseId: "P02",
    questions: [
      q("p02-1", "拆卸传动部之前必须先完成什么？", ["拆下联轴部", "拆下油缸部并放空液压", "吊出主轴并锁悬挂销", "更换定锥衬板并降下偏心套"], 0, "出处 S03 / 表 2-4：须先拆下联轴部。"),
    ],
  },
  {
    id: "pxz-drive-p03",
    title: "抽出传动部 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 8,
    kind: "paper",
    phaseId: "P03",
    questions: [
      q("p03-1", "顶起螺栓顶开传动壳体时应如何操作？", ["选一颗顶起螺栓一次拧到顶，其余稍后补紧", "只松法兰螺栓，不装顶起螺栓，靠吊车直接提拉", "交替拧紧直至壳体与底架均匀分离", "先滑出传动部再用顶起螺栓校正法兰面"], 2, "出处 S06：手册 5.6.2（4）交替拧紧顶起螺栓。"),
    ],
  },
  {
    id: "pxz-drive-p04",
    title: "箱内解体 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 8,
    kind: "paper",
    phaseId: "P04",
    questions: [
      q("p04-1", "拉拔小齿轮时关于加热的正确说法是？", ["不必加热，匀速加大拉拔器载荷即可脱出", "齿面局部加热到约 150 ℃，配合拉拔器受力脱出", "外圆单点火焰加热至约 200 ℃，配合拉拔器快速脱出", "拉拔器受力同时可加热小齿轮体，不得加热齿面，不超过 180 ℃，勿单点加热"], 3, "出处 S11 / Q15：手册 5.6.3（6）。"),
    ],
  },
  {
    id: "pxz-drive-p05",
    title: "箱内组装 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 8,
    kind: "paper",
    phaseId: "P05",
    questions: [
      q("p05-1", "小齿轮热装前内孔膨胀量至少应达到？", ["套入顺利即可，不必测量", "0.10 mm", "0.14 mm", "0.20 mm"], 2, "出处 S20：手册 5.6.4（12）。"),
    ],
  },
  {
    id: "pxz-drive-p06",
    title: "回装与侧隙 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 10,
    kind: "paper",
    phaseId: "P06",
    questions: [
      q("p06-1", "传动部法兰 M24 涂润滑剂终拧力矩，8.8 级与 10.9 级分别是？", ["两级均按 500 N·m 终拧，不必区分", "8.8 级 705 N·m，10.9 级 500 N·m", "目测拧紧至法兰面贴合，扭矩用经验判定", "8.8 级 500 N·m，10.9 级 705 N·m"], 3, "出处 S23 / Q26：表 4-1 M24 涂润滑剂 8.8 级 500 N·m、10.9 级 705 N·m。"),
      q("p06-2", "大小齿轮侧隙合格范围是？", ["1.4～1.8 mm", "1.0～1.2 mm", "2.0～2.4 mm", "读数稳定即可，不必换算"], 0, "出处 S25：表 4-3 / 4.3.1（8）。"),
    ],
  },
  {
    id: "pxz-drive-p07",
    title: "检查与完工 阶段随堂测",
    status: "已发布",
    pass: 60,
    minutes: 8,
    kind: "paper",
    phaseId: "P07",
    questions: [
      q("p07-1", "空载后检查齿面接触斑点，正确做法与合格标准是？", ["端盖观察孔目视即可；齿长 40%、齿高 40% 即可", "拆下传动部再看；沿齿长、齿高均不小于 50%", "侧隙合格即视同斑点合格，不必再拆箱", "空载前着色查一次；空载后只看运行电流"], 1, "出处 S29 / Q32 / Q31：4.3.1（9）、5.6.6。"),
    ],
  },
];

