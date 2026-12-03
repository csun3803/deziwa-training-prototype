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

export const THEORY_SECTION_TITLES = ["单选题", "多选题", "判断题", "简答题"] as const;

const THEORY_SECTION_ID: Record<string, string> = {
  单选题: "sec-single",
  多选题: "sec-multi",
  判断题: "sec-judge",
  简答题: "sec-short",
};

export function sectionTitleForType(type: string, _kind?: string) {
  if (type === "关键安全" || type === "扣分") return "评分点";
  if (type === "单选") return "单选题";
  if (type === "多选") return "多选题";
  if (type === "判断") return "判断题";
  if (type === "简答") return "简答题";
  return type || "题目";
}

function uniqueQidsOrdered(qids: string[]) {
  const seen = new Set<string>();
  return qids.filter((id) => {
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

/** 同一题库题在卷内只保留一条；章节 qid 全局唯一 */
function dedupePaperQuestionRecords(p: Paper) {
  const seenBank = new Set<string>();
  const seenId = new Set<string>();
  const kept: Question[] = [];
  (p.questions || []).forEach((q) => {
    if (seenId.has(q.id)) return;
    if (q.bankQid) {
      if (seenBank.has(q.bankQid)) return;
      seenBank.add(q.bankQid);
    }
    seenId.add(q.id);
    kept.push(q);
  });
  p.questions = kept;
  const valid = new Set(kept.map((q) => q.id));
  const globalQid = new Set<string>();
  (p.sections || []).forEach((sec) => {
    sec.qids = uniqueQidsOrdered((sec.qids || []).filter((id) => valid.has(id) && paperQById(p, id))).filter((id) => {
      if (globalQid.has(id)) return false;
      globalQid.add(id);
      return true;
    });
  });
}

/** 理论卷固定四章节（空章也保留） */
export function ensureTheoryPaperSections(p: Paper) {
  if (!isTheoryPaperKind(p.kind)) return;
  dedupePaperQuestionRecords(p);
  const byTitle = new Map((p.sections || []).map((s) => [s.title, s]));
  const sections: PaperSection[] = THEORY_SECTION_TITLES.map((title) => {
    const cur = byTitle.get(title);
    const qids = uniqueQidsOrdered((cur?.qids || []).filter((id) => paperQById(p, id)));
    return {
      id: cur?.id || THEORY_SECTION_ID[title] || `sec-${title}`,
      title,
      qids: qids.slice(),
    };
  });
  const placed = new Set(sections.flatMap((s) => s.qids));
  (p.questions || []).forEach((q) => {
    if (placed.has(q.id)) return;
    const title = sectionTitleForType(q.type, p.kind);
    const sec = sections.find((s) => s.title === title);
    if (sec) {
      sec.qids.push(q.id);
      placed.add(q.id);
    }
  });
  p.sections = sections;
  dedupePaperQuestionRecords(p);
}

/** 试卷已引用的题库题目 id（含 bankQid、与题库同名的卷内 id） */
export function paperBankIdsAlreadyUsed(p: Paper, theoryOnly = true) {
  const qs = theoryOnly ? paperTheoryQuestions(p) : paperQuestionsOrdered(p);
  const s = new Set<string>();
  qs.forEach((q) => {
    if (q.bankQid) s.add(q.bankQid);
    s.add(q.id);
  });
  return s;
}

export function paperHasAnswers(data: TrainingData, p: Paper) {
  return data.sessions.some(
    (ex) => ex.paperId === p.id && (ex.rows || []).some((r) => r.status === "已交卷"),
  );
}

export const PAPER_LIFECYCLE_STATUSES = ["草稿", "已发布", "已锁定"] as const;

/** 已发布、已锁定（不含草稿） */
export function paperIsReleased(p: Pick<Paper, "status">) {
  return p.status === "已发布" || p.status === "已锁定";
}

/** 培训计划 / 能力项挂考试：不可选草稿卷 */
export function paperSelectableInPlan(p: Pick<Paper, "status"> | null | undefined) {
  return Boolean(p && paperIsReleased(p));
}

export function paperEditable(_data: TrainingData, p: Paper) {
  return p.status === "草稿";
}

/** 非草稿不可改题 */
export function paperLocked(data: TrainingData, p: Paper) {
  return !paperEditable(data, p);
}

/** 引用/作答 → 已锁定；解除引用且原为锁定 → 已发布 */
export function syncPaperLifecycleStatus(data: TrainingData, p: Paper) {
  if (paperInUse(data, p)) {
    p.status = "已锁定";
    return;
  }
  if (p.status === "已锁定") p.status = "已发布";
}

export function migratePaperLifecycle(target: TrainingData) {
  target.papers.forEach((p) => syncPaperLifecycleStatus(target, p));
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
  const seen = new Set<string>();
  (p.sections || []).forEach((sec) => {
    (sec.qids || []).forEach((id) => {
      if (seen.has(id) || !map[id]) return;
      seen.add(id);
      out.push(map[id]);
    });
  });
  return out.length ? out : p.questions || [];
}

export function paperTotalScore(p: Paper, theoryOnly = false) {
  const qs = theoryOnly ? paperTheoryQuestions(p) : paperQuestionsOrdered(p);
  return qs.reduce((s, q) => s + (Number(q.score) || 0), 0);
}

export function syncPaperQids(p: Paper) {
  const theory = isTheoryPaperKind(p.kind);
  if (theory) ensureTheoryPaperSections(p);
  else dedupePaperQuestionRecords(p);
  const ids: string[] = [];
  const seenFlat = new Set<string>();
  (p.sections || []).forEach((sec) => {
    sec.qids = uniqueQidsOrdered((sec.qids || []).filter((id) => paperQById(p, id)));
    sec.qids.forEach((id) => {
      if (seenFlat.has(id)) return;
      seenFlat.add(id);
      ids.push(id);
    });
  });
  if (!theory) p.sections = (p.sections || []).filter((sec) => sec.qids.length);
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

export function tplTasksUsingPaper(data: TrainingData, paperId: string) {
  return data.tplTasks.filter((t) => (t.type === "试卷" || t.type === "理论考试" || t.type === "综合考试") && t.objectId === paperId);
}

export function paperPlanRefCount(data: TrainingData, paperId: string) {
  return tplTasksUsingPaper(data, paperId).length;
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

/** 题面无分值时按满分 100 均分（考试快照 / 学员端展示） */
export function fillTheoryQuestionScores(questions: Question[]): Question[] {
  const qs = questions.map((q) => cloneQuestion(q));
  if (!qs.length) return qs;
  const sum = qs.reduce((acc, q) => acc + (Number(q.score) || 0), 0);
  if (sum > 0) return qs;
  const n = qs.length;
  const even = Math.floor(100 / n);
  const rem = 100 - even * n;
  qs.forEach((q, i) => {
    q.score = even + (i < rem ? 1 : 0);
  });
  return qs;
}

export function unpublishPaper(p: Paper) {
  p.status = "草稿";
}

export function canUnpublishPaper(data: TrainingData, p: Paper) {
  if (p.status !== "已发布" && p.status !== "已锁定") return false;
  if (paperHasAnswers(data, p)) return false;
  if (sessionsUsingPaper(data, p.id).length) return false;
  if (tplTasksUsingPaper(data, p.id).length) return false;
  return true;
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
    if (q.refAnswer == null) q.refAnswer = "";
    if (q.rubric == null) q.rubric = "";
    if (q.allowAttach == null) q.allowAttach = false;
    if (!q.options) q.options = [];
  });
  if (isTheoryPaperKind(p.kind)) {
    p.sections = p.sections || [];
    ensureTheoryPaperSections(p);
  } else if (!p.sections?.length) {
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
  if (isTheoryPaperKind(p.kind)) {
    ensureTheoryPaperSections(p);
    (p.sections || []).forEach((s) => {
      s.qids = [];
    });
    uniqueQidsOrdered(flat).forEach((qid) => {
      const q = paperQById(p, qid);
      if (!q) return;
      const title = sectionTitleForType(q.type, p.kind);
      const sec = (p.sections || []).find((s) => s.title === title);
      if (sec && !sec.qids.includes(qid)) sec.qids.push(qid);
    });
    syncPaperQids(p);
    return;
  }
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
  const newIds: string[] = [];
  items.forEach((src, i) => {
    const already = (p.questions || []).some((q) => q.id === src.id || q.bankQid === src.id);
    if (already) return;
    const q = cloneQuestion(src);
    q.id = `${uid("pq")}-${Date.now()}-${i}`;
    q.bankQid = src.id;
    if (q.score == null) q.score = 10;
    p.questions = p.questions || [];
    p.questions.push(q);
    newIds.push(q.id);
  });
  if (!newIds.length) return null;

  if (isTheoryPaperKind(p.kind)) {
    ensureTheoryPaperSections(p);
    newIds.forEach((qid) => {
      const q = paperQById(p, qid);
      if (!q) return;
      const title = sectionTitleForType(q.type, p.kind);
      const sec = (p.sections || []).find((s) => s.title === title);
      if (sec && !sec.qids.includes(qid)) sec.qids.push(qid);
    });
    syncPaperQids(p);
    return newIds[newIds.length - 1];
  }

  const anchor = afterQid != null && afterQid !== "" ? afterQid : anchorQid;
  const flat = paperFlatQids(p);
  let insertAt = flat.length;
  if (anchor && flat.indexOf(anchor) >= 0) insertAt = flat.indexOf(anchor) + 1;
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

export function paperAnswerLabel(q: Question) {
  if (isSubjectiveQ(q)) return q.refAnswer || "";
  if (q.type === "多选") {
    const keys = Array.isArray(q.a) ? q.a : [];
    return keys.map((i) => optionLetter(i)).join("、");
  }
  if (typeof q.a === "number") return optionLetter(q.a);
  return "";
}

export function stemHtmlOf(q: Question) {
  return q.stemHtml || q.q;
}

export function freezePaper(data: TrainingData, p: Paper) {
  ensurePaperEdit(data, p);
  if (paperInUse(data, p)) p.status = "已锁定";
  else p.status = "已发布";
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