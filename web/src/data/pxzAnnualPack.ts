import type { CoursePack, CourseSimOp } from "@/types/training";
import { simOpKindFromHow } from "@/lib/course-editor";
import { DEFAULT_COURSE_SCORING } from "@/lib/sim-scoring";
import { PXZ_CAMERA_MASTER, PXZ_MODEL_MASTER } from "@/data/pxzPipelineIds";
import { rebuildPackCatalog } from "@/lib/course-editor";
import { PXZ_QUIZ_BANK } from "@/data/pxzQuizBank";

function packChoiceQuiz(qid: keyof typeof PXZ_QUIZ_BANK, stem: string, explain?: string) {
  const row = PXZ_QUIZ_BANK[qid];
  return { stem, options: [...row.options], answer: row.a, explain };
}

function op(
  order: number,
  doneLabel: string,
  how: string,
  guide: string,
  clipNote: string,
  extra?: Partial<CourseSimOp>,
): CourseSimOp {
  return {
    id: extra?.id || `OP${order}`,
    order,
    doneLabel,
    kind: extra?.kind || simOpKindFromHow(how),
    how,
    completion: extra?.completion || "点一次即可",
    guide,
    clipNote,
    clipId: extra?.clipId,
    brief: extra?.brief,
    stem: extra?.stem,
    options: extra?.options,
    answer: extra?.answer,
    explain: extra?.explain,
    quizId: extra?.quizId,
    targets: extra?.targets,
    distractors: extra?.distractors,
    unlockQuizId: extra?.unlockQuizId,
    bindFlag: extra?.bindFlag,
    requireToolId: extra?.requireToolId,
    diagnosisList: extra?.diagnosisList,
    confirmLabel: extra?.confirmLabel,
    onPass: extra?.onPass,
    cameraId: extra?.cameraId,
    prompt: extra?.prompt,
    sceneReveal: extra?.sceneReveal,
    demoCheckList: extra?.demoCheckList,
  };
}

const href = "/sim/pxz-annual";

const PXZ_ANNUAL_SECTIONS = [
    {
      title: "技术准备",
      phaseId: "P01",
      lessons: [
        {
          no: "S01",
          stepId: "S01",
          title: "核对工具备件",
          href,
          risk: "维修车、顶升工装等须核对额定载荷并已标定，否则下放油缸等大件时可能失稳坠物。",
          camera: "工装区",
          cameraId: "JW001",
          sceneProps: { showToolsPallet: true },
          checkList: { demo: "named", practice: "progress" },
          operations: [
            op(1, "工装核对", "场景点选题", "在工装区点选规定的七件工装，不要点电焊机、管道扳手、手电钻。", "正选工装点中后变绿并保持；干扰项点选闪红不计入", {
              id: "S01.OP1",
              prompt: "点选规定工装",
              completion: "乱序点齐",
              targets: [
                { label: "横梁液压顶升 G00612B", modelId: "GF001" },
                { label: "维修车", modelId: "GF002" },
                { label: "主轴服务平台 G1022", modelId: "GF003" },
                { label: "液压扭矩扳手", modelId: "GF004" },
                { label: "安装丝杠 G0065B-31", modelId: "GF005" },
                { label: "千分尺", modelId: "GF006" },
                { label: "千分表", modelId: "GF007" },
              ],
              distractors: [
                { label: "电焊机", modelId: "GF008" },
                { label: "管道扳手", modelId: "GF009" },
                { label: "手电钻", modelId: "GF010" },
              ],
            }),
            op(2, "现场题", "浮层单选", "对照已核对的工装，选择正确的一组。", "浮层单选题 Q01", {
              id: "S01.OP2",
              quizId: "Q01",
              ...packChoiceQuiz(
                "Q01",
                "下放油缸和偏心套，哪组工装必须同时到位？",
                "油缸与偏心套须落到维修车平台，并用安装丝杠导向；手拉葫芦不能替代；电焊机、管道扳手等与本次工装无关。",
              ),
            }),
          ],
        },
      ],
    },
    {
      title: "隔离验能",
      phaseId: "P02",
      quizId: "pxz-annual-p02",
      lessons: [
        {
          no: "S02",
          stepId: "S02",
          title: "通知停机",
          href,
          risk: "给料、皮带未停稳就开工，破碎腔内余料可能继续落入或滑落，伤人损设备。",
          camera: "控制室侧",
          cameraId: "JW002",
          checkList: { demo: "named", practice: "progress" },
          operations: [
            op(1, "Q16 停机要点", "浮层单选", "先明确停机安排：由控制室调度停机，再到现场逐点确认。", "浮层 Q16；答对后显示三台停机确认体", {
              id: "S02.OP1",
              quizId: "Q16",
              ...packChoiceQuiz("Q16", "开始停机确认前，应先做什么？", "停机须由控制室统一调度并闭锁，再逐点现场确认；关联工艺未停会在作业区域继续来料。"),
            }),
            op(2, "设备已停确认", "场景点选题", "在场景中点选已停稳的设备，三台都要点到。", "点选三台已停设备确认", {
              id: "S02.OP2",
              prompt: "在场景中选择需要停机的设备",
              unlockQuizId: "Q16",
              sceneReveal: "stopConfirm",
              completion: "乱序点齐",
              targets: [
                { label: "破碎机（确认已停）", modelId: "MD001" },
                { label: "皮带机（确认已停）", modelId: "MD002" },
                { label: "给料设备（确认已停）", modelId: "MD003" },
              ],
            }),
          ],
        },
        {
          no: "S03",
          stepId: "S03",
          title: "电气隔离挂牌",
          href,
          risk: "未完成电气隔离并挂牌，破碎机仍可能被远程或集中控制误启动。",
          camera: "高压柜",
          cameraId: "JW003",
          sceneProps: { showIsoTools: true },
          operations: [
            op(1, "分闸", "场景点选", "点高压柜分闸，断开主回路。", "点选高压柜分闸把手；把手转至分位；主回路带电指示与合闸位置反馈熄灭", {
              id: "S03.OP1",
              prompt: "按顺序完成电气隔离",
              cameraId: "JW003",
              bindFlag: "hvOpen",
              targets: [{ label: "高压柜分闸", modelId: "MD004" }],
            }),
            op(2, "拿起验电笔", "拿起工具", "从隔离工具台拿起验电笔，不要拿开口扳手或挂锁与禁止合闸牌。", "点隔离工具台上验电笔；拾取动画，笔随视点/手部可见；台面该项消失；错拿开口扳手或挂锁牌闪红", {
              id: "S03.OP2",
              targets: [{ label: "验电笔", modelId: "TG002" }],
              distractors: [
                { label: "开口扳手", modelId: "TG003" },
                { label: "挂锁与禁止合闸牌", modelId: "TG001" },
              ],
            }),
            op(3, "验电", "持工具点选", "用验电笔点验电孔，确认无电。", "须已持验电笔，否则点验电孔无效；笔尖点验电孔，带电指示灭", {
              id: "S03.OP3",
              requireToolId: "TG002",
              bindFlag: "hvTested",
              targets: [{ label: "验电孔", modelId: "MD005" }],
            }),
            op(4, "拿起挂锁牌", "拿起工具", "拿起挂锁与禁止合闸牌，不要拿开口扳手或验电笔。", "点工具台挂锁与禁止合闸牌；拾取后手持可见，台面消失；错拿开口扳手或验电笔闪红", {
              id: "S03.OP4",
              targets: [{ label: "挂锁与禁止合闸牌", modelId: "TG001" }],
              distractors: [
                { label: "开口扳手", modelId: "TG003" },
                { label: "验电笔", modelId: "TG002" },
              ],
            }),
            op(5, "主回路挂牌", "持工具点选", "点挂锁点，完成主回路挂牌闭锁。", "须已持挂锁与牌，否则挂锁点无效；锁与牌挂上挂锁点动画", {
              id: "S03.OP5",
              requireToolId: "TG001",
              bindFlag: "hvLocked",
              targets: [{ label: "挂锁点", modelId: "MD006" }],
            }),
            op(6, "控制回路", "场景点选", "切到就地盘，断开控制电源。", "就地盘控制电源断开", {
              id: "S03.OP6",
              cameraId: "JW004",
              bindFlag: "ctrlLoop",
              targets: [{ label: "就地盘控制电源", modelId: "MD007" }],
            }),
            op(7, "Q17 远程许可", "浮层单选", "确认远程启动许可已由控制室闭锁。", "浮层 Q17", {
              id: "S03.OP7",
              quizId: "Q17",
              cameraId: "JW002",
              ...packChoiceQuiz("Q17", "主回路与控制电源已挂牌后，远程启动许可应如何处理？", "远程闭锁须在控制室工艺/程控侧落实，现场以联系与确认为主。"),
            }),
          ],
        },
        {
          no: "S04",
          stepId: "S04",
          title: "液压与蓄能器泄压",
          href,
          risk: "液压系统未泄压就拆管，高压油可能喷射伤人并污染环境。",
          camera: "液压站",
          cameraId: "JW005",
          operations: [
            op(1, "停泵", "场景点选", "点液压泵停按钮，先停泵。", "液压泵停按钮按下", {
              id: "S04.OP1",
              bindFlag: "pumpOff",
              targets: [{ label: "液压泵停", modelId: "MD008" }],
            }),
            op(2, "关截止阀", "场景点选", "关闭液压截止阀。", "截止阀关闭", {
              id: "S04.OP2",
              bindFlag: "valveClosed",
              targets: [{ label: "液压截止阀", modelId: "MD009" }],
            }),
            op(3, "泵站泄压", "场景点选", "打开泵站泄压阀，确认压力表回零。", "打开泄压阀，泵站压力表回零", {
              id: "S04.OP3",
              bindFlag: "hydZero",
              targets: [{ label: "泵站泄压阀", modelId: "MD010" }],
            }),
            op(4, "点选蓄能器", "场景点选", "点选蓄能平衡缸，准备单独泄压。", "点选蓄能平衡缸，进入 Q02", {
              id: "S04.OP4",
              targets: [{ label: "蓄能平衡缸", modelId: "MD011" }],
            }),
            op(5, "Q02 蓄能器泄压", "浮层单选", "判断蓄能器是否必须单独泄压并回零。", "浮层 Q02（否决 V02）", {
              id: "S04.OP5",
              quizId: "Q02",
              examVeto: true,
              vetoCode: "V02",
              ...packChoiceQuiz("Q02", "液压泄压时，蓄能平衡缸如何处理？", "蓄能器与泵站独立储压，泵站回零后蓄能器仍可能有压。带压拆管会喷射。"),
            }),
            op(6, "蓄能器回零", "场景点选", "打开蓄能器泄压阀，确认压力表回零。", "蓄能器泄压，蓄能压力表回零", {
              id: "S04.OP6",
              bindFlag: "accZero",
              targets: [{ label: "蓄能器泄压阀", modelId: "MD012" }],
            }),
          ],
        },
        {
          no: "S05",
          stepId: "S05",
          title: "润滑与气源隔离",
          href,
          risk: "气路残压未排净或润滑泵误启动，拆卸时介质可能喷出、部件可能突然动作。",
          camera: "润滑与气源",
          cameraId: "JW006",
          checkList: { demo: "named", practice: "progress" },
          operations: [
            op(1, "三路隔离", "场景点选题", "分别点润滑站、干油系统、气源阀，三路都要隔离。", "润滑、干油、气源三路隔离反馈", {
              id: "S05.OP1",
              completion: "乱序点齐",
              targets: [
                { label: "润滑站", modelId: "MD013" },
                { label: "干油系统", modelId: "MD014" },
                { label: "气源阀", modelId: "MD015" },
              ],
            }),
          ],
        },
        {
          no: "S06",
          stepId: "S06",
          title: "试启动验能",
          href,
          risk: "只做挂牌不做试启动，无法确认远程回路确已闭锁。",
          camera: "就地盘",
          cameraId: "JW004",
          operations: [
            op(1, "就地模式", "场景点选", "将就地盘切到就地模式。", "就地/远程切到就地", {
              id: "S06.OP1",
              cameraId: "JW004",
              bindFlag: "localMode",
              targets: [{ label: "就地模式", modelId: "MD016" }],
            }),
            op(2, "试启动", "场景点选", "点试启动，验证远程是否已闭锁。", "试启动按钮按下，主机无动作", {
              id: "S06.OP2",
              cameraId: "JW004",
              bindFlag: "tryStart",
              targets: [{ label: "试启动", modelId: "MD017" }],
            }),
            op(3, "试启动验能", "浮层单选", "根据试启动结果，确认远程闭锁是否有效。", "浮层 Q03；答对后四角警示牌悬空琥珀闪烁并切全景（否决 V01）", {
              id: "S06.OP3",
              quizId: "Q03",
              examVeto: true,
              vetoCode: "V01",
              ...packChoiceQuiz("Q03", "电气挂牌完成后，怎样确认远程启动已闭锁？", "只挂牌未试启动不能证明远程闭锁有效。应切到就地后试启动，主机必须完全不动。"),
              onPass: {
                cameraId: "JW007",
                revealModelIds: ["MD018", "MD019", "MD020", "MD021"],
                revealState: "hoisted",
              },
            }),
            op(4, "四角警示牌", "场景点选题", "四角警示牌都要点落到地面，顺序不限。", "答对 Q03 后四角警示牌悬空琥珀闪烁；点选后牌落下，乱序点齐即可；Web 右栏一条「四角警示牌 n/4」；落地后不高亮", {
              id: "S06.OP4",
              prompt: "落实现场警示标识",
              cameraId: "JW007",
              completion: "乱序点齐",
              demoCheckList: false,
              targets: [
                { label: "西南角警示牌", modelId: "MD018" },
                { label: "东南角警示牌", modelId: "MD019" },
                { label: "东北角警示牌", modelId: "MD020" },
                { label: "西北角警示牌", modelId: "MD021" },
              ],
            }),
          ],
        },
      ],
    },
    {
      title: "许可清料",
      phaseId: "P03",
      quizId: "pxz-annual-p03",
      lessons: [
        {
          no: "S07",
          stepId: "S07",
          title: "许可与防护",
          href,
          risk: "本步须办起重与高处作业许可：无持证指挥不得吊运；高处未防坠有坠落伤人的风险。",
          camera: "厂区全景",
          cameraId: "JW007",
          sceneProps: { showPermit: true },
          checkList: { demo: "named", practice: "progress" },
          operations: [
            op(1, "许可箱", "场景点选", "点厂区入口许可箱，查看起重与高处作业许可。", "打开许可箱，显示许可项", {
              id: "S07.OP1",
              bindFlag: "permitOpen",
              targets: [{ label: "许可箱", modelId: "MD022" }],
            }),
            op(2, "作业许可", "场景点选题", "起重许可、高处许可都要勾选，漏一项不能完成。", "勾选起重、高处作业许可", {
              id: "S07.OP2",
              completion: "乱序点齐",
              targets: [
                { label: "起重许可", modelId: "MD023" },
                { label: "高处许可", modelId: "MD024" },
              ],
            }),
            op(3, "PPE", "场景点选题", "点齐安全帽、安全鞋、防护眼镜、手套四项 PPE（手册要求必备，未规定穿戴顺序）。", "四项 PPE 穿戴状态（顺序不限）", {
              id: "S07.OP3",
              completion: "乱序点齐",
              targets: [
                { label: "安全帽", modelId: "MD025" },
                { label: "安全鞋", modelId: "MD026" },
                { label: "防护眼镜", modelId: "MD027" },
                { label: "手套", modelId: "MD028" },
              ],
            }),
          ],
        },
        {
          no: "S08",
          stepId: "S08",
          title: "上部清料",
          href,
          risk: "横梁臂内残料可达约 10 t，未清净就起吊易超载或坠物。",
          camera: "受料斗 / 腔上",
          cameraId: "JW008",
          sceneProps: { showHopperClear: true },
          operations: [
            op(1, "受料斗清料", "场景点选", "点受料斗积料，清到斗底露出。", "受料斗积料清除", {
              id: "S08.OP1",
              bindFlag: "hopperClear",
              targets: [{ label: "受料斗积料", modelId: "MD029" }],
            }),
            op(2, "腔内清料", "场景点选", "点破碎腔积料，把腔内清空。", "破碎腔积料清除", {
              id: "S08.OP2",
              bindFlag: "cavityClear",
              targets: [{ label: "破碎腔积料", modelId: "MD030" }],
            }),
            op(3, "臂衬板清料", "场景点选", "点横梁帽/臂衬板料仓积料，凿除后露出吊耳。", "臂料仓凿除，吊耳露出", {
              id: "S08.OP3",
              bindFlag: "armClear",
              targets: [{ label: "臂衬板积料", modelId: "MD031" }],
            }),
          ],
        },
        {
          no: "S09",
          stepId: "S09",
          title: "出料仓清料",
          href,
          risk: "出料仓须清至维修平台以下再允许维修车进场，否则车辆可能顶撞油缸并造成人身伤害。",
          camera: "出料仓",
          cameraId: "JW009",
          sceneProps: { showDischarge: true },
          operations: [
            op(1, "出料仓清料", "场景点选", "点出料仓物料，清至维修平台以下，留出进车空间。", "出料仓清至维修平台以下", {
              id: "S09.OP1",
              bindFlag: "dischargeClear",
              targets: [{ label: "出料仓物料", modelId: "MD032" }],
            }),
            op(2, "皮带锁定", "场景点选", "点皮带锁定点，插入锁定销。", "皮带锁定销插入", {
              id: "S09.OP2",
              bindFlag: "beltLocked",
              targets: [{ label: "皮带锁定", modelId: "MD033" }],
            }),
          ],
        },
        {
          no: "S10",
          stepId: "S10",
          title: "诊断与更换清单",
          href,
          risk: "定锥衬板磨损超限时，不可保留横梁、进腔切割更换；应另行组织拆横梁后按规程更换。",
          camera: "受料斗 / 腔上",
          cameraId: "JW008",
          sceneProps: { showDiagnose: true },
          operations: [
            op(1, "查看衬板", "场景点选", "点定锥衬板查看磨损。只查看、不拆卸，不在此步更换衬板。", "定锥衬板磨损/裂纹标注「超限」（只看不拆，剧本固定）", {
              id: "S10.OP1",
              targets: [{ label: "定锥衬板", modelId: "MD034" }],
            }),
            op(2, "油样", "场景点选", "点油样瓶查看。若见铜或青铜色颗粒，记住解体后要重点检查铜套。", "油样瓶检查，铜/青铜颗粒高亮", {
              id: "S10.OP2",
              targets: [{ label: "油样瓶", modelId: "MD035" }],
            }),
            op(3, "生成清单", "场景点选", "衬板、油样都看完后，点场景中的「生成清单」标牌或按钮；清单自动呈现数秒后进入答题。", "点标牌生成清单；诊断记录浮层自动停留约 5 秒后关闭", {
              id: "S10.OP3",
              prompt: "办理本步诊断记录",
              bindFlag: "listGen",
              targets: [{ label: "生成清单", modelId: "MD036" }],
              stem: "诊断记录",
              diagnosisDwellSec: 5,
              diagnosisList: [
                { id: "row-liner", label: "定锥衬板磨损超限" },
                { id: "row-oil", label: "油样含铜/青铜颗粒，解体后重点查铜套" },
              ],
            }),
            op(4, "Q04 衬板处置", "浮层单选", "衬板磨损已确认为超限，选择正确的下一步做法。", "浮层 Q04 四选一", {
              id: "S10.OP5",
              quizId: "Q04",
              ...packChoiceQuiz(
                "Q04",
                "诊断发现定锥衬板磨损超限，下一步正确的做法是？",
                "不能在腔内有横梁时进腔切割换板。须先自上而下拆除横梁、主轴，再进入定锥衬板更换工序。",
              ),
            }),
          ],
        },
      ],
    },
];

export const PXZ_ANNUAL_PACK: CoursePack = {
  code: "SOP-PXZ-ANNUAL",
  scoring: { ...DEFAULT_COURSE_SCORING, practicePassLine: 60 },
  sections: PXZ_ANNUAL_SECTIONS,
  files: [
    { name: "PSZ2000-B 年度检修 SOP.pdf", size: "—", by: "机电部", date: "11-19 14:00", kind: "pdf" },
    { name: "工器具与测量标准.xlsx", size: "—", by: "机电部", date: "11-19 14:00", kind: "xls" },
  ],
};

rebuildPackCatalog(PXZ_ANNUAL_PACK, PXZ_CAMERA_MASTER, PXZ_MODEL_MASTER);
