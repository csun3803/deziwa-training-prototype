import { quizAnswerMatch } from "@/lib/course-editor";
import {
  cnSect,
  isSubjectiveQ,
  sectionTitleForType,
  THEORY_SECTION_TITLES,
} from "@/lib/paper-editor";
import type { PaperSection, Question } from "@/types/training";

export type TheoryExamSlot = { q: Question; globalIndex: number };

export type TheoryExamSection = { id: string; title: string; items: TheoryExamSlot[] };

const SECTION_ID: Record<string, string> = {
  单选题: "sec-single",
  多选题: "sec-multi",
  判断题: "sec-judge",
  简答题: "sec-short",
};

function flatSectionsFromQuestions(questions: Question[], startIndex = 0): TheoryExamSection[] {
  const buckets = new Map<string, Question[]>();
  THEORY_SECTION_TITLES.forEach((t) => buckets.set(t, []));
  questions.forEach((q) => {
    const title = sectionTitleForType(q.type);
    if (!buckets.has(title)) buckets.set(title, []);
    buckets.get(title)!.push(q);
  });
  let global = startIndex;
  return THEORY_SECTION_TITLES.map((title) => {
    const items = (buckets.get(title) || []).map((q) => ({ q, globalIndex: global++ }));
    return { id: SECTION_ID[title] || `sec-${title}`, title, items };
  }).filter((s) => s.items.length > 0);
}

/** 按试卷章节或题型分组；`keepEmptySections` 用于管理端预览固定四章 */
export function theoryExamSections(
  questions: Question[],
  sections?: PaperSection[] | null,
  keepEmptySections = false,
): TheoryExamSection[] {
  const byId = new Map(questions.map((q) => [q.id, q]));
  if (!sections?.length) return flatSectionsFromQuestions(questions);

  let global = 0;
  const out: TheoryExamSection[] = sections.map((sec) => ({
    id: sec.id,
    title: sec.title,
    items: (sec.qids || [])
      .map((id) => {
        const q = byId.get(id);
        if (!q) return null;
        return { q, globalIndex: global++ };
      })
      .filter((x): x is TheoryExamSlot => x != null),
  }));

  const placed = new Set(out.flatMap((s) => s.items.map((i) => i.q.id)));
  const orphans = questions.filter((q) => !placed.has(q.id));
  if (orphans.length) {
    flatSectionsFromQuestions(orphans, global).forEach((extra) => {
      const hit = out.find((s) => s.title === extra.title);
      if (hit) hit.items.push(...extra.items);
      else out.push(extra);
    });
  }

  if (keepEmptySections) return out;
  return out.filter((s) => s.items.length > 0);
}

export function theorySectionHeading(sec: TheoryExamSection, sectionIndex: number) {
  return `${cnSect(sectionIndex)}、${sec.title}（共 ${sec.items.length} 题）`;
}

export function theoryAnswerValue(q: Question, raw: unknown): number | number[] | string | undefined {
  if (isSubjectiveQ(q)) return typeof raw === "string" ? raw : raw != null ? String(raw) : "";
  if (q.type === "多选") {
    const arr = Array.isArray(raw) ? (raw as number[]).slice() : [];
    arr.sort((a, b) => a - b);
    return arr;
  }
  if (raw == null || raw === "") return undefined;
  return Number(raw);
}

export function theoryQuestionCorrect(q: Question, ans: Record<string, unknown>): boolean | null {
  if (isSubjectiveQ(q)) return null;
  const expected = q.a as number | number[] | undefined;
  const actual = theoryAnswerValue(q, ans[q.id]);
  if (q.type === "多选") return quizAnswerMatch(expected, actual as number[] | undefined);
  return quizAnswerMatch(expected, actual as number | undefined);
}

/** 客观分 + 简答人工给分 → 百分制总成绩 */
export function gradeTheoryRowScore(
  questions: Question[],
  ans: Record<string, unknown>,
  subjGrades: Record<string, number> = {},
) {
  let earned = 0;
  let total = 0;
  questions.forEach((q) => {
    const pts = Number(q.score) || 0;
    if (!pts) return;
    total += pts;
    if (isSubjectiveQ(q)) {
      const g = subjGrades[q.id];
      if (g != null && Number.isFinite(g)) earned += Math.min(pts, Math.max(0, g));
      return;
    }
    if (theoryQuestionCorrect(q, ans) === true) earned += pts;
  });
  return total ? Math.round((earned / total) * 100) : 0;
}

export function gradeTheoryExamScore(questions: Question[], ans: Record<string, unknown>) {
  let earned = 0;
  let total = 0;
  questions.forEach((q) => {
    const pts = Number(q.score) || 0;
    if (!pts) return;
    total += pts;
    if (theoryQuestionCorrect(q, ans) === true) earned += pts;
  });
  return total ? Math.round((earned / total) * 100) : 0;
}

export function theoryQuestionAnswered(q: Question, ans: Record<string, unknown>) {
  if (isSubjectiveQ(q)) return Boolean(String(ans[q.id] ?? "").trim());
  if (q.type === "多选") return Array.isArray(ans[q.id]) && (ans[q.id] as number[]).length > 0;
  return ans[q.id] != null && ans[q.id] !== "";
}

export type TheoryNavMark = "answered" | "ok" | "wrong" | "pending";

export function theoryNavMark(q: Question, ans: Record<string, unknown>, submitted: boolean): TheoryNavMark | null {
  if (!submitted) return theoryQuestionAnswered(q, ans) ? "answered" : null;
  const ok = theoryQuestionCorrect(q, ans);
  if (ok === null) return "pending";
  return ok ? "ok" : "wrong";
}

export function theoryGradeBreakdown(questions: Question[], ans: Record<string, unknown>) {
  let objEarned = 0;
  let objTotal = 0;
  let subjN = 0;
  let subjPts = 0;
  let objRight = 0;
  let objWrong = 0;
  let unanswered = 0;
  questions.forEach((q) => {
    if (!theoryQuestionAnswered(q, ans)) unanswered += 1;
    const pts = Number(q.score) || 0;
    if (isSubjectiveQ(q)) {
      subjN += 1;
      subjPts += pts;
      return;
    }
    objTotal += pts;
    const ok = theoryQuestionCorrect(q, ans);
    if (ok === true) {
      objEarned += pts;
      objRight += 1;
    } else if (theoryQuestionAnswered(q, ans)) objWrong += 1;
  });
  const objectivePct = objTotal ? Math.round((objEarned / objTotal) * 100) : 0;
  const stored = gradeTheoryExamScore(questions, ans);
  return {
    objEarned,
    objTotal,
    objectivePct,
    subjN,
    subjPts,
    hasSubjective: subjN > 0,
    storedScore: stored,
    objRight,
    objWrong,
    unanswered,
  };
}

export function theoryUnansweredCount(questions: Question[], ans: Record<string, unknown>) {
  let n = 0;
  questions.forEach((q) => {
    if (isSubjectiveQ(q)) {
      if (!String(ans[q.id] ?? "").trim()) n += 1;
      return;
    }
    if (q.type === "多选") {
      if (!Array.isArray(ans[q.id]) || !(ans[q.id] as number[]).length) n += 1;
      return;
    }
    if (ans[q.id] == null || ans[q.id] === "") n += 1;
  });
  return n;
}

export function theoryReviewRows(questions: Question[], ans: Record<string, unknown>) {
  return questions.map((q, globalIndex) => ({
    q,
    globalIndex,
    ok: theoryQuestionCorrect(q, ans),
    ans: theoryAnswerValue(q, ans[q.id]),
  }));
}

export type TheoryGradeBreakdown = ReturnType<typeof theoryGradeBreakdown>;