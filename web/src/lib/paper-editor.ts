import { cloneQuestion, questionById, questionsForPaper } from "@/data/runtime";
import { uid } from "@/lib/clone";
import { theoryBanks } from "@/lib/domain";
import { paperRequiresSimCourse, paperSimCourseId } from "@/lib/paper-course";
import { isSopOnlyKind, isSopScoreItem, isTheoryPaperKind, normalizePaperKind } from "@/lib/paper-kind";
import type { Paper, PaperSection, Question, TrainingData } from "@/types/training";

export function isObjectiveQ(q: Question | null | undefined) {
  return Boolean(q && (q.type === "单选" || q.type === "多选" || q.type === "判断"));
}

export function isSubjectiveQ(q: Question | null | undefined) {
  return Boolean(q && q.type === "简答");
}

export function cnSect(i: number) {
  return ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"][i] || String(i + 1);
}

export function sectionTitleForType(type: string, _kind?: string) {
  if (type === "关键安全" || type === "扣分") return "评分点";
  if (type === "单选") return "单选题";
  if (type === "多选") return "多选题";
  if (type === "判断") return "判断题";
  if (type === "简答") return "简答题";
  return type || "题目";
}

export function paperHasAnswers(data: TrainingData, p: Paper) {
  return data.sessions.some(
    (ex) => ex.paperId === p.id && (ex.rows || []).some((r) => r.status === "已交卷"),
  );
}

/** 已发布即不可直接改题，须先撤回（未被考试/作答占用时） */
export function paperLocked(_data: TrainingData, p: Paper) {
  return p.status === "已发布";
}

export function paperInUse(data: TrainingData, p: Paper) {
  return paperHasAnswers(data, p) || sessionsUsingPaper(data, p.id).length > 0;
}

export function paperQById(p: Paper, id: string) {
  return (p.questions || []).find((q) => q.id === id) || null;
}

export function paperTheoryQuestions(p: Paper) {
  return paperQuestionsOrdered(p).filter((q) => !isSopScoreItem(q));
}

export function paperQuestionsOrdered(p: Paper) {
  const map: Record<string, Question> = {};
  (p.questions || []).forEach((q) => {
    map[q.id] = q;
  });
  const out: Question[] = [];
  (p.sections || []).forEach((sec) => {
    (sec.qids || []).forEach((id) => {
      if (map[id]) out.push(map[id]);
    });
  });
  return out.length ? out : p.questions || [];
}

export function paperTotalScore(p: Paper, theoryOnly = false) {
  const qs = theoryOnly ? paperTheoryQuestions(p) : paperQuestionsOrdered(p);
  return qs.reduce((s, q) => s + (Number(q.score) || 0), 0);
}

export function syncPaperQids(p: Paper) {
  const ids: string[] = [];
  (p.sections || []).forEach((sec) => {
    sec.qids = (sec.qids || []).filter((id) => paperQById(p, id));
    sec.qids.forEach((id) => ids.push(id));
  });
  p.sections = (p.sections || []).filter((sec) => sec.qids.length);
  p.qids = ids;
  const map: Record<string, Question> = {};
  (p.questions || []).forEach((q) => {
    map[q.id] = q;
  });
  p.questions = ids.map((id) => map[id]).filter(Boolean);
}

export function banksForPaperKind(data: TrainingData, kind: string) {
  return isTheoryPaperKind(kind) ? theoryBanks(data) : [];
}

export function defaultBankIdForCourse(data: TrainingData, courseId: string) {
  if (!courseId) return "";
  return theoryBanks(data).find((b) => b.courseId === courseId)?.id || "";
}

export function sessionsUsingPaper(data: TrainingData, paperId: string) {
  return data.sessions.filter((ex) => ex.paperId === paperId);
}

export function paperEvenScores(p: Paper) {
  const qs = isSopOnlyKind(p.kind) ? [] : paperQuestionsOrdered(p);
  const n = qs.length;
  if (!n) return;
  const even = Math.floor(100 / n);
  const rem = 100 - even * n;
  qs.forEach((q, i) => {
    q.score = even + (i < rem ? 1 : 0);
  });
}

export function unpublishPaper(p: Paper) {
  p.status = "草稿";
}

export function canUnpublishPaper(data: TrainingData, p: Paper) {
  return p.status === "已发布" && !paperInUse(data, p);
}

export function ensurePaperEdit(data: TrainingData, p: Paper) {
  let questions = p.questions || [];
  if (!questions.length && p.qids?.length) {
    questions = questionsForPaper(data.banks, p);
  }
  p.questions = questions;
  const have: Record<string, boolean> = {};
  questions.forEach((q) => {
    have[q.id] = true;
  });
  (p.qids || []).forEach((id) => {
    if (have[id]) return;
    const src = questionById(data.banks, id);
    if (src) {
      const q = cloneQuestion(src);
      q.bankQid = src.id;
      questions.push(q);
      have[id] = true;
    }
  });
  p.questions = questions;
  if (p.attempts == null) p.attempts = 1;
  if (p.shuffleQ == null) p.shuffleQ = false;
  if (p.shuffleOpt == null) p.shuffleOpt = false;
  if (p.halfOnMiss == null) p.halfOnMiss = !isSopOnlyKind(p.kind);
  p.kind = normalizePaperKind(p.kind);
  if (p.switchLimit == null) p.switchLimit = 0;
  if (p.publishStart == null) p.publishStart = "";
  if (p.publishEnd == null) p.publishEnd = "";
  if (!p.audiencePosts) {
    p.audiencePosts = String(p.posts || "")
      .split(/[/、,，]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const n = questions.length;
  const even = n ? Math.floor(100 / n) : 0;
  const rem = n ? 100 - even * n : 0;
  questions.forEach((q, i) => {
    if (!q.bankQid && questionById(data.banks, q.id)) q.bankQid = q.id;
    if (q.score == null) q.score = even + (i < rem ? 1 : 0);
    if (!q.difficulty) q.difficulty = "中";
    if (q.refAnswer == null) q.refAnswer = "";
    if (q.rubric == null) q.rubric = "";
    if (q.allowAttach == null) q.allowAttach = false;
    if (!q.options) q.options = [];
  });
  if (!p.sections?.length) {
    const groups: PaperSection[] = [];
    const map: Record<string, PaperSection> = {};
    questions.forEach((q) => {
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

export function paperIssues(data: TrainingData, p: Paper) {
  const sopOnly = isSopOnlyKind(p.kind);
  const qs = sopOnly ? [] : paperTheoryQuestions(p);
  const issues: string[] = [];
  if (paperRequiresSimCourse(p.kind) && !paperSimCourseId(p)) issues.push("含实训须选择实训课程");
  if (!sopOnly && !qs.length) issues.push("试卷还没有题目");
  const total = paperTotalScore(p, !sopOnly);
  if (qs.length && total !== 100) issues.push(`题目分值合计 ${total}，与满分 100 不一致`);
  qs.forEach((q, i) => {
    const n = i + 1;
    if (isObjectiveQ(q)) {
      const miss =
        q.type === "多选" ? !Array.isArray(q.a) || !q.a.length : q.a == null || q.a === "";
      if (miss) issues.push(`第 ${n} 题缺正确答案`);
    }
    if (isSubjectiveQ(q) && !String(q.refAnswer || "").trim()) issues.push(`第 ${n} 题缺参考答案`);
  });
  return issues;
}

export function paperFindSection(p: Paper, qid: string) {
  return (p.sections || []).find((s) => (s.qids || []).indexOf(qid) >= 0) || null;
}

export function paperFlatQids(p: Paper) {
  const flat: string[] = [];
  (p.sections || []).forEach((s) => (s.qids || []).forEach((id) => flat.push(id)));
  return flat;
}

export function paperRebuildSectionsFromFlat(p: Paper, flat: string[]) {
  const sections: PaperSection[] = [];
  let cur: PaperSection | null = null;
  flat.forEach((qid) => {
    const q = paperQById(p, qid);
    if (!q) return;
    const title = sectionTitleForType(q.type, p.kind);
    if (!cur || cur.title !== title) {
      cur = { id: `sec-${title}-${sections.length}-${Date.now()}`, title, qids: [] };
      sections.push(cur);
    }
    cur.qids.push(qid);
  });
  p.sections = sections;
  syncPaperQids(p);
}

export function paperInsertQuestions(p: Paper, items: Question[], afterQid?: string, anchorQid?: string) {
  const anchor = afterQid != null && afterQid !== "" ? afterQid : anchorQid;
  const flat = paperFlatQids(p);
  let insertAt = flat.length;
  if (anchor && flat.indexOf(anchor) >= 0) insertAt = flat.indexOf(anchor) + 1;
  const newIds: string[] = [];
  items.forEach((src, i) => {
    const already = (p.questions || []).some((q) => q.id === src.id || q.bankQid === src.id);
    if (already) return;
    const q = cloneQuestion(src);
    q.id = `${uid("pq")}-${i}`;
    q.bankQid = src.id;
    if (q.score == null) q.score = 10;
    p.questions = p.questions || [];
    p.questions.push(q);
    newIds.push(q.id);
  });
  if (!newIds.length) return null;
  flat.splice(insertAt, 0, ...newIds);
  paperRebuildSectionsFromFlat(p, flat);
  return newIds[newIds.length - 1];
}

export function paperMoveQuestion(p: Paper, qid: string, dir: number) {
  const sec = paperFindSection(p, qid);
  if (!sec || !p.sections) return;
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

export function remapAnswerIndex(a: number | number[] | string | undefined, from: number, to: number) {
  const map = (idx: number) => {
    if (idx === from) return to;
    if (from < to && idx > from && idx <= to) return idx - 1;
    if (from > to && idx >= to && idx < from) return idx + 1;
    return idx;
  };
  return Array.isArray(a) ? a.map(map) : map(Number(a));
}

export function paperBankPool(data: TrainingData, p: Paper, bankId?: string) {
  const out: Question[] = [];
  if (isTheoryPaperKind(p.kind)) {
    const banks = banksForPaperKind(data, p.kind).filter((b) => !bankId || bankId === "全部" || b.id === bankId);
    banks.forEach((b) => (b.questions || []).forEach((q) => out.push(q)));
  }
  return out;
}

export function optionLetter(i: number) {
  return String.fromCharCode(65 + i);
}

export function stemHtmlOf(q: Question) {
  return q.stemHtml || q.q;
}

export function freezePaper(data: TrainingData, p: Paper) {
  ensurePaperEdit(data, p);
  p.status = "已发布";
}

export function clonePaperRecord(data: TrainingData, p: Paper): Paper {
  ensurePaperEdit(data, p);
  const n = JSON.parse(JSON.stringify(p)) as Paper;
  n.id = `paper-${Date.now()}`;
  n.title = `${p.title}（副本）`;
  n.status = "草稿";
  n.sections = (n.sections || []).map((s, i) => ({
    ...s,
    id: `sec-${Date.now()}-${i}-${s.title}`,
    qids: s.qids.slice(),
  }));
  return n;
}