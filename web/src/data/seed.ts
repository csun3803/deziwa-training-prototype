// @ts-nocheck
/* Demo seed — edit here for React app; optional re-extract from archive/prototype-html/js/app.js via scripts/extract-seed.mjs */

import { PXZ_ANNUAL_PACK } from "./pxzAnnualPack";
import { PXZ_CONCAVE_PACK } from "./pxzConcavePack";
import { PXZ_BEAM_PACK } from "./pxzBeamPack";
import { PXZ_SHAFT_PACK } from "./pxzShaftPack";

export const STORE_KEY = "dzw-px-demo-v10";

export const USERS = {
  gang: { id: "gang", name: "刚工", role: "learner", roleName: "机修学员", org: "机电部", post: "机修" },
  admin: { id: "admin", name: "刘管理员", role: "admin", roleName: "培训管理员", org: "机电部", post: "培训管理" }
};

export const TODOS = [
  { title: "旋回破碎机年度主要机械检修", sub: "实训待完成 · S01–S10", tone: "urgent", href: "#/sim/pxz-annual" },
  { title: "旋回破碎机定锥衬板更换", sub: "实训待完成 · S01–S16", tone: "urgent", href: "#/sim/pxz-concave" },
  { title: "旋回破碎机横梁部更换", sub: "实训待完成 · S01–S26", tone: "urgent", href: "#/sim/pxz-beam" },
  { title: "旋回破碎机主轴部更换", sub: "实训待完成 · S01–S31", tone: "urgent", href: "#/sim/pxz-shaft" },
];

export const STAFF_NAV = [
  { id: "teach", name: "课程管理", pages: [{ id: "ver", name: "课程", hash: "#/teach/courses" }] },
  { id: "bank", name: "考试管理", pages: [
    { id: "q", name: "题库", hash: "#/teach/bank" },
    { id: "p", name: "试卷", hash: "#/teach/papers" }
  ] },
  { id: "plan", name: "培训计划", pages: [
    { id: "inst", name: "培训班次", hash: "#/admin/plan" },
    { id: "tpl", name: "方案模板", hash: "#/admin/templates" }
  ] },
  { id: "comp", name: "岗位能力", pages: [
    { id: "eval", name: "人员评价", hash: "#/admin/comp/people" },
    { id: "model", name: "能力模型", hash: "#/admin/comp/model" }
  ] },
  { id: "stat", name: "统计分析", pages: [
    { id: "s", name: "统计分析", hash: "#/admin" }
  ] },
  { id: "sys", name: "系统管理", pages: [
    { id: "people", name: "人员档案", hash: "#/admin/people", group: "人员" },
    { id: "dept", name: "部门", hash: "#/admin/org/depts", group: "组织" },
    { id: "group", name: "班组", hash: "#/admin/org/groups", group: "组织" },
    { id: "role", name: "角色权限", hash: "#/admin/org/roles", group: "权限" },
    { id: "audit", name: "操作审计", hash: "#/admin/system/audit", group: "系统" },
    { id: "dict", name: "数据字典", hash: "#/admin/system/dict", group: "系统" },
    { id: "params", name: "运行参数", hash: "#/admin/system/params", group: "系统" }
  ] }
];

export const NAV = {
  learner: [],
  admin: STAFF_NAV
};

export const COURSES = [
  { id: "cogn", type: "cogn", title: "半自磨机结构认知", kind: "设备认知", hours: "1.5 h", org: "机电部", points: 4, desc: "认整机、衬板、进料端、传动与高风险作业区。" },
  { id: "liner", type: "sop", title: "半自磨机衬板更换 SOP", kind: "三维实训", hours: "2.0 h", org: "机电部", points: 6, desc: "停电挂牌、泄压、拆螺栓、吊装、检查、复位。练考同一脚本。" },
  { id: "pxz-annual", type: "sop", title: "旋回破碎机年度主要机械检修", kind: "三维实训", hours: "2.0 h", org: "机电部", points: 6, desc: "PXZ50-65 年度部分解体 S01–S10：工具核对、停机隔离、泄压验能、许可清料。练习阶段末随堂测过关后解锁下阶段；考核不出阶段卷。" },
  { id: "pxz-concave", type: "sop", title: "旋回破碎机定锥衬板更换", kind: "三维实训", hours: "2.5 h", org: "机电部", points: 6, desc: "PSZ2000-B 定锥衬板更换 S01–S16：现场开工 + 作业准备、拆除、安装背衬。演示阶段末随堂测；练习/考核不出阶段卷。" },
  { id: "pxz-beam", type: "sop", title: "旋回破碎机横梁部更换", kind: "三维实训", hours: "3.0 h", org: "机电部", points: 6, desc: "PSZ2000-B 横梁部更换 S01–S26：现场开工、总成拆吊、判废、木垛子件、臂衬环衬、回装。演示阶段末随堂测；练习/考核不出阶段卷。" },
  { id: "pxz-shaft", type: "sop", title: "旋回破碎机主轴部更换", kind: "三维实训", hours: "3.5 h", org: "机电部", points: 6, desc: "PSZ2000-B 主轴部更换 S01–S31：拆吊主轴、平台深拆与回装、主轴回装入腔。演示阶段末随堂测；练习/考核不出阶段卷。" },
  { id: "safe", type: "web", title: "机修岗位安全知识", kind: "理论", hours: "1.0 h", org: "安环部", points: 4, desc: "机械伤害、触电、介质与吊装作业要点。" }
];

export const CHAPTERS = {
  cogn: ["工艺位置与物料走向", "筒体与衬板结构", "传动与润滑点", "检修与吊装区域"],
  liner: ["作业前安全条件", "拆装顺序与工具", "吊装与就位", "复位与试车条件"],
  "pxz-annual": ["技术准备", "隔离验能", "许可清料"],
  "pxz-concave": ["现场开工", "作业准备", "拆除", "安装背衬"],
  "pxz-beam": ["现场开工", "作业准备", "横梁总成拆除", "检查与判废", "木垛子件", "横梁帽、臂衬与环衬", "横梁总成回装"],
  "pxz-shaft": ["现场开工", "作业准备", "拆吊主轴", "检查", "平台深拆", "平台回装", "主轴回装入腔"],
  safe: ["机械伤害", "电气隔离", "介质与粉尘", "高处与吊装"]
};

export const COURSE_PACKS = {
  cogn: {
    code: "COGN-SAG-01",
    sections: [
      { title: "工艺位置与物料走向", lessons: [
        { no: "1.1", title: "厂区位置与给矿方向", href: "#/sim/cogn" },
        { no: "1.2", title: "进料端、筒体与排矿口", href: "#/sim/cogn" },
        { no: "1.3", title: "物料冲击与磨损高发区", href: "#/sim/cogn" }
      ] },
      { title: "筒体与衬板结构", lessons: [
        { no: "2.1", title: "衬板分块与固定螺栓", href: "#/sim/cogn" },
        { no: "2.2", title: "进料端衬板与格子板", href: "#/sim/cogn" }
      ] },
      { title: "传动、润滑与风险区", lessons: [
        { no: "3.1", title: "传动与润滑点", href: "#/sim/cogn" },
        { no: "3.2", title: "检修与吊装区域", href: "#/sim/cogn" }
      ] }
    ],
    files: [
      { name: "半自磨机结构说明.pdf", size: "2.4 MB", by: "陈讲师", date: "10-12 09:20", kind: "pdf" },
      { name: "三维认知操作说明.pptx", size: "6.8 MB", by: "陈讲师", date: "10-12 09:20", kind: "ppt" },
      { name: "风险区域示意图", size: "—", by: "陈讲师", date: "10-12 09:20", kind: "folder" }
    ]
  },
  "pxz-annual": PXZ_ANNUAL_PACK,
  "pxz-concave": PXZ_CONCAVE_PACK,
  "pxz-beam": PXZ_BEAM_PACK,
  "pxz-shaft": PXZ_SHAFT_PACK,
  liner: {
    code: "SOP-SAG-Liner",
    sections: [
      { title: "作业前安全条件", lessons: [
        { no: "1.1", title: "停电挂牌", href: "#/sim/liner" },
        { no: "1.2", title: "泄压确认", href: "#/sim/liner" }
      ] },
      { title: "拆装顺序与吊装", lessons: [
        { no: "2.1", title: "拆衬板螺栓", href: "#/sim/liner" },
        { no: "2.2", title: "吊装衬板", href: "#/sim/liner" },
        { no: "2.3", title: "检查更换", href: "#/sim/liner" }
      ] },
      { title: "复位与试车条件", lessons: [
        { no: "3.1", title: "复位试车", href: "#/sim/liner" }
      ] }
    ],
    files: [
      { name: "衬板更换 SOP v1.2.pdf", size: "1.6 MB", by: "陈讲师", date: "10-08 14:07", kind: "pdf" },
      { name: "力矩与吊装参数表.xlsx", size: "48 KB", by: "陈讲师", date: "10-08 14:07", kind: "xls" },
      { name: "工器具清单", size: "—", by: "机电部", date: "09-24 20:17", kind: "folder" }
    ]
  },
  safe: {
    code: "SAFE-MX-01",
    sections: [
      { title: "机械伤害与隔离", lessons: [
        { no: "1.1", title: "机械伤害要点", href: "#/course/safe?tab=quiz" },
        { no: "1.2", title: "电气隔离与停电挂牌", href: "#/course/safe?tab=quiz" }
      ] },
      { title: "介质、高处与吊装", lessons: [
        { no: "2.1", title: "介质与粉尘", href: "#/course/safe?tab=quiz" },
        { no: "2.2", title: "高处与吊装禁区", href: "#/course/safe?tab=quiz" }
      ] }
    ],
    files: [
      { name: "机修岗位安全应知应会.pdf", size: "980 KB", by: "安环部", date: "10-10 14:07", kind: "pdf" },
      { name: "停电挂牌作业票样例.doc", size: "35 KB", by: "安环部", date: "10-10 14:07", kind: "doc" },
      { name: "吊装禁区示意图", size: "—", by: "安环部", date: "09-24 20:17", kind: "folder" }
    ]
  }
};

export const COURSE_NAV = [
  { id: "chapters", name: "章节" },
  { id: "files", name: "资料" },
  { id: "record", name: "学习记录" },
];

export const TEACH_COURSE_NAV = [
  { id: "info", name: "课程信息" },
  { id: "chapters", name: "章节" },
  { id: "quiz", name: "随堂测" },
  { id: "files", name: "资料" },
];

export const EXAM = [
  {
    id: 1,
    q: "衬板更换前必须先完成哪一项？",
    options: ["清理周围杂物", "停电挂牌并验电", "直接拆螺栓加快进度", "先起吊衬板"],
    a: 1,
    explain: "进入危险区域前须先隔离并验电，其它步骤均在此之后。",
  },
  {
    id: 2,
    q: "拆衬板螺栓应使用的工具是？",
    options: ["活扳手随意拧", "力矩扳手", "手锤敲击", "气焊切割"],
    a: 1,
    explain: "力矩扳手可按规程控制紧固力，避免过紧或松动。",
  },
  {
    id: 3,
    q: "带压状态下拆卸属于？",
    options: ["可接受的快捷方法", "遗漏检查类错误", "与顺序无关", "仅扣 1 分"],
    a: 1,
    explain: "未泄压拆卸属于遗漏关键检查，存在喷射伤人风险。",
  },
  {
    id: 4,
    q: "吊装衬板时禁止？",
    options: ["使用额定吊带", "作业区站人", "确认吊点", "指挥一人一令"],
    a: 1,
    explain: "吊装禁区不得停留围观，防止吊物摆动或坠落伤人。",
  },
  {
    id: 5,
    q: "复位试车前必须？",
    options: ["先送电再装防护", "防护罩复位并撤除挂牌条件确认", "留下开口观察", "取消隔离即可"],
    a: 1,
    explain: "试车前须恢复防护并确认隔离解除条件，严禁带缺欠送电。",
  },
];

export const QUIZ = {
  cogn: [
    { id: "c1", q: "衬板主要靠什么固定在筒体上？", options: ["衬板螺栓", "焊接死固", "磁吸贴合"], a: 0 },
    { id: "c2", q: "进入筒体前必须先完成？", options: ["直接观察磨损", "停电挂牌并验电", "先起吊旧衬板"], a: 1 }
  ],
  safe: [
    { id: "s1", q: "停电挂牌属于作业的什么条件？", options: ["可选项，视现场决定", "安全前置条件，不得跳过"], a: 1 }
  ]
};

export const SOP = [
  { id: 1, title: "停电挂牌", pick: "lockout", tool: null, hint: "点选进线柜，完成隔离挂牌", checks: ["对象：进线隔离开关", "顺序：作业第一步", "工具：无"], risk: "未停电进入筒体，记为关键安全错误并强制停在本步。", highlight: "lockout" },
  { id: 2, title: "泄压确认", pick: "gauge", tool: null, hint: "点选压力表，确认归零", checks: ["对象：润滑与液压回路", "顺序：停电之后", "工具：无"], risk: "带压拆卸视为遗漏检查。", highlight: "gauge" },
  { id: 3, title: "拆衬板螺栓", pick: "bolt", tool: "wrench", hint: "先选力矩扳手，再点选衬板螺栓", checks: ["对象：筒体衬板螺栓", "顺序：停电、泄压之后", "工具：力矩扳手"], risk: "未确认停电时拆螺栓，强制回退。", highlight: "bolt" },
  { id: 4, title: "吊装衬板", pick: "liner", tool: "sling", hint: "先选吊带，再点选衬板", checks: ["对象：衬板吊点", "顺序：螺栓拆除之后", "工具：吊带"], risk: "吊装区有人停留时不得起吊。", highlight: "liner" },
  { id: 5, title: "检查更换", pick: "liner", tool: "bar", hint: "选撬棍，对照磨损面后确认就位", checks: ["对象：新衬板", "顺序：吊装就位之后", "工具：撬棍"], risk: "规格不符继续安装记为对象错误。", highlight: "liner" },
  { id: 6, title: "复位试车", pick: "guard", tool: "wrench", hint: "复位防护罩，具备送电条件", checks: ["对象：防护罩与挂牌", "顺序：更换完成之后", "工具：力矩扳手"], risk: "未复位防护不得模拟送电。", highlight: "guard" }
];

export const TOOLS = [
  { id: "wrench", name: "力矩扳手" },
  { id: "bar", name: "撬棍" },
  { id: "sling", name: "吊带" }
];

export const PEOPLE = [
  { name: "刚工", account: "gang", post: "机修", dept: "机电部", role: "学员", group: "2026 机修入岗班", enabled: "启用", learn: "3/3", exam: "待考", sop: "进行中", status: "待达标" },
  { name: "穆萨", account: "musa", post: "机修", dept: "机电部", role: "学员", group: "2026 机修入岗班", enabled: "启用", learn: "3/3", exam: "86", sop: "92", status: "已达标" },
  { name: "卡比拉", account: "kab", post: "电气", dept: "机电部", role: "学员", group: "电气专项组", enabled: "启用", learn: "2/3", exam: "—", sop: "未开始", status: "待达标" },
  { name: "阿明", account: "aming", post: "设备操作", dept: "选矿厂", role: "学员", group: "设备操作班", enabled: "启用", learn: "1/3", exam: "58", sop: "未开始", status: "待复训" },
  { name: "法蒂玛", account: "fatima", post: "安全", dept: "安环部", role: "学员", group: "", enabled: "启用", learn: "3/3", exam: "90", sop: "—", status: "已达标" },
  { name: "若泽", account: "jose", post: "仓储", dept: "仓储", role: "学员", group: "", enabled: "启用", learn: "2/3", exam: "待考", sop: "—", status: "逾期" }
];

export const ORG_DEPTS = [
  { id: "dept-jd", name: "机电部", code: "JD", lead: "陈工", status: "启用" },
  { id: "dept-xk", name: "选矿厂", code: "XK", lead: "阿明", status: "启用" },
  { id: "dept-ah", name: "安环部", code: "AH", lead: "法蒂玛", status: "启用" },
  { id: "dept-cc", name: "仓储", code: "CC", lead: "若泽", status: "启用" }
];

export const ORG_POSTS = [
  { id: "post-mx", name: "机修", dept: "机电部", status: "启用" },
  { id: "post-el", name: "电气", dept: "机电部", status: "启用" },
  { id: "post-op", name: "设备操作", dept: "选矿厂", status: "启用" },
  { id: "post-sf", name: "安全", dept: "安环部", status: "启用" },
  { id: "post-wh", name: "仓储", dept: "仓储", status: "启用" }
];

export const ORG_GROUPS = [
  { id: "g-mx-on", name: "2026 机修入岗班", post: "机修", names: ["刚工", "穆萨"], status: "启用" },
  { id: "g-el", name: "电气专项组", post: "电气", names: ["卡比拉"], status: "启用" },
  { id: "g-op", name: "设备操作班", post: "设备操作", names: ["阿明"], status: "启用" }
];

export const TEACH_COURSE_STATUSES = ["草稿", "已发布"];
export const TEACH_COURSE_TYPES = ["设备认知", "三维实训", "理论"];
export const TEACH_COURSE_CREATE_TYPES = TEACH_COURSE_TYPES;

export const TEACH_COURSES = [
  { id: "pxz-annual", title: "旋回破碎机年度主要机械检修", type: "三维实训", ver: "v0.2", status: "已发布", posts: "机修", hours: "2.0 h", chapters: ["技术准备", "隔离验能", "许可清料"] },
  { id: "pxz-concave", title: "旋回破碎机定锥衬板更换", type: "三维实训", ver: "v0.3", status: "已发布", posts: "机修", hours: "2.5 h", chapters: ["现场开工", "作业准备", "拆除", "安装背衬"] },
  { id: "pxz-beam", title: "旋回破碎机横梁部更换", type: "三维实训", ver: "v0.1", status: "已发布", posts: "机修", hours: "3.0 h", chapters: ["现场开工", "作业准备", "横梁总成拆除", "检查与判废", "木垛子件", "横梁帽、臂衬与环衬", "横梁总成回装"] },
  { id: "pxz-shaft", title: "旋回破碎机主轴部更换", type: "三维实训", ver: "v0.1", status: "已发布", posts: "机修", hours: "3.5 h", chapters: ["现场开工", "作业准备", "拆吊主轴", "检查", "平台深拆", "平台回装", "主轴回装入腔"] },
  { id: "crush-cogn", title: "破碎机结构认知", type: "设备认知", ver: "v1.0", status: "已发布", posts: "机修 / 设备操作", hours: "1.5 h", chapters: ["颚板与动颚", "飞轮与防护", "给料口风险"] },
  { id: "cogn", title: "半自磨机结构认知", type: "设备认知", ver: "v1.2", status: "已发布", posts: "机修 / 设备操作", hours: "1.5 h", chapters: ["工艺位置与物料走向", "筒体与衬板结构", "传动与润滑点", "检修与吊装区域"] },
  { id: "liner", title: "半自磨机衬板更换 SOP", type: "三维实训", ver: "v1.2", status: "已发布", posts: "机修", hours: "2.0 h", chapters: ["停电挂牌", "泄压确认", "拆衬板螺栓", "吊装衬板", "检查更换", "复位试车"] },
  { id: "safe", title: "机修岗位安全知识", type: "理论", ver: "v1.2", status: "已发布", posts: "机修", hours: "1.0 h", chapters: ["机械伤害", "电气隔离", "介质与粉尘", "高处与吊装"] },
  { id: "ball-cogn", title: "球磨机结构认知", type: "设备认知", ver: "v0.9", status: "草稿", posts: "机修", hours: "1.5 h", chapters: ["给矿与排矿", "筒体衬板", "传动润滑"] },
  { id: "ball-sop", title: "球磨机衬板更换 SOP", type: "三维实训", ver: "v0.3", status: "草稿", posts: "机修", hours: "2.0 h", chapters: ["隔离", "拆装", "试车"] },
  { id: "pump-sop", title: "渣浆泵拆装 SOP", type: "三维实训", ver: "v1.1", status: "已发布", posts: "机修", hours: "1.5 h", chapters: ["停电关阀", "拆联轴器", "叶轮检查", "复位对中"] },
  { id: "leach-risk", title: "浸出槽作业风险认知", type: "设备认知", ver: "v1.0", status: "已发布", posts: "机修 / 安全", hours: "1.0 h", chapters: ["介质泄漏", "搅拌防护", "受限空间"] },
  { id: "extract-cogn", title: "萃取箱结构认知", type: "设备认知", ver: "v0.2", status: "草稿", posts: "设备操作", hours: "1.5 h", chapters: ["混合澄清", "界面控制", "有机相风险"] },
  { id: "ew-cogn", title: "电积槽设备认知", type: "设备认知", ver: "v0.8", status: "草稿", posts: "电气 / 设备操作", hours: "1.5 h", chapters: ["阴阳极", "短路风险", "绝缘检查"] },
  { id: "align-sop", title: "联轴器对中矫正 SOP", type: "三维实训", ver: "v1.0", status: "已发布", posts: "机修", hours: "1.5 h", chapters: ["找正准备", "百分表测量", "垫片调整"] },
  { id: "iso-elec", title: "电气隔离专项", type: "理论", ver: "v1.3", status: "已发布", posts: "电气", hours: "1.0 h", chapters: ["验电", "挂牌上锁", "恢复送电"] },
  { id: "store-safe", title: "仓储吊装安全", type: "理论", ver: "v1.0", status: "草稿", posts: "仓储", hours: "0.8 h", chapters: ["吊点确认", "禁区清场"] }
];

export const POST_OPTS = ["机修", "电气", "设备操作", "安全", "仓储"];
export const PLAN_KIND_OPTS = ["入职", "在岗", "转岗", "复训", "专项"];
export const PLAN_FLAG_OPTS = PLAN_KIND_OPTS;
export const TPL_STATUS_OPTS = ["草稿", "已发布", "停用"];
export const INST_STATUS_OPTS = ["草稿", "待发布", "进行中", "已结束", "已归档"];
export const JUDGE_OPTS = ["必达", "一票否决"];
export const TASK_TYPE_OPTS = ["课程", "试卷"];

export const COMPETENCY_MODELS = [
  { id: "cm-mx", post: "机修", ver: "v1.2", status: "已发布", validMonths: 12, updatedAt: "2026-11-01 10:00" },
  { id: "cm-el", post: "电气", ver: "v1.0", status: "已发布", validMonths: 12, updatedAt: "2026-10-20 09:00" },
  { id: "cm-op", post: "设备操作", ver: "v1.0", status: "已发布", validMonths: 12, updatedAt: "2026-10-18 09:00" },
  { id: "cm-sf", post: "安全", ver: "v1.0", status: "已发布", validMonths: 12, updatedAt: "2026-09-12 09:00" },
  { id: "cm-wh", post: "仓储", ver: "v0.8", status: "草稿", validMonths: 12, updatedAt: "2026-11-08 14:00" }
];

export const COMPETENCY_ITEMS = [
  { id: "ci-mx-cogn", modelId: "cm-mx", kind: "课程", objectId: "cogn", name: "半自磨机结构认知", weight: 20, judge: "必达", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "cogn" }] },
  { id: "ci-mx-sop", modelId: "cm-mx", kind: "课程", objectId: "liner", name: "半自磨机衬板更换 SOP", weight: 35, judge: "必达", threshold: 80, validMonths: 12, links: [{ type: "SOP", id: "liner" }] },
  { id: "ci-mx-tool", modelId: "cm-mx", kind: "课程", objectId: "align-sop", name: "联轴器对中矫正 SOP", weight: 20, judge: "必达", threshold: 60, validMonths: 12, links: [{ type: "SOP", id: "align-sop" }] },
  { id: "ci-mx-safe", modelId: "cm-mx", kind: "课程", objectId: "safe", name: "机修岗位安全知识", weight: 25, judge: "一票否决", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "safe" }] },
  { id: "ci-mx-exam-liner", modelId: "cm-mx", kind: "考试", objectId: "paper-liner", name: "衬板 SOP 实训卷", weight: 35, judge: "必达", threshold: 80, validMonths: 12, links: [{ type: "考试", id: "paper-liner" }] },
  { id: "ci-mx-exam-mx", modelId: "cm-mx", kind: "考试", objectId: "paper-mx", name: "机修岗理论试卷", weight: 25, judge: "一票否决", threshold: 60, validMonths: 12, links: [{ type: "考试", id: "paper-mx" }] },
  { id: "ci-el-safe", modelId: "cm-el", kind: "课程", objectId: "iso-elec", name: "电气隔离专项", weight: 50, judge: "一票否决", threshold: 70, validMonths: 12, links: [{ type: "课程", id: "iso-elec" }] },
  { id: "ci-el-know", modelId: "cm-el", kind: "课程", objectId: "ew-cogn", name: "电积槽设备认知", weight: 20, judge: "必达", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "ew-cogn" }] },
  { id: "ci-el-exam", modelId: "cm-el", kind: "考试", objectId: "paper-elec", name: "电气隔离专项卷", weight: 30, judge: "一票否决", threshold: 70, validMonths: 12, links: [{ type: "考试", id: "paper-elec" }] },
  { id: "ci-op-start", modelId: "cm-op", kind: "课程", objectId: "cogn", name: "半自磨机结构认知", weight: 30, judge: "必达", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "cogn" }] },
  { id: "ci-op-check", modelId: "cm-op", kind: "课程", objectId: "crush-cogn", name: "破碎机结构认知", weight: 50, judge: "必达", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "crush-cogn" }] },
  { id: "ci-op-risk", modelId: "cm-op", kind: "课程", objectId: "leach-risk", name: "浸出槽作业风险认知", weight: 20, judge: "一票否决", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "leach-risk" }] },
  { id: "ci-sf-id", modelId: "cm-sf", kind: "课程", objectId: "leach-risk", name: "浸出槽作业风险认知", weight: 50, judge: "必达", threshold: 70, validMonths: 12, links: [{ type: "课程", id: "leach-risk" }] },
  { id: "ci-sf-em", modelId: "cm-sf", kind: "课程", objectId: "safe", name: "机修岗位安全知识", weight: 50, judge: "一票否决", threshold: 70, validMonths: 12, links: [{ type: "课程", id: "safe" }] },
  { id: "ci-wh-sop", modelId: "cm-wh", kind: "课程", objectId: "store-safe", name: "仓储吊装安全", weight: 50, judge: "必达", threshold: 80, validMonths: 12, links: [{ type: "课程", id: "store-safe" }] },
  { id: "ci-wh-chem", modelId: "cm-wh", kind: "课程", objectId: "leach-risk", name: "浸出槽作业风险认知", weight: 50, judge: "一票否决", threshold: 70, validMonths: 12, links: [{ type: "课程", id: "leach-risk" }] }
];

export const PLAN_TPLS = [
  { id: "ptpl-mx-onboard", title: "机修入职培训", post: "机修", kind: "入职", status: "已发布", desc: "入岗 30 天完成岗位能力必达项。", dueMode: "days", dueDays: 30, remindDays: [7, 3, 1], overdueRemind: true, updatedAt: "2026-11-01 10:12" },
  { id: "ptpl-mx-year", title: "机修年度复训", post: "机修", kind: "复训", status: "已发布", desc: "合格后 12 月复训，引用同一能力模型版本。", dueMode: "days", dueDays: 365, remindDays: [30, 7, 1], overdueRemind: true, updatedAt: "2026-10-20 09:00" },
  { id: "ptpl-elec", title: "电气隔离专项", post: "电气", kind: "", status: "已发布", desc: "电气隔离专项。考试达标线在培训班次配置。", dueMode: "days", dueDays: 60, remindDays: [7, 3, 1], overdueRemind: true, updatedAt: "2026-10-28 11:00" },
  { id: "ptpl-op", title: "设备操作入职培训", post: "设备操作", kind: "入职", status: "已发布", desc: "入岗 30 天。", dueMode: "days", dueDays: 30, remindDays: [7], overdueRemind: false, updatedAt: "2026-10-18 09:00" },
  { id: "ptpl-op-xfer", title: "设备操作转岗培训", post: "设备操作", kind: "转岗", status: "已发布", desc: "关闭原岗在途任务，已完成能力项可继承。", dueMode: "days", dueDays: 30, remindDays: [7, 3, 1], overdueRemind: true, updatedAt: "2026-11-12 08:00" },
  {
    id: "ptpl-mx-theory-202611",
    title: "机修岗 11 月理论考试",
    post: "机修",
    kind: "抽考",
    status: "已发布",
    desc: "按班次发布机修岗理论卷，集中考试窗口。",
    dueMode: "days",
    dueDays: 14,
    remindDays: [3, 1],
    overdueRemind: true,
    updatedAt: "2026-11-12 16:00",
  },
  {
    id: "ptpl-pxz-exam",
    title: "旋回破碎机实训考核",
    post: "机修",
    kind: "专项",
    status: "已发布",
    desc: "旋回年度检修实训结束后统一参加实训卷考试。",
    dueMode: "days",
    dueDays: 14,
    remindDays: [3, 1],
    overdueRemind: true,
    updatedAt: "2026-11-28 09:00",
  },
];

export const TPL_TASKS = [
  { id: "tt-mx-1", tplId: "ptpl-mx-onboard", type: "课程", objectId: "cogn", itemId: "ci-mx-cogn", countEval: true, order: 1, preId: "" },
  { id: "tt-mx-3", tplId: "ptpl-mx-onboard", type: "课程", objectId: "liner", itemId: "ci-mx-sop", countEval: true, order: 2, preId: "tt-mx-1" },
  { id: "tt-mx-4", tplId: "ptpl-mx-onboard", type: "试卷", objectId: "paper-liner", itemId: "ci-mx-exam-liner", countEval: true, order: 3, preId: "tt-mx-3", retrainOnFail: true },
  { id: "tt-mx-pxz", tplId: "ptpl-mx-onboard", type: "课程", objectId: "pxz-annual", itemId: "", countEval: false, order: 8, preId: "" },
  { id: "tt-mx-pxz-concave", tplId: "ptpl-mx-onboard", type: "课程", objectId: "pxz-concave", itemId: "", countEval: false, order: 10, preId: "" },
  { id: "tt-mx-pxz-beam", tplId: "ptpl-mx-onboard", type: "课程", objectId: "pxz-beam", itemId: "", countEval: false, order: 11, preId: "" },
  { id: "tt-mx-pxz-shaft", tplId: "ptpl-mx-onboard", type: "课程", objectId: "pxz-shaft", itemId: "", countEval: false, order: 12, preId: "" },
  { id: "tt-mx-pxz-exam", tplId: "ptpl-mx-onboard", type: "试卷", objectId: "paper-pxz", itemId: "", countEval: false, order: 9, preId: "", retrainOnFail: false },
  { id: "tt-mx-5", tplId: "ptpl-mx-onboard", type: "课程", objectId: "align-sop", itemId: "ci-mx-tool", countEval: true, order: 4, preId: "" },
  { id: "tt-mx-6", tplId: "ptpl-mx-onboard", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, order: 5, preId: "" },
  { id: "tt-mx-7", tplId: "ptpl-mx-onboard", type: "试卷", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, order: 6, preId: "tt-mx-6", retrainOnFail: true },
  { id: "tt-yr-1", tplId: "ptpl-mx-year", type: "课程", objectId: "liner", itemId: "ci-mx-sop", countEval: true, order: 1, preId: "" },
  { id: "tt-yr-2", tplId: "ptpl-mx-year", type: "试卷", objectId: "paper-liner", itemId: "ci-mx-exam-liner", countEval: true, order: 2, preId: "tt-yr-1", retrainOnFail: true },
  { id: "tt-yr-3", tplId: "ptpl-mx-year", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, order: 3, preId: "" },
  { id: "tt-yr-4", tplId: "ptpl-mx-year", type: "试卷", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, order: 4, preId: "tt-yr-3", retrainOnFail: true },
  { id: "tt-el-1", tplId: "ptpl-elec", type: "课程", objectId: "iso-elec", itemId: "ci-el-safe", countEval: true, order: 1, preId: "" },
  { id: "tt-el-2", tplId: "ptpl-elec", type: "试卷", objectId: "paper-elec", itemId: "ci-el-exam", countEval: true, order: 2, preId: "tt-el-1", retrainOnFail: true },
  { id: "tt-op-1", tplId: "ptpl-op", type: "课程", objectId: "cogn", itemId: "ci-op-start", countEval: true, order: 1, preId: "" },
  { id: "tt-op-2", tplId: "ptpl-op", type: "课程", objectId: "crush-cogn", itemId: "ci-op-check", countEval: true, order: 2, preId: "tt-op-1" },
  { id: "tt-op-3", tplId: "ptpl-op", type: "课程", objectId: "leach-risk", itemId: "ci-op-risk", countEval: true, order: 3, preId: "" },
  { id: "tt-xf-1", tplId: "ptpl-op-xfer", type: "课程", objectId: "cogn", itemId: "ci-op-start", countEval: true, order: 1, preId: "" },
  { id: "tt-xf-2", tplId: "ptpl-op-xfer", type: "课程", objectId: "crush-cogn", itemId: "ci-op-check", countEval: true, order: 2, preId: "tt-xf-1" },
  { id: "tt-xf-3", tplId: "ptpl-op-xfer", type: "课程", objectId: "leach-risk", itemId: "ci-op-risk", countEval: true, order: 3, preId: "" },
  {
    id: "tt-11-e",
    tplId: "ptpl-mx-theory-202611",
    type: "试卷",
    objectId: "paper-mx",
    itemId: "ci-mx-exam-mx",
    countEval: true,
    order: 1,
    preId: "",
    retrainOnFail: false,
  },
  {
    id: "tt-pxz-e",
    tplId: "ptpl-pxz-exam",
    type: "试卷",
    objectId: "paper-pxz",
    itemId: "",
    countEval: false,
    order: 1,
    preId: "",
    retrainOnFail: false,
    makeup: true,
    makeupN: 1,
  },
];

export const PLAN_INSTANCES = [
  { id: "tpl-mx-onboard", title: "2026 机修岗位能力培训", tplId: "ptpl-mx-onboard", batch: "2026-入职", post: "机修", peopleNames: ["刚工", "穆萨"], groups: ["g-mx-on"], start: "2026-10-20", end: "2026-11-20", owner: "刘管理员", status: "进行中", evidenceMode: "inherit", retrain: false, snapshot: { modelId: "cm-mx", modelVer: "v1.2" } },
  { id: "tpl-mx-year", title: "2026 机修年度复训", tplId: "ptpl-mx-year", batch: "2026-复训", post: "机修", peopleNames: ["刚工", "穆萨"], groups: ["g-mx-on"], start: "2025-11-15", end: "2026-12-10", owner: "刘管理员", status: "进行中", evidenceMode: "inherit", retrain: true, snapshot: { modelId: "cm-mx", modelVer: "v1.2" } },
  { id: "tpl-elec", title: "电气隔离专项", tplId: "ptpl-elec", batch: "2026-专项", post: "电气", peopleNames: ["卡比拉"], groups: ["g-el"], start: "2026-10-10", end: "2026-12-10", owner: "刘管理员", status: "进行中", evidenceMode: "inherit", retrain: false, snapshot: { modelId: "cm-el", modelVer: "v1.0" } },
  { id: "tpl-op", title: "2026 设备操作岗位能力培训", tplId: "ptpl-op", batch: "2026-入职", post: "设备操作", peopleNames: ["阿明"], groups: ["g-op"], start: "2026-10-06", end: "2026-11-05", owner: "刘管理员", status: "已结束", evidenceMode: "inherit", retrain: false, snapshot: { modelId: "cm-op", modelVer: "v1.0" }, closedReason: "转岗关闭原岗在途任务" },
  { id: "tpl-op-xfer", title: "阿明转岗设备操作", tplId: "ptpl-op-xfer", batch: "2026-转岗", post: "设备操作", peopleNames: ["阿明"], groups: ["g-op"], start: "2026-11-12", end: "2026-12-12", owner: "刘管理员", status: "进行中", evidenceMode: "inherit", retrain: false, snapshot: { modelId: "cm-op", modelVer: "v1.0" } },
  {
    id: "tpl-mx-202611",
    title: "2026-11 机修岗理论考试",
    tplId: "ptpl-mx-theory-202611",
    batch: "2026-11",
    post: "机修",
    peopleNames: ["刚工", "穆萨", "阿明", "法蒂玛"],
    groups: ["g-mx-on", "g-op"],
    start: "2026-11-12",
    end: "2026-12-10",
    owner: "刘管理员",
    status: "进行中",
    evidenceMode: "inherit",
    retrain: false,
    examRules: [
      {
        paperId: "paper-mx",
        windowMode: "window",
        start: "2026-11-16 08:00",
        end: "2026-12-10 18:00",
        pass: 60,
        minutes: 45,
        attempts: 1,
        makeup: false,
        makeupN: 0,
        retrain: false,
        shuffleQ: false,
        switchLimit: 3,
        allowEarly: true,
      },
    ],
    snapshot: { modelId: "cm-mx", modelVer: "v1.2" },
  },
  {
    id: "tpl-pxz-exam",
    title: "旋回破碎机检修实训考试",
    tplId: "ptpl-pxz-exam",
    batch: "2026-旋回",
    post: "机修",
    posts: ["机修"],
    peopleNames: ["刚工", "穆萨", "法蒂玛", "卡比拉", "若泽", "阿明"],
    groups: ["g-mx-on"],
    start: "2026-11-20",
    end: "2026-12-15",
    owner: "刘管理员",
    status: "进行中",
    evidenceMode: "inherit",
    retrain: false,
    examRules: [
      {
        paperId: "paper-pxz",
        windowMode: "open",
        start: "",
        end: "",
        pass: 80,
        minutes: 40,
        attempts: 1,
        makeup: true,
        makeupN: 1,
        retrain: false,
        shuffleQ: false,
        switchLimit: 0,
        allowEarly: true,
      },
    ],
    snapshot: { modelId: "cm-mx", modelVer: "v1.2" },
  },
];

export const PLAN_TEMPLATES = PLAN_INSTANCES;

export const PLAN_TASKS = [
  { id: "tk-gang-1", tplId: "tpl-mx-onboard", name: "刚工", post: "机修", dept: "机电部", due: "2026-11-20", status: "进行中", period: 1, doneIds: ["safe", "cogn"] },
  { id: "tk-musa-1", tplId: "tpl-mx-onboard", name: "穆萨", post: "机修", dept: "机电部", due: "2026-10-28", status: "已完成", period: 1, doneIds: ["cogn", "liner", "safe"], completedAt: "2026-10-28" },
  { id: "tk-gang-2", tplId: "tpl-mx-year", name: "刚工", post: "机修", dept: "机电部", due: "2026-11-08", status: "逾期", period: 1, doneIds: ["liner"] },
  { id: "tk-musa-2", tplId: "tpl-mx-year", name: "穆萨", post: "机修", dept: "机电部", due: "2025-12-15", status: "已完成", period: 1, doneIds: ["cogn", "liner", "safe"], completedAt: "2025-11-10" },
  { id: "tk-musa-2b", tplId: "tpl-mx-year", name: "穆萨", post: "机修", dept: "机电部", due: "2026-12-10", status: "进行中", period: 2, doneIds: ["safe"], startedAt: "2026-11-10" },
  { id: "tk-kab-1", tplId: "tpl-elec", name: "卡比拉", post: "电气", dept: "机电部", due: "2026-12-10", status: "未开始", period: 1, doneIds: [] },
  { id: "tk-aming-1", tplId: "tpl-op", name: "阿明", post: "设备操作", dept: "选矿厂", due: "2026-11-05", status: "已完成", period: 1, doneIds: ["cogn"], completedAt: "2026-11-12", closedReason: "转岗关闭" },
  { id: "tk-aming-x", tplId: "tpl-op-xfer", name: "阿明", post: "设备操作", dept: "选矿厂", due: "2026-12-12", status: "进行中", period: 1, doneIds: ["cogn"] },
  { id: "tk-fat-1", tplId: "tpl-sf", name: "法蒂玛", post: "安全", dept: "安环部", due: "2026-10-02", status: "已完成", period: 1, doneIds: ["leach-risk", "safe"], completedAt: "2026-10-02" },
  { id: "tk-jz-1", tplId: "tpl-wh", name: "若泽", post: "仓储", dept: "仓储", due: "2026-10-28", status: "进行中", period: 1, doneIds: ["store-safe"] },
  { id: "tk-gang-11", tplId: "tpl-mx-202611", name: "刚工", post: "机修", dept: "机电部", due: "2026-12-10", status: "待批阅", period: 1, doneIds: [] },
  { id: "tk-musa-11", tplId: "tpl-mx-202611", name: "穆萨", post: "机修", dept: "机电部", due: "2026-12-10", status: "已完成", period: 1, doneIds: ["paper-mx"], completedAt: "2026-11-16" },
  { id: "tk-am-11", tplId: "tpl-mx-202611", name: "阿明", post: "设备操作", dept: "选矿厂", due: "2026-12-10", status: "逾期", period: 1, doneIds: [] },
  { id: "tk-fat-11", tplId: "tpl-mx-202611", name: "法蒂玛", post: "安全", dept: "安环部", due: "2026-12-10", status: "待批阅", period: 1, doneIds: [] },
  { id: "tk-g-pxz", tplId: "tpl-pxz-exam", name: "刚工", post: "机修", dept: "机电部", due: "2026-12-15", status: "已完成", period: 1, doneIds: ["paper-pxz"], completedAt: "2026-11-26" },
  { id: "tk-m-pxz", tplId: "tpl-pxz-exam", name: "穆萨", post: "机修", dept: "机电部", due: "2026-12-15", status: "已完成", period: 1, doneIds: ["paper-pxz"], completedAt: "2026-11-25" },
  { id: "tk-f-pxz", tplId: "tpl-pxz-exam", name: "法蒂玛", post: "安全", dept: "安环部", due: "2026-12-15", status: "待批阅", period: 1, doneIds: [] },
  { id: "tk-k-pxz", tplId: "tpl-pxz-exam", name: "卡比拉", post: "电气", dept: "机电部", due: "2026-12-15", status: "未开始", period: 1, doneIds: [] },
  { id: "tk-j-pxz", tplId: "tpl-pxz-exam", name: "若泽", post: "仓储", dept: "仓储", due: "2026-12-15", status: "逾期", period: 1, doneIds: [] },
  { id: "tk-a-pxz", tplId: "tpl-pxz-exam", name: "阿明", post: "设备操作", dept: "选矿厂", due: "2026-12-15", status: "不及格", period: 1, doneIds: [] },
];

export const PERSON_TASKS = [
  { id: "pt-g1", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-1", type: "课程", objectId: "cogn", itemId: "ci-mx-cogn", countEval: true, status: "已完成", progress: 100, due: "2026-11-20", doneAt: "2026-10-22", scoreRef: "", waiveReason: "" },
  { id: "pt-g3", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-3", type: "课程", objectId: "liner", itemId: "ci-mx-sop", countEval: true, status: "进行中", progress: 50, due: "2026-11-20", doneAt: "", lastLearnAt: "2026-11-20 14:30", scoreRef: "", waiveReason: "" },
  { id: "pt-g-pxz", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-pxz", type: "课程", objectId: "pxz-annual", itemId: "", countEval: false, status: "未开始", progress: 0, due: "2026-11-20", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-g-pxz-concave", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-pxz-concave", type: "课程", objectId: "pxz-concave", itemId: "", countEval: false, status: "未开始", progress: 0, due: "2026-12-20", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-g-pxz-beam", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-pxz-beam", type: "课程", objectId: "pxz-beam", itemId: "", countEval: false, status: "未开始", progress: 0, due: "2026-12-20", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-g-pxz-shaft", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-pxz-shaft", type: "课程", objectId: "pxz-shaft", itemId: "", countEval: false, status: "未开始", progress: 0, due: "2026-12-20", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-g-pxz-exam", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-pxz-exam", type: "试卷", objectId: "paper-pxz", itemId: "", countEval: false, status: "未开始", progress: 0, due: "2026-11-20", doneAt: "", scoreRef: "ex-pxz-open", waiveReason: "" },
  { id: "pt-g4", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-4", type: "试卷", objectId: "paper-liner", itemId: "ci-mx-exam-liner", countEval: true, status: "未开始", progress: 0, due: "2026-11-20", doneAt: "", scoreRef: "ex-liner-open", waiveReason: "" },
  { id: "pt-g5", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-5", type: "课程", objectId: "align-sop", itemId: "ci-mx-tool", countEval: true, status: "未开始", progress: 0, due: "2026-11-20", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-g6", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-6", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, status: "已完成", progress: 100, due: "2026-11-20", doneAt: "2026-11-08", scoreRef: "", waiveReason: "" },
  { id: "pt-g7", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-7", type: "试卷", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "不及格", progress: 100, due: "2026-11-20", doneAt: "2026-11-10", scoreRef: "ex-safe-open", waiveReason: "" },
  { id: "pt-m1", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-1", type: "课程", objectId: "cogn", itemId: "ci-mx-cogn", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-10", scoreRef: "", waiveReason: "" },
  { id: "pt-m3", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-3", type: "课程", objectId: "liner", itemId: "ci-mx-sop", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-20", scoreRef: "", waiveReason: "" },
  { id: "pt-m4", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-4", type: "试卷", objectId: "paper-liner", itemId: "ci-mx-exam-liner", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-26", scoreRef: "ex-liner-open", waiveReason: "" },
  { id: "pt-m5", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-5", type: "课程", objectId: "align-sop", itemId: "ci-mx-tool", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-24", scoreRef: "", waiveReason: "" },
  { id: "pt-m6", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-6", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-12", scoreRef: "", waiveReason: "" },
  { id: "pt-m7", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-7", type: "试卷", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-27", scoreRef: "ex-safe-open", waiveReason: "" },
  { id: "pt-gy1", person: "刚工", planId: "tpl-mx-year", tplTaskId: "tt-yr-1", type: "课程", objectId: "liner", itemId: "ci-mx-sop", countEval: true, status: "已完成", progress: 100, due: "2026-11-08", doneAt: "2026-10-30", scoreRef: "", waiveReason: "" },
  { id: "pt-gy2", person: "刚工", planId: "tpl-mx-year", tplTaskId: "tt-yr-2", type: "试卷", objectId: "paper-liner", itemId: "ci-mx-exam-liner", countEval: true, status: "逾期", progress: 0, due: "2026-11-08", doneAt: "", scoreRef: "ex-year-p1-liner", waiveReason: "" },
  { id: "pt-gy3", person: "刚工", planId: "tpl-mx-year", tplTaskId: "tt-yr-3", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, status: "未开始", progress: 0, due: "2026-11-08", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-gy4", person: "刚工", planId: "tpl-mx-year", tplTaskId: "tt-yr-4", type: "试卷", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "不及格", progress: 100, due: "2026-11-08", doneAt: "2026-11-02", scoreRef: "ex-year-p1-mx", waiveReason: "" },
  { id: "pt-my1", person: "穆萨", planId: "tpl-mx-year", tplTaskId: "tt-yr-3", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, status: "进行中", progress: 40, due: "2026-12-10", doneAt: "", lastLearnAt: "2026-11-22 09:15", scoreRef: "", waiveReason: "" },
  { id: "pt-my2", person: "穆萨", planId: "tpl-mx-year", tplTaskId: "tt-yr-4", type: "试卷", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "已完成", progress: 100, due: "2026-12-10", doneAt: "2026-11-12", scoreRef: "ex-year-p2-mx", waiveReason: "" },
  { id: "pt-k1", person: "卡比拉", planId: "tpl-elec", tplTaskId: "tt-el-1", type: "课程", objectId: "iso-elec", itemId: "ci-el-safe", countEval: true, status: "未开始", progress: 0, due: "2026-12-10", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-k2", person: "卡比拉", planId: "tpl-elec", tplTaskId: "tt-el-2", type: "试卷", objectId: "paper-elec", itemId: "ci-el-exam", countEval: true, status: "未开始", progress: 0, due: "2026-12-10", doneAt: "", scoreRef: "ex-elec-open", waiveReason: "" },
  { id: "pt-a1", person: "阿明", planId: "tpl-op-xfer", tplTaskId: "tt-xf-1", type: "课程", objectId: "cogn", itemId: "ci-op-start", countEval: true, status: "免修", progress: 100, due: "2026-12-12", doneAt: "2026-10-20", scoreRef: "", waiveReason: "已完成，转岗继承" },
  { id: "pt-a2", person: "阿明", planId: "tpl-op-xfer", tplTaskId: "tt-xf-2", type: "课程", objectId: "crush-cogn", itemId: "ci-op-check", countEval: true, status: "未开始", progress: 0, due: "2026-12-12", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-a3", person: "阿明", planId: "tpl-op-xfer", tplTaskId: "tt-xf-3", type: "课程", objectId: "leach-risk", itemId: "ci-op-risk", countEval: true, status: "未开始", progress: 0, due: "2026-12-12", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-g11", person: "刚工", planId: "tpl-mx-202611", tplTaskId: "tt-11-e", type: "试卷", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "待批阅", progress: 100, due: "2026-12-10", doneAt: "2026-12-01 16:20", scoreRef: "ex-theory-11", waiveReason: "" },
  { id: "pt-m11", person: "穆萨", planId: "tpl-mx-202611", tplTaskId: "tt-11-e", type: "试卷", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "已完成", progress: 100, due: "2026-12-10", doneAt: "2026-11-16 09:18", scoreRef: "ex-theory-11", waiveReason: "" },
  { id: "pt-a11", person: "阿明", planId: "tpl-mx-202611", tplTaskId: "tt-11-e", type: "试卷", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "逾期", progress: 0, due: "2026-12-10", doneAt: "", scoreRef: "ex-theory-11", waiveReason: "" },
  { id: "pt-f11", person: "法蒂玛", planId: "tpl-mx-202611", tplTaskId: "tt-11-e", type: "试卷", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "待批阅", progress: 100, due: "2026-12-10", doneAt: "2026-11-16 10:02", scoreRef: "ex-theory-11", waiveReason: "" },
  { id: "pt-pxz-g", person: "刚工", planId: "tpl-pxz-exam", tplTaskId: "tt-pxz-e", type: "试卷", objectId: "paper-pxz", itemId: "", countEval: false, status: "已完成", progress: 100, due: "2026-12-15", doneAt: "2026-11-26 15:10", scoreRef: "ex-pxz-exam", waiveReason: "" },
  { id: "pt-pxz-m", person: "穆萨", planId: "tpl-pxz-exam", tplTaskId: "tt-pxz-e", type: "试卷", objectId: "paper-pxz", itemId: "", countEval: false, status: "已完成", progress: 100, due: "2026-12-15", doneAt: "2026-11-25 11:20", scoreRef: "ex-pxz-exam", waiveReason: "" },
  { id: "pt-pxz-f", person: "法蒂玛", planId: "tpl-pxz-exam", tplTaskId: "tt-pxz-e", type: "试卷", objectId: "paper-pxz", itemId: "", countEval: false, status: "待批阅", progress: 100, due: "2026-12-15", doneAt: "2026-11-28 09:45", scoreRef: "ex-pxz-exam", waiveReason: "" },
  { id: "pt-pxz-k", person: "卡比拉", planId: "tpl-pxz-exam", tplTaskId: "tt-pxz-e", type: "试卷", objectId: "paper-pxz", itemId: "", countEval: false, status: "未开始", progress: 0, due: "2026-12-15", doneAt: "", scoreRef: "ex-pxz-exam", waiveReason: "" },
  { id: "pt-pxz-j", person: "若泽", planId: "tpl-pxz-exam", tplTaskId: "tt-pxz-e", type: "试卷", objectId: "paper-pxz", itemId: "", countEval: false, status: "逾期", progress: 0, due: "2026-12-05", doneAt: "", scoreRef: "ex-pxz-exam", waiveReason: "" },
  { id: "pt-pxz-a", person: "阿明", planId: "tpl-pxz-exam", tplTaskId: "tt-pxz-e", type: "试卷", objectId: "paper-pxz", itemId: "", countEval: false, status: "不及格", progress: 100, due: "2026-12-15", doneAt: "2026-11-27 14:00", scoreRef: "ex-pxz-exam", waiveReason: "" },
];

/** 任务派发演示（独立于培训计划班次） */
export const DISPATCH_JOBS = [
  {
    id: "dj-demo-pxz-course",
    title: "旋回年度检修 · 专项补训",
    kind: "课程",
    objectId: "pxz-annual",
    peopleNames: ["刚工", "卡比拉", "阿明"],
    post: "机修",
    start: "2026-11-20",
    end: "2026-12-20",
    owner: "刘管理员",
    status: "进行中",
    createdAt: "2026-11-18 09:00",
    publishedAt: "2026-11-18 10:05",
  },
  {
    id: "dj-demo-mx-exam",
    title: "12 月机修理论抽考",
    kind: "考试",
    objectId: "paper-mx",
    peopleNames: ["刚工", "穆萨", "法蒂玛"],
    post: "机修",
    start: "2026-12-01",
    end: "2026-12-15",
    owner: "刘管理员",
    status: "进行中",
    createdAt: "2026-12-01 14:00",
    publishedAt: "2026-12-01 14:20",
    sessionId: "ex-dispatch-dj-demo-mx-exam",
    examRule: {
      paperId: "paper-mx",
      windowMode: "window",
      start: "2026-12-01",
      end: "2026-12-15",
      pass: 60,
      minutes: 45,
      attempts: 1,
      makeup: true,
      makeupN: 1,
      retrain: false,
      shuffleQ: false,
      switchLimit: 3,
      allowEarly: true,
    },
  },
  {
    id: "dj-demo-future-exam",
    title: "年末岗位理论考",
    kind: "考试",
    objectId: "paper-liner",
    peopleNames: ["若泽"],
    post: "机修",
    start: "2026-12-20",
    end: "2026-12-31",
    owner: "刘管理员",
    status: "未开始",
    createdAt: "2026-12-09 10:00",
    publishedAt: "2026-12-09 10:05",
    sessionId: "ex-dispatch-dj-demo-future-exam",
    examRule: {
      paperId: "paper-liner",
      windowMode: "window",
      start: "2026-12-20",
      end: "2026-12-31",
      pass: 60,
      minutes: 30,
      attempts: 1,
      makeup: true,
      makeupN: 1,
      retrain: false,
      shuffleQ: false,
      switchLimit: 3,
      allowEarly: true,
    },
  },
  {
    id: "dj-demo-safe-done",
    title: "岗位安全知识 · 在岗复训",
    kind: "课程",
    objectId: "safe",
    peopleNames: ["穆萨", "法蒂玛"],
    post: "机修",
    start: "2026-10-01",
    end: "2026-10-31",
    owner: "陈管理员",
    status: "已结束",
    createdAt: "2026-09-28 11:00",
    publishedAt: "2026-09-28 11:30",
  },
];

export const DISPATCH_PERSON_TASKS = [
  { id: "pt-dj-pxz-g", person: "刚工", planId: "dj-demo-pxz-course", tplTaskId: "dt-dj-demo-pxz-course", type: "课程", objectId: "pxz-annual", itemId: "", countEval: false, status: "进行中", progress: 38, due: "2026-12-20", doneAt: "", lastLearnAt: "2026-11-28 15:20", scoreRef: "", waiveReason: "" },
  { id: "pt-dj-pxz-k", person: "卡比拉", planId: "dj-demo-pxz-course", tplTaskId: "dt-dj-demo-pxz-course", type: "课程", objectId: "pxz-annual", itemId: "", countEval: false, status: "待学习", progress: 0, due: "2026-12-20", doneAt: "", learnComplete: "未完成", practiceMet: false, scoreRef: "", waiveReason: "" },
  { id: "pt-dj-pxz-a", person: "阿明", planId: "dj-demo-pxz-course", tplTaskId: "dt-dj-demo-pxz-course", type: "课程", objectId: "pxz-annual", itemId: "", countEval: false, status: "逾期", progress: 12, due: "2026-12-01", doneAt: "", lastLearnAt: "2026-11-15 08:50", scoreRef: "", waiveReason: "" },
  { id: "pt-dj-mx-g", person: "刚工", planId: "dj-demo-mx-exam", tplTaskId: "dt-dj-demo-mx-exam", type: "试卷", objectId: "paper-mx", itemId: "", countEval: false, status: "待批阅", progress: 100, due: "2026-12-15", doneAt: "2026-12-03 10:18", scoreRef: "ex-dispatch-dj-demo-mx-exam", waiveReason: "" },
  { id: "pt-dj-mx-m", person: "穆萨", planId: "dj-demo-mx-exam", tplTaskId: "dt-dj-demo-mx-exam", type: "试卷", objectId: "paper-mx", itemId: "", countEval: false, status: "已完成", progress: 100, due: "2026-12-15", doneAt: "2026-12-02 09:40", scoreRef: "ex-dispatch-dj-demo-mx-exam", waiveReason: "" },
  { id: "pt-dj-mx-f", person: "法蒂玛", planId: "dj-demo-mx-exam", tplTaskId: "dt-dj-demo-mx-exam", type: "试卷", objectId: "paper-mx", itemId: "", countEval: false, status: "未开始", progress: 0, due: "2026-12-15", doneAt: "", scoreRef: "ex-dispatch-dj-demo-mx-exam", waiveReason: "" },
  { id: "pt-dj-safe-m", person: "穆萨", planId: "dj-demo-safe-done", tplTaskId: "dt-dj-demo-safe-done", type: "课程", objectId: "safe", itemId: "", countEval: false, status: "已完成", progress: 100, due: "2026-10-31", doneAt: "2026-10-22", scoreRef: "", waiveReason: "" },
  { id: "pt-dj-safe-f", person: "法蒂玛", planId: "dj-demo-safe-done", tplTaskId: "dt-dj-demo-safe-done", type: "课程", objectId: "safe", itemId: "", countEval: false, status: "已完成", progress: 100, due: "2026-10-31", doneAt: "2026-10-25", scoreRef: "", waiveReason: "" },
  { id: "pt-dj-future-j", person: "若泽", planId: "dj-demo-future-exam", tplTaskId: "dt-dj-demo-future-exam", type: "试卷", objectId: "paper-liner", itemId: "", countEval: false, status: "未开始", progress: 0, due: "2026-12-31", doneAt: "", scoreRef: "ex-dispatch-dj-demo-future-exam", waiveReason: "" },
];

export const COURSE_RETRAINS = [
  { id: "rt-am-cogn", name: "阿明", courseId: "cogn", itemId: "ci-op-start", examId: "", tplId: "tpl-op", kind: "补学", round: 1, reasons: ["不合格"], status: "复训完成", due: "2026-11-20", result: "转岗继承", history: [{ round: 1, reason: "不合格", at: "2026-11-05" }] },
  { id: "rt-jz-iso", name: "若泽", courseId: "iso-elec", itemId: "ci-el-safe", examId: "ex-elec-10", tplId: "tpl-elec", kind: "补考", round: 1, reasons: ["不合格"], status: "复训中", due: "2026-11-30", result: "", history: [{ round: 1, reason: "不合格", at: "2026-10-28" }] },
  { id: "rt-gang-safe", name: "刚工", courseId: "safe", itemId: "ci-mx-safe", examId: "ex-safe-open", tplId: "tpl-mx-onboard", kind: "补考", round: 1, reasons: ["不合格"], status: "复训完成", due: "2026-11-20", result: "待补考", history: [{ round: 1, reason: "不合格", at: "2026-11-10" }] },
  { id: "rt-musa-liner-p2", name: "穆萨", courseId: "liner", itemId: "ci-mx-sop", examId: "", tplId: "tpl-mx-year", kind: "复训", round: 1, reasons: ["周期"], status: "复训中", due: "2026-12-10", result: "", history: [{ round: 1, reason: "周期", at: "2026-11-10" }] }
];

export const EVAL_RESULTS = [
  { person: "穆萨", post: "机修", modelId: "cm-mx", postStatus: "合格", okN: 6, allN: 6, gaps: [], at: "2026-10-28", review: "岗位合格，证据齐全。", reviewer: "刘管理员" },
  { person: "刚工", post: "机修", modelId: "cm-mx", postStatus: "复训中", okN: 2, allN: 6, gaps: ["半自磨机衬板更换 SOP", "联轴器对中矫正 SOP", "衬板 SOP 实训卷", "机修岗理论试卷"], at: "2026-11-16", review: "", reviewer: "" },
  { person: "卡比拉", post: "电气", modelId: "cm-el", postStatus: "未评价", okN: 0, allN: 3, gaps: ["电气隔离专项", "电积槽设备认知", "电气隔离专项卷"], at: "", review: "", reviewer: "" },
  { person: "阿明", post: "设备操作", modelId: "cm-op", postStatus: "复训中", okN: 1, allN: 3, gaps: ["破碎机结构认知", "浸出槽作业风险认知"], at: "2026-11-12", review: "转岗继承半自磨机结构认知。", reviewer: "刘管理员" },
  { person: "法蒂玛", post: "安全", modelId: "cm-sf", postStatus: "合格", okN: 2, allN: 2, gaps: [], at: "2026-10-02", review: "", reviewer: "刘管理员" },
  { person: "若泽", post: "仓储", modelId: "cm-wh", postStatus: "不合格", okN: 1, allN: 2, gaps: ["浸出槽作业风险认知"], at: "2026-10-28", review: "", reviewer: "" }
];

export const ROLE_PORTALS = ["学生端", "管理端"];
export const ROLE_MENUS = {
  学生端: ["我的任务", "课程", "考试", "我的档案"],
  管理端: ["课程管理", "试卷管理", "培训计划", "岗位能力", "统计分析", "系统管理"]
};

export const SYS_ROLES = [
  { id: "r-learner", name: "学员", desc: "学习、实训、考试、档案", portal: "学生端", menus: ROLE_MENUS["学生端"].slice(), status: "启用" },
  { id: "r-admin", name: "培训管理员", desc: "计划、课程、考试与系统", portal: "管理端", menus: ROLE_MENUS["管理端"].slice(), status: "启用" },
  { id: "r-reviewer", name: "课程审核人", desc: "SOP 与评分规则发布", portal: "管理端", menus: ["课程管理"], status: "启用" }
];

export const SYS_AUDIT = [
  { id: "au-1", time: "2026-11-13 10:12", user: "刘管理员", role: "培训管理员", module: "培训计划", action: "发布计划", target: "2026 机修岗位能力培训", ip: "10.12.8.21" },
  { id: "au-2", time: "2026-11-13 09:40", user: "陈管理员", role: "培训管理员", module: "培训计划", action: "发布班次", target: "2026-11 机修岗理论考试", ip: "10.12.8.44" },
  { id: "au-3", time: "2026-11-12 16:18", user: "刘管理员", role: "培训管理员", module: "学员档案", action: "导出名单", target: "待复训 1 人", ip: "10.12.8.21" },
  { id: "au-4", time: "2026-11-12 14:02", user: "陈管理员", role: "培训管理员", module: "课程管理", action: "保存草稿", target: "球磨机结构认知 v0.9", ip: "10.12.8.44" },
  { id: "au-5", time: "2026-11-11 11:26", user: "刘管理员", role: "培训管理员", module: "系统管理", action: "调整角色", target: "课程审核人", ip: "10.12.8.21" },
  { id: "au-6", time: "2026-11-10 08:55", user: "刚工", role: "学员", module: "考试中心", action: "交卷", target: "2026-09 半自磨认知测验", ip: "10.12.9.18" }
];

export const SYS_DICTS = [
  { id: "d-post", name: "岗位", items: ["机修", "电气", "设备操作", "安全", "仓储"] },
  { id: "d-plan-kind", name: "培训类型", items: ["入职", "在岗", "转岗", "复训", "专项"] },
  { id: "d-qtype", name: "题型", items: ["单选", "多选", "判断", "简答"] },
  { id: "d-plan-status", name: "安排状态", items: ["草稿", "待发布", "进行中", "已结束", "已归档"] },
  { id: "d-judge", name: "判定类型", items: ["必达", "加权", "一票否决"] }
];

export const SYS_PARAMS = [
  { id: "p-theory", name: "理论默认及格", value: "60", unit: "分" },
  { id: "p-quiz", name: "随堂测及格线", value: "60", unit: "分" },
  { id: "p-sop", name: "实训默认及格", value: "80", unit: "分" },
  { id: "p-retrain", name: "默认复训周期", value: "12", unit: "月" },
  { id: "p-due", name: "入岗完成时限", value: "30", unit: "天" }
];

export const QUESTION_BANKS = [
  {
    id: "bank-safe",
    title: "机修岗安全题库",
    course: "机修岗位安全知识",
    courseId: "safe",
    posts: "机修",
    kind: "理论",
    questions: EXAM.map((e) => ({
      id: "sq" + e.id,
      q: e.q,
      type: "单选",
      options: e.options.slice(),
      a: e.a,
      explain: e.explain,
    })).concat([
      {
        id: "sq6",
        q: "进入筒体作业应按哪类作业管理？",
        type: "单选",
        options: ["常规巡检", "受限空间", "可单人完成"],
        a: 1,
        explain: "筒体内属受限空间，须按受限空间作业办理审批与监护。",
      },
      {
        id: "sq7",
        q: "上锁挂牌可否多人共用一把锁？",
        type: "判断",
        options: ["是", "否"],
        a: 1,
        explain: "一人一锁一挂牌，共用锁无法追溯是谁在作业。",
      },
      {
        id: "sq8",
        q: "吊装禁区内是否允许停留观摩？",
        type: "判断",
        options: ["是", "否"],
        a: 1,
        explain: "吊装作业区禁止无关人员停留，防止吊物摆动或坠落伤人。",
      },
      {
        id: "sq9",
        q: "验电应在什么时候进行？",
        type: "单选",
        options: ["挂牌之后", "停电之后、挂牌之前", "送电之后"],
        a: 1,
        explain: "先停电再验电，确认无电后方可挂牌上锁。",
      },
      {
        id: "sq10",
        q: "粉尘作业是否需要佩戴指定防护？",
        type: "判断",
        options: ["是", "否"],
        a: 0,
        explain: "粉尘介质作业须佩戴岗位规定的呼吸与眼面防护。",
      },
      {
        id: "sq11",
        q: "进入受限空间作业前，应落实哪些措施？",
        type: "多选",
        options: ["办理作业许可", "气体检测与通风", "指定监护人在外监护", "可先进入探测后再补票"],
        a: [0, 1, 2],
        explain: "受限空间须先办票、检测通风并设监护人，不得先进后补手续。",
      },
      {
        id: "sq12",
        q: "简述检修作业前能量隔离的基本要求。",
        type: "简答",
        options: [],
        a: "",
        refAnswer: "辨识危险能量源并断电/泄压/断开；验电确认无电；上锁挂牌；专人监护与试启动验能后再作业。",
        rubric: "答出隔离、验电、挂牌、监护或验能要点即得满分；仅答停电得一半分。",
      },
      {
        id: "sq13",
        q: "高处检修平台临边护栏缺失时，正确做法是？",
        type: "单选",
        options: ["加快作业少停留", "设置临时护栏或挂安全带后再作业", "二人互相搀扶即可", "仅在白班作业可接受"],
        a: 1,
        explain: "临边无防护须先设栏杆或可靠挂安全带，不得冒险作业。",
      },
      {
        id: "sq14",
        q: "长期处于高噪声区域可不佩戴耳塞？",
        type: "判断",
        options: ["是", "否"],
        a: 1,
        explain: "噪声作业须按岗位配发并佩戴听力防护，不能凭经验省略。",
      },
      {
        id: "sq15",
        q: "现场哪些情形属于必须立即叫停作业的情况？",
        type: "多选",
        options: ["监护人离岗无法联系", "隔离锁具被人擅自拆除", "吊装吊带有明显割伤", "作业方案已审批签字"],
        a: [0, 1, 2],
        explain: "监护缺失、隔离破坏、吊具损伤均属重大风险，须立即停工；已批方案不能抵消现场违规。",
      },
      {
        id: "sq16",
        q: "说明「试车」前须与运行岗位确认的至少两项内容。",
        type: "简答",
        options: [],
        a: "",
        refAnswer: "确认人员与工器具已撤离、隔离与挂牌已按规程解除或切换至试车状态，并通知控制室获得许可。",
        rubric: "答出撤离清点、隔离/挂牌处置、通知控制室等任两项完整表述即满分。",
      },
    ])
  },
  {
    id: "bank-elec",
    title: "电气隔离题库",
    course: "电气隔离专项",
    courseId: "iso-elec",
    posts: "电气",
    kind: "理论",
    questions: [
      {
        id: "eq1",
        q: "验电应在挂牌之前还是之后？",
        type: "单选",
        options: ["挂牌之前", "挂牌之后", "无所谓"],
        a: 0,
        explain: "验电须在挂牌之前完成，确认无电后再挂牌上锁。",
      },
      {
        id: "eq2",
        q: "上锁挂牌可否多人共用一把锁？",
        type: "判断",
        options: ["是", "否"],
        a: 1,
        explain: "一人一锁一挂牌，共用锁无法追溯是谁在作业。",
      },
      {
        id: "eq3",
        q: "恢复送电前必须确认人员已撤离？",
        type: "判断",
        options: ["是", "否"],
        a: 0,
        explain: "送电前须确认作业人员已全部撤离并清点工器具，不得事后补做。",
      },
      {
        id: "eq4",
        q: "谁负责保管自己的挂牌锁？",
        type: "单选",
        options: ["班长统一保管", "作业者本人", "任意同事"],
        a: 1,
        explain: "谁上锁谁保管钥匙，便于核对现场作业者与解锁责任。",
      },
      {
        id: "eq5",
        q: "恢复送电前须确认哪些事项？",
        type: "多选",
        options: ["人员已撤离", "工器具已清点", "可先送电再清场", "锁具已解除"],
        a: [0, 1, 3],
        explain: "送电前须人员撤离、工器具清点并解除锁具，不得先送电再清场。",
      },
      {
        id: "eq6",
        q: "写出验电、挂牌、上锁的正确顺序。",
        type: "简答",
        options: [],
        a: "",
        refAnswer: "先停电验电，确认无电后再挂牌上锁。",
        rubric: "顺序完整得满分；缺一步不得分。",
      },
      {
        id: "eq7",
        q: "下列哪些属于有效的电气能量隔离？",
        type: "多选",
        options: ["断开上端隔离开关", "验明确无电压", "挂警示牌并上个人锁", "仅关闭设备面板电源指示灯"],
        a: [0, 1, 2],
        explain: "隔离须断开可触达电源、验电并挂牌上锁；关面板灯不能替代隔离。",
      },
      {
        id: "eq8",
        q: "遥控合闸回路在检修期间是否应纳入隔离范围？",
        type: "判断",
        options: ["是", "否"],
        a: 0,
        explain: "远程或自动合闸仍可向检修设备送能，必须一并隔离或闭锁。",
      },
      {
        id: "eq9",
        q: "选用验电器时首要考虑？",
        type: "单选",
        options: ["颜色醒目", "电压等级匹配且在检定有效期内", "携带轻便", "品牌进口"],
        a: 1,
        explain: "验电器必须对应回路电压等级并在有效期内，否则结论无效。",
      },
      {
        id: "eq10",
        q: "描述检修结束后送电前现场应完成的典型核对步骤。",
        type: "简答",
        options: [],
        a: "",
        refAnswer: "确认作业人员全部撤离、工器具清点完毕、临时接地线拆除、个人锁具按序解除并经负责人许可后送电。",
        rubric: "答出撤离清点、解除接地/锁具、许可送电等要点即满分。",
      },
      {
        id: "eq11",
        q: "同一回路同时存在机械与电气检修时，隔离顺序宜先？",
        type: "单选",
        options: ["先拆机械联轴器", "先完成电气隔离并验电", "谁先到场谁隔离", "仅挂一块总牌"],
        a: 1,
        explain: "电气能量优先隔离验电，避免机械侧操作时突然得电。",
      },
      {
        id: "eq12",
        q: "能否用配电柜仪表指示「无电」代替验电笔验电？",
        type: "判断",
        options: ["是", "否"],
        a: 1,
        explain: "仪表可能失灵或仅指示控制回路，必须经检定的验电笔在导体上验电。",
      },
      {
        id: "eq13",
        q: "多人同期对同一设备进行电气作业时，上锁要求是？",
        type: "多选",
        options: ["每人各自上锁", "挂牌写清作业者与联系方式", "可由班长代全体上锁", "全部解除后方能送电"],
        a: [0, 1, 3],
        explain: "一人一锁一信息牌，全部锁具解除后方可恢复送电；不得代锁。",
      },
      {
        id: "eq14",
        q: "简要说明「验电—挂牌—上锁」中验电的目的。",
        type: "简答",
        options: [],
        a: "",
        refAnswer: "确认导体已无残留或反送电压，防止误判停电导致触电，是挂牌上锁前的必经步骤。",
        rubric: "答出确认无电、防止触电或反送电即得满分。",
      },
    ]
  }
];

/** 实训评分点不入题库，由试卷 / SOP 实训脚本维护；组卷时按 id 解析 */
export const SOP_SCORE_ITEMS = [
  { id: "lq1", q: "未停电进入筒体", type: "关键安全", point: "停电挂牌" },
  { id: "lq2", q: "未确认压力归零", type: "扣分", point: "泄压确认" },
  { id: "lq3", q: "工具错误", type: "扣分", point: "拆螺栓" },
  { id: "lq4", q: "吊装区有人停留", type: "关键安全", point: "吊装" },
  { id: "lq5", q: "规格不符继续安装", type: "扣分", point: "检查更换" },
  { id: "lq6", q: "未复位防护模拟送电", type: "关键安全", point: "复位试车" },
  { id: "pq1", q: "未核对工具备件进入检修", type: "关键安全", point: "核对工具备件" },
  { id: "pq2", q: "未通知控制室停机", type: "扣分", point: "通知停机" },
  { id: "pq3", q: "未完成电气隔离挂牌", type: "关键安全", point: "电气隔离挂牌" },
  { id: "pq4", q: "液压未泄压即作业", type: "扣分", point: "液压泄压" },
  { id: "pq5", q: "润滑气源未隔离", type: "扣分", point: "润滑气源" },
  { id: "pq6", q: "未试启动验能", type: "关键安全", point: "试启动验能" }
];

export const PAPERS = [
  {
    id: "paper-mx",
    title: "机修岗理论试卷",
    kind: "理论",
    course: "机修岗位安全知识",
    courseId: "safe",
    theoryCourseId: "safe",
    theoryCourse: "机修岗位安全知识",
    bankId: "bank-safe",
    posts: "机修",
    status: "已发布",
    pass: 60,
    minutes: 45,
    attempts: 1,
    shuffleQ: false,
    shuffleOpt: false,
    halfOnMiss: true,
    switchLimit: 2,
    publishStart: "2026-11-12T09:00",
    publishEnd: "2026-11-13T18:00",
    qids: [
      "sq1", "sq2", "sq3", "sq4", "sq5", "sq6", "sq7", "sq8", "sq9", "sq10",
      "sq11", "sq12", "sq13", "sq14", "sq15", "sq16",
    ],
    questions: null,
  },
  {
    id: "paper-safe-b",
    title: "机修岗安全抽测卷",
    kind: "理论",
    course: "机修岗位安全知识",
    courseId: "safe",
    theoryCourseId: "safe",
    theoryCourse: "机修岗位安全知识",
    bankId: "bank-safe",
    posts: "机修",
    status: "已发布",
    pass: 60,
    minutes: 15,
    attempts: 1,
    shuffleQ: true,
    shuffleOpt: false,
    halfOnMiss: true,
    switchLimit: 0,
    publishStart: "",
    publishEnd: "",
    qids: ["sq6", "sq7", "sq8", "sq9", "sq10"],
    questions: null
  },
  {
    id: "paper-elec",
    title: "电气隔离专项卷",
    kind: "理论",
    course: "电气隔离专项",
    courseId: "iso-elec",
    theoryCourseId: "iso-elec",
    theoryCourse: "电气隔离专项",
    bankId: "bank-elec",
    posts: "电气",
    status: "已锁定",
    pass: 70,
    minutes: 25,
    attempts: 1,
    shuffleQ: false,
    shuffleOpt: false,
    halfOnMiss: true,
    switchLimit: 0,
    publishStart: "",
    publishEnd: "",
    qids: ["eq1", "eq2"],
    questions: null
  },
  {
    id: "paper-liner",
    title: "衬板 SOP 实训卷",
    kind: "实训",
    course: "半自磨机衬板更换 SOP",
    courseId: "liner",
    simCourseId: "liner",
    simCourse: "半自磨机衬板更换 SOP",
    bankId: "",
    posts: "机修",
    status: "已发布",
    pass: 80,
    minutes: 40,
    attempts: 1,
    shuffleQ: false,
    shuffleOpt: false,
    halfOnMiss: false,
    switchLimit: 0,
    publishStart: "",
    publishEnd: "",
    qids: ["lq1", "lq2", "lq3", "lq4", "lq5", "lq6"],
    questions: null
  },
  {
    id: "paper-pxz",
    title: "旋回破碎机实训卷",
    kind: "实训",
    course: "旋回破碎机年度主要机械检修",
    courseId: "pxz-annual",
    simCourseId: "pxz-annual",
    simCourse: "旋回破碎机年度主要机械检修",
    bankId: "",
    posts: "机修",
    status: "已发布",
    pass: 80,
    minutes: 40,
    attempts: 1,
    shuffleQ: false,
    shuffleOpt: false,
    halfOnMiss: false,
    switchLimit: 0,
    publishStart: "",
    publishEnd: "",
    qids: ["pq1", "pq2", "pq3", "pq4", "pq5", "pq6"],
    questions: null
  },
  {
    id: "paper-draft-mx",
    title: "机修理论四题型草稿卷",
    kind: "理论",
    course: "机修岗位安全知识",
    courseId: "safe",
    theoryCourseId: "safe",
    theoryCourse: "机修岗位安全知识",
    bankId: "bank-safe",
    posts: "机修",
    status: "草稿",
    pass: 60,
    minutes: 30,
    attempts: 1,
    shuffleQ: false,
    shuffleOpt: false,
    halfOnMiss: true,
    switchLimit: 0,
    publishStart: "",
    publishEnd: "",
    qids: ["sq1", "sq7", "sq11", "sq12"],
    questions: null,
  },
  {
    id: "paper-draft-elec",
    title: "电气隔离四题型草稿卷",
    kind: "理论",
    course: "电气隔离专项",
    courseId: "iso-elec",
    theoryCourseId: "iso-elec",
    theoryCourse: "电气隔离专项",
    bankId: "bank-elec",
    posts: "电气",
    status: "草稿",
    pass: 70,
    minutes: 35,
    attempts: 1,
    shuffleQ: false,
    shuffleOpt: false,
    halfOnMiss: true,
    switchLimit: 0,
    publishStart: "",
    publishEnd: "",
    qids: ["eq1", "eq2", "eq5", "eq6"],
    questions: null,
  },
];

export const EXAM_SESSIONS = [
  {
    id: "ex-theory-11",
    title: "2026-11 机修岗理论考试",
    kind: "理论",
    course: "机修岗位安全知识",
    courseId: "safe",
    paperId: "paper-mx",
    paperTitle: "机修岗理论试卷",
    assemble: "固定试卷",
    start: "2026-11-16 08:00",
    end: "2026-12-10 18:00",
    when: "2026-11-16 08:00",
    posts: "机修",
    tplId: "tpl-mx-202611",
    n: 4,
    attempts: 1,
    windowMode: "window",
    retrain: false,
    ue: false,
    switchLimit: 3,
    shuffleQ: false,
    allowEarly: true,
    status: "考试中",
    pass: 60,
    minutes: 45,
    snapshot: null,
    rows: [
      {
        name: "刚工",
        post: "机修",
        className: "2026 机修入岗班",
        score: 52,
        status: "已交卷",
        submittedAt: "2026-12-01 16:20",
        durationMin: 32,
        cheatSwitch: 0,
        reviewed: false,
        ans: {
          sq1: 1,
          sq5: [0, 1],
          sq12: "先确认挂牌上锁，再验明无电后方可作业。",
          sq16: "试车前确认人员撤离，并与控制室确认许可。",
        },
      },
      { name: "穆萨", post: "机修", score: 86, status: "已交卷", submittedAt: "2026-11-16 09:18", durationMin: 16, cheatSwitch: 1, reviewed: true },
      { name: "阿明", post: "设备操作", score: null, status: "未考", overtime: true },
      { name: "法蒂玛", post: "安全", score: 72, status: "已交卷", submittedAt: "2026-11-16 10:02", durationMin: 19, cheatSwitch: 0, reviewed: false },
    ],
  },
  {
    id: "ex-elec-10",
    title: "2026-10 电气隔离补考",
    kind: "理论",
    course: "电气隔离专项",
    courseId: "iso-elec",
    paperId: "paper-elec",
    paperTitle: "电气隔离专项卷",
    assemble: "固定试卷",
    start: "2026-10-28 10:00",
    end: "2026-10-28 12:00",
    when: "2026-10-28 10:00",
    posts: "电气",
    tplId: "tpl-elec",
    n: 2,
    attempts: 1,
    windowMode: "window",
    retrain: true,
    ue: false,
    status: "已结束",
    pass: 70,
    minutes: 25,
    snapshot: null,
    rows: [
      { name: "卡比拉", post: "电气", score: 78, status: "已交卷", submittedAt: "2026-10-28 10:22", durationMin: 18, cheatSwitch: 0, reviewed: true },
      { name: "若泽", post: "仓储", score: 64, status: "已交卷", submittedAt: "2026-10-28 10:41", durationMin: 22, cheatSwitch: 4, reviewed: false }
    ]
  },
  {
    id: "ex-cogn-09",
    title: "2026-09 半自磨认知测验",
    kind: "理论",
    course: "半自磨机结构认知",
    courseId: "cogn",
    paperId: "",
    paperTitle: "半自磨认知测验卷",
    assemble: "随机组卷",
    start: "2026-09-20 08:30",
    end: "2026-09-20 10:30",
    when: "2026-09-20 08:30",
    posts: "机修",
    tplId: "tpl-mx-onboard",
    n: 3,
    attempts: 1,
    windowMode: "window",
    retrain: false,
    ue: false,
    status: "已结束",
    pass: 60,
    minutes: 20,
    snapshot: { paperId: "", pass: 60, minutes: 20, questions: EXAM.map((e) => ({ id: "sq" + e.id, q: e.q, type: "单选", options: e.options.slice(), a: e.a })) },
    rows: [
      { name: "刚工", post: "机修", score: 80, status: "已交卷" },
      { name: "穆萨", post: "机修", score: 88, status: "已交卷" },
      { name: "法蒂玛", post: "安全", score: 90, status: "已交卷" }
    ]
  },
  {
    id: "ex-liner-open",
    title: "衬板 SOP 达标考",
    kind: "实训",
    course: "半自磨机衬板更换 SOP",
    courseId: "liner",
    paperId: "paper-liner",
    paperTitle: "衬板 SOP 实训卷",
    assemble: "固定试卷",
    start: "",
    end: "",
    when: "",
    windowMode: "open",
    retrain: true,
    posts: "机修",
    tplId: "tpl-mx-onboard",
    n: 2,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: false,
    status: "考试中",
    pass: 80,
    minutes: 40,
    snapshot: null,
    rows: [
      { name: "刚工", post: "机修", score: null, status: "未开放" },
      { name: "穆萨", post: "机修", score: 92, status: "已交卷", attemptsUsed: 1, reviewed: true, deduct: ["工具错误 −8", "吊装区有人停留"] }
    ]
  },
  {
    id: "ex-pxz-open",
    title: "旋回破碎机实训考试",
    kind: "实训",
    course: "旋回破碎机年度主要机械检修",
    courseId: "pxz-annual",
    paperId: "paper-pxz",
    paperTitle: "旋回破碎机实训卷",
    assemble: "固定试卷",
    start: "",
    end: "",
    when: "",
    windowMode: "open",
    retrain: false,
    posts: "机修",
    tplId: "tpl-mx-onboard",
    n: 1,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: true,
    ueCourseId: "pxz-annual",
    ueCourse: "旋回破碎机年度主要机械检修",
    status: "考试中",
    pass: 80,
    minutes: 40,
    snapshot: null,
    rows: [{ name: "刚工", post: "机修", score: null, status: "待考" }],
  },
  {
    id: "ex-pxz-exam",
    title: "旋回破碎机检修实训考试",
    kind: "实训",
    course: "旋回破碎机年度主要机械检修",
    courseId: "pxz-annual",
    paperId: "paper-pxz",
    paperTitle: "旋回破碎机实训卷",
    assemble: "固定试卷",
    start: "",
    end: "",
    when: "",
    windowMode: "open",
    retrain: false,
    posts: "机修",
    tplId: "tpl-pxz-exam",
    n: 6,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: true,
    ueCourseId: "pxz-annual",
    ueCourse: "旋回破碎机年度主要机械检修",
    status: "考试中",
    pass: 80,
    minutes: 40,
    snapshot: null,
    rows: [
      { name: "刚工", post: "机修", score: 100, status: "已交卷", submittedAt: "2026-11-26 15:10", durationMin: 36, cheatSwitch: 0, reviewed: true, attemptsUsed: 1 },
      { name: "穆萨", post: "机修", score: 100, status: "已交卷", submittedAt: "2026-11-25 11:20", durationMin: 28, cheatSwitch: 0, reviewed: true, attemptsUsed: 1 },
      {
        name: "法蒂玛",
        post: "安全",
        score: 78,
        status: "已交卷",
        submittedAt: "2026-11-28 09:45",
        durationMin: 34,
        cheatSwitch: 0,
        reviewed: false,
        attemptsUsed: 1,
        deduct: ["未使用规定工具 −12", "能量未确认 −10"],
        errorLog: [
          {
            stepId: "S03",
            stepTitle: "S03 能量隔离与挂牌",
            opId: "OP032",
            opDoneLabel: "拿起工具",
            opHow: "拿起工具",
            scoringOpKind: "toolWrong",
            faultKind: "未使用规定工具",
            points: 12,
            summary: "未使用规定工具 −12",
          },
          {
            stepId: "S04",
            stepTitle: "S04 工单与许可确认",
            opId: "OP041",
            opDoneLabel: "勾选确认",
            opHow: "勾选",
            scoringOpKind: "orderWrong",
            faultKind: "能量未确认",
            points: 10,
            summary: "能量未确认 −10",
          },
        ],
      },
      { name: "卡比拉", post: "电气", score: null, status: "待考" },
      { name: "若泽", post: "仓储", score: null, status: "未考", overtime: true },
      {
        name: "阿明",
        post: "设备操作",
        score: 62,
        status: "已交卷",
        submittedAt: "2026-11-27 14:00",
        durationMin: 38,
        cheatSwitch: 1,
        reviewed: true,
        attemptsUsed: 1,
        deduct: ["点选错误 −15", "工具错误 −12", "浮层题答错 −11"],
        errorLog: [
          {
            stepId: "S05",
            stepTitle: "S05 料斗清仓确认",
            opId: "OP051",
            opDoneLabel: "点选部件",
            opHow: "场景点选",
            scoringOpKind: "pickWrong",
            faultKind: "点选错误",
            points: 15,
            summary: "点选错误 −15",
          },
          {
            stepId: "S06",
            stepTitle: "S06 动锥拆卸准备",
            opId: "OP062",
            opDoneLabel: "拿起工具",
            opHow: "拿起工具",
            scoringOpKind: "toolWrong",
            faultKind: "工具错误",
            points: 12,
            summary: "工具错误 −12",
          },
          {
            stepId: "S07",
            stepTitle: "S07 轴承与润滑检查",
            opId: "OP073",
            opDoneLabel: "浮层题 Q073",
            opHow: "浮层单选",
            scoringOpKind: "quizWrong",
            faultKind: "浮层题答错",
            points: 11,
            summary: "浮层题答错 −11",
          },
        ],
      },
    ],
  },
  {
    id: "ex-safe-open",
    title: "机修安全知识达标考",
    kind: "理论",
    course: "机修岗位安全知识",
    courseId: "safe",
    paperId: "paper-mx",
    paperTitle: "机修岗理论试卷",
    assemble: "固定试卷",
    start: "",
    end: "",
    when: "",
    windowMode: "open",
    retrain: true,
    posts: "机修",
    tplId: "tpl-mx-onboard",
    n: 2,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: false,
    status: "考试中",
    pass: 60,
    minutes: 45,
    snapshot: null,
    rows: [
      { name: "刚工", post: "机修", score: 48, status: "已交卷", retrainStatus: "复训完成", attemptsUsed: 1 },
      { name: "穆萨", post: "机修", score: 86, status: "已交卷", attemptsUsed: 1 }
    ]
  },
  {
    id: "ex-year-p2-mx",
    title: "机修安全知识达标考 · 第2期",
    kind: "理论",
    course: "机修岗位安全知识",
    courseId: "safe",
    paperId: "paper-mx",
    paperTitle: "机修岗理论试卷",
    assemble: "固定试卷",
    start: "",
    end: "",
    when: "",
    windowMode: "open",
    retrain: true,
    period: 2,
    posts: "机修",
    tplId: "tpl-mx-year",
    n: 1,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: false,
    status: "考试中",
    pass: 60,
    minutes: 45,
    snapshot: null,
    rows: [
      { name: "穆萨", post: "机修", score: 84, status: "已交卷", attemptsUsed: 1 }
    ]
  },
  {
    id: "ex-year-p1-mx",
    title: "机修安全知识达标考 · 一期",
    kind: "理论",
    course: "机修岗位安全知识",
    courseId: "safe",
    paperId: "paper-mx",
    paperTitle: "机修岗理论试卷",
    assemble: "固定试卷",
    start: "",
    end: "",
    when: "",
    windowMode: "open",
    retrain: true,
    period: 1,
    posts: "机修",
    tplId: "tpl-mx-year",
    n: 2,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: false,
    status: "考试中",
    pass: 60,
    minutes: 45,
    snapshot: null,
    rows: [
      { name: "刚工", post: "机修", score: 58, status: "已交卷", attemptsUsed: 1, reviewed: true },
      { name: "穆萨", post: "机修", score: 88, status: "已交卷", attemptsUsed: 1, reviewed: true }
    ]
  },
  {
    id: "ex-year-p1-liner",
    title: "衬板 SOP 达标考 · 一期",
    kind: "实训",
    course: "半自磨机衬板更换 SOP",
    courseId: "liner",
    paperId: "paper-liner",
    paperTitle: "衬板 SOP 实训卷",
    assemble: "固定试卷",
    start: "",
    end: "",
    when: "",
    windowMode: "open",
    retrain: true,
    period: 1,
    posts: "机修",
    tplId: "tpl-mx-year",
    n: 2,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: false,
    status: "考试中",
    pass: 80,
    minutes: 40,
    snapshot: null,
    rows: [
      { name: "刚工", post: "机修", score: 74, status: "已交卷", attemptsUsed: 1, reviewed: true },
      { name: "穆萨", post: "机修", score: 84, status: "已交卷", attemptsUsed: 1, reviewed: true }
    ]
  },
  {
    id: "ex-elec-open",
    title: "电气隔离专项达标考",
    kind: "理论",
    course: "电气隔离专项",
    courseId: "iso-elec",
    paperId: "paper-elec",
    paperTitle: "电气隔离专项卷",
    assemble: "固定试卷",
    start: "",
    end: "",
    when: "",
    windowMode: "open",
    retrain: true,
    posts: "电气",
    tplId: "tpl-elec",
    n: 1,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: false,
    status: "考试中",
    pass: 70,
    minutes: 25,
    snapshot: null,
    rows: [
      { name: "卡比拉", post: "电气", score: null, status: "未考" }
    ]
  },
  {
    id: "ex-cancel-11",
    title: "2026-11 仓储吊装抽测",
    kind: "理论",
    course: "仓储吊装安全",
    courseId: "store-safe",
    paperId: "paper-safe-b",
    paperTitle: "机修岗安全抽测卷",
    assemble: "固定试卷",
    start: "2026-11-18 09:00",
    end: "2026-11-18 11:00",
    when: "2026-11-18 09:00",
    posts: "仓储",
    tplId: "tpl-wh",
    n: 1,
    attempts: 1,
    windowMode: "window",
    retrain: false,
    ue: false,
    cancelled: true,
    switchLimit: 2,
    shuffleQ: false,
    allowEarly: true,
    status: "已取消",
    pass: 60,
    minutes: 15,
    snapshot: null,
    rows: [
      { name: "若泽", post: "仓储", score: null, status: "未开考" }
    ]
  }
];

export const DISPATCH_EXAM_SESSIONS = [
  {
    id: "ex-dispatch-dj-demo-mx-exam",
    title: "12 月机修理论抽考 · 任务考",
    kind: "理论",
    course: "机修岗位安全知识",
    courseId: "safe",
    paperId: "paper-mx",
    paperTitle: "机修岗理论试卷",
    assemble: "固定试卷",
    start: "2026-12-01",
    end: "2026-12-15",
    when: "2026-12-01",
    windowMode: "window",
    retrain: false,
    posts: "机修",
    tplId: "dj-demo-mx-exam",
    period: 1,
    n: 3,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: false,
    switchLimit: 3,
    shuffleQ: false,
    allowEarly: true,
    status: "考试中",
    pass: 60,
    minutes: 45,
    snapshot: null,
    rows: [
      {
        name: "刚工",
        post: "机修",
        className: "",
        score: 58,
        status: "已交卷",
        submittedAt: "2026-12-03 10:18",
        durationMin: 28,
        cheatSwitch: 1,
        reviewed: false,
        attemptsUsed: 1,
        ans: {
          sq1: 1,
          sq5: [0, 1],
          sq12: "先确认挂牌上锁，再验明无电后方可作业。",
          sq16: "试车前确认人员撤离，并与控制室确认许可。",
        },
      },
      { name: "穆萨", post: "机修", score: 88, status: "已交卷", submittedAt: "2026-12-02 09:40", durationMin: 22, cheatSwitch: 0, reviewed: true, attemptsUsed: 1 },
      { name: "法蒂玛", post: "安全", score: null, status: "未考" },
    ],
  },
  {
    id: "ex-dispatch-dj-demo-future-exam",
    title: "年末岗位理论考 · 任务考",
    kind: "实训",
    course: "半自磨机衬板更换 SOP",
    courseId: "liner",
    paperId: "paper-liner",
    paperTitle: "衬板 SOP 实训卷",
    assemble: "固定试卷",
    start: "2026-12-20",
    end: "2026-12-31",
    when: "2026-12-20",
    windowMode: "window",
    retrain: false,
    posts: "机修",
    tplId: "dj-demo-future-exam",
    period: 1,
    n: 1,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: false,
    switchLimit: 3,
    shuffleQ: false,
    allowEarly: true,
    status: "未开考",
    pass: 60,
    minutes: 30,
    snapshot: null,
    rows: [{ name: "若泽", post: "机修", score: null, status: "未开考" }],
  },
];
