import { optionLetter } from "@/lib/paper-editor";
import type { Paper, Question, QuestionBank, TeachCourse, TrainingData } from "@/types/training";

export const THEORY_QUESTION_TYPES = ["单选", "多选", "判断", "简答"] as const;
export const QUESTION_DIFFICULTIES = ["易", "中", "难"] as const;

export type QuestionDraft = {
  q: string;
  type: string;
  point: string;
  difficulty: string;
  options: string[];
  a: number | number[];
  refAnswer: string;
  rubric: string;
};

export function defaultOptionsForType(type: string) {
  if (type === "判断") return ["是", "否"];
  if (type === "简答") return [];
  return ["", "", "", ""];
}

export function emptyQuestionDraft(): QuestionDraft {
  return {
    q: "",
    type: "单选",
    point: "",
    difficulty: "中",
    options: defaultOptionsForType("单选"),
    a: 0,
    refAnswer: "",
    rubric: "",
  };
}

export function draftFromQuestion(q: Question): QuestionDraft {
  const type = q.type || "单选";
  let options = (q.options || []).slice();
  if (type === "判断") {
    while (options.length < 2) options.push(options.length === 0 ? "是" : "否");
    options = options.slice(0, 2);
  } else if (type !== "简答") {
    while (options.length < 4) options.push("");
  } else {
    options = [];
  }
  let a: number | number[] = 0;
  if (type === "多选") a = Array.isArray(q.a) ? q.a.slice() : [];
  else if (typeof q.a === "number") a = q.a;
  else a = 0;
  return {
    q: q.q || "",
    type,
    point: q.point || "",
    difficulty: q.difficulty || "中",
    options,
    a,
    refAnswer: q.refAnswer || "",
    rubric: q.rubric || "",
  };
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
  const point = draft.point.trim() || "未分类";
  const difficulty = draft.difficulty || "中";
  if (type === "简答") {
    return {
      ok: true,
      item: {
        q,
        type,
        point,
        difficulty,
        options: [],
        a: "",
        refAnswer: draft.refAnswer.trim(),
        rubric: draft.rubric.trim(),
      },
    };
  }
  const filled: { text: string; from: number }[] = [];
  draft.options.forEach((text, i) => {
    const v = text.trim();
    if (v) filled.push({ text: v, from: i });
  });
  if (type === "判断" && filled.length < 2) return { ok: false, error: "判断题需要两个选项" };
  if (filled.length < 2) return { ok: false, error: "至少填写两个选项" };
  const options = filled.map((x) => x.text);
  if (type === "多选") {
    const picked = new Set(Array.isArray(draft.a) ? draft.a : []);
    const a = filled.map((x, i) => (picked.has(x.from) ? i : -1)).filter((i) => i >= 0);
    if (!a.length) return { ok: false, error: "请勾选正确答案" };
    return { ok: true, item: { q, type, point, difficulty, options, a } };
  }
  const raw = typeof draft.a === "number" ? draft.a : 0;
  const mapped = filled.findIndex((x) => x.from === raw);
  return { ok: true, item: { q, type, point, difficulty, options, a: mapped < 0 ? 0 : mapped } };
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
      point: "隔离",
      difficulty: "中",
      options: ["试运转", "停电挂牌", "加润滑油"],
      a: 1,
      courseId: bank.courseId,
      course: bank.course,
    },
    {
      id: `${bank.id}-imp${stamp}2`,
      q: "检修通道必须保持畅通？",
      type: "判断",
      point: "现场管理",
      difficulty: "易",
      options: ["是", "否"],
      a: 0,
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
