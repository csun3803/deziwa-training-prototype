import { PXZ_MODEL_MASTER } from "@/data/pxzPipelineIds";
import { PXZ_CONCAVE_MODEL_MASTER } from "@/data/pxzConcavePipelineIds";
import { PXZ_BEAM_MODEL_MASTER } from "@/data/pxzBeamPipelineIds";
import { PXZ_SHAFT_MODEL_MASTER } from "@/data/pxzShaftPipelineIds";
import { PXZ_QUIZ_BANK } from "@/data/pxzQuizBank";

export type PxzMode = "demo" | "practice" | "exam";

export type PxzQuiz = {
  id: string;
  q: string;
  options: string[];
  a: number;
  explain: string;
  /** 是否否决题（无编码） */
  veto?: boolean;
};

export type PxzTool = { id: string; name: string; ok?: boolean };

export type PxzBeat = {
  pick: string;
  tool?: string;
  flag: string;
  require?: string;
  quiz?: string;
  view?: string;
};

export type PxzStep = {
  id: string;
  title: string;
  phase: string;
  hint: string;
  risk: string;
  view: string;
  playable: boolean;
  collect?: string[];
  distract?: string[];
  sequence?: PxzBeat[];
  tools?: PxzTool[];
  dockAction?: { id: string; label: string };
  quiz?: PxzQuiz;
  quizAfter?: "collect" | "action";
};

export type PxzPracticeSess = {
  stepId: string;
  doneIds: string[];
  collected: string[];
  flags: Record<string, boolean>;
  quizOk: Record<string, boolean>;
  score: number;
  deduct: string[];
  errorLog?: import("@/types/training").SimOpErrorRecord[];
  finished: boolean;
  tool: string;
  belowPassWarned?: boolean;
};

export const PXZ_COURSE_ID = "pxz-annual";
export const PXZ_COURSE_TITLE = "旋回破碎机年度主要机械检修";

export function emptyPxzPractice(): PxzPracticeSess {
  return {
    stepId: "S01",
    doneIds: [],
    collected: [],
    flags: {},
    quizOk: {},
    score: 100,
    deduct: [],
    finished: false,
    tool: "",
  };
}

export type PxzDemoSess = import("@/types/training").PxzDemoSess;

export function emptyPxzDemo(): PxzDemoSess {
  return {
    stepId: "S01",
    doneIds: [],
    collected: [],
    flags: {},
    quizOk: {},
    finished: false,
    tool: "",
  };
}

export const PXZ_QUIZZES: Record<string, PxzQuiz> = {
  Q01: {
    id: "Q01",
    q: "下放油缸和偏心套，哪组工装必须同时到位？",
    options: [...PXZ_QUIZ_BANK.Q01.options],
    a: PXZ_QUIZ_BANK.Q01.a,
    explain: "油缸与偏心套须落到维修车平台，并用安装丝杠导向；手拉葫芦不能替代；电焊机、管道扳手等与本次工装无关。",
  },
  Q16: {
    id: "Q16",
    q: "进入本步，接下来应先做什么？",
    options: [...PXZ_QUIZ_BANK.Q16.options],
    a: PXZ_QUIZ_BANK.Q16.a,
    explain: "停机须由控制室统一调度并闭锁，再逐点现场确认；关联工艺未停会在作业区域继续来料。",
  },
  Q02: {
    id: "Q02",
    q: "液压泄压时，蓄能平衡缸如何处理？",
    options: [...PXZ_QUIZ_BANK.Q02.options],
    a: PXZ_QUIZ_BANK.Q02.a,
    explain: "蓄能器与泵站独立储压，泵站回零后蓄能器仍可能有压。带压拆管会喷射。",
    veto: true,
  },
  Q03: {
    id: "Q03",
    q: "电气挂牌完成后，怎样确认远程启动已闭锁？",
    options: [...PXZ_QUIZ_BANK.Q03.options],
    a: PXZ_QUIZ_BANK.Q03.a,
    explain: "只挂牌未试启动不能证明远程闭锁有效。应切到就地后试启动，主机必须完全不动。",
    veto: true,
  },
  Q17: {
    id: "Q17",
    q: "主回路与控制电源已挂牌后，远程启动许可应如何处理？",
    options: [...PXZ_QUIZ_BANK.Q17.options],
    a: PXZ_QUIZ_BANK.Q17.a,
    explain: "远程闭锁须在控制室工艺/程控侧落实，现场以联系与确认为主。",
  },
  Q04: {
    id: "Q04",
    q: "诊断发现定锥衬板磨损超限，下一步正确的做法是？",
    options: [...PXZ_QUIZ_BANK.Q04.options],
    a: PXZ_QUIZ_BANK.Q04.a,
    explain: "不能在腔内有横梁时进腔切割换板。须先自上而下拆除横梁、主轴，再进入定锥衬板更换工序。",
  },
};

export const PXZ_TOOL_ITEMS: { id: string; name: string; distract?: boolean }[] = [
  { id: "GFPXZ01001", name: "横梁液压顶升 G00612B" },
  { id: "GFPXZ01002", name: "维修车" },
  { id: "GFPXZ01003", name: "主轴服务平台 GFPXZ0101022" },
  { id: "GFPXZ01004", name: "液压扭矩扳手" },
  { id: "GFPXZ01005", name: "安装丝杠 G0065B-31" },
  { id: "GFPXZ01006", name: "千分尺" },
  { id: "GFPXZ01007", name: "千分表" },
  { id: "GFPXZ01008", name: "电焊机", distract: true },
  { id: "GFPXZ01009", name: "管道扳手", distract: true },
  { id: "GFPXZ01010", name: "手电钻", distract: true },
];

export const PXZ_STEPS: PxzStep[] = [
  {
    id: "S01",
    title: "核对工具备件",
    phase: "技术准备",
    hint: "点选本课必到工装，收入已核对清单。点错电焊机 / 管道扳手 / 手电钻会闪红。",
    risk: "维修车、顶升工装等须核对额定载荷并已标定，否则下放油缸等大件时可能失稳坠物。",
    view: "tools",
    playable: true,
    collect: ["GFPXZ01001", "GFPXZ01002", "GFPXZ01003", "GFPXZ01004", "GFPXZ01005", "GFPXZ01006", "GFPXZ01007"],
    distract: ["GFPXZ01008", "GFPXZ01009", "GFPXZ01010"],
    quiz: PXZ_QUIZZES.Q01,
    quizAfter: "collect",
  },
  {
    id: "S02",
    title: "通知停机",
    phase: "隔离验能",
    hint: "先完成【Q16】，再在场景中点选待确认停机位置。",
    risk: "给料、皮带未停稳就开工，破碎腔内余料可能继续落入或滑落，伤人损设备。",
    view: "safety",
    playable: true,
    collect: ["MDPXZ01011", "MDPXZ01012", "MDPXZ01013"],
    quiz: PXZ_QUIZZES.Q16,
    quizAfter: "collect",
  },
  {
    id: "S03",
    title: "电气隔离挂牌",
    phase: "隔离验能",
    hint: "先点高压柜分闸；再拿验电笔点验电孔；验电合格后拿挂锁牌点挂锁点挂牌；点就地盘断控制电源；完成后完成【Q17】远程许可确认。开口扳手是干扰项。",
    risk: "未完成电气隔离并挂牌，破碎机仍可能被远程或集中控制误启动。",
    view: "electrical",
    playable: true,
    tools: [
      { id: "TGPXZ01017", name: "挂锁与禁止合闸牌", ok: true },
      { id: "TGPXZ01015", name: "验电笔", ok: true },
      { id: "TGPXZ01016", name: "开口扳手" },
    ],
    sequence: [
      { pick: "MDPXZ01014", flag: "hvOpen", view: "electrical" },
      { pick: "MDPXZ01018", tool: "TGPXZ01015", flag: "hvTested", view: "electrical" },
      { pick: "MDPXZ01019", tool: "TGPXZ01017", flag: "hvLocked", require: "hvTested", view: "electrical" },
      { pick: "MDPXZ01020", flag: "ctrlLoop", view: "local" },
    ],
    quiz: PXZ_QUIZZES.Q17,
  },
  {
    id: "S04",
    title: "液压与蓄能器泄压",
    phase: "隔离验能",
    hint: "停泵 → 关截止阀 → 泵站泄压。蓄能器须单独点选并答对题目后再泄压。",
    risk: "液压系统未泄压就拆管，高压油可能喷射伤人并污染环境。",
    view: "hydraulic",
    playable: true,
    sequence: [
      { pick: "MDPXZ01021", flag: "pumpOff" },
      { pick: "MDPXZ01022", flag: "valveClosed" },
      { pick: "MDPXZ01023", flag: "hydZero" },
      { pick: "MDPXZ01024", flag: "accAsked", quiz: "Q02" },
      { pick: "MDPXZ01025", flag: "accZero", require: "accAsked" },
    ],
    quiz: PXZ_QUIZZES.Q02,
  },
  {
    id: "S05",
    title: "润滑与气源隔离",
    phase: "隔离验能",
    hint: "分别点润滑站、干油系统、气源阀，三路回零后可进入下一步。",
    risk: "气路残压未排净或润滑泵误启动，拆卸时介质可能喷出、部件可能突然动作。",
    view: "lube",
    playable: true,
    collect: ["MDPXZ01026", "MDPXZ01027", "MDPXZ01028"],
  },
  {
    id: "S06",
    title: "试启动验能",
    phase: "隔离验能",
    hint: "就地盘切到就地，点试启动并答题；答对后警示牌出现在厂区四角上空，四角都点落即可，顺序不限。",
    risk: "只做挂牌不做试启动，无法确认远程回路确已闭锁。",
    view: "local",
    playable: true,
    sequence: [
      { pick: "MDPXZ01029", flag: "localMode", view: "local" },
      { pick: "MDPXZ01030", flag: "tryStart", require: "localMode", quiz: "Q03", view: "local" },
    ],
    collect: ["MDPXZ01031", "MDPXZ01032", "MDPXZ01033", "MDPXZ01034"],
    quiz: PXZ_QUIZZES.Q03,
  },
  {
    id: "S07",
    title: "许可与防护",
    phase: "许可清料",
    hint: "先点许可箱，再勾选起重与高处许可，最后点齐四项 PPE。",
    risk: "本步须办起重与高处作业许可：无持证指挥不得吊运；高处未防坠有坠落伤人的风险。",
    view: "overview",
    playable: true,
    sequence: [{ pick: "MDPXZ01037", flag: "permitOpen", view: "overview" }],
    collect: ["MDPXZ01035", "MDPXZ01036", "MDPXZ01038", "MDPXZ01039", "MDPXZ01040", "MDPXZ01041"],
  },
  {
    id: "S08",
    title: "上部清料",
    phase: "许可清料",
    hint: "依次清除受料斗、破碎腔、臂衬板积料。",
    risk: "横梁臂内残料可达约 10 t，未清净就起吊易超载或坠物。",
    view: "hopper",
    playable: true,
    sequence: [
      { pick: "MDPXZ01042", flag: "hopperClear", view: "hopper" },
      { pick: "MDPXZ01043", flag: "cavityClear", view: "hopper" },
      { pick: "MDPXZ01045", flag: "armClear", view: "hopper" },
    ],
  },
  {
    id: "S09",
    title: "出料仓清料",
    phase: "许可清料",
    hint: "先清出料仓至维修平台以下，再插入皮带锁定销。",
    risk: "出料仓须清至维修平台以下再允许维修车进场，否则车辆可能顶撞油缸并造成人身伤害。",
    view: "discharge",
    playable: true,
    sequence: [
      { pick: "MDPXZ01046", flag: "dischargeClear", view: "discharge" },
      { pick: "MDPXZ01047", flag: "beltLocked", view: "discharge" },
    ],
  },
  {
    id: "S10",
    title: "诊断与更换清单",
    phase: "许可清料",
    hint: "查看衬板与油样后点生成清单，确认记录并完成现场题。",
    risk: "定锥衬板磨损超限时，不可保留横梁、进腔切割更换；应另行组织拆横梁后按规程更换。",
    view: "hopper",
    playable: true,
    collect: ["MDPXZ01048", "MDPXZ01049"],
    quiz: PXZ_QUIZZES.Q04,
  },
  { id: "S11", title: "回转吊与吊索", phase: "拆横梁主轴", hint: "", risk: "", view: "overview", playable: false },
  { id: "S12", title: "顶升拆横梁螺栓", phase: "拆横梁主轴", hint: "", risk: "", view: "overview", playable: false },
  { id: "S13", title: "吊出横梁", phase: "拆横梁主轴", hint: "", risk: "", view: "overview", playable: false },
  { id: "S14", title: "吊出主轴", phase: "拆横梁主轴", hint: "", risk: "", view: "overview", playable: false },
  { id: "S15", title: "检查轴颈与上盘", phase: "拆横梁主轴", hint: "", risk: "", view: "overview", playable: false },
  { id: "S16", title: "维修车就位断管", phase: "下放检查", hint: "", risk: "", view: "overview", playable: false },
  { id: "S17", title: "下放油缸", phase: "下放检查", hint: "", risk: "", view: "overview", playable: false },
  { id: "S18", title: "下放偏心套", phase: "下放检查", hint: "", risk: "", view: "overview", playable: false },
  { id: "S19", title: "检查底架铜套", phase: "下放检查", hint: "", risk: "", view: "overview", playable: false },
  { id: "S20", title: "检查偏心铜套", phase: "下放检查", hint: "", risk: "", view: "overview", playable: false },
  { id: "S21", title: "检查摩擦盘", phase: "下放检查", hint: "", risk: "", view: "overview", playable: false },
  { id: "S22", title: "目视检查齿轮", phase: "下放检查", hint: "", risk: "", view: "overview", playable: false },
  { id: "S23", title: "回装偏心套", phase: "回装试车", hint: "", risk: "", view: "overview", playable: false },
  { id: "S24", title: "回装油缸", phase: "回装试车", hint: "", risk: "", view: "overview", playable: false },
  { id: "S25", title: "回装主轴", phase: "回装试车", hint: "", risk: "", view: "overview", playable: false },
  { id: "S26", title: "回装横梁拧紧", phase: "回装试车", hint: "", risk: "", view: "overview", playable: false },
  { id: "S27", title: "测量齿轮侧隙", phase: "回装试车", hint: "", risk: "", view: "overview", playable: false },
  { id: "S28", title: "调整侧隙", phase: "回装试车", hint: "", risk: "", view: "overview", playable: false },
  { id: "S29", title: "恢复与清场", phase: "回装试车", hint: "", risk: "", view: "overview", playable: false },
  { id: "S30", title: "解除隔离", phase: "回装试车", hint: "", risk: "", view: "overview", playable: false },
  { id: "S31", title: "试车前检查", phase: "回装试车", hint: "", risk: "", view: "overview", playable: false },
  { id: "S32", title: "点动空载负载", phase: "回装试车", hint: "", risk: "", view: "overview", playable: false },
  { id: "S33", title: "记录移交与复紧", phase: "回装试车", hint: "", risk: "", view: "overview", playable: false },
];

export const PXZ_PLAYABLE = PXZ_STEPS.filter((s) => s.playable);

export function pxzNo(step: PxzStep) {
  const m = /^S(\d+)$/i.exec(step.id);
  if (m) return m[1].padStart(2, "0");
  const i = PXZ_STEPS.findIndex((s) => s.id === step.id);
  return String(Math.max(i, 0) + 1).padStart(2, "0");
}

export function pxzToolName(id: string) {
  return PXZ_TOOL_ITEMS.find((t) => t.id === id)?.name || id;
}

const REGISTRY_PICK_LABELS = Object.fromEntries(
  [...PXZ_MODEL_MASTER, ...PXZ_CONCAVE_MODEL_MASTER, ...PXZ_BEAM_MODEL_MASTER, ...PXZ_SHAFT_MODEL_MASTER].map((m) => [
    m.modelId,
    m.label,
  ]),
);

export function pxzPickLabel(id: string) {
  if (REGISTRY_PICK_LABELS[id]) return REGISTRY_PICK_LABELS[id];
  const legacy: Record<string, string> = {
    "obj-ctrl": "控制室话机",
    "obj-ctrl-lock": "远程闭锁",
  };
  return legacy[id] || pxzToolName(id);
}

export function pxzModeLabel(mode: PxzMode) {
  if (mode === "demo") return "演示";
  if (mode === "exam") return "考核";
  return "练习";
}

/** 演示模式三维左下角操作指引：与课包 `operations[].guide` 同源；练习/考核不展示 */
export const PXZ_OP_GUIDES: Record<string, string> = {
  "S01.OP1": "在工装区点选本课必到的七件工装，不要点电焊机、管道扳手、手电钻。",
  "S01.OP2": "对照已核对工装，完成本步现场题。",
  "S02.OP1": "先明确停机安排：由控制室调度停机，再到现场逐点确认。",
  "S02.OP2": "在场景中点选已停稳的设备，三台都要点到。",
  "S03.OP1": "点高压柜分闸，断开主回路。",
  "S03.OP2": "从隔离工具台拿起验电笔，不要拿开口扳手或挂锁与禁止合闸牌。",
  "S03.OP3": "用验电笔点验电孔，确认无电。",
  "S03.OP4": "拿起挂锁与禁止合闸牌，不要拿开口扳手或验电笔。",
  "S03.OP5": "点挂锁点，完成主回路挂牌闭锁。",
  "S03.OP6": "切到就地盘，断开控制电源。",
  "S03.OP7": "确认远程启动许可已由控制室闭锁。",
  "S04.OP1": "点液压泵停按钮，先停泵。",
  "S04.OP2": "关闭液压截止阀。",
  "S04.OP3": "打开泵站泄压阀，确认压力表回零。",
  "S04.OP4": "点选蓄能平衡缸，准备单独泄压。",
  "S04.OP5": "判断蓄能器是否必须单独泄压并回零。",
  "S04.OP6": "打开蓄能器泄压阀，确认压力表回零。",
  "S05.OP1": "分别点润滑站、干油系统、气源阀，三路都要隔离。",
  "S06.OP1": "将就地盘切到就地模式。",
  "S06.OP2": "点试启动，验证远程是否已闭锁。",
  "S06.OP3": "根据试启动结果，确认远程闭锁是否有效。",
  "S06.OP4": "四角警示牌都要点落到地面，顺序不限。",
  "S07.OP1": "点厂区入口许可箱，查看起重与高处作业许可。",
  "S07.OP2": "起重许可、高处许可都要勾选，漏一项不能完成。",
  "S07.OP3": "点齐安全帽、安全鞋、防护眼镜、手套四项 PPE（手册要求必备，未规定穿戴顺序）。",
  "S08.OP1": "点受料斗积料，清到斗底露出。",
  "S08.OP2": "点破碎腔积料，把腔内清空。",
  "S08.OP3": "点横梁帽/臂衬板料仓积料，凿除后露出吊耳。",
  "S09.OP1": "点出料仓物料，清至维修平台以下，留出进车空间。",
  "S09.OP2": "点皮带锁定点，插入锁定销。",
  "S10.OP1": "点定锥衬板查看磨损。只查看、不拆卸，不在此步更换衬板。",
  "S10.OP2": "点油样瓶查看。若见铜或青铜色颗粒，记住解体后要重点检查铜套。",
  "S10.OP3": "衬板、油样都看完后，点场景中的「生成清单」标牌或按钮；诊断清单将自动呈现数秒。",
  "S10.OP5": "衬板磨损已确认为超限，选择正确的下一步做法。",
};

export function currentOpId(
  step: PxzStep,
  collected: string[],
  flags: Record<string, boolean>,
  quizOk: Record<string, boolean>,
  tool: string,
): string | null {
  const gotAll = (ids?: string[]) => !!ids?.length && ids.every((id) => collected.includes(id));
  if (step.id === "S01") {
    if (!gotAll(step.collect)) return "S01.OP1";
    if (!quizOk.Q01) return "S01.OP2";
    return null;
  }
  if (step.id === "S02") {
    if (!quizOk.Q16) return "S02.OP1";
    if (!gotAll(step.collect)) return "S02.OP2";
    return null;
  }
  if (step.id === "S03") {
    if (!flags.hvOpen) return "S03.OP1";
    if (!flags.hvTested && tool !== "TGPXZ01015") return "S03.OP2";
    if (!flags.hvTested) return "S03.OP3";
    if (!flags.hvLocked && tool !== "TGPXZ01017") return "S03.OP4";
    if (!flags.hvLocked) return "S03.OP5";
    if (!flags.ctrlLoop) return "S03.OP6";
    if (!quizOk.Q17) return "S03.OP7";
    return null;
  }
  if (step.id === "S04") {
    if (!flags.pumpOff) return "S04.OP1";
    if (!flags.valveClosed) return "S04.OP2";
    if (!flags.hydZero) return "S04.OP3";
    if (!flags.accAsked && !quizOk.Q02) return "S04.OP4";
    if (!quizOk.Q02) return "S04.OP5";
    if (!flags.accZero) return "S04.OP6";
    return null;
  }
  if (step.id === "S05") {
    if (!gotAll(step.collect)) return "S05.OP1";
    return null;
  }
  if (step.id === "S06") {
    if (!flags.localMode) return "S06.OP1";
    if (!flags.tryStart) return "S06.OP2";
    if (!quizOk.Q03) return "S06.OP3";
    if (!gotAll(step.collect)) return "S06.OP4";
    return null;
  }
  if (step.id === "S07") {
    if (!flags.permitOpen) return "S07.OP1";
    const permits = ["MDPXZ01035", "MDPXZ01036"];
    if (!permits.every((id) => collected.includes(id))) return "S07.OP2";
    const ppe = ["MDPXZ01038", "MDPXZ01039", "MDPXZ01040", "MDPXZ01041"];
    if (!ppe.every((id) => collected.includes(id))) return "S07.OP3";
    return null;
  }
  if (step.id === "S08") {
    if (!flags.hopperClear) return "S08.OP1";
    if (!flags.cavityClear) return "S08.OP2";
    if (!flags.armClear) return "S08.OP3";
    return null;
  }
  if (step.id === "S09") {
    if (!flags.dischargeClear) return "S09.OP1";
    if (!flags.beltLocked) return "S09.OP2";
    return null;
  }
  if (step.id === "S10") {
    if (!collected.includes("MDPXZ01048")) return "S10.OP1";
    if (!collected.includes("MDPXZ01049")) return "S10.OP2";
    if (!flags.listGen) return "S10.OP3";
    if (!flags.listConfirm) return "S10.OP3";
    if (!quizOk.Q04) return "S10.OP5";
    return null;
  }
  return null;
}

export function currentOpGuide(
  step: PxzStep,
  collected: string[],
  flags: Record<string, boolean>,
  quizOk: Record<string, boolean>,
  tool: string,
): string {
  const id = currentOpId(step, collected, flags, quizOk, tool);
  return id ? PXZ_OP_GUIDES[id] || "" : "";
}
