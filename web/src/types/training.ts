export type Role = "learner" | "admin";

export interface User {
  id: string;
  name: string;
  role: Role;
  roleName: string;
  org: string;
  post: string;
}

export interface SimSess {
  step: number;
  tool: string;
  score: number;
  done: Record<string, boolean>;
  deduct: string[];
  slim: boolean;
  log: string[];
  left?: number;
}

export interface ArchiveItem {
  stamp: string;
  text: string;
}

export interface ExamRec {
  ans: Record<string, number | number[] | string>;
  score: number | null;
  makeupOpen?: boolean;
}

/** 三维实训一次操作扣分（学员端过程记录） */
export interface SimOpErrorRecord {
  stepId: string;
  stepTitle: string;
  opId?: string;
  opDoneLabel?: string;
  /** 操作链 how */
  opHow?: string;
  /** 评分规则中的操作类型 */
  scoringOpKind: string;
  faultKind: string;
  points: number;
  summary: string;
}

export interface PxzPracticeSess {
  stepId: string;
  doneIds: string[];
  collected: string[];
  flags: Record<string, boolean>;
  quizOk: Record<string, boolean>;
  score: number;
  deduct: string[];
  errorLog?: SimOpErrorRecord[];
  finished: boolean;
  tool: string;
  /** 本轮回练习是否已弹出「低于练习及格线」提醒 */
  belowPassWarned?: boolean;
}

/** 学员端演示学习进度（目录与课程进度以此为准） */
export interface PxzDemoSess {
  stepId: string;
  doneIds: string[];
  collected: string[];
  flags: Record<string, boolean>;
  quizOk: Record<string, boolean>;
  finished: boolean;
  tool: string;
}

/** 学员已进入过的随堂测内容快照（发布换版后仍按此作答/回看） */
export type TeachQuizPinned = Pick<TeachQuiz, "title" | "pass" | "minutes" | "questions">;

export type CourseQuizRec = {
  score: number;
  passed: boolean;
  rows: { item: TeachQuizQuestion; ok: boolean; ans?: number | number[] }[];
};

export interface SessionState {
  userId: string | null;
  courseDone: Record<string, boolean>;
  quiz: Record<string, boolean>;
  quizById: Record<string, boolean>;
  quizPin?: Record<string, TeachQuizPinned>;
  quizRecById?: Record<string, CourseQuizRec>;
  sim: SimSess;
  sopExam: SimSess;
  examAns: Record<string, number>;
  examScore: number | null;
  examBySession: Record<string, ExamRec>;
  archive: ArchiveItem[];
  railFold: boolean;
  pxzPractice?: PxzPracticeSess;
  pxzDemo?: PxzDemoSess;
  /** 旋回同款课包仿真进度（年度课仍写 pxzPractice / pxzDemo 兼容旧存档） */
  simSop?: Record<string, { practice?: PxzPracticeSess; demo?: PxzDemoSess }>;
  /** 本机累计学习时长（分钟），按课程 id */
  learnMinutes?: Record<string, number>;
}

export interface Person {
  name: string;
  account: string;
  post: string;
  dept: string;
  role: string;
  group: string;
  enabled: string;
  learn: string;
  exam: string;
  sop: string;
  status: string;
}

export interface OrgDept {
  id: string;
  name: string;
  code: string;
  lead: string;
  status: string;
}

export interface OrgPost {
  id: string;
  name: string;
  dept: string;
  status: string;
}

export interface OrgGroup {
  id: string;
  name: string;
  post: string;
  names: string[];
  status: string;
}

export interface LearnerCourse {
  id: string;
  type: string;
  title: string;
  kind: string;
  hours: string;
  org: string;
  points: number;
  desc: string;
}

export interface TeachCourseVersion {
  ver: string;
  savedAt: string;
  title: string;
  type: string;
  posts: string;
  hours: string;
  chapters: string[];
  pack: CoursePack;
  quizzes: TeachQuiz[];
}

export interface TeachCourse {
  id: string;
  title: string;
  type: string;
  ver: string;
  status: string;
  posts: string;
  hours: string;
  chapters: string[];
  pack?: CoursePack;
  quizzes?: TeachQuiz[];
  history?: TeachCourseVersion[];
}

/** 右栏核对清单展示：逐项名称 / 仅进度 n/总数 / 不显示 */
export type CheckListStyle = "named" | "progress" | "off";

export interface CourseCheckList {
  /** 省略时运行时固定为「点选清单」 */
  title?: string;
  demo: CheckListStyle;
  practice: CheckListStyle;
}

export interface CourseSimTarget {
  label: string;
  modelId?: string;
}

/** 课包评分一条：操作类型 + 扣分类型 + 分值 */
export interface CourseScoringEntry {
  opKind: string;
  faultKind: string;
  points: number;
  /** 学习档案扣分摘要；空则按「扣分类型 −分值」生成 */
  archiveLabel?: string;
}

/** 三维实训课包过程分规则；练习与考核共用 */
export interface CourseScoring {
  initialScore: number;
  rules: CourseScoringEntry[];
  /** 练习完成及格线；0 或未配置表示不启用 */
  practicePassLine?: number;
  /** 过程分起始行档案摘要；空则「练习 / 考核开局」 */
  initialScoreArchive?: string;
  /** 练习及格线行档案摘要；空则按是否启用生成 */
  practicePassArchive?: string;
}

export interface CourseSimOp {
  /** 操作实体编号，如 S01.OP1 */
  id: string;
  /** 步骤内排序序，与列表「排序编号」末段一致 */
  order: number;
  doneLabel: string;
  kind: string;
  /** 与实体 JSON questionType 对齐（choice/judge/scene_select） */
  questionType?: string;
  /** 与实体 JSON actionType 对齐 */
  actionType?: string;
  how: string;
  /** 演示模式三维左下角文案 */
  guide: string;
  /** UE 操作动画资源名，对应实体 clipId */
  clipId?: string;
  clipNote: string;
  /** 管理端操作表「要点」；学员端不使用 */
  brief?: string;
  /** 本操作进行时机位（课包 cameras[].cameraId） */
  cameraId?: string;
  stem?: string;
  options?: string[];
  answer?: number;
  explain?: string;
  /** 浮层选择题对应浮层单选题 Q 编号 */
  quizId?: string;
  /** 正选对象；场景多选乱序点齐时同时作为右栏「逐项名称」清单来源 */
  targets?: CourseSimTarget[];
  /** 场景点选题干扰项；点中闪红、不计入完成、可扣分 */
  distractors?: CourseSimTarget[];
  /** 须先答对的浮层单选题（通常为上一条浮层题），通过后才显示/可点 targets */
  unlockQuizId?: string;
  /** 演示/练习/考核右栏「操作提示」（对应实体 prompt） */
  prompt?: string;
  /** 解锁后触发的三维层：toolsPallet | stopConfirm（与 CrusherCanvas 一致） */
  sceneReveal?: "toolsPallet" | "stopConfirm";
  /** 点一次场景点选后写入的运行时 flag（与 SINGLE_OP_FLAG 一致，可配置） */
  bindFlag?: string;
  /** 持工具点选须先持有的工具 modelId（如 TG002 验电笔） */
  requireToolId?: string;
  /** 只读诊断清单条目（生成清单等操作触发后浮层展示） */
  diagnosisList?: { id: string; label: string }[];
  /** 诊断浮层自动关闭秒数；默认 5 */
  diagnosisDwellSec?: number;
  /** 诊断只读浮层主按钮文案（场景点选 listGen） */
  confirmLabel?: string;
  /** 浮层题答对后三维反馈（如警示牌悬空） */
  onPass?: {
    cameraId?: string;
    revealModelIds?: string[];
    revealState?: string;
  };
  /** 点选清单：仅「场景多选」；条目取自本操作 targets。省略则演示逐项名称、练习/考核点选后逐项出现 */
  checkList?: CourseCheckList;
  /** 浮层单选：是否否决题（考核答错立即交卷） */
  examVeto?: boolean;
}

export interface CourseLessonSceneProps {
  showToolsPallet?: boolean;
  showStopConfirm?: boolean;
  showIsoTools?: boolean;
  showPermit?: boolean;
  showHopperClear?: boolean;
  showDischarge?: boolean;
  showDiagnose?: boolean;
}

export interface CourseLesson {
  /** 列表排序（阶段.步骤，如 1.1） */
  no: string;
  title: string;
  href: string;
  /** 步骤实体编号，如 S01 */
  stepId?: string;
  /** 手册章节溯源 */
  manualRef?: string;
  risk?: string;
  /** 步骤级场景布置（如工装区托盘常显） */
  sceneProps?: CourseLessonSceneProps;
  /** 步骤默认机位（课包 cameras[].cameraId） */
  cameraId?: string;
  /** 机位中文名（与 cameraId 对应，编辑器用） */
  camera?: string;
  operations?: CourseSimOp[];
}

/** 课程三维模型 / 工具编号登记（仅管理端课包维护，学员端不展示） */
export interface CourseModelEntry {
  modelId: string;
  label: string;
  note?: string;
}

/** 机位编号登记；viewKey 为原型 CrusherCanvas 视角（可选） */
export interface CourseCameraEntry {
  cameraId: string;
  label: string;
  note?: string;
  viewKey?: string;
}

export interface CoursePack {
  code: string;
  /** 如 demoThroughStep：演示可推进到的最后一步 */
  meta?: { demoThroughStep?: string; practiceThroughStep?: string; examThroughStep?: string };
  sections: { title: string; lessons: CourseLesson[]; phaseId?: string; quizId?: string }[];
  files: { name: string; size: string; by: string; date: string; kind: string; url?: string }[];
  /** 本课用到的场景 Actor、工具等待绑定编号 */
  models?: CourseModelEntry[];
  /** 本课机位编号与名称 */
  cameras?: CourseCameraEntry[];
  /** 练习/考核过程扣分默认；操作可局部覆盖 */
  scoring?: CourseScoring;
}

export interface TeachQuizQuestion {
  id?: string;
  q: string;
  type: string;
  options?: string[];
  a?: number | number[];
  bankQid?: string;
  /** 题目分值（与试卷题目 score 一致；卷面合计用于折百分） */
  score?: number;
  /** 作答后展示的解析 */
  explain?: string;
}

/** 阶段小结卷：练习阶段末过关解锁；考核不出卷。phaseId 如 P01。 */
export type TeachQuizLive = Pick<TeachQuiz, "title" | "pass" | "minutes" | "questions">;

export interface TeachQuiz {
  id: string;
  title: string;
  status: string;
  pass: number;
  minutes: number;
  kind: string;
  /** 挂到课程阶段（与 CoursePack.sections[].phaseId 对齐） */
  phaseId?: string;
  questions: TeachQuizQuestion[];
  /** 已发布卷点「编辑」后：草稿改题，学员仍看 publishedLive */
  revising?: boolean;
  publishedLive?: TeachQuizLive;
}

export interface Question {
  id: string;
  /** 来源题库题目 id，组卷插入后用于从题库列表中隐藏 */
  bankQid?: string;
  q: string;
  type: string;
  /** 实训评分题：关联步骤名（非理论「知识点」） */
  point?: string;
  courseId?: string;
  course?: string;
  options?: string[];
  a?: number | number[] | string;
  score?: number;
  /** 客观题作答后向学员展示的解析 */
  explain?: string;
  refAnswer?: string;
  rubric?: string;
  allowAttach?: boolean;
  stemHtml?: string;
}

export interface QuestionBank {
  id: string;
  title: string;
  course: string;
  courseId: string;
  posts: string;
  kind: string;
  questions: Question[];
}

export interface PaperSection {
  id: string;
  title: string;
  qids: string[];
}

export interface Paper {
  id: string;
  title: string;
  kind: string;
  course: string;
  courseId: string;
  theoryCourseId?: string;
  theoryCourse?: string;
  simCourseId?: string;
  simCourse?: string;
  bankId: string;
  pickBankId?: string;
  posts: string;
  status: string;
  pass: number;
  minutes: number;
  attempts: number;
  shuffleQ: boolean;
  shuffleOpt: boolean;
  halfOnMiss: boolean;
  switchLimit: number;
  publishStart: string;
  publishEnd: string;
  qids: string[];
  questions: Question[] | null;
  sections?: PaperSection[];
  audiencePosts?: string[];
}

export interface ExamRow {
  name: string;
  post: string;
  className?: string;
  score: number | null;
  /** 实训未完成交卷时为 false，不以过程分判定合格 */
  passed?: boolean;
  status: string;
  inProgress?: boolean;
  online?: boolean;
  cheatSwitch?: number;
  durationMin?: number;
  submittedAt?: string;
  reviewed?: boolean;
  overtime?: boolean;
  attemptsUsed?: number;
  retrainStatus?: string;
  retrainRound?: number;
  theoryScore?: number;
  ueScore?: number;
  deduct?: string[];
  log?: string[];
  errorLog?: SimOpErrorRecord[];
  ans?: Record<string, unknown>;
  /** 简答人工给分（题 id → 得分） */
  subjGrades?: Record<string, number>;
}

export interface ExamSession {
  id: string;
  title: string;
  kind: string;
  course: string;
  courseId: string;
  paperId: string;
  paperTitle: string;
  assemble: string;
  start: string;
  end: string;
  when: string;
  posts: string;
  tplId: string;
  n: number;
  attempts: number;
  windowMode: string;
  makeup: boolean;
  makeupN: number;
  retrain: boolean;
  ue: boolean;
  ueCourseId?: string;
  ueCourse?: string;
  theoryWeight?: number;
  ueWeight?: number;
  passMode?: string;
  theoryPass?: number;
  uePass?: number;
  switchLimit?: number;
  shuffleQ?: boolean;
  allowEarly?: boolean;
  period?: number;
  cancelled?: boolean;
  status: string;
  pass: number;
  minutes: number;
  snapshot: { paperId: string; pass: number; minutes: number; questions: Question[] } | null;
  rows: ExamRow[];
}

export interface CompLink {
  type: string;
  id: string;
}

export interface CompItem {
  id: string;
  modelId: string;
  kind: string;
  objectId: string;
  name: string;
  weight: number;
  judge: string;
  threshold: number;
  validMonths: number;
  links: CompLink[];
}

export interface CompModel {
  id: string;
  post: string;
  ver: string;
  status: string;
  validMonths: number;
  updatedAt: string;
}

export interface PlanTpl {
  id: string;
  title: string;
  /** 展示用：多岗位以「、」连接 */
  post: string;
  /** 适用岗位（多选） */
  posts?: string[];
  kind: string;
  status: string;
  desc: string;
  dueMode: string;
  dueDays: number;
  remindDays: number[];
  overdueRemind: boolean;
  updatedAt: string;
}

export interface TplTask {
  id: string;
  tplId: string;
  type: string;
  objectId: string;
  itemId: string;
  countEval: boolean;
  order: number;
  preId: string;
  makeup?: boolean;
  makeupN?: number;
  /** 试卷任务：未及格是否须完成前置课程链补学后再补考 */
  retrainOnFail?: boolean;
}

export interface PlanExamRule {
  paperId: string;
  windowMode: "open" | "window";
  start: string;
  end: string;
  pass: number;
  minutes: number;
  attempts: number;
  makeup: boolean;
  makeupN: number;
  retrain: boolean;
  shuffleQ: boolean;
  switchLimit: number;
  allowEarly?: boolean;
}

export type EvidenceMode = "inherit" | "gaps";

export interface PlanInstance {
  id: string;
  title: string;
  tplId: string;
  batch: string;
  post: string;
  /** 本班适用岗位（来自方案，用于发布范围） */
  posts?: string[];
  peopleNames: string[];
  groups: string[];
  start: string;
  end: string;
  owner: string;
  status: string;
  evidenceMode?: EvidenceMode;
  /** 本班次是否按复训办 */
  retrain?: boolean;
  /** 本班临期提醒提前天数；未设则沿用关联方案 */
  remindDays?: number[];
  /** 截止后是否继续逾期提醒；未设则沿用关联方案 */
  overdueRemind?: boolean;
  allowWaive?: boolean;
  examRules?: PlanExamRule[];
  snapshot?: { modelId: string; modelVer: string; courseVers?: Record<string, string> };
  closedReason?: string;
  kind?: string;
  cycle?: string;
  inheritCourses?: boolean;
}

export interface PlanTask {
  id: string;
  tplId: string;
  name: string;
  post: string;
  dept: string;
  due: string;
  status: string;
  period: number;
  doneIds: string[];
  completedAt?: string;
  startedAt?: string;
  closedReason?: string;
}

/** 一期任务派发（不依赖培训计划/方案） */
export interface DispatchJob {
  id: string;
  title: string;
  kind: "课程" | "考试";
  objectId: string;
  peopleNames: string[];
  post: string;
  start: string;
  end: string;
  owner: string;
  status: "未开始" | "进行中" | "已结束";
  createdAt: string;
  publishedAt?: string;
  sessionId?: string;
  examRule?: PlanExamRule;
}

export type LearnCompleteState = "未完成" | "已完成";

export interface PersonTask {
  id: string;
  person: string;
  /** 用户ID（原型多为 people.account）；与 PRD 外键对齐 */
  userId?: string;
  planId: string;
  tplTaskId: string;
  type: string;
  objectId: string;
  itemId: string;
  countEval: boolean;
  status: string;
  progress: number;
  due: string;
  doneAt: string;
  /** 课程最近一次学习/续学时间点（原型 seed；未学为空） */
  lastLearnAt?: string;
  /** 累计学习时长（分钟） */
  totalLearnMinutes?: number;
  /** 演示路径学习完成（与练习达标分列） */
  learnComplete?: LearnCompleteState;
  /** 练习是否达标 */
  practiceMet?: boolean;
  scoreRef: string;
  waiveReason: string;
}

export interface Retrain {
  id: string;
  name: string;
  courseId: string;
  itemId: string;
  examId: string;
  tplId: string;
  kind: string;
  round: number;
  reasons: string[];
  status: string;
  due: string;
  result: string;
  history: { round: number; reason: string; at: string }[];
}

export interface EvalResult {
  person: string;
  post: string;
  modelId: string;
  postStatus: string;
  okN: number;
  allN: number;
  gaps: string[];
  at: string;
  review: string;
  reviewer: string;
}

export interface EvalOverride {
  person: string;
  itemId: string;
  status: string;
  validUntil: string;
  note: string;
  by: string;
  at: string;
}

export interface SysRole {
  id: string;
  name: string;
  desc: string;
  portal: string;
  menus: string[];
  status: string;
}

export interface AuditRow {
  id: string;
  time: string;
  user: string;
  role: string;
  module: string;
  action: string;
  target: string;
  ip: string;
}

export interface SysDict {
  id: string;
  name: string;
  items: string[];
}

export interface SysParam {
  id: string;
  name: string;
  value: string;
  unit: string;
}

export interface SopStep {
  id: number;
  title: string;
  pick: string;
  tool: string | null;
  hint: string;
  checks: string[];
  risk: string;
  highlight: string;
}

export interface TrainingData {
  people: Person[];
  depts: OrgDept[];
  posts: OrgPost[];
  groups: OrgGroup[];
  teachCourses: TeachCourse[];
  banks: QuestionBank[];
  papers: Paper[];
  sessions: ExamSession[];
  models: CompModel[];
  items: CompItem[];
  planTpls: PlanTpl[];
  tplTasks: TplTask[];
  planInstances: PlanInstance[];
  planTasks: PlanTask[];
  personTasks: PersonTask[];
  dispatchJobs?: DispatchJob[];
  retrains: Retrain[];
  evals: EvalResult[];
  evalOverrides: EvalOverride[];
  roles: SysRole[];
  audits: AuditRow[];
  dicts: SysDict[];
  params: SysParam[];
  session: SessionState;
}
