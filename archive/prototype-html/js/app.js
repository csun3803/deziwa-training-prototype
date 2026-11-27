const STORE_KEY = "dzw-px-demo-v3";

const USERS = {
  gang: { id: "gang", name: "刚工", role: "learner", roleName: "机修学员", org: "机电部", post: "机修" },
  admin: { id: "admin", name: "刘管理员", role: "admin", roleName: "培训管理员", org: "机电部", post: "培训管理" }
};

const TODOS = [
  { title: "半自磨机衬板更换 SOP", sub: "实训待完成", tone: "urgent", href: "#/sim/liner" },
  { title: "球磨机故障排查", sub: "实训未完成，剩余 2 步", tone: "week", href: "#/course/cogn" },
  { title: "月度安全柜坊复训", sub: "年度必修，已逾期 1 天", tone: "urgent", href: "#/course/safe" },
  { title: "联轴器对中矫正 SOP", sub: "实训未完成，剩余 2 步", tone: "week", href: "#/sim/liner" },
  { title: "出料粒度异常分析", sub: "实训未完成，剩余 2 步", tone: "week", href: "#/course/cogn" }
];

const STAFF_NAV = [
  { id: "teach", name: "课程管理", pages: [{ id: "ver", name: "课程列表", hash: "#/teach/courses" }] },
  { id: "bank", name: "考试管理", pages: [
    { id: "q", name: "题库管理", hash: "#/teach/bank" },
    { id: "p", name: "试卷管理", hash: "#/teach/papers" },
    { id: "r", name: "考试计划", hash: "#/teach/review" }
  ] },
  { id: "plan", name: "培训计划", pages: [
    { id: "inst", name: "培训安排", hash: "#/admin/plan" },
    { id: "tpl", name: "培训方案", hash: "#/admin/templates" }
  ] },
  { id: "comp", name: "岗位能力评价", pages: [
    { id: "model", name: "能力模型", hash: "#/admin/comp/model", group: "标准" },
    { id: "archive", name: "人员能力档案", hash: "#/admin/comp/people", group: "评价" },
    { id: "retrain", name: "复训管理", hash: "#/admin/comp/retrain", group: "评价" }
  ] },
  { id: "stat", name: "统计分析", pages: [
    { id: "s", name: "培训看板", hash: "#/admin", group: "总览" }
  ] },
  { id: "sys", name: "系统管理", pages: [
    { id: "people", name: "人员档案", hash: "#/admin/people", group: "人员" },
    { id: "dept", name: "部门", hash: "#/admin/org/depts", group: "组织" },
    { id: "group", name: "分组", hash: "#/admin/org/groups", group: "组织" },
    { id: "role", name: "角色权限", hash: "#/admin/org/roles", group: "权限" },
    { id: "audit", name: "操作审计", hash: "#/admin/system/audit", group: "系统" },
    { id: "dict", name: "字典参数", hash: "#/admin/system/dict", group: "系统" }
  ] }
];

const NAV = {
  learner: [],
  admin: STAFF_NAV
};

const COURSES = [
  { id: "cogn", type: "cogn", title: "半自磨机结构认知", kind: "设备认知", hours: "1.5 h", org: "机电部", points: 4, desc: "认整机、衬板、进料端、传动与高风险作业区。" },
  { id: "liner", type: "sop", title: "半自磨机衬板更换 SOP", kind: "三维实训", hours: "2.0 h", org: "机电部", points: 6, desc: "停电挂牌、泄压、拆螺栓、吊装、检查、复位。练考同一脚本。" },
  { id: "safe", type: "web", title: "机修岗位安全知识", kind: "理论", hours: "1.0 h", org: "安环部", points: 4, desc: "机械伤害、触电、介质与吊装作业要点。" }
];

const CHAPTERS = {
  cogn: ["工艺位置与物料走向", "筒体与衬板结构", "传动与润滑点", "检修与吊装区域"],
  liner: ["作业前安全条件", "拆装顺序与工具", "吊装与就位", "复位与试车条件"],
  safe: ["机械伤害", "电气隔离", "介质与粉尘", "高处与吊装"]
};

const COURSE_PACKS = {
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

const COURSE_NAV = [
  { id: "chapters", name: "章节" },
  { id: "quiz", name: "随堂测" },
  { id: "files", name: "资料" },
  { id: "record", name: "学习记录" }
];

const TEACH_COURSE_NAV = COURSE_NAV.concat([{ id: "info", name: "课程信息" }]);

const EXAM = [
  { id: 1, q: "衬板更换前必须先完成哪一项？", options: ["清理周围杂物", "停电挂牌并验电", "直接拆螺栓加快进度", "先起吊衬板"], a: 1 },
  { id: 2, q: "拆衬板螺栓应使用的工具是？", options: ["活扳手随意拧", "力矩扳手", "手锤敲击", "气焊切割"], a: 1 },
  { id: 3, q: "带压状态下拆卸属于？", options: ["可接受的快捷方法", "遗漏检查类错误", "与顺序无关", "仅扣 1 分"], a: 1 },
  { id: 4, q: "吊装衬板时禁止？", options: ["使用额定吊带", "作业区站人", "确认吊点", "指挥一人一令"], a: 1 },
  { id: 5, q: "复位试车前必须？", options: ["先送电再装防护", "防护罩复位并撤除挂牌条件确认", "留下开口观察", "取消隔离即可"], a: 1 }
];

const QUIZ = {
  cogn: [
    { id: "c1", q: "衬板主要靠什么固定在筒体上？", options: ["衬板螺栓", "焊接死固", "磁吸贴合"], a: 0 },
    { id: "c2", q: "进入筒体前必须先完成？", options: ["直接观察磨损", "停电挂牌并验电", "先起吊旧衬板"], a: 1 }
  ],
  safe: [
    { id: "s1", q: "停电挂牌属于作业的什么条件？", options: ["可选项，视现场决定", "安全前置条件，不得跳过"], a: 1 }
  ]
};

const SOP = [
  { id: 1, title: "停电挂牌", pick: "lockout", tool: null, hint: "点选进线柜，完成隔离挂牌", checks: ["对象：进线隔离开关", "顺序：作业第一步", "工具：无"], risk: "未停电进入筒体，记为关键安全错误并强制停在本步。", highlight: "lockout" },
  { id: 2, title: "泄压确认", pick: "gauge", tool: null, hint: "点选压力表，确认归零", checks: ["对象：润滑与液压回路", "顺序：停电之后", "工具：无"], risk: "带压拆卸视为遗漏检查。", highlight: "gauge" },
  { id: 3, title: "拆衬板螺栓", pick: "bolt", tool: "wrench", hint: "先选力矩扳手，再点选衬板螺栓", checks: ["对象：筒体衬板螺栓", "顺序：停电、泄压之后", "工具：力矩扳手"], risk: "未确认停电时拆螺栓，强制回退。", highlight: "bolt" },
  { id: 4, title: "吊装衬板", pick: "liner", tool: "sling", hint: "先选吊带，再点选衬板", checks: ["对象：衬板吊点", "顺序：螺栓拆除之后", "工具：吊带"], risk: "吊装区有人停留时不得起吊。", highlight: "liner" },
  { id: 5, title: "检查更换", pick: "liner", tool: "bar", hint: "选撬棍，对照磨损面后确认就位", checks: ["对象：新衬板", "顺序：吊装就位之后", "工具：撬棍"], risk: "规格不符继续安装记为对象错误。", highlight: "liner" },
  { id: 6, title: "复位试车", pick: "guard", tool: "wrench", hint: "复位防护罩，具备送电条件", checks: ["对象：防护罩与挂牌", "顺序：更换完成之后", "工具：力矩扳手"], risk: "未复位防护不得模拟送电。", highlight: "guard" }
];

const TOOLS = [
  { id: "wrench", name: "力矩扳手" },
  { id: "bar", name: "撬棍" },
  { id: "sling", name: "吊带" }
];

const PEOPLE = [
  { name: "刚工", account: "gang", post: "机修", dept: "机电部", role: "学员", group: "2026 机修入岗班", enabled: "启用", learn: "3/3", exam: "待考", sop: "进行中", status: "待达标" },
  { name: "穆萨", account: "musa", post: "机修", dept: "机电部", role: "学员", group: "2026 机修入岗班", enabled: "启用", learn: "3/3", exam: "86", sop: "92", status: "已达标" },
  { name: "卡比拉", account: "kab", post: "电气", dept: "机电部", role: "学员", group: "电气专项组", enabled: "启用", learn: "2/3", exam: "—", sop: "未开始", status: "待达标" },
  { name: "阿明", account: "aming", post: "设备操作", dept: "选矿厂", role: "学员", group: "设备操作班", enabled: "启用", learn: "1/3", exam: "58", sop: "未开始", status: "待复训" },
  { name: "法蒂玛", account: "fatima", post: "安全", dept: "安环部", role: "学员", group: "", enabled: "启用", learn: "3/3", exam: "90", sop: "—", status: "已达标" },
  { name: "若泽", account: "jose", post: "仓储", dept: "仓储", role: "学员", group: "", enabled: "启用", learn: "2/3", exam: "待考", sop: "—", status: "逾期" }
];

const ORG_DEPTS = [
  { id: "dept-jd", name: "机电部", code: "JD", lead: "陈工", status: "启用" },
  { id: "dept-xk", name: "选矿厂", code: "XK", lead: "阿明", status: "启用" },
  { id: "dept-ah", name: "安环部", code: "AH", lead: "法蒂玛", status: "启用" },
  { id: "dept-cc", name: "仓储", code: "CC", lead: "若泽", status: "启用" }
];

const ORG_POSTS = [
  { id: "post-mx", name: "机修", dept: "机电部", status: "启用" },
  { id: "post-el", name: "电气", dept: "机电部", status: "启用" },
  { id: "post-op", name: "设备操作", dept: "选矿厂", status: "启用" },
  { id: "post-sf", name: "安全", dept: "安环部", status: "启用" },
  { id: "post-wh", name: "仓储", dept: "仓储", status: "启用" }
];

const ORG_GROUPS = [
  { id: "g-mx-on", name: "2026 机修入岗班", post: "机修", names: ["刚工", "穆萨"], status: "启用" },
  { id: "g-el", name: "电气专项组", post: "电气", names: ["卡比拉"], status: "启用" },
  { id: "g-op", name: "设备操作班", post: "设备操作", names: ["阿明"], status: "启用" }
];

const TEACH_COURSE_STATUSES = ["草稿", "已发布"];
const TEACH_COURSE_TYPES = ["设备认知", "三维实训", "理论"];
const TEACH_COURSE_CREATE_TYPES = ["设备认知", "三维实训"];

const TEACH_COURSES = [
  { id: "cogn", title: "半自磨机结构认知", type: "设备认知", ver: "v1.2", status: "已发布", posts: "机修 / 设备操作", hours: "1.5 h", chapters: ["工艺位置与物料走向", "筒体与衬板结构", "传动与润滑点", "检修与吊装区域"] },
  { id: "liner", title: "半自磨机衬板更换 SOP", type: "三维实训", ver: "v1.2", status: "已发布", posts: "机修", hours: "2.0 h", chapters: ["停电挂牌", "泄压确认", "拆衬板螺栓", "吊装衬板", "检查更换", "复位试车"] },
  { id: "safe", title: "机修岗位安全知识", type: "理论", ver: "v1.2", status: "已发布", posts: "机修", hours: "1.0 h", chapters: ["机械伤害", "电气隔离", "介质与粉尘", "高处与吊装"] },
  { id: "ball-cogn", title: "球磨机结构认知", type: "设备认知", ver: "v0.9", status: "草稿", posts: "机修", hours: "1.5 h", chapters: ["给矿与排矿", "筒体衬板", "传动润滑"] },
  { id: "ball-sop", title: "球磨机衬板更换 SOP", type: "三维实训", ver: "v0.3", status: "草稿", posts: "机修", hours: "2.0 h", chapters: ["隔离", "拆装", "试车"] },
  { id: "crush-cogn", title: "破碎机结构认知", type: "设备认知", ver: "v1.0", status: "已发布", posts: "机修 / 设备操作", hours: "1.5 h", chapters: ["颚板与动颚", "飞轮与防护", "给料口风险"] },
  { id: "pump-sop", title: "渣浆泵拆装 SOP", type: "三维实训", ver: "v1.1", status: "已发布", posts: "机修", hours: "1.5 h", chapters: ["停电关阀", "拆联轴器", "叶轮检查", "复位对中"] },
  { id: "leach-risk", title: "浸出槽作业风险认知", type: "设备认知", ver: "v1.0", status: "已发布", posts: "机修 / 安全", hours: "1.0 h", chapters: ["介质泄漏", "搅拌防护", "受限空间"] },
  { id: "extract-cogn", title: "萃取箱结构认知", type: "设备认知", ver: "v0.2", status: "草稿", posts: "设备操作", hours: "1.5 h", chapters: ["混合澄清", "界面控制", "有机相风险"] },
  { id: "ew-cogn", title: "电积槽设备认知", type: "设备认知", ver: "v0.8", status: "草稿", posts: "电气 / 设备操作", hours: "1.5 h", chapters: ["阴阳极", "短路风险", "绝缘检查"] },
  { id: "align-sop", title: "联轴器对中矫正 SOP", type: "三维实训", ver: "v1.0", status: "已发布", posts: "机修", hours: "1.5 h", chapters: ["找正准备", "百分表测量", "垫片调整"] },
  { id: "iso-elec", title: "电气隔离专项", type: "理论", ver: "v1.3", status: "已发布", posts: "电气", hours: "1.0 h", chapters: ["验电", "挂牌上锁", "恢复送电"] },
  { id: "store-safe", title: "仓储吊装安全", type: "理论", ver: "v1.0", status: "草稿", posts: "仓储", hours: "0.8 h", chapters: ["吊点确认", "禁区清场"] }
];

const POST_OPTS = ["机修", "电气", "设备操作", "安全", "仓储"];
const PLAN_KIND_OPTS = ["入职", "在岗", "转岗", "复训", "专项"];
const PLAN_FLAG_OPTS = PLAN_KIND_OPTS;
const TPL_STATUS_OPTS = ["草稿", "已发布", "停用"];
const INST_STATUS_OPTS = ["草稿", "待发布", "进行中", "已结束", "已归档"];
const JUDGE_OPTS = ["必达", "加权", "一票否决"];
const TASK_TYPE_OPTS = ["课程", "章节测试", "SOP实训", "理论考试", "综合考试"];

const COMPETENCY_MODELS = [
  { id: "cm-mx", post: "机修", ver: "v1.2", status: "已发布", validMonths: 12, updatedAt: "2026-11-01 10:00" },
  { id: "cm-el", post: "电气", ver: "v1.0", status: "已发布", validMonths: 12, updatedAt: "2026-10-20 09:00" },
  { id: "cm-op", post: "设备操作", ver: "v1.0", status: "已发布", validMonths: 12, updatedAt: "2026-10-18 09:00" },
  { id: "cm-sf", post: "安全", ver: "v1.0", status: "已发布", validMonths: 12, updatedAt: "2026-09-12 09:00" },
  { id: "cm-wh", post: "仓储", ver: "v0.8", status: "草稿", validMonths: 12, updatedAt: "2026-11-08 14:00" }
];

const COMPETENCY_ITEMS = [
  { id: "ci-mx-cogn", modelId: "cm-mx", kind: "课程", objectId: "cogn", name: "半自磨机结构认知", weight: 20, judge: "必达", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "cogn" }] },
  { id: "ci-mx-sop", modelId: "cm-mx", kind: "课程", objectId: "liner", name: "半自磨机衬板更换 SOP", weight: 35, judge: "必达", threshold: 80, validMonths: 12, links: [{ type: "SOP", id: "liner" }] },
  { id: "ci-mx-tool", modelId: "cm-mx", kind: "课程", objectId: "align-sop", name: "联轴器对中矫正 SOP", weight: 20, judge: "加权", threshold: 60, validMonths: 12, links: [{ type: "SOP", id: "align-sop" }] },
  { id: "ci-mx-safe", modelId: "cm-mx", kind: "课程", objectId: "safe", name: "机修岗位安全知识", weight: 25, judge: "一票否决", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "safe" }] },
  { id: "ci-mx-exam-liner", modelId: "cm-mx", kind: "考试", objectId: "paper-liner", name: "衬板 SOP 实操卷", weight: 35, judge: "必达", threshold: 80, validMonths: 12, links: [{ type: "考试", id: "paper-liner" }] },
  { id: "ci-mx-exam-mx", modelId: "cm-mx", kind: "考试", objectId: "paper-mx", name: "机修岗理论试卷", weight: 25, judge: "一票否决", threshold: 60, validMonths: 12, links: [{ type: "考试", id: "paper-mx" }] },
  { id: "ci-el-safe", modelId: "cm-el", kind: "课程", objectId: "iso-elec", name: "电气隔离专项", weight: 50, judge: "一票否决", threshold: 70, validMonths: 12, links: [{ type: "课程", id: "iso-elec" }] },
  { id: "ci-el-know", modelId: "cm-el", kind: "课程", objectId: "ew-cogn", name: "电积槽设备认知", weight: 20, judge: "加权", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "ew-cogn" }] },
  { id: "ci-el-exam", modelId: "cm-el", kind: "考试", objectId: "paper-elec", name: "电气隔离专项卷", weight: 30, judge: "一票否决", threshold: 70, validMonths: 12, links: [{ type: "考试", id: "paper-elec" }] },
  { id: "ci-op-start", modelId: "cm-op", kind: "课程", objectId: "cogn", name: "半自磨机结构认知", weight: 30, judge: "必达", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "cogn" }] },
  { id: "ci-op-check", modelId: "cm-op", kind: "课程", objectId: "crush-cogn", name: "破碎机结构认知", weight: 50, judge: "必达", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "crush-cogn" }] },
  { id: "ci-op-risk", modelId: "cm-op", kind: "课程", objectId: "leach-risk", name: "浸出槽作业风险认知", weight: 20, judge: "一票否决", threshold: 60, validMonths: 12, links: [{ type: "课程", id: "leach-risk" }] },
  { id: "ci-sf-id", modelId: "cm-sf", kind: "课程", objectId: "leach-risk", name: "浸出槽作业风险认知", weight: 50, judge: "必达", threshold: 70, validMonths: 12, links: [{ type: "课程", id: "leach-risk" }] },
  { id: "ci-sf-em", modelId: "cm-sf", kind: "课程", objectId: "safe", name: "机修岗位安全知识", weight: 50, judge: "一票否决", threshold: 70, validMonths: 12, links: [{ type: "课程", id: "safe" }] },
  { id: "ci-wh-sop", modelId: "cm-wh", kind: "课程", objectId: "store-safe", name: "仓储吊装安全", weight: 50, judge: "必达", threshold: 80, validMonths: 12, links: [{ type: "课程", id: "store-safe" }] },
  { id: "ci-wh-chem", modelId: "cm-wh", kind: "课程", objectId: "leach-risk", name: "浸出槽作业风险认知", weight: 50, judge: "一票否决", threshold: 70, validMonths: 12, links: [{ type: "课程", id: "leach-risk" }] }
];

const PLAN_TPLS = [
  { id: "ptpl-mx-onboard", title: "机修入职培训", post: "机修", kind: "入职", modelId: "cm-mx", modelVer: "v1.2", ver: "v1.0", status: "已发布", desc: "入岗 30 天完成岗位能力必达项。", dueMode: "days", dueDays: 30, remindDays: [7, 3, 1], overdueRemind: true, updatedAt: "2026-11-01 10:12" },
  { id: "ptpl-mx-year", title: "机修年度复训", post: "机修", kind: "复训", modelId: "cm-mx", modelVer: "v1.2", ver: "v1.0", status: "已发布", desc: "合格后 12 月复训，引用同一能力模型版本。", dueMode: "days", dueDays: 365, remindDays: [30, 7, 1], overdueRemind: true, updatedAt: "2026-10-20 09:00" },
  { id: "ptpl-elec", title: "电气隔离专项", post: "电气", kind: "专项", modelId: "cm-el", modelVer: "v1.0", ver: "v1.0", status: "已发布", desc: "专项隔离培训，任务不计入岗位能力评价。", dueMode: "days", dueDays: 60, remindDays: [7, 3, 1], overdueRemind: true, updatedAt: "2026-10-28 11:00" },
  { id: "ptpl-op", title: "设备操作入职培训", post: "设备操作", kind: "入职", modelId: "cm-op", modelVer: "v1.0", ver: "v1.0", status: "已发布", desc: "入岗 30 天。", dueMode: "days", dueDays: 30, remindDays: [7], overdueRemind: false, updatedAt: "2026-10-18 09:00" },
  { id: "ptpl-op-xfer", title: "设备操作转岗培训", post: "设备操作", kind: "转岗", modelId: "cm-op", modelVer: "v1.0", ver: "v1.0", status: "已发布", desc: "关闭原岗在途任务，有效期内已完成能力项可继承。", dueMode: "days", dueDays: 30, remindDays: [7, 3, 1], overdueRemind: true, updatedAt: "2026-11-12 08:00" }
];

const TPL_TASKS = [
  { id: "tt-mx-1", tplId: "ptpl-mx-onboard", type: "课程", objectId: "cogn", itemId: "ci-mx-cogn", countEval: true, locked: true, order: 1, preId: "" },
  { id: "tt-mx-2", tplId: "ptpl-mx-onboard", type: "章节测试", objectId: "cogn", itemId: "ci-mx-cogn", countEval: true, locked: true, order: 2, preId: "tt-mx-1" },
  { id: "tt-mx-3", tplId: "ptpl-mx-onboard", type: "SOP实训", objectId: "liner", itemId: "ci-mx-sop", countEval: true, locked: true, order: 3, preId: "tt-mx-2" },
  { id: "tt-mx-4", tplId: "ptpl-mx-onboard", type: "综合考试", objectId: "paper-liner", itemId: "ci-mx-exam-liner", countEval: true, locked: true, order: 4, preId: "tt-mx-3" },
  { id: "tt-mx-5", tplId: "ptpl-mx-onboard", type: "SOP实训", objectId: "align-sop", itemId: "ci-mx-tool", countEval: true, locked: false, order: 5, preId: "" },
  { id: "tt-mx-6", tplId: "ptpl-mx-onboard", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, locked: true, order: 6, preId: "" },
  { id: "tt-mx-7", tplId: "ptpl-mx-onboard", type: "理论考试", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, locked: true, order: 7, preId: "tt-mx-6" },
  { id: "tt-yr-1", tplId: "ptpl-mx-year", type: "SOP实训", objectId: "liner", itemId: "ci-mx-sop", countEval: true, locked: true, order: 1, preId: "" },
  { id: "tt-yr-2", tplId: "ptpl-mx-year", type: "综合考试", objectId: "paper-liner", itemId: "ci-mx-exam-liner", countEval: true, locked: true, order: 2, preId: "tt-yr-1" },
  { id: "tt-yr-3", tplId: "ptpl-mx-year", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, locked: true, order: 3, preId: "" },
  { id: "tt-yr-4", tplId: "ptpl-mx-year", type: "理论考试", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, locked: true, order: 4, preId: "tt-yr-3" },
  { id: "tt-el-1", tplId: "ptpl-elec", type: "课程", objectId: "iso-elec", itemId: "ci-el-safe", countEval: false, locked: false, order: 1, preId: "" },
  { id: "tt-el-2", tplId: "ptpl-elec", type: "理论考试", objectId: "paper-elec", itemId: "ci-el-exam", countEval: false, locked: false, order: 2, preId: "tt-el-1" },
  { id: "tt-op-1", tplId: "ptpl-op", type: "课程", objectId: "cogn", itemId: "ci-op-start", countEval: true, locked: true, order: 1, preId: "" },
  { id: "tt-op-2", tplId: "ptpl-op", type: "课程", objectId: "crush-cogn", itemId: "ci-op-check", countEval: true, locked: true, order: 2, preId: "tt-op-1" },
  { id: "tt-op-3", tplId: "ptpl-op", type: "课程", objectId: "leach-risk", itemId: "ci-op-risk", countEval: true, locked: true, order: 3, preId: "" },
  { id: "tt-xf-1", tplId: "ptpl-op-xfer", type: "课程", objectId: "cogn", itemId: "ci-op-start", countEval: true, locked: true, order: 1, preId: "" },
  { id: "tt-xf-2", tplId: "ptpl-op-xfer", type: "课程", objectId: "crush-cogn", itemId: "ci-op-check", countEval: true, locked: true, order: 2, preId: "tt-xf-1" },
  { id: "tt-xf-3", tplId: "ptpl-op-xfer", type: "课程", objectId: "leach-risk", itemId: "ci-op-risk", countEval: true, locked: true, order: 3, preId: "" }
];

const PLAN_INSTANCES = [
  { id: "tpl-mx-onboard", title: "2026 机修岗位能力培训", tplId: "ptpl-mx-onboard", batch: "2026-入职", post: "机修", peopleNames: ["刚工", "穆萨"], groups: ["g-mx-on"], start: "2026-10-20", end: "2026-11-20", owner: "刘管理员", status: "进行中", allowWaive: true, snapshot: { modelId: "cm-mx", modelVer: "v1.2", tplVer: "v1.0" } },
  { id: "tpl-mx-year", title: "2026 机修年度复训", tplId: "ptpl-mx-year", batch: "2026-复训", post: "机修", peopleNames: ["刚工", "穆萨"], groups: ["g-mx-on"], start: "2025-11-15", end: "2026-12-10", owner: "刘管理员", status: "进行中", allowWaive: false, snapshot: { modelId: "cm-mx", modelVer: "v1.2", tplVer: "v1.0" } },
  { id: "tpl-elec", title: "电气隔离专项", tplId: "ptpl-elec", batch: "2026-专项", post: "电气", peopleNames: ["卡比拉"], groups: ["g-el"], start: "2026-10-10", end: "2026-12-10", owner: "刘管理员", status: "进行中", snapshot: { modelId: "cm-el", modelVer: "v1.0", tplVer: "v1.0" } },
  { id: "tpl-op", title: "2026 设备操作岗位能力培训", tplId: "ptpl-op", batch: "2026-入职", post: "设备操作", peopleNames: ["阿明"], groups: ["g-op"], start: "2026-10-06", end: "2026-11-05", owner: "刘管理员", status: "已结束", snapshot: { modelId: "cm-op", modelVer: "v1.0", tplVer: "v1.0" }, closedReason: "转岗关闭原岗在途任务" },
  { id: "tpl-op-xfer", title: "阿明转岗设备操作", tplId: "ptpl-op-xfer", batch: "2026-转岗", post: "设备操作", peopleNames: ["阿明"], groups: ["g-op"], start: "2026-11-12", end: "2026-12-12", owner: "刘管理员", status: "进行中", allowWaive: true, snapshot: { modelId: "cm-op", modelVer: "v1.0", tplVer: "v1.0" } }
];

const PLAN_TEMPLATES = PLAN_INSTANCES;

const PLAN_TASKS = [
  { id: "tk-gang-1", tplId: "tpl-mx-onboard", name: "刚工", post: "机修", dept: "机电部", due: "2026-11-20", status: "进行中", period: 1, doneIds: ["safe", "cogn"] },
  { id: "tk-musa-1", tplId: "tpl-mx-onboard", name: "穆萨", post: "机修", dept: "机电部", due: "2026-10-28", status: "已完成", period: 1, doneIds: ["cogn", "liner", "safe"], completedAt: "2026-10-28" },
  { id: "tk-gang-2", tplId: "tpl-mx-year", name: "刚工", post: "机修", dept: "机电部", due: "2026-11-08", status: "逾期", period: 1, doneIds: ["liner"] },
  { id: "tk-musa-2", tplId: "tpl-mx-year", name: "穆萨", post: "机修", dept: "机电部", due: "2025-12-15", status: "已完成", period: 1, doneIds: ["cogn", "liner", "safe"], completedAt: "2025-11-10" },
  { id: "tk-musa-2b", tplId: "tpl-mx-year", name: "穆萨", post: "机修", dept: "机电部", due: "2026-12-10", status: "进行中", period: 2, doneIds: ["safe"], startedAt: "2026-11-10" },
  { id: "tk-kab-1", tplId: "tpl-elec", name: "卡比拉", post: "电气", dept: "机电部", due: "2026-12-10", status: "未开始", period: 1, doneIds: [] },
  { id: "tk-aming-1", tplId: "tpl-op", name: "阿明", post: "设备操作", dept: "选矿厂", due: "2026-11-05", status: "已完成", period: 1, doneIds: ["cogn"], completedAt: "2026-11-12", closedReason: "转岗关闭" },
  { id: "tk-aming-x", tplId: "tpl-op-xfer", name: "阿明", post: "设备操作", dept: "选矿厂", due: "2026-12-12", status: "进行中", period: 1, doneIds: ["cogn"] }
];

const PERSON_TASKS = [
  { id: "pt-g1", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-1", type: "课程", objectId: "cogn", itemId: "ci-mx-cogn", countEval: true, status: "已完成", progress: 100, due: "2026-11-20", doneAt: "2026-10-22", scoreRef: "", waiveReason: "" },
  { id: "pt-g2", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-2", type: "章节测试", objectId: "cogn", itemId: "ci-mx-cogn", countEval: true, status: "已完成", progress: 100, due: "2026-11-20", doneAt: "2026-10-22", scoreRef: "", waiveReason: "" },
  { id: "pt-g3", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-3", type: "SOP实训", objectId: "liner", itemId: "ci-mx-sop", countEval: true, status: "进行中", progress: 50, due: "2026-11-20", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-g4", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-4", type: "综合考试", objectId: "paper-liner", itemId: "ci-mx-exam-liner", countEval: true, status: "未开始", progress: 0, due: "2026-11-20", doneAt: "", scoreRef: "ex-liner-open", waiveReason: "" },
  { id: "pt-g5", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-5", type: "SOP实训", objectId: "align-sop", itemId: "ci-mx-tool", countEval: true, status: "未开始", progress: 0, due: "2026-11-20", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-g6", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-6", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, status: "已完成", progress: 100, due: "2026-11-20", doneAt: "2026-11-08", scoreRef: "", waiveReason: "" },
  { id: "pt-g7", person: "刚工", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-7", type: "理论考试", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "不及格", progress: 100, due: "2026-11-20", doneAt: "2026-11-10", scoreRef: "ex-safe-open", waiveReason: "" },
  { id: "pt-m1", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-1", type: "课程", objectId: "cogn", itemId: "ci-mx-cogn", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-10", scoreRef: "", waiveReason: "" },
  { id: "pt-m2", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-2", type: "章节测试", objectId: "cogn", itemId: "ci-mx-cogn", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-10", scoreRef: "", waiveReason: "" },
  { id: "pt-m3", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-3", type: "SOP实训", objectId: "liner", itemId: "ci-mx-sop", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-20", scoreRef: "", waiveReason: "" },
  { id: "pt-m4", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-4", type: "综合考试", objectId: "paper-liner", itemId: "ci-mx-exam-liner", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-26", scoreRef: "ex-liner-open", waiveReason: "" },
  { id: "pt-m5", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-5", type: "SOP实训", objectId: "align-sop", itemId: "ci-mx-tool", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-24", scoreRef: "", waiveReason: "" },
  { id: "pt-m6", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-6", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-12", scoreRef: "", waiveReason: "" },
  { id: "pt-m7", person: "穆萨", planId: "tpl-mx-onboard", tplTaskId: "tt-mx-7", type: "理论考试", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "已完成", progress: 100, due: "2026-10-28", doneAt: "2026-10-27", scoreRef: "ex-safe-open", waiveReason: "" },
  { id: "pt-gy1", person: "刚工", planId: "tpl-mx-year", tplTaskId: "tt-yr-1", type: "SOP实训", objectId: "liner", itemId: "ci-mx-sop", countEval: true, status: "已完成", progress: 100, due: "2026-11-08", doneAt: "2026-10-30", scoreRef: "", waiveReason: "" },
  { id: "pt-gy2", person: "刚工", planId: "tpl-mx-year", tplTaskId: "tt-yr-2", type: "综合考试", objectId: "paper-liner", itemId: "ci-mx-exam-liner", countEval: true, status: "逾期", progress: 0, due: "2026-11-08", doneAt: "", scoreRef: "ex-year-p1-liner", waiveReason: "" },
  { id: "pt-gy3", person: "刚工", planId: "tpl-mx-year", tplTaskId: "tt-yr-3", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, status: "未开始", progress: 0, due: "2026-11-08", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-gy4", person: "刚工", planId: "tpl-mx-year", tplTaskId: "tt-yr-4", type: "理论考试", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "不及格", progress: 100, due: "2026-11-08", doneAt: "2026-11-02", scoreRef: "ex-year-p1-mx", waiveReason: "" },
  { id: "pt-my1", person: "穆萨", planId: "tpl-mx-year", tplTaskId: "tt-yr-3", type: "课程", objectId: "safe", itemId: "ci-mx-safe", countEval: true, status: "进行中", progress: 40, due: "2026-12-10", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-my2", person: "穆萨", planId: "tpl-mx-year", tplTaskId: "tt-yr-4", type: "理论考试", objectId: "paper-mx", itemId: "ci-mx-exam-mx", countEval: true, status: "已完成", progress: 100, due: "2026-12-10", doneAt: "2026-11-12", scoreRef: "ex-year-p2-mx", waiveReason: "" },
  { id: "pt-k1", person: "卡比拉", planId: "tpl-elec", tplTaskId: "tt-el-1", type: "课程", objectId: "iso-elec", itemId: "ci-el-safe", countEval: false, status: "未开始", progress: 0, due: "2026-12-10", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-k2", person: "卡比拉", planId: "tpl-elec", tplTaskId: "tt-el-2", type: "理论考试", objectId: "paper-elec", itemId: "ci-el-exam", countEval: false, status: "未开始", progress: 0, due: "2026-12-10", doneAt: "", scoreRef: "ex-elec-open", waiveReason: "" },
  { id: "pt-a1", person: "阿明", planId: "tpl-op-xfer", tplTaskId: "tt-xf-1", type: "课程", objectId: "cogn", itemId: "ci-op-start", countEval: true, status: "免修", progress: 100, due: "2026-12-12", doneAt: "2026-10-20", scoreRef: "", waiveReason: "有效期内已完成，转岗继承" },
  { id: "pt-a2", person: "阿明", planId: "tpl-op-xfer", tplTaskId: "tt-xf-2", type: "课程", objectId: "crush-cogn", itemId: "ci-op-check", countEval: true, status: "未开始", progress: 0, due: "2026-12-12", doneAt: "", scoreRef: "", waiveReason: "" },
  { id: "pt-a3", person: "阿明", planId: "tpl-op-xfer", tplTaskId: "tt-xf-3", type: "课程", objectId: "leach-risk", itemId: "ci-op-risk", countEval: true, status: "未开始", progress: 0, due: "2026-12-12", doneAt: "", scoreRef: "", waiveReason: "" }
];

const COURSE_RETRAINS = [
  { id: "rt-am-cogn", name: "阿明", courseId: "cogn", itemId: "ci-op-start", examId: "", tplId: "tpl-op", kind: "补学", round: 1, reasons: ["不合格"], status: "复训完成", due: "2026-11-20", result: "转岗继承", history: [{ round: 1, reason: "不合格", at: "2026-11-05" }] },
  { id: "rt-jz-iso", name: "若泽", courseId: "iso-elec", itemId: "ci-el-safe", examId: "ex-elec-10", tplId: "tpl-elec", kind: "补考", round: 1, reasons: ["不合格"], status: "复训中", due: "2026-11-30", result: "", history: [{ round: 1, reason: "不合格", at: "2026-10-28" }] },
  { id: "rt-gang-safe", name: "刚工", courseId: "safe", itemId: "ci-mx-safe", examId: "ex-safe-open", tplId: "tpl-mx-onboard", kind: "补考", round: 1, reasons: ["不合格"], status: "复训完成", due: "2026-11-20", result: "待补考", history: [{ round: 1, reason: "不合格", at: "2026-11-10" }] },
  { id: "rt-musa-liner-p2", name: "穆萨", courseId: "liner", itemId: "ci-mx-sop", examId: "", tplId: "tpl-mx-year", kind: "复训", round: 1, reasons: ["周期"], status: "复训中", due: "2026-12-10", result: "", history: [{ round: 1, reason: "周期", at: "2026-11-10" }] }
];

const EVAL_RESULTS = [
  { person: "穆萨", post: "机修", modelId: "cm-mx", postStatus: "合格", okN: 6, allN: 6, gaps: [], at: "2026-10-28", review: "岗位合格，证据齐全。", reviewer: "刘管理员" },
  { person: "刚工", post: "机修", modelId: "cm-mx", postStatus: "复训中", okN: 2, allN: 6, gaps: ["半自磨机衬板更换 SOP", "联轴器对中矫正 SOP", "衬板 SOP 实操卷", "机修岗理论试卷"], at: "2026-11-16", review: "", reviewer: "" },
  { person: "卡比拉", post: "电气", modelId: "cm-el", postStatus: "未评价", okN: 0, allN: 3, gaps: ["电气隔离专项", "电积槽设备认知", "电气隔离专项卷"], at: "", review: "", reviewer: "" },
  { person: "阿明", post: "设备操作", modelId: "cm-op", postStatus: "复训中", okN: 1, allN: 3, gaps: ["破碎机结构认知", "浸出槽作业风险认知"], at: "2026-11-12", review: "转岗继承半自磨机结构认知。", reviewer: "刘管理员" },
  { person: "法蒂玛", post: "安全", modelId: "cm-sf", postStatus: "合格", okN: 2, allN: 2, gaps: [], at: "2026-10-02", review: "", reviewer: "刘管理员" },
  { person: "若泽", post: "仓储", modelId: "cm-wh", postStatus: "不合格", okN: 1, allN: 2, gaps: ["浸出槽作业风险认知"], at: "2026-10-28", review: "", reviewer: "" }
];

const STAT_ERRORS = [
  { item: "未停电进入筒体", kind: "SOP 安全", course: "半自磨机衬板更换 SOP", n: 18, post: "机修" },
  { item: "吊装区有人停留", kind: "SOP 风险", course: "半自磨机衬板更换 SOP", n: 12, post: "机修" },
  { item: "带压拆卸", kind: "理论错题", course: "机修岗位安全知识", n: 11, post: "机修" },
  { item: "验电顺序", kind: "理论错题", course: "电气隔离专项", n: 9, post: "电气" },
  { item: "给料口站人", kind: "SOP 风险", course: "破碎机结构认知", n: 7, post: "设备操作" },
  { item: "复位前送电", kind: "理论错题", course: "机修岗位安全知识", n: 6, post: "机修" }
];

const STAT_WEAK = [
  { point: "隔离挂牌", course: "机修岗位安全知识", miss: 42, post: "机修" },
  { point: "吊装指挥", course: "半自磨机衬板更换 SOP", miss: 31, post: "机修" },
  { point: "验电与上锁", course: "电气隔离专项", miss: 28, post: "电气" },
  { point: "飞轮防护", course: "破碎机结构认知", miss: 24, post: "设备操作" },
  { point: "受限空间", course: "浸出槽作业风险认知", miss: 19, post: "安全" }
];

const ROLE_PORTALS = ["学生端", "管理端"];
const ROLE_MENUS = {
  学生端: ["我的任务", "课程", "考试", "我的档案"],
  管理端: ["课程管理", "题库管理", "试卷管理", "考试计划", "培训计划", "岗位能力评价", "统计分析", "系统管理"]
};

const SYS_ROLES = [
  { id: "r-learner", name: "学员", desc: "学习、实训、考试、档案", portal: "学生端", menus: ROLE_MENUS["学生端"].slice(), status: "启用" },
  { id: "r-admin", name: "培训管理员", desc: "计划、课程、考试与系统", portal: "管理端", menus: ROLE_MENUS["管理端"].slice(), status: "启用" },
  { id: "r-reviewer", name: "课程审核人", desc: "SOP 与评分规则发布", portal: "管理端", menus: ["课程管理"], status: "启用" }
];

const SYS_AUDIT = [
  { id: "au-1", time: "2026-11-13 10:12", user: "刘管理员", role: "培训管理员", module: "培训计划", action: "发布计划", target: "2026 机修岗位能力培训", ip: "10.12.8.21" },
  { id: "au-2", time: "2026-11-13 09:40", user: "陈管理员", role: "培训管理员", module: "考试计划", action: "下发场次", target: "2026-11 机修岗理论考试", ip: "10.12.8.44" },
  { id: "au-3", time: "2026-11-12 16:18", user: "刘管理员", role: "培训管理员", module: "学员档案", action: "导出名单", target: "待复训 1 人", ip: "10.12.8.21" },
  { id: "au-4", time: "2026-11-12 14:02", user: "陈管理员", role: "培训管理员", module: "课程管理", action: "保存草稿", target: "球磨机结构认知 v0.9", ip: "10.12.8.44" },
  { id: "au-5", time: "2026-11-11 11:26", user: "刘管理员", role: "培训管理员", module: "系统管理", action: "调整角色", target: "课程审核人", ip: "10.12.8.21" },
  { id: "au-6", time: "2026-11-10 08:55", user: "刚工", role: "学员", module: "考试中心", action: "交卷", target: "2026-09 半自磨认知测验", ip: "10.12.9.18" }
];

const SYS_DICTS = [
  { id: "d-post", name: "岗位", items: ["机修", "电气", "设备操作", "安全", "仓储"] },
  { id: "d-plan-kind", name: "培训类型", items: ["入职", "在岗", "转岗", "复训", "专项"] },
  { id: "d-qtype", name: "题型", items: ["单选", "多选", "判断"] },
  { id: "d-plan-status", name: "安排状态", items: ["草稿", "待发布", "进行中", "已结束", "已归档"] },
  { id: "d-judge", name: "判定类型", items: ["必达", "加权", "一票否决"] }
];

const SYS_PARAMS = [
  { id: "p-theory", name: "理论默认及格", value: "60", unit: "分" },
  { id: "p-quiz", name: "随堂测及格线", value: "60", unit: "分" },
  { id: "p-sop", name: "实操默认及格", value: "80", unit: "分" },
  { id: "p-retrain", name: "默认复训周期", value: "12", unit: "月" },
  { id: "p-due", name: "入岗完成时限", value: "30", unit: "天" }
];

const QUESTION_BANKS = [
  {
    id: "bank-safe",
    title: "机修岗安全题库",
    course: "机修岗位安全知识",
    courseId: "safe",
    posts: "机修",
    kind: "理论",
    questions: EXAM.map((e, i) => ({
      id: "sq" + e.id,
      q: e.q,
      type: "单选",
      point: "作业安全",
      difficulty: i < 2 ? "易" : i > 3 ? "难" : "中",
      options: e.options.slice(),
      a: e.a
    })).concat([
      { id: "sq6", q: "进入筒体作业应按哪类作业管理？", type: "单选", point: "作业安全", difficulty: "中", options: ["常规巡检", "受限空间", "可单人完成"], a: 1 },
      { id: "sq7", q: "上锁挂牌可否多人共用一把锁？", type: "判断", point: "隔离", difficulty: "易", options: ["可以", "不可以"], a: 1 },
      { id: "sq8", q: "吊装禁区内是否允许停留观摩？", type: "判断", point: "吊装", difficulty: "易", options: ["允许", "不允许"], a: 1 },
      { id: "sq9", q: "验电应在什么时候进行？", type: "单选", point: "隔离", difficulty: "中", options: ["挂牌之后", "停电之后、挂牌之前", "送电之后"], a: 1 },
      { id: "sq10", q: "粉尘作业是否需要佩戴指定防护？", type: "判断", point: "介质", difficulty: "易", options: ["需要", "视情况"], a: 0 }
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
      { id: "eq1", q: "验电应在挂牌之前还是之后？", type: "单选", point: "隔离", difficulty: "中", options: ["挂牌之前", "挂牌之后", "无所谓"], a: 0 },
      { id: "eq2", q: "上锁挂牌可否多人共用一把锁？", type: "判断", point: "挂牌", difficulty: "易", options: ["可以", "不可以"], a: 1 },
      { id: "eq3", q: "恢复送电前必须确认人员已撤离？", type: "判断", point: "送电", difficulty: "易", options: ["必须", "可后补"], a: 0 },
      { id: "eq4", q: "谁负责保管自己的挂牌锁？", type: "单选", point: "挂牌", difficulty: "中", options: ["班长统一保管", "作业者本人", "任意同事"], a: 1 },
      { id: "eq5", q: "恢复送电前须确认哪些事项？", type: "多选", point: "送电", difficulty: "中", options: ["人员已撤离", "工器具已清点", "可先送电再清场", "锁具已解除"], a: [0, 1, 3] },
      { id: "eq6", q: "写出验电、挂牌、上锁的正确顺序。", type: "简答", point: "隔离", difficulty: "难", options: [], a: "", refAnswer: "先停电验电，确认无电后再挂牌上锁。", rubric: "顺序完整得满分；缺一步不得分。" }
    ]
  }
];

/** 实操评分点不入题库，由试卷 / SOP 实训脚本维护；组卷时按 id 解析 */
const SOP_SCORE_ITEMS = [
  { id: "lq1", q: "未停电进入筒体", type: "关键安全", point: "停电挂牌" },
  { id: "lq2", q: "未确认压力归零", type: "扣分", point: "泄压确认" },
  { id: "lq3", q: "工具错误", type: "扣分", point: "拆螺栓" },
  { id: "lq4", q: "吊装区有人停留", type: "关键安全", point: "吊装" },
  { id: "lq5", q: "规格不符继续安装", type: "扣分", point: "检查更换" },
  { id: "lq6", q: "未复位防护模拟送电", type: "关键安全", point: "复位试车" }
];

function cloneQuestion(q) {
  return {
    id: q.id,
    q: q.q,
    type: q.type,
    point: q.point,
    courseId: q.courseId || "",
    course: q.course || "",
    options: (q.options || []).slice(),
    a: Array.isArray(q.a) ? q.a.slice() : q.a,
    score: q.score,
    difficulty: q.difficulty || "中",
    refAnswer: q.refAnswer || "",
    rubric: q.rubric || "",
    allowAttach: !!q.allowAttach,
    stemHtml: q.stemHtml || ""
  };
}

function questionCourseTitle(q, bank) {
  if (q && q.course) return q.course;
  if (q && q.courseId) {
    const c = TEACH_COURSES.find((x) => x.id === q.courseId);
    if (c) return c.title;
  }
  return bank ? bank.course || "—" : "—";
}

function questionCourseFieldHtml(item, bank) {
  const cid = (item && item.courseId) || (bank && bank.courseId) || "";
  const opts = `<option value="">未指定</option>${TEACH_COURSES.map((c) =>
    `<option value="${esc(c.id)}"${cid === c.id ? " selected" : ""}>${esc(c.title)}</option>`
  ).join("")}`;
  return `<label class="field-lab">课程<select class="field" id="m-course">${opts}</select></label>`;
}

function theoryBanks() {
  return QUESTION_BANKS.filter((b) => b.kind === "理论");
}

function bankById(id) {
  return theoryBanks().find((b) => b.id === id);
}

function questionsByIds(bank, ids) {
  const map = {};
  (bank.questions || []).forEach((q) => { map[q.id] = q; });
  return ids.map((qid) => map[qid]).filter(Boolean).map(cloneQuestion);
}

function banksForPaperKind(kind) {
  return kind === "理论" ? theoryBanks() : [];
}

function sopScoreById(qid) {
  return SOP_SCORE_ITEMS.find((x) => x.id === qid);
}

function questionById(qid) {
  for (let i = 0; i < QUESTION_BANKS.length; i++) {
    const q = QUESTION_BANKS[i].questions.find((x) => x.id === qid);
    if (q) return q;
  }
  return sopScoreById(qid) || null;
}

function questionsForPaper(p) {
  return (p.qids || []).map(questionById).filter(Boolean).map(cloneQuestion);
}

const PAPERS = [
  {
    id: "paper-mx",
    title: "机修岗理论试卷",
    kind: "理论",
    course: "机修岗位安全知识",
    courseId: "safe",
    bankId: "bank-safe",
    posts: "机修",
    status: "已发布",
    pass: 60,
    minutes: 20,
    attempts: 1,
    shuffleQ: false,
    shuffleOpt: false,
    halfOnMiss: true,
    switchLimit: 2,
    publishStart: "2026-11-12T09:00",
    publishEnd: "2026-11-13T18:00",
    qids: ["sq1", "sq2", "sq3", "sq4", "sq5"],
    questions: null
  },
  {
    id: "paper-safe-b",
    title: "机修岗安全抽测卷",
    kind: "理论",
    course: "机修岗位安全知识",
    courseId: "safe",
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
    bankId: "bank-elec",
    posts: "电气",
    status: "草稿",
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
    title: "衬板 SOP 实操卷",
    kind: "实操",
    course: "半自磨机衬板更换 SOP",
    courseId: "liner",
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
  }
];

PAPERS.forEach((p) => {
  if (!p.questions && p.qids && p.qids.length) p.questions = questionsForPaper(p);
});

function paperById(id) {
  return PAPERS.find((p) => p.id === id);
}

function paperQuestionCount(p) {
  return (p.questions && p.questions.length) || (p.qids && p.qids.length) || 0;
}

function freezePaper(p) {
  ensurePaperEdit(p);
  p.status = "已发布";
}

let paperEditUi = { id: "", qid: "", bankOpen: true };

const EXAM_SESSIONS = [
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
    end: "2026-11-16 18:00",
    when: "2026-11-16 08:00",
    posts: "机修",
    tplId: "",
    n: 4,
    attempts: 1,
    windowMode: "window",
    makeup: false,
    makeupN: 0,
    retrain: false,
    ue: false,
    switchLimit: 3,
    shuffleQ: true,
    allowEarly: true,
    status: "考试中",
    pass: 60,
    minutes: 20,
    snapshot: null,
    rows: [
      { name: "刚工", post: "机修", score: null, status: "未考", inProgress: true, online: true, cheatSwitch: 5, durationMin: 14 },
      { name: "穆萨", post: "机修", score: 86, status: "已交卷", submittedAt: "2026-11-16 09:18", durationMin: 16, cheatSwitch: 1, reviewed: true },
      { name: "阿明", post: "设备操作", score: null, status: "未考", overtime: true },
      { name: "法蒂玛", post: "安全", score: 72, status: "已交卷", submittedAt: "2026-11-16 10:02", durationMin: 19, cheatSwitch: 0, reviewed: false }
    ]
  },
  {
    id: "ex-sop-11",
    title: "2026-11 衬板 SOP 实操考",
    kind: "实操",
    course: "半自磨机衬板更换 SOP",
    courseId: "liner",
    paperId: "paper-liner",
    paperTitle: "衬板 SOP 实操卷",
    assemble: "固定试卷",
    start: "2026-11-14 14:00",
    end: "2026-11-14 18:00",
    when: "2026-11-14 14:00",
    posts: "机修",
    tplId: "",
    n: 2,
    attempts: 1,
    makeup: false,
    makeupN: 0,
    windowMode: "window",
    retrain: false,
    period: 1,
    ue: true,
    ueCourseId: "liner",
    ueCourse: "半自磨机衬板更换 SOP",
    theoryWeight: 40,
    ueWeight: 60,
    passMode: "综合达标",
    theoryPass: 60,
    uePass: 80,
    status: "待开考",
    pass: 80,
    minutes: 40,
    snapshot: null,
    rows: [
      { name: "刚工", post: "机修", score: null, status: "未开考" },
      { name: "穆萨", post: "机修", score: 82, status: "已交卷" }
    ]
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
    tplId: "",
    n: 2,
    attempts: 1,
    windowMode: "window",
    makeup: false,
    makeupN: 0,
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
    tplId: "",
    n: 3,
    attempts: 1,
    windowMode: "window",
    makeup: false,
    makeupN: 0,
    retrain: false,
    ue: false,
    status: "已结束",
    pass: 60,
    minutes: 20,
    snapshot: { paperId: "", pass: 60, minutes: 20, questions: EXAM.map((e) => ({ id: "sq" + e.id, q: e.q, type: "单选", point: "结构", options: e.options.slice(), a: e.a })) },
    rows: [
      { name: "刚工", post: "机修", score: 80, status: "已交卷" },
      { name: "穆萨", post: "机修", score: 88, status: "已交卷" },
      { name: "法蒂玛", post: "安全", score: 90, status: "已交卷" }
    ]
  },
  {
    id: "ex-pump-08",
    title: "2026-08 渣浆泵 SOP 实操考",
    kind: "实操",
    course: "渣浆泵拆装 SOP",
    courseId: "liner",
    paperId: "paper-liner",
    paperTitle: "衬板 SOP 实操卷",
    assemble: "固定试卷",
    start: "2026-08-15 13:30",
    end: "2026-08-15 17:00",
    when: "2026-08-15 13:30",
    posts: "机修",
    tplId: "",
    n: 2,
    attempts: 1,
    windowMode: "window",
    makeup: false,
    makeupN: 0,
    retrain: false,
    ue: true,
    ueCourseId: "pump-sop",
    ueCourse: "渣浆泵拆装 SOP",
    theoryWeight: 40,
    ueWeight: 60,
    passMode: "分项均达标",
    theoryPass: 60,
    uePass: 80,
    status: "已结束",
    pass: 80,
    minutes: 40,
    snapshot: null,
    rows: [
      { name: "穆萨", post: "机修", theoryScore: 88, ueScore: 82, score: 84, status: "已交卷" },
      { name: "刚工", post: "机修", theoryScore: 70, ueScore: 76, score: 74, status: "已交卷" }
    ]
  },
  {
    id: "ex-liner-open",
    title: "衬板 SOP 达标考",
    kind: "实操",
    course: "半自磨机衬板更换 SOP",
    courseId: "liner",
    paperId: "paper-liner",
    paperTitle: "衬板 SOP 实操卷",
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
      { name: "穆萨", post: "机修", score: 92, status: "已交卷", attemptsUsed: 1, reviewed: true }
    ]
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
    minutes: 20,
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
    minutes: 20,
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
    minutes: 20,
    snapshot: null,
    rows: [
      { name: "刚工", post: "机修", score: 58, status: "已交卷", attemptsUsed: 1, reviewed: true },
      { name: "穆萨", post: "机修", score: 88, status: "已交卷", attemptsUsed: 1, reviewed: true }
    ]
  },
  {
    id: "ex-year-p1-liner",
    title: "衬板 SOP 达标考 · 一期",
    kind: "实操",
    course: "半自磨机衬板更换 SOP",
    courseId: "liner",
    paperId: "paper-liner",
    paperTitle: "衬板 SOP 实操卷",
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
    id: "ex-mx-next",
    title: "2026-11 机修岗理论统考",
    kind: "理论",
    course: "机修岗位安全知识",
    courseId: "safe",
    paperId: "paper-mx",
    paperTitle: "机修岗理论试卷",
    assemble: "固定试卷",
    start: "2026-11-20 09:00",
    end: "2026-11-20 12:00",
    when: "2026-11-20 09:00",
    posts: "机修",
    tplId: "",
    n: 2,
    attempts: 1,
    windowMode: "window",
    makeup: false,
    makeupN: 0,
    retrain: false,
    ue: false,
    switchLimit: 2,
    shuffleQ: false,
    allowEarly: true,
    status: "待开考",
    pass: 60,
    minutes: 20,
    snapshot: null,
    rows: [
      { name: "刚工", post: "机修", score: null, status: "未开考" },
      { name: "穆萨", post: "机修", score: null, status: "未开考" }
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
    tplId: "",
    n: 1,
    attempts: 1,
    windowMode: "window",
    makeup: false,
    makeupN: 0,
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

function demoTheoryAns(questions, score) {
  const ans = {};
  const n = (questions || []).length;
  if (!n) return ans;
  const okN = Math.max(0, Math.min(n, Math.round((score == null ? 0 : score) / 100 * n)));
  questions.forEach((q, i) => {
    const len = (q.options || []).length || 2;
    ans[q.id] = i < okN ? q.a : (q.a + 1) % len;
  });
  return ans;
}

function demoSopDeduct(score) {
  if (score == null) return [];
  if (score >= 90) return ["工具错误 −8"];
  if (score >= 80) return ["工具错误 −8", "对象错误 −6"];
  return ["工具错误 −8", "对象错误 −6", "吊装区有人停留"];
}

EXAM_SESSIONS.forEach((ex) => {
  const paper = paperById(ex.paperId);
  if (paper && !ex.paperTitle) ex.paperTitle = paper.title;
  if (paper && !ex.snapshot) {
    ex.snapshot = {
      paperId: paper.id,
      pass: ex.pass || paper.pass,
      minutes: ex.minutes || paper.minutes,
      questions: (paper.questions || []).map(cloneQuestion)
    };
  }
  const qs = (ex.snapshot && ex.snapshot.questions) || [];
  ex.rows.forEach((r) => {
    if (r.score == null) return;
    if (ex.kind === "理论" && !r.ans) r.ans = demoTheoryAns(qs, r.score);
    if (ex.kind === "实操" && !r.deduct) r.deduct = demoSopDeduct(r.score);
  });
  if (ex.windowMode !== "open") {
    ex.windowMode = "window";
    ex.makeup = false;
    ex.makeupN = 0;
  }
  delete ex.prereqIds;
  if (ex.retrain == null) ex.retrain = !!(ex.makeup && (ex.courseId || ex.ueCourseId));
  if (!ex.period) ex.period = 1;
  if (ex.switchLimit == null) ex.switchLimit = 0;
  if (ex.shuffleQ == null) ex.shuffleQ = false;
  if (ex.allowEarly == null) ex.allowEarly = true;
  ex.rows.forEach((r) => {
    if (!r.className) r.className = personClass(r.name);
    if (r.score != null && r.reviewed == null) r.reviewed = true;
    if (r.score != null && !r.submittedAt) r.submittedAt = (ex.start || ex.when || "").slice(0, 10) + " 10:00";
    if (r.score != null && r.durationMin == null) r.durationMin = ex.minutes ? Math.max(8, ex.minutes - 4) : 16;
    if (r.cheatSwitch == null) r.cheatSwitch = 0;
  });
  refreshSessionStatus(ex);
  ex.n = ex.rows.length;
});

function sessionById(id) {
  return EXAM_SESSIONS.find((x) => x.id === id);
}

function sessionHref(ex) {
  if (ex.kind === "实操") return `#/sim/${ex.courseId || "liner"}?mode=exam&sid=${encodeURIComponent(ex.id)}`;
  return `#/exam?sid=${encodeURIComponent(ex.id)}`;
}

function learnerSessions() {
  const u = user();
  if (!u) return [];
  return EXAM_SESSIONS.filter((ex) => ex.rows.some((r) => r.name === u.name));
}

function rosterForPosts(posts, n) {
  const list = PEOPLE.filter((p) => !posts || posts.indexOf(p.post) >= 0);
  const pool = list.length ? list : PEOPLE;
  const rows = [];
  const seen = {};
  pool.forEach((p) => {
    if (rows.length >= n || seen[p.name]) return;
    seen[p.name] = true;
    rows.push({ name: p.name, post: p.post, score: null, status: "未考" });
  });
  let i = 1;
  while (rows.length < n) {
    const name = "学员" + String(i).padStart(2, "0");
    i += 1;
    if (seen[name]) continue;
    seen[name] = true;
    rows.push({ name, post: posts || "机修", score: null, status: "未考" });
  }
  if (posts && posts.indexOf("机修") >= 0 && !rows.some((r) => r.name === "刚工")) {
    rows.unshift({ name: "刚工", post: "机修", score: null, status: "未考" });
  }
  return rows.slice(0, n);
}

function parsePlanTime(s) {
  if (!s) return NaN;
  return Date.parse(String(s).trim().replace(/-/g, "/"));
}

function examWindowOpen(ex) {
  return !!(ex && ex.windowMode === "open");
}

function examAllowsMakeup(ex) {
  return examWindowOpen(ex) && !!(ex && ex.makeup);
}

function examMakeupLabel(ex) {
  if (!examWindowOpen(ex)) return "不允许（指定时段）";
  if (!ex.makeup) return "不允许";
  return "允许 · " + (ex.makeupN || 1) + " 次";
}

function makeupBlockText(ex) {
  if (!examWindowOpen(ex)) return "指定时段不可补考。";
  if (!ex.makeup) return "本场不允许补考。";
  return "本场补考次数已用完。";
}

function examCourseId(ex) {
  return (ex && ex.courseId) || "";
}

function examRetrainOn(ex) {
  return !!(ex && ex.retrain && examCourseId(ex));
}

function examLinkedCourseLabel(ex) {
  const id = examCourseId(ex);
  return id ? teachCourseTitle(id) : "无";
}

function examRetrainLabel(ex) {
  return examRetrainOn(ex) ? "允许" : "不允许";
}

function examFailStartsRetrain(ex) {
  return examRetrainOn(ex);
}

function examRowCanMakeup(ex, row, score, passLine) {
  if (score == null || score >= passLine) return false;
  if (!makeupLeft(ex, row)) return false;
  if (examRetrainOn(ex)) return !!(row && row.retrainStatus === "复训完成");
  return true;
}

function examFailHint(ex) {
  const rt = examFailStartsRetrain(ex);
  const mk = examAllowsMakeup(ex);
  if (rt && mk) return "未及格，已生成关联课程复训，完成后可补考。";
  if (rt) return "未及格，已生成关联课程复训。";
  if (mk) return "未及格，可补考。";
  return "未及格，本场不允许补考。";
}

function examGateCourseId(ex) {
  if (!examWindowOpen(ex)) return "";
  return examCourseId(ex);
}

function examPrereqIds(ex) {
  const id = examGateCourseId(ex);
  return id ? [id] : [];
}

function examOpenKind(ex) {
  const open = examWindowOpen(ex);
  if (open && examCourseId(ex)) return "学完开放";
  if (open) return "随时考";
  return "统考";
}

function examWindowLabel(ex) {
  if (examWindowOpen(ex)) return "不限";
  const a = ex.start || ex.when || "";
  const b = ex.end || "";
  if (a && b) return a + " – " + b;
  return a || "—";
}

function examPrereqLabel(ex) {
  return examLinkedCourseLabel(ex);
}

function personCourseDone(name, courseId, tplId) {
  if (!courseId) return true;
  if (tplId) {
    const t = PLAN_TASKS.find((x) => x.tplId === tplId && x.name === name);
    if (t) return (t.doneIds || []).indexOf(courseId) >= 0;
  }
  return PLAN_TASKS.some((t) => t.name === name && (t.doneIds || []).indexOf(courseId) >= 0);
}

function examMissingPrereqs(ex, name, live) {
  return examPrereqIds(ex).filter((id) => {
    if (personCourseDone(name, id, ex.tplId)) return false;
    if (live) {
      const u = user();
      if (u && u.name === name && courseProgress(id) >= 100) return false;
    }
    return true;
  });
}

function examCourseHref(courseId) {
  const c = learnerCourse(courseId);
  if (c && c.type === "sop") return "#/sim/liner";
  if (c && c.type === "cogn") return "#/sim/cogn";
  return courseId ? "#/course/" + courseId : "#/learn";
}

function sessionStatus(ex) {
  if (ex && ex.cancelled) return "已取消";
  if (examWindowOpen(ex)) return "考试中";
  const start = parsePlanTime(ex.start || ex.when);
  const end = parsePlanTime(ex.end || ex.when);
  const now = Date.now();
  if (Number.isFinite(start) && now < start) return "待开考";
  if (Number.isFinite(end) && now > end) return "已结束";
  return "考试中";
}

function planPhase(ex) {
  const st = sessionStatus(ex);
  if (st === "已取消") return "已取消";
  if (st === "待开考") return "未开始";
  if (st === "考试中") return "进行中";
  if (st === "已结束") return "已结束";
  return st;
}

function personClass(name) {
  const p = PEOPLE.find((x) => x.name === name);
  return (p && (p.group || p.post)) || "—";
}

function refreshSessionStatus(ex) {
  ex.status = sessionStatus(ex);
  if (ex.cancelled) return ex;
  const st = ex.status;
  ex.rows.forEach((r) => {
    if (!r.className) r.className = personClass(r.name);
    if (st === "待开考") {
      if (r.score == null) r.status = "未开考";
      return;
    }
    if (st === "已结束") {
      r.status = r.score == null ? "缺考" : "已交卷";
      return;
    }
    if (r.score != null) r.status = "已交卷";
    else if (examMissingPrereqs(ex, r.name).length) r.status = "未开放";
    else r.status = "未考";
  });
  return ex;
}

function publishedPapers() {
  return PAPERS.filter((p) => p.status === "已发布");
}

function paperNameOf(ex) {
  if (ex.paperTitle) return ex.paperTitle;
  const p = paperById(ex.paperId);
  return p ? p.title : "—";
}

function ueCourses() {
  return TEACH_COURSES.filter((c) => c.type === "三维实训" && c.status === "已发布");
}

function ueCourseOptions(selected) {
  return ueCourses().map((c) => `<option value="${esc(c.id)}"${c.id === selected ? " selected" : ""}>${esc(c.title)}</option>`).join("");
}

function defaultUeCourseId(paper) {
  const list = ueCourses();
  if (paper && list.some((c) => c.id === paper.courseId)) return paper.courseId;
  return list[0] ? list[0].id : "";
}

function clampPct(n, fallback) {
  const v = Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.max(0, Math.min(100, Math.round(v)));
}

function rowPartScores(ex, r) {
  if (!ex.ue) return { total: r.score, theory: null, ue: null };
  const tw = clampPct(ex.theoryWeight, 60);
  const uw = clampPct(ex.ueWeight, 100 - tw);
  let theory = r.theoryScore;
  let ueScore = r.ueScore;
  if (theory == null && uw === 0) theory = r.score;
  if (ueScore == null && tw === 0) ueScore = r.score;
  let total = r.score;
  if (theory != null && ueScore != null) total = Math.round(theory * tw / 100 + ueScore * uw / 100);
  else if (theory != null && uw === 0) total = theory;
  else if (ueScore != null && tw === 0) total = ueScore;
  return { total, theory, ue: ueScore };
}

function rowPassed(ex, r) {
  const s = rowPartScores(ex, r);
  if (s.total == null) return null;
  if (!ex.ue || ex.passMode !== "分项均达标") return s.total >= ex.pass;
  const tp = ex.theoryPass == null ? ex.pass : ex.theoryPass;
  const up = ex.uePass == null ? 80 : ex.uePass;
  if (s.theory == null || s.ue == null) return false;
  return s.theory >= tp && s.ue >= up;
}

function peopleCheckHtml(checkedNames, pool, locked) {
  const set = {};
  (checkedNames || []).forEach((n) => { set[n] = true; });
  return (pool || PEOPLE).map((p) => {
    const on = !!set[p.name];
    const dis = locked ? " disabled" : "";
    return `<label><input type="checkbox" data-name="${esc(p.name)}" data-post="${esc(p.post)}"${on ? " checked" : ""}${dis}> ${esc(p.name)} · ${esc(p.post)}</label>`;
  }).join("");
}

function defaultPeopleForPaper(p) {
  if (!p || !p.posts) return PEOPLE.map((x) => x.name);
  const hit = PEOPLE.filter((x) => String(p.posts).indexOf(x.post) >= 0);
  return (hit.length ? hit : PEOPLE).map((x) => x.name);
}

function defaultState() {
  return {
    userId: null,
    courseDone: {},
    quiz: {},
    quizById: {},
    sim: { step: 1, tool: "wrench", score: 100, done: {}, deduct: [], slim: false, log: [] },
    sopExam: { step: 1, tool: "wrench", score: 100, done: {}, deduct: [], slim: true, log: [] },
    examAns: {},
    examScore: null,
    examBySession: {},
    archive: [],
    retrain: [],
    railFold: false
  };
}

let state = loadState();
let examTick = null;
let sopTick = null;
let activeSimExam = false;

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = Object.assign(defaultState(), JSON.parse(raw));
      if (parsed.userId === "lecturer" || parsed.userId === "chen") parsed.userId = "admin";
      return parsed;
    }
  } catch (e) { /* ignore */ }
  return defaultState();
}

function save() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

function user() {
  return USERS[state.userId] || null;
}

function isStaffRole(role) {
  return role === "admin";
}

function parseHash() {
  const raw = (location.hash || "#/login").slice(1);
  const [pathPart, query] = raw.split("?");
  const parts = pathPart.split("/").filter(Boolean);
  const q = {};
  if (query) {
    query.split("&").forEach((p) => {
      const [k, v] = p.split("=");
      q[decodeURIComponent(k)] = decodeURIComponent(v || "");
    });
  }
  return { parts, q };
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function logoSvg() {
  return `<span class="logo-mark" aria-hidden="true">
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <defs>
        <linearGradient id="mineral-logo" x1="0" y1="0" x2="26" y2="26">
          <stop stop-color="oklch(0.5 0.14 256)" />
          <stop offset="1" stop-color="oklch(0.82 0.125 205)" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="24" height="24" rx="7" fill="url(#mineral-logo)" />
      <path d="M7 17.5 13 6l6 11.5" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M9.6 14h6.8" stroke="white" stroke-width="1.4" stroke-linecap="round" opacity=".7" />
    </svg>
  </span>`;
}

function statusTag(label) {
  const map = { 已达标: "ok", 待达标: "info", 待复训: "warn", 逾期: "danger", 进行中: "info", 未开始: "mute", 已完成: "ok", 待考: "warn", 已发布: "ok", 审核中: "warn", 草稿: "mute", 停用: "danger", 待发布: "warn", 未开考: "mute", 待开考: "mute", 考试中: "info", 已结束: "ok", 已交卷: "ok", 缺考: "warn", 及格: "ok", 不及格: "danger", 启用: "ok", 禁用: "mute", 未生成: "mute", 未下发: "mute", 未开放: "warn", 统考: "info", 学完开放: "ok", 随时考: "mute", 复训中: "warn", 复训完成: "ok", 可补考: "info", 岗位能力评价: "info", 周期复训: "warn", 未考: "mute", 未安排: "mute", 已锁定: "warn", 已取消: "danger", 已提交: "warn", 已批阅: "ok", 切屏: "warn", 超时: "danger", 实时: "info", 入职: "info", 在岗: "mute", 转岗: "warn", 复训: "warn", 专项: "mute", 必达: "info", 加权: "mute", 一票否决: "danger", 必修: "info", 选修: "mute", 免修: "ok", 已归档: "mute", 合格: "ok", 不合格: "danger", 未评价: "mute", 已过期: "warn", 学习中: "info", 待考核: "warn", 补学: "warn", 补考: "info", 计入评价: "info", 不计入: "mute" };
  const t = map[label] || "mute";
  return `<span class="tag tag-${t}">${esc(label)}</span>`;
}

function courseProgress(id) {
  if (id === "safe") return state.quiz.safe ? 100 : (state.courseDone.safe ? 60 : 0);
  if (id === "cogn") return state.sim.done.cogn ? 100 : (state.courseDone.cogn ? 40 : 0);
  if (id === "liner") return state.sim.done.liner ? 100 : (state.sim.step > 1 ? Math.round((state.sim.step - 1) / 6 * 100) : (state.courseDone.liner ? 20 : 0));
  return 0;
}

function pushArchive(text) {
  const now = new Date();
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  state.archive.unshift({ stamp, text });
  save();
}

function renderLogin() {
  document.getElementById("root").innerHTML = `
    <div class="login-page">
      <section class="login-visual canvas-bg">
        <h1>孪生三维仿真培训</h1>
        <p>迪兹瓦铜钴矿 · 岗位课程、SOP 实训、理论与实操考核、复训闭环。三维高交互在培训机房完成。</p>
      </section>
      <section class="login-panel">
        <h2>登录</h2>
        <p class="hint">统一门户账号（演示）。改完界面直接进入，无成功提示。</p>
        <p class="login-err" id="login-err"></p>
        <label>账号
          <input class="field" id="login-id" value="gang" autocomplete="username">
        </label>
        <label>密码
          <input class="field" id="login-pw" type="password" value="1234" autocomplete="current-password">
        </label>
        <button type="button" class="btn btn-primary" id="login-go" style="width:100%;margin-top:4px">进入平台</button>
        <ul class="login-accounts">
          <li>gang / 1234 · 机修学员刚工</li>
          <li>admin / 1234 · 培训管理员刘管理员</li>
        </ul>
      </section>
    </div>`;
  document.getElementById("login-go").onclick = () => {
    const id = document.getElementById("login-id").value.trim();
    const pw = document.getElementById("login-pw").value;
    if (!USERS[id] || pw !== "1234") {
      document.getElementById("login-err").textContent = "账号或密码不正确，请使用演示账号。";
      return;
    }
    state.userId = id;
    save();
    const home = isStaffRole(USERS[id].role) ? "#/admin" : "#/learn";
    go(home);
  };
}

function bindChrome() {
  document.getElementById("reset-demo").onclick = () => {
    const uid = state.userId;
    const fold = state.railFold;
    state = defaultState();
    state.userId = uid;
    state.railFold = fold;
    save();
    render();
  };
  document.getElementById("logout").onclick = () => {
    state.userId = null;
    save();
    go("#/login");
  };
  const foldBtn = document.getElementById("fold-rail");
  if (foldBtn) {
    foldBtn.onclick = () => {
      state.railFold = !state.railFold;
      save();
      const body = document.querySelector(".app.is-learner .body");
      if (body) body.classList.toggle("is-rail-fold", state.railFold);
      foldBtn.setAttribute("aria-label", state.railFold ? "展开导航" : "收起导航");
    };
  }
}

function learnerRailTab() {
  const h = parseHash();
  const a = h.parts[0] || "";
  if (a === "exam" || (a === "learn" && h.q.tab === "exam") || (a === "sim" && h.q.mode === "exam")) return "exam";
  if (a === "learn" || a === "course" || a === "sim") return "course";
  return "";
}

function railIcon(name) {
  if (name === "course") {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3.75h11.25A2.25 2.25 0 0 1 19.5 6v14.25H7.5A1.5 1.5 0 0 0 6 21.75V5.25A1.5 1.5 0 0 1 7.5 3.75H6zm0 18h12.75V21H7.5a.75.75 0 0 1 0-1.5H18.75v-1.5H7.5A2.25 2.25 0 0 0 6 20.25z"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.5 16.7 15.2 6l2.8 2.8L7.3 19.5H4.5v-2.8zm13.4-9.2 1.4-1.4c.4-.4.4-1 0-1.4L17.3 3.3c-.4-.4-1-.4-1.4 0l-1.4 1.4 2.8 2.8z"/></svg>`;
}

function learnerRail(u) {
  const tab = learnerRailTab();
  const items = [
    { id: "course", name: "课程", href: "#/learn" },
    { id: "exam", name: "考试", href: "#/learn?tab=exam" }
  ];
  const links = items.map((t) => `<a class="rail-link${tab === t.id ? " is-active" : ""}" href="${t.href}">
      ${railIcon(t.id)}<span>${esc(t.name)}</span>
    </a>`).join("");
  return `
    <a class="rail-user" href="#/archive">
      <span class="rail-avatar">${esc(u.name.slice(0, 1))}</span>
      <strong>${esc(u.name)}</strong>
    </a>
    <nav class="rail-nav" aria-label="学员功能">${links}</nav>
    <button type="button" class="rail-fold" id="fold-rail" aria-label="${state.railFold ? "展开导航" : "收起导航"}">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M10 3.5 5.5 8 10 12.5"/></svg>
    </button>`;
}

function coverArt(id) {
  if (id === "liner") {
    return `<svg viewBox="0 0 320 200" aria-hidden="true"><rect width="320" height="200" fill="oklch(0.26 0.05 250)"/><rect x="36" y="48" width="70" height="90" rx="6" fill="oklch(0.48 0.13 256)"/><circle cx="200" cy="108" r="52" fill="oklch(0.42 0.06 250)" stroke="oklch(0.82 0.12 205)" stroke-width="3"/><circle cx="200" cy="108" r="28" fill="oklch(0.22 0.04 256)"/></svg>`;
  }
  if (id === "safe") {
    return `<svg viewBox="0 0 320 200" aria-hidden="true"><rect width="320" height="200" fill="oklch(0.24 0.04 72)"/><polygon points="160,36 268,168 52,168" fill="oklch(0.64 0.14 72)"/><rect x="148" y="88" width="24" height="48" rx="3" fill="oklch(0.2 0.03 72)"/><circle cx="160" cy="152" r="8" fill="oklch(0.2 0.03 72)"/></svg>`;
  }
  return `<svg viewBox="0 0 320 200" aria-hidden="true"><rect width="320" height="200" fill="oklch(0.28 0.05 250)"/><ellipse cx="160" cy="108" rx="78" ry="50" fill="oklch(0.5 0.1 250)" stroke="oklch(0.82 0.12 205)" stroke-width="3"/><rect x="40" y="88" width="28" height="40" rx="4" fill="oklch(0.42 0.08 256)"/></svg>`;
}

function learnerFocusHead(opts) {
  if (!opts || !opts.back) return "";
  const title = opts.title ? `<strong class="focus-title">${esc(opts.title)}</strong>` : "";
  return `<div class="focus-head">
    <a class="btn-back" href="${opts.back}" aria-label="返回">返回</a>${title}
  </div>`;
}

function shell(activeTab, crumbHtml, inner, opts) {
  const u = user();
  if (u.role === "learner") {
    const noSide = opts && opts.noSide;
    const hideHead = opts && opts.hideHead;
    const focusHead = learnerFocusHead(opts);
    document.getElementById("root").innerHTML = `
      <div class="app is-learner">
        <header class="topbar dark-nav">
          <div class="brand">${logoSvg()}<strong>孪生三维仿真培训（学员）</strong></div>
          <div class="top-meta">
            <button type="button" class="pad-link" id="reset-demo">重置演示</button>
            <span class="user-chip"><span class="user-avatar">${esc(u.name.slice(0, 1))}</span>${esc(u.name)}</span>
            <button type="button" class="pad-link" id="logout">登出</button>
          </div>
        </header>
        <div class="body${noSide ? " no-side" : ""}${!noSide && state.railFold ? " is-rail-fold" : ""}">
          <aside class="sidenav learner-rail" aria-label="学员导航">
            ${learnerRail(u)}
          </aside>
          <div class="workspace">
            ${focusHead}
            ${hideHead || focusHead ? "" : `<div class="main-head">${crumbHtml}</div>`}
            <main class="main" id="main">${inner}</main>
          </div>
        </div>
      </div>`;
    bindChrome();
    return;
  }

  const hideHead = opts && opts.hideHead;
  const focusHead = learnerFocusHead(opts);
  const tabs = NAV[u.role];
  const tab = tabs.find((t) => t.id === activeTab) || tabs[0];
  const noSide = (opts && opts.noSide) || tab.pages.length < 2;
  const tabHtml = tabs.map((t) => {
    const on = t.id === tab.id;
    return `<a class="tab dark-nav-item${on ? " is-active" : ""}" href="${t.land || t.pages[0].hash}">${esc(t.name)}</a>`;
  }).join("");
  const path = location.hash.replace(/\?.*$/, "");
  let activeHash = "";
  tab.pages.forEach((p) => {
    const base = p.hash.replace(/\?.*$/, "");
    if (path === base || path.indexOf(base + "/") === 0) {
      if (base.length > activeHash.length) activeHash = base;
    }
  });
  const sideLink = (p) => {
    const base = p.hash.replace(/\?.*$/, "");
    return `<a href="${p.hash}" class="${base === activeHash ? "is-active" : ""}">${esc(p.name)}</a>`;
  };
  const grouped = [];
  tab.pages.forEach((p) => {
    const label = p.group || "";
    const last = grouped[grouped.length - 1];
    if (!last || last.label !== label) grouped.push({ label, pages: [p] });
    else last.pages.push(p);
  });
  const hasGroup = tab.pages.some((p) => p.group);
  const side = hasGroup
    ? grouped.map((g) => `<div class="sidenav-section">${g.label ? `<h3 class="sidenav-group">${esc(g.label)}</h3>` : ""}<div class="sidenav-links">${g.pages.map(sideLink).join("")}</div></div>`).join("")
    : `<div class="sidenav-group">${esc(u.roleName)}</div><div class="sidenav-links">${tab.pages.map(sideLink).join("")}</div>`;

  document.getElementById("root").innerHTML = `
    <div class="app">
      <header class="topbar dark-nav">
        <div class="brand">${logoSvg()}<strong>孪生三维仿真培训</strong></div>
        <nav class="tabs" aria-label="一级功能">${tabHtml}</nav>
        <div class="top-meta">
          <button type="button" class="pad-link" id="reset-demo">重置演示</button>
          <span class="lang"><b>中文</b> EN</span>
          <span class="user-chip"><span class="user-avatar">${esc(u.name.slice(0, 1))}</span>${esc(u.name)}</span>
          <button type="button" class="pad-link" id="logout">登出</button>
        </div>
      </header>
      <div class="body${noSide ? " no-side" : ""}">
        <nav class="sidenav" aria-label="当前功能下的页面">${side}</nav>
        <div class="workspace">
          ${focusHead}
          ${hideHead || focusHead ? "" : `<div class="main-head">${crumbHtml}</div>`}
          <main class="main" id="main">${inner}</main>
        </div>
      </div>
    </div>`;
  bindChrome();
}

function crumb(items) {
  return items.map((c, i) => i === items.length - 1
    ? `<span class="crumb-current">${esc(c)}</span>`
    : `<span>${esc(c)}</span><span class="crumb-sep">/</span>`).join("");
}

function learnerCourse(id) {
  const hit = COURSES.find((c) => c.id === id);
  if (hit) return hit;
  const t = TEACH_COURSES.find((c) => c.id === id);
  if (!t) return null;
  return {
    id: t.id,
    type: t.type === "三维实训" ? "sop" : t.type === "设备认知" ? "cogn" : "web",
    title: t.title,
    kind: t.type,
    hours: t.hours,
    org: t.posts,
    points: (t.chapters || []).length || 4,
    desc: ""
  };
}

function coursePackOf(id) {
  if (COURSE_PACKS[id]) return COURSE_PACKS[id];
  const t = TEACH_COURSES.find((c) => c.id === id);
  if (!t) return null;
  return {
    code: String(id).toUpperCase(),
    sections: [{
      title: "章节",
      lessons: (t.chapters || []).map((ch, i) => ({
        no: "1." + (i + 1),
        title: ch,
        href: t.type === "三维实训" ? "#/sim/liner" : `#/course/${id}`
      }))
    }],
    files: []
  };
}

function learnerCourses() {
  const u = user();
  if (!u) return [];
  const ids = [];
  PLAN_TASKS.forEach((t) => {
    if (t.name !== u.name) return;
    tplCourseIds(planTplById(t.tplId)).forEach((id) => {
      if (ids.indexOf(id) < 0) ids.push(id);
    });
  });
  return ids.map(learnerCourse).filter(Boolean);
}

function courseCard(c) {
  const pct = courseProgress(c.id);
  const done = Math.round((pct / 100) * c.points);
  const u = user();
  const rt = u ? openRetrain(u.name, c.id) : null;
  return `<a class="course-card" href="#/course/${c.id}">
    <div class="course-cover">
      ${coverArt(c.id)}
      ${rt ? `<span class="cover-badge">${esc(retrainLabel(rt))}</span>` : ""}
      <div class="cover-meter">
        <div class="row"><span>学习进度 ${done}/${c.points}</span><span class="num">${pct}%</span></div>
        <div class="progress" aria-hidden="true"><i style="width:${pct}%"></i></div>
      </div>
    </div>
    <h3>${esc(c.title)}</h3>
    <p>${esc(c.kind)}</p>
  </a>`;
}

function boardTabs(active) {
  const tabs = [
    { id: "course", name: "我的课程", href: "#/learn" },
    { id: "exam", name: "考试中心", href: "#/learn?tab=exam" }
  ];
  return `<nav class="board-tabs" aria-label="学习中心">
    ${tabs.map((t) => `<a class="board-tab${t.id === active ? " is-active" : ""}" href="${t.href}">${esc(t.name)}</a>`).join("")}
  </nav>`;
}

function examCenterRows() {
  const u = user();
  return learnerSessions().map((t) => {
    const st = sessionStatus(t);
    const score = examTaskScore(t.id);
    const done = examTaskDone(t.id);
    const passLine = examPassLine(t);
    const pass = score != null && score >= passLine;
    const n = t.snapshot && t.snapshot.questions ? t.snapshot.questions.length : 0;
    const block = u ? examEnterBlock(t, u.name) : null;
    let sub = n
      ? `${n} 题 · 及格 ${passLine} · ${t.minutes || 20} 分钟`
      : `及格 ${passLine} · ${t.kind === "实操" ? "培训机房" : (t.minutes || 20) + " 分钟"}`;
    if (block && block.type === "retrain") sub = block.text;
    else if (block && block.type === "prereq") sub = block.text;
    else if (block && block.type === "nomakeup") sub = block.text;
    const row = u && (t.rows || []).find((r) => r.name === u.name);
    const canMakeup = !block && examRowCanMakeup(t, row, score, passLine);
    if (canMakeup) sub = examRetrainOn(t) ? "整课复训已完成，可补考。" : "可补考。";
    let tag = statusTag(st);
    if (block && block.type === "retrain") tag = statusTag("复训中");
    else if (block && block.type === "prereq") tag = statusTag("未开放");
    else if (block && block.type === "nomakeup") tag = statusTag("不及格");
    else if (canMakeup) tag = statusTag("可补考");
    else if (st === "已结束") {
      tag = done
        ? `<span class="tag tag-${pass ? "ok" : "warn"} num">${score} 分</span>`
        : statusTag("缺考");
    } else if (st === "考试中") {
      tag = done
        ? `<span class="tag tag-${pass ? "ok" : "warn"} num">${score} 分</span>`
        : statusTag("待考");
    }
    const canEnter = st !== "待开考" && (!block || block.type === "nomakeup");
    const href = canEnter
      ? sessionHref(t)
      : (block && block.type === "retrain"
        ? examCourseHref(examCourseId(t))
        : (block && block.type === "prereq" ? examCourseHref(block.courseId) : ""));
    const tagName = href ? "a" : "div";
    const hrefAttr = href ? ` href="${href}"` : "";
    const finished = (done && !block) || (st === "已结束" && !block);
    return `<${tagName} class="exam-row"${hrefAttr} data-done="${finished ? "1" : "0"}">
      <span class="tag tag-info">${esc(t.kind)}</span>
      <span class="exam-row-copy"><strong>${esc(t.title)}</strong><em>${esc(sub)}</em></span>
      ${tag}
    </${tagName}>`;
  }).join("");
}

function pageLearn(tab) {
  const u = user();
  if (u) learnerCourses().forEach((c) => maybeFinishRetrain(u.name, c.id));
  const isExam = tab === "exam";
  const inner = isExam ? `
    <div class="course-board">
      <div class="course-board-head">
        <h2>考试</h2>
        <div class="course-pane-head exam-filter" style="padding:0;margin:0;border:0">
          <label class="filter-opt"><input type="radio" name="exf" value="all" checked> 全部</label>
          <label class="filter-opt"><input type="radio" name="exf" value="1"> 已完成</label>
          <label class="filter-opt"><input type="radio" name="exf" value="0"> 未完成</label>
        </div>
      </div>
      <div class="exam-rows" id="exam-rows">${examCenterRows()}</div>
    </div>
  ` : `
    <div class="course-board">
      <div class="course-board-head">
        <h2>课程</h2>
        <input class="field search" id="course-q" placeholder="搜索" aria-label="搜索课程">
      </div>
      <div class="course-grid" id="course-grid">${learnerCourses().map(courseCard).join("")}</div>
    </div>
  `;
  shell("learn", "", inner, { hideHead: true });
  const q = document.getElementById("course-q");
  if (q) {
    q.oninput = () => {
      const kw = q.value.trim();
      const list = learnerCourses().filter((c) => !kw || c.title.indexOf(kw) >= 0);
      document.getElementById("course-grid").innerHTML = list.map(courseCard).join("");
    };
  }
  bindExamFilter();
}

function bindExamFilter() {
  document.querySelectorAll("input[name=exf]").forEach((inp) => {
    inp.onchange = () => {
      const v = inp.value;
      document.querySelectorAll(".exam-row").forEach((row) => {
        const d = row.getAttribute("data-done");
        row.style.display = v === "all" || v === d ? "" : "none";
      });
    };
  });
}

function pageCourses() {
  go("#/learn");
}

function courseLessonDone(courseId, globalIndex) {
  if (courseId === "liner") return globalIndex < Math.max(0, state.sim.step - 1) || !!state.sim.done.liner;
  if (courseId === "cogn") return !!state.sim.done.cogn;
  if (courseId === "safe") return !!state.quiz.safe;
  return false;
}

function courseQuizDone(courseId) {
  if (courseId === "safe") return !!state.quiz.safe;
  if (courseId === "cogn") return !!state.quiz.cogn;
  if (courseId === "liner") return !!state.sim.done.liner;
  return false;
}

function examRec(sid) {
  if (!state.examBySession) state.examBySession = {};
  if (!state.examBySession[sid]) state.examBySession[sid] = { ans: {}, score: null };
  return state.examBySession[sid];
}

function examTaskDone(id) {
  const ex = sessionById(id);
  if (!ex) return false;
  const u = user();
  const row = u && ex.rows.find((r) => r.name === u.name);
  if (row && row.status !== "未考" && row.score != null) return true;
  if (ex.kind === "实操" && ex.paperId === "paper-liner") return !!(state.sopExam && state.sopExam.done.liner);
  const rec = state.examBySession && state.examBySession[id];
  if (rec && rec.score != null) return true;
  if (id === "ex-theory-11" && state.examScore != null) return true;
  return false;
}

function examTaskScore(id) {
  const ex = sessionById(id);
  if (!ex) return null;
  const u = user();
  const row = u && ex.rows.find((r) => r.name === u.name);
  if (row && row.score != null) return row.score;
  if (ex.kind === "实操" && ex.paperId === "paper-liner" && state.sopExam && state.sopExam.done.liner) return state.sopExam.score;
  const rec = state.examBySession && state.examBySession[id];
  if (rec && rec.score != null) return rec.score;
  if (id === "ex-theory-11") return state.examScore;
  return null;
}

function syncLearnerScores() {
  const u = user();
  EXAM_SESSIONS.forEach((ex) => {
    const g = ex.rows.find((r) => r.name === "刚工") || (u && ex.rows.find((r) => r.name === u.name));
    if (!g) return;
    if (ex.kind === "理论") {
      const rec = state.examBySession && state.examBySession[ex.id];
      const score = rec && rec.score != null ? rec.score : (ex.id === "ex-theory-11" ? state.examScore : null);
      if (score != null) {
        g.score = score;
        if (rec && rec.ans) g.ans = Object.assign({}, rec.ans);
        if (g.status === "未考" || g.status === "未开考" || g.status === "缺考") g.status = "已交卷";
      }
    }
    if (ex.kind === "实操" && (ex.paperId === "paper-liner" || ex.id === "ex-sop-11") && state.sopExam && state.sopExam.done.liner) {
      g.score = state.sopExam.score;
      g.deduct = (state.sopExam.deduct || []).slice();
      g.log = (state.sopExam.log || []).slice();
      if (g.status === "未考" || g.status === "未开考" || g.status === "缺考") g.status = "已交卷";
    }
  });
}

function simSession() {
  if (activeSimExam) {
    if (!state.sopExam) {
      state.sopExam = { step: 1, tool: "wrench", score: 100, done: {}, deduct: [], slim: true, log: [] };
    }
    return state.sopExam;
  }
  return state.sim;
}

function fileKindMark(kind) {
  const map = { pdf: "P", ppt: "P", doc: "W", xls: "X", folder: "" };
  return `<span class="file-kind is-${kind}">${map[kind] != null ? map[kind] : "F"}</span>`;
}

function learnerQuizzes(c) {
  const teach = TEACH_COURSES.find((t) => t.id === c.id);
  if (!teach) return [];
  return teachQuizzes(teach).filter((q) => q.status === "已发布");
}

function learnerQuizPaperItems(courseId, quiz) {
  if (QUIZ[courseId] && quiz.questions && quiz.questions.length) {
    const first = quiz.questions[0].q;
    if (QUIZ[courseId][0] && QUIZ[courseId][0].q === first) return QUIZ[courseId];
  }
  return (quiz.questions || []).map((e, i) => ({
    id: quiz.id + "-i" + i,
    q: e.q,
    options: e.type === "判断" ? ["是", "否"] : ["选项 A", "选项 B", "选项 C"],
    a: 0
  }));
}

function learnerQuizSubmitted(qid) {
  return !!(state.quizById && state.quizById[qid]);
}

function courseQuizPaneList(id, c, quizList) {
  const rows = quizList.map((qz) => {
    const done = qz.kind === "sim"
      ? (id === "liner" && state.sim.done.liner)
      : learnerQuizSubmitted(qz.id) || (QUIZ[id] && courseQuizDone(id) && qz.id.indexOf("-q1") >= 0);
    const tail = qz.kind === "sim"
      ? (done ? statusTag("已完成") : `<span class="tag tag-mute">三维练习</span>`)
      : (done ? statusTag("已完成") : `<span class="tag tag-mute">未计入正式成绩</span>`);
    return `<a class="exam-row" href="#/course/${id}?tab=quiz&qid=${encodeURIComponent(qz.id)}">
      <span class="tag tag-info">${qz.kind === "sim" ? "三维" : "测试"}</span>
      <span class="exam-row-copy"><strong>${esc(qz.title)}</strong><em class="num">${qz.kind === "sim" ? qz.minutes + " 分钟" : qz.questions.length + " 题 · 及格 " + qz.pass}</em></span>
      ${tail}
    </a>`;
  }).join("");
  return `
    <div class="course-pane-head">
      <span>全部测试</span>
      <span class="muted-count">当前共 ${quizList.length} 套</span>
    </div>
    <div class="exam-rows">${rows || `<p class="page-lead">还没有可做的测试。</p>`}</div>`;
}

function courseQuizPaneTake(id, c, quiz) {
  if (quiz.kind === "sim") {
    return `
      <p class="page-lead">在三维训练中完成本章随堂练习，不计入正式考试成绩。</p>
      <p><a class="btn btn-primary" href="#/sim/${id}">进入三维训练</a></p>`;
  }
  const items = learnerQuizPaperItems(id, quiz);
  const done = learnerQuizSubmitted(quiz.id) || (QUIZ[id] && courseQuizDone(id) && quiz.id.indexOf("-q1") >= 0);
  const qs = items.map((item, i) => {
    const opts = item.options.map((o, j) => `<label><input type="radio" name="${item.id}" value="${j}" ${done ? "disabled" : ""}>${esc(o)}</label>`).join("");
    return `<div class="quiz-item"><p>${i + 1}. ${esc(item.q)}</p>${opts}</div>`;
  }).join("");
  return `
    ${qs || `<p class="page-lead">本套还没有题目。</p>`}
    ${done ? `<p class="page-lead" id="quiz-msg">已记入学习进度。</p>` : `<button type="button" class="btn btn-primary" id="quiz-go">提交</button><p class="page-lead" id="quiz-msg"></p>`}`;
}

function learnerQuizSide(id, c, quiz) {
  const done = quiz.kind === "sim"
    ? (id === "liner" && state.sim.done.liner)
    : learnerQuizSubmitted(quiz.id);
  return `
    <a class="btn-back" href="#/course/${id}?tab=quiz">返回测试</a>
    <div class="quiz-side-body">
      <p class="quiz-side-kicker">${esc(c.kind)}</p>
      <strong class="quiz-side-title">${esc(quiz.title)}</strong>
      <dl class="quiz-side-meta">
        <dt>类型</dt><dd>${quiz.kind === "sim" ? "三维练习" : "理论测试"}</dd>
        <dt>题量</dt><dd class="num">${quiz.kind === "sim" ? "—" : (quiz.questions.length || "—")}</dd>
        <dt>及格</dt><dd class="num">${quiz.pass}</dd>
        <dt>时长</dt><dd class="num">${quiz.minutes} 分钟</dd>
        <dt>进度</dt><dd>${done ? statusTag("已完成") : statusTag("未完成")}</dd>
      </dl>
    </div>`;
}

function quizPassLine() {
  const p = SYS_PARAMS.find((x) => x.id === "p-quiz");
  const v = Number(p && p.value ? p.value : 60);
  return Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : 60;
}

function bindLearnerQuiz(courseId, qid, items) {
  const btn = document.getElementById("quiz-go");
  if (!btn) return;
  btn.onclick = () => {
    const msg = document.getElementById("quiz-msg");
    let correct = 0;
    for (const item of items) {
      const picked = document.querySelector("input[name='" + item.id + "']:checked");
      if (!picked) {
        msg.textContent = "请完成全部题目后再提交。";
        return;
      }
      if (Number(picked.value) === item.a) correct += 1;
    }
  const pass = quizPassLine();
    const score = items.length ? Math.round((correct / items.length) * 100) : 0;
    if (score < pass) {
      msg.textContent = "未通过（" + score + " 分，及格 " + pass + "）。请对照章节资料后重试。";
      return;
    }
    if (!state.quizById) state.quizById = {};
    state.quizById[qid] = true;
    if (QUIZ[courseId]) state.quiz[courseId] = true;
    const uu = user();
    if (uu) maybeFinishRetrain(uu.name, courseId);
    msg.textContent = "已记入学习进度（" + score + " 分）。";
    pushArchive("完成《" + ((learnerCourse(courseId) || {}).title || courseId) + "》随堂测试 " + score + " 分");
    btn.disabled = true;
    save();
  };
}

function pageCourse(id, tab, qid) {
  const c = learnerCourse(id);
  if (!c) return go("#/learn");
  const uCourse = user();
  if (uCourse) maybeFinishRetrain(uCourse.name, id);
  const pack = coursePackOf(id);
  if (!pack) return go("#/learn");
  const view = COURSE_NAV.some((n) => n.id === tab) ? tab : "chapters";
  const lessons = pack.sections.reduce((n, s) => n + s.lessons.length, 0);
  const doneN = pack.sections.reduce((n, s, si) => {
    return n + s.lessons.filter((_, li) => {
      let g = 0;
      for (let i = 0; i < si; i++) g += pack.sections[i].lessons.length;
      return courseLessonDone(id, g + li);
    }).length;
  }, 0);
  const pct = Math.round((doneN / lessons) * 100);
  const nav = COURSE_NAV.map((n) => {
    const href = n.id === "chapters" ? `#/course/${id}` : `#/course/${id}?tab=${n.id}`;
    return `<a class="course-nav-item${n.id === view ? " is-active" : ""}" href="${href}"><span>${esc(n.name)}</span></a>`;
  }).join("");

  let pane = "";
  if (view === "chapters") {
    const groups = pack.sections.map((s, si) => {
      const items = s.lessons.map((les, li) => {
        let g = 0;
        for (let i = 0; i < si; i++) g += pack.sections[i].lessons.length;
        const done = courseLessonDone(id, g + li);
        const locked = id === "liner" && !done && (g + li + 1) > state.sim.step;
        return `<a class="cat-lesson${locked ? " is-locked" : ""}${done ? " is-done" : ""}" href="${les.href}" data-title="${esc(les.title)}">
          <svg class="cat-lock" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7.5" width="9" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 7.5V5.2a2.5 2.5 0 0 1 5 0v2.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
          <span class="num">${esc(les.no)}</span>
          <strong>${esc(les.title)}</strong>
        </a>`;
      }).join("");
      return `<details class="cat-group" open>
        <summary class="cat-head"><span class="cat-no num">${si + 1}</span><b>${esc(s.title)}</b></summary>
        <div class="cat-body">${items}</div>
      </details>`;
    }).join("");
    pane = `
      <div class="course-pane-head">
        <span class="pane-dot"></span>
        <span>已完成任务点：<b class="num">${doneN}/${lessons}</b></span>
        <div class="pane-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
        <input class="field search" id="chapter-q" placeholder="搜索" aria-label="搜索章节">
      </div>
      <p class="pane-label">目录</p>
      <div id="chapter-list">${groups}</div>`;
  } else if (view === "quiz") {
    const quizList = learnerQuizzes(c);
    const quiz = qid ? quizList.find((x) => x.id === qid) : null;
    if (quiz) {
      pane = courseQuizPaneTake(id, c, quiz);
    } else {
      pane = courseQuizPaneList(id, c, quizList);
    }
  } else if (view === "files") {
    const rows = pack.files.map((f) => `<tr>
      <td>${fileKindMark(f.kind)}<span>${esc(f.name)}</span></td>
      <td class="num">${esc(f.size)}</td>
      <td>${esc(f.by)}</td>
      <td class="num">${esc(f.date)}</td>
    </tr>`).join("");
    pane = `
      <div class="course-pane-head">
        <span>全部文件</span>
        <span class="muted-count">当前共 ${pack.files.length} 个</span>
        <input class="field search" id="file-q" placeholder="搜索" aria-label="搜索资料">
      </div>
      <div class="table-wrap file-table"><table>
        <thead><tr><th>文件名</th><th>大小</th><th>创建者</th><th>创建日期</th></tr></thead>
        <tbody id="file-body">${rows}</tbody>
      </table></div>`;
  } else {
    const simN = id === "liner" ? (state.sim.done.liner ? 1 : 0) : (state.sim.done.cogn ? 1 : 0);
    const quizN = courseQuizDone(id) ? 1 : 0;
    const tasks = [
      { name: "章节学习", now: doneN, all: lessons, tone: "primary" },
      { name: "随堂测", now: quizN, all: 1, tone: "ok" },
      { name: id === "safe" ? "资料学习" : "三维训练", now: id === "safe" ? (state.courseDone.safe ? 1 : 0) : simN, all: 1, tone: "warn" }
    ];
    pane = `
      <div class="record-kpis">
        <div class="record-kpi">
          <div><span>章节任务点</span><strong class="num">${doneN}<small>/${lessons}</small></strong><em>完成进度</em></div>
          <div class="record-ring" style="--p:${pct}%"><b class="num">${pct}%</b><span>完成率</span></div>
        </div>
        <div class="record-kpi">
          <div><span>在线学习</span><strong class="num">${id === "safe" ? (state.courseDone.safe ? 3 : 1) : (simN ? 6 : 2)}</strong><em>本章学习次数</em></div>
        </div>
        <div class="record-kpi">
          <div><span>课程积分</span><strong class="num">${Math.round(c.points * pct / 100)}</strong><em>满分 ${c.points}</em></div>
        </div>
      </div>
      <div class="record-grid">
        <section class="record-card">
          <h3>学习任务</h3>
          ${tasks.map((t) => `<div class="task-row">
            <span>${esc(t.name)}</span>
            <div class="task-bar is-${t.tone}"><i style="width:${Math.round(t.now / t.all * 100)}%"></i></div>
            <b class="num">${t.now}/${t.all}</b>
          </div>`).join("")}
        </section>
        <section class="record-card">
          <h3>达标条件</h3>
          <p>必修章节 ${doneN}/${lessons} · 随堂测 ${quizN ? "已完成" : "未完成"}</p>
          <p>${id === "safe" ? "正式理论考在考试中心，与随堂测分开记分。" : `三维${c.type === "cogn" ? "认知训练" : "SOP 训练"} ${simN ? "已完成" : "未完成"}。正式实操考在考试中心。`}</p>
          <p class="page-lead" style="margin:8px 0 0">平台按已发布规则计算，不替代法定持证。</p>
        </section>
        ${(() => {
          const u = user();
          const all = u ? retrainsOf(u.name).filter((r) => r.courseId === id) : [];
          const open = u ? openRetrain(u.name, id) : null;
          const hist = [];
          hist.push({ name: "初学", st: "已完成" });
          all.forEach((r) => {
            (r.history || [{ round: r.round, reason: (r.reasons || []).join("、") }]).forEach((h) => {
              hist.push({
                name: "复训第" + (h.round || r.round) + "轮",
                st: r.status === "复训中" && h.round === r.round ? "进行中" : "已完成",
                extra: (r.reasons || []).join("、")
              });
            });
          });
          if (!open && !all.length) return "";
          return `<section class="record-card">
          <h3>复训轮次</h3>
          ${hist.map((h) => `<div class="task-row"><span>${esc(h.name)}${h.extra ? " · " + esc(h.extra) : ""}</span>${statusTag(h.st)}</div>`).join("")}
        </section>`;
        })()}
      </div>`;
  }

  const quizFocus = view === "quiz" && qid && learnerQuizzes(c).find((x) => x.id === qid);
  let sideHtml = "";
  let roomClass = "course-room";
  if (quizFocus) {
    roomClass += " course-room--quiz-focus";
    sideHtml = learnerQuizSide(id, c, quizFocus);
  } else {
    sideHtml = `
        <div class="course-cover-sm">${coverArt(c.id)}</div>
        <div class="course-side-meta">
          <strong>${esc(c.title)}</strong>
          <em>${esc(c.kind)} · ${esc(pack.code)}</em>
        </div>
        <nav class="course-side-nav" aria-label="课程栏目">${nav}</nav>`;
  }

  shell("course", "", `
    <div class="${roomClass}">
      <aside class="course-side${quizFocus ? " course-side--quiz" : ""}">${sideHtml}</aside>
      <div class="course-pane">${pane}</div>
    </div>`, { hideHead: true, noSide: true, back: "#/learn", title: c.title });
  state.courseDone[id] = true;
  save();

  const cq = document.getElementById("chapter-q");
  if (cq) {
    cq.oninput = () => {
      const kw = cq.value.trim();
      document.querySelectorAll(".cat-lesson").forEach((el) => {
        el.style.display = !kw || el.getAttribute("data-title").indexOf(kw) >= 0 ? "" : "none";
      });
    };
  }
  if (quizFocus && quizFocus.kind !== "sim") {
    bindLearnerQuiz(id, qid, learnerQuizPaperItems(id, quizFocus));
  }
  const fq = document.getElementById("file-q");
  if (fq) {
    fq.oninput = () => {
      const kw = fq.value.trim();
      document.querySelectorAll("#file-body tr").forEach((tr) => {
        tr.style.display = !kw || tr.textContent.indexOf(kw) >= 0 ? "" : "none";
      });
    };
  }
}

function pageSim(id, q) {
  const course = COURSES.find((c) => c.id === id) || COURSES[1];
  const isCogn = id === "cogn";
  const examSess = q && q.sid ? sessionById(q.sid) : null;
  const wantExam = !isCogn && q && q.mode === "exam";
  if (wantExam && examSess && sessionStatus(examSess) !== "考试中") return go("#/learn?tab=exam");
  if (wantExam && examSess && user()) {
    const block = examEnterBlock(examSess, user().name);
    if (block && block.type === "retrain") return go("#/sim/" + (examSess.courseId || id));
    if (block && block.type === "prereq") return go(examCourseHref(block.courseId));
    if (block && block.type === "nomakeup") return go("#/learn?tab=exam");
  }
  const isExam = wantExam;
  activeSimExam = isExam;
  const sess = simSession();
  const step = SOP.find((s) => s.id === sess.step) || SOP[0];
  const finished = isExam && sess.done.liner;
  const tree = SOP.map((s) => {
    const done = sess.done["s" + s.id];
    const cur = !isCogn && s.id === sess.step;
    return `<button type="button" class="sim-node${done ? " is-done" : ""}${cur ? " is-current" : ""}" data-step="${s.id}">${s.id} ${esc(s.title)}</button>`;
  }).join("");

  const tools = TOOLS.map((t) => `<button type="button" class="btn sim-tool${sess.tool === t.id ? " is-on" : ""}" data-tool="${t.id}">${esc(t.name)}</button>`).join("");
  const backHref = isExam ? "#/learn?tab=exam" : `#/course/${course.id}`;
  const meta = isCogn ? "认知模式 · 可旋转点选" : (isExam ? "考试模式 · 无教学提示 · 课程包 v1.2" : "训练模式 · 课程包 v1.2");
  const hint = isCogn ? "拖拽旋转，点选部件查看说明" : (isExam ? (finished ? "实操考试已交卷，成绩已回传考试中心。" : "考试进行中，本步无操作提示。") : esc(step.hint));
  const checks = isCogn
    ? "<li>认设备、认部件、认位置、认风险</li>"
    : (isExam ? "<li>按现场作业完成当前步骤</li>" : step.checks.map((x) => `<li>${esc(x)}</li>`).join(""));
  const risk = isCogn
    ? "检修、吊装区域已在场景中标出，勿进入未隔离设备。"
    : (isExam ? "考试模式不提供风险教学提示。" : esc(step.risk));
  const slim = isExam ? (sess.slim !== false) : sess.slim;

  shell("sim", "", `
    <div class="sim-page">
      <div class="sim-bar">
        <a class="btn-back" href="${backHref}">返回</a>
        <strong>${esc(course.title)}</strong>
        <span class="meta">${meta}</span>
        ${isExam && !finished ? `<span class="num exam-timer" id="sop-timer">15:00</span>` : ""}
        <span class="sim-score num" id="sim-score">${isCogn ? "—" : sess.score + " 分"}</span>
        <button type="button" class="btn btn-sm" id="toggle-tree">${slim ? "展开目录" : "收起目录"}</button>
      </div>
      <div class="sim-body is-learner-sim${slim ? " is-slim" : ""}" id="sim-body">
        <aside class="sim-tree">
          <p class="aside-label">课程与场景</p>
          ${isCogn ? `<button type="button" class="sim-node is-current">半自磨机</button>
            <button type="button" class="sim-node">进线柜</button>
            <button type="button" class="sim-node">衬板</button>
            <button type="button" class="sim-node">防护罩</button>` : tree}
          <p class="aside-label" style="margin-top:12px">完成 ${isCogn ? (state.sim.done.cogn ? "已完成" : "探索中") : Object.keys(sess.done).filter((k) => k[0] === "s").length + " / 6"}</p>
        </aside>
        <section class="sim-stage canvas-bg">
          <canvas id="sim-canvas"></canvas>
          <p class="sim-hint" id="sim-hint">${hint}</p>
        </section>
        <aside class="sim-dock">
          <section class="sim-block">
            <p class="aside-label">当前步骤</p>
            <h2 id="sim-title">${isCogn ? "设备结构认知" : esc(step.id + " " + step.title)}</h2>
            <ul class="sim-checks" id="sim-checks">${checks}</ul>
          </section>
          ${isCogn ? "" : `<section class="sim-block">
            <p class="aside-label">本步工具</p>
            <div class="sim-tools" id="sim-tools">${tools}</div>
          </section>`}
          <section class="sim-block">
            <p class="aside-label">${isExam ? "过程记录" : "风险提示"}</p>
            <p class="sim-msg" id="sim-risk">${risk}</p>
          </section>
          <section class="sim-block">
            <p class="aside-label">过程评分</p>
            <p class="sim-live"><strong class="num" id="sim-live">${isCogn ? "—" : sess.score}</strong><span> 当前分</span></p>
            <p class="sim-deduct" id="sim-deduct">${sess.deduct.length ? "累计 " + sess.deduct.join("、") : (isExam ? "尚未扣分" : "本步尚未扣分")}</p>
          </section>
        </aside>
      </div>
    </div>`, { hideHead: true, noSide: true });

  const canvas = document.getElementById("sim-canvas");
  SimTraining.mount(canvas, {
    onPick: (pickId) => {
      if (isCogn) {
        const names = { lockout: "进线柜 / 停电挂牌点", gauge: "压力表", bolt: "衬板螺栓", liner: "筒体衬板", guard: "防护罩", hoist: "吊梁" };
        document.getElementById("sim-hint").textContent = names[pickId] || pickId;
        document.getElementById("sim-title").textContent = names[pickId] || pickId;
        SimTraining.setHighlight(pickId);
        state.sim.done.cogn = true;
        const uu = user();
        if (uu) maybeFinishRetrain(uu.name, "cogn");
        save();
        return;
      }
      if (sess.done.liner) return;
      applyPick(pickId);
    }
  });
  SimTraining.setHighlight(isExam || isCogn ? (isCogn ? "liner" : null) : step.highlight);
  requestAnimationFrame(() => {
    window.dispatchEvent(new Event("resize"));
  });

  if (isExam && !finished) {
    const el = document.getElementById("sop-timer");
    if (sess.left == null) sess.left = 15 * 60;
    const paint = () => {
      if (!el) return;
      const m = String(Math.floor(sess.left / 60)).padStart(2, "0");
      const s = String(sess.left % 60).padStart(2, "0");
      el.textContent = m + ":" + s;
    };
    paint();
    if (!sopTick) {
      sopTick = setInterval(() => {
        sess.left -= 1;
        paint();
        if (sess.left <= 0) {
          clearInterval(sopTick);
          sopTick = null;
          finishSopExam("时间到，按当前过程分交卷。");
        }
      }, 1000);
    }
  }

  const toggle = document.getElementById("toggle-tree");
  if (toggle) {
    toggle.onclick = () => {
      sess.slim = !slim;
      save();
      render();
    };
  }
  document.querySelectorAll(".sim-node[data-step]").forEach((btn) => {
    btn.onclick = () => {
      if (isExam) return;
      const n = Number(btn.getAttribute("data-step"));
      if (n > sess.step) return;
      sess.step = n;
      save();
      render();
    };
  });
  document.querySelectorAll(".sim-tool").forEach((btn) => {
    btn.onclick = () => {
      if (sess.done.liner) return;
      const need = (SOP.find((s) => s.id === sess.step) || {}).tool;
      const picked = btn.getAttribute("data-tool");
      document.querySelectorAll(".sim-tool").forEach((t) => t.classList.remove("is-on", "is-bad"));
      if (need && picked !== need) {
        btn.classList.add("is-bad");
        deduct(8, "工具错误 −8");
        document.getElementById("sim-risk").textContent = isExam
          ? "工具不正确，已记入扣分。"
          : "工具不正确。本步应使用" + TOOLS.find((t) => t.id === need).name + "。";
        return;
      }
      sess.tool = picked;
      save();
      btn.classList.add("is-on");
    };
  });
}

function deduct(n, label) {
  const sess = simSession();
  sess.score = Math.max(0, sess.score - n);
  if (sess.deduct.indexOf(label) === -1) sess.deduct.push(label);
  if (activeSimExam) sess.log = (sess.log || []).concat(label);
  save();
  const live = document.getElementById("sim-live");
  const score = document.getElementById("sim-score");
  const d = document.getElementById("sim-deduct");
  if (live) live.textContent = String(sess.score);
  if (score) score.textContent = sess.score + " 分";
  if (d) d.textContent = "累计 " + sess.deduct.join("、");
}

function applyPick(pickId) {
  const sess = simSession();
  const step = SOP.find((s) => s.id === sess.step);
  if (!step) return;
  if (step.tool && sess.tool !== step.tool) {
    deduct(8, "工具错误 −8");
    document.getElementById("sim-risk").textContent = activeSimExam
      ? "工具不正确，已记入扣分。"
      : "请先在右侧选择正确工具，再点选对象。";
    return;
  }
  if (pickId !== step.pick) {
    deduct(6, "对象错误 −6");
    document.getElementById("sim-risk").textContent = activeSimExam
      ? "对象不正确，已记入扣分。"
      : "对象不正确。当前应操作：" + step.checks[0].replace("对象：", "") + "。";
    return;
  }
  sess.done["s" + step.id] = true;
  if (step.id === 6) {
    sess.done.liner = true;
    if (activeSimExam) finishSopExam("实操考试完成，成绩已回传考试中心。");
    else {
      pushArchive("完成半自磨机衬板更换 SOP 实训，得分 " + sess.score);
      const uu = user();
      if (uu) maybeFinishRetrain(uu.name, "liner");
      save();
      document.getElementById("sim-hint").textContent = "实训完成，成绩已回传档案。";
      document.getElementById("sim-title").textContent = "已完成";
    }
    return;
  }
  sess.step = step.id + 1;
  save();
  render();
}

function finishSopExam(msg) {
  const sess = simSession();
  sess.done.liner = true;
  if (sopTick) clearInterval(sopTick);
  syncLearnerScores();
  pushArchive("SOP 实操考试 " + sess.score + " 分");
  const sid = (parseHash().q || {}).sid;
  const ex = sid ? sessionById(sid) : sessionById("ex-sop-11");
  const u = user();
  if (u && ex) {
    const row = ex.rows.find((r) => r.name === u.name);
    if (row) row.attemptsUsed = (row.attemptsUsed || 0) + 1;
    if (sess.score < examPassLine(ex)) applyExamFail(ex, u.name);
  }
  save();
  const hint = document.getElementById("sim-hint");
  const title = document.getElementById("sim-title");
  if (hint) hint.textContent = msg || "实操考试已交卷。";
  if (title) title.textContent = "已交卷 · " + sess.score + " 分";
}

function pageExam(q) {
  const sid = (q && q.sid) || "ex-theory-11";
  const ex = sessionById(sid) || sessionById("ex-theory-11") || EXAM_SESSIONS.find((x) => x.kind === "理论");
  if (!ex) return go("#/learn?tab=exam");
  const u0 = user();
  const block = u0 ? examEnterBlock(ex, u0.name) : null;
  if (block && block.type === "retrain") {
    const cid = examCourseId(ex);
    return go(cid === "liner" ? "#/sim/liner" : "#/course/" + cid);
  }
  if (block && block.type === "prereq") return go(examCourseHref(block.courseId));
  const st = sessionStatus(ex);
  const rec = examRec(ex.id);
  const row0 = u0 && (ex.rows || []).find((r) => r.name === u0.name);
  if (ex.id === "ex-theory-11" && rec.score == null && state.examScore != null) rec.score = state.examScore;
  if (rec.score == null && row0 && row0.score != null) rec.score = row0.score;
  const passLine0 = (ex.snapshot && ex.snapshot.pass) || ex.pass || 60;
  const canMakeup = examRowCanMakeup(ex, row0, rec.score, passLine0);
  if (canMakeup && !rec.makeupOpen) {
    rec.ans = {};
    rec.makeupOpen = true;
    save();
  }
  const submitted = rec.score != null && !rec.makeupOpen;
  const examOpts = user().role === "learner"
    ? { hideHead: true, noSide: true, back: "#/learn?tab=exam", title: ex.title }
    : {};
  if (st === "待开考" || (st === "已结束" && !submitted)) {
    const wait = st === "待开考" ? "待开考" : "缺考";
    shell("exam", crumb(["考试中心", ex.title]), `
      <div class="course-focus">
        <div class="page-head">
          <div>
            <h2 class="course-focus-title">${esc(ex.title)}</h2>
            <p class="page-lead" style="margin:0">${esc(ex.start || ex.when)} — ${esc(ex.end || "")}</p>
          </div>
          ${statusTag(wait)}
        </div>
      </div>`, examOpts);
    return;
  }
  const questions = (ex.snapshot && ex.snapshot.questions && ex.snapshot.questions.length)
    ? ex.snapshot.questions
    : EXAM.map((e) => ({ id: "sq" + e.id, q: e.q, type: "单选", point: "作业安全", options: e.options.slice(), a: e.a }));
  const passLine = (ex.snapshot && ex.snapshot.pass) || ex.pass || 60;
  const minutes = (ex.snapshot && ex.snapshot.minutes) || ex.minutes || 20;
  const qs = questions.map((item, i) => {
    const opts = (item.options || ["是", "否"]).map((o, j) => `<label><input type="radio" name="e${item.id}" value="${j}" ${rec.ans[item.id] == j ? "checked" : ""} ${submitted ? "disabled" : ""}>${esc(o)}</label>`).join("");
    return `<div class="exam-q"><h3>${i + 1}. ${esc(item.q)}</h3>${opts}</div>`;
  }).join("");
  const examInner = `
    <div class="course-focus">
      <div class="page-head">
        <div>
          <h2 class="course-focus-title">${esc(ex.title)}</h2>
          <p class="page-lead" style="margin:0">${questions.length} 题 · 及格 ${passLine}${rec.makeupOpen ? " · 补考" : ""}</p>
        </div>
        ${submitted ? "" : `<span class="num exam-timer" id="exam-timer">${String(minutes).padStart(2, "0")}:00</span>`}
      </div>
      <div class="panel"><div class="panel-body">
        ${qs}
        ${submitted
          ? `<p class="page-lead">成绩 <strong class="num">${rec.score}</strong>。${rec.score < passLine
            ? examFailHint(ex)
            : "已写入档案。"}</p>`
          : `<button type="button" class="btn btn-primary" id="exam-submit">交卷</button>`}
      </div></div>
    </div>`;
  shell("exam", crumb(["考试中心", ex.title]), examInner, examOpts);

  if (!submitted) {
    let left = minutes * 60;
    const el = document.getElementById("exam-timer");
    if (examTick) clearInterval(examTick);
    examTick = setInterval(() => {
      left -= 1;
      if (!el) return;
      const m = String(Math.floor(left / 60)).padStart(2, "0");
      const s = String(left % 60).padStart(2, "0");
      el.textContent = m + ":" + s;
      if (left <= 0) {
        clearInterval(examTick);
        submitExam(ex, questions, passLine);
      }
    }, 1000);
    document.getElementById("exam-submit").onclick = () => submitExam(ex, questions, passLine);
    document.querySelectorAll(".exam-q input").forEach((inp) => {
      inp.onchange = () => {
        rec.ans[inp.name.slice(1)] = Number(inp.value);
        save();
      };
    });
  }
}

function submitExam(ex, questions, passLine) {
  if (examTick) clearInterval(examTick);
  const rec = examRec(ex.id);
  let ok = 0;
  questions.forEach((item) => {
    if (Number(rec.ans[item.id]) === item.a) ok += 1;
  });
  rec.score = questions.length ? Math.round(ok / questions.length * 100) : 0;
  rec.makeupOpen = false;
  if (ex.id === "ex-theory-11") state.examScore = rec.score;
  const u = user();
  const row = u && ex.rows.find((x) => x.name === u.name);
  if (row) {
    row.score = rec.score;
    row.ans = Object.assign({}, rec.ans);
    if (row.status === "未考" || row.status === "未开考" || row.status === "缺考") row.status = "已交卷";
  }
  syncLearnerScores();
  pushArchive(ex.title + " " + rec.score + " 分");
  const u2 = user();
  if (u2) {
    const row2 = ex.rows.find((x) => x.name === u2.name);
    if (row2) row2.attemptsUsed = (row2.attemptsUsed || 0) + 1;
    if (rec.score < passLine) applyExamFail(ex, u2.name);
  }
  save();
  render();
}

function pageArchive() {
  const items = state.archive.length
    ? state.archive.map((a) => `<li><time class="num">${esc(a.stamp)}</time><p>${esc(a.text)}</p></li>`).join("")
    : `<li><time>尚无记录</time><p>完成课程、实训或考试后，记录会出现在这里。</p></li>`;
  const sopExamScore = examTaskScore("ex-sop-11");
  const theoryScore = examTaskScore("ex-theory-11");
  const plan = competencyPlanByPost(user().post);
  const thLine = planPassLine(plan, "理论");
  const sopLine = planPassLine(plan, "实操");
  const pass = theoryScore != null && theoryScore >= thLine && sopExamScore != null && sopExamScore >= sopLine;
  shell("archive", crumb(["档案", "培训档案"]), `
    <div class="kpi-row">
      <div class="kpi"><span>人员</span><strong>${esc(user().name)}</strong></div>
      <div class="kpi"><span>岗位认证</span><strong>${pass ? "待复核" : "待达标"}</strong></div>
      <div class="kpi"><span>SOP 实操考</span><strong class="num">${sopExamScore == null ? "—" : sopExamScore}</strong></div>
      <div class="kpi"><span>理论考</span><strong class="num">${theoryScore == null ? "—" : theoryScore}</strong></div>
    </div>
    <div class="split-2">
      <div class="panel"><h3>履历时间线</h3><div class="panel-body"><ol class="timeline">${items}</ol></div></div>
      <div class="panel"><h3>达标条件</h3><div class="panel-body">
        <p>必修课程完成 ${learnerCourses().filter((c) => courseProgress(c.id) === 100).length}/${learnerCourses().length || 0}</p>
        <p>${esc(plan ? planPassLabel(plan) : "综合达标 · 60")}</p>
        <p>理论考（考试中心）及格 ${thLine}，当前 ${theoryScore == null ? "未考" : theoryScore}</p>
        <p>SOP 实操考（考试中心）及格 ${sopLine}，当前 ${sopExamScore == null ? "未考" : sopExamScore + " 分"}</p>
        <p>SOP 训练 ${state.sim.done.liner ? state.sim.score + " 分" : "未完成"}，与考试分列</p>
        <p class="page-lead">平台按已发布规则计算，不替代法定持证。</p>
      </div></div>
    </div>`);
}

function teachCourseTitle(id) {
  const c = TEACH_COURSES.find((x) => x.id === id);
  return c ? c.title : id;
}

function teachCourseByTitle(title) {
  return TEACH_COURSES.find((c) => c.title === title);
}

function courseTitleLink(title) {
  const c = teachCourseByTitle(title);
  return c ? `<a class="btn-link" href="#/admin/courses/${c.id}">${esc(title)}</a>` : esc(title);
}

function courseNames(ids) {
  return (ids || []).map(teachCourseTitle).join(" / ") || "—";
}

function planTplDefById(id) {
  return PLAN_TPLS.find((t) => t.id === id);
}

function planInstById(id) {
  return PLAN_INSTANCES.find((t) => t.id === id);
}

function planTplById(id) {
  return planInstById(id) || planTplDefById(id);
}

function planTaskById(id) {
  return PLAN_TASKS.find((t) => t.id === id);
}

function instDef(inst) {
  if (!inst) return null;
  if (inst.kind) return inst;
  return planTplDefById(inst.tplId) || inst;
}

function planKindOf(t) {
  const d = instDef(t);
  return (d && d.kind) || "在岗";
}

function planEvalOn(t) {
  return planKindOf(t) !== "专项";
}

function planCycleOn(t) {
  return planKindOf(t) === "复训";
}

function planFlagsLabel(t) {
  return planKindOf(t);
}

function planFlagsTags(t) {
  return statusTag(planKindOf(t));
}

function planTypeOf(t) {
  return planFlagsLabel(t);
}

function planMatchesFlag(t, flag) {
  return planKindOf(t) === flag;
}

function compModelById(id) {
  return COMPETENCY_MODELS.find((m) => m.id === id);
}

function compModelByPost(post) {
  return COMPETENCY_MODELS.find((m) => m.post === post && m.status === "已发布") || COMPETENCY_MODELS.find((m) => m.post === post);
}

function compItemsOf(modelId) {
  return COMPETENCY_ITEMS.filter((i) => i.modelId === modelId);
}

function compItemById(id) {
  return COMPETENCY_ITEMS.find((i) => i.id === id);
}

function itemKindOf(it) {
  if (!it) return "课程";
  if (it.kind === "考试" || it.kind === "课程") return it.kind;
  const l = (it.links || [])[0];
  return l && l.type === "考试" ? "考试" : "课程";
}

function itemObjectId(it) {
  if (!it) return "";
  if (it.objectId) return it.objectId;
  const l = (it.links || [])[0];
  return l ? l.id : "";
}

function itemLinkOf(it) {
  const kind = itemKindOf(it);
  const id = itemObjectId(it);
  if (kind === "考试") return { type: "考试", id };
  const c = TEACH_COURSES.find((x) => x.id === id);
  if (c && c.type === "三维实训") return { type: "SOP", id };
  return { type: "课程", id };
}

function itemDisplayName(it) {
  if (!it) return "—";
  const id = itemObjectId(it);
  return itemKindOf(it) === "考试" ? paperTitle(id) : teachCourseTitle(id);
}

function competencyPlanByPost(post) {
  return PLAN_INSTANCES.find((t) => t.post === post && planEvalOn(t) && (t.status === "进行中" || t.status === "已发布"));
}

function linkTaskType(link) {
  if (link.type === "SOP") return "SOP实训";
  if (link.type === "考试") {
    const p = paperById(link.id);
    return p && p.kind === "实操" ? "综合考试" : "理论考试";
  }
  if (link.type === "课程") {
    const c = TEACH_COURSES.find((x) => x.id === link.id);
    if (c && c.type === "三维实训") return "SOP实训";
  }
  return link.type;
}

function tasksFromModel(modelId, countEval) {
  const items = compItemsOf(modelId);
  const out = [];
  let n = 0;
  items.forEach((item) => {
    const link = itemLinkOf(item);
    if (!link.id) return;
    n += 1;
    out.push({
      id: "tt-gen-" + item.id + "-" + n,
      type: linkTaskType(link),
      objectId: link.id,
      itemId: item.id,
      countEval: countEval !== false,
      locked: true,
      passLine: item.threshold || 60,
      order: n,
      preId: ""
    });
  });
  return out;
}

function tplTaskList(tplOrInst) {
  if (!tplOrInst) return [];
  const tplId = tplOrInst.kind ? tplOrInst.id : tplOrInst.tplId;
  return TPL_TASKS.filter((t) => t.tplId === tplId).slice().sort((a, b) => a.order - b.order);
}

function competencyCourses(post) {
  const m = compModelByPost(post);
  if (!m) return [];
  const ids = [];
  tasksFromModel(m.id, true).forEach((t) => {
    if ((t.type === "课程" || t.type === "SOP实训") && ids.indexOf(t.objectId) < 0) ids.push(t.objectId);
  });
  return ids;
}

function competencyPapers(post) {
  const m = compModelByPost(post);
  if (!m) return [];
  const ids = [];
  tasksFromModel(m.id, true).forEach((t) => {
    if ((t.type === "理论考试" || t.type === "综合考试") && ids.indexOf(t.objectId) < 0) ids.push(t.objectId);
  });
  return ids;
}

function tplCourseIds(tpl) {
  const ids = [];
  tplTaskList(tpl).forEach((t) => {
    if ((t.type === "课程" || t.type === "SOP实训") && ids.indexOf(t.objectId) < 0) ids.push(t.objectId);
  });
  return ids;
}

function tplPaperIds(tpl) {
  const ids = [];
  tplTaskList(tpl).forEach((t) => {
    if ((t.type === "理论考试" || t.type === "综合考试") && ids.indexOf(t.objectId) < 0) ids.push(t.objectId);
  });
  return ids;
}

function paperTitle(id) {
  const p = paperById(id);
  return p ? p.title : id;
}

function paperNames(ids) {
  return (ids || []).map(paperTitle).join(" / ") || "—";
}

function paperKinds(ids) {
  const kinds = [];
  (ids || []).forEach((id) => {
    const p = paperById(id);
    const k = p ? p.kind : "";
    if (k && kinds.indexOf(k) < 0) kinds.push(k);
  });
  return kinds.join(" / ") || "—";
}

function modelOfPlan(t) {
  if (!t) return null;
  const sid = t.snapshot && t.snapshot.modelId;
  if (sid) return compModelById(sid);
  const d = instDef(t);
  return d ? compModelById(d.modelId) : compModelByPost(t.post);
}

function planPassMode(t) {
  return "模型达标";
}

function planPassLine(t, kind) {
  const m = modelOfPlan(t);
  if (!m) return kind === "实操" ? 80 : 60;
  const items = compItemsOf(m.id);
  for (let i = 0; i < items.length; i += 1) {
    const l = itemLinkOf(items[i]);
    if (kind === "实操" && (l.type === "SOP" || (paperById(l.id) && paperById(l.id).kind === "实操"))) return items[i].threshold;
    if (kind !== "实操" && l.type === "考试") {
      const p = paperById(l.id);
      if (p && p.kind !== "实操") return items[i].threshold;
    }
  }
  return 60;
}

function planPaperPassLine(t, paperId) {
  const m = modelOfPlan(t);
  if (m) {
    const hit = compItemsOf(m.id).find((i) => itemKindOf(i) === "考试" && itemObjectId(i) === paperId);
    if (hit) return hit.threshold;
  }
  const p = paperById(paperId);
  return p ? p.pass : 60;
}

function planRemindOn(t) {
  const d = instDef(t);
  return !!(d && d.remindDays && d.remindDays.length);
}

function planRemindDaysBefore(t) {
  const d = instDef(t);
  return (d && d.remindDays && d.remindDays[0]) || 7;
}

function planRemindLabel(t) {
  const d = instDef(t);
  if (!d || !d.remindDays || !d.remindDays.length) return "关";
  return "提前 " + d.remindDays.join("/") + " 天";
}

function planPassLabel(t) {
  const m = modelOfPlan(t);
  if (!m) return "引用岗位能力模型";
  return "引用「" + m.post + "」" + m.ver + " · 必修项按模型及格线达标";
}

function tplTaskPassLine(t) {
  if (t && t.passLine != null && t.passLine !== "") return t.passLine;
  const item = t && t.itemId ? compItemById(t.itemId) : null;
  if (item) return item.threshold || 60;
  const p = t ? paperById(t.objectId) : null;
  return p && p.pass != null ? p.pass : 60;
}

function tplTaskRequired(t) {
  return !!(t && t.itemId);
}

function planPassShort(t) {
  const m = modelOfPlan(t);
  return m ? m.ver : "—";
}

function instDueDays(inst) {
  const d = instDef(inst);
  return (d && d.dueDays) || 30;
}

function taskObjectTitle(type, id) {
  if (type === "理论考试" || type === "综合考试") return paperTitle(id);
  return teachCourseTitle(id) || id;
}

function tplRefCount(tplId) {
  return PLAN_INSTANCES.filter((p) => p.tplId === tplId).length;
}

function applyExamFail(ex, name) {
  if (!ex || !name || !examFailStartsRetrain(ex)) return null;
  return startCourseRetrain(name, examCourseId(ex), ex.id, "不合格");
}

function annualPlanByPost(post) {
  return PLAN_INSTANCES.find((t) => t.post === post && planCycleOn(t) && t.status === "进行中")
    || PLAN_TPLS.find((t) => t.post === post && t.kind === "复训" && t.status === "已发布");
}

function openRetrain(name, courseId) {
  return COURSE_RETRAINS.find((r) => r.name === name && r.courseId === courseId && r.status === "复训中");
}

function retrainsOf(name) {
  return COURSE_RETRAINS.filter((r) => r.name === name);
}

function retrainLabel(rt) {
  if (!rt) return "";
  const round = rt.round > 1 ? " · 第" + rt.round + "轮" : "";
  return (rt.status === "复训完成" ? "复训完成" : "复训") + round;
}

function todayYmd() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function findTplForPersonCourse(name, courseId) {
  let found = "";
  PLAN_TASKS.forEach((t) => {
    if (t.name !== name) return;
    const ids = tplCourseIds(planTplById(t.tplId));
    if (ids.indexOf(courseId) >= 0) found = t.tplId;
  });
  return found;
}

function applyRetrainToPlanTasks(rt) {
  if (!rt || rt.status !== "复训中") return;
  PLAN_TASKS.forEach((t) => {
    if (t.name !== rt.name) return;
    if (t.status === "已完成") return;
    if (rt.tplId && t.tplId !== rt.tplId) return;
    const ids = tplCourseIds(planTplById(t.tplId));
    if (ids.indexOf(rt.courseId) < 0) return;
    t.doneIds = (t.doneIds || []).filter((id) => id !== rt.courseId);
  });
}

function attachCycleReasons() {
  COURSE_RETRAINS.forEach((rt) => {
    if (rt.status !== "复训中") return;
    const hit = PLAN_TASKS.some((t) => {
      if (t.name !== rt.name) return false;
      const tpl = planTplById(t.tplId);
      if (!tpl || !planCycleOn(tpl)) return false;
      return tplCourseIds(tpl).indexOf(rt.courseId) >= 0 && (t.doneIds || []).indexOf(rt.courseId) < 0;
    });
    if (hit && rt.reasons.indexOf("周期") < 0) rt.reasons.push("周期");
  });
}

function resetCourseProgress(courseId) {
  state.courseDone[courseId] = false;
  if (courseId === "safe") state.quiz.safe = false;
  if (courseId === "cogn") {
    state.quiz.cogn = false;
    if (state.sim) state.sim.done.cogn = false;
  }
  if (courseId === "liner" && state.sim) {
    state.sim.step = 1;
    state.sim.score = 100;
    state.sim.done = {};
    state.sim.deduct = [];
    state.sim.log = [];
  }
}

function refreshPersonStatus(p) {
  if (!p) return;
  if (COURSE_RETRAINS.some((r) => r.name === p.name && r.status === "复训中")) {
    p.status = "待复训";
    return;
  }
  const annualOpen = PLAN_TASKS.some((t) => {
    if (t.name !== p.name) return false;
    const tpl = planTplById(t.tplId);
    return tpl && planCycleOn(tpl) && t.status !== "已完成";
  });
  if (annualOpen) {
    p.status = "待复训";
    return;
  }
  if (p.status === "待复训") p.status = "待达标";
}

function startCourseRetrain(name, courseId, examId, reason, tplId) {
  if (!name || !courseId) return null;
  reason = reason || "不合格";
  let rt = COURSE_RETRAINS.find((r) => r.name === name && r.courseId === courseId);
  if (rt) {
    rt.status = "复训中";
    rt.round += 1;
    if (rt.reasons.indexOf(reason) < 0) rt.reasons.push(reason);
    if (examId) rt.examId = examId;
    if (tplId) rt.tplId = tplId;
    if (!rt.itemId) {
      const item = COMPETENCY_ITEMS.find((i) => (i.links || []).some((l) => l.id === courseId));
      if (item) rt.itemId = item.id;
    }
    rt.history = rt.history || [];
    rt.history.push({ round: rt.round, reason, at: todayYmd() });
  } else {
    const item = COMPETENCY_ITEMS.find((i) => (i.links || []).some((l) => l.id === courseId));
    rt = {
      id: "rt-" + Date.now(),
      name,
      courseId,
      itemId: item ? item.id : "",
      examId: examId || "",
      tplId: tplId || findTplForPersonCourse(name, courseId),
      kind: reason === "周期" ? "复训" : "补学",
      round: 1,
      reasons: [reason],
      status: "复训中",
      due: addDaysYmd(14),
      result: "",
      history: [{ round: 1, reason, at: todayYmd() }]
    };
    COURSE_RETRAINS.unshift(rt);
  }
  applyRetrainToPlanTasks(rt);
  attachCycleReasons();
  const u = user();
  if (u && u.name === name) resetCourseProgress(courseId);
  const p = PEOPLE.find((x) => x.name === name);
  refreshPersonStatus(p);
  PLAN_TASKS.forEach(refreshPlanTask);
  if (examId) {
    const ex = sessionById(examId);
    const row = ex && (ex.rows || []).find((r) => r.name === name);
    if (row) {
      row.retrainStatus = "复训中";
      row.retrainRound = rt.round;
    }
  }
  return rt;
}

function maybeFinishRetrain(name, courseId) {
  const rt = openRetrain(name, courseId);
  if (!rt) return;
  const u = user();
  if (!u || u.name !== name) return;
  if (courseProgress(courseId) < 100) return;
  rt.status = "复训完成";
  PLAN_TASKS.forEach((t) => {
    if (t.name !== name) return;
    const ids = tplCourseIds(planTplById(t.tplId));
    if (ids.indexOf(courseId) < 0) return;
    t.doneIds = t.doneIds || [];
    if (t.doneIds.indexOf(courseId) < 0) t.doneIds.push(courseId);
    refreshPlanTask(t);
  });
  COURSE_RETRAINS.forEach((r) => {
    if (r.examId) {
      const ex = sessionById(r.examId);
      const row = ex && (ex.rows || []).find((x) => x.name === name);
      if (row && r.courseId === courseId) {
        row.retrainStatus = "复训完成";
        if (makeupLeft(ex, row)) {
          const rec = examRec(ex.id);
          rec.ans = {};
          rec.makeupOpen = true;
        }
      }
    }
  });
  refreshPersonStatus(PEOPLE.find((x) => x.name === name));
}

function examPassLine(ex) {
  return (ex && ((ex.snapshot && ex.snapshot.pass) || ex.pass)) || (ex && ex.kind === "实操" ? 80 : 60);
}

function makeupLeft(ex, row) {
  if (!examAllowsMakeup(ex)) return 0;
  const used = (row && row.attemptsUsed) || (row && row.score != null ? 1 : 0);
  const makeupUsed = Math.max(0, used - 1);
  return Math.max(0, (ex.makeupN || 1) - makeupUsed);
}

function examEnterBlock(ex, name) {
  if (!ex || !name) return null;
  const row = (ex.rows || []).find((r) => r.name === name);
  if (!row || row.score == null) {
    const miss = examMissingPrereqs(ex, name, true);
    if (miss.length) {
      return { type: "prereq", text: "请先完成：" + miss.map(teachCourseTitle).join("、"), courseId: miss[0] };
    }
  }
  const cid = examCourseId(ex);
  const rt = cid ? openRetrain(name, cid) : null;
  if (rt) {
    const text = examAllowsMakeup(ex) && row && row.score != null
      ? "请先完成整课复训（第" + rt.round + "轮）后再补考。"
      : "请先完成整课复训（第" + rt.round + "轮）。";
    return { type: "retrain", rt, text };
  }
  if (!row || row.score == null) return null;
  if (row.score >= examPassLine(ex)) return null;
  if (makeupLeft(ex, row)) return null;
  if (examAllowsMakeup(ex)) return { type: "nomakeup", text: makeupBlockText(ex) };
  return null;
}

function tplPeople(tpl) {
  if (!tpl) return [];
  const names = tpl.peopleNames || [];
  return PEOPLE.filter((p) => names.indexOf(p.name) >= 0);
}

function planPeopleNames(tpl) {
  if (!tpl) return [];
  return uniqNames(tpl.peopleNames || []);
}

function periodPeopleNames(tpl, period) {
  if (!tpl) return [];
  const p = Number(period) || 1;
  if (p > 1) return uniqNames(tasksOfTpl(tpl.id).filter((t) => taskPeriod(t) === p).map((t) => t.name));
  return planPeopleNames(tpl);
}

function examFollowsPlan(ex) {
  return !!(ex && ex.tplId && examWindowOpen(ex) && !ex.cancelled);
}

function examRowForName(name, postFallback) {
  const p = PEOPLE.find((x) => x.name === name);
  return {
    name,
    post: (p && p.post) || postFallback || "",
    className: personClass(name),
    score: null,
    status: "未考"
  };
}

function planHeadcountForCourse(courseId) {
  const names = [];
  PLAN_TASKS.forEach((t) => {
    if (tplCourseIds(planTplById(t.tplId)).indexOf(courseId) < 0) return;
    if (names.indexOf(t.name) < 0) names.push(t.name);
  });
  return names.length;
}

function planCourseChecks(selected) {
  const set = {};
  (selected || []).forEach((id) => { set[id] = true; });
  return TEACH_COURSES.filter((c) => c.status === "已发布" || set[c.id]).map((c) =>
    `<label><input type="checkbox" data-id="${esc(c.id)}"${set[c.id] ? " checked" : ""}> ${esc(c.title)}</label>`
  ).join("");
}

function planPaperChecks(selected) {
  const set = {};
  (selected || []).forEach((id) => { set[id] = true; });
  return PAPERS.filter((p) => p.status === "已发布" || set[p.id]).map((p) =>
    `<label><input type="checkbox" data-paper="${esc(p.id)}"${set[p.id] ? " checked" : ""}> ${esc(p.title)} · ${esc(p.kind)}</label>`
  ).join("");
}

function templateCourseBoxHtml(post, locked, selected, cycleInherit) {
  if (cycleInherit) {
    const ids = competencyCourses(post);
    if (!ids.length) return `<p class="muted">请先发布本岗已开启「岗位能力评价」的计划并配置课表。</p>`;
    return ids.map((id) => {
      const on = locked || (selected && selected.indexOf(id) >= 0);
      return `<label><input type="checkbox" data-id="${esc(id)}"${on ? " checked" : ""}${locked ? " disabled" : ""}> ${esc(teachCourseTitle(id))}</label>`;
    }).join("");
  }
  return planCourseChecks(selected);
}

function templatePaperBoxHtml(post, locked, selected, cycleInherit) {
  if (cycleInherit) {
    const ids = competencyPapers(post);
    if (!ids.length) return `<p class="muted">请先在岗位能力评价计划中配置考试。</p>`;
    return ids.map((id) => {
      const p = paperById(id);
      const on = locked || (selected && selected.indexOf(id) >= 0);
      return `<label><input type="checkbox" data-paper="${esc(id)}"${on ? " checked" : ""}${locked ? " disabled" : ""}> ${esc(p ? p.title : id)}${p ? " · " + esc(p.kind) : ""}</label>`;
    }).join("");
  }
  return planPaperChecks(selected);
}

function selectedCourseIds(dlg) {
  const ids = [];
  dlg.querySelectorAll("#m-courses input[data-id]:checked").forEach((inp) => ids.push(inp.getAttribute("data-id")));
  return ids;
}

function selectedPaperIds(dlg) {
  const ids = [];
  dlg.querySelectorAll("#m-papers input[data-paper]:checked").forEach((inp) => ids.push(inp.getAttribute("data-paper")));
  return ids;
}

function taskPeriod(t) {
  return Number(t && t.period) || 1;
}

function examPeriod(ex) {
  return Number(ex && ex.period) || 1;
}

function periodLabel(n) {
  const names = ["", "一期", "二期", "三期", "四期", "五期", "六期", "七期", "八期", "九期", "十期"];
  const p = Number(n) || 1;
  return names[p] || ("第" + p + "期");
}

function tplPeriods(tplId) {
  const set = { 1: true };
  tasksOfTpl(tplId).forEach((t) => { set[taskPeriod(t)] = true; });
  return Object.keys(set).map(Number).sort((a, b) => a - b);
}

function sessionsForTplPaper(tpl, paperId, period) {
  if (!tpl || !paperId) return [];
  return EXAM_SESSIONS.filter((ex) => {
    if (ex.paperId !== paperId || ex.tplId !== tpl.id) return false;
    if (ex.cancelled || !examWindowOpen(ex)) return false;
    if (period == null) return true;
    return examPeriod(ex) === Number(period);
  });
}

function personPaperRow(tpl, paperId, name, period) {
  const list = sessionsForTplPaper(tpl, paperId, period);
  for (let i = 0; i < list.length; i += 1) {
    const row = (list[i].rows || []).find((r) => r.name === name);
    if (row) return { ex: list[i], row };
  }
  return null;
}

function personPaperPassed(tpl, paperId, name, period) {
  const hit = personPaperRow(tpl, paperId, name, period);
  if (!hit || hit.row.score == null) return false;
  const line = planPaperPassLine(tpl, paperId);
  if (hit.ex.ue) return rowPassed(hit.ex, hit.row);
  return hit.row.score >= line;
}

function paperExamStatus(tpl, paperId, name, period) {
  const sessions = sessionsForTplPaper(tpl, paperId, period);
  if (!sessions.length) return "未安排";
  const hit = personPaperRow(tpl, paperId, name, period);
  if (!hit || hit.row.score == null) return "未考";
  return personPaperPassed(tpl, paperId, name, period) ? "及格" : "不及格";
}

function paperCountsTowardDone(tpl, paperId, name, period) {
  const st = paperExamStatus(tpl, paperId, name, period);
  return st === "未安排" || st === "及格";
}

function peopleOnPost(post) {
  return PEOPLE.filter((p) => p.post === post);
}

function tasksOfTpl(tplId) {
  return PLAN_TASKS.filter((t) => t.tplId === tplId);
}

function addDaysYmd(n) {
  const d = new Date();
  d.setDate(d.getDate() + (Number(n) || 0));
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function addMonthsYmd(ymd, months) {
  const p = String(ymd || "").split("-");
  const d = new Date(Number(p[0]) || 2026, (Number(p[1]) || 1) - 1, Number(p[2]) || 1);
  d.setMonth(d.getMonth() + (Number(months) || 0));
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function ymdReached(ymd) {
  const ts = parsePlanTime(ymd + " 00:00");
  return Number.isFinite(ts) && Date.now() >= ts;
}

function refreshPlanTask(t) {
  if (t.completedAt && t.status === "已完成") return t;
  const tpl = planTplById(t.tplId);
  const ids = tplCourseIds(tpl);
  const papers = tplPaperIds(tpl);
  const period = taskPeriod(t);
  const need = ids.length;
  const coursesOk = need && (t.doneIds || []).length >= need;
  const examsOk = papers.every((id) => paperCountsTowardDone(tpl, id, t.name, period));
  const retraining = ids.some((id) => {
    const rt = openRetrain(t.name, id);
    return rt && (!rt.tplId || rt.tplId === t.tplId);
  });
  if (coursesOk && examsOk && !retraining) {
    t.status = "已完成";
    if (!t.completedAt) t.completedAt = todayYmd();
  } else if (retraining) t.status = "复训中";
  else {
    const due = parsePlanTime(t.due + " 23:59");
    if (Number.isFinite(due) && Date.now() > due) t.status = "逾期";
    else if (t.status === "已完成" || t.status === "复训中") t.status = "进行中";
  }
  return t;
}

function maybeSpawnNextPeriod(t) {
  const tpl = planTplById(t.tplId);
  if (!tpl || !planCycleOn(tpl) || t.status !== "已完成") return null;
  const period = taskPeriod(t);
  if (PLAN_TASKS.some((x) => x.tplId === t.tplId && x.name === t.name && taskPeriod(x) === period + 1)) return null;
  const months = tpl.retrainMonths || 12;
  if (!t.completedAt || !ymdReached(addMonthsYmd(t.completedAt, months))) return null;
  const person = PEOPLE.find((p) => p.name === t.name);
  const next = {
    id: "tk-" + t.tplId + "-" + encodeURIComponent(t.name) + "-p" + (period + 1),
    tplId: t.tplId,
    name: t.name,
    post: t.post,
    dept: t.dept || (person && person.dept) || "",
    due: addDaysYmd(instDueDays(tpl)),
    status: "未开始",
    doneIds: [],
    period: period + 1,
    startedAt: todayYmd()
  };
  PLAN_TASKS.push(next);
  tplCourseIds(tpl).forEach((cid) => startCourseRetrain(t.name, cid, "", "周期", tpl.id));
  refreshPlanTask(next);
  return next;
}

PLAN_TASKS.forEach((t) => { if (!t.period) t.period = 1; });
COURSE_RETRAINS.forEach(applyRetrainToPlanTasks);
attachCycleReasons();
PLAN_TASKS.forEach(refreshPlanTask);
PLAN_TASKS.slice().forEach(maybeSpawnNextPeriod);
PEOPLE.forEach(refreshPersonStatus);

function planProgress(t) {
  const tpl = planTplById(t.tplId);
  const courses = tplCourseIds(tpl);
  const papers = tplPaperIds(tpl);
  const period = taskPeriod(t);
  const scheduled = papers.filter((id) => paperExamStatus(tpl, id, t.name, period) !== "未安排");
  const need = courses.length + scheduled.length;
  const doneC = (t.doneIds || []).length;
  const doneE = scheduled.filter((id) => personPaperPassed(tpl, id, t.name, period)).length;
  return (doneC + doneE) + "/" + need;
}

function syncInheritedAnnualPlans() {}

function switchRowHtml(id, label, on) {
  return `<label class="switch-row">
    <span class="switch">
      <input type="checkbox" id="${id}"${on ? " checked" : ""}>
      <i class="switch-ui"></i>
    </span>
    ${esc(label)}
  </label>`;
}

function templateFormHtml(t) {
  const evalOn = t ? planEvalOn(t) : false;
  const cycleOn = t ? planCycleOn(t) : false;
  const posts = POST_OPTS.map((p) => `<option${t && t.post === p ? " selected" : ""}>${p}</option>`).join("");
  const cycles = ["入岗 30 天", "合格后 12 月", "专项"].map((c) => `<option${t && t.cycle === c ? " selected" : ""}>${c}</option>`).join("");
  const inheritPref = !t || t.inheritCourses !== false;
  const inheritShown = cycleOn && !evalOn;
  const post = t ? t.post : POST_OPTS[0];
  const inheritHidden = inheritShown ? "" : " is-hidden";
  const rtHidden = cycleOn ? "" : " is-hidden";
  const compHidden = evalOn ? "" : " is-hidden";
  const split = planPassMode(t) === "分项均达标";
  const remindOn = planRemindOn(t);
  const passModeOpts = ["综合达标", "分项均达标"].map((m) => `<option${planPassMode(t) === m ? " selected" : ""}>${m}</option>`).join("");
  return `<label class="field-lab">名称<input class="field" id="m-title" value="${t ? esc(t.title) : ""}" placeholder="计划名称"></label>
    <div class="plan-form-grid">
      <div class="plan-switch-row span-all">
        ${switchRowHtml("m-eval", "岗位能力评价", evalOn)}
        ${switchRowHtml("m-cycle", "周期复训", cycleOn)}
      </div>
      <label class="field-lab">岗位<select class="field" id="m-post">${posts}</select></label>
      <label class="field-lab">周期<select class="field" id="m-cycle">${cycles}</select></label>
      <label class="field-lab">完成时限（天）<input class="field" id="m-days" value="${t ? t.dueDays : 30}"></label>
      <label class="field-lab">到期提醒<select class="field" id="m-remind-on"><option value="1"${remindOn ? " selected" : ""}>开</option><option value="0"${remindOn ? "" : " selected"}>关</option></select></label>
      <label class="field-lab${remindOn ? "" : " is-hidden"}" id="m-remind-days-row">提前（天）<input class="field" id="m-remind-days" value="${t ? planRemindDaysBefore(t) : 7}"></label>
      <label class="field-lab${inheritHidden}" id="m-inherit-row">课表<select class="field" id="m-inherit">
        <option value="1"${inheritPref ? " selected" : ""}>继承岗位能力评价课表</option>
        <option value="0"${inheritPref ? "" : " selected"}>子集勾选</option>
      </select></label>
      <label class="field-lab${rtHidden}" id="m-rt-row">复训周期（月）<input class="field" id="m-rt" value="${t && t.retrainMonths != null ? t.retrainMonths : 12}"></label>
    </div>
    <div class="plan-form-grid${compHidden}" id="m-comp">
      <label class="field-lab">规则版本<input class="field" id="m-ver" value="${t && t.ver ? esc(t.ver) : "v1.0"}"></label>
    </div>
    <p class="pane-label">必修课程</p>
    <div class="people-checks" id="m-courses">${templateCourseBoxHtml(post, inheritShown && inheritPref, t && t.courseIds, inheritShown)}</div>
    <p class="pane-label">考试</p>
    <p class="muted">发布后按名单生成不限时达标考；统考请单独建场。</p>
    <div class="people-checks" id="m-papers">${templatePaperBoxHtml(post, inheritShown && inheritPref, t && t.paperIds, inheritShown)}</div>
    <p class="pane-label">达标标准</p>
    <div class="plan-form-grid" id="m-pass-std">
      <label class="field-lab">达标方式<select class="field" id="m-pass-mode">${passModeOpts}</select></label>
      <label class="field-lab${split ? " is-hidden" : ""}" id="m-pass-row">综合及格<input class="field" id="m-pass" value="${t && t.pass != null ? t.pass : 60}"></label>
      <label class="field-lab${split ? "" : " is-hidden"}" id="m-th-row">理论及格<input class="field" id="m-th" value="${t && t.theory != null ? t.theory : 60}"></label>
      <label class="field-lab${split ? "" : " is-hidden"}" id="m-sop-row">实操及格<input class="field" id="m-sop" value="${t && t.sop != null ? t.sop : 80}" placeholder="无则留空"></label>
    </div>`;
}

function syncPlanPassFields(dlg) {
  const split = dlg.querySelector("#m-pass-mode").value === "分项均达标";
  const passRow = dlg.querySelector("#m-pass-row");
  const thRow = dlg.querySelector("#m-th-row");
  const sopRow = dlg.querySelector("#m-sop-row");
  if (passRow) passRow.classList.toggle("is-hidden", split);
  if (thRow) thRow.classList.toggle("is-hidden", !split);
  if (sopRow) sopRow.classList.toggle("is-hidden", !split);
}

function bindTemplateForm(dlg, prev) {
  const syncRemindRow = () => {
    const row = dlg.querySelector("#m-remind-days-row");
    const on = dlg.querySelector("#m-remind-on") && dlg.querySelector("#m-remind-on").value === "1";
    if (row) row.classList.toggle("is-hidden", !on);
  };
  const refresh = () => {
    const evalOn = dlg.querySelector("#m-eval").checked;
    const cycleOn = dlg.querySelector("#m-cycle").checked;
    const post = dlg.querySelector("#m-post").value;
    const cycleInherit = cycleOn && !evalOn;
    const inheritEl = dlg.querySelector("#m-inherit");
    const inherit = cycleInherit && inheritEl && inheritEl.value === "1";
    const comp = dlg.querySelector("#m-comp");
    const inheritRow = dlg.querySelector("#m-inherit-row");
    const rtRow = dlg.querySelector("#m-rt-row");
    if (comp) comp.classList.toggle("is-hidden", !evalOn);
    if (inheritRow) inheritRow.classList.toggle("is-hidden", !cycleInherit);
    if (rtRow) rtRow.classList.toggle("is-hidden", !cycleOn);
    let locked = false;
    let selected = prev && prev.courseIds ? prev.courseIds.slice() : [];
    let papers = prev && prev.paperIds ? prev.paperIds.slice() : [];
    if (cycleInherit) {
      locked = inherit;
      if (inherit) {
        selected = competencyCourses(post);
        papers = competencyPapers(post);
      } else if (!prev || prev.post !== post || !planCycleOn(prev) || planEvalOn(prev)) {
        selected = competencyCourses(post);
        papers = competencyPapers(post);
      }
    } else if (evalOn && (!prev || prev.post !== post || !planEvalOn(prev))) {
      const base = competencyCourses(post);
      if (base.length) selected = base;
      const baseP = competencyPapers(post);
      if (baseP.length) papers = baseP;
    }
    dlg.querySelector("#m-courses").innerHTML = templateCourseBoxHtml(post, locked, selected, cycleInherit);
    dlg.querySelector("#m-papers").innerHTML = templatePaperBoxHtml(post, locked, papers, cycleInherit);
    syncRemindRow();
  };
  const remindSel = dlg.querySelector("#m-remind-on");
  if (remindSel) remindSel.onchange = syncRemindRow;
  dlg.querySelector("#m-eval").onchange = refresh;
  dlg.querySelector("#m-cycle").onchange = refresh;
  dlg.querySelector("#m-post").onchange = refresh;
  const inheritEl = dlg.querySelector("#m-inherit");
  if (inheritEl) inheritEl.onchange = refresh;
  dlg.querySelector("#m-pass-mode").onchange = () => syncPlanPassFields(dlg);
}

function collectTemplate(dlg, prev) {
  const title = dlg.querySelector("#m-title").value.trim();
  const post = dlg.querySelector("#m-post").value;
  const evalOn = dlg.querySelector("#m-eval").checked;
  const cycleOn = dlg.querySelector("#m-cycle").checked;
  const cycleInherit = cycleOn && !evalOn;
  let inheritCourses = false;
  let courseIds = selectedCourseIds(dlg);
  if (cycleInherit) {
    inheritCourses = dlg.querySelector("#m-inherit").value === "1";
    if (inheritCourses) courseIds = competencyCourses(post);
  }
  let paperIds = selectedPaperIds(dlg);
  if (cycleInherit && inheritCourses) paperIds = competencyPapers(post);
  if (!title || !courseIds.length) return null;
  let peopleNames = prev && prev.peopleNames ? prev.peopleNames.slice() : peopleOnPost(post).map((p) => p.name);
  if (!prev || prev.post !== post) peopleNames = peopleOnPost(post).map((p) => p.name);
  else peopleNames = peopleNames.filter((n) => PEOPLE.some((p) => p.name === n && p.post === post));
  const passMode = dlg.querySelector("#m-pass-mode").value || "分项均达标";
  const base = {
    id: prev ? prev.id : "tpl-" + Date.now(),
    title,
    evalOn,
    cycleOn,
    post,
    cycle: dlg.querySelector("#m-cycle").value,
    dueDays: Number(dlg.querySelector("#m-days").value) || 30,
    remindOn: dlg.querySelector("#m-remind-on").value === "1",
    remindDaysBefore: Number(dlg.querySelector("#m-remind-days").value) || 7,
    inheritCourses,
    courseIds,
    paperIds,
    passMode,
    peopleNames,
    status: prev ? prev.status : "草稿"
  };
  if (passMode === "分项均达标") {
    const sopRaw = dlg.querySelector("#m-sop").value.trim();
    const sop = sopRaw === "" ? null : Number(sopRaw);
    base.theory = Number(dlg.querySelector("#m-th").value) || 60;
    base.sop = Number.isFinite(sop) ? sop : null;
  } else {
    base.pass = Number(dlg.querySelector("#m-pass").value) || 60;
  }
  if (evalOn) {
    base.ver = dlg.querySelector("#m-ver").value.trim() || "v1.0";
  }
  if (cycleOn) {
    base.retrainMonths = Number(dlg.querySelector("#m-rt").value) || 12;
  }
  return base;
}

function openTemplateModal(prev) {
  openModal({
    title: prev ? "编辑计划批次" : "新建计划批次",
    klass: "modal-plan",
    body: templateFormHtml(prev),
    bind: (dlg) => bindTemplateForm(dlg, prev),
    onOk: (dlg) => {
      const next = collectTemplate(dlg, prev);
      if (!next) return false;
      if (prev) {
        Object.assign(prev, next);
        delete prev.planType;
        if (!next.evalOn) delete prev.ver;
        if (!next.cycleOn) delete prev.retrainMonths;
        if (next.passMode === "分项均达标") delete prev.pass;
        else {
          delete prev.theory;
          delete prev.sop;
        }
      } else PLAN_TEMPLATES.unshift(next);
      if (planEvalOn(next) && next.status === "已发布") syncInheritedAnnualPlans(next);
      if (next.status === "已发布") ensurePlanExamSessions(next);
      render();
    }
  });
}

function generatePlanTasks(tpl) {
  let n = 0;
  tplPeople(tpl).forEach((p) => {
    if (PLAN_TASKS.some((t) => t.tplId === tpl.id && t.name === p.name && taskPeriod(t) === 1)) return;
    PLAN_TASKS.push({
      id: "tk-" + Date.now() + "-" + n,
      tplId: tpl.id,
      name: p.name,
      post: p.post,
      dept: p.dept,
      due: addDaysYmd(instDueDays(tpl)),
      status: "未开始",
      period: 1,
      doneIds: []
    });
    n += 1;
  });
  PLAN_TASKS.forEach(refreshPlanTask);
  return n;
}

function syncExamRosterToPlan(ex, tpl, period) {
  if (!ex || !tpl) return;
  const names = periodPeopleNames(tpl, period);
  const keep = {};
  (ex.rows || []).forEach((r) => { keep[r.name] = r; });
  const next = names.map((name) => keep[name] || examRowForName(name, tpl.post));
  (ex.rows || []).forEach((r) => {
    if (r.score != null && names.indexOf(r.name) < 0) next.push(r);
  });
  ex.rows = next;
  ex.n = next.length;
  refreshSessionStatus(ex);
}

function newPlanOpenExam(tpl, paper, period) {
  const p = Number(period) || 1;
  const names = periodPeopleNames(tpl, p);
  const sess = {
    id: "ex-plan-" + tpl.id + "-" + paper.id + "-p" + p,
    title: paper.title.replace(/试卷$|卷$/, "") + "达标考" + (p > 1 ? " · " + periodLabel(p) : ""),
    kind: paper.kind,
    course: paper.course || "",
    courseId: paper.courseId || "",
    paperId: paper.id,
    paperTitle: paper.title,
    assemble: "固定试卷",
    start: "",
    end: "",
    when: "",
    windowMode: "open",
    retrain: !!paper.courseId,
    posts: tpl.post,
    tplId: tpl.id,
    period: p,
    n: names.length,
    attempts: 1,
    makeup: true,
    makeupN: 1,
    ue: false,
    status: "考试中",
    pass: paper.pass,
    minutes: paper.minutes,
    snapshot: null,
    rows: names.map((name) => examRowForName(name, tpl.post))
  };
  refreshSessionStatus(sess);
  EXAM_SESSIONS.push(sess);
  return sess;
}

function ensurePlanExamSessions(tpl) {
  if (!tpl) return;
  if (tpl.status && ["草稿", "待发布", "已结束", "已归档", "停用"].indexOf(tpl.status) >= 0) return;
  const periods = tplPeriods(tpl.id);
  tplPaperIds(tpl).forEach((pid) => {
    const paper = paperById(pid);
    if (!paper) return;
    periods.forEach((period) => {
      if (period > 1 && !periodPeopleNames(tpl, period).length) return;
      const list = sessionsForTplPaper(tpl, pid, period);
      if (list.length) list.forEach((ex) => syncExamRosterToPlan(ex, tpl, period));
      else newPlanOpenExam(tpl, paper, period);
    });
  });
}

function publishPlan(tpl) {
  if (!tplPeople(tpl).length) {
    openPlanPeopleModal(tpl, () => {
      if (!tplPeople(tpl).length) return;
      publishPlan(tpl);
    });
    return;
  }
  tpl.status = "已发布";
  if (planEvalOn(tpl)) syncInheritedAnnualPlans(tpl);
  generatePlanTasks(tpl);
  ensurePlanExamSessions(tpl);
  pushAudit("培训计划", "发布计划", tpl.title);
  render();
}

function selectedPeopleNames(dlg) {
  const names = [];
  dlg.querySelectorAll(".people-checks input[data-name]:checked").forEach((inp) => names.push(inp.getAttribute("data-name")));
  return names;
}

function openPlanPeopleModal(tpl, after) {
  openModal({
    title: "计划人员",
    klass: "modal-plan",
    body: `<div class="people-checks">${peopleCheckHtml(tpl.peopleNames || [], peopleOnPost(tpl.post))}</div>`,
    onOk: (dlg) => {
      tpl.peopleNames = selectedPeopleNames(dlg);
      if (tpl.status === "已发布") {
        generatePlanTasks(tpl);
        ensurePlanExamSessions(tpl);
      }
      if (after) after();
      else render();
    }
  });
}

function tplOverdueCount(t) {
  return tasksOfTpl(t.id).filter((x) => {
    refreshPlanTask(x);
    return x.status === "逾期";
  }).length;
}

function tplListRow(t) {
  const overdue = tplOverdueCount(t);
  const overCell = overdue
    ? `<a class="btn-link num" href="#/admin/plan/${t.id}">${overdue}</a>`
    : `<span class="num">0</span>`;
  return `<tr>
    <td>${esc(t.title)}</td>
    <td>${planFlagsTags(t)}</td>
    <td>${esc(t.post)}</td>
    <td>${esc(t.cycle)}</td>
    <td>${esc(courseNames(tplCourseIds(t)))}</td>
    <td class="col-now">${esc(paperKinds(tplPaperIds(t)))}</td>
    <td class="num col-now">${esc(planPassShort(t))}</td>
    <td class="num">${tplPeople(t).length}</td>
    <td>${overCell}</td>
    <td>${statusTag(t.status)}</td>
    <td class="col-act"><a class="btn btn-sm" href="#/admin/plan/${t.id}">详情</a></td>
  </tr>`;
}

function paintTplList(vals) {
  const ptype = vals["f-type"];
  const post = vals["f-post"];
  const status = vals["f-status"];
  const over = vals["f-over"];
  const kw = vals["f-q"];
  const list = PLAN_TEMPLATES.filter((t) => {
    if (!hitAll(ptype) && !planMatchesFlag(t, ptype)) return false;
    if (!hitAll(post) && t.post !== post) return false;
    if (!hitAll(status) && t.status !== status) return false;
    if (over === "有逾期" && !tplOverdueCount(t)) return false;
    return hitKw(kw, [t.title, t.post, t.cycle, planFlagsLabel(t), courseNames(tplCourseIds(t)), paperNames(tplPaperIds(t)), planPassLabel(t)]);
  });
  const body = document.getElementById("tpl-body");
  if (body) body.innerHTML = list.length ? list.map(tplListRow).join("") : emptyRow(11);
}

function pagePlan() {
  const overSel = parseHash().q.overdue === "1" ? "有逾期" : "";
  shell("plan", crumb(["培训计划"]), `
    ${filterBar(
      filterSelect("f-type", "开关", PLAN_FLAG_OPTS) +
      filterSelect("f-post", "岗位", uniqVals(PLAN_TEMPLATES, "post")) +
      filterSelect("f-status", "状态", uniqVals(PLAN_TEMPLATES, "status")) +
      filterSelect("f-over", "逾期", ["有逾期"], overSel) +
      filterSearch("f-q", "名称", "计划名称"),
      `<button type="button" class="btn btn-primary" id="add-tpl">新建</button>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>名称</th><th>开关</th><th>岗位</th><th>周期</th><th>必修课</th><th>考试</th><th>达标</th><th>计划人员</th><th>逾期</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody id="tpl-body">${PLAN_TEMPLATES.map(tplListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(["f-type", "f-post", "f-status", "f-over", "f-q"], paintTplList);
  if (overSel) paintTplList({ "f-type": "全部", "f-post": "全部", "f-status": "全部", "f-over": overSel, "f-q": "" });
  document.getElementById("add-tpl").onclick = () => openTemplateModal();
}

function pagePlanTemplate(id) {
  const t = planTplById(id);
  if (!t) return go("#/admin/plan");
  const periods = tplPeriods(t.id);
  const qPeriod = Number((parseHash().q || {}).period) || 1;
  const period = periods.indexOf(qPeriod) >= 0 ? qPeriod : 1;
  const allTasks = tasksOfTpl(t.id);
  const tasks = allTasks.filter((x) => taskPeriod(x) === period).slice().sort((a, b) => Number(b.status === "逾期") - Number(a.status === "逾期"));
  const overdueN = tasks.filter((x) => x.status === "逾期").length;
  const courseSource = planCycleOn(t) && !planEvalOn(t) && t.inheritCourses !== false
    ? "继承岗位能力评价课表"
    : planEvalOn(t) ? "岗位能力评价课表" : "计划自选课表";
  const papers = tplPaperIds(t);
  const coverNames = periodPeopleNames(t, period);
  const examRows = papers.map((pid) => {
    const p = paperById(pid);
    const sess = sessionsForTplPaper(t, pid, period)[0];
    const cover = sess ? coverNames.filter((n) => (sess.rows || []).some((r) => r.name === n)).length : 0;
    const miss = sess && cover < coverNames.length;
    return `<tr>
      <td>${esc(p ? p.title : pid)}</td>
      <td>${esc(p ? p.kind : "—")}</td>
      <td class="num">${planPaperPassLine(t, pid)}</td>
      <td>${sess ? statusTag(examOpenKind(sess)) : "—"}</td>
      <td>${sess ? `<a class="btn-link" href="#/teach/review/${sess.id}">${esc(sess.title)}</a>` : `<span class="muted">未安排</span>`}</td>
      <td class="num">${sess ? cover + " / " + coverNames.length : "—"}${miss ? " " + statusTag("名单未齐") : ""}</td>
    </tr>`;
  }).join("");
  const periodTabs = periods.length > 1
    ? `<nav class="board-tabs" aria-label="计划期次">${periods.map((p) => {
      const href = "#/admin/plan/" + t.id + (p > 1 ? "?period=" + p : "");
      return `<a class="board-tab${p === period ? " is-active" : ""}" href="${href}">${periodLabel(p)}</a>`;
    }).join("")}</nav>`
    : "";
  const compMeta = (planEvalOn(t) ? `
      <dt>规则版本</dt><dd class="num">${esc(t.ver || "—")}</dd>` : "")
    + (planCycleOn(t) ? `
      <dt>复训周期</dt><dd class="num">${t.retrainMonths != null ? t.retrainMonths + " 月" : "—"}</dd>` : "");
  shell("plan", crumb(["培训计划", t.title]), `
    <div class="page-head">
      <div><h2 class="course-focus-title">${esc(t.title)}</h2></div>
      <div>
        ${planFlagsTags(t)}
        ${statusTag(t.status)}
        ${t.status === "已发布" ? "" : `<button type="button" class="btn btn-primary" id="pub-tpl">发布</button>`}
        <button type="button" class="btn" id="edit-tpl">编辑</button>
        <a class="btn" href="#/admin/plan">返回</a>
      </div>
    </div>
    ${periodTabs}
    <dl class="meta-list meta-list--plan">
      <dt>名称</dt><dd>${esc(t.title)}</dd>
      <dt>岗位能力评价</dt><dd>${planEvalOn(t) ? "开" : "关"}</dd>
      <dt>周期复训</dt><dd>${planCycleOn(t) ? "开" : "关"}</dd>
      <dt>岗位</dt><dd>${esc(t.post)}</dd>
      <dt>周期</dt><dd>${esc(t.cycle)}</dd>
      <dt>完成时限</dt><dd class="num">${t.dueDays} 天</dd>
      <dt>到期提醒</dt><dd class="num">${esc(planRemindLabel(t))}</dd>
      <dt>课表</dt><dd>${courseSource}</dd>
      <dt>必修课</dt><dd>${esc(courseNames(tplCourseIds(t)))}</dd>
      <dt>考试</dt><dd>${esc(paperNames(papers))}</dd>
      <dt>达标标准</dt><dd>${esc(planPassLabel(t))}</dd>
      ${compMeta}
      <dt>计划人员</dt><dd class="num">${tplPeople(t).length} 人 · <button type="button" class="btn-link" id="edit-people">编辑名单</button></dd>
      <dt>逾期</dt><dd class="num">${overdueN}</dd>
    </dl>
    ${(() => {
      const people = tplPeople(t);
      const taskByName = {};
      tasks.forEach((tk) => { taskByName[tk.name] = tk; });
      const extra = tasks.filter((tk) => !people.some((p) => p.name === tk.name));
      const roster = period === 1
        ? people.map((p) => ({ p, tk: taskByName[p.name] })).concat(extra.map((tk) => ({ p: null, tk })))
        : tasks.map((tk) => ({ p: people.find((x) => x.name === tk.name) || { name: tk.name, dept: tk.dept }, tk }));
      const rows = roster.map(({ p, tk }) => {
        if (tk) {
          return `<tr>
        <td>${esc(tk.name)}</td>
        <td>${esc((p && p.dept) || tk.dept || "—")}</td>
        <td class="num">${planProgress(tk)}</td>
        <td class="num">${esc(tk.due)}</td>
        <td>${statusTag(tk.status)}</td>
        <td class="col-act"><a class="btn-link" href="#/admin/plan/tasks/${tk.id}">详情</a></td>
      </tr>`;
        }
        return `<tr>
        <td>${esc(p.name)}</td>
        <td>${esc(p.dept)}</td>
        <td class="num">—</td>
        <td class="num">—</td>
        <td>${statusTag("未下发")}</td>
        <td class="col-act"><span class="muted">—</span></td>
      </tr>`;
      });
      const body = rows.length ? rows.join("") : emptyRow(6);
      const entered = period === 1 ? "" : `<span class="muted-count">已进入 ${tasks.length} / ${people.length}</span>`;
      return `<div class="pane-label-row" style="margin-top:16px"><p class="pane-label">考试</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>考试</th><th>类型</th><th>及格线</th><th>开考</th><th>达标考</th><th>覆盖</th></tr></thead>
      <tbody>${examRows || emptyRow(6)}</tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px">
      <p class="pane-label">人员进度</p>
      ${entered}
      ${overdueN ? statusTag("逾期") : ""}
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>人员</th><th>部门</th><th>进度</th><th>到期</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody>${body}</tbody>
    </table></div>`;
    })()}`);
  const edit = document.getElementById("edit-tpl");
  if (edit) edit.onclick = () => openTemplateModal(t);
  const people = document.getElementById("edit-people");
  if (people) people.onclick = () => openPlanPeopleModal(t);
  const pub = document.getElementById("pub-tpl");
  if (pub) pub.onclick = () => publishPlan(t);
}

function pagePlanTask(id) {
  const t = planTaskById(id);
  if (!t) return go("#/admin/plan");
  refreshPlanTask(t);
  const tpl = planTplById(t.tplId);
  const back = tpl ? "#/admin/plan/" + tpl.id + (taskPeriod(t) > 1 ? "?period=" + taskPeriod(t) : "") : "#/admin/plan";
  const ids = tplCourseIds(tpl);
  const papers = tplPaperIds(tpl);
  const rows = ids.map((cid) => {
    const rt = t.status === "已完成" ? null : openRetrain(t.name, cid);
    const scoped = rt && (!rt.tplId || rt.tplId === t.tplId) ? rt : null;
    const done = (t.doneIds || []).indexOf(cid) >= 0;
    const st = scoped ? "复训中" : (done ? "已完成" : "未开始");
    const extra = scoped
      ? ((scoped.reasons || []).length ? ` <span class="muted">${esc(scoped.reasons.join("、"))}</span>` : "") + (scoped.round > 1 ? ` <span class="muted num">第${scoped.round}轮</span>` : "")
      : "";
    return `<tr><td>${esc(teachCourseTitle(cid))}</td><td>${statusTag(st)}${extra}</td></tr>`;
  }).join("");
  const examRows = papers.map((pid) => {
    const p = paperById(pid);
    const hit = personPaperRow(tpl, pid, t.name, taskPeriod(t));
    const st = paperExamStatus(tpl, pid, t.name, taskPeriod(t));
    const score = hit && hit.row.score != null ? hit.row.score : "—";
    return `<tr>
      <td>${esc(p ? p.title : pid)}</td>
      <td>${esc(p ? p.kind : "—")}</td>
      <td class="num">${planPaperPassLine(tpl, pid)}</td>
      <td class="num">${score}</td>
      <td>${statusTag(st)}</td>
    </tr>`;
  }).join("");
  shell("plan", crumb(["培训计划", tpl ? tpl.title : "计划", t.name]), `
    <div class="page-head">
      <div><h2 class="course-focus-title">${esc(t.name)}</h2></div>
      <div>
        ${planCycleOn(tpl) ? statusTag(periodLabel(taskPeriod(t))) : ""}
        ${statusTag(t.status)}
        <a class="btn" href="${back}">返回</a>
      </div>
    </div>
    <dl class="meta-list meta-list--plan">
      <dt>人员</dt><dd>${esc(t.name)}</dd>
      <dt>岗位</dt><dd>${esc(t.post)}</dd>
      <dt>部门</dt><dd>${esc(t.dept)}</dd>
      <dt>计划</dt><dd>${esc(tpl ? tpl.title : "—")}</dd>
      <dt>期次</dt><dd>${esc(periodLabel(taskPeriod(t)))}</dd>
      <dt>周期</dt><dd>${esc(tpl ? tpl.cycle : "—")}</dd>
      <dt>进度</dt><dd class="num">${planProgress(t)}</dd>
      <dt>达标标准</dt><dd>${esc(tpl ? planPassLabel(tpl) : "—")}</dd>
      <dt>到期</dt><dd class="num">${esc(t.due)}</dd>
    </dl>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">必修课</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>课程</th><th>状态</th></tr></thead>
      <tbody>${rows || emptyRow(2)}</tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">考试</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>考试</th><th>类型</th><th>及格线</th><th>成绩</th><th>状态</th></tr></thead>
      <tbody>${examRows || emptyRow(5)}</tbody>
    </table></div>`);
}

function deptNames() {
  return ORG_DEPTS.filter((d) => d.status !== "禁用").map((d) => d.name);
}

function postNames() {
  return ORG_POSTS.filter((p) => p.status !== "禁用").map((p) => p.name);
}

function groupNames() {
  return ORG_GROUPS.filter((g) => g.status !== "禁用").map((g) => g.name);
}

function roleNames() {
  return SYS_ROLES.filter((r) => r.status !== "禁用").map((r) => r.name);
}

function syncPostOpts() {
  const names = postNames();
  if (names.length) POST_OPTS.splice(0, POST_OPTS.length, ...names);
  const d = SYS_DICTS.find((x) => x.id === "d-post");
  if (d) d.items = names.slice();
}

function optionList(values, selected, emptyLabel) {
  const first = emptyLabel != null ? `<option value="">${esc(emptyLabel)}</option>` : "";
  return first + (values || []).map((v) => `<option${v === selected ? " selected" : ""}>${esc(v)}</option>`).join("");
}

function assignPersonGroup(name, nextGroup) {
  ORG_GROUPS.forEach((g) => {
    g.names = (g.names || []).filter((n) => n !== name);
  });
  const g = ORG_GROUPS.find((x) => x.name === nextGroup);
  if (g && (g.names || []).indexOf(name) < 0) {
    g.names = g.names || [];
    g.names.push(name);
  }
}

function personListRow(p) {
  return `<tr>
    <td>${esc(p.name)}</td>
    <td class="num">${esc(p.account || "—")}</td>
    <td>${esc(p.dept)}</td>
    <td>${esc(p.post)}</td>
    <td>${esc(p.role || "学员")}</td>
    <td>${esc(p.group || "—")}</td>
    <td>${statusTag(p.enabled || "启用")}</td>
    <td>${statusTag(p.status)}</td>
    <td class="col-act">
      <button type="button" class="btn-link edit-person" data-name="${esc(p.name)}">编辑</button>
      <a class="btn-link" href="#/admin/people/who/${encodeURIComponent(p.name)}">档案</a>
    </td>
  </tr>`;
}

function filterPeople(vals) {
  const post = vals["f-post"];
  const dept = vals["f-dept"];
  const role = vals["f-role"];
  const group = vals["f-group"];
  const status = vals["f-status"];
  const kw = vals["f-q"];
  return PEOPLE.filter((p) => {
    if (!hitAll(post) && p.post !== post) return false;
    if (!hitAll(dept) && p.dept !== dept) return false;
    if (!hitAll(role) && (p.role || "学员") !== role) return false;
    if (!hitAll(group) && (p.group || "") !== group) return false;
    if (!hitAll(status) && p.status !== status) return false;
    return hitKw(kw, [p.name, p.post, p.dept, p.account, p.role, p.group]);
  });
}

function paintPersonList(vals) {
  const list = filterPeople(vals);
  const body = document.getElementById("people-body");
  if (body) body.innerHTML = list.length ? list.map(personListRow).join("") : emptyRow(9);
  bindPersonEdits();
}

function bindPersonEdits() {
  document.querySelectorAll(".edit-person").forEach((btn) => {
    btn.onclick = () => {
      const p = PEOPLE.find((x) => x.name === btn.getAttribute("data-name"));
      if (p) openPersonModal(p);
    };
  });
}

function openPersonModal(prev) {
  const p = prev || {};
  openModal({
    title: prev ? "编辑人员" : "新建人员",
    klass: "modal-plan",
    body: `<label class="field-lab">姓名<input class="field" id="m-name" value="${esc(p.name || "")}" ${prev ? "readonly" : ""}></label>
      <div class="plan-form-grid">
        <label class="field-lab">账号<input class="field" id="m-account" value="${esc(p.account || "")}"></label>
        <label class="field-lab">角色<select class="field" id="m-role">${optionList(roleNames(), p.role || "学员")}</select></label>
        <label class="field-lab">部门<select class="field" id="m-dept">${optionList(deptNames(), p.dept)}</select></label>
        <label class="field-lab">岗位<select class="field" id="m-post">${optionList(postNames(), p.post)}</select></label>
        <label class="field-lab">分组<select class="field" id="m-group">${optionList(groupNames(), p.group || "", "无")}</select></label>
        <label class="field-lab">状态<select class="field" id="m-on"><option${(p.enabled || "启用") === "启用" ? " selected" : ""}>启用</option><option${p.enabled === "禁用" ? " selected" : ""}>禁用</option></select></label>
      </div>`,
    onOk: (dlg) => {
      const name = dlg.querySelector("#m-name").value.trim();
      if (!name) return false;
      if (!prev && PEOPLE.some((x) => x.name === name)) return false;
      const next = {
        name,
        account: dlg.querySelector("#m-account").value.trim(),
        role: dlg.querySelector("#m-role").value,
        dept: dlg.querySelector("#m-dept").value,
        post: dlg.querySelector("#m-post").value,
        group: dlg.querySelector("#m-group").value,
        enabled: dlg.querySelector("#m-on").value
      };
      if (prev) {
        Object.assign(prev, next);
      } else {
        PEOPLE.push(Object.assign({ learn: "0/0", exam: "—", sop: "—", status: "待达标" }, next));
      }
      ensureDept(next.dept);
      ensurePost(next.post, next.dept);
      assignPersonGroup(name, next.group);
      pushAudit("系统管理", prev ? "编辑人员" : "新建人员", name);
      render();
    }
  });
}

function openImportPeople() {
  openModal({
    title: "批量导入",
    klass: "modal-plan",
    ok: "导入",
    body: `<p class="pane-label">每行：姓名,部门,岗位,账号（账号可空）</p>
      <textarea class="field" id="m-import" rows="8" placeholder="如&#10;李工,机电部,机修,li">穆萨二,机电部,机修,musa2
萨米,选矿厂,设备操作,sami</textarea>`,
    onOk: (dlg) => {
      const lines = String(dlg.querySelector("#m-import").value || "").split(/\n+/);
      let n = 0;
      lines.forEach((line) => {
        const bits = line.split(/[,，\t]/).map((s) => s.trim()).filter(Boolean);
        if (bits.length < 3) return;
        const name = bits[0];
        if (PEOPLE.some((p) => p.name === name)) return;
        const dept = bits[1];
        const post = bits[2];
        const account = bits[3] || "";
        PEOPLE.push({
          name, account, dept, post, role: "学员", group: "", enabled: "启用",
          learn: "0/0", exam: "—", sop: "—", status: "待达标"
        });
        ensureDept(dept);
        ensurePost(post, dept);
        n += 1;
      });
      if (!n) return false;
      pushAudit("系统管理", "批量导入", n + " 人");
      render();
    }
  });
}

function currentFilterVals(ids) {
  const vals = {};
  ids.forEach((id) => {
    const el = document.getElementById(id);
    vals[id] = el ? String(el.value || "").trim() : "";
  });
  return vals;
}

function exportPeopleModal(list) {
  openModal({
    title: "导出名单",
    body: `<p>当前筛选 <b class="num">${list.length}</b> 人，将导出达标与待补训名单。演示不下载文件。</p>
      <div class="table-wrap" style="max-height:220px;margin-top:10px"><table>
        <thead><tr><th>人员</th><th>岗位</th><th>状态</th></tr></thead>
        <tbody>${list.length ? list.map((p) => `<tr><td>${esc(p.name)}</td><td>${esc(p.post)}</td><td>${statusTag(p.status)}</td></tr>`).join("") : emptyRow(3)}</tbody>
      </table></div>`,
    ok: "确认导出",
    onOk: () => { pushAudit("系统管理", "导出名单", list.length + " 人"); }
  });
}

function pagePeople() {
  const q = parseHash().q;
  const statusSel = q.status || "";
  const postSel = q.post || "";
  const ids = ["f-post", "f-dept", "f-role", "f-group", "f-status", "f-q"];
  shell("sys", crumb(["系统管理", "人员档案"]), `
    ${filterBar(
      filterSelect("f-post", "岗位", postNames(), postSel) +
      filterSelect("f-dept", "部门", deptNames()) +
      filterSelect("f-role", "角色", roleNames()) +
      filterSelect("f-group", "分组", groupNames()) +
      filterSelect("f-status", "培训状态", uniqVals(PEOPLE, "status"), statusSel) +
      filterSearch("f-q", "人员", "姓名 / 账号 / 部门"),
      `<button type="button" class="btn" id="import-people">批量导入</button>
       <button type="button" class="btn" id="export-demo">导出</button>
       <button type="button" class="btn btn-primary" id="add-person">新建</button>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>人员</th><th>账号</th><th>部门</th><th>岗位</th><th>角色</th><th>分组</th><th>状态</th><th>培训</th><th class="col-act">操作</th></tr></thead>
      <tbody id="people-body">${PEOPLE.map(personListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(ids, paintPersonList);
  bindPersonEdits();
  if (statusSel || postSel) {
    paintPersonList({
      "f-post": postSel || "全部",
      "f-dept": "全部",
      "f-role": "全部",
      "f-group": "全部",
      "f-status": statusSel || "全部",
      "f-q": ""
    });
  }
  document.getElementById("add-person").onclick = () => openPersonModal();
  document.getElementById("import-people").onclick = openImportPeople;
  document.getElementById("export-demo").onclick = () => exportPeopleModal(filterPeople(currentFilterVals(ids)));
}

function statusSelectHtml(cur) {
  const st = cur === "禁用" ? "禁用" : "启用";
  return `<option${st === "启用" ? " selected" : ""}>启用</option><option${st === "禁用" ? " selected" : ""}>禁用</option>`;
}

function ensureDept(name) {
  if (!name || ORG_DEPTS.some((d) => d.name === name)) return;
  ORG_DEPTS.push({ id: "dept-" + Date.now(), name, code: "", lead: "", status: "启用" });
}

function ensurePost(name, dept) {
  if (!name || ORG_POSTS.some((p) => p.name === name)) return;
  ORG_POSTS.push({ id: "post-" + Date.now(), name, dept: dept || "", status: "启用" });
  syncPostOpts();
}

function renameDept(oldName, newName) {
  if (!oldName || oldName === newName) return;
  PEOPLE.forEach((p) => { if (p.dept === oldName) p.dept = newName; });
  ORG_POSTS.forEach((p) => { if (p.dept === oldName) p.dept = newName; });
}

function renamePost(oldName, newName) {
  if (!oldName || oldName === newName) return;
  PEOPLE.forEach((p) => { if (p.post === oldName) p.post = newName; });
  ORG_GROUPS.forEach((g) => { if (g.post === oldName) g.post = newName; });
}

function renameGroup(oldName, newName) {
  if (!oldName || oldName === newName) return;
  PEOPLE.forEach((p) => { if (p.group === oldName) p.group = newName; });
}

function applyGroupMembers(g, names) {
  const set = {};
  (names || []).forEach((n) => { set[n] = true; });
  PEOPLE.forEach((p) => {
    if (set[p.name]) p.group = g.name;
    else if (p.group === g.name) p.group = "";
  });
  g.names = (names || []).slice();
}

function peopleInDept(name) {
  return PEOPLE.filter((p) => p.dept === name).length;
}

function peopleInPost(name) {
  return PEOPLE.filter((p) => p.post === name).length;
}

function openDeptModal(prev) {
  const d = prev || {};
  openModal({
    title: prev ? "编辑部门" : "新建部门",
    body: `<label class="field-lab">名称<input class="field" id="m-name" value="${esc(d.name || "")}"></label>
      <div class="plan-form-grid">
        <label class="field-lab">编码<input class="field" id="m-code" value="${esc(d.code || "")}"></label>
        <label class="field-lab">负责人<input class="field" id="m-lead" value="${esc(d.lead || "")}"></label>
        <label class="field-lab">状态<select class="field" id="m-on">${statusSelectHtml(d.status)}</select></label>
      </div>`,
    onOk: (dlg) => {
      const name = dlg.querySelector("#m-name").value.trim();
      if (!name) return false;
      if (ORG_DEPTS.some((x) => x.name === name && x !== prev)) return false;
      const next = {
        name,
        code: dlg.querySelector("#m-code").value.trim(),
        lead: dlg.querySelector("#m-lead").value.trim(),
        status: dlg.querySelector("#m-on").value
      };
      if (prev) {
        const old = prev.name;
        Object.assign(prev, next);
        renameDept(old, name);
      } else {
        ORG_DEPTS.push(Object.assign({ id: "dept-" + Date.now() }, next));
      }
      pushAudit("系统管理", prev ? "编辑部门" : "新建部门", name);
      render();
    }
  });
}

function openPostModal(prev) {
  const p = prev || {};
  openModal({
    title: prev ? "编辑岗位" : "新建岗位",
    body: `<label class="field-lab">名称<input class="field" id="m-name" value="${esc(p.name || "")}"></label>
      <div class="plan-form-grid">
        <label class="field-lab">部门<select class="field" id="m-dept">${optionList(deptNames(), p.dept)}</select></label>
        <label class="field-lab">状态<select class="field" id="m-on">${statusSelectHtml(p.status)}</select></label>
      </div>`,
    onOk: (dlg) => {
      const name = dlg.querySelector("#m-name").value.trim();
      if (!name) return false;
      if (ORG_POSTS.some((x) => x.name === name && x !== prev)) return false;
      const next = {
        name,
        dept: dlg.querySelector("#m-dept").value,
        status: dlg.querySelector("#m-on").value
      };
      if (prev) {
        const old = prev.name;
        Object.assign(prev, next);
        renamePost(old, name);
      } else {
        ORG_POSTS.push(Object.assign({ id: "post-" + Date.now() }, next));
      }
      syncPostOpts();
      pushAudit("系统管理", prev ? "编辑岗位" : "新建岗位", name);
      render();
    }
  });
}

function openGroupModal(prev) {
  const g = prev || {};
  const post = g.post || "";
  const pool = post ? PEOPLE.filter((p) => p.post === post) : PEOPLE;
  openModal({
    title: prev ? "编辑分组" : "新建分组",
    klass: "modal-plan",
    body: `<label class="field-lab">名称<input class="field" id="m-name" value="${esc(g.name || "")}"></label>
      <div class="plan-form-grid">
        <label class="field-lab">岗位<select class="field" id="m-post">${optionList(postNames(), post, "全部")}</select></label>
        <label class="field-lab">状态<select class="field" id="m-on">${statusSelectHtml(g.status)}</select></label>
      </div>
      <p class="pane-label">成员</p>
      <div class="people-checks" id="m-people">${peopleCheckHtml(g.names || [], pool)}</div>`,
    bind: (dlg) => {
      dlg.querySelector("#m-post").onchange = () => {
        const nextPost = dlg.querySelector("#m-post").value;
        const keep = selectedPeopleNames(dlg);
        const nextPool = nextPost ? PEOPLE.filter((p) => p.post === nextPost) : PEOPLE;
        dlg.querySelector("#m-people").innerHTML = peopleCheckHtml(keep, nextPool);
      };
    },
    onOk: (dlg) => {
      const name = dlg.querySelector("#m-name").value.trim();
      if (!name) return false;
      if (ORG_GROUPS.some((x) => x.name === name && x !== prev)) return false;
      const next = {
        name,
        post: dlg.querySelector("#m-post").value,
        status: dlg.querySelector("#m-on").value
      };
      const names = selectedPeopleNames(dlg);
      if (prev) {
        const old = prev.name;
        Object.assign(prev, next);
        renameGroup(old, name);
        applyGroupMembers(prev, names);
      } else {
        const created = Object.assign({ id: "g-" + Date.now(), names: [] }, next);
        ORG_GROUPS.push(created);
        applyGroupMembers(created, names);
      }
      pushAudit("系统管理", prev ? "编辑分组" : "新建分组", name);
      render();
    }
  });
}

function pageOrgDepts() {
  shell("sys", crumb(["系统管理", "部门"]), `
    ${filterBar(
      filterSelect("f-status", "状态", uniqVals(ORG_DEPTS, "status")) +
      filterSearch("f-q", "部门", "名称 / 编码 / 负责人"),
      `<button type="button" class="btn btn-primary" id="add-dept">新建</button>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>部门</th><th>编码</th><th>负责人</th><th>人数</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody id="dept-body">${ORG_DEPTS.map(deptListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(["f-status", "f-q"], paintDeptList);
  bindDeptEdits();
  document.getElementById("add-dept").onclick = () => openDeptModal();
}

function deptListRow(d) {
  return `<tr>
    <td>${esc(d.name)}</td>
    <td class="num">${esc(d.code || "—")}</td>
    <td>${esc(d.lead || "—")}</td>
    <td class="num">${peopleInDept(d.name)}</td>
    <td>${statusTag(d.status)}</td>
    <td class="col-act"><button type="button" class="btn-link edit-dept" data-id="${esc(d.id)}">编辑</button></td>
  </tr>`;
}

function paintDeptList(vals) {
  const status = vals["f-status"];
  const kw = vals["f-q"];
  const list = ORG_DEPTS.filter((d) => {
    if (!hitAll(status) && d.status !== status) return false;
    return hitKw(kw, [d.name, d.code, d.lead]);
  });
  const body = document.getElementById("dept-body");
  if (body) body.innerHTML = list.length ? list.map(deptListRow).join("") : emptyRow(6);
  bindDeptEdits();
}

function bindDeptEdits() {
  document.querySelectorAll(".edit-dept").forEach((btn) => {
    btn.onclick = () => {
      const d = ORG_DEPTS.find((x) => x.id === btn.getAttribute("data-id"));
      if (d) openDeptModal(d);
    };
  });
}

function pageOrgPosts() {
  shell("sys", crumb(["系统管理", "岗位"]), `
    ${filterBar(
      filterSelect("f-dept", "部门", deptNames()) +
      filterSelect("f-status", "状态", uniqVals(ORG_POSTS, "status")) +
      filterSearch("f-q", "岗位", "名称"),
      `<button type="button" class="btn btn-primary" id="add-post">新建</button>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>岗位</th><th>部门</th><th>人数</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody id="post-body">${ORG_POSTS.map(postListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(["f-dept", "f-status", "f-q"], paintPostList);
  bindPostEdits();
  document.getElementById("add-post").onclick = () => openPostModal();
}

function postListRow(p) {
  return `<tr>
    <td>${esc(p.name)}</td>
    <td>${esc(p.dept)}</td>
    <td class="num">${peopleInPost(p.name)}</td>
    <td>${statusTag(p.status)}</td>
    <td class="col-act"><button type="button" class="btn-link edit-post" data-id="${esc(p.id)}">编辑</button></td>
  </tr>`;
}

function paintPostList(vals) {
  const dept = vals["f-dept"];
  const status = vals["f-status"];
  const kw = vals["f-q"];
  const list = ORG_POSTS.filter((p) => {
    if (!hitAll(dept) && p.dept !== dept) return false;
    if (!hitAll(status) && p.status !== status) return false;
    return hitKw(kw, [p.name, p.dept]);
  });
  const body = document.getElementById("post-body");
  if (body) body.innerHTML = list.length ? list.map(postListRow).join("") : emptyRow(5);
  bindPostEdits();
}

function bindPostEdits() {
  document.querySelectorAll(".edit-post").forEach((btn) => {
    btn.onclick = () => {
      const p = ORG_POSTS.find((x) => x.id === btn.getAttribute("data-id"));
      if (p) openPostModal(p);
    };
  });
}

function pageOrgGroups() {
  shell("sys", crumb(["系统管理", "分组"]), `
    ${filterBar(
      filterSelect("f-post", "岗位", postNames()) +
      filterSelect("f-status", "状态", uniqVals(ORG_GROUPS, "status")) +
      filterSearch("f-q", "分组", "名称 / 成员"),
      `<button type="button" class="btn btn-primary" id="add-group">新建</button>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>分组</th><th>岗位</th><th>人数</th><th>成员</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody id="group-body">${ORG_GROUPS.map(groupListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(["f-post", "f-status", "f-q"], paintGroupList);
  bindGroupEdits();
  document.getElementById("add-group").onclick = () => openGroupModal();
}

function groupListRow(g) {
  const names = g.names || [];
  return `<tr>
    <td>${esc(g.name)}</td>
    <td>${esc(g.post || "—")}</td>
    <td class="num">${names.length}</td>
    <td>${esc(names.join("、") || "—")}</td>
    <td>${statusTag(g.status)}</td>
    <td class="col-act"><button type="button" class="btn-link edit-group" data-id="${esc(g.id)}">编辑</button></td>
  </tr>`;
}

function paintGroupList(vals) {
  const post = vals["f-post"];
  const status = vals["f-status"];
  const kw = vals["f-q"];
  const list = ORG_GROUPS.filter((g) => {
    if (!hitAll(post) && g.post !== post) return false;
    if (!hitAll(status) && g.status !== status) return false;
    return hitKw(kw, [g.name, g.post].concat(g.names || []));
  });
  const body = document.getElementById("group-body");
  if (body) body.innerHTML = list.length ? list.map(groupListRow).join("") : emptyRow(6);
  bindGroupEdits();
}

function bindGroupEdits() {
  document.querySelectorAll(".edit-group").forEach((btn) => {
    btn.onclick = () => {
      const g = ORG_GROUPS.find((x) => x.id === btn.getAttribute("data-id"));
      if (g) openGroupModal(g);
    };
  });
}

function personTasks(name) {
  return PLAN_TASKS.filter((t) => t.name === name);
}

function personExams(name) {
  const out = [];
  EXAM_SESSIONS.forEach((ex) => {
    const row = (ex.rows || []).find((r) => r.name === name);
    if (row) out.push({ ex, row });
  });
  return out;
}

function pagePerson(name) {
  const p = PEOPLE.find((x) => x.name === name);
  if (!p) return go("#/admin/people");
  const plan = competencyPlanByPost(p.post);
  const doneN = Number((String(p.learn).split("/")[0]) || 0);
  const courseRows = (plan && plan.courseIds ? plan.courseIds : []).map((id, i) => {
    const rt = openRetrain(p.name, id);
    const st = rt ? "复训中" : (i < doneN ? "已完成" : "未开始");
    return `<tr>
    <td>${esc(teachCourseTitle(id))}</td>
    <td>${statusTag(st)}${rt && rt.round > 1 ? ` <span class="muted num">第${rt.round}轮</span>` : ""}</td>
  </tr>`;
  }).join("");
  const tasks = personTasks(p.name);
  const exams = personExams(p.name);
  const taskRows = tasks.map((tk) => {
    const tpl = planTplById(tk.tplId);
    refreshPlanTask(tk);
    return `<tr>
      <td>${esc(tpl ? tpl.title : "—")}</td>
      <td>${tpl ? planFlagsTags(tpl) : "—"}</td>
      <td>${planCycleOn(tpl) ? esc(periodLabel(taskPeriod(tk))) : "—"}</td>
      <td class="num">${planProgress(tk)}</td>
      <td class="num">${esc(tk.due)}</td>
      <td>${statusTag(tk.status)}</td>
      <td class="col-act"><a class="btn-link" href="#/admin/plan/tasks/${tk.id}">详情</a></td>
    </tr>`;
  }).join("");
  const examRows = exams.map(({ ex, row }) => {
    const rt = openRetrain(p.name, examCourseId(ex));
    const st = rt ? "复训中" : (row.retrainStatus === "复训完成" ? "复训完成" : row.status);
    return `<tr>
    <td>${esc(ex.title)}</td>
    <td>${esc(ex.kind)}</td>
    <td class="num">${row.score == null ? "—" : row.score}</td>
    <td>${statusTag(st)}</td>
  </tr>`;
  }).join("");
  shell("sys", crumb(["系统管理", "人员档案", p.name]), `
    <div class="page-head">
      <div><h2 class="course-focus-title">${esc(p.name)}</h2></div>
      <div>
        ${statusTag(p.status)}
        <button type="button" class="btn" id="edit-person">编辑</button>
        <a class="btn" href="#/admin/people">返回</a>
      </div>
    </div>
    <dl class="meta-list meta-list--plan">
      <dt>账号</dt><dd class="num">${esc(p.account || "—")}</dd>
      <dt>角色</dt><dd>${esc(p.role || "学员")}</dd>
      <dt>部门</dt><dd>${esc(p.dept)}</dd>
      <dt>岗位</dt><dd>${esc(p.post)}</dd>
      <dt>分组</dt><dd>${esc(p.group || "—")}</dd>
      <dt>账号状态</dt><dd>${statusTag(p.enabled || "启用")}</dd>
      <dt>能力计划</dt><dd>${esc(plan ? plan.title : "—")}</dd>
      <dt>规则版本</dt><dd class="num">${esc(plan && plan.ver ? plan.ver : "—")}</dd>
      <dt>达标标准</dt><dd>${esc(plan ? planPassLabel(plan) : "—")}</dd>
      <dt>理论</dt><dd class="num">${esc(p.exam)}</dd>
      <dt>实操</dt><dd class="num">${esc(p.sop)}</dd>
      <dt>复训周期</dt><dd class="num">${(() => { const a = annualPlanByPost(p.post); return a && a.retrainMonths != null ? a.retrainMonths + " 月" : "—"; })()}</dd>
    </dl>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">岗位能力必修课</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>课程</th><th>状态</th></tr></thead>
      <tbody>${courseRows || emptyRow(2)}</tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">学习任务</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>计划</th><th>开关</th><th>期次</th><th>进度</th><th>到期</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody>${taskRows || emptyRow(7)}</tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">考试成绩</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>场次</th><th>类型</th><th>成绩</th><th>状态</th></tr></thead>
      <tbody>${examRows || emptyRow(4)}</tbody>
    </table></div>`);
  const editBtn = document.getElementById("edit-person");
  if (editBtn) editBtn.onclick = () => openPersonModal(p);
}

function coursePlansOf(courseId) {
  return PLAN_TEMPLATES.filter((t) => tplCourseIds(t).indexOf(courseId) >= 0);
}

function courseExamsOf(courseId) {
  const title = teachCourseTitle(courseId);
  return EXAM_SESSIONS.filter((ex) => examCourseId(ex) === courseId || ex.course === title);
}

function courseRetrainOf(courseId) {
  return COURSE_RETRAINS.filter((r) => r.courseId === courseId);
}

function courseLearnerRows(courseId) {
  const byName = {};
  const rank = { 复训中: 3, 逾期: 2, 未开始: 1, 已完成: 0 };
  PLAN_TASKS.forEach((t) => {
    const tpl = planTplById(t.tplId);
    if (tplCourseIds(tpl).indexOf(courseId) < 0) return;
    refreshPlanTask(t);
    const rt = openRetrain(t.name, courseId);
    const done = (t.doneIds || []).indexOf(courseId) >= 0;
    const st = rt ? "复训中" : done ? "已完成" : (t.status === "逾期" ? "逾期" : "未开始");
    const prev = byName[t.name];
    if (!prev || (rank[st] || 0) > (rank[prev.st] || 0)) {
      byName[t.name] = {
        name: t.name,
        post: t.post,
        dept: t.dept,
        plan: tpl ? tpl.title : "—",
        st,
        round: rt ? rt.round : 0
      };
    }
  });
  return Object.keys(byName).map((k) => byName[k]);
}

function courseExamPass(exams) {
  let n = 0;
  let ok = 0;
  exams.forEach((ex) => {
    (ex.rows || []).forEach((r) => {
      if (r.score == null) return;
      n += 1;
      if (r.score >= examPassLine(ex)) ok += 1;
    });
  });
  return { n, ok };
}

function courseArchiveMeta(c) {
  const exams = courseExamsOf(c.id);
  const pass = courseExamPass(exams);
  return {
    peopleN: planHeadcountForCourse(c.id),
    examN: exams.length,
    rtN: courseRetrainOf(c.id).filter((r) => r.status === "复训中").length,
    passN: pass.ok,
    scoredN: pass.n
  };
}

function courseArchiveRow(c) {
  const m = courseArchiveMeta(c);
  return `<tr>
    <td>${esc(c.title)}</td>
    <td>${esc(c.type)}</td>
    <td class="num">${esc(c.ver)}</td>
    <td>${esc(c.posts)}</td>
    <td class="num">${m.peopleN}</td>
    <td class="num">${m.examN}</td>
    <td>${statusTag(c.status)}</td>
    <td class="col-act"><a class="btn btn-sm" href="#/admin/courses/${c.id}">详情</a></td>
  </tr>`;
}

function filterCourseArchives(vals) {
  const type = vals["f-type"];
  const status = vals["f-status"];
  const post = vals["f-post"];
  const kw = vals["f-q"];
  return TEACH_COURSES.filter((c) => {
    if (!hitAll(type) && c.type !== type) return false;
    if (!hitAll(status) && c.status !== status) return false;
    if (!hitAll(post) && String(c.posts).indexOf(post) < 0) return false;
    return hitKw(kw, [c.title, c.posts, c.type]);
  });
}

function paintCourseArchives(vals) {
  const list = filterCourseArchives(vals);
  const body = document.getElementById("course-arch-body");
  if (body) body.innerHTML = list.length ? list.map(courseArchiveRow).join("") : emptyRow(8);
}

function pageCourseArchives() {
  const q = parseHash().q;
  const typeSel = q.type || "";
  const statusSel = q.status || "";
  const postSel = q.post || "";
  const ids = ["f-type", "f-status", "f-post", "f-q"];
  shell("stat", crumb(["统计分析", "课程档案"]), `
    ${filterBar(
      filterSelect("f-type", "类型", uniqVals(TEACH_COURSES, "type"), typeSel) +
      filterSelect("f-status", "状态", uniqVals(TEACH_COURSES, "status"), statusSel) +
      filterSelect("f-post", "岗位", uniqPosts(TEACH_COURSES), postSel) +
      filterSearch("f-q", "课程", "名称 / 岗位"),
      `<button type="button" class="btn" id="export-courses">导出</button>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>课程</th><th>类型</th><th>版本</th><th>岗位</th><th>应学</th><th>场次</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody id="course-arch-body">${TEACH_COURSES.map(courseArchiveRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(ids, paintCourseArchives);
  if (typeSel || statusSel || postSel) {
    paintCourseArchives({
      "f-type": typeSel || "全部",
      "f-status": statusSel || "全部",
      "f-post": postSel || "全部",
      "f-q": ""
    });
  }
  document.getElementById("export-courses").onclick = () => {
    const list = filterCourseArchives(currentFilterVals(ids));
    openModal({
      title: "导出课程档案",
      body: `<p>当前筛选 <b class="num">${list.length}</b> 门课。演示不下载文件。</p>
        <div class="table-wrap" style="max-height:220px;margin-top:10px"><table>
          <thead><tr><th>课程</th><th>类型</th><th>状态</th></tr></thead>
          <tbody>${list.length ? list.map((c) => `<tr><td>${esc(c.title)}</td><td>${esc(c.type)}</td><td>${statusTag(c.status)}</td></tr>`).join("") : emptyRow(3)}</tbody>
        </table></div>`,
      ok: "确认导出",
      onOk: () => { pushAudit("课程档案", "导出名单", list.length + " 门"); }
    });
  };
}

function courseArchiveTabs(id, active) {
  const tabs = [
    { id: "info", name: "概况", href: "#/admin/courses/" + id },
    { id: "people", name: "人员", href: "#/admin/courses/" + id + "?tab=people" },
    { id: "exam", name: "考试", href: "#/admin/courses/" + id + "?tab=exam" },
    { id: "stat", name: "统计", href: "#/admin/courses/" + id + "?tab=stat" }
  ];
  return `<nav class="board-tabs" aria-label="课程档案">
    ${tabs.map((t) => `<a class="board-tab${t.id === active ? " is-active" : ""}" href="${t.href}">${esc(t.name)}</a>`).join("")}
  </nav>`;
}

function courseArchiveStats(c) {
  const learners = courseLearnerRows(c.id);
  const exams = courseExamsOf(c.id);
  const retrains = courseRetrainOf(c.id);
  const counts = { 已完成: 0, 复训中: 0, 逾期: 0, 未开始: 0 };
  learners.forEach((p) => { counts[p.st] = (counts[p.st] || 0) + 1; });
  const pass = courseExamPass(exams);
  let sum = 0;
  let scored = 0;
  exams.forEach((ex) => {
    (ex.rows || []).forEach((r) => {
      if (r.score == null) return;
      sum += r.score;
      scored += 1;
    });
  });
  const posts = {};
  learners.forEach((p) => {
    if (!posts[p.post]) posts[p.post] = { n: 0, ok: 0 };
    posts[p.post].n += 1;
    if (p.st === "已完成") posts[p.post].ok += 1;
  });
  return {
    learners,
    exams,
    retrains,
    counts,
    pass,
    avg: scored ? Math.round(sum / scored) : null,
    peopleN: learners.length,
    rtOpen: retrains.filter((r) => r.status === "复训中").length,
    rtAll: retrains.length,
    posts
  };
}

function pageCourseArchive(id, tab) {
  const c = TEACH_COURSES.find((x) => x.id === id);
  if (!c) return go("#/admin/courses");
  const view = ["info", "people", "exam", "stat"].indexOf(tab) >= 0 ? tab : "info";
  const st = courseArchiveStats(c);
  const plans = coursePlansOf(c.id);
  let body = "";
  if (view === "info") {
    const planRows = plans.map((t) => `<tr>
      <td>${esc(t.title)}</td>
      <td>${planFlagsTags(t)}</td>
      <td>${esc(t.post)}</td>
      <td class="num">${tplPeople(t).length}</td>
      <td>${statusTag(t.status)}</td>
      <td class="col-act"><a class="btn-link" href="#/admin/plan/${t.id}">详情</a></td>
    </tr>`).join("");
    body = `
    <dl class="meta-list meta-list--plan">
      <dt>类型</dt><dd>${esc(c.type)}</dd>
      <dt>版本</dt><dd class="num">${esc(c.ver)}</dd>
      <dt>岗位</dt><dd>${esc(c.posts)}</dd>
      <dt>学时</dt><dd class="num">${esc(c.hours)}</dd>
      <dt>章节</dt><dd>${esc((c.chapters || []).join(" / ") || "—")}</dd>
    </dl>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">纳入计划</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>计划</th><th>开关</th><th>岗位</th><th>人数</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody>${planRows || emptyRow(6)}</tbody>
    </table></div>`;
  } else if (view === "people") {
    const learnerRows = st.learners.map((p) => `<tr>
      <td>${esc(p.name)}</td>
      <td>${esc(p.post)}</td>
      <td>${esc(p.dept)}</td>
      <td>${esc(p.plan)}</td>
      <td>${statusTag(p.st)}${p.round > 1 ? ` <span class="muted num">第${p.round}轮</span>` : ""}</td>
      <td class="col-act"><a class="btn-link" href="#/admin/people/who/${encodeURIComponent(p.name)}">档案</a></td>
    </tr>`).join("");
    const rtRows = st.retrains.map((r) => `<tr>
      <td>${esc(r.name)}</td>
      <td class="num">第${r.round}轮</td>
      <td>${esc((r.reasons || []).join("、") || "—")}</td>
      <td>${statusTag(r.status)}</td>
      <td class="col-act"><a class="btn-link" href="#/admin/people/who/${encodeURIComponent(r.name)}">档案</a></td>
    </tr>`).join("");
    body = `
    <div class="pane-label-row"><p class="pane-label">学习人员</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>人员</th><th>岗位</th><th>部门</th><th>计划</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody>${learnerRows || emptyRow(6)}</tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">复训记录</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>人员</th><th>轮次</th><th>原因</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody>${rtRows || emptyRow(5)}</tbody>
    </table></div>`;
  } else if (view === "exam") {
    const examRows = st.exams.map((ex) => {
      const scored = (ex.rows || []).filter((r) => r.score != null);
      const ok = scored.filter((r) => r.score >= examPassLine(ex)).length;
      return `<tr>
        <td>${esc(ex.title)}</td>
        <td>${esc(ex.kind)}</td>
        <td class="num">${ex.rows ? ex.rows.length : 0}</td>
        <td class="num">${scored.length ? ok + "/" + scored.length : "—"}</td>
        <td>${statusTag(ex.status)}</td>
        <td class="col-act"><a class="btn-link" href="#/teach/review/${ex.id}">场次</a></td>
      </tr>`;
    }).join("");
    body = `
    <div class="pane-label-row"><p class="pane-label">考试场次</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>场次</th><th>类型</th><th>考生</th><th>通过</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody>${examRows || emptyRow(6)}</tbody>
    </table></div>`;
  } else {
    const total = st.peopleN || 1;
    const statusRows = ["已完成", "复训中", "逾期", "未开始"].map((name) => {
      const n = st.counts[name] || 0;
      return { name, pct: Math.round(n / total * 100), label: n + "/" + st.peopleN };
    });
    const postRows = Object.keys(st.posts).map((post) => {
      const g = st.posts[post];
      return { name: post, pct: g.n ? Math.round(g.ok / g.n * 100) : 0, label: g.ok + "/" + g.n };
    });
    const sessRows = st.exams.map((ex) => {
      const scored = (ex.rows || []).filter((r) => r.score != null);
      const ok = scored.filter((r) => r.score >= examPassLine(ex)).length;
      return {
        name: ex.title,
        pct: scored.length ? Math.round(ok / scored.length * 100) : 0,
        label: scored.length ? ok + "/" + scored.length : "—"
      };
    });
    const weak = STAT_WEAK.filter((e) => e.course === c.title);
    const errors = STAT_ERRORS.filter((e) => e.course === c.title);
    const weakRows = weak.map((e) => `<tr>
      <td>${esc(e.point)}</td>
      <td class="num">${e.miss}%</td>
      <td>${esc(e.post)}</td>
    </tr>`).join("");
    const errRows = errors.map((e) => `<tr>
      <td>${esc(e.item)}</td>
      <td>${esc(e.kind)}</td>
      <td class="num">${e.n}</td>
      <td>${esc(e.post)}</td>
    </tr>`).join("");
    body = `
    <div class="kpi-row kpi-row-6">
      <div class="kpi"><span>应学</span><strong class="num">${st.peopleN}</strong></div>
      <div class="kpi"><span>已完成</span><strong class="num">${st.counts["已完成"] || 0}</strong></div>
      <div class="kpi"><span>复训中</span><strong class="num">${st.rtOpen}</strong></div>
      <div class="kpi"><span>逾期</span><strong class="num">${st.counts["逾期"] || 0}</strong></div>
      <div class="kpi"><span>考试通过率</span><strong class="num">${pctLabel(st.pass.ok, st.pass.n)}</strong></div>
      <div class="kpi"><span>均分</span><strong class="num">${st.avg == null ? "—" : st.avg}</strong></div>
    </div>
    <div class="split-2 stat-split">
      <div class="panel"><h3>学习状态</h3><div class="panel-body">${statRankHtml(statusRows)}</div></div>
      <div class="panel"><h3>岗位完成</h3><div class="panel-body">${statRankHtml(postRows)}</div></div>
    </div>
    <div class="pane-label-row"><p class="pane-label">场次通过</p></div>
    <div class="panel"><div class="panel-body">${statRankHtml(sessRows)}</div></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">薄弱知识点</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>知识点</th><th>错过率</th><th>岗位</th></tr></thead>
      <tbody>${weakRows || emptyRow(3)}</tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">高频错误</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>问题</th><th>类型</th><th>人次</th><th>岗位</th></tr></thead>
      <tbody>${errRows || emptyRow(4)}</tbody>
    </table></div>`;
  }
  shell("stat", crumb(["统计分析", "课程档案", c.title]), `
    <div class="page-head">
      <div><h2 class="course-focus-title">${esc(c.title)}</h2></div>
      <div>
        ${statusTag(c.status)}
        <a class="btn" href="#/admin/courses">返回</a>
      </div>
    </div>
    ${courseArchiveTabs(id, view)}
    ${body}`);
}

function learnRateOf(p) {
  const parts = String(p.learn || "").split("/");
  const a = Number(parts[0]) || 0;
  const b = Number(parts[1]) || 0;
  return b ? a / b : 0;
}

function statSlice(vals) {
  const post = vals["f-post"];
  const dept = vals["f-dept"];
  const ptype = vals["f-type"];
  let names = null;
  if (!hitAll(ptype)) {
    names = {};
    PLAN_TEMPLATES.filter((t) => planMatchesFlag(t, ptype)).forEach((t) => {
      (t.peopleNames || []).forEach((n) => { names[n] = true; });
    });
  }
  const people = PEOPLE.filter((p) => {
    if (!hitAll(post) && p.post !== post) return false;
    if (!hitAll(dept) && p.dept !== dept) return false;
    if (names && !names[p.name]) return false;
    return true;
  });
  const nameSet = {};
  people.forEach((p) => { nameSet[p.name] = true; });
  const tasks = PLAN_TASKS.filter((t) => {
    refreshPlanTask(t);
    if (!nameSet[t.name]) return false;
    if (!hitAll(ptype)) {
      const tpl = planTplById(t.tplId);
      if (!tpl || !planMatchesFlag(tpl, ptype)) return false;
    }
    return true;
  });
  const examRows = [];
  EXAM_SESSIONS.forEach((ex) => {
    (ex.rows || []).forEach((r) => {
      if (!nameSet[r.name]) return;
      examRows.push({ ex, row: r });
    });
  });
  const errors = STAT_ERRORS.filter((e) => hitAll(post) || e.post === post);
  const weak = STAT_WEAK.filter((e) => hitAll(post) || e.post === post);
  return { people, tasks, examRows, errors, weak };
}

function pctLabel(n, d) {
  if (!d) return "—";
  return Math.round((n / d) * 100) + "%";
}

function statRankHtml(rows) {
  if (!rows.length) return `<p class="muted">没有符合条件的记录。</p>`;
  return rows.map((r) => `<div class="stat-rank">
    <span class="stat-rank-name">${esc(r.name)}</span>
    <div class="pane-bar" aria-hidden="true"><i style="width:${r.pct}%"></i></div>
    <span class="num">${esc(r.label)}</span>
  </div>`).join("");
}

function paintBoard(vals) {
  const { people, tasks, examRows, errors, weak } = statSlice(vals);
  const passN = people.filter((p) => p.status === "已达标").length;
  const retrainN = people.filter((p) => p.status === "待复训").length;
  const overdueN = tasks.filter((t) => t.status === "逾期").length;
  const learnAvg = people.length ? Math.round(people.reduce((s, p) => s + learnRateOf(p), 0) / people.length * 100) : 0;
  const scored = examRows.filter((x) => x.row.score != null);
  const examPass = scored.filter((x) => x.row.score >= (x.ex.pass || 60)).length;
  const kpi = document.getElementById("board-kpi");
  if (kpi) {
    kpi.innerHTML = `
      <a class="kpi" href="#/admin/people"><span>应学人数</span><strong class="num">${people.length}</strong></a>
      <a class="kpi" href="#/admin/people?status=已达标"><span>已达标</span><strong class="num">${passN}</strong></a>
      <a class="kpi" href="#/admin/people?status=待复训"><span>待复训</span><strong class="num">${retrainN}</strong></a>
      <a class="kpi" href="#/admin/plan?overdue=1"><span>逾期任务</span><strong class="num warn">${overdueN}</strong></a>
      <div class="kpi"><span>课程完成率</span><strong class="num">${learnAvg}%</strong></div>
      <div class="kpi"><span>考试通过率</span><strong class="num">${pctLabel(examPass, scored.length)}</strong></div>`;
  }
  const posts = uniqVals(people, "post");
  const postRows = posts.map((post) => {
    const g = people.filter((p) => p.post === post);
    const ok = g.filter((p) => p.status === "已达标").length;
    return { name: post, pct: g.length ? Math.round(ok / g.length * 100) : 0, label: ok + "/" + g.length };
  });
  const postBox = document.getElementById("board-post");
  if (postBox) postBox.innerHTML = statRankHtml(postRows);
  const typeRows = PLAN_FLAG_OPTS.map((tp) => {
    const g = tasks.filter((t) => {
      const tpl = planTplById(t.tplId);
      return tpl && planMatchesFlag(tpl, tp);
    });
    const done = g.filter((t) => t.status === "已完成").length;
    return { name: tp, pct: g.length ? Math.round(done / g.length * 100) : 0, label: (g.length ? done + "/" + g.length : "—") };
  }).filter((r) => r.label !== "—");
  const typeBox = document.getElementById("board-type");
  if (typeBox) typeBox.innerHTML = statRankHtml(typeRows);
  const errBody = document.getElementById("board-err");
  if (errBody) {
    errBody.innerHTML = errors.length ? errors.map((e) => `<tr>
      <td>${esc(e.item)}</td>
      <td>${esc(e.kind)}</td>
      <td>${courseTitleLink(e.course)}</td>
      <td class="num">${e.n}</td>
      <td class="col-act"><a class="btn-link" href="#/admin/people?post=${encodeURIComponent(e.post)}">${esc(e.post)}</a></td>
    </tr>`).join("") : emptyRow(5);
  }
  const weakBody = document.getElementById("board-weak");
  if (weakBody) {
    weakBody.innerHTML = weak.length ? weak.map((e) => `<tr>
      <td>${esc(e.point)}</td>
      <td>${courseTitleLink(e.course)}</td>
      <td class="num">${e.miss}%</td>
      <td class="col-act"><a class="btn-link" href="#/admin/people?post=${encodeURIComponent(e.post)}">${esc(e.post)}</a></td>
    </tr>`).join("") : emptyRow(4);
  }
}

function pageAdmin() {
  const ids = ["f-post", "f-dept", "f-type"];
  shell("stat", crumb(["统计分析", "培训看板"]), `
    ${filterBar(
      filterSelect("f-post", "岗位", uniqVals(PEOPLE, "post")) +
      filterSelect("f-dept", "部门", uniqVals(PEOPLE, "dept")) +
      filterSelect("f-type", "培训类型", PLAN_FLAG_OPTS),
      `<button type="button" class="btn" id="export-board">导出</button>`
    )}
    <div class="kpi-row kpi-row-6" id="board-kpi"></div>
    <div class="split-2 stat-split">
      <div class="panel"><h3>岗位达标</h3><div class="panel-body" id="board-post"></div></div>
      <div class="panel"><h3>计划完成</h3><div class="panel-body" id="board-type"></div></div>
    </div>
    <div class="pane-label-row"><p class="pane-label">高频错误</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>问题</th><th>类型</th><th>课程</th><th>人次</th><th>岗位</th></tr></thead>
      <tbody id="board-err"></tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">薄弱知识点</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>知识点</th><th>课程</th><th>错过率</th><th>岗位</th></tr></thead>
      <tbody id="board-weak"></tbody>
    </table></div>`);
  bindFilterBar(ids, paintBoard);
  paintBoard({ "f-post": "全部", "f-dept": "全部", "f-type": "全部" });
  document.getElementById("export-board").onclick = () => {
    const { people, tasks } = statSlice(currentFilterVals(ids));
    openModal({
      title: "导出统计快照",
      body: `<p>当前范围 <b class="num">${people.length}</b> 人、<b class="num">${tasks.length}</b> 条任务。演示不下载文件。</p>`,
      ok: "确认导出",
      onOk: () => { pushAudit("统计分析", "导出快照", people.length + " 人"); }
    });
  };
}

function pushAudit(module, action, target) {
  const u = user();
  const now = new Date();
  const stamp = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0") + " " + String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  SYS_AUDIT.unshift({
    id: "au-" + Date.now(),
    time: stamp,
    user: u ? u.name : "—",
    role: u ? u.roleName : "—",
    module,
    action,
    target: target || "—",
    ip: "10.12.8.21"
  });
}

function roleById(id) {
  return SYS_ROLES.find((r) => r.id === id);
}

function roleMenuChecks(portal, selected) {
  const set = {};
  (selected || []).forEach((m) => { set[m] = true; });
  return (ROLE_MENUS[portal] || []).map((m) =>
    `<label><input type="checkbox" data-menu="${esc(m)}"${set[m] ? " checked" : ""}> ${esc(m)}</label>`
  ).join("");
}

function selectedMenus(dlg) {
  const out = [];
  dlg.querySelectorAll(".people-checks input[data-menu]:checked").forEach((inp) => out.push(inp.getAttribute("data-menu")));
  return out;
}

function roleFormHtml(r) {
  const portal = r ? r.portal : ROLE_PORTALS[0];
  const portals = ROLE_PORTALS.map((p) => `<option${portal === p ? " selected" : ""}>${p}</option>`).join("");
  const st = r && r.status === "禁用" ? "禁用" : "启用";
  return `<label class="field-lab">名称<input class="field" id="m-name" value="${r ? esc(r.name) : ""}"></label>
    <label class="field-lab">说明<input class="field" id="m-desc" value="${r ? esc(r.desc) : ""}"></label>
    <div class="plan-form-grid">
      <label class="field-lab">门户<select class="field" id="m-portal">${portals}</select></label>
      <label class="field-lab">状态<select class="field" id="m-status"><option${st === "启用" ? " selected" : ""}>启用</option><option${st === "禁用" ? " selected" : ""}>禁用</option></select></label>
    </div>
    <p class="pane-label">菜单</p>
    <div class="people-checks" id="m-menus">${roleMenuChecks(portal, r && r.menus)}</div>`;
}

function openRoleModal(prev) {
  openModal({
    title: prev ? "编辑角色" : "新建角色",
    klass: "modal-plan",
    body: roleFormHtml(prev),
    bind: (dlg) => {
      dlg.querySelector("#m-portal").onchange = () => {
        const portal = dlg.querySelector("#m-portal").value;
        const keep = prev && prev.portal === portal ? prev.menus : [];
        dlg.querySelector("#m-menus").innerHTML = roleMenuChecks(portal, keep);
      };
    },
    onOk: (dlg) => {
      const name = dlg.querySelector("#m-name").value.trim();
      const menus = selectedMenus(dlg);
      if (!name || !menus.length) return false;
      const next = {
        id: prev ? prev.id : "r-" + Date.now(),
        name,
        desc: dlg.querySelector("#m-desc").value.trim(),
        portal: dlg.querySelector("#m-portal").value,
        menus,
        status: dlg.querySelector("#m-status").value
      };
      if (prev) Object.assign(prev, next);
      else SYS_ROLES.push(next);
      pushAudit("系统管理", prev ? "调整角色" : "新建角色", next.name);
      render();
    }
  });
}

function roleListRow(r) {
  return `<tr>
    <td>${esc(r.name)}</td>
    <td>${esc(r.portal)}</td>
    <td>${esc(r.desc)}</td>
    <td>${esc((r.menus || []).join("、"))}</td>
    <td>${statusTag(r.status)}</td>
    <td class="col-act"><button type="button" class="btn-link edit-role" data-id="${esc(r.id)}">编辑</button></td>
  </tr>`;
}

function paintRoleList(vals) {
  const portal = vals["f-portal"];
  const status = vals["f-status"];
  const list = SYS_ROLES.filter((r) => {
    if (!hitAll(portal) && r.portal !== portal) return false;
    if (!hitAll(status) && r.status !== status) return false;
    return true;
  });
  const body = document.getElementById("role-body");
  if (body) body.innerHTML = list.length ? list.map(roleListRow).join("") : emptyRow(6);
  bindRoleEdits();
}

function bindRoleEdits() {
  document.querySelectorAll(".edit-role").forEach((btn) => {
    btn.onclick = () => {
      const r = roleById(btn.getAttribute("data-id"));
      if (r) openRoleModal(r);
    };
  });
}

function pageSystem() {
  shell("sys", crumb(["系统管理", "角色权限"]), `
    ${filterBar(
      filterSelect("f-portal", "门户", ROLE_PORTALS) +
      filterSelect("f-status", "状态", uniqVals(SYS_ROLES, "status")),
      `<button type="button" class="btn btn-primary" id="add-role">新建</button>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>角色</th><th>门户</th><th>说明</th><th>菜单</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody id="role-body">${SYS_ROLES.map(roleListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(["f-portal", "f-status"], paintRoleList);
  bindRoleEdits();
  document.getElementById("add-role").onclick = () => openRoleModal();
}

function auditListRow(a) {
  return `<tr>
    <td class="num">${esc(a.time)}</td>
    <td>${esc(a.user)}</td>
    <td>${esc(a.module)}</td>
    <td>${esc(a.action)}</td>
    <td>${esc(a.target)}</td>
    <td class="col-act"><button type="button" class="btn-link audit-open" data-id="${esc(a.id)}">详情</button></td>
  </tr>`;
}

function openAuditModal(a) {
  openModal({
    title: "操作记录",
    cancel: false,
    ok: "关闭",
    body: `<dl class="meta-list meta-list--plan">
      <dt>时间</dt><dd class="num">${esc(a.time)}</dd>
      <dt>人员</dt><dd>${esc(a.user)}</dd>
      <dt>角色</dt><dd>${esc(a.role)}</dd>
      <dt>模块</dt><dd>${esc(a.module)}</dd>
      <dt>操作</dt><dd>${esc(a.action)}</dd>
      <dt>对象</dt><dd>${esc(a.target)}</dd>
      <dt>来源</dt><dd class="num">${esc(a.ip)}</dd>
    </dl>`
  });
}

function paintAuditList(vals) {
  const module = vals["f-mod"];
  const kw = vals["f-q"];
  const list = SYS_AUDIT.filter((a) => {
    if (!hitAll(module) && a.module !== module) return false;
    return hitKw(kw, [a.user, a.action, a.target, a.module]);
  });
  const body = document.getElementById("audit-body");
  if (body) body.innerHTML = list.length ? list.map(auditListRow).join("") : emptyRow(6);
  document.querySelectorAll(".audit-open").forEach((btn) => {
    btn.onclick = () => {
      const a = SYS_AUDIT.find((x) => x.id === btn.getAttribute("data-id"));
      if (a) openAuditModal(a);
    };
  });
}

function pageAudit() {
  shell("sys", crumb(["系统管理", "操作审计"]), `
    ${filterBar(
      filterSelect("f-mod", "模块", uniqVals(SYS_AUDIT, "module")) +
      filterSearch("f-q", "内容", "人员 / 操作 / 对象")
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>时间</th><th>人员</th><th>模块</th><th>操作</th><th>对象</th><th class="col-act">操作</th></tr></thead>
      <tbody id="audit-body">${SYS_AUDIT.map(auditListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(["f-mod", "f-q"], paintAuditList);
  paintAuditList({ "f-mod": "全部", "f-q": "" });
}

function dictById(id) {
  return SYS_DICTS.find((d) => d.id === id);
}

function syncDictOpts(d) {
  if (!d) return;
  if (d.id === "d-post") {
    POST_OPTS.splice(0, POST_OPTS.length, ...(d.items || []));
  }
  if (d.id === "d-plan-type") {
    PLAN_FLAG_OPTS.splice(0, PLAN_FLAG_OPTS.length, ...(d.items || []));
  }
}

function openDictItemModal(d, index) {
  const prev = index >= 0 ? d.items[index] : "";
  openModal({
    title: index >= 0 ? "编辑字典项" : "新增字典项",
    body: `<label class="field-lab">名称<input class="field" id="m-item" value="${esc(prev)}"></label>`,
    onOk: (dlg) => {
      const name = dlg.querySelector("#m-item").value.trim();
      if (!name) return false;
      if (index >= 0) d.items[index] = name;
      else if (d.items.indexOf(name) < 0) d.items.push(name);
      syncDictOpts(d);
      pushAudit("系统管理", index >= 0 ? "编辑字典" : "新增字典项", d.name + " / " + name);
      render();
    }
  });
}

function pageDict() {
  shell("sys", crumb(["系统管理", "字典参数"]), `
    <div class="pane-label-row"><p class="pane-label">字典</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>名称</th><th>项数</th><th>内容</th><th class="col-act">操作</th></tr></thead>
      <tbody>${SYS_DICTS.map((d) => `<tr>
        <td>${esc(d.name)}</td>
        <td class="num">${d.items.length}</td>
        <td>${esc(d.items.join("、"))}</td>
        <td class="col-act"><a class="btn-link" href="#/admin/system/dict/${d.id}">维护</a></td>
      </tr>`).join("")}</tbody>
    </table></div>
    <div class="pane-label-row" style="margin-top:16px"><p class="pane-label">运行参数</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>参数</th><th>取值</th><th>单位</th><th class="col-act">操作</th></tr></thead>
      <tbody>${SYS_PARAMS.map((p) => `<tr>
        <td>${esc(p.name)}</td>
        <td class="num">${esc(p.value)}</td>
        <td>${esc(p.unit)}</td>
        <td class="col-act"><button type="button" class="btn-link edit-param" data-id="${esc(p.id)}">编辑</button></td>
      </tr>`).join("")}</tbody>
    </table></div>`);
  document.querySelectorAll(".edit-param").forEach((btn) => {
    btn.onclick = () => {
      const p = SYS_PARAMS.find((x) => x.id === btn.getAttribute("data-id"));
      if (!p) return;
      openModal({
        title: "编辑参数",
        body: `<label class="field-lab">${esc(p.name)}<input class="field" id="m-val" value="${esc(p.value)}"></label>`,
        onOk: (dlg) => {
          const v = dlg.querySelector("#m-val").value.trim();
          if (!v) return false;
          p.value = v;
          pushAudit("系统管理", "调整参数", p.name);
          render();
        }
      });
    };
  });
}

function pageDictDetail(id) {
  const d = dictById(id);
  if (!d) return go("#/admin/system/dict");
  shell("sys", crumb(["系统管理", "字典参数", d.name]), `
    <div class="page-head">
      <div><h2 class="course-focus-title">${esc(d.name)}</h2></div>
      <div>
        <button type="button" class="btn btn-primary" id="add-item">新增</button>
        <a class="btn" href="#/admin/system/dict">返回</a>
      </div>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>名称</th><th class="col-act">操作</th></tr></thead>
      <tbody>${d.items.length ? d.items.map((item, i) => `<tr>
        <td>${esc(item)}</td>
        <td class="col-act">
          <button type="button" class="btn-link edit-item" data-i="${i}">编辑</button>
          <button type="button" class="btn-link del-item" data-i="${i}">删除</button>
        </td>
      </tr>`).join("") : emptyRow(2)}</tbody>
    </table></div>`);
  document.getElementById("add-item").onclick = () => openDictItemModal(d, -1);
  document.querySelectorAll(".edit-item").forEach((btn) => {
    btn.onclick = () => openDictItemModal(d, Number(btn.getAttribute("data-i")));
  });
  document.querySelectorAll(".del-item").forEach((btn) => {
    btn.onclick = () => {
      const i = Number(btn.getAttribute("data-i"));
      const name = d.items[i];
      if (d.items.length <= 1) return;
      d.items.splice(i, 1);
      syncDictOpts(d);
      pushAudit("系统管理", "删除字典项", d.name + " / " + name);
      render();
    };
  });
}

function openModal(opts) {
  const dlg = document.createElement("div");
  dlg.className = "modal-backdrop";
  const klass = opts.klass ? "modal modal-form " + opts.klass : "modal modal-form";
  const cancelBtn = opts.cancel === false ? "" : `<button type="button" class="btn" id="m-cancel">${opts.cancel || "取消"}</button>`;
  dlg.innerHTML = `<div class="${klass}"><div class="modal-head"><h3>${esc(opts.title)}</h3></div>
    <div class="modal-body">${opts.body}</div>
    <div class="modal-foot">
      ${cancelBtn}
      <button type="button" class="btn btn-primary" id="m-ok">${opts.ok || "确定"}</button>
    </div></div>`;
  document.body.appendChild(dlg);
  const cancel = dlg.querySelector("#m-cancel");
  if (cancel) cancel.onclick = () => dlg.remove();
  dlg.querySelector("#m-ok").onclick = () => {
    if (opts.onOk && opts.onOk(dlg) === false) return;
    dlg.remove();
  };
  if (opts.bind) opts.bind(dlg);
}

function bindTableSearch(inputId, bodyId) {
  const q = document.getElementById(inputId);
  const body = document.getElementById(bodyId);
  if (!q || !body) return;
  q.oninput = () => {
    const kw = q.value.trim();
    body.querySelectorAll("tr").forEach((tr) => {
      tr.style.display = !kw || tr.textContent.indexOf(kw) >= 0 ? "" : "none";
    });
  };
}

function uniqVals(arr, key) {
  const out = [];
  arr.forEach((item) => {
    const v = item[key];
    if (v && out.indexOf(v) < 0) out.push(v);
  });
  return out;
}

function uniqPosts(arr) {
  const out = [];
  arr.forEach((item) => {
    String(item.posts || "").split(/[\/、,，]+/).forEach((p) => {
      const t = p.trim();
      if (t && out.indexOf(t) < 0) out.push(t);
    });
  });
  return out;
}

function hitAll(sel) {
  return !sel || sel === "全部";
}

function hitKw(kw, parts) {
  if (!kw) return true;
  return parts.join(" ").indexOf(kw) >= 0;
}

function emptyRow(cols) {
  return `<tr><td colspan="${cols}">没有符合条件的记录。</td></tr>`;
}

function filterSelect(id, label, values, selected) {
  const opts = ["全部"].concat(values).map((v) => `<option value="${esc(v)}"${selected === v ? " selected" : ""}>${esc(v)}</option>`).join("");
  return `<label class="filter-item"><span>${esc(label)}</span><select class="field" id="${esc(id)}">${opts}</select></label>`;
}

function filterSearch(id, label, placeholder) {
  return `<label class="filter-item filter-item--kw"><span>${esc(label)}</span><input type="search" class="field" id="${esc(id)}" placeholder="${esc(placeholder)}" autocomplete="off"></label>`;
}

function filterBar(fieldsHtml, extra) {
  return `<div class="filter-bar">
    ${fieldsHtml}
    <div class="filter-actions">
      <button type="button" class="btn btn-primary" id="f-go">查询</button>
      <button type="button" class="btn" id="f-reset">重置</button>
      ${extra || ""}
    </div>
  </div>`;
}

function bindFilterBar(ids, apply) {
  const run = () => {
    const vals = {};
    ids.forEach((id) => {
      const el = document.getElementById(id);
      vals[id] = el ? String(el.value || "").trim() : "";
    });
    apply(vals);
  };
  const go = document.getElementById("f-go");
  const rst = document.getElementById("f-reset");
  if (go) go.onclick = run;
  if (rst) {
    rst.onclick = () => {
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (el.tagName === "SELECT") el.selectedIndex = 0;
        else el.value = "";
      });
      run();
    };
  }
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.tagName === "INPUT") {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          run();
        }
      });
    }
  });
}

function teachCourseListRow(c) {
  return `<tr>
    <td>${esc(c.title)}</td>
    <td>${esc(c.type)}</td>
    <td class="num">${esc(c.ver)}</td>
    <td>${esc(c.posts)}</td>
    <td class="num">${esc(c.hours)}</td>
    <td>${statusTag(c.status)}</td>
    <td class="col-act"><a class="btn btn-sm" href="#/teach/courses/${c.id}">编辑</a></td>
  </tr>`;
}

function teachPack(c) {
  if (c.pack) return c.pack;
  if (COURSE_PACKS[c.id]) {
    c.pack = JSON.parse(JSON.stringify(COURSE_PACKS[c.id]));
    return c.pack;
  }
  c.pack = {
    code: String(c.id).toUpperCase(),
    sections: (c.chapters || []).map((title, i) => ({
      title,
      lessons: [{ no: (i + 1) + ".1", title, href: "#" }]
    })),
    files: [
      { name: c.title + " 讲义.pdf", size: "1.2 MB", by: (user() || {}).name || "管理员", date: "10-12 09:20", kind: "pdf" }
    ]
  };
  return c.pack;
}

function defaultQuizQuestions(chapter) {
  return [
    { q: "完成「" + chapter + "」前必须确认的事项？", type: "单选", point: chapter },
    { q: "「" + chapter + "」可否跳过？", type: "判断", point: chapter }
  ];
}

function teachQuizzes(c) {
  if (c.quizzes) return c.quizzes;
  const chapters = (c.chapters || []).slice(0, 3);
  const quizzes = chapters.map((ch, i) => ({
    id: c.id + "-q" + (i + 1),
    title: ch + " 随堂测",
    status: c.status === "草稿" ? "草稿" : (i ? "草稿" : "已发布"),
    pass: 60,
    minutes: 8,
    kind: "paper",
    questions: (i === 0 && QUIZ[c.id])
      ? QUIZ[c.id].map((item) => ({ q: item.q, type: "单选", point: ch }))
      : defaultQuizQuestions(ch)
  }));
  if (c.id === "liner") {
    quizzes.unshift({
      id: "liner-sim",
      title: "三维随堂练习",
      status: "已发布",
      pass: 80,
      minutes: 40,
      kind: "sim",
      questions: []
    });
  }
  if (!quizzes.length) {
    quizzes.push({
      id: c.id + "-q1",
      title: c.title + " 随堂测",
      status: "草稿",
      pass: 60,
      minutes: 8,
      kind: "paper",
      questions: []
    });
  }
  c.quizzes = quizzes.slice(0, 3);
  return c.quizzes;
}

function openEditCourseModal(c) {
  openModal({
    title: "编辑课程信息",
    body: `<label class="field-lab">课程名称<input class="field" id="m-title" value="${esc(c.title)}"></label>
      <label class="field-lab">适用岗位<input class="field" id="m-posts" value="${esc(c.posts)}"></label>
      <label class="field-lab">学时<input class="field" id="m-hours" value="${esc(c.hours)}"></label>
      <label class="field-lab">状态<select class="field" id="m-status">
        ${TEACH_COURSE_STATUSES.map((s) => `<option${s === c.status ? " selected" : ""}>${s}</option>`).join("")}
      </select></label>`,
    onOk: (dlg) => {
      c.title = dlg.querySelector("#m-title").value.trim() || c.title;
      c.posts = dlg.querySelector("#m-posts").value.trim() || c.posts;
      c.hours = dlg.querySelector("#m-hours").value.trim() || c.hours;
      const st = dlg.querySelector("#m-status").value;
      c.status = TEACH_COURSE_STATUSES.indexOf(st) >= 0 ? st : c.status;
      pushAudit("课程管理", "编辑课程", c.title);
      render();
    }
  });
}

function normalizeTeachHours(raw) {
  const v = String(raw || "").trim();
  if (!v) return "1.5 h";
  if (/\s*h\s*$/i.test(v)) return v.replace(/\s+/g, " ").trim();
  return v + " h";
}

function openTeachCourseModal() {
  const postOpts = POST_OPTS.map((p) => `<option>${esc(p)}</option>`).join("");
  openModal({
    title: "新建课程",
    body: `<label class="field-lab">课程名称<input class="field" id="m-title" placeholder="如球磨机结构认知"></label>
      <label class="field-lab">类型<select class="field" id="m-type">${TEACH_COURSE_CREATE_TYPES.map((t) => `<option>${esc(t)}</option>`).join("")}</select></label>
      <label class="field-lab">适用岗位<select class="field" id="m-posts">${postOpts}</select></label>
      <label class="field-lab">学时 h<input class="field num" id="m-hours" value="1.5" placeholder="1.5"></label>`,
    onOk: (dlg) => {
      const title = dlg.querySelector("#m-title").value.trim();
      if (!title) return false;
      const c = {
        id: "course-" + Date.now(),
        title,
        type: dlg.querySelector("#m-type").value,
        ver: "v0.1",
        status: "草稿",
        posts: dlg.querySelector("#m-posts").value || "机修",
        hours: normalizeTeachHours(dlg.querySelector("#m-hours").value),
        chapters: []
      };
      TEACH_COURSES.unshift(c);
      pushAudit("课程管理", "新建课程", title);
      go("#/teach/courses/" + c.id);
    }
  });
}

function teachCourseRows(vals) {
  const type = vals["f-type"];
  const status = vals["f-status"];
  const post = vals["f-post"];
  const kw = vals["f-q"];
  const list = TEACH_COURSES.filter((c) => {
    if (!hitAll(type) && c.type !== type) return false;
    if (!hitAll(status) && c.status !== status) return false;
    if (!hitAll(post) && String(c.posts).indexOf(post) < 0) return false;
    return hitKw(kw, [c.title, c.posts, c.type]);
  });
  const body = document.getElementById("teach-course-body");
  if (!body) return;
  body.innerHTML = list.length ? list.map(teachCourseListRow).join("") : emptyRow(7);
}

function pageTeachCourses() {
  shell("teach", crumb(["课程管理"]), `
    ${filterBar(
      filterSelect("f-type", "类型", uniqVals(TEACH_COURSES, "type")) +
      filterSelect("f-status", "状态", TEACH_COURSE_STATUSES) +
      filterSelect("f-post", "岗位", uniqPosts(TEACH_COURSES)) +
      filterSearch("f-q", "名称", "课程名称 / 岗位"),
      `<button type="button" class="btn btn-primary" id="add-course">新建</button>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>课程</th><th>类型</th><th>版本</th><th>岗位</th><th>学时</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody id="teach-course-body">${TEACH_COURSES.map(teachCourseListRow).join("")}</tbody>
    </table></div>`, { noSide: true });
  bindFilterBar(["f-type", "f-status", "f-post", "f-q"], teachCourseRows);
  document.getElementById("add-course").onclick = () => openTeachCourseModal();
}

function pageTeachCourse(id, tab, qid) {
  const c = TEACH_COURSES.find((x) => x.id === id);
  if (!c) return go("#/teach/courses");
  const pack = teachPack(c);
  const view = TEACH_COURSE_NAV.some((n) => n.id === tab) ? tab : "chapters";
  const quizList = teachQuizzes(c);
  const lessons = pack.sections.reduce((n, s) => n + s.lessons.length, 0);
  const nav = TEACH_COURSE_NAV.map((n) => {
    const href = n.id === "chapters" ? `#/teach/courses/${id}` : `#/teach/courses/${id}?tab=${n.id}`;
    return `<a class="course-nav-item${n.id === view ? " is-active" : ""}" href="${href}"><span>${esc(n.name)}</span></a>`;
  }).join("");

  let pane = "";
  if (view === "chapters") {
    const groups = pack.sections.map((s, si) => {
      const items = s.lessons.map((les, li) => `<button type="button" class="cat-lesson" data-si="${si}" data-li="${li}" data-title="${esc(les.title)}">
        <svg class="cat-lock" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7.5" width="9" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 7.5V5.2a2.5 2.5 0 0 1 5 0v2.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
        <span class="num">${esc(les.no)}</span>
        <strong>${esc(les.title)}</strong>
      </button>`).join("");
      return `<details class="cat-group" open>
        <summary class="cat-head"><span class="cat-no num">${si + 1}</span><b>${esc(s.title)}</b></summary>
        <div class="cat-body">${items}</div>
      </details>`;
    }).join("");
    pane = `
      <div class="course-pane-head">
        <span class="pane-dot"></span>
        <span>任务点：<b class="num">${lessons}</b></span>
        <div class="pane-bar" aria-hidden="true"><i style="width:100%"></i></div>
        <input class="field search" id="chapter-q" placeholder="章节 / 课时名称" aria-label="搜索章节">
      </div>
      <div class="pane-label-row">
        <p class="pane-label">目录</p>
        <div class="pane-actions">
          <button type="button" class="btn btn-sm" id="add-section">新增章节</button>
          <button type="button" class="btn btn-sm" id="add-lesson">新增课时</button>
        </div>
      </div>
      <div id="chapter-list">${groups || `<p class="page-lead">还没有章节。</p>`}</div>`;
  } else if (view === "quiz") {
    const quiz = qid ? quizList.find((x) => x.id === qid) : null;
    if (quiz) {
      const qs = quiz.questions.map((e, i) => `<tr>
        <td>${esc(e.q)}</td>
        <td>${esc(e.type)}</td>
        <td>${esc(e.point)}</td>
        <td><button type="button" class="btn-link edit-q" data-i="${i}">编辑</button></td>
      </tr>`).join("");
      pane = `
        <div class="course-pane-head">
          <span>${esc(quiz.title)}</span>
          ${statusTag(quiz.status)}
          <span class="tag tag-mute">${quiz.kind === "sim" ? "三维练习" : "不计入正式成绩"}</span>
          <div class="pane-actions">
            <button type="button" class="btn btn-sm" id="edit-quiz">测试信息</button>
            <button type="button" class="btn btn-sm" id="edit-paper">组卷规则</button>
            <button type="button" class="btn btn-sm btn-primary" id="add-q">新增题目</button>
            <a class="btn btn-sm" href="#/teach/courses/${id}?tab=quiz">返回测试</a>
          </div>
        </div>
        <p class="page-lead">${quiz.questions.length} 题 · 及格 ${quiz.pass} · ${quiz.minutes} 分钟。题目挂在本测试下，正式考试请到考试管理。</p>
        <div class="table-wrap file-table"><table>
          <thead><tr><th>题目</th><th>题型</th><th>知识点</th><th></th></tr></thead>
          <tbody>${qs || `<tr><td colspan="4">还没有题目。</td></tr>`}</tbody>
        </table></div>`;
    } else {
      const rows = quizList.map((qz) => `<a class="exam-row" href="#/teach/courses/${id}?tab=quiz&qid=${encodeURIComponent(qz.id)}">
        <span class="tag tag-info">${qz.kind === "sim" ? "三维" : "测试"}</span>
        <span class="exam-row-copy"><strong>${esc(qz.title)}</strong><em class="num">${qz.questions.length} 题 · 及格 ${qz.pass} · ${qz.minutes} 分钟</em></span>
        ${statusTag(qz.status)}
      </a>`).join("");
      pane = `
        <div class="course-pane-head">
          <span>全部测试</span>
          <span class="muted-count">当前共 ${quizList.length} 套</span>
          <button type="button" class="btn btn-sm btn-primary" id="add-quiz">新增测试</button>
          <input class="field search" id="quiz-q" placeholder="测试名称" aria-label="搜索测试">
        </div>
        <p class="page-lead">以测试为单位维护。进入某套后再改题目和规则，不在课程里平铺全部题目。</p>
        <div class="exam-rows" id="quiz-rows">${rows || `<p class="page-lead">还没有测试。</p>`}</div>`;
    }
  } else if (view === "files") {
    const rows = pack.files.map((f) => `<tr>
      <td>${fileKindMark(f.kind)}<span>${esc(f.name)}</span></td>
      <td class="num">${esc(f.size)}</td>
      <td>${esc(f.by)}</td>
      <td class="num">${esc(f.date)}</td>
    </tr>`).join("");
    pane = `
      <div class="course-pane-head">
        <span>全部文件</span>
        <span class="muted-count">当前共 ${pack.files.length} 个</span>
        <button type="button" class="btn btn-sm btn-primary" id="add-file">新增资料</button>
        <input class="field search" id="file-q" placeholder="文件名 / 创建者" aria-label="搜索资料">
      </div>
      <div class="table-wrap file-table"><table>
        <thead><tr><th>文件名</th><th>大小</th><th>创建者</th><th>创建日期</th></tr></thead>
        <tbody id="file-body">${rows}</tbody>
      </table></div>`;
  } else if (view === "record") {
    const exams = EXAM_SESSIONS.filter((e) => e.course === c.title);
    const n = exams.reduce((s, e) => s + e.n, 0) || 18;
    const donePct = n ? Math.round((exams.reduce((s, e) => s + (e.published || 0), 0) / n) * 100) : (c.status === "已发布" ? 62 : 0);
    pane = `
      <div class="record-kpis">
        <div class="record-kpi">
          <div><span>章节任务点</span><strong class="num">${lessons}<small> 项</small></strong></div>
          <div class="record-ring" style="--p:${donePct}%"><b class="num">${donePct}%</b><span>完成率</span></div>
        </div>
        <div class="record-kpi">
          <div><span>计划人数</span><strong class="num">${planHeadcountForCourse(c.id)}</strong></div>
        </div>
        <div class="record-kpi">
          <div><span>随堂测</span><strong class="num">${quizList.length}<small> 套</small></strong></div>
        </div>
      </div>
      <section class="record-card">
        <h3>学习任务</h3>
        <div class="task-row"><span>章节</span><div class="task-bar is-primary"><i style="width:100%"></i></div><b class="num">${lessons}</b></div>
        <div class="task-row"><span>随堂测</span><div class="task-bar is-ok"><i style="width:${quizList.length ? 100 : 0}%"></i></div><b class="num">${quizList.length}</b></div>
        <div class="task-row"><span>资料</span><div class="task-bar is-warn"><i style="width:${pack.files.length ? 100 : 0}%"></i></div><b class="num">${pack.files.length}</b></div>
      </section>`;
  } else if (view === "info") {
    pane = `
      <div class="course-pane-head">
        <span>课程信息</span>
        <button type="button" class="btn btn-sm" id="edit-course">编辑</button>
      </div>
      <dl class="meta-list meta-list--wide">
        <dt>版本</dt><dd class="num">${esc(c.ver)}</dd>
        <dt>状态</dt><dd>${statusTag(c.status)}</dd>
        <dt>岗位</dt><dd>${esc(c.posts)}</dd>
        <dt>类型</dt><dd>${esc(c.type)}</dd>
        <dt>学时</dt><dd>${esc(c.hours)}</dd>
        <dt>编码</dt><dd class="num">${esc(pack.code)}</dd>
      </dl>`;
  }

  shell("teach", "", `
    <div class="course-room">
      <aside class="course-side">
        <div class="course-cover-sm">${coverArt(c.id)}</div>
        <div class="course-side-meta">
          <strong>${esc(c.title)}</strong>
          <em>${esc(c.type)} · ${esc(pack.code)} · ${statusTag(c.status)}</em>
        </div>
        <nav class="course-side-nav" aria-label="课程栏目">${nav}</nav>
      </aside>
      <div class="course-pane">${pane}</div>
    </div>`, { hideHead: true, noSide: true, back: "#/teach/courses", title: c.title });

  const cq = document.getElementById("chapter-q");
  if (cq) {
    cq.oninput = () => {
      const kw = cq.value.trim();
      document.querySelectorAll(".cat-lesson").forEach((el) => {
        el.style.display = !kw || (el.getAttribute("data-title") || "").indexOf(kw) >= 0 ? "" : "none";
      });
    };
  }
  document.querySelectorAll(".cat-lesson[data-si]").forEach((btn) => {
    btn.onclick = () => {
      const si = Number(btn.getAttribute("data-si"));
      const li = Number(btn.getAttribute("data-li"));
      const les = pack.sections[si].lessons[li];
      openModal({
        title: "编辑课时",
        body: `<label class="field-lab">编号<input class="field" id="m-no" value="${esc(les.no)}"></label>
          <label class="field-lab">标题<input class="field" id="m-title" value="${esc(les.title)}"></label>`,
        onOk: (dlg) => {
          les.no = dlg.querySelector("#m-no").value.trim() || les.no;
          les.title = dlg.querySelector("#m-title").value.trim() || les.title;
          render();
        }
      });
    };
  });
  const addSec = document.getElementById("add-section");
  if (addSec) {
    addSec.onclick = () => {
      openModal({
        title: "新增章节",
        body: `<label class="field-lab">章节名称<input class="field" id="m-title" placeholder="如传动与润滑"></label>`,
        onOk: (dlg) => {
          const title = dlg.querySelector("#m-title").value.trim();
          if (!title) return;
          pack.sections.push({ title, lessons: [] });
          c.chapters.push(title);
          render();
        }
      });
    };
  }
  const addLes = document.getElementById("add-lesson");
  if (addLes) {
    addLes.onclick = () => {
      if (!pack.sections.length) {
        pack.sections.push({ title: "未命名章节", lessons: [] });
        c.chapters.push("未命名章节");
      }
      const last = pack.sections[pack.sections.length - 1];
      openModal({
        title: "新增课时",
        body: `<label class="field-lab">标题<input class="field" id="m-title" placeholder="课时名称"></label>`,
        onOk: (dlg) => {
          const title = dlg.querySelector("#m-title").value.trim();
          if (!title) return;
          last.lessons.push({ no: last.lessons.length + 1 + ".1", title, href: "#" });
          render();
        }
      });
    };
  }
  const qq = document.getElementById("quiz-q");
  if (qq) {
    qq.oninput = () => {
      const kw = qq.value.trim();
      document.querySelectorAll("#quiz-rows .exam-row").forEach((row) => {
        row.style.display = !kw || row.textContent.indexOf(kw) >= 0 ? "" : "none";
      });
    };
  }
  const addQuiz = document.getElementById("add-quiz");
  if (addQuiz) {
    addQuiz.onclick = () => {
      openModal({
        title: "新增测试",
        body: `<label class="field-lab">测试名称<input class="field" id="m-title" placeholder="如衬板结构随堂测"></label>
          <label class="field-lab">及格线<input class="field" id="m-pass" value="60"></label>
          <label class="field-lab">时长（分钟）<input class="field" id="m-min" value="8"></label>
          <label class="field-lab">状态<select class="field" id="m-status"><option>草稿</option><option>已发布</option></select></label>`,
        onOk: (dlg) => {
          const title = dlg.querySelector("#m-title").value.trim();
          if (!title) return;
          quizList.push({
            id: c.id + "-q" + Date.now(),
            title,
            status: dlg.querySelector("#m-status").value,
            pass: Number(dlg.querySelector("#m-pass").value) || 60,
            minutes: Number(dlg.querySelector("#m-min").value) || 8,
            kind: "paper",
            questions: []
          });
          render();
        }
      });
    };
  }
  const currentQuiz = qid ? quizList.find((x) => x.id === qid) : null;
  const editQuiz = document.getElementById("edit-quiz");
  if (editQuiz && currentQuiz) {
    editQuiz.onclick = () => {
      openModal({
        title: "测试信息",
        body: `<label class="field-lab">测试名称<input class="field" id="m-title" value="${esc(currentQuiz.title)}"></label>
          <label class="field-lab">状态<select class="field" id="m-status">
            ${TEACH_COURSE_STATUSES.map((s) => `<option${s === currentQuiz.status ? " selected" : ""}>${s}</option>`).join("")}
          </select></label>`,
        onOk: (dlg) => {
          currentQuiz.title = dlg.querySelector("#m-title").value.trim() || currentQuiz.title;
          const st = dlg.querySelector("#m-status").value;
          currentQuiz.status = TEACH_COURSE_STATUSES.indexOf(st) >= 0 ? st : currentQuiz.status;
          render();
        }
      });
    };
  }
  const editPaper = document.getElementById("edit-paper");
  if (editPaper && currentQuiz) {
    editPaper.onclick = () => {
      openModal({
        title: "组卷规则",
        body: `<label class="field-lab">及格线<input class="field" id="m-pass" value="${currentQuiz.pass}"></label>
          <label class="field-lab">时长（分钟）<input class="field" id="m-min" value="${currentQuiz.minutes}"></label>
          <p class="page-lead">规则只作用于本套测试。正式考试请到考试管理。</p>`,
        onOk: (dlg) => {
          currentQuiz.pass = Number(dlg.querySelector("#m-pass").value) || currentQuiz.pass;
          currentQuiz.minutes = Number(dlg.querySelector("#m-min").value) || currentQuiz.minutes;
          render();
        }
      });
    };
  }
  const addQ = document.getElementById("add-q");
  if (addQ && currentQuiz) {
    addQ.onclick = () => {
      openModal({
        title: "新增题目",
        body: `<label class="field-lab">题干<input class="field" id="m-q" placeholder="题干"></label>
          <label class="field-lab">题型<select class="field" id="m-type"><option>单选</option><option>判断</option><option>关键安全</option></select></label>
          <label class="field-lab">知识点<input class="field" id="m-pt" placeholder="如停电挂牌"></label>`,
        onOk: (dlg) => {
          const q = dlg.querySelector("#m-q").value.trim();
          if (!q) return;
          currentQuiz.questions.push({ q, type: dlg.querySelector("#m-type").value, point: dlg.querySelector("#m-pt").value.trim() || "未分类" });
          render();
        }
      });
    };
  }
  document.querySelectorAll(".edit-q").forEach((btn) => {
    btn.onclick = () => {
      if (!currentQuiz) return;
      const item = currentQuiz.questions[Number(btn.getAttribute("data-i"))];
      openModal({
        title: "编辑题目",
        body: `<label class="field-lab">题干<input class="field" id="m-q" value="${esc(item.q)}"></label>
          <label class="field-lab">题型<select class="field" id="m-type">
            ${["单选", "判断", "关键安全"].map((s) => `<option${s === item.type ? " selected" : ""}>${s}</option>`).join("")}
          </select></label>
          <label class="field-lab">知识点<input class="field" id="m-pt" value="${esc(item.point)}"></label>`,
        onOk: (dlg) => {
          item.q = dlg.querySelector("#m-q").value.trim() || item.q;
          item.type = dlg.querySelector("#m-type").value;
          item.point = dlg.querySelector("#m-pt").value.trim() || item.point;
          render();
        }
      });
    };
  });
  const fq = document.getElementById("file-q");
  if (fq) {
    fq.oninput = () => {
      const kw = fq.value.trim();
      document.querySelectorAll("#file-body tr").forEach((tr) => {
        tr.style.display = !kw || tr.textContent.indexOf(kw) >= 0 ? "" : "none";
      });
    };
  }
  const addFile = document.getElementById("add-file");
  if (addFile) {
    addFile.onclick = () => {
      openModal({
        title: "新增资料",
        body: `<label class="field-lab">文件名<input class="field" id="m-name" placeholder="如作业票样例.pdf"></label>
          <label class="field-lab">类型<select class="field" id="m-kind"><option value="pdf">PDF</option><option value="ppt">PPT</option><option value="doc">文档</option><option value="xls">表格</option><option value="folder">文件夹</option></select></label>`,
        onOk: (dlg) => {
          const name = dlg.querySelector("#m-name").value.trim();
          if (!name) return;
          pack.files.push({ name, size: "—", by: user().name, date: "11-12 17:40", kind: dlg.querySelector("#m-kind").value });
          render();
        }
      });
    };
  }
  const editCourse = document.getElementById("edit-course");
  if (editCourse) editCourse.onclick = () => openEditCourseModal(c);
}

function theoryQuestionTypes() {
  return ["单选", "多选", "判断", "简答"];
}

function defaultOptionsForType(type) {
  if (type === "判断") return ["是", "否"];
  return ["", "", "", ""];
}

function optionLetter(i) {
  return String.fromCharCode(65 + i);
}

function questionFields(kind, item, bank) {
  const courseField = questionCourseFieldHtml(item, bank);
  if (kind === "实操") {
    const type = item ? item.type : "关键安全";
    const types = ["关键安全", "扣分"];
    return `${courseField}
        <label class="field-lab">题干<input class="field" id="m-q" value="${item ? esc(item.q) : ""}" placeholder="评分点描述"></label>
        <label class="field-lab">类型<select class="field" id="m-type">
          ${types.map((s) => `<option${s === type ? " selected" : ""}>${s}</option>`).join("")}
        </select></label>
        <label class="field-lab">步骤<input class="field" id="m-pt" value="${item ? esc(item.point) : ""}" placeholder="如停电挂牌"></label>`;
  }
  const type = item ? item.type : "单选";
  return `${courseField}
        <label class="field-lab">题干<input class="field" id="m-q" value="${item ? esc(item.q) : ""}" placeholder="题干"></label>
        <label class="field-lab">题型<select class="field" id="m-type">
          ${theoryQuestionTypes().map((s) => `<option${s === type ? " selected" : ""}>${s}</option>`).join("")}
        </select></label>
        <label class="field-lab">知识点<input class="field" id="m-pt" value="${item ? esc(item.point) : ""}" placeholder="如停电挂牌"></label>
        <div id="m-choice-block">
          <div class="pane-label-row" style="margin-top:4px">
            <p class="pane-label">选项</p>
            <button type="button" class="btn btn-sm" id="m-opt-add">添加选项</button>
          </div>
          <div id="m-opt-list" class="question-opt-list"></div>
        </div>
        <div id="m-ans-block"></div>`;
}

function bindQuestionForm(dlg, kind, item) {
  if (kind === "实操") return;
  const optList = dlg.querySelector("#m-opt-list");
  const ansBlock = dlg.querySelector("#m-ans-block");
  const addBtn = dlg.querySelector("#m-opt-add");
  const typeEl = dlg.querySelector("#m-type");
  if (!optList || !ansBlock || !typeEl) return;

  let firstPaint = true;
  let lastType = item ? item.type : typeEl.value;

  const readOptsFromDom = () => {
    const rows = [];
    optList.querySelectorAll("[data-opt]").forEach((inp) => rows.push(inp.value));
    return rows;
  };

  const getSelectedAns = () => {
    const type = typeEl.value;
    if (type === "多选") {
      return Array.from(ansBlock.querySelectorAll("#m-ans-list input[data-ans]:checked")).map((inp) => Number(inp.getAttribute("data-ans")));
    }
    const a = dlg.querySelector("#m-a");
    return a ? Number(a.value) : 0;
  };

  const paintAnswers = (type, options, answers) => {
    const letters = options.map((_, i) => optionLetter(i));
    if (type === "多选") {
      const picked = Array.isArray(answers) ? answers : [];
      ansBlock.innerHTML = `<p class="pane-label">正确答案（可多选）</p>
        <div class="people-checks" id="m-ans-list">${letters.map((lb, i) => {
          const on = picked.indexOf(i) >= 0;
          const filled = String(options[i] || "").trim();
          return `<label><input type="checkbox" data-ans="${i}"${on ? " checked" : ""}${filled ? "" : " disabled"}> ${lb}. ${esc(filled || "—")}</label>`;
        }).join("")}</div>`;
      return;
    }
    const sel = answers == null ? 0 : Number(answers);
    ansBlock.innerHTML = `<label class="field-lab">正确答案<select class="field" id="m-a">
        ${letters.map((lb, i) => {
          const filled = String(options[i] || "").trim();
          return `<option value="${i}"${sel === i ? " selected" : ""}${filled ? "" : " disabled"}>${lb}${filled ? ". " + esc(filled) : ""}</option>`;
        }).join("")}
      </select></label>`;
  };

  const paintOptions = () => {
    const type = typeEl.value;
    const choice = dlg.querySelector("#m-choice-block");
    if (type === "简答") {
      lastType = type;
      firstPaint = false;
      if (addBtn) addBtn.classList.add("is-hidden");
      if (choice) choice.classList.add("is-hidden");
      optList.innerHTML = "";
      ansBlock.innerHTML = `<label class="field-lab">参考答案<textarea class="field paper-area" id="m-ref">${item ? esc(item.refAnswer || "") : ""}</textarea></label>
        <label class="field-lab">评分标准<textarea class="field paper-area" id="m-rubric">${item ? esc(item.rubric || "") : ""}</textarea></label>`;
      return;
    }
    if (choice) choice.classList.remove("is-hidden");
    const typeChanged = type !== lastType;
    if (typeChanged) {
      lastType = type;
      if (dlg._optDraft) delete dlg._optDraft;
    }

    let savedAns;
    if (firstPaint && item && item.type === type) {
      savedAns = type === "多选"
        ? (Array.isArray(item.a) ? item.a.slice() : [])
        : (item.a != null ? item.a : 0);
    } else if (typeChanged) {
      savedAns = type === "多选" ? [] : 0;
    } else {
      savedAns = getSelectedAns();
    }

    let options;
    const prev = dlg._optDraft || readOptsFromDom();
    if (dlg._optDraft) delete dlg._optDraft;
    if (typeChanged) {
      options = defaultOptionsForType(type);
    } else if (firstPaint && item && item.type === type && item.options && item.options.length) {
      options = item.options.slice();
    } else if (prev.length) {
      options = type === "判断" ? prev.slice(0, 2) : prev.slice();
    } else {
      options = defaultOptionsForType(type);
    }

    if (type === "判断") {
      options = [options[0] || "是", options[1] || "否"];
      if (addBtn) addBtn.classList.add("is-hidden");
    } else {
      while (options.length < 4) options.push("");
      if (addBtn) addBtn.classList.remove("is-hidden");
    }
    firstPaint = false;

    optList.innerHTML = options.map((text, i) => {
      const canDrop = type !== "判断" && options.length > 2;
      return `<label class="field-lab question-opt-row">选项 ${optionLetter(i)}
        <span class="question-opt-row__ctrl">
          <input class="field" data-opt="${i}" value="${esc(text)}">
          ${canDrop ? `<button type="button" class="btn-link" data-rm-opt="${i}">删除</button>` : ""}
        </span>
      </label>`;
    }).join("");
    optList.querySelectorAll("[data-rm-opt]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute("data-rm-opt"));
        const next = readOptsFromDom();
        if (next.length <= 2) return;
        next.splice(idx, 1);
        dlg._optDraft = next;
        paintOptions();
      };
    });
    optList.querySelectorAll("[data-opt]").forEach((inp) => {
      inp.oninput = () => paintAnswers(typeEl.value, readOptsFromDom(), getSelectedAns());
    });
    paintAnswers(type, options, savedAns);
  };

  if (addBtn) {
    addBtn.onclick = () => {
      const next = readOptsFromDom();
      next.push("");
      dlg._optDraft = next;
      paintOptions();
    };
  }
  typeEl.onchange = paintOptions;
  paintOptions();
}

function readQuestionForm(dlg, kind) {
  const q = dlg.querySelector("#m-q").value.trim();
  if (!q) return null;
  const type = dlg.querySelector("#m-type").value;
  const point = dlg.querySelector("#m-pt").value.trim() || "未分类";
  const courseId = (dlg.querySelector("#m-course") || {}).value || "";
  const courseRec = courseId ? TEACH_COURSES.find((c) => c.id === courseId) : null;
  const item = { q, type, point, courseId, course: courseRec ? courseRec.title : "" };
  if (kind === "实操") return item;
  if (type === "简答") {
    item.options = [];
    item.a = "";
    item.refAnswer = ((dlg.querySelector("#m-ref") || {}).value || "").trim();
    item.rubric = ((dlg.querySelector("#m-rubric") || {}).value || "").trim();
    return item;
  }
  const optList = dlg.querySelector("#m-opt-list");
  const options = [];
  if (optList) {
    optList.querySelectorAll("[data-opt]").forEach((inp) => {
      const v = inp.value.trim();
      if (v) options.push(v);
    });
  }
  if (type === "判断") {
    if (options.length < 2) return null;
    item.options = options.slice(0, 2);
    item.a = Number(dlg.querySelector("#m-a").value);
  } else if (type === "多选") {
    if (options.length < 2) return null;
    item.options = options;
    item.a = [];
    dlg.querySelectorAll("#m-ans-list input[data-ans]:checked").forEach((inp) => {
      item.a.push(Number(inp.getAttribute("data-ans")));
    });
    if (!item.a.length) return null;
  } else {
    if (options.length < 2) return null;
    item.options = options;
    item.a = Number(dlg.querySelector("#m-a").value);
  }
  return item;
}

function demoImportQuestions(b) {
  const stamp = Date.now();
  if (b.kind === "实操") {
    return [
      { id: b.id + "-imp" + stamp + "1", q: "未按顺序泄压", type: "扣分", point: "泄压确认" },
      { id: b.id + "-imp" + stamp + "2", q: "检修口令复核缺失", type: "关键安全", point: "作业前确认" }
    ];
  }
  return [
    { id: b.id + "-imp" + stamp + "1", q: "旋转部件检修前必须先执行哪一步？", type: "单选", point: "隔离", options: ["试运转", "停电挂牌", "加润滑油"], a: 1 },
    { id: b.id + "-imp" + stamp + "2", q: "检修通道必须保持畅通？", type: "判断", point: "现场管理", options: ["是", "否"], a: 0 }
  ];
}

function openImportQuestions(bank) {
  const pick = bank
    ? ""
    : `<label class="field-lab">导入到<select class="field" id="m-bank">${theoryBanks().map((b) => `<option value="${esc(b.id)}">${esc(b.title)}</option>`).join("")}</select></label>`;
  openModal({
    title: "导入题目",
    body: `${pick}<label class="field-lab">文件<input class="field" type="file" id="m-file" accept=".xlsx,.xls,.csv"></label>`,
    ok: "导入",
    onOk: (dlg) => {
      const id = bank ? bank.id : dlg.querySelector("#m-bank").value;
      const b = bankById(id);
      if (!b) return;
      b.questions.push(...demoImportQuestions(b));
      if (bank) render();
      else go("#/teach/bank/" + b.id);
    }
  });
}

function bankListRow(b) {
  return `<tr>
    <td>${esc(b.title)}</td>
    <td>${esc(b.course)}</td>
    <td class="num">${b.questions.length}</td>
    <td>${esc(b.posts)}</td>
    <td class="col-act"><a class="btn btn-sm" href="#/teach/bank/${b.id}">详情</a></td>
  </tr>`;
}

function paintBankList(vals) {
  const course = vals["f-course"];
  const kw = vals["f-q"];
  const list = theoryBanks().filter((b) => {
    if (!hitAll(course) && b.course !== course) return false;
    return hitKw(kw, [b.title, b.course, b.posts]);
  });
  const body = document.getElementById("bank-body");
  if (body) body.innerHTML = list.length ? list.map(bankListRow).join("") : emptyRow(5);
}

function openBankModal() {
  const courseOpts = TEACH_COURSES.map((c) => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join("");
  openModal({
    title: "新建题库",
    body: `<label class="field-lab">名称<input class="field" id="m-title" placeholder="题库名称"></label>
      <label class="field-lab">关联课程<select class="field" id="m-course">${courseOpts}</select></label>`,
    onOk: (dlg) => {
      const title = dlg.querySelector("#m-title").value.trim();
      if (!title) return false;
      const courseId = dlg.querySelector("#m-course").value;
      const course = TEACH_COURSES.find((c) => c.id === courseId);
      const id = "bank-" + Date.now();
      QUESTION_BANKS.unshift({
        id,
        title,
        course: course ? course.title : "",
        courseId: courseId || "",
        posts: course ? course.posts : "",
        kind: "理论",
        questions: []
      });
      pushAudit("考试管理", "新建题库", title);
      go("#/teach/bank/" + id);
    }
  });
}

function pageBank() {
  shell("bank", crumb(["考试管理", "题库管理"]), `
    ${filterBar(
      filterSelect("f-course", "关联课程", uniqVals(theoryBanks(), "course")) +
      filterSearch("f-q", "名称", "题库名称 / 岗位"),
      `<button type="button" class="btn" id="import-bank">导入</button><button type="button" class="btn btn-primary" id="add-bank">新建</button>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>题库</th><th>关联课程</th><th>题量</th><th>岗位</th><th class="col-act">操作</th></tr></thead>
      <tbody id="bank-body">${theoryBanks().map(bankListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(["f-course", "f-q"], paintBankList);
  document.getElementById("import-bank").onclick = () => openImportQuestions();
  document.getElementById("add-bank").onclick = () => openBankModal();
}

function pageBankDetail(id) {
  const b = bankById(id);
  if (!b) return go("#/teach/bank");
  const paintQs = (vals) => {
    const type = vals ? vals["f-type"] : "全部";
    const kw = vals ? vals["f-q"] : "";
    const rows = b.questions.map((e, i) => ({ e, i })).filter(({ e }) => {
      if (!hitAll(type) && e.type !== type) return false;
      return hitKw(kw, [e.q, e.point || "", questionCourseTitle(e, b)]);
    });
    const body = document.getElementById("bank-q-body");
    if (!body) return;
    if (!b.questions.length) {
      body.innerHTML = `<tr><td colspan="5">还没有题目。</td></tr>`;
      return;
    }
    body.innerHTML = rows.length ? rows.map(({ e, i }) => `<tr>
      <td>${esc(e.q)}</td>
      <td>${esc(questionCourseTitle(e, b))}</td>
      <td class="col-type">${esc(e.type)}</td>
      <td class="col-point">${esc(e.point)}</td>
      <td class="col-act"><button type="button" class="btn-link edit-q" data-i="${i}">编辑</button></td>
    </tr>`).join("") : emptyRow(5);
    body.querySelectorAll(".edit-q").forEach((btn) => {
      btn.onclick = () => {
        const item = b.questions[Number(btn.getAttribute("data-i"))];
        openModal({
          title: "编辑题目",
          klass: "modal-form modal-question",
          body: questionFields(b.kind, item, b),
          bind: (dlg) => bindQuestionForm(dlg, b.kind, item),
          onOk: (dlg) => {
            const next = readQuestionForm(dlg, b.kind);
            if (!next) return false;
            Object.assign(item, next);
            render();
          }
        });
      };
    });
  };
  shell("bank", crumb(["考试管理", b.title]), `
    <div class="page-head">
      <div><h2 class="course-focus-title">${esc(b.title)}</h2></div>
      <div>
        <button type="button" class="btn" id="import-q">导入</button>
        <button type="button" class="btn btn-primary" id="add-q">新增题目</button>
        <a class="btn" href="#/teach/bank">返回</a>
      </div>
    </div>
    ${filterBar(
      filterSelect("f-type", "题型", uniqVals(b.questions, "type")) +
      filterSearch("f-q", "题目", "题干 / 课程 / 知识点")
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>题目</th><th>课程</th><th class="col-type">题型</th><th class="col-point">知识点</th><th class="col-act"></th></tr></thead>
      <tbody id="bank-q-body"></tbody>
    </table></div>`);
  paintQs();
  bindFilterBar(["f-type", "f-q"], paintQs);
  document.getElementById("import-q").onclick = () => openImportQuestions(b);
  document.getElementById("add-q").onclick = () => {
    openModal({
      title: "新增题目",
      klass: "modal-form modal-question",
      body: questionFields(b.kind, null, b),
      bind: (dlg) => bindQuestionForm(dlg, b.kind, null),
      onOk: (dlg) => {
        const item = readQuestionForm(dlg, b.kind);
        if (!item) return false;
        item.id = b.id + "-q" + Date.now();
        if (!item.courseId && b.courseId) {
          item.courseId = b.courseId;
          item.course = b.course || "";
        }
        b.questions.push(item);
        render();
      }
    });
  };
}

function paperListRow(p) {
  return `<tr>
    <td>${esc(p.title)}</td>
    <td><span class="tag tag-info">${esc(p.kind)}</span></td>
    <td>${esc(p.course)}</td>
    <td class="num">${paperQuestionCount(p)}</td>
    <td class="num">${p.pass}</td>
    <td class="num">${p.minutes}</td>
    <td>${statusTag(p.status)}</td>
    <td class="col-act"><a class="btn btn-sm" href="#/teach/papers/${p.id}">详情</a></td>
  </tr>`;
}

function paintPaperList(vals) {
  const kind = vals["f-kind"];
  const status = vals["f-status"];
  const course = vals["f-course"];
  const kw = vals["f-q"];
  const list = PAPERS.filter((p) => {
    if (!hitAll(kind) && p.kind !== kind) return false;
    if (!hitAll(status) && p.status !== status) return false;
    if (!hitAll(course) && p.course !== course) return false;
    return hitKw(kw, [p.title, p.course, p.posts || ""]);
  });
  const body = document.getElementById("paper-body");
  if (body) body.innerHTML = list.length ? list.map(paperListRow).join("") : emptyRow(8);
}

function pagePapers() {
  shell("bank", crumb(["考试管理", "试卷管理"]), `
    ${filterBar(
      filterSelect("f-kind", "类型", uniqVals(PAPERS, "kind")) +
      filterSelect("f-status", "状态", uniqVals(PAPERS, "status")) +
      filterSelect("f-course", "关联课程", uniqVals(PAPERS, "course")) +
      filterSearch("f-q", "名称", "试卷名称 / 课程"),
      `<button type="button" class="btn btn-primary" id="add-paper">新建试卷</button>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>试卷</th><th>类型</th><th>关联课程</th><th>题量</th><th>及格</th><th>时长</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody id="paper-body">${PAPERS.map(paperListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(["f-kind", "f-status", "f-course", "f-q"], paintPaperList);
  document.getElementById("add-paper").onclick = () => {
    const courseOpts = TEACH_COURSES.map((c) => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join("");
    openModal({
      title: "新建试卷",
      body: `<label class="field-lab">名称<input class="field" id="m-title" placeholder="试卷名称"></label>
        <label class="field-lab">类型<select class="field" id="m-kind"><option>理论</option><option>实操</option></select></label>
        <label class="field-lab">关联课程<select class="field" id="m-course">${courseOpts}</select></label>`,
      onOk: (dlg) => {
        const title = dlg.querySelector("#m-title").value.trim();
        if (!title) return;
        const courseId = dlg.querySelector("#m-course").value;
        const course = TEACH_COURSES.find((c) => c.id === courseId);
        const kind = dlg.querySelector("#m-kind").value;
        const p = {
          id: "paper-" + Date.now(),
          title,
          kind,
          course: course ? course.title : "",
          courseId: course ? course.id : "",
          bankId: "",
          pickBankId: "",
          posts: course ? course.posts : "",
          status: "草稿",
          pass: kind === "实操" ? 80 : 60,
          minutes: kind === "实操" ? 40 : 20,
          attempts: 1,
          shuffleQ: false,
          shuffleOpt: false,
          halfOnMiss: kind !== "实操",
          switchLimit: 0,
          publishStart: "",
          publishEnd: "",
          qids: [],
          questions: [],
          sections: []
        };
        PAPERS.push(p);
        go("#/teach/papers/" + p.id);
      }
    });
  };
}

function isObjectiveQ(q) {
  return q && (q.type === "单选" || q.type === "多选" || q.type === "判断");
}

function isSubjectiveQ(q) {
  return q && q.type === "简答";
}

function cnSect(i) {
  return ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"][i] || String(i + 1);
}

function sectionTitleForType(type, kind) {
  if (kind === "实操") return "评分点";
  if (type === "单选") return "单选题";
  if (type === "多选") return "多选题";
  if (type === "判断") return "判断题";
  if (type === "简答") return "简答题";
  return type || "题目";
}

function paperHasAnswers(p) {
  return EXAM_SESSIONS.some((ex) => ex.paperId === p.id && (ex.rows || []).some((r) => r.status === "已交卷"));
}

function paperLocked(p) {
  return p.status === "已发布" && paperHasAnswers(p);
}

function paperQById(p, id) {
  return (p.questions || []).find((q) => q.id === id) || null;
}

function paperQuestionsOrdered(p) {
  const map = {};
  (p.questions || []).forEach((q) => { map[q.id] = q; });
  const out = [];
  (p.sections || []).forEach((sec) => {
    (sec.qids || []).forEach((id) => { if (map[id]) out.push(map[id]); });
  });
  return out.length ? out : (p.questions || []);
}

function paperTotalScore(p) {
  return paperQuestionsOrdered(p).reduce((s, q) => s + (Number(q.score) || 0), 0);
}

function syncPaperQids(p) {
  const ids = [];
  (p.sections || []).forEach((sec) => {
    sec.qids = (sec.qids || []).filter((id) => paperQById(p, id));
    sec.qids.forEach((id) => ids.push(id));
  });
  p.sections = (p.sections || []).filter((sec) => sec.qids.length);
  p.qids = ids;
  const map = {};
  (p.questions || []).forEach((q) => { map[q.id] = q; });
  p.questions = ids.map((id) => map[id]).filter(Boolean);
}

function ensurePaperEdit(p) {
  if (!p.questions) p.questions = [];
  if (!p.questions.length && p.qids && p.qids.length) p.questions = questionsForPaper(p);
  const have = {};
  p.questions.forEach((q) => { have[q.id] = true; });
  (p.qids || []).forEach((id) => {
    if (have[id]) return;
    const src = questionById(id);
    if (src) {
      p.questions.push(cloneQuestion(src));
      have[id] = true;
    }
  });
  if (p.attempts == null) p.attempts = 1;
  if (p.shuffleQ == null) p.shuffleQ = false;
  if (p.shuffleOpt == null) p.shuffleOpt = false;
  if (p.halfOnMiss == null) p.halfOnMiss = p.kind !== "实操";
  if (p.switchLimit == null) p.switchLimit = 0;
  if (p.publishStart == null) p.publishStart = "";
  if (p.publishEnd == null) p.publishEnd = "";
  if (!p.audiencePosts) {
    p.audiencePosts = String(p.posts || "").split(/[\/、,，]+/).map((s) => s.trim()).filter(Boolean);
  }
  const n = p.questions.length;
  const even = n ? Math.floor(100 / n) : 0;
  let rem = n ? 100 - even * n : 0;
  p.questions.forEach((q, i) => {
    if (q.score == null) q.score = even + (i < rem ? 1 : 0);
    if (!q.difficulty) q.difficulty = "中";
    if (q.refAnswer == null) q.refAnswer = "";
    if (q.rubric == null) q.rubric = "";
    if (q.allowAttach == null) q.allowAttach = false;
    if (!q.options) q.options = [];
  });
  if (!p.sections || !p.sections.length) {
    const groups = [];
    const map = {};
    p.questions.forEach((q) => {
      const title = sectionTitleForType(q.type, p.kind);
      if (!map[title]) {
        map[title] = { id: "sec-" + title, title, qids: [] };
        groups.push(map[title]);
      }
      map[title].qids.push(q.id);
    });
    p.sections = groups;
  }
  syncPaperQids(p);
}

function paperIssues(p) {
  const qs = paperQuestionsOrdered(p);
  const issues = [];
  if (!qs.length) issues.push("试卷还没有题目");
  const total = paperTotalScore(p);
  if (qs.length && total !== 100) issues.push("题目分值合计 " + total + "，与满分 100 不一致");
  qs.forEach((q, i) => {
    const n = i + 1;
    if (isObjectiveQ(q)) {
      const miss = q.type === "多选" ? !Array.isArray(q.a) || !q.a.length : q.a == null || q.a === "";
      if (miss) issues.push("第 " + n + " 题缺正确答案");
    }
    if (isSubjectiveQ(q) && !String(q.refAnswer || "").trim()) issues.push("第 " + n + " 题缺参考答案");
  });
  if (p.publishStart && p.publishEnd) {
    const a0 = Date.parse(String(p.publishStart).replace("T", " ").replace(/-/g, "/"));
    const a1 = Date.parse(String(p.publishEnd).replace("T", " ").replace(/-/g, "/"));
    if (!a0 || !a1 || a0 >= a1) issues.push("发布时间窗起止无效");
    else {
      const hit = PAPERS.find((o) => {
        if (o.id === p.id || o.courseId !== p.courseId || !o.publishStart || !o.publishEnd) return false;
        const b0 = Date.parse(String(o.publishStart).replace("T", " ").replace(/-/g, "/"));
        const b1 = Date.parse(String(o.publishEnd).replace("T", " ").replace(/-/g, "/"));
        return b0 && b1 && a0 < b1 && b0 < a1;
      });
      if (hit) issues.push("时间窗与《" + hit.title + "》冲突");
    }
  }
  return issues;
}

function paperFindSection(p, qid) {
  return (p.sections || []).find((s) => (s.qids || []).indexOf(qid) >= 0) || null;
}

function paperEnsureSection(p, type) {
  const title = sectionTitleForType(type, p.kind);
  let sec = (p.sections || []).find((s) => s.title === title);
  if (!sec) {
    sec = { id: "sec-" + title + "-" + Date.now(), title, qids: [] };
    p.sections = p.sections || [];
    p.sections.push(sec);
  }
  return sec;
}

function paperFlatQids(p) {
  const flat = [];
  (p.sections || []).forEach((s) => (s.qids || []).forEach((id) => flat.push(id)));
  return flat;
}

function paperRebuildSectionsFromFlat(p, flat) {
  const sections = [];
  let cur = null;
  flat.forEach((qid) => {
    const q = paperQById(p, qid);
    if (!q) return;
    const title = sectionTitleForType(q.type, p.kind);
    if (!cur || cur.title !== title) {
      cur = { id: "sec-" + title + "-" + sections.length + "-" + Date.now(), title, qids: [] };
      sections.push(cur);
    }
    cur.qids.push(qid);
  });
  p.sections = sections;
  syncPaperQids(p);
}

function paperInsertQuestions(p, items, afterQid) {
  const anchor = afterQid != null && afterQid !== "" ? afterQid : paperEditUi.qid;
  const flat = paperFlatQids(p);
  let insertAt = flat.length;
  if (anchor && flat.indexOf(anchor) >= 0) insertAt = flat.indexOf(anchor) + 1;
  const newIds = [];
  items.forEach((src) => {
    if (paperQById(p, src.id)) return;
    const q = cloneQuestion(src);
    if (q.score == null) q.score = 10;
    p.questions.push(q);
    newIds.push(q.id);
  });
  if (!newIds.length) return;
  flat.splice(insertAt, 0, ...newIds);
  paperRebuildSectionsFromFlat(p, flat);
  paperEditUi.qid = newIds[newIds.length - 1];
}

function paperBankFilterRow(label, id, optsHtml) {
  return `<label class="paper-bank-filter"><span>${esc(label)}</span><select class="field" id="${id}">${optsHtml}</select></label>`;
}

function paperMoveQuestion(p, qid, dir) {
  const sec = paperFindSection(p, qid);
  if (!sec) return;
  const i = sec.qids.indexOf(qid);
  const si = p.sections.indexOf(sec);
  if (dir < 0) {
    if (i > 0) {
      sec.qids.splice(i, 1);
      sec.qids.splice(i - 1, 0, qid);
    } else if (si > 0) {
      sec.qids.splice(i, 1);
      p.sections[si - 1].qids.push(qid);
    }
  } else if (i < sec.qids.length - 1) {
    sec.qids.splice(i, 1);
    sec.qids.splice(i + 1, 0, qid);
  } else if (si < p.sections.length - 1) {
    sec.qids.splice(i, 1);
    p.sections[si + 1].qids.unshift(qid);
  }
  syncPaperQids(p);
}

function remapAnswerIndex(a, from, to) {
  const map = (i) => {
    if (i === from) return to;
    if (from < to && i > from && i <= to) return i - 1;
    if (from > to && i >= to && i < from) return i + 1;
    return i;
  };
  return Array.isArray(a) ? a.map(map) : map(Number(a));
}

function paperBankPool(p) {
  if (p.kind === "实操") return SOP_SCORE_ITEMS;
  const banks = banksForPaperKind(p.kind);
  const out = [];
  banks.forEach((b) => (b.questions || []).forEach((q) => out.push(q)));
  return out;
}

function paperBankFiltered(p) {
  const on = {};
  (p.qids || []).forEach((id) => { on[id] = true; });
  const type = (document.getElementById("pb-type") || {}).value || "全部";
  const point = (document.getElementById("pb-point") || {}).value || "全部";
  const diff = (document.getElementById("pb-diff") || {}).value || "全部";
  const kw = ((document.getElementById("pb-kw") || {}).value || "").trim();
  return paperBankPool(p).filter((q) => {
    if (on[q.id]) return false;
    if (type !== "全部" && q.type !== type) return false;
    if (point !== "全部" && q.point !== point) return false;
    if (p.kind !== "实操" && diff !== "全部" && (q.difficulty || "中") !== diff) return false;
    return hitKw(kw, [q.q, q.point, q.type]);
  });
}

function paintPaperAlert(p, locked) {
  const box = document.getElementById("paper-ed-alert");
  if (!box) return;
  if (locked) {
    box.className = "paper-ed-alert is-lock";
    box.hidden = false;
    box.textContent = "已发布且有作答记录，题目已锁定。修改请复制为新试卷。";
    return;
  }
  const issues = paperIssues(p);
  if (!issues.length) {
    box.hidden = true;
    box.textContent = "";
    return;
  }
  box.className = "paper-ed-alert";
  box.hidden = false;
  box.textContent = issues.join("；");
}

function paintPaperMeta(p) {
  const title = document.getElementById("paper-ed-title");
  if (title) title.textContent = p.title;
  const total = document.getElementById("paper-tree-total");
  const count = document.getElementById("paper-tree-count");
  if (total) total.textContent = paperTotalScore(p);
  if (count) count.textContent = paperQuestionsOrdered(p).length;
  paintPaperAlert(p, paperLocked(p));
}

function paintPaperTree(p, locked) {
  const body = document.getElementById("paper-tree-list");
  if (!body) return;
  const qs = paperQuestionsOrdered(p);
  const indexOf = {};
  qs.forEach((q, i) => { indexOf[q.id] = i + 1; });
  if (!qs.length) {
    body.innerHTML = `<p class="paper-tree-empty">还没有题目</p>`;
    paintPaperMeta(p);
    return;
  }
  body.innerHTML = p.sections.map((sec, si) => {
    const items = sec.qids.map((id) => {
      const q = paperQById(p, id);
      if (!q) return "";
      const on = paperEditUi.qid === q.id ? " is-current" : "";
      return `<div class="paper-tree-q${on}" data-qid="${esc(q.id)}" draggable="${locked ? "false" : "true"}" role="button" tabindex="0">
        <b class="num">${indexOf[q.id]}</b>
        <span>${esc(q.q)}</span>
        <em class="num">${Number(q.score) || 0}</em>
      </div>`;
    }).join("");
    return `<div class="paper-tree-sec" data-sec="${esc(sec.id)}">
      <div class="paper-tree-sec-h" draggable="${locked ? "false" : "true"}" data-sec="${esc(sec.id)}">${cnSect(si)}、${esc(sec.title)}</div>
      ${items}
    </div>`;
  }).join("");
  paintPaperMeta(p);
}

function stemHtmlOf(q) {
  return q.stemHtml || esc(q.q);
}

function paintPaperOptions(q, locked) {
  if (!isObjectiveQ(q)) return "";
  const keys = q.type === "多选" ? (Array.isArray(q.a) ? q.a : []) : [Number(q.a)];
  return `<div class="paper-opt-list" id="paper-opt-list">${(q.options || []).map((text, i) => {
    const on = keys.indexOf(i) >= 0;
    return `<div class="paper-opt${on ? " is-key" : ""}" data-opt="${i}" draggable="${locked ? "false" : "true"}">
      <button type="button" class="paper-opt-key" data-key="${i}" ${locked ? "disabled" : ""} aria-label="正确答案">${optionLetter(i)}</button>
      ${locked
        ? `<span class="paper-opt-text">${esc(text)}</span>`
        : `<input class="field" data-opt-text="${i}" value="${esc(text)}">`}
    </div>`;
  }).join("")}</div>
  ${locked || q.type === "判断" ? "" : `<button type="button" class="btn btn-sm" id="paper-opt-add">添加选项</button>`}`;
}

function paintPaperMain(p, locked) {
  const pane = document.getElementById("paper-ed-main");
  if (!pane) return;
  const qs = paperQuestionsOrdered(p);
  if (!qs.length) {
    pane.innerHTML = `<div class="paper-ed-empty">${locked ? "没有题目。" : "从右侧题库勾选题目插入。"}</div>`;
    return;
  }
  if (!paperQById(p, paperEditUi.qid)) paperEditUi.qid = qs[0].id;
  const q = paperQById(p, paperEditUi.qid);
  const n = qs.findIndex((x) => x.id === q.id) + 1;
  const ops = locked ? "" : `<div class="paper-q-ops">
      <button type="button" class="btn btn-sm" id="pq-copy">复制</button>
      <button type="button" class="btn btn-sm" id="pq-up">上移</button>
      <button type="button" class="btn btn-sm" id="pq-down">下移</button>
      <button type="button" class="btn btn-sm" id="pq-del">删除</button>
    </div>`;
  const stem = locked
    ? `<div class="paper-stem-view">${stemHtmlOf(q)}</div>`
    : `<div class="paper-rte">
        <div class="paper-rte-bar">
          <button type="button" class="btn btn-sm" data-stem="bold">B</button>
          <button type="button" class="btn btn-sm" data-stem="img">图片</button>
          <button type="button" class="btn btn-sm" data-stem="math">公式</button>
          <button type="button" class="btn btn-sm" data-stem="table">表格</button>
          <button type="button" class="btn btn-sm" data-stem="audio">音频</button>
        </div>
        <div class="paper-stem" id="paper-stem" contenteditable="true" role="textbox">${stemHtmlOf(q)}</div>
      </div>`;
  const subj = isSubjectiveQ(q) ? `<div class="paper-subj">
      <label class="field-lab">参考答案<textarea class="field paper-area" id="pq-ref" ${locked ? "readonly" : ""}>${esc(q.refAnswer || "")}</textarea></label>
      <label class="field-lab">评分标准<textarea class="field paper-area" id="pq-rubric" ${locked ? "readonly" : ""}>${esc(q.rubric || "")}</textarea></label>
      <label class="switch-row">${locked ? "" : `<span class="switch"><input type="checkbox" id="pq-attach"${q.allowAttach ? " checked" : ""}><i class="switch-ui"></i></span>`}允许上传附件</label>
    </div>` : "";
  const sopExtra = p.kind === "实操" ? `<label class="field-lab">步骤<input class="field" id="pq-point" value="${esc(q.point || "")}" ${locked ? "readonly" : ""}></label>` : "";
  pane.innerHTML = `
    <div class="paper-q-head">
      <span class="tag tag-info">${esc(q.type)}</span>
      <span class="muted">第 ${n} 题</span>
      <label class="paper-score-lab">分值 <input class="field num" id="pq-score" value="${Number(q.score) || 0}" ${locked ? "readonly" : ""}></label>
      ${ops}
    </div>
    ${stem}
    ${paintPaperOptions(q, locked)}
    ${subj}
    ${sopExtra}`;
}

function paintPaperBank(p, locked) {
  const box = document.getElementById("paper-bank-list");
  if (!box) return;
  if (locked) {
    box.innerHTML = `<p class="paper-tree-empty">已锁定，不可插题</p>`;
    return;
  }
  const list = paperBankFiltered(p);
  box.innerHTML = list.length ? list.map((q) => `<label class="paper-bank-item">
      <input type="checkbox" data-bid="${esc(q.id)}">
      <span>
        <b>${esc(q.q)}</b>
        <i>${esc(q.type)} · ${esc(q.point || "")}${q.difficulty ? " · " + esc(q.difficulty) : ""}</i>
      </span>
    </label>`).join("") : `<p class="paper-tree-empty">没有可插入的题目</p>`;
}

function insertStemChip(kind) {
  const el = document.getElementById("paper-stem");
  if (!el) return;
  el.focus();
  const bits = {
    img: '<span class="stem-chip">图 作业现场.jpg</span>',
    math: '<span class="stem-math">P = F / A</span>',
    table: '<table class="stem-table"><tr><th>项</th><th>值</th></tr><tr><td>力矩</td><td>—</td></tr></table>',
    audio: '<span class="stem-chip">音频 现场声.mp3</span>'
  };
  if (kind === "bold") {
    document.execCommand("bold");
    return;
  }
  document.execCommand("insertHTML", false, bits[kind] || "");
}

function bindPaperEditor(p, locked) {
  const root = document.getElementById("paper-ed");
  if (!root) return;
  const refreshTreeMain = () => {
    paintPaperTree(p, locked);
    paintPaperMain(p, locked);
    paintPaperBank(p, locked);
  };
  const saveStem = () => {
    const q = paperQById(p, paperEditUi.qid);
    const el = document.getElementById("paper-stem");
    if (!q || !el) return;
    q.stemHtml = el.innerHTML;
    q.q = (el.textContent || "").replace(/\s+/g, " ").trim() || q.q;
    paintPaperTree(p, locked);
  };

  root.onclick = (ev) => {
    const t = ev.target.closest("[data-qid], [data-key], [data-stem], #pq-copy, #pq-up, #pq-down, #pq-del, #paper-opt-add, #paper-bank-insert, #paper-bank-toggle, #add-sop-score, #paper-preview, #paper-settings, #paper-publish, #paper-clone");
    if (!t) return;
    if (t.getAttribute("data-qid")) {
      paperEditUi.qid = t.getAttribute("data-qid");
      paintPaperTree(p, locked);
      paintPaperMain(p, locked);
      return;
    }
    if (t.id === "paper-bank-toggle") {
      paperEditUi.bankOpen = !paperEditUi.bankOpen;
      root.classList.toggle("is-bank-off", !paperEditUi.bankOpen);
      t.textContent = paperEditUi.bankOpen ? "收起题库" : "题库";
      return;
    }
    if (t.id === "paper-preview") return openPaperPreview(p);
    if (t.id === "paper-settings") return openPaperSettings(p);
    if (t.id === "paper-clone") return clonePaperAsNew(p);
    if (t.id === "paper-publish") return publishPaper(p);
    if (locked) return;
    if (t.getAttribute("data-stem")) {
      insertStemChip(t.getAttribute("data-stem"));
      saveStem();
      return;
    }
    if (t.getAttribute("data-key") != null) {
      const q = paperQById(p, paperEditUi.qid);
      if (!q || !isObjectiveQ(q)) return;
      const i = Number(t.getAttribute("data-key"));
      if (q.type === "多选") {
        const cur = Array.isArray(q.a) ? q.a.slice() : [];
        const at = cur.indexOf(i);
        if (at >= 0) cur.splice(at, 1);
        else cur.push(i);
        q.a = cur.sort((a, b) => a - b);
      } else q.a = i;
      paintPaperMain(p, locked);
      paintPaperAlert(p, locked);
      return;
    }
    if (t.id === "paper-opt-add") {
      const q = paperQById(p, paperEditUi.qid);
      if (!q || q.type === "判断") return;
      q.options = q.options || [];
      q.options.push("");
      paintPaperMain(p, locked);
      return;
    }
    if (t.id === "pq-copy") {
      const q = paperQById(p, paperEditUi.qid);
      const sec = paperFindSection(p, q.id);
      if (!q || !sec) return;
      const copy = cloneQuestion(q);
      copy.id = "pq-" + Date.now();
      copy.q = q.q + "（副本）";
      p.questions.push(copy);
      sec.qids.splice(sec.qids.indexOf(q.id) + 1, 0, copy.id);
      syncPaperQids(p);
      paperEditUi.qid = copy.id;
      refreshTreeMain();
      return;
    }
    if (t.id === "pq-up" || t.id === "pq-down") {
      paperMoveQuestion(p, paperEditUi.qid, t.id === "pq-up" ? -1 : 1);
      refreshTreeMain();
      return;
    }
    if (t.id === "pq-del") {
      const del = () => {
        p.questions = p.questions.filter((x) => x.id !== paperEditUi.qid);
        syncPaperQids(p);
        const left = paperQuestionsOrdered(p);
        paperEditUi.qid = left[0] ? left[0].id : "";
        refreshTreeMain();
      };
      if (paperHasAnswers(p)) {
        openModal({
          title: "删除题目",
          body: "<p>该试卷已有作答记录，删除后不可恢复。</p>",
          ok: "删除",
          onOk: () => { del(); }
        });
      } else del();
      return;
    }
    if (t.id === "paper-bank-insert") {
      const ids = Array.from(root.querySelectorAll("#paper-bank-list [data-bid]:checked")).map((inp) => inp.getAttribute("data-bid"));
      const pool = paperBankPool(p);
      const items = ids.map((id) => pool.find((q) => q.id === id)).filter(Boolean);
      if (!items.length) return;
      paperInsertQuestions(p, items);
      refreshTreeMain();
      return;
    }
    if (t.id === "add-sop-score") {
      openModal({
        title: "新增评分点",
        body: questionFields("实操"),
        onOk: (dlg) => {
          const item = readQuestionForm(dlg, "实操");
          if (!item) return false;
          item.id = "lq-" + Date.now();
          SOP_SCORE_ITEMS.push(item);
          paperInsertQuestions(p, [item]);
          refreshTreeMain();
        }
      });
    }
  };

  root.oninput = (ev) => {
    if (locked) return;
    const q = paperQById(p, paperEditUi.qid);
    if (!q) return;
    if (ev.target.id === "paper-stem") {
      saveStem();
      return;
    }
    if (ev.target.id === "pq-score") {
      q.score = Number(ev.target.value) || 0;
      paintPaperTree(p, locked);
      return;
    }
    if (ev.target.id === "pq-ref") { q.refAnswer = ev.target.value; paintPaperAlert(p, locked); return; }
    if (ev.target.id === "pq-rubric") { q.rubric = ev.target.value; return; }
    if (ev.target.id === "pq-point") { q.point = ev.target.value; return; }
    if (ev.target.id === "pq-attach") { q.allowAttach = ev.target.checked; return; }
    const opt = ev.target.getAttribute("data-opt-text");
    if (opt != null) {
      q.options[Number(opt)] = ev.target.value;
      paintPaperTree(p, locked);
    }
    if (ev.target.id === "pb-kw") paintPaperBank(p, locked);
  };
  root.onchange = (ev) => {
    if (ev.target.id === "pq-attach") {
      const q = paperQById(p, paperEditUi.qid);
      if (q) q.allowAttach = ev.target.checked;
    }
    if (ev.target.id === "pb-type" || ev.target.id === "pb-point" || ev.target.id === "pb-diff") paintPaperBank(p, locked);
  };

  if (locked) return;
  root.ondragstart = (ev) => {
    const qn = ev.target.closest(".paper-tree-q");
    const sh = ev.target.closest(".paper-tree-sec-h");
    const opt = ev.target.closest(".paper-opt");
    if (qn) {
      ev.dataTransfer.setData("text/plain", "q:" + qn.getAttribute("data-qid"));
      ev.dataTransfer.effectAllowed = "move";
    } else if (sh) {
      ev.dataTransfer.setData("text/plain", "s:" + sh.getAttribute("data-sec"));
      ev.dataTransfer.effectAllowed = "move";
    } else if (opt) {
      ev.dataTransfer.setData("text/plain", "o:" + opt.getAttribute("data-opt"));
      ev.dataTransfer.effectAllowed = "move";
    }
  };
  root.ondragover = (ev) => {
    if (ev.target.closest(".paper-tree-q, .paper-tree-sec, .paper-opt")) ev.preventDefault();
  };
  root.ondrop = (ev) => {
    ev.preventDefault();
    const raw = ev.dataTransfer.getData("text/plain") || "";
    const kind = raw.slice(0, 2);
    const val = raw.slice(2);
    if (kind === "q:") {
      const destQ = ev.target.closest(".paper-tree-q");
      const destSec = ev.target.closest(".paper-tree-sec");
      const fromSec = paperFindSection(p, val);
      if (!fromSec) return;
      fromSec.qids = fromSec.qids.filter((id) => id !== val);
      if (destQ) {
        const toSec = paperFindSection(p, destQ.getAttribute("data-qid"));
        const i = toSec.qids.indexOf(destQ.getAttribute("data-qid"));
        toSec.qids.splice(i, 0, val);
      } else if (destSec) {
        const toSec = p.sections.find((s) => s.id === destSec.getAttribute("data-sec"));
        if (toSec) toSec.qids.push(val);
      }
      syncPaperQids(p);
      refreshTreeMain();
    } else if (kind === "s:") {
      const dest = ev.target.closest(".paper-tree-sec");
      if (!dest) return;
      const from = p.sections.findIndex((s) => s.id === val);
      const to = p.sections.findIndex((s) => s.id === dest.getAttribute("data-sec"));
      if (from < 0 || to < 0 || from === to) return;
      const [sec] = p.sections.splice(from, 1);
      p.sections.splice(to, 0, sec);
      syncPaperQids(p);
      paintPaperTree(p, locked);
    } else if (kind === "o:") {
      const dest = ev.target.closest(".paper-opt");
      const q = paperQById(p, paperEditUi.qid);
      if (!dest || !q) return;
      const from = Number(val);
      const to = Number(dest.getAttribute("data-opt"));
      if (from === to) return;
      const item = q.options.splice(from, 1)[0];
      q.options.splice(to, 0, item);
      q.a = remapAnswerIndex(q.a, from, to);
      paintPaperMain(p, locked);
    }
  };
}

function openPaperPreview(p) {
  ensurePaperEdit(p);
  const qs = paperQuestionsOrdered(p);
  const body = qs.length ? qs.map((q, i) => {
    const stem = `<div class="exam-q"><h3>${i + 1}. ${stemHtmlOf(q)} <span class="muted num">${Number(q.score) || 0} 分</span></h3>`;
    if (isSubjectiveQ(q)) {
      return stem + `<textarea class="field paper-area" readonly placeholder="作答区"></textarea>${q.allowAttach ? "<p class=\"muted\">可上传附件</p>" : ""}</div>`;
    }
    if (p.kind === "实操") return stem + `<p class="muted">${esc(q.type)} · ${esc(q.point || "")}</p></div>`;
    const opts = (q.options || []).map((o, j) => `<label><input type="${q.type === "多选" ? "checkbox" : "radio"}" disabled> ${esc(o)}</label>`).join("");
    return stem + opts + "</div>";
  }).join("") : "<p>没有题目。</p>";
  openModal({
    title: "预览 · " + p.title,
    klass: "modal-preview",
    ok: "关闭",
    cancel: false,
    body: `<p class="muted">${esc(p.kind)} · ${qs.length} 题 · ${p.minutes} 分钟 · 及格 ${p.pass}</p>${body}`
  });
}

function openPaperSettings(p) {
  openModal({
    title: "试卷设置",
    body: `<label class="field-lab">试卷名称<input class="field" id="m-title" value="${esc(p.title)}"></label>`,
    onOk: (dlg) => {
      const title = dlg.querySelector("#m-title").value.trim();
      if (!title) return false;
      p.title = title;
      render();
    }
  });
}

function publishPaper(p) {
  const issues = paperIssues(p);
  if (issues.length) {
    openModal({
      title: "发布前校验",
      body: `<ul class="paper-issue-list">${issues.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`,
      ok: "返回修改",
      cancel: false
    });
    return;
  }
  freezePaper(p);
  render();
}

function clonePaperAsNew(p) {
  ensurePaperEdit(p);
  const n = JSON.parse(JSON.stringify(p));
  n.id = "paper-" + Date.now();
  n.title = p.title + "（副本）";
  n.status = "草稿";
  n.sections = (n.sections || []).map((s) => Object.assign({}, s, { id: "sec-" + Date.now() + "-" + s.title, qids: s.qids.slice() }));
  PAPERS.push(n);
  go("#/teach/papers/" + n.id);
}

function pagePaperDetail(id) {
  const p = paperById(id);
  if (!p) return go("#/teach/papers");
  ensurePaperEdit(p);
  const locked = paperLocked(p);
  if (paperEditUi.id !== p.id) {
    paperEditUi = { id: p.id, qid: (paperQuestionsOrdered(p)[0] || {}).id || "", bankOpen: !locked };
  }
  const qs = paperQuestionsOrdered(p);
  if (!paperQById(p, paperEditUi.qid) && qs[0]) paperEditUi.qid = qs[0].id;
  const actions = [
    `<button type="button" class="btn" id="paper-preview">预览</button>`,
    locked ? "" : `<button type="button" class="btn" id="paper-settings">设置</button>`,
    locked || p.status === "已发布" ? "" : `<button type="button" class="btn btn-primary" id="paper-publish">发布</button>`,
    locked ? `<button type="button" class="btn btn-primary" id="paper-clone">复制为新试卷</button>` : "",
    `<a class="btn" href="#/teach/papers">返回</a>`
  ].filter(Boolean).join("");
  const pool = paperBankPool(p);
  const types = ["全部"].concat(uniqVals(pool, "type"));
  const points = ["全部"].concat(uniqVals(pool, "point"));
  const typeOpts = types.map((t) => `<option>${esc(t)}</option>`).join("");
  const pointOpts = points.map((t) => `<option>${esc(t)}</option>`).join("");
  const sopBtn = !locked && p.kind === "实操" ? `<button type="button" class="btn btn-sm" id="add-sop-score">新增评分点</button>` : "";
  const diffOpts = ["全部", "易", "中", "难"].map((t) => `<option>${t}</option>`).join("");
  const bankFilters = p.kind === "实操"
    ? paperBankFilterRow("类型", "pb-type", typeOpts)
    + paperBankFilterRow("步骤", "pb-point", pointOpts)
    : paperBankFilterRow("题型", "pb-type", typeOpts)
    + paperBankFilterRow("知识点", "pb-point", pointOpts)
    + paperBankFilterRow("难度", "pb-diff", diffOpts)
    + `<label class="paper-bank-filter"><span>名称</span><input class="field" id="pb-kw" placeholder="题干 / 知识点"></label>`;
  const bankFiltersSopKw = p.kind === "实操"
    ? `<label class="paper-bank-filter"><span>名称</span><input class="field" id="pb-kw" placeholder="评分点 / 步骤"></label>`
    : "";
  shell("bank", crumb(["考试管理", "试卷管理", p.title]), `
    <div class="paper-ed${paperEditUi.bankOpen ? "" : " is-bank-off"}" id="paper-ed">
      <div class="paper-ed-bar">
        <div class="paper-ed-bar-title">
          <h2 id="paper-ed-title">${esc(p.title)}</h2>
          ${statusTag(p.status)}${locked ? statusTag("已锁定") : ""}
        </div>
        <div class="paper-ed-bar-act">
          <button type="button" class="btn btn-sm" id="paper-bank-toggle">${paperEditUi.bankOpen ? "收起题库" : "题库"}</button>
          ${actions}
        </div>
      </div>
      <div class="paper-ed-alert" id="paper-ed-alert" hidden></div>
      <div class="paper-ed-body">
        <aside class="paper-ed-tree">
          <div class="paper-tree-kpi">
            <span>总分 <b class="num" id="paper-tree-total">${paperTotalScore(p)}</b></span>
            <span>题数 <b class="num" id="paper-tree-count">${qs.length}</b></span>
          </div>
          <div class="paper-tree-list" id="paper-tree-list"></div>
        </aside>
        <section class="paper-ed-main" id="paper-ed-main"></section>
        <aside class="paper-ed-bank">
          <div class="paper-bank-h">
            <strong>题库</strong>
            ${sopBtn}
          </div>
          <div class="paper-bank-filters">
            ${bankFilters}${bankFiltersSopKw}
          </div>
          <div class="paper-bank-list" id="paper-bank-list"></div>
          ${locked ? "" : `<div class="paper-bank-foot"><button type="button" class="btn btn-primary" id="paper-bank-insert">插入勾选</button></div>`}
        </aside>
      </div>
    </div>`);
  paintPaperTree(p, locked);
  paintPaperMain(p, locked);
  paintPaperBank(p, locked);
  bindPaperEditor(p, locked);
}

function sessionListRow(e) {
  refreshSessionStatus(e);
  return `<tr>
    <td>${esc(e.title)}</td>
    <td>${esc(paperNameOf(e))}</td>
    <td>${statusTag(examOpenKind(e))}</td>
    <td class="num col-now">${esc(examWindowLabel(e))}</td>
    <td>${esc(examLinkedCourseLabel(e))}</td>
    <td>${esc(examRetrainLabel(e))}</td>
    <td class="num">${e.rows.length}</td>
    <td>${statusTag(planPhase(e))}</td>
    <td class="col-act"><a class="btn btn-sm" href="#/teach/review/${e.id}">详情</a></td>
  </tr>`;
}

function paintSessionList(vals) {
  const kind = vals["f-kind"];
  const status = vals["f-status"];
  const paper = vals["f-paper"];
  const kw = vals["f-q"];
  const list = EXAM_SESSIONS.filter((e) => {
    refreshSessionStatus(e);
    if (!hitAll(kind) && examOpenKind(e) !== kind) return false;
    if (!hitAll(status) && planPhase(e) !== status) return false;
    if (!hitAll(paper) && paperNameOf(e) !== paper) return false;
    return hitKw(kw, [e.title, paperNameOf(e), examOpenKind(e), examWindowLabel(e), examLinkedCourseLabel(e)]);
  });
  const body = document.getElementById("rev-body");
  if (body) body.innerHTML = list.length ? list.map(sessionListRow).join("") : emptyRow(9);
}

function planPaperOptions(selected) {
  return publishedPapers().map((p) => `<option value="${esc(p.id)}"${p.id === selected ? " selected" : ""}>${esc(p.title)}</option>`).join("");
}

function plansForPaper(p) {
  if (!p) return [];
  return PLAN_TEMPLATES.filter((t) => {
    if (t.status !== "已发布") return false;
    if (tplPaperIds(t).indexOf(p.id) >= 0) return true;
    return p.courseId && tplCourseIds(t).indexOf(p.courseId) >= 0;
  });
}

function preferredTplId(p) {
  const list = plansForPaper(p);
  const withTasks = list.find((t) => tasksOfTpl(t.id).length);
  return (withTasks || list[0] || {}).id || "";
}

function planTplOptions(p, selected) {
  return [`<option value="">不关联计划</option>`].concat(
    plansForPaper(p).map((t) => `<option value="${esc(t.id)}"${t.id === selected ? " selected" : ""}>${esc(t.title)}</option>`)
  ).join("");
}

function uniqNames(arr) {
  const out = [];
  (arr || []).forEach((n) => { if (n && out.indexOf(n) < 0) out.push(n); });
  return out;
}

function examPeopleNames(p, tplId) {
  const tpl = planTplById(tplId);
  if (tpl) {
    const names = planPeopleNames(tpl);
    if (names.length) return names;
  }
  return defaultPeopleForPaper(p);
}

function peoplePoolForNames(names, post) {
  return (names || []).map((n) => PEOPLE.find((p) => p.name === n) || { name: n, post: post || "" });
}

function refreshExamPeople(dlg) {
  syncExamTplAndWindow(dlg);
}

function syncExamTplAndWindow(dlg) {
  const tplSel = dlg.querySelector("#m-tpl");
  const win = dlg.querySelector("#m-window");
  const hint = dlg.querySelector("#m-tpl-hint");
  const people = dlg.querySelector("#m-people");
  if (!tplSel || !win) return;
  if (dlg.getAttribute("data-sync-src") === "window" && win.value === "window") tplSel.value = "";
  const tplId = tplSel.value;
  if (tplId) {
    win.value = "open";
    win.disabled = true;
    tplSel.disabled = false;
  } else {
    win.disabled = false;
    tplSel.disabled = win.value === "window";
  }
  if (hint) {
    if (tplId) {
      hint.textContent = "关联培训计划后，本场作为达标考：开考窗口固定为不限时间，发放对象跟随计划名单，不可改成统考。";
      hint.classList.remove("is-hidden");
    } else if (win.value === "window") {
      hint.textContent = "指定时段为统考，发放对象本场自选。统考不关联培训计划，也不计入培训计划达标。";
      hint.classList.remove("is-hidden");
    } else {
      hint.classList.add("is-hidden");
    }
  }
  if (people) {
    const p = paperById(dlg.querySelector("#m-paper").value);
    const tpl = planTplById(tplId);
    const names = examPeopleNames(p, tplId);
    const pool = tpl ? peoplePoolForNames(names, tpl.post) : PEOPLE;
    people.innerHTML = peopleCheckHtml(names, pool, !!tpl);
  }
  syncExamWindowFields(dlg);
}

function examLinkedCourseOptions(selected) {
  return [`<option value="">无</option>`].concat(
    TEACH_COURSES.filter((c) => c.status === "已发布" || c.id === selected).map((c) =>
      `<option value="${esc(c.id)}"${c.id === selected ? " selected" : ""}>${esc(c.title)}</option>`
    )
  ).join("");
}

function syncExamWindowFields(dlg) {
  const open = dlg.querySelector("#m-window").value === "open";
  const startLab = dlg.querySelector("#m-start-lab");
  const endLab = dlg.querySelector("#m-end-lab");
  if (startLab) startLab.classList.toggle("is-hidden", open);
  if (endLab) endLab.classList.toggle("is-hidden", open);
  syncExamMakeupFields(dlg);
}

function syncExamMakeupFields(dlg) {
  const open = dlg.querySelector("#m-window").value === "open";
  const makeupLab = dlg.querySelector("#m-makeup-lab");
  const makeupNLab = dlg.querySelector("#m-makeup-n-lab");
  if (makeupLab) makeupLab.classList.toggle("is-hidden", !open);
  const on = open && dlg.querySelector("#m-makeup") && dlg.querySelector("#m-makeup").value === "1";
  if (makeupNLab) makeupNLab.classList.toggle("is-hidden", !on);
}

function syncExamRetrainFields(dlg) {
  const has = !!(dlg.querySelector("#m-course") && dlg.querySelector("#m-course").value);
  const lab = dlg.querySelector("#m-retrain-lab");
  if (lab) lab.classList.toggle("is-hidden", !has);
  if (!has) {
    const sel = dlg.querySelector("#m-retrain");
    if (sel) sel.value = "0";
  }
}

function openExamLinkModal(ex) {
  if (!ex) return;
  const cid = examCourseId(ex);
  openModal({
    title: "关联课程",
    klass: "modal-plan",
    body: `<div class="plan-form-grid">
      <label class="field-lab">关联课程<select class="field" id="m-course">${examLinkedCourseOptions(cid)}</select></label>
      <label class="field-lab${cid ? "" : " is-hidden"}" id="m-retrain-lab">复训<select class="field" id="m-retrain"><option value="0"${ex.retrain ? "" : " selected"}>不允许</option><option value="1"${ex.retrain ? " selected" : ""}>允许</option></select></label>
    </div>`,
    bind: (dlg) => {
      dlg.querySelector("#m-course").onchange = () => syncExamRetrainFields(dlg);
    },
    onOk: (dlg) => {
      const courseId = dlg.querySelector("#m-course").value;
      ex.courseId = courseId;
      ex.course = courseId ? teachCourseTitle(courseId) : "";
      ex.retrain = !!courseId && dlg.querySelector("#m-retrain").value === "1";
      EXAM_SESSIONS.forEach(refreshSessionStatus);
      render();
    }
  });
}

function fillPlanFormFromPaper(dlg) {
  const p = paperById(dlg.querySelector("#m-paper").value);
  if (!p) return;
  const title = dlg.querySelector("#m-title");
  if (!title.value.trim()) title.value = p.title;
  dlg.querySelector("#m-pass").value = p.pass;
  dlg.querySelector("#m-min").value = p.minutes;
  const thPass = dlg.querySelector("#m-theory-pass");
  if (thPass) thPass.value = p.pass;
  const ueCourse = dlg.querySelector("#m-ue-course");
  if (ueCourse) {
    const cid = defaultUeCourseId(p);
    if (cid) ueCourse.value = cid;
  }
  if (p.kind === "实操") {
    dlg.querySelector("#m-theory-w").value = 40;
    dlg.querySelector("#m-ue-w").value = 60;
  }
  const tplSel = dlg.querySelector("#m-tpl");
  const cur = tplSel.value;
  tplSel.innerHTML = planTplOptions(p, cur);
  if (!plansForPaper(p).some((t) => t.id === cur)) tplSel.value = "";
  syncExamTplAndWindow(dlg);
  const courseSel = dlg.querySelector("#m-course");
  if (courseSel) {
    const cid = p.courseId || "";
    courseSel.innerHTML = examLinkedCourseOptions(cid);
    courseSel.value = cid;
  }
  syncExamRetrainFields(dlg);
}

function collectPlanForm(dlg) {
  const p = paperById(dlg.querySelector("#m-paper").value);
  if (!p) return null;
  const title = dlg.querySelector("#m-title").value.trim() || p.title;
  const tplId = dlg.querySelector("#m-tpl").value;
  const windowMode = (tplId || dlg.querySelector("#m-window").value === "open") ? "open" : "window";
  const start = windowMode === "open" ? "" : (dlg.querySelector("#m-start").value.trim() || "2026-11-20 09:00");
  const end = windowMode === "open" ? "" : (dlg.querySelector("#m-end").value.trim() || "2026-11-20 12:00");
  const courseId = dlg.querySelector("#m-course").value;
  const retrain = !!courseId && dlg.querySelector("#m-retrain").value === "1";
  const rows = [];
  if (tplId) {
    examPeopleNames(p, tplId).forEach((name) => {
      const person = PEOPLE.find((x) => x.name === name);
      rows.push({
        name,
        post: (person && person.post) || "",
        className: personClass(name),
        score: null,
        status: "未考"
      });
    });
  } else {
    dlg.querySelectorAll("#m-people input:checked").forEach((inp) => {
      rows.push({
        name: inp.getAttribute("data-name"),
        post: inp.getAttribute("data-post"),
        score: null,
        status: "未考"
      });
    });
  }
  if (!rows.length) return null;
  const makeup = windowMode === "open" && dlg.querySelector("#m-makeup").value === "1";
  const pass = Number(dlg.querySelector("#m-pass").value) || p.pass;
  const minutes = Number(dlg.querySelector("#m-min").value) || p.minutes;
  const ue = dlg.querySelector("#m-ue").value === "1";
  const theoryWeight = ue ? clampPct(dlg.querySelector("#m-theory-w").value, 60) : 100;
  const ueWeight = ue ? 100 - theoryWeight : 0;
  const passMode = ue ? (dlg.querySelector("#m-pass-mode").value || "综合达标") : "综合达标";
  const theoryPass = ue ? (Number(dlg.querySelector("#m-theory-pass").value) || pass) : pass;
  const uePass = ue ? (Number(dlg.querySelector("#m-ue-pass").value) || 80) : 80;
  let ueCourseId = "";
  let ueCourse = "";
  if (ue) {
    const c = TEACH_COURSES.find((x) => x.id === dlg.querySelector("#m-ue-course").value);
    if (!c) return null;
    ueCourseId = c.id;
    ueCourse = c.title;
  }
  const sess = {
    id: "ex-" + Date.now(),
    title,
    kind: p.kind,
    course: courseId ? teachCourseTitle(courseId) : (p.course || ""),
    courseId,
    paperId: p.id,
    paperTitle: p.title,
    assemble: dlg.querySelector("#m-assemble").value,
    start,
    end,
    when: start,
    windowMode,
    retrain,
    posts: rows.map((r) => r.post).filter((x, i, a) => a.indexOf(x) === i).join(" / "),
    tplId: windowMode === "open" ? tplId : "",
    n: rows.length,
    attempts: Number(dlg.querySelector("#m-attempts").value) || 1,
    makeup,
    makeupN: makeup ? (Number(dlg.querySelector("#m-makeup-n").value) || 1) : 0,
    ue,
    ueCourseId,
    ueCourse,
    theoryWeight,
    ueWeight,
    passMode,
    theoryPass,
    uePass,
    pass,
    minutes,
    snapshot: {
      paperId: p.id,
      pass,
      minutes,
      questions: (p.questions || []).map(cloneQuestion)
    },
    rows
  };
  refreshSessionStatus(sess);
  return sess;
}

function syncPlanUeBlock(dlg) {
  const on = dlg.querySelector("#m-ue").value === "1";
  dlg.querySelector("#m-ue-block").classList.toggle("is-hidden", !on);
  const split = dlg.querySelector("#m-pass-mode").value === "分项均达标";
  dlg.querySelector("#m-theory-pass-lab").classList.toggle("is-hidden", !on || !split);
  dlg.querySelector("#m-ue-pass-lab").classList.toggle("is-hidden", !on || !split);
}

function bindPlanWeights(dlg) {
  const tw = dlg.querySelector("#m-theory-w");
  const uw = dlg.querySelector("#m-ue-w");
  tw.oninput = () => { uw.value = 100 - clampPct(tw.value, 60); };
  uw.oninput = () => { tw.value = 100 - clampPct(uw.value, 40); };
}

function examPlanFormHtml(first, pref) {
  return `<label class="field-lab">名称<input class="field" id="m-title" value="${esc(first.title)}" placeholder="考试计划名称"></label>
      <div class="plan-form-grid">
        <label class="field-lab">试卷<select class="field" id="m-paper">${planPaperOptions(first.id)}</select></label>
        <label class="field-lab">组卷<select class="field" id="m-assemble"><option>固定试卷</option><option>随机组卷</option></select></label>
        <label class="field-lab">开考窗口<select class="field" id="m-window"><option value="window">指定时段</option><option value="open">不限时间</option></select></label>
        <label class="field-lab">关联课程<select class="field" id="m-course">${examLinkedCourseOptions(first.courseId)}</select></label>
        <label class="field-lab${first.courseId ? "" : " is-hidden"}" id="m-retrain-lab">复训<select class="field" id="m-retrain"><option value="0">不允许</option><option value="1">允许</option></select></label>
        <label class="field-lab" id="m-start-lab">开考时间<input class="field" id="m-start" value="2026-11-20 09:00"></label>
        <label class="field-lab" id="m-end-lab">结束时间<input class="field" id="m-end" value="2026-11-20 12:00"></label>
        <label class="field-lab">时长（分钟）<input class="field" id="m-min" value="${first.minutes}"></label>
        <label class="field-lab">作答次数<input class="field" id="m-attempts" value="1"></label>
        <label class="field-lab">及格线<input class="field" id="m-pass" value="${first.pass}"></label>
        <label class="field-lab is-hidden" id="m-makeup-lab">补考<select class="field" id="m-makeup"><option value="0">不允许</option><option value="1">允许</option></select></label>
        <label class="field-lab is-hidden" id="m-makeup-n-lab">补考次数<input class="field" id="m-makeup-n" value="1"></label>
        <label class="field-lab">UE实训<select class="field" id="m-ue"><option value="0">不添加</option><option value="1">添加</option></select></label>
        <label class="field-lab span-all">关联计划<select class="field" id="m-tpl">${planTplOptions(first, pref)}</select></label>
      </div>
      <p class="muted" id="m-tpl-hint">指定时段为统考，发放对象本场自选。统考不关联培训计划，也不计入培训计划达标。</p>
      <div class="ue-block is-hidden" id="m-ue-block">
        <label class="field-lab span-all">对应课程<select class="field" id="m-ue-course">${ueCourseOptions(defaultUeCourseId(first))}</select></label>
        <label class="field-lab">理论占比（%）<input class="field" id="m-theory-w" value="60"></label>
        <label class="field-lab">实训占比（%）<input class="field" id="m-ue-w" value="40"></label>
        <label class="field-lab span-all">达标标准<select class="field" id="m-pass-mode"><option>综合达标</option><option>分项均达标</option></select></label>
        <label class="field-lab is-hidden" id="m-theory-pass-lab">理论及格<input class="field" id="m-theory-pass" value="${first.pass}"></label>
        <label class="field-lab is-hidden" id="m-ue-pass-lab">实训及格<input class="field" id="m-ue-pass" value="80"></label>
      </div>
      <p class="pane-label">本场考生</p>
      <div class="people-checks" id="m-people">${peopleCheckHtml(examPeopleNames(first, pref))}</div>`;
}

function bindExamPlanForm(root) {
  root.querySelector("#m-paper").onchange = () => fillPlanFormFromPaper(root);
  root.querySelector("#m-tpl").onchange = () => {
    root.setAttribute("data-sync-src", "tpl");
    syncExamTplAndWindow(root);
  };
  root.querySelector("#m-window").onchange = () => {
    root.setAttribute("data-sync-src", "window");
    syncExamTplAndWindow(root);
  };
  root.querySelector("#m-course").onchange = () => syncExamRetrainFields(root);
  root.querySelector("#m-makeup").onchange = () => syncExamMakeupFields(root);
  syncExamTplAndWindow(root);
  syncExamRetrainFields(root);
  root.querySelector("#m-ue").onchange = () => syncPlanUeBlock(root);
  root.querySelector("#m-pass-mode").onchange = () => syncPlanUeBlock(root);
  bindPlanWeights(root);
}

function pageReviewCreate() {
  const papers = publishedPapers();
  if (!papers.length) {
    shell("bank", crumb(["考试管理", "考试计划", "新建"]), `
      <div class="page-head">
        <div><h2 class="course-focus-title">新建考试计划</h2></div>
        <div><a class="btn" href="#/teach/review">返回</a></div>
      </div>
      <p class="muted">请先发布试卷。</p>`);
    return;
  }
  const first = papers[0];
  const pref = "";
  shell("bank", crumb(["考试管理", "考试计划", "新建"]), `
    <div class="page-head">
      <div><h2 class="course-focus-title">新建考试计划</h2></div>
      <div>
        <a class="btn" href="#/teach/review">取消</a>
        <button type="button" class="btn btn-primary" id="exam-create-ok">创建</button>
      </div>
    </div>
    <div class="exam-create" id="exam-create">${examPlanFormHtml(first, pref)}</div>`);
  const root = document.getElementById("exam-create");
  bindExamPlanForm(root);
  document.getElementById("exam-create-ok").onclick = () => {
    const sess = collectPlanForm(root);
    if (!sess) return;
    EXAM_SESSIONS.unshift(sess);
    go("#/teach/review/" + sess.id);
  };
}

function pageReview() {
  EXAM_SESSIONS.forEach(refreshSessionStatus);
  const papers = EXAM_SESSIONS.map(paperNameOf).filter((v, i, a) => v && v !== "—" && a.indexOf(v) === i);
  shell("bank", crumb(["考试管理", "考试计划"]), `
    ${filterBar(
      filterSelect("f-kind", "开考", ["统考", "学完开放", "随时考"]) +
      filterSelect("f-status", "状态", ["未开始", "进行中", "已结束", "已取消"]) +
      filterSelect("f-paper", "试卷", papers) +
      filterSearch("f-q", "名称", "计划名称 / 试卷"),
      `<a class="btn btn-primary" href="#/teach/review/new">新建</a>`
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>名称</th><th>试卷</th><th>开考</th><th>窗口</th><th>关联课程</th><th>复训</th><th>人数</th><th>状态</th><th class="col-act">操作</th></tr></thead>
      <tbody id="rev-body">${EXAM_SESSIONS.map(sessionListRow).join("")}</tbody>
    </table></div>`);
  bindFilterBar(["f-kind", "f-status", "f-paper", "f-q"], paintSessionList);
}

function planMetaHtml(ex) {
  const makeupTxt = examMakeupLabel(ex);
  const ueRows = ex.ue
    ? `<dt>UE实训</dt><dd>${esc(ex.ueCourse || "已添加")}</dd>
    <dt>分数比例</dt><dd class="num">理论 ${clampPct(ex.theoryWeight, 60)}% · 实训 ${clampPct(ex.ueWeight, 40)}%</dd>
    <dt>达标标准</dt><dd>${ex.passMode === "分项均达标"
      ? "分项均达标 · 理论 " + (ex.theoryPass == null ? ex.pass : ex.theoryPass) + " / 实训 " + (ex.uePass == null ? 80 : ex.uePass)
      : "综合达标 · " + ex.pass}</dd>`
    : `<dt>UE实训</dt><dd>不添加</dd>`;
  return `<dl class="meta-list meta-list--plan">
    <dt>名称</dt><dd>${esc(ex.title)}</dd>
    <dt>试卷</dt><dd>${esc(paperNameOf(ex))}</dd>
    <dt>组卷</dt><dd>${esc(ex.assemble || "固定试卷")}</dd>
    <dt>开考</dt><dd>${statusTag(examOpenKind(ex))}</dd>
    <dt>开考窗口</dt><dd>${examWindowOpen(ex) ? "不限时间" : "指定时段"}</dd>
    <dt>开考时间</dt><dd class="num">${examWindowOpen(ex) ? "不限" : esc(ex.start || ex.when || "—")}</dd>
    <dt>结束时间</dt><dd class="num">${examWindowOpen(ex) ? "不限" : esc(ex.end || "—")}</dd>
    <dt>关联课程</dt><dd>${esc(examLinkedCourseLabel(ex))}</dd>
    <dt>复训</dt><dd>${esc(examRetrainLabel(ex))}</dd>
    <dt>时长</dt><dd class="num">${ex.minutes} 分钟</dd>
    <dt>作答次数</dt><dd class="num">${ex.attempts || 1}</dd>
    <dt>及格线</dt><dd class="num">${ex.pass}</dd>
    <dt>补考</dt><dd>${esc(makeupTxt)}</dd>
    ${ueRows}
    <dt>关联计划</dt><dd>${esc((planTplById(ex.tplId) || {}).title || "不关联")}</dd>
    <dt>本场考生</dt><dd class="num">${ex.rows.length} 人</dd>
  </dl>`;
}

function rosterRetrainTag(ex, r) {
  const rt = openRetrain(r.name, examCourseId(ex));
  if (rt) return statusTag("复训中") + (rt.round > 1 ? ` <span class="muted num">第${rt.round}轮</span>` : "");
  if (r.score != null && r.score >= examPassLine(ex)) return statusTag(r.status);
  if (r.retrainStatus === "复训完成") return statusTag(makeupLeft(ex, r) ? "可补考" : "复训完成");
  return statusTag(r.status);
}

function rosterRow(ex, r, ended) {
  if (!ended) {
    return `<tr>
      <td>${esc(r.name)}</td>
      <td>${esc(r.post)}</td>
      <td>${rosterRetrainTag(ex, r)}</td>
    </tr>`;
  }
  const s = rowPartScores(ex, r);
  const ok = rowPassed(ex, r);
  const pass = s.total == null ? "—" : (ok ? statusTag("及格") : statusTag("不及格"));
  const review = s.total == null ? "" : `<a class="btn-link" href="#/teach/review/${ex.id}?who=${encodeURIComponent(r.name)}">复核</a>`;
  if (ex.ue) {
    return `<tr>
      <td>${esc(r.name)}</td>
      <td>${esc(r.post)}</td>
      <td class="num">${s.theory == null ? "—" : s.theory}</td>
      <td class="num">${s.ue == null ? "—" : s.ue}</td>
      <td class="num">${s.total == null ? "—" : s.total}</td>
      <td>${pass}</td>
      <td>${rosterRetrainTag(ex, r)}</td>
      <td class="col-act">${review}</td>
    </tr>`;
  }
  return `<tr>
    <td>${esc(r.name)}</td>
    <td>${esc(r.post)}</td>
    <td class="num">${s.total == null ? "—" : s.total}</td>
    <td>${pass}</td>
    <td>${rosterRetrainTag(ex, r)}</td>
    <td class="col-act">${review}</td>
  </tr>`;
}

function examPaperStats(ex) {
  const p = paperById(ex.paperId);
  const qs = (ex.snapshot && ex.snapshot.questions) || (p && p.questions) || [];
  const total = qs.reduce((s, q) => s + (Number(q.score) || 0), 0);
  return { paper: p, qs, n: qs.length, total: total || (qs.length ? 100 : 0) };
}

function examAudienceLabel(ex) {
  const groups = [];
  (ex.rows || []).forEach((r) => {
    const g = r.className || personClass(r.name);
    if (g && g !== "—" && groups.indexOf(g) < 0) groups.push(g);
  });
  if (groups.length) return groups.join("、");
  return ex.posts || "—";
}

function examAudienceSummary(ex) {
  const tpl = examFollowsPlan(ex) ? planTplById(ex.tplId) : null;
  if (tpl) return "跟随「" + tpl.title + "」";
  return examAudienceLabel(ex);
}

function rowNeedsReview(ex, r) {
  return r && r.score != null && r.reviewed === false;
}

function rowPhase(ex, r) {
  const phase = planPhase(ex);
  if (phase === "已取消" || phase === "未开始") return "未开始";
  if (r.inProgress && !r.submittedAt) return "进行中";
  if (r.score == null && phase === "已结束") return "缺考";
  if (r.score == null) return "未开始";
  if (rowNeedsReview(ex, r)) return "已提交";
  return "已批阅";
}

function examCounts(ex) {
  const c = { 未开始: 0, 进行中: 0, 已提交: 0, 已批阅: 0, 缺考: 0 };
  ex.rows.forEach((r) => {
    const ph = rowPhase(ex, r);
    c[ph] = (c[ph] || 0) + 1;
  });
  const pending = ex.rows.filter((r) => rowNeedsReview(ex, r));
  const online = ex.rows.filter((r) => r.inProgress && r.online).length;
  const cheatN = ex.rows.filter((r) => ex.switchLimit > 0 && (r.cheatSwitch || 0) > ex.switchLimit).length;
  const missN = ex.rows.filter((r) => rowPhase(ex, r) === "缺考" || r.overtime).length;
  return {
    c,
    n: ex.rows.length,
    submitted: c["已提交"] + c["已批阅"],
    pending: pending.length,
    online,
    cheatN,
    missN
  };
}

function examScoreList(ex) {
  return ex.rows.map((r) => rowPartScores(ex, r).total).filter((s) => s != null);
}

function examScoreStats(ex) {
  const scores = examScoreList(ex).slice().sort((a, b) => a - b);
  if (!scores.length) return null;
  const sum = scores.reduce((a, b) => a + b, 0);
  const pass = ex.pass || 60;
  const ok = scores.filter((s) => s >= pass).length;
  const good = scores.filter((s) => s >= 90).length;
  const mid = scores.length % 2 ? scores[(scores.length - 1) / 2] : Math.round((scores[scores.length / 2 - 1] + scores[scores.length / 2]) / 2);
  return {
    n: scores.length,
    avg: Math.round(sum / scores.length),
    max: scores[scores.length - 1],
    min: scores[0],
    mid,
    passRate: Math.round(ok / scores.length * 100),
    goodRate: Math.round(good / scores.length * 100),
    bands: [
      { lab: "0–59", n: scores.filter((s) => s < 60).length },
      { lab: "60–69", n: scores.filter((s) => s >= 60 && s < 70).length },
      { lab: "70–79", n: scores.filter((s) => s >= 70 && s < 80).length },
      { lab: "80–89", n: scores.filter((s) => s >= 80 && s < 90).length },
      { lab: "90–100", n: scores.filter((s) => s >= 90).length }
    ]
  };
}

function planTabHref(ex, tab, extra) {
  const q = [];
  if (tab && tab !== "overview") q.push("tab=" + encodeURIComponent(tab));
  extra = extra || {};
  Object.keys(extra).forEach((k) => {
    if (extra[k] !== "" && extra[k] != null && extra[k] !== "全部") q.push(encodeURIComponent(k) + "=" + encodeURIComponent(extra[k]));
  });
  return "#/teach/review/" + ex.id + (q.length ? "?" + q.join("&") : "");
}

function toLocalInput(s) {
  if (!s) return "";
  return String(s).replace(" ", "T").slice(0, 16);
}

function fromLocalInput(s) {
  return String(s || "").replace("T", " ");
}

function examBarHtml(n, max, tone) {
  const pct = max ? Math.round(n / max * 100) : 0;
  return `<span class="task-bar${tone ? " " + tone : ""}"><i style="width:${pct}%"></i></span><b class="num">${n}</b>`;
}

function examPlanActions(ex) {
  const phase = planPhase(ex);
  if (phase === "未开始") {
    return `<button type="button" class="btn" id="ex-edit">编辑计划</button>
      <button type="button" class="btn" id="ex-early">提前开始</button>
      <button type="button" class="btn" id="ex-cancel">取消</button>`;
  }
  if (phase === "进行中") {
    if (examWindowOpen(ex)) {
      return `<a class="btn" href="${planTabHref(ex, "overview")}">查看实时进度</a>`;
    }
    return `<button type="button" class="btn" id="ex-extend">延长截止时间</button>
      <button type="button" class="btn" id="ex-force">强制交卷</button>
      <a class="btn" href="${planTabHref(ex, "overview")}">查看实时进度</a>`;
  }
  if (phase === "已结束") {
    return `<button type="button" class="btn btn-primary" id="ex-export">导出成绩</button>
      <button type="button" class="btn" id="ex-copy">复制为新计划</button>`;
  }
  return `<button type="button" class="btn" id="ex-copy">复制为新计划</button>`;
}

function examPlanSummary(ex) {
  const ps = examPaperStats(ex);
  const ct = examCounts(ex);
  const paperLink = ex.paperId
    ? `<a class="btn-link" href="#/teach/papers/${esc(ex.paperId)}">${esc(paperNameOf(ex))}</a>`
    : esc(paperNameOf(ex));
  return `<div class="exam-sum">
    <div class="exam-sum-head">
      <div class="exam-sum-title">
        <h2 class="course-focus-title">${esc(ex.title)}</h2>
        ${statusTag(planPhase(ex))}
      </div>
      <div class="exam-sum-act">${examPlanActions(ex)}<a class="btn" href="#/teach/review">返回</a></div>
    </div>
    <div class="exam-sum-grid">
      <div><span class="k">关联试卷</span><strong>${paperLink}</strong><p class="muted">总分 <span class="num">${ps.total}</span> · ${ps.n} 题</p></div>
      <div><span class="k">发放对象</span><strong>${esc(examAudienceSummary(ex))}</strong><p class="muted">${examFollowsPlan(ex) ? "跟随培训计划 · " : ""}参考 <span class="num">${ct.n}</span> 人</p></div>
      <div><span class="k">时间窗</span><strong class="num">${esc(examWindowLabel(ex))}</strong>${examFollowsPlan(ex) ? `<p class="muted">达标考不限时段</p>` : ""}</div>
      <div class="exam-sum-nums">
        <div><span class="k">参考</span><b class="num">${ct.n}</b></div>
        <div><span class="k">已提交</span><b class="num">${ct.submitted}</b></div>
        <div><span class="k">待批阅</span><b class="num">${ct.pending}</b></div>
      </div>
    </div>
  </div>`;
}

function examPlanTabs(ex, tab) {
  const items = [
    { id: "overview", name: "概览" },
    { id: "roster", name: "学员与作答" },
    { id: "stats", name: "成绩与统计" },
    { id: "settings", name: "计划设置" }
  ];
  return `<nav class="board-tabs" aria-label="考试计划">${items.map((t) =>
    `<a class="board-tab${t.id === tab ? " is-active" : ""}" href="${planTabHref(ex, t.id)}">${esc(t.name)}</a>`
  ).join("")}</nav>`;
}

function examOverviewHtml(ex) {
  const phase = planPhase(ex);
  if (phase === "未开始") {
    return `<div class="exam-ov-empty">尚未开始</div>`;
  }
  if (phase === "已取消") {
    return `<div class="exam-ov-empty">计划已取消</div>`;
  }
  const ct = examCounts(ex);
  const live = phase === "进行中" ? `<p class="muted">实时在线 <span class="num">${ct.online}</span> 人</p>` : "";
  const keys = ["未开始", "进行中", "已提交", "已批阅"];
  const prog = keys.map((k) => `<div class="task-row"><span>${k}</span>${examBarHtml(ct.c[k] || 0, ct.n)}</div>`).join("");
  const st = examScoreStats(ex);
  let scoreBlock = `<p class="muted">暂无提交成绩</p>`;
  if (st) {
    const liveTag = phase === "进行中" ? statusTag("实时") : "";
    const bands = st.bands.map((b) => `<div class="task-row"><span>${b.lab}</span>${examBarHtml(b.n, st.n)}</div>`).join("");
    scoreBlock = `<div class="exam-score-kpis">
        <div><span>平均分</span><b class="num">${st.avg}</b></div>
        <div><span>最高</span><b class="num">${st.max}</b></div>
        <div><span>最低</span><b class="num">${st.min}</b></div>
        <div><span>及格率</span><b class="num">${st.passRate}%</b></div>
      </div>
      ${liveTag}
      ${bands}`;
  }
  const todos = [];
  if (ct.pending) todos.push({ href: planTabHref(ex, "roster", { review: "1" }), t: "主观题待批阅", n: ct.pending });
  if (ct.missN) todos.push({ href: planTabHref(ex, "roster", { st: phase === "已结束" ? "缺考" : "未开始", ab: "超时" }), t: "超时未交", n: ct.missN });
  if (ct.cheatN) todos.push({ href: planTabHref(ex, "roster", { ab: "切屏" }), t: "切屏次数异常", n: ct.cheatN });
  const todoHtml = todos.length
    ? todos.map((x) => `<a class="exam-todo" href="${x.href}"><span>${esc(x.t)}</span><b class="num">${x.n}</b></a>`).join("")
    : `<p class="muted">没有待办</p>`;
  return `<div class="exam-ov">
    <section class="panel"><h3>进度</h3><div class="panel-body">${live}${prog}</div></section>
    <section class="panel"><h3>成绩速览</h3><div class="panel-body">${scoreBlock}</div></section>
    <section class="panel"><h3>待办</h3><div class="panel-body exam-todo-list">${todoHtml}</div></section>
  </div>`;
}

function examAbnormalMarks(ex, r) {
  const tags = [];
  if (ex.switchLimit > 0 && (r.cheatSwitch || 0) > ex.switchLimit) tags.push(statusTag("切屏"));
  if (r.overtime || rowPhase(ex, r) === "缺考") tags.push(statusTag("超时"));
  return tags.join(" ") || "—";
}

function examRosterRow(ex, r) {
  const ph = rowPhase(ex, r);
  const s = rowPartScores(ex, r).total;
  const wait = ph === "已提交" ? " is-wait" : "";
  const act = s != null
    ? `<button type="button" class="btn-link ex-open" data-who="${esc(r.name)}">${ph === "已提交" ? "批阅" : "查看答卷"}</button>`
    : (r.inProgress ? `<button type="button" class="btn-link ex-open" data-who="${esc(r.name)}">查看答卷</button>` : "—");
  return `<tr class="${wait}" data-who="${esc(r.name)}">
    <td>${esc(r.name)}</td>
    <td>${esc(r.className || personClass(r.name))}</td>
    <td>${statusTag(ph)}</td>
    <td class="num">${s == null || ph === "进行中" ? "—" : s}</td>
    <td class="num">${esc(r.submittedAt || "—")}</td>
    <td class="num">${r.durationMin != null ? r.durationMin + " 分" : "—"}</td>
    <td>${examAbnormalMarks(ex, r)}</td>
    <td class="col-act">${act}</td>
  </tr>`;
}

function examFilterRows(ex, vals) {
  const st = vals["f-status"];
  const klass = vals["f-class"];
  const review = vals["f-review"];
  const ab = vals["f-ab"] || parseHash().q.ab || "";
  return ex.rows.filter((r) => {
    const ph = rowPhase(ex, r);
    if (!hitAll(st) && ph !== st) return false;
    if (!hitAll(klass) && (r.className || personClass(r.name)) !== klass) return false;
    if (review === "待批阅" && !rowNeedsReview(ex, r)) return false;
    if (ab === "切屏" && !(ex.switchLimit > 0 && (r.cheatSwitch || 0) > ex.switchLimit)) return false;
    if (ab === "超时" && !(r.overtime || ph === "缺考")) return false;
    return true;
  });
}

function examRosterHtml(ex, q) {
  const phase = planPhase(ex);
  const classes = [];
  ex.rows.forEach((r) => {
    const g = r.className || personClass(r.name);
    if (g && classes.indexOf(g) < 0) classes.push(g);
  });
  const st0 = q.st || "全部";
  const cl0 = q.klass || "全部";
  const rv0 = q.review === "1" ? "待批阅" : (q.review || "全部");
  const extra = phase === "已结束" || phase === "进行中"
    ? `<button type="button" class="btn" id="ex-batch">批量批阅</button><button type="button" class="btn" id="ex-export-list">导出成绩</button>`
    : `<button type="button" class="btn" id="ex-export-list">导出成绩</button>`;
  return `
    ${filterBar(
      filterSelect("f-status", "状态", ["未开始", "进行中", "已提交", "已批阅", "缺考"], st0) +
      filterSelect("f-class", "班级", classes, cl0) +
      filterSelect("f-review", "待批阅", ["待批阅"], rv0),
      extra
    )}
    <div class="table-wrap"><table>
      <thead><tr><th>姓名</th><th>班级</th><th>状态</th><th>得分</th><th>提交时间</th><th>用时</th><th>异常</th><th class="col-act">操作</th></tr></thead>
      <tbody id="ex-roster-body"></tbody>
    </table></div>`;
}

function examItemStats(ex) {
  const qs = examPaperStats(ex).qs;
  const reviewed = ex.rows.filter((r) => r.score != null && r.reviewed !== false);
  const submitted = ex.rows.filter((r) => r.score != null);
  return qs.map((item, i) => {
    const subj = item.type === "简答";
    const pool = subj ? reviewed : submitted;
    let hit = 0;
    let sum = 0;
    const score = Number(item.score) || Math.round(100 / Math.max(1, qs.length));
    pool.forEach((r) => {
      const ans = (r.ans || {})[item.id];
      const ok = subj ? false : Number(ans) === item.a;
      if (ok) hit += 1;
      sum += ok ? score : 0;
    });
    const n = pool.length;
    return {
      i: i + 1,
      type: item.type,
      score,
      rate: n ? Math.round(hit / n * 100) : null,
      avg: n ? Math.round(sum / n * 10) / 10 : null,
      subj,
      n
    };
  });
}

function examStatsHtml(ex) {
  const phase = planPhase(ex);
  if (phase === "未开始" || phase === "已取消") {
    return `<div class="exam-ov-empty">${phase === "已取消" ? "计划已取消" : "尚未开始"}</div>`;
  }
  const st = examScoreStats(ex);
  if (!st) return `<div class="exam-ov-empty">暂无成绩</div>`;
  const pending = examCounts(ex).pending;
  const reviewedN = ex.rows.filter((r) => r.score != null && r.reviewed !== false).length;
  const note = pending ? `<p class="muted">基于已批阅 ${reviewedN} 份</p>` : "";
  const bands = st.bands.map((b) => `<div class="task-row"><span>${b.lab}</span>${examBarHtml(b.n, st.n)}</div>`).join("");
  const items = examItemStats(ex);
  const rows = items.map((it) => {
    const low = it.rate != null && it.rate < 50 ? " class=\"is-wait\"" : "";
    return `<tr${low}>
      <td class="num">${it.i}</td>
      <td>${esc(it.type)}</td>
      <td class="num">${it.score}</td>
      <td class="num">${it.rate == null ? "—" : it.rate + "%"}</td>
      <td class="num">${it.avg == null ? "—" : it.avg}</td>
    </tr>`;
  }).join("");
  return `
    <div class="exam-stat-kpis">
      <div class="kpi"><span>平均分</span><strong class="num">${st.avg}</strong></div>
      <div class="kpi"><span>中位数</span><strong class="num">${st.mid}</strong></div>
      <div class="kpi"><span>及格率</span><strong class="num">${st.passRate}%</strong></div>
      <div class="kpi"><span>优秀率</span><strong class="num">${st.goodRate}%</strong></div>
    </div>
    ${note}
    <div class="exam-ov exam-ov-2">
      <section class="panel"><h3>分数段</h3><div class="panel-body">${bands}</div></section>
      <section class="panel"><h3>每题正确率</h3><div class="panel-body">
        <div class="table-wrap"><table>
          <thead><tr><th>题号</th><th>题型</th><th>分值</th><th>正确率</th><th>平均得分</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </div></section>
    </div>
    <div class="page-head" style="margin-top:12px"><div></div><button type="button" class="btn" id="ex-export-stat">导出统计报告</button></div>`;
}

function examSettingsHtml(ex) {
  const phase = planPhase(ex);
  const canBase = phase === "未开始";
  const canTime = phase === "未开始";
  const canEndOnly = phase === "进行中";
  const canCheat = phase === "未开始";
  const canDel = phase === "未开始" && !ex.rows.some((r) => r.score != null);
  const paper = paperNameOf(ex);
  const tpl = planTplById(ex.tplId);
  const follow = examFollowsPlan(ex);
  const edit = (id, on) => on ? `<button type="button" class="btn-link" data-set="${id}">编辑</button>` : "";
  const tplDd = tpl
    ? `<a class="btn-link" href="#/admin/plan/${esc(tpl.id)}">${esc(tpl.title)}</a>${follow ? ` <span class="muted">达标考，名单跟随计划</span>` : ""}`
    : "不关联";
  const peopleDd = follow
    ? `${esc(examAudienceSummary(ex))} · ${ex.rows.length} 人 <span class="muted">请在培训计划中改名单</span>`
    : `${esc(examAudienceLabel(ex))} · ${ex.rows.length} 人 ${edit("people", canBase)}`;
  const timeDd = follow
    ? `${esc(examWindowLabel(ex))} <span class="muted">培训达标考不可改为统考</span>`
    : `${esc(examWindowLabel(ex))} ${edit("time", canTime)}${canEndOnly ? `<button type="button" class="btn-link" data-set="extend">延长截止</button>` : ""}`;
  return `
    <section class="panel exam-set"><h3>基本信息</h3><div class="panel-body">
      <dl class="meta-list meta-list--plan">
        <dt>计划名称</dt><dd>${esc(ex.title)} ${edit("title", canBase)}</dd>
        <dt>关联试卷</dt><dd>${esc(paper)} <span class="muted">换卷请新建计划</span></dd>
        <dt>尝试次数</dt><dd class="num">${ex.attempts || 1} ${edit("attempts", canBase)}</dd>
        <dt>补考</dt><dd>${esc(examMakeupLabel(ex))} ${edit("makeup", canBase)}</dd>
      </dl>
    </div></section>
    <section class="panel exam-set"><h3>时间与发放</h3><div class="panel-body">
      <dl class="meta-list meta-list--plan">
        <dt>关联计划</dt><dd>${tplDd}</dd>
        <dt>时间窗</dt><dd class="num">${timeDd}</dd>
        <dt>发放对象</dt><dd>${peopleDd}</dd>
      </dl>
    </div></section>
    <section class="panel exam-set"><h3>防作弊</h3><div class="panel-body">
      <dl class="meta-list meta-list--plan">
        <dt>切屏限制</dt><dd>${ex.switchLimit ? ex.switchLimit + " 次" : "关闭"} ${edit("cheat", canCheat)}</dd>
        <dt>题目乱序</dt><dd>${ex.shuffleQ ? "是" : "否"} ${edit("cheat", canCheat)}</dd>
        <dt>提前交卷</dt><dd>${ex.allowEarly ? "允许" : "不允许"} ${edit("cheat", canCheat)}</dd>
      </dl>
    </div></section>
    <section class="panel exam-set exam-set-danger"><h3>危险操作</h3><div class="panel-body">
      ${phase === "未开始" ? `<button type="button" class="btn" id="ex-cancel">取消计划</button>` : ""}
      ${canDel ? `<button type="button" class="btn" id="ex-del">删除计划</button>` : `<p class="muted">已有作答或已开考，不可删除。</p>`}
    </div></section>`;
}

function examDrawerHtml(ex, r) {
  const qs = examPaperStats(ex).qs;
  if (ex.kind === "理论" && r.status !== "未考" && r.score != null && !(r.ans && Object.keys(r.ans).length)) {
    r.ans = demoTheoryAns(qs, r.score);
  }
  const ans = rowAnswers(ex, r);
  const ph = rowPhase(ex, r);
  const s = rowPartScores(ex, r).total;
  let body = "";
  if (ex.kind === "理论") {
    body = qs.map((item, i) => {
      const pick = ans[item.id];
      const subj = item.type === "简答";
      const ok = !subj && Number(pick) === item.a;
      const mark = subj ? (r.reviewed ? statusTag("已批阅") : statusTag("待批阅")) : (ok ? statusTag("正确") : statusTag("错误"));
      const pickTxt = subj ? (pick ? esc(String(pick)) : "未作答") : esc(optionText(item, pick));
      return `<div class="exam-draw-q">
        <p><b class="num">${i + 1}.</b> ${esc(item.q)} ${mark}</p>
        <p class="muted">作答：${pickTxt}</p>
        ${subj && ph === "已提交" ? `<label class="field-lab">得分<input class="field" data-grade="${esc(item.id)}" value=""></label>` : ""}
      </div>`;
    }).join("");
  } else {
    const deducts = rowDeducts(ex, r);
    body = `<ul class="rev-log">${(deducts.length ? deducts : ["无扣分记录"]).map((d) => `<li>${esc(d)}</li>`).join("")}</ul>`;
  }
  const cheat = (r.cheatSwitch || 0);
  return `<div class="exam-drawer-mask" id="ex-drawer-mask"></div>
    <aside class="exam-drawer" id="ex-drawer">
      <div class="exam-drawer-h">
        <div>
          <h3>${esc(r.name)}</h3>
          <p class="muted">${statusTag(ph)} · ${s == null ? "—" : s + " 分"}</p>
        </div>
        <button type="button" class="btn" id="ex-drawer-close">关闭</button>
      </div>
      <div class="exam-drawer-b">
        ${body}
        <p class="pane-label">切屏记录</p>
        <p>${cheat ? "切屏 " + cheat + " 次" + (ex.switchLimit && cheat > ex.switchLimit ? " · 超出限制" : "") : "无切屏"}</p>
      </div>
      <div class="exam-drawer-f">
        ${ph === "已提交" ? `<button type="button" class="btn btn-primary" id="ex-grade">完成批阅</button>` : ""}
        <button type="button" class="btn" id="ex-next">下一位</button>
      </div>
    </aside>`;
}

function copyExamPlan(ex) {
  const n = JSON.parse(JSON.stringify(ex));
  n.id = "ex-" + Date.now();
  n.title = ex.title + "（副本）";
  n.cancelled = false;
  n.start = "2026-11-25 09:00";
  n.end = "2026-11-25 12:00";
  n.when = n.start;
  n.windowMode = "window";
  n.tplId = "";
  n.rows = (ex.rows || []).map((r) => ({
    name: r.name,
    post: r.post,
    className: r.className || personClass(r.name),
    score: null,
    status: "未开考"
  }));
  n.snapshot = ex.snapshot ? JSON.parse(JSON.stringify(ex.snapshot)) : null;
  EXAM_SESSIONS.unshift(n);
  go("#/teach/review/" + n.id);
}

function exportExamConfirm(ex, rows, title) {
  openModal({
    title: title || "导出成绩",
    body: `<p>将导出当前 ${rows.length} 人（Excel / CSV）。范围跟随筛选。</p>
      <label class="field-lab">格式<select class="field" id="m-fmt"><option>Excel</option><option>CSV</option></select></label>`,
    ok: "导出",
    onOk: () => {}
  });
}

function bindExamPlan(ex, tab, q) {
  const editBtn = document.getElementById("ex-edit");
  if (editBtn) editBtn.onclick = () => go(planTabHref(ex, "settings"));
  const early = document.getElementById("ex-early");
  if (early) {
    early.onclick = () => {
      openModal({
        title: "提前开始",
        body: "<p>将立即开放本场，学员可进入作答。开始时间改为当前。</p>",
        ok: "提前开始",
        onOk: () => {
          ex.start = "2026-11-16 08:00";
          ex.when = ex.start;
          if (!ex.end) ex.end = "2026-11-16 18:00";
          refreshSessionStatus(ex);
          render();
        }
      });
    };
  }
  const cancel = document.getElementById("ex-cancel");
  if (cancel) {
    cancel.onclick = () => {
      openModal({
        title: "取消计划",
        body: "<p>取消后学员无法进入本场，已发放通知作废。不可恢复为进行中。</p>",
        ok: "确认取消",
        onOk: () => {
          ex.cancelled = true;
          refreshSessionStatus(ex);
          render();
        }
      });
    };
  }
  const extend = document.getElementById("ex-extend");
  const bindExtend = () => {
    openModal({
      title: "延长截止时间",
      body: `<label class="field-lab">截止时间<input class="field" id="m-end" type="datetime-local" value="${esc(toLocalInput(ex.end))}"></label>`,
      onOk: (dlg) => {
        const v = fromLocalInput(dlg.querySelector("#m-end").value);
        if (!v) return false;
        const start = parsePlanTime(ex.start || ex.when);
        const end = parsePlanTime(v);
        if (start && end && end < start) return false;
        if (ex.end && parsePlanTime(ex.end) && end < parsePlanTime(ex.end) && planPhase(ex) === "进行中") return false;
        ex.end = v;
        refreshSessionStatus(ex);
        render();
      }
    });
  };
  if (extend) extend.onclick = bindExtend;
  const force = document.getElementById("ex-force");
  if (force) {
    force.onclick = () => {
      openModal({
        title: "强制交卷",
        body: "<p>未交卷学员将记为缺考并结束本场，不可撤销。</p>",
        ok: "强制交卷",
        onOk: () => {
          ex.rows.forEach((r) => {
            if (r.score == null) {
              r.inProgress = false;
              r.online = false;
              r.status = "缺考";
            }
          });
          ex.end = "2026-11-16 08:00";
          ex.cancelled = false;
          refreshSessionStatus(ex);
          render();
        }
      });
    };
  }
  const copy = document.getElementById("ex-copy");
  if (copy) copy.onclick = () => copyExamPlan(ex);
  const exp = document.getElementById("ex-export");
  if (exp) exp.onclick = () => exportExamConfirm(ex, ex.rows);
  const expList = document.getElementById("ex-export-list");
  if (expList) {
    expList.onclick = () => {
      const body = document.getElementById("ex-roster-body");
      const names = body ? Array.from(body.querySelectorAll("tr[data-who]")).map((tr) => tr.getAttribute("data-who")) : ex.rows.map((r) => r.name);
      const rows = names.length ? ex.rows.filter((r) => names.indexOf(r.name) >= 0) : ex.rows;
      exportExamConfirm(ex, rows);
    };
  }
  const expStat = document.getElementById("ex-export-stat");
  if (expStat) expStat.onclick = () => exportExamConfirm(ex, ex.rows, "导出统计报告");
  const del = document.getElementById("ex-del");
  if (del) {
    del.onclick = () => {
      openModal({
        title: "删除计划",
        body: "<p>删除后不可恢复。仅未开始且无作答时可用。</p>",
        ok: "删除",
        onOk: () => {
          const i = EXAM_SESSIONS.indexOf(ex);
          if (i >= 0) EXAM_SESSIONS.splice(i, 1);
          go("#/teach/review");
        }
      });
    };
  }
  document.querySelectorAll("[data-set]").forEach((btn) => {
    btn.onclick = () => {
      const k = btn.getAttribute("data-set");
      if (k === "extend") return bindExtend();
      if (k === "title") {
        openModal({
          title: "计划名称",
          body: `<label class="field-lab">名称<input class="field" id="m-title" value="${esc(ex.title)}"></label>`,
          onOk: (dlg) => {
            const t = dlg.querySelector("#m-title").value.trim();
            if (!t) return false;
            ex.title = t;
            render();
          }
        });
        return;
      }
      if (k === "attempts") {
        openModal({
          title: "尝试次数",
          body: `<label class="field-lab">次数<input class="field" id="m-n" value="${ex.attempts || 1}"></label>`,
          onOk: (dlg) => {
            ex.attempts = Number(dlg.querySelector("#m-n").value) || 1;
            render();
          }
        });
        return;
      }
      if (k === "makeup") {
        openModal({
          title: "补考规则",
          body: `<label class="field-lab">补考<select class="field" id="m-mk"><option value="0"${ex.makeup ? "" : " selected"}>不允许</option><option value="1"${ex.makeup ? " selected" : ""}>允许</option></select></label>
            <label class="field-lab">次数<input class="field" id="m-n" value="${ex.makeupN || 1}"></label>`,
          onOk: (dlg) => {
            ex.makeup = dlg.querySelector("#m-mk").value === "1";
            ex.makeupN = Number(dlg.querySelector("#m-n").value) || 1;
            render();
          }
        });
        return;
      }
      if (k === "time") {
        openModal({
          title: "时间窗",
          body: `<label class="field-lab">开始<input class="field" id="m-start" type="datetime-local" value="${esc(toLocalInput(ex.start || ex.when))}"></label>
            <label class="field-lab">截止<input class="field" id="m-end" type="datetime-local" value="${esc(toLocalInput(ex.end))}"></label>`,
          onOk: (dlg) => {
            ex.start = fromLocalInput(dlg.querySelector("#m-start").value);
            ex.end = fromLocalInput(dlg.querySelector("#m-end").value);
            ex.when = ex.start;
            refreshSessionStatus(ex);
            render();
          }
        });
        return;
      }
      if (k === "people") {
        openModal({
          title: "发放对象",
          klass: "modal-plan",
          body: `<div class="people-checks">${peopleCheckHtml(ex.rows.map((r) => r.name))}</div>`,
          onOk: (dlg) => {
            const names = [];
            dlg.querySelectorAll("[data-name]:checked").forEach((inp) => names.push(inp.getAttribute("data-name")));
            if (!names.length) return false;
            const keep = {};
            ex.rows.forEach((r) => { keep[r.name] = r; });
            ex.rows = names.map((name) => keep[name] || { name, post: (PEOPLE.find((p) => p.name === name) || {}).post || "", score: null, status: "未开考", className: personClass(name) });
            ex.n = ex.rows.length;
            render();
          }
        });
        return;
      }
      if (k === "cheat") {
        openModal({
          title: "防作弊",
          body: `<label class="field-lab">切屏限制（次，0 关闭）<input class="field" id="m-sw" value="${ex.switchLimit || 0}"></label>
            ${switchRowHtml("m-sh", "题目乱序", !!ex.shuffleQ)}
            ${switchRowHtml("m-early", "允许提前交卷", ex.allowEarly !== false)}`,
          onOk: (dlg) => {
            ex.switchLimit = Number(dlg.querySelector("#m-sw").value) || 0;
            ex.shuffleQ = dlg.querySelector("#m-sh").checked;
            ex.allowEarly = dlg.querySelector("#m-early").checked;
            render();
          }
        });
      }
    };
  });

  if (tab !== "roster") return;
  const paint = (vals) => {
    const list = examFilterRows(ex, vals || { "f-status": "全部", "f-class": "全部", "f-review": "全部" });
    const body = document.getElementById("ex-roster-body");
    if (body) body.innerHTML = list.length ? list.map((r) => examRosterRow(ex, r)).join("") : emptyRow(8);
  };
  const initVals = {
    "f-status": q.st || "全部",
    "f-class": q.klass || "全部",
    "f-review": q.review === "1" ? "待批阅" : (q.review || "全部"),
    "f-ab": q.ab || ""
  };
  bindFilterBar(["f-status", "f-class", "f-review"], (vals) => {
    vals["f-ab"] = q.ab || "";
    paint(vals);
  });
  paint(initVals);
  const openWho = (name) => go(planTabHref(ex, "roster", { st: q.st, klass: q.klass, review: q.review, ab: q.ab, who: name }));
  const rosterPane = document.querySelector(".exam-plan-pane");
  if (rosterPane) {
    rosterPane.onclick = (ev) => {
      const btn = ev.target.closest(".ex-open");
      const tr = ev.target.closest("#ex-roster-body tr[data-who]");
      if (btn) {
        ev.preventDefault();
        openWho(btn.getAttribute("data-who"));
        return;
      }
      if (tr) openWho(tr.getAttribute("data-who"));
    };
  }
  const batch = document.getElementById("ex-batch");
  if (batch) {
    batch.onclick = () => {
      const list = examFilterRows(ex, initVals).filter((r) => rowNeedsReview(ex, r));
      if (!list.length) return;
      openWho(list[0].name);
    };
  }
  if (q.who) {
    const r = ex.rows.find((x) => x.name === q.who);
    if (r) {
      const host = document.getElementById("main");
      host.insertAdjacentHTML("beforeend", examDrawerHtml(ex, r));
      const close = () => go(planTabHref(ex, "roster", { st: q.st, klass: q.klass, review: q.review, ab: q.ab }));
      const mask = document.getElementById("ex-drawer-mask");
      const cls = document.getElementById("ex-drawer-close");
      if (mask) mask.onclick = close;
      if (cls) cls.onclick = close;
      const grade = document.getElementById("ex-grade");
      if (grade) {
        grade.onclick = () => {
          r.reviewed = true;
          close();
        };
      }
      const next = document.getElementById("ex-next");
      if (next) {
        next.onclick = () => {
          const list = examFilterRows(ex, initVals);
          const i = list.findIndex((x) => x.name === r.name);
          const nxt = list[i + 1] || list.find((x) => rowNeedsReview(ex, x) && x.name !== r.name);
          if (nxt) openWho(nxt.name);
          else close();
        };
      }
    }
  }
}

function pageReviewExam(id) {
  const ex = sessionById(id);
  if (!ex) return go("#/teach/review");
  syncLearnerScores();
  refreshSessionStatus(ex);
  const q = parseHash().q || {};
  const tab = ["overview", "roster", "stats", "settings"].indexOf(q.tab) >= 0 ? q.tab : "overview";
  let pane = "";
  if (tab === "roster") pane = examRosterHtml(ex, q);
  else if (tab === "stats") pane = examStatsHtml(ex);
  else if (tab === "settings") pane = examSettingsHtml(ex);
  else pane = examOverviewHtml(ex);
  shell("bank", crumb(["考试管理", "考试计划", ex.title]), `
    ${examPlanSummary(ex)}
    ${examPlanTabs(ex, tab)}
    <div class="exam-plan-pane">${pane}</div>`);
  bindExamPlan(ex, tab, q);
}

function optionText(item, idx) {
  if (idx == null || idx === "" || Number.isNaN(Number(idx))) return "未作答";
  const t = (item.options || [])[Number(idx)];
  return t == null ? "未作答" : t;
}

function rowAnswers(ex, r) {
  if (r.ans && Object.keys(r.ans).length) return r.ans;
  if (r.name === "刚工") {
    const rec = state.examBySession && state.examBySession[ex.id];
    if (rec && rec.ans) return rec.ans;
  }
  return {};
}

function rowDeducts(ex, r) {
  if (r.deduct && r.deduct.length) return r.deduct;
  if (r.name === "刚工" && state.sopExam && (state.sopExam.deduct || []).length) return state.sopExam.deduct;
  return r.log && r.log.length ? r.log : [];
}

function pageReviewRecord(id, who) {
  const ex = sessionById(id);
  if (!ex) return go("#/teach/review");
  syncLearnerScores();
  refreshSessionStatus(ex);
  if (ex.status !== "已结束") return go("#/teach/review/" + id);
  const r = ex.rows.find((x) => x.name === who);
  if (!r || rowPartScores(ex, r).total == null) return go("#/teach/review/" + id);
  const qs = (ex.snapshot && ex.snapshot.questions) || [];
  if (ex.kind === "理论" && r.status !== "未考" && !(r.ans && Object.keys(r.ans).length)) {
    r.ans = demoTheoryAns(qs, r.score);
  }
  if (ex.kind === "实操" && r.status !== "未考" && !(r.deduct && r.deduct.length)) {
    r.deduct = demoSopDeduct(r.score);
  }
  const ans = rowAnswers(ex, r);
  const deducts = rowDeducts(ex, r);
  let record = "";
  let rightN = 0;
  if (ex.kind === "理论") {
    const rows = qs.map((item, i) => {
      const pick = ans[item.id];
      const ok = Number(pick) === item.a;
      if (ok) rightN += 1;
      return `<tr>
        <td class="num">${i + 1}</td>
        <td>${esc(item.q)}</td>
        <td class="${ok ? "ans-ok" : "ans-bad"}">${esc(optionText(item, pick))}</td>
        <td>${esc(optionText(item, item.a))}</td>
        <td>${ok ? statusTag("正确") : statusTag("错误")}</td>
      </tr>`;
    }).join("");
    record = `<div class="table-wrap"><table>
      <thead><tr><th class="col-act">#</th><th>题目</th><th>作答</th><th>正确答案</th><th></th></tr></thead>
      <tbody>${rows || `<tr><td colspan="5">本场快照没有题目。</td></tr>`}</tbody>
    </table></div>`;
  } else {
    const pts = qs.map((item) => {
      const hit = deducts.some((d) => d.indexOf(item.q) >= 0 || d.indexOf(item.point) >= 0);
      if (!hit) rightN += 1;
      return `<tr>
        <td>${esc(item.point)}</td>
        <td class="col-type">${esc(item.type)}</td>
        <td>${esc(item.q)}</td>
        <td>${hit ? statusTag("触发") : statusTag("未触发")}</td>
      </tr>`;
    }).join("");
    const log = deducts.length
      ? `<ul class="rev-log">${deducts.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>`
      : `<p class="hint">无扣分记录。</p>`;
    record = `
      <div class="table-wrap"><table>
        <thead><tr><th>步骤</th><th class="col-type">类型</th><th>评分点</th><th></th></tr></thead>
        <tbody>${pts || `<tr><td colspan="4">本场没有评分点快照。</td></tr>`}</tbody>
      </table></div>
      <div class="pane-label-row" style="margin-top:12px"><p class="pane-label">扣分记录</p></div>
      ${log}`;
  }
  const total = qs.length;
  const parts = rowPartScores(ex, r);
  const kpis = ex.ue
    ? `<div class="kpi"><span>综合</span><strong class="num">${parts.total == null ? "—" : parts.total}</strong></div>
      <div class="kpi"><span>理论</span><strong class="num">${parts.theory == null ? "—" : parts.theory}</strong></div>
      <div class="kpi"><span>实训</span><strong class="num">${parts.ue == null ? "—" : parts.ue}</strong></div>
      <div class="kpi"><span>达标</span><strong>${rowPassed(ex, r) ? statusTag("及格") : statusTag("不及格")}</strong></div>`
    : `<div class="kpi"><span>成绩</span><strong class="num">${parts.total == null ? "—" : parts.total}</strong></div>
      <div class="kpi"><span>${ex.kind === "理论" ? "正确" : "未触发"}</span><strong class="num">${total ? rightN + " / " + total : "—"}</strong></div>
      <div class="kpi"><span>及格线</span><strong class="num">${ex.pass}</strong></div>
      <div class="kpi"><span>状态</span><strong>${statusTag(r.status)}</strong></div>`;
  shell("bank", crumb(["考试管理", ex.title, r.name]), `
    <div class="page-head">
      <div>
        <h2 class="course-focus-title">${esc(r.name)}</h2>
        <p class="page-lead" style="margin:0">${esc(ex.title)} · ${esc(r.post)}</p>
      </div>
      <div>
        <button type="button" class="btn" id="adj-score">调整分数</button>
        <a class="btn" href="#/teach/review/${ex.id}">返回</a>
      </div>
    </div>
    <div class="kpi-row">${kpis}</div>
    ${(() => {
      const rt = openRetrain(r.name, examCourseId(ex));
      if (rt) return `<p class="pane-label">已生成整课复训 · 第${rt.round}轮 · ${esc(teachCourseTitle(rt.courseId))}（${esc((rt.reasons || []).join("、"))}）</p>`;
      if (r.retrainStatus === "复训完成") return `<p class="pane-label">整课复训已完成，${makeupLeft(ex, r) ? "可补考（已自动开放）" : makeupBlockText(ex)}</p>`;
      return "";
    })()}
    ${record}`);
  document.getElementById("adj-score").onclick = () => {
    openModal({
      title: "调整分数",
      body: ex.ue
        ? `<label class="field-lab">理论<input class="field" id="m-th" value="${parts.theory == null ? "" : parts.theory}"></label>
          <label class="field-lab">实训<input class="field" id="m-ue" value="${parts.ue == null ? "" : parts.ue}"></label>
          <label class="field-lab">原因<input class="field" id="m-why" placeholder="如步骤轨迹回放后改判"></label>`
        : `<label class="field-lab">调整后分数<input class="field" id="m-sc" value="${parts.total == null ? "" : parts.total}"></label>
          <label class="field-lab">原因<input class="field" id="m-why" placeholder="如步骤轨迹回放后改判"></label>`,
      ok: "确认调整",
      onOk: (dlg) => {
        if (ex.ue) {
          const th = Number(dlg.querySelector("#m-th").value);
          const ue = Number(dlg.querySelector("#m-ue").value);
          if (!Number.isFinite(th) || !Number.isFinite(ue)) return;
          r.theoryScore = th;
          r.ueScore = ue;
          r.score = rowPartScores(ex, r).total;
        } else {
          const n = Number(dlg.querySelector("#m-sc").value);
          if (!Number.isFinite(n)) return;
          r.score = n;
        }
        r.why = dlg.querySelector("#m-why").value.trim();
        r.status = "已交卷";
        render();
      }
    });
  };
}

function compPlanReady() {
  return typeof pageCompPeople === "function" && typeof pageTplList === "function";
}

function routeNeedsCompPlan(a, b, c) {
  if (a !== "admin") return false;
  if (b === "comp" || b === "templates") return true;
  if (b === "plan" && c && c !== "overdue" && c !== "tasks") return true;
  return false;
}

function renderBootError(err) {
  const root = document.getElementById("root");
  if (!root) return;
  const msg = err && err.message ? esc(err.message) : "未知错误";
  root.innerHTML = `
    <div class="login-page">
      <section class="login-panel" style="max-width:420px">
        <h2>页面无法渲染</h2>
        <p class="hint">${msg}</p>
        <p class="hint">岗位能力评价与新版培训计划依赖 <code>js/comp-plan.js</code>。请从本地服务打开 <code>prototype/index.html</code>，并强制刷新（Ctrl+F5）。</p>
        <button type="button" class="btn btn-primary" id="boot-reload" style="width:100%;margin-top:8px">重新加载</button>
        <a class="btn" href="#/admin" style="display:block;text-align:center;margin-top:8px">返回培训看板</a>
      </section>
    </div>`;
  const btn = document.getElementById("boot-reload");
  if (btn) btn.onclick = () => location.reload();
}

function renderCompPlanMissing() {
  const root = document.getElementById("root");
  if (!root) return;
  root.innerHTML = `
    <div class="login-page">
      <section class="login-panel" style="max-width:420px">
        <h2>扩展脚本未加载</h2>
        <p class="hint"><code>comp-plan.js</code> 未成功加载，岗位能力评价与培训方案/安排页不可用。请强制刷新或检查网络与文件路径。</p>
        <button type="button" class="btn btn-primary" id="boot-reload" style="width:100%;margin-top:8px">重新加载</button>
        <a class="btn" href="#/admin" style="display:block;text-align:center;margin-top:8px">返回培训看板</a>
      </section>
    </div>`;
  const btn = document.getElementById("boot-reload");
  if (btn) btn.onclick = () => location.reload();
}

function render() {
  document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
  if (window.SimTraining && !location.hash.startsWith("#/sim")) {
    SimTraining.dispose();
  }
  if (examTick && !location.hash.startsWith("#/exam")) {
    clearInterval(examTick);
    examTick = null;
  }
  if (sopTick && location.hash.indexOf("mode=exam") < 0) {
    clearInterval(sopTick);
    sopTick = null;
  }
  if (!location.hash.startsWith("#/sim") || location.hash.indexOf("mode=exam") < 0) {
    activeSimExam = false;
  }
  try {
    renderMain();
  } catch (err) {
    console.error(err);
    renderBootError(err);
  }
}

function renderMain() {
  const { parts, q } = parseHash();
  const u = user();
  if (!u) {
    renderLogin();
    return;
  }
  const a = parts[0] || "learn";
  const b = parts[1];
  const c = parts[2];
  if (routeNeedsCompPlan(a, b, c) && !compPlanReady()) {
    renderCompPlanMissing();
    return;
  }
  if (a === "login") return renderLogin();
  if (a === "learn") return pageLearn(q.tab);
  if (a === "courses") return pageCourses();
  if (a === "course") return pageCourse(b, q.tab, q.qid);
  if (a === "sim") return pageSim(b || "liner", q);
  if (a === "exam") return pageExam(q);
  if (a === "archive") return pageArchive();
  if ((a === "admin" || a === "teach") && !isStaffRole(u.role)) return go("#/learn");
  if (a === "admin" && b === "templates" && c === "new") return pageTplDef("");
  if (a === "admin" && b === "templates" && c) return pageTplDef(c);
  if (a === "admin" && b === "templates") return pageTplList();
  if (a === "admin" && b === "plan" && c === "new") return pageInstCreate();
  if (a === "admin" && b === "plan" && c === "tasks" && parts[3]) return pagePlanTask(parts[3]);
  if (a === "admin" && b === "plan" && c === "tasks") return go("#/admin/plan");
  if (a === "admin" && b === "plan" && c === "overdue") return go("#/admin/plan?overdue=1");
  if (a === "admin" && b === "plan" && c) return pagePlanTemplate(c);
  if (a === "admin" && b === "plan") return pagePlan();
  if (a === "admin" && b === "comp" && c === "model") return pageCompModel();
  if (a === "admin" && b === "comp" && c === "eval") return go("#/admin/comp/people?tab=except");
  if (a === "admin" && b === "comp" && c === "people" && parts[3]) return pageCompPerson(decodeURIComponent(parts[3]));
  if (a === "admin" && b === "comp" && c === "people") return pageCompPeople();
  if (a === "admin" && b === "comp" && c === "retrain") return pageCompRetrain();
  if (a === "admin" && b === "comp") return pageCompModel();
  if (a === "admin" && b === "people" && c === "who" && parts[3]) return pagePerson(decodeURIComponent(parts[3]));
  if (a === "admin" && b === "people") return pagePeople();
  if (a === "admin" && b === "org" && c === "depts") return pageOrgDepts();
  if (a === "admin" && b === "org" && c === "posts") return pageOrgPosts();
  if (a === "admin" && b === "org" && c === "groups") return pageOrgGroups();
  if (a === "admin" && b === "org" && c === "roles") return pageSystem();
  if (a === "admin" && b === "org") return pagePeople();
  if (a === "admin" && b === "teachers") return go("#/admin/courses");
  if (a === "admin" && b === "courses" && c) return pageCourseArchive(c, q.tab);
  if (a === "admin" && b === "courses") return pageCourseArchives();
  if (a === "admin" && b === "eval" && c === "who" && parts[3]) return pageCompPerson(decodeURIComponent(parts[3]));
  if (a === "admin" && b === "eval") return go("#/admin/comp/people");
  if (a === "admin" && b === "system" && c === "roles") return go("#/admin/org/roles");
  if (a === "admin" && b === "system" && c === "audit") return pageAudit();
  if (a === "admin" && b === "system" && c === "dict" && parts[3]) return pageDictDetail(parts[3]);
  if (a === "admin" && b === "system" && c === "dict") return pageDict();
  if (a === "admin" && b === "system") return pageAudit();
  if (a === "admin" && !b) return pageAdmin();
  if (a === "teach" && b === "courses" && c) return pageTeachCourse(c, q.tab, q.qid);
  if (a === "teach" && b === "courses") return pageTeachCourses();
  if (a === "teach" && b === "bank" && c) return pageBankDetail(c);
  if (a === "teach" && b === "bank") return pageBank();
  if (a === "teach" && b === "papers" && c) return pagePaperDetail(c);
  if (a === "teach" && b === "papers") return pagePapers();
  if (a === "teach" && b === "review" && c === "new") return pageReviewCreate();
  if (a === "teach" && b === "review" && c) return pageReviewExam(c);
  if (a === "teach" && b === "review") return pageReview();
  if (a === "teach" && b === "cases") return go("#/admin");
  go(isStaffRole(u.role) ? "#/admin" : "#/learn");
}

PLAN_TEMPLATES.forEach(ensurePlanExamSessions);

window.addEventListener("hashchange", render);
