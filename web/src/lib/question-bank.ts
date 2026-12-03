import { isSopScoreItem } from "@/lib/paper-kind";
import { optionLetter } from "@/lib/paper-editor";
import type { Paper, Question, QuestionBank, TeachCourse, TeachQuizQuestion, TrainingData } from "@/types/training";

export const THEORY_QUESTION_TYPES = ["单选", "多选", "判断", "简答"] as const;
export const JUDGE_OPTIONS = ["是", "否"] as const;

export function judgeOptionsCopy() {
  return [...JUDGE_OPTIONS];
}

export function normalizeJudgeAnswer(a: unknown): 0 | 1 {
  if (typeof a !== "number" || !Number.isFinite(a)) return 0;
  return a >= 1 ? 1 : 0;
}

export function normalizeJudgeQuestion(q: Question) {
  if (q.type !== "判断") return;
  q.options = judgeOptionsCopy();
  q.a = normalizeJudgeAnswer(q.a);
}

export type QuestionDraft = {
  q: string;
  type: string;
  options: string[];
  a: number | number[];
  explain: string;
  refAnswer: string;
  rubric: string;
};

export function defaultOptionsForType(type: string) {
  if (type === "判断") return judgeOptionsCopy();
  if (type === "简答") return [];
  return ["", "", "", ""];
}

export function emptyQuestionDraft(): QuestionDraft {
  return {
    q: "",
    type: "单选",
    options: defaultOptionsForType("单选"),
    a: 0,
    explain: "",
    refAnswer: "",
    rubric: "",
  };
}

export function draftFromQuestion(q: Question): QuestionDraft {
  const type = q.type || "单选";
  let options = (q.options || []).slice();
  if (type === "判断") {
    options = judgeOptionsCopy();
  } else if (type !== "简答") {
    while (options.length < 4) options.push("");
  } else {
    options = [];
  }
  let a: number | number[] = 0;
  if (type === "多选") a = Array.isArray(q.a) ? q.a.slice() : [];
  else if (typeof q.a === "number") a = q.a;
  else a = 0;
  if (type === "判断") a = normalizeJudgeAnswer(a);
  return {
    q: q.q || "",
    type,
    options,
    a,
    explain: objectiveExplainFromQuestion(q),
    refAnswer: q.refAnswer || "",
    rubric: q.rubric || "",
  };
}

function objectiveExplainFromQuestion(q: Question) {
  if (q.type === "简答") return "";
  const direct = q.explain?.trim() || "";
  if (direct) return direct;
  return q.refAnswer?.trim() || "";
}

export function applyQuestionType(draft: QuestionDraft, type: string): QuestionDraft {
  if (type === draft.type) return draft;
  if (type === "简答") {
    return { ...draft, type, options: [], a: 0 };
  }
  if (type === "判断") {
    return { ...draft, type, options: defaultOptionsForType("判断"), a: 0 };
  }
  const keep = draft.type !== "判断" && draft.type !== "简答" && draft.options.length ? draft.options.slice() : defaultOptionsForType(type);
  while (keep.length < 4) keep.push("");
  return { ...draft, type, options: keep, a: type === "多选" ? [] : 0 };
}

export function questionFromDraft(draft: QuestionDraft): { ok: true; item: Omit<Question, "id"> } | { ok: false; error: string } {
  const q = draft.q.trim();
  if (!q) return { ok: false, error: "请填写题干" };
  const type = draft.type;
  if (type === "简答") {
    return {
      ok: true,
      item: {
        q,
        type,
        options: [],
        a: "",
        refAnswer: draft.refAnswer.trim(),
        rubric: draft.rubric.trim(),
      },
    };
  }
  const explain = draft.explain.trim();
  if (type === "判断") {
    const a = normalizeJudgeAnswer(draft.a);
    return { ok: true, item: { q, type, options: judgeOptionsCopy(), a, explain: explain || undefined } };
  }
  const filled: { text: string; from: number }[] = [];
  draft.options.forEach((text, i) => {
    const v = text.trim();
    if (v) filled.push({ text: v, from: i });
  });
  if (filled.length < 2) return { ok: false, error: "至少填写两个选项" };
  const options = filled.map((x) => x.text);
  if (type === "多选") {
    const picked = new Set(Array.isArray(draft.a) ? draft.a : []);
    const a = filled.map((x, i) => (picked.has(x.from) ? i : -1)).filter((i) => i >= 0);
    if (!a.length) return { ok: false, error: "请勾选正确答案" };
    return { ok: true, item: { q, type, options, a, explain: explain || undefined } };
  }
  const raw = typeof draft.a === "number" ? draft.a : 0;
  const mapped = filled.findIndex((x) => x.from === raw);
  return { ok: true, item: { q, type, options, a: mapped < 0 ? 0 : mapped, explain: explain || undefined } };
}

export function applyCourseToBank(bank: QuestionBank, course?: TeachCourse | null) {
  bank.courseId = course?.id || "";
  bank.course = course?.title || "";
}

export function parsePostLabels(s: string) {
  return s
    .split(/[/、,，]+/)
    .map((x) => x.trim())
    .filter(Boolean);
}

export function joinPostLabels(names: string[]) {
  return names.join(" / ");
}

export function postPickFromLabel(s: string, options: string[]) {
  const picked = new Set(parsePostLabels(s));
  const out: Record<string, boolean> = {};
  options.forEach((name) => {
    out[name] = picked.has(name);
  });
  return out;
}

export function postLabelFromPick(pick: Record<string, boolean>) {
  return joinPostLabels(Object.keys(pick).filter((k) => pick[k]));
}

export function demoImportQuestions(bank: QuestionBank): Question[] {
  const stamp = Date.now();
  return [
    {
      id: `${bank.id}-imp${stamp}1`,
      q: "旋转部件检修前必须先执行哪一步？",
      type: "单选",
      options: ["试运转", "停电挂牌", "加润滑油"],
      a: 1,
      explain: "旋转部件检修前须先隔离并挂牌，严禁带压或带电检修。",
      courseId: bank.courseId,
      course: bank.course,
    },
    {
      id: `${bank.id}-imp${stamp}2`,
      q: "检修通道必须保持畅通？",
      type: "判断",
      options: ["是", "否"],
      a: 0,
      explain: "检修通道畅通是疏散与应急抢修的基本要求。",
      courseId: bank.courseId,
      course: bank.course,
    },
  ];
}

export function bankQuestionIds(bank: QuestionBank) {
  return new Set((bank.questions || []).map((q) => q.id));
}

function paperHasQuestion(p: Paper, qid: string) {
  if ((p.qids || []).includes(qid)) return true;
  if ((p.questions || []).some((q) => q.id === qid)) return true;
  return (p.sections || []).some((s) => (s.qids || []).includes(qid));
}

export function papersUsingBank(data: TrainingData, bank: QuestionBank) {
  const qids = bankQuestionIds(bank);
  return data.papers.filter((p) => {
    if (p.bankId === bank.id || p.pickBankId === bank.id) return true;
    return [...qids].some((id) => paperHasQuestion(p, id));
  });
}

export function papersUsingQuestion(data: TrainingData, qid: string) {
  return data.papers.filter((p) => paperHasQuestion(p, qid));
}

export function optionLabel(i: number, text: string) {
  const filled = text.trim();
  return filled ? `${optionLetter(i)}. ${filled}` : `${optionLetter(i)}`;
}

function stripTheoryQuestionFields(q: Question) {
  delete (q as Question & { difficulty?: string }).difficulty;
  if (!isSopScoreItem(q)) delete q.point;
}

function stripQuizQuestionFields(q: TeachQuizQuestion) {
  delete (q as TeachQuizQuestion & { point?: string }).point;
}

export function migrateJudgeQuestions(target: TrainingData) {
  const fix = (q: Question) => {
    normalizeJudgeQuestion(q);
    stripTheoryQuestionFields(q);
    if (q.type !== "简答" && !q.explain?.trim() && q.refAnswer?.trim()) {
      q.explain = q.refAnswer.trim();
    }
  };
  target.banks.forEach((bank) => bank.questions.forEach(fix));
  target.papers.forEach((p) => (p.questions || []).forEach(fix));
  target.sessions.forEach((ex) => ex.snapshot?.questions?.forEach(fix));
  target.teachCourses.forEach((c) => {
    (c.quizzes || []).forEach((quiz) => quiz.questions.forEach(stripQuizQuestionFields));
  });
}