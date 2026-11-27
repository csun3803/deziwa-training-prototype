import { hitAll } from "@/lib/clone";
import { quizAnswerMatch } from "@/lib/course-editor";
import {
  examFollowsPlan,
  examWindowOpen,
  paperById,
  paperNameOf,
  personClass,
  planPhase,
  planTplById,
  sessionStatus,
} from "@/lib/domain";
import { isSopScoreItem } from "@/lib/paper-kind";
import type { ExamRow, ExamSession, Question, TrainingData } from "@/types/training";

export function demoTheoryAns(questions: Question[], score: number | null) {
  const ans: Record<string, unknown> = {};
  const n = questions.length;
  if (!n) return ans;
  const okN = Math.max(0, Math.min(n, Math.round(((score == null ? 0 : score) / 100) * n)));
  questions.forEach((q, i) => {
    const len = (q.options || []).length || 2;
    const correct = Number(q.a);
    ans[q.id] = i < okN ? q.a : (correct + 1) % len;
  });
  return ans;
}

export function rowPartScores(ex: ExamSession, r: ExamRow) {
  if (!ex.ue) return { total: r.score, theory: null as number | null, ue: null as number | null };
  const tw = Math.max(0, Math.min(100, Math.round(Number(ex.theoryWeight) || 60)));
  const uw = Math.max(0, Math.min(100, Math.round(Number(ex.ueWeight) || 100 - tw)));
  let theory = r.theoryScore;
  let ueScore = r.ueScore;
  if (theory == null && uw === 0) theory = r.score ?? undefined;
  if (ueScore == null && tw === 0) ueScore = r.score ?? undefined;
  let total = r.score;
  if (theory != null && ueScore != null) total = Math.round((theory * tw) / 100 + (ueScore * uw) / 100);
  else if (theory != null && uw === 0) total = theory;
  else if (ueScore != null && tw === 0) total = ueScore;
  return { total, theory: theory ?? null, ue: ueScore ?? null };
}

export function examPaperStats(data: TrainingData, ex: ExamSession) {
  const p = paperById(data, ex.paperId);
  const qs = (ex.snapshot && ex.snapshot.questions) || (p && p.questions) || [];
  const total = qs.reduce((s, q) => s + (Number(q.score) || 0), 0);
  return { paper: p, qs, n: qs.length, total: total || (qs.length ? 100 : 0) };
}

export function examAudienceLabel(data: TrainingData, ex: ExamSession) {
  const groups: string[] = [];
  (ex.rows || []).forEach((r) => {
    const g = r.className || personClass(data, r.name);
    if (g && g !== "—" && groups.indexOf(g) < 0) groups.push(g);
  });
  if (groups.length) return groups.join("、");
  return ex.posts || "—";
}

export function examAudienceSummary(data: TrainingData, ex: ExamSession) {
  const tpl = examFollowsPlan(ex) ? planTplById(data, ex.tplId) : null;
  if (tpl) return `跟随「${tpl.title}」`;
  return examAudienceLabel(data, ex);
}

export function rowNeedsReview(ex: ExamSession, r: ExamRow) {
  return Boolean(r && r.score != null && r.reviewed === false);
}

export function examSessionHasSubmission(ex?: ExamSession) {
  if (!ex?.rows?.length) return false;
  return ex.rows.some((r) => Boolean(r.submittedAt));
}

export function rowPhase(ex: ExamSession, r: ExamRow) {
  const phase = planPhase(ex);
  if (phase === "已取消" || phase === "未开始") return "未开始";
  if (r.inProgress && !r.submittedAt) return "进行中";
  if (r.score == null && phase === "已结束") return "缺考";
  if (r.score == null) return "未开始";
  if (rowNeedsReview(ex, r)) return "已提交";
  return "已批阅";
}

export function examCounts(ex: ExamSession) {
  const c: Record<string, number> = { 未开始: 0, 进行中: 0, 已提交: 0, 已批阅: 0, 缺考: 0 };
  ex.rows.forEach((r) => {
    const ph = rowPhase(ex, r);
    c[ph] = (c[ph] || 0) + 1;
  });
  const pending = ex.rows.filter((r) => rowNeedsReview(ex, r));
  const online = ex.rows.filter((r) => r.inProgress && r.online).length;
  const cheatN = ex.rows.filter((r) => (ex.switchLimit || 0) > 0 && (r.cheatSwitch || 0) > (ex.switchLimit || 0)).length;
  const missN = ex.rows.filter((r) => rowPhase(ex, r) === "缺考" || r.overtime).length;
  return {
    c,
    n: ex.rows.length,
    submitted: (c["已提交"] || 0) + (c["已批阅"] || 0),
    pending: pending.length,
    online,
    cheatN,
    missN,
  };
}

export function examScoreList(ex: ExamSession) {
  return ex.rows.map((r) => rowPartScores(ex, r).total).filter((s): s is number => s != null);
}

export function examScoreStats(ex: ExamSession) {
  const scores = examScoreList(ex).slice().sort((a, b) => a - b);
  if (!scores.length) return null;
  const sum = scores.reduce((a, b) => a + b, 0);
  const pass = ex.pass || 60;
  const ok = scores.filter((s) => s >= pass).length;
  const good = scores.filter((s) => s >= 90).length;
  const mid =
    scores.length % 2
      ? scores[(scores.length - 1) / 2]
      : Math.round((scores[scores.length / 2 - 1] + scores[scores.length / 2]) / 2);
  return {
    n: scores.length,
    avg: Math.round(sum / scores.length),
    max: scores[scores.length - 1],
    min: scores[0],
    mid,
    passRate: Math.round((ok / scores.length) * 100),
    goodRate: Math.round((good / scores.length) * 100),
    bands: [
      { lab: "0–59", n: scores.filter((s) => s < 60).length },
      { lab: "60–69", n: scores.filter((s) => s >= 60 && s < 70).length },
      { lab: "70–79", n: scores.filter((s) => s >= 70 && s < 80).length },
      { lab: "80–89", n: scores.filter((s) => s >= 80 && s < 90).length },
      { lab: "90–100", n: scores.filter((s) => s >= 90).length },
    ],
  };
}

function submittedExamRows(ex: ExamSession) {
  return (ex.rows || []).filter((r) => r.score != null);
}

export function examItemCorrect(data: TrainingData, ex: ExamSession, r: ExamRow, item: Question): boolean | null {
  if (item.type === "简答") return null;
  if (isSopScoreItem(item)) {
    const deducts = rowDeducts(data, ex, r);
    return !deducts.some((d) => d.indexOf(item.q) >= 0);
  }
  ensureRowAnswers(data, ex, r);
  const ans = rowAnswers(data, ex, r)[item.id];
  const expected = item.a as number | number[] | undefined;
  const actual = Array.isArray(expected) ? (Array.isArray(ans) ? ans : []) : ans == null || ans === "" ? undefined : Number(ans);
  return quizAnswerMatch(expected, actual as number | number[] | undefined);
}

export function examItemStats(data: TrainingData, ex: ExamSession) {
  const qs = examPaperStats(data, ex).qs;
  const reviewed = ex.rows.filter((r) => r.score != null && r.reviewed !== false);
  const submitted = submittedExamRows(ex);
  return qs.map((item, i) => {
    const subj = item.type === "简答";
    const pool = subj ? reviewed : submitted;
    let hit = 0;
    let sum = 0;
    const score = Number(item.score) || Math.round(100 / Math.max(1, qs.length));
    pool.forEach((r) => {
      const ok = examItemCorrect(data, ex, r, item);
      if (ok) hit += 1;
      sum += ok ? score : 0;
    });
    const n = pool.length;
    return {
      i: i + 1,
      type: item.type,
      score,
      rate: n ? Math.round((hit / n) * 100) : null,
      avg: n ? Math.round((sum / n) * 10) / 10 : null,
      subj,
      n,
    };
  });
}

export function examErrorStats(data: TrainingData, ex: ExamSession) {
  const qs = examPaperStats(data, ex).qs;
  const rows = submittedExamRows(ex);
  return qs
    .map((item, i) => {
      let n = 0;
      rows.forEach((r) => {
        if (examItemCorrect(data, ex, r, item) === false) n += 1;
      });
      return {
        i: i + 1,
        item: item.q,
        kind: isSopScoreItem(item) ? item.type : item.type === "简答" ? "主观题" : "理论错题",
        n,
      };
    })
    .filter((e) => e.n > 0)
    .sort((a, b) => b.n - a.n || a.i - b.i);
}

export function examPointStats(data: TrainingData, ex: ExamSession) {
  const qs = examPaperStats(data, ex).qs;
  const rows = submittedExamRows(ex);
  const groups = new Map<string, { point: string; miss: number; all: number }>();
  qs.forEach((item) => {
    const point = (item.point || "").trim() || "未分类";
    let g = groups.get(point);
    if (!g) {
      g = { point, miss: 0, all: 0 };
      groups.set(point, g);
    }
    rows.forEach((r) => {
      const ok = examItemCorrect(data, ex, r, item);
      if (ok == null) return;
      g.all += 1;
      if (!ok) g.miss += 1;
    });
  });
  return [...groups.values()]
    .filter((g) => g.all > 0)
    .map((g) => ({
      point: g.point,
      n: g.all,
      miss: Math.round((g.miss / g.all) * 100),
    }))
    .sort((a, b) => b.miss - a.miss || b.n - a.n);
}

export function examFilterRows(
  data: TrainingData,
  ex: ExamSession,
  vals: { status: string; klass: string; review: string; ab: string },
) {
  return ex.rows.filter((r) => {
    const ph = rowPhase(ex, r);
    if (!hitAll(vals.status) && ph !== vals.status) return false;
    if (!hitAll(vals.klass) && (r.className || personClass(data, r.name)) !== vals.klass) return false;
    if (vals.review === "待批阅" && !rowNeedsReview(ex, r)) return false;
    if (vals.ab === "切屏" && !((ex.switchLimit || 0) > 0 && (r.cheatSwitch || 0) > (ex.switchLimit || 0))) return false;
    if (vals.ab === "超时" && !(r.overtime || ph === "缺考")) return false;
    return true;
  });
}

export function optionText(item: Question, idx: unknown) {
  if (idx == null || idx === "" || Number.isNaN(Number(idx))) return "未作答";
  const t = (item.options || [])[Number(idx)];
  return t == null ? "未作答" : t;
}

export function rowAnswers(data: TrainingData, ex: ExamSession, r: ExamRow) {
  if (r.ans && Object.keys(r.ans).length) return r.ans;
  const rec = data.session.examBySession[ex.id];
  if (rec?.ans && Object.keys(rec.ans).length) return rec.ans;
  return {};
}

export function ensureRowAnswers(data: TrainingData, ex: ExamSession, r: ExamRow) {
  const qs = examPaperStats(data, ex).qs;
  if (ex.kind === "理论" && r.status !== "未考" && r.score != null && !(r.ans && Object.keys(r.ans).length)) {
    r.ans = demoTheoryAns(qs, r.score);
  }
}

export function rowDeducts(data: TrainingData, ex: ExamSession, r: ExamRow) {
  if (r.deduct?.length) return r.deduct;
  if (r.name === "刚工" && data.session.sopExam?.deduct?.length) return data.session.sopExam.deduct;
  return r.log?.length ? r.log : [];
}

export function toLocalInput(s: string) {
  if (!s) return "";
  return String(s).replace(" ", "T").slice(0, 16);
}

export function fromLocalInput(s: string) {
  return String(s || "").replace("T", " ");
}

export function parsePlanTime(s?: string) {
  if (!s) return NaN;
  return Date.parse(String(s).trim().replace(/-/g, "/"));
}

export function copyExamSession(data: TrainingData, ex: ExamSession): ExamSession {
  const n = JSON.parse(JSON.stringify(ex)) as ExamSession;
  n.id = `ex-${Date.now()}`;
  n.title = `${ex.title}（副本）`;
  n.cancelled = false;
  n.start = "2026-11-25 09:00";
  n.end = "2026-11-25 12:00";
  n.when = n.start;
  n.windowMode = "window";
  n.tplId = "";
  n.status = sessionStatus(n);
  n.rows = (ex.rows || []).map((r) => ({
    name: r.name,
    post: r.post,
    className: r.className || personClass(data, r.name),
    score: null,
    status: "未开考",
  }));
  n.snapshot = ex.snapshot ? JSON.parse(JSON.stringify(ex.snapshot)) : null;
  return n;
}

export function sessionHasAnswers(ex: ExamSession) {
  return ex.rows.some((r) => r.score != null);
}

export { paperNameOf, examFollowsPlan, planPhase, examWindowOpen };