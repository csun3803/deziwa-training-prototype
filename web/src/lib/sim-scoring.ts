import { HOW_SCENE_MULTI, normalizePackHow } from "@/lib/sim-pack-how";
import type { CoursePack, CourseScoring, CourseScoringEntry } from "@/types/training";

/** 操作顺序类扣分：与具体 how 无关，全课一条 */
export const SEQUENCE_SCORING_OP_KIND = "全课";

/** 与操作链编辑器一致的操作类型 + 全课（仅顺序拦截） */
export const SCORING_OP_KINDS = [
  SEQUENCE_SCORING_OP_KIND,
  "场景点选",
  "拿起工具",
  "持工具点选",
  HOW_SCENE_MULTI,
  "浮层单选",
] as const;

export type ScoringOpKind = (typeof SCORING_OP_KINDS)[number];

/** 配置表展示的扣分类型（干扰项在运行时并入对象错误 / 工具错误） */
export const SCORING_FAULT_KINDS = ["工具错误", "对象错误", "顺序拦截", "答错"] as const;

export const DEFAULT_SCORING_RULES: CourseScoringEntry[] = [
  { opKind: SEQUENCE_SCORING_OP_KIND, faultKind: "顺序拦截", points: 4 },
  { opKind: "场景点选", faultKind: "对象错误", points: 6 },
  { opKind: HOW_SCENE_MULTI, faultKind: "对象错误", points: 6 },
  { opKind: "拿起工具", faultKind: "工具错误", points: 8 },
  { opKind: "持工具点选", faultKind: "对象错误", points: 6 },
  { opKind: "浮层单选", faultKind: "答错", points: 5 },
];

export const DEFAULT_COURSE_SCORING: CourseScoring = {
  initialScore: 100,
  rules: DEFAULT_SCORING_RULES.map((r) => ({ ...r })),
  practicePassLine: 0,
};

/** 启用中的练习及格线；null 表示不校验 */
export function effectivePracticePassLine(scoring: CourseScoring): number | null {
  const n = scoring.practicePassLine;
  if (n == null || n <= 0) return null;
  return Math.min(scoring.initialScore || 100, Math.max(1, Math.round(n)));
}

/** 运行时误操作种类 */
export type PickScoringKind = "toolWrong" | "objectWrong" | "sequenceBlock" | "distractor" | "quizWrong";

const FAULT_BY_KIND: Record<Exclude<PickScoringKind, "distractor" | "sequenceBlock">, string> = {
  toolWrong: "工具错误",
  objectWrong: "对象错误",
  quizWrong: "答错",
};

/** 解析本次扣分应对应的配置行（操作类型 + 扣分类型） */
export function resolvePickFault(kind: PickScoringKind, opHow: string): { opKind: string; faultKind: string } {
  if (kind === "sequenceBlock") {
    return { opKind: SEQUENCE_SCORING_OP_KIND, faultKind: "顺序拦截" };
  }
  const how = normalizePackHow(opHow);
  if (kind === "distractor") {
    if (how === "拿起工具") return { opKind: "拿起工具", faultKind: "工具错误" };
    return { opKind: how, faultKind: "对象错误" };
  }
  const faultKind = FAULT_BY_KIND[kind];
  return { opKind: how, faultKind };
}

/** 某 how 在规则里允许配置的扣分类型 */
export function faultKindsForOpKind(opKind: string): string[] {
  const k = opKind.trim();
  if (k === SEQUENCE_SCORING_OP_KIND) return ["顺序拦截"];
  const how = normalizePackHow(k);
  switch (how) {
    case "浮层单选":
      return ["答错"];
    case "拿起工具":
      return ["工具错误"];
    case "持工具点选":
      return ["对象错误"];
    case HOW_SCENE_MULTI:
    case "场景点选":
      return ["对象错误"];
    default:
      return [...SCORING_FAULT_KINDS];
  }
}

function cloneRules(rules: CourseScoringEntry[]) {
  return rules.map((r) => ({ ...r }));
}

function isLegacyScoring(raw: unknown): raw is { toolWrong?: { deduct: number } } {
  if (!raw || typeof raw !== "object") return false;
  const r = raw as CourseScoring & { toolWrong?: unknown };
  if (Array.isArray(r.rules) && r.rules.length > 0) return false;
  return "toolWrong" in r;
}

function coercePracticePassLine(v: unknown): number {
  if (typeof v === "number" && !Number.isNaN(v)) return Math.max(0, Math.round(v));
  if (typeof v === "string" && v.trim()) {
    const n = Number(v);
    if (!Number.isNaN(n)) return Math.max(0, Math.round(n));
  }
  return 0;
}

/** 管理端保存课包评分（去掉旧扁平字段，保证练习及格线写入） */
export function commitCourseScoring(input: CourseScoring): CourseScoring {
  const rules = sanitizeCourseScoringRules(input.rules || []);
  const initialScore = typeof input.initialScore === "number" && input.initialScore > 0 ? input.initialScore : 100;
  const practicePassLine = coercePracticePassLine(input.practicePassLine);
  const initialScoreArchive = input.initialScoreArchive?.trim();
  const practicePassArchive = input.practicePassArchive?.trim();
  return {
    initialScore,
    practicePassLine,
    rules: rules.length ? rules : cloneRules(DEFAULT_SCORING_RULES),
    ...(initialScoreArchive ? { initialScoreArchive } : {}),
    ...(practicePassArchive ? { practicePassArchive } : {}),
  };
}

function legacyFlatToRules(raw: {
  toolWrong?: { deduct: number };
  objectWrong?: { deduct: number };
  sequenceBlock?: { deduct: number };
  distractor?: { deduct: number };
  quizWrong?: { deduct: number };
}): CourseScoringEntry[] {
  const dist = raw.distractor?.deduct ?? raw.objectWrong?.deduct;
  return cloneRules(DEFAULT_SCORING_RULES).map((row) => {
    if (row.faultKind === "顺序拦截") {
      return { ...row, points: raw.sequenceBlock?.deduct ?? row.points };
    }
    if (row.faultKind === "工具错误" && row.opKind === "拿起工具") {
      return { ...row, points: raw.toolWrong?.deduct ?? row.points };
    }
    if (row.faultKind === "对象错误") {
      const pts = raw.objectWrong?.deduct ?? dist ?? row.points;
      return { ...row, points: pts };
    }
    if (row.faultKind === "答错") {
      return { ...row, points: raw.quizWrong?.deduct ?? row.points };
    }
    return row;
  });
}

const LEGACY_OP_KIND: Record<string, string> = {
  点选: "场景点选",
  持工具: "拿起工具",
  浮层题: "浮层单选",
};

/** 干扰项、各 how 上的顺序拦截 → 现行口径 */
function coalesceFaultRow(row: CourseScoringEntry): CourseScoringEntry {
  let { opKind, faultKind, points } = row;
  faultKind = faultKind.trim();
  opKind = opKind.trim();
  if (faultKind === "干扰项") {
    const how = normalizePackHow(opKind);
    faultKind = how === "拿起工具" ? "工具错误" : "对象错误";
    if (how !== "拿起工具" && how !== "场景点选" && how !== HOW_SCENE_MULTI) {
      opKind = how || "场景点选";
    }
  }
  if (faultKind === "顺序拦截") {
    opKind = SEQUENCE_SCORING_OP_KIND;
  }
  const how = normalizePackHow(opKind);
  if (faultKind === "工具错误" && how === "持工具点选") {
    return { opKind: SEQUENCE_SCORING_OP_KIND, faultKind: "顺序拦截", points };
  }
  return { opKind: opKind === SEQUENCE_SCORING_OP_KIND ? SEQUENCE_SCORING_OP_KIND : how, faultKind, points };
}

/** 旧规则表别名 → 展开为具体行 */
function expandLegacyRuleRow(row: CourseScoringEntry): CourseScoringEntry[] {
  const pts = Math.max(0, row.points);
  let fault = row.faultKind.trim();
  const op = row.opKind.trim();
  if (fault === "干扰项") {
    return [coalesceFaultRow({ ...row, points: pts })];
  }
  if (fault === "顺序拦截") {
    return [{ opKind: SEQUENCE_SCORING_OP_KIND, faultKind: "顺序拦截", points: pts }];
  }
  if (op === "通用") {
    if (fault === "顺序拦截") {
      return [{ opKind: SEQUENCE_SCORING_OP_KIND, faultKind: "顺序拦截", points: pts }];
    }
    const targets =
      fault === "工具错误"
        ? (["拿起工具"] as const)
        : fault === "答错"
          ? (["浮层单选"] as const)
          : fault === "对象错误"
            ? (["场景点选", HOW_SCENE_MULTI] as const)
            : SCORING_OP_KINDS.filter((how) => how !== SEQUENCE_SCORING_OP_KIND && faultKindsForOpKind(how).includes(fault));
    return targets.map((opKind) => ({ opKind, faultKind: fault, points: pts }));
  }
  const mapped = LEGACY_OP_KIND[op] || normalizePackHow(op);
  if (mapped === "场景点选" && op === "点选" && fault !== "答错") {
    return [
      { opKind: "场景点选", faultKind: fault, points: pts },
      { opKind: HOW_SCENE_MULTI, faultKind: fault, points: pts },
    ];
  }
  if (mapped === "拿起工具" && op === "持工具" && fault === "工具错误") {
    return [{ opKind: "拿起工具", faultKind: fault, points: pts }];
  }
  return [coalesceFaultRow({ opKind: mapped, faultKind: fault, points: pts })];
}

function mergeRules(rows: CourseScoringEntry[]): CourseScoringEntry[] {
  const map = new Map<string, CourseScoringEntry>();
  for (const r of rows) {
    const coalesced = coalesceFaultRow(r);
    const opKind = coalesced.opKind === SEQUENCE_SCORING_OP_KIND ? SEQUENCE_SCORING_OP_KIND : normalizePackHow(coalesced.opKind);
    const faultKind = coalesced.faultKind.trim();
    if (!opKind || !faultKind) continue;
    const key = `${opKind}\0${faultKind}`;
    const prev = map.get(key);
    const archiveLabel = coalesced.archiveLabel?.trim() || prev?.archiveLabel?.trim();
    map.set(key, {
      opKind,
      faultKind,
      points: Math.max(0, coalesced.points),
      ...(archiveLabel ? { archiveLabel } : {}),
    });
  }
  return [...map.values()];
}

export function sanitizeCourseScoringRules(rows: CourseScoringEntry[]): CourseScoringEntry[] {
  const expanded = rows.flatMap((r) => {
    const op = r.opKind?.trim() || "";
    const fault = r.faultKind?.trim() || "";
    if (fault === "干扰项" || fault === "顺序拦截") {
      return expandLegacyRuleRow(r);
    }
    if (op === "通用" || LEGACY_OP_KIND[op] || op === "点选" || op === "持工具" || op === "浮层题") {
      return expandLegacyRuleRow(r);
    }
    const opKind = op === SEQUENCE_SCORING_OP_KIND ? SEQUENCE_SCORING_OP_KIND : normalizePackHow(op);
    if (!opKind || !fault) return [];
    return [coalesceFaultRow({ opKind, faultKind: fault, points: Math.max(0, r.points) })];
  });
  return mergeRules(expanded);
}

export function normalizeCourseScoring(pack?: CoursePack | null): CourseScoring {
  const raw = pack?.scoring;
  if (!raw) {
    return {
      initialScore: DEFAULT_COURSE_SCORING.initialScore,
      rules: cloneRules(DEFAULT_SCORING_RULES),
      practicePassLine: DEFAULT_COURSE_SCORING.practicePassLine,
    };
  }
  if (isLegacyScoring(raw)) {
    return {
      initialScore:
        typeof (raw as { initialScore?: number }).initialScore === "number" && (raw as { initialScore?: number }).initialScore! > 0
          ? (raw as { initialScore?: number }).initialScore!
          : 100,
      rules: legacyFlatToRules(raw),
      practicePassLine: coercePracticePassLine((raw as CourseScoring).practicePassLine),
    };
  }
  const rules = sanitizeCourseScoringRules(raw.rules || []);
  const practicePassLine = coercePracticePassLine(raw.practicePassLine);
  const initialScoreArchive = raw.initialScoreArchive?.trim();
  const practicePassArchive = raw.practicePassArchive?.trim();
  return {
    initialScore: typeof raw.initialScore === "number" && raw.initialScore > 0 ? raw.initialScore : 100,
    rules: rules.length ? rules : cloneRules(DEFAULT_SCORING_RULES),
    practicePassLine,
    ...(initialScoreArchive ? { initialScoreArchive } : {}),
    ...(practicePassArchive ? { practicePassArchive } : {}),
  };
}

export function resolveScoringPoints(scoring: CourseScoring, opKind: string, faultKind: string): number {
  const how = opKind === SEQUENCE_SCORING_OP_KIND ? SEQUENCE_SCORING_OP_KIND : normalizePackHow(opKind);
  const fault = faultKind.trim();
  const hit = scoring.rules.find(
    (r) => (r.opKind === SEQUENCE_SCORING_OP_KIND ? SEQUENCE_SCORING_OP_KIND : normalizePackHow(r.opKind)) === how && r.faultKind === fault,
  );
  if (hit) return hit.points;
  const def = DEFAULT_SCORING_RULES.find((r) => r.opKind === how && r.faultKind === fault);
  return def?.points ?? 0;
}

/** 档案 / 顶栏 deduct 列表 */
export function scoringArchiveLabel(faultKind: string, points: number): string {
  return `${faultKind} −${points}`;
}

export function ruleArchiveLabel(row: CourseScoringEntry): string {
  const custom = row.archiveLabel?.trim();
  if (custom) return custom;
  return scoringArchiveLabel(row.faultKind, Math.max(0, row.points));
}

export function defaultInitialScoreArchive(): string {
  return "练习 / 考核开局";
}

export function defaultPracticePassArchive(scoring: CourseScoring): string {
  const configuredPass = scoring.practicePassLine ?? 0;
  const practiceLine = effectivePracticePassLine(scoring);
  if (configuredPass > 0 && practiceLine) return "练完且过程分达标方记课程完成";
  return "未启用（0）";
}

export type ScoringHit = {
  deduct: number;
  label: string;
  scoringOpKind: string;
  faultKind: string;
};

export function pickScoring(scoring: CourseScoring, kind: PickScoringKind, opHow: string): ScoringHit {
  const { opKind, faultKind } = resolvePickFault(kind, opHow);
  const how = opKind === SEQUENCE_SCORING_OP_KIND ? SEQUENCE_SCORING_OP_KIND : normalizePackHow(opKind);
  const fault = faultKind.trim();
  const hit = scoring.rules.find(
    (r) => (r.opKind === SEQUENCE_SCORING_OP_KIND ? SEQUENCE_SCORING_OP_KIND : normalizePackHow(r.opKind)) === how && r.faultKind === fault,
  );
  const deduct = hit ? hit.points : resolveScoringPoints(scoring, opKind, faultKind);
  const label = hit ? ruleArchiveLabel(hit) : scoringArchiveLabel(faultKind, deduct);
  return { deduct, label, scoringOpKind: opKind, faultKind };
}

export function quizWrongScoring(scoring: CourseScoring, quizId: string): ScoringHit {
  const hit = scoring.rules.find((r) => normalizePackHow(r.opKind) === "浮层单选" && r.faultKind === "答错");
  const deduct = hit ? hit.points : resolveScoringPoints(scoring, "浮层单选", "答错");
  const base = hit ? ruleArchiveLabel(hit) : scoringArchiveLabel("答错", deduct);
  return { deduct, label: `${quizId} ${base}`, scoringOpKind: "浮层单选", faultKind: "答错" };
}