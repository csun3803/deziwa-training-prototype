import { useEffect, useState, type ReactNode } from "react";
import { AppLink as Link } from "@/components/common/AppLink";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData } from "@/hooks/useTrainingData";
import { examPassLine, isPaperTplTask, syncLearnerScores } from "@/lib/domain";
import {
  ensureRowAnswers,
  examPaperStats,
  rowAnswers,
  rowNeedsReview,
  rowPartScores,
  rowPhase,
} from "@/lib/exam-plan";
import { examRowErrorLog } from "@/lib/sim-error-log";
import { isSubjectiveQ, optionLetter } from "@/lib/paper-editor";
import { isSopOnlyKind } from "@/lib/paper-kind";
import { applyPaperScoreForPlan, taskObjectTitle } from "@/lib/training-plan";
import { gradeTheoryRowScore, theoryQuestionAnswered, theoryQuestionCorrect } from "@/lib/theory-exam";
import type { ExamRow, ExamSession, PersonTask, Question, TrainingData, TplTask } from "@/types/training";

function ansHref(home: string, taskId: string, name: string) {
  return `${home}?task=${encodeURIComponent(taskId)}&ans=${encodeURIComponent(name)}`;
}

function canOpenAnswer(sess: ExamSession | undefined, name: string) {
  if (!sess) return false;
  const row = sess.rows.find((r) => r.name === name);
  if (!row) return false;
  return rowPhase(sess, row) !== "未开始";
}

export function answerHeadStatus(ex: ExamSession, row: ExamRow | undefined, score: number | null) {
  if (!row || score == null) {
    const ph = row ? rowPhase(ex, row) : "未开始";
    if (ph === "逾期") return "逾期";
    return "未交卷";
  }
  if (rowNeedsReview(ex, row)) return "待批阅";
  return score >= examPassLine(ex) ? "及格" : "不及格";
}

export function answerNeighbors(sess: ExamSession | undefined, people: PersonTask[], name: string) {
  const neighbors = people.map((p) => p.person).filter((n) => canOpenAnswer(sess, n));
  const i = neighbors.indexOf(name);
  return {
    prev: i > 0 ? neighbors[i - 1] : "",
    next: i >= 0 && i < neighbors.length - 1 ? neighbors[i + 1] : "",
  };
}

function subjGrade(row: ExamRow, qid: string) {
  const g = row.subjGrades?.[qid];
  return g != null && Number.isFinite(g) ? g : null;
}

function subjNeedsGrade(q: Question, ans: Record<string, unknown>, row: ExamRow) {
  if (row.reviewed) return false;
  if (!isSubjectiveQ(q)) return false;
  if (!theoryQuestionAnswered(q, ans)) return false;
  return subjGrade(row, q.id) == null;
}

function optIndexes(raw: unknown): number[] {
  if (Array.isArray(raw)) return raw.map((x) => Number(x)).filter((n) => Number.isFinite(n));
  if (raw == null || raw === "") return [];
  const n = Number(raw);
  return Number.isFinite(n) ? [n] : [];
}

type QNavState = "ok" | "bad" | "empty" | "pending" | "deduct";

function theoryNavState(item: Question, pick: unknown, row: ExamRow, ans: Record<string, unknown>): QNavState {
  if (isSubjectiveQ(item)) {
    if (!theoryQuestionAnswered(item, ans)) return "empty";
    if (row.reviewed || subjGrade(row, item.id) != null) return "ok";
    return "pending";
  }
  if (pick == null || pick === "" || (Array.isArray(pick) && !pick.length)) return "empty";
  return theoryQuestionCorrect(item, ans) ? "ok" : "bad";
}

function navLabel(state: QNavState, subj: boolean) {
  if (state === "pending") return "待批";
  if (state === "empty") return "未答";
  if (state === "bad") return "错误";
  if (state === "deduct") return "扣分";
  return subj ? "已批" : "正确";
}

function scrollToAns(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function useAnsNavSpy(ids: string[], focusId?: string) {
  const pickInitial = () => (focusId && ids.includes(focusId) ? focusId : ids[0] || "");
  const [activeId, setActiveId] = useState(pickInitial);

  useEffect(() => {
    const next = pickInitial();
    setActiveId(next);
    if (focusId && ids.includes(focusId)) {
      const t = window.setTimeout(() => scrollToAns(focusId), 0);
      return () => window.clearTimeout(t);
    }
  }, [ids.join("|"), focusId]);

  useEffect(() => {
    if (!ids.length) return;
    const root = document.querySelector(".plan-check-shell .exam-plan-pane") as HTMLElement | null;
    if (!root) return;

    const pick = () => {
      const anchor = root.getBoundingClientRect().top + 72;
      let best = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= anchor) best = id;
      }
      setActiveId(best);
    };

    pick();
    root.addEventListener("scroll", pick, { passive: true });
    window.addEventListener("resize", pick);
    return () => {
      root.removeEventListener("scroll", pick);
      window.removeEventListener("resize", pick);
    };
  }, [ids.join("|")]);

  return activeId;
}

function AnsDetailLayout({ nav, children }: { nav: ReactNode; children: ReactNode }) {
  return (
    <div className="ans-detail-layout">
      <aside className="ans-q-nav" aria-label="题目导航">
        {nav}
      </aside>
      <div className="ans-detail-main">{children}</div>
    </div>
  );
}

function AnswerQNav({
  items,
  activeId,
  pendingN,
}: {
  items: { id: string; n: number; state: QNavState; label: string }[];
  activeId: string;
  pendingN: number;
}) {
  return (
    <>
      <h3 className="ans-q-nav-title">
        <span>题目</span>
        {pendingN ? (
          <span className="ans-q-nav-now">
            待批 <b className="num">{pendingN}</b>
          </span>
        ) : null}
      </h3>
      <ul className="ans-q-nav-grid">
        {items.map((it) => (
          <li key={it.id}>
            <button
              type="button"
              title={`第 ${it.n} 题 ${it.label}`}
              className={`ans-q-nav-cell is-${it.state}${activeId === it.id ? " is-current" : ""}`}
              onClick={() => scrollToAns(it.id)}
            >
              <span className="num">{it.n}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

export function PlanAnswerView({
  data,
  planId,
  tt,
  home,
  sess,
  name,
  people,
}: {
  data: TrainingData;
  planId: string;
  tt: TplTask;
  home: string;
  sess?: ExamSession;
  name: string;
  people: PersonTask[];
}) {
  const { commit } = useTrainingData();
  const rosterBack = `${home}?task=${encodeURIComponent(tt.id)}&tab=roster`;
  if (!sess) {
    return (
      <div className="plan-check-shell">
        <div className="exam-ov-empty" style={{ margin: 16 }}>
          尚未开考。
          <p>
            <Link className="btn-link" to={rosterBack}>
              返回
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const exLive = data.sessions.find((s) => s.id === sess.id) || sess;
  const row = exLive.rows.find((r) => r.name === name);
  if (row) ensureRowAnswers(data, exLive, row);
  const ph = row ? rowPhase(exLive, row) : "未开始";
  if (ph === "未开始") {
    return (
      <div className="plan-check-shell">
        <div className="exam-ov-empty" style={{ margin: 16 }}>
          尚未作答。
          <p>
            <Link className="btn-link" to={rosterBack}>
              返回
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const ps = examPaperStats(data, exLive);
  const score = row ? rowPartScores(exLive, row).total : null;
  const pass = examPassLine(exLive);
  const paperTitle = exLive.paperTitle || ps.paper?.title || taskObjectTitle(data, tt.type, tt.objectId);
  const sop = isSopOnlyKind(exLive.kind) || isSopOnlyKind(ps.paper?.kind || "");
  const ans = row ? rowAnswers(data, exLive, row) : {};
  const hasSubj = ps.qs.some((q) => isSubjectiveQ(q));
  const pendingReview = Boolean(row && rowNeedsReview(exLive, row) && hasSubj);
  const needGradeN = row ? ps.qs.filter((q) => subjNeedsGrade(q, ans, row)).length : 0;
  const paperId = exLive.paperId || tt.objectId;

  function setSubjGrade(qid: string, pts: number) {
    if (!row) return;
    commit((d) => {
      const ex = d.sessions.find((s) => s.id === exLive.id);
      const r = ex?.rows.find((x) => x.name === name);
      if (!r) return;
      if (!r.subjGrades) r.subjGrades = {};
      r.subjGrades[qid] = pts;
    });
  }

  function finishReview() {
    if (!row) return;
    if (ps.qs.some((q) => subjNeedsGrade(q, ans, row))) return;
    commit((d) => {
      const ex = d.sessions.find((s) => s.id === exLive.id);
      const r = ex?.rows.find((x) => x.name === name);
      if (!ex || !r) return;
      const qs = examPaperStats(d, ex).qs;
      if (!r.subjGrades) r.subjGrades = {};
      qs.forEach((q) => {
        if (isSubjectiveQ(q) && r.subjGrades![q.id] == null) r.subjGrades![q.id] = 0;
      });
      r.reviewed = true;
      r.score = gradeTheoryRowScore(qs, r.ans || ans, r.subjGrades);
      applyPaperScoreForPlan(d, name, planId, paperId, r.score, {
        doneAt: r.submittedAt || "",
        scoreRef: ex.id,
      });
      syncLearnerScores(d);
    });
  }

  const scoreTone = pendingReview ? "" : score == null ? "" : score >= pass ? " is-ok" : " is-bad";

  return (
    <div className="plan-check-shell">
      <div className="plan-id">
        <div className="plan-facts">
          <div className="plan-fact">
            <span className="k">试卷</span>
            <div className="v">{paperTitle}</div>
          </div>
          <div className="plan-fact">
            <span className="k">提交</span>
            <div className="v num">{row?.submittedAt || "—"}</div>
          </div>
          <div className="plan-fact">
            <span className="k">用时</span>
            <div className="v">
              {row?.durationMin != null ? (
                <>
                  <span className="num">{row.durationMin}</span> 分钟
                </>
              ) : (
                "—"
              )}
            </div>
          </div>
        </div>
        <div className="plan-kpis">
          <div>
            <span>得分</span>
            <b className={`num${scoreTone}`}>{score == null ? "—" : score}</b>
          </div>
          <div>
            <span>及格</span>
            <b className="num">{pass}</b>
          </div>
          {pendingReview ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={needGradeN > 0}
              title={needGradeN > 0 ? `还有 ${needGradeN} 道简答未给分` : undefined}
              onClick={finishReview}
            >
              完成批阅
            </button>
          ) : null}
        </div>
      </div>
      <div className="exam-plan-pane">
        {!row || score == null ? (
          <div className="exam-ov-empty">未交卷</div>
        ) : sop ? (
          <SopSheet data={data} ex={exLive} row={row} />
        ) : (
          <TheorySheet qs={ps.qs} ans={ans} row={row} onGrade={setSubjGrade} />
        )}
      </div>
    </div>
  );
}

function TheorySheet({
  qs,
  ans,
  row,
  onGrade,
}: {
  qs: Question[];
  ans: Record<string, unknown>;
  row: ExamRow;
  onGrade: (qid: string, pts: number) => void;
}) {
  const navItems = qs.map((item, i) => {
    const pick = ans[item.id];
    const state = theoryNavState(item, pick, row, ans);
    return { id: `ans-q-${item.id}`, n: i + 1, state, label: navLabel(state, isSubjectiveQ(item)) };
  });
  const pendingN = navItems.filter((x) => x.state === "pending").length;
  const firstPendingId = navItems.find((x) => x.state === "pending")?.id;
  const activeId = useAnsNavSpy(
    navItems.map((x) => x.id),
    firstPendingId,
  );
  if (!qs.length) return <div className="exam-ov-empty">试卷题目未就绪。</div>;
  return (
    <AnsDetailLayout nav={<AnswerQNav items={navItems} activeId={activeId} pendingN={pendingN} />}>
      <div className="ans-sheet">
        {qs.map((item, i) => {
          const pick = ans[item.id];
          const subj = isSubjectiveQ(item);
          const maxPts = Number(item.score) || Math.round(100 / Math.max(1, qs.length));
          const answered = theoryQuestionAnswered(item, ans);
          const ok = subj ? null : theoryQuestionCorrect(item, ans);
          const graded = subj ? subjGrade(row, item.id) : null;
          const mark = subj
            ? row.reviewed || graded != null
              ? `已批 ${graded ?? 0}`
              : answered
                ? "待批阅"
                : "未作答"
            : !answered
              ? "未作答"
              : ok
                ? "正确"
                : "错误";
          const opts = item.type === "判断" && !(item.options || []).length ? ["是", "否"] : item.options || [];
          const keys = optIndexes(item.a);
          const picked = optIndexes(pick);
          const showGrade = subj && answered && !row.reviewed;
          const earned = subj
            ? graded
            : !answered
              ? 0
              : ok
                ? maxPts
                : 0;
          const ptsTone = earned == null ? " is-wait" : earned >= maxPts ? " is-ok" : earned > 0 ? " is-half" : " is-bad";
          return (
            <div key={item.id} id={`ans-q-${item.id}`} className={`ans-q${showGrade ? " is-subj-pending" : ""}`}>
              <div className="ans-q-h">
                <b className="num">{i + 1}.</b>
                <span>{item.type || "单选"}</span>
                <StatusTag label={mark} />
                <span className={`ans-q-pts num${ptsTone}`}>
                  {earned == null ? "—" : earned}
                  <i> / {maxPts}</i>
                </span>
              </div>
              <p className="ans-q-stem">{item.q}</p>
              {subj ? (
                <>
                  {answered ? <div className="ans-subj">{String(pick)}</div> : <p className="muted">未作答</p>}
                  {item.refAnswer ? (
                    <p className="ans-q-ref">
                      <span className="ans-lab">参考</span>
                      {item.refAnswer}
                    </p>
                  ) : null}
                  {item.rubric?.trim() ? (
                    <p className="ans-q-ref">
                      <span className="ans-lab">要点</span>
                      {item.rubric.trim()}
                    </p>
                  ) : null}
                </>
              ) : (
                <ul className="ans-opts">
                  {opts.map((t, oi) => {
                    const isPick = picked.indexOf(oi) >= 0;
                    const isKey = keys.indexOf(oi) >= 0;
                    const cls = [
                      "ans-opt",
                      isKey ? "is-key" : "",
                      isPick && !isKey ? "is-bad" : "",
                      isPick && isKey ? "is-pick" : "",
                    ]
                      .filter(Boolean)
                      .join(" ");
                    return (
                      <li key={`${item.id}-${oi}`} className={cls}>
                        <span className="num">{optionLetter(oi)}</span>
                        {t}
                        {isKey ? <span className="ans-opt-mark">正解</span> : null}
                        {isPick && !isKey ? <span className="ans-opt-mark is-bad">作答</span> : null}
                      </li>
                    );
                  })}
                </ul>
              )}
              {showGrade ? (
                <div className="ans-subj-grade">
                  {item.explain?.trim() && !item.refAnswer ? <p className="muted">解析：{item.explain.trim()}</p> : null}
                  <div className="ans-grade-act" role="group" aria-label="给分">
                    <label className="ans-grade-input-wrap">
                      得分
                      <input
                        className="ans-grade-input num"
                        type="number"
                        min={0}
                        max={maxPts}
                        step={1}
                        value={graded ?? ""}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v === "") return;
                          const n = Number(v);
                          if (!Number.isFinite(n)) return;
                          onGrade(item.id, Math.min(maxPts, Math.max(0, n)));
                        }}
                      />
                      <span className="muted">/ {maxPts}</span>
                    </label>
                    <button type="button" className={`btn btn-sm${graded === maxPts ? " btn-primary" : ""}`} onClick={() => onGrade(item.id, maxPts)}>
                      满分
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm${graded != null && graded !== maxPts && graded !== 0 ? " btn-primary" : ""}`}
                      onClick={() => onGrade(item.id, Math.round(maxPts / 2))}
                    >
                      半分
                    </button>
                    <button type="button" className={`btn btn-sm${graded === 0 ? " btn-primary" : ""}`} onClick={() => onGrade(item.id, 0)}>
                      0 分
                    </button>
                  </div>
                </div>
              ) : null}
              {!subj && item.explain?.trim() ? (
                <p className="ans-q-ref">
                  <span className="ans-lab">解析</span>
                  {item.explain.trim()}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </AnsDetailLayout>
  );
}

function SopSheet({ data, ex, row }: { data: TrainingData; ex: ExamSession; row: ExamRow }) {
  const errorLog = examRowErrorLog(data, ex, row);
  return (
    <div className="ans-sheet">
      <h3 className="ans-sheet-title">操作记录</h3>
      {errorLog.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>步骤</th>
                <th>操作</th>
                <th>操作类型</th>
                <th>扣分类型</th>
                <th className="num">分值</th>
              </tr>
            </thead>
            <tbody>
              {errorLog.map((rec, i) => (
                <tr key={`${rec.summary}-${rec.stepId}-${i}`}>
                  <td>{rec.stepTitle || rec.stepId || "—"}</td>
                  <td>
                    {rec.opId ? (
                      <span className="mono">
                        {rec.opId}
                        {rec.opDoneLabel ? ` ${rec.opDoneLabel}` : ""}
                      </span>
                    ) : (
                      rec.opDoneLabel || "—"
                    )}
                  </td>
                  <td>{rec.opHow || "—"}</td>
                  <td>{rec.faultKind}</td>
                  <td className="num">−{rec.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted">尚无记录。</p>
      )}
    </div>
  );
}

export function answerEntryHref(home: string, row: PersonTask, sess?: ExamSession) {
  if (!isPaperTplTask(row.type) || !row.tplTaskId) return "";
  if (!canOpenAnswer(sess, row.person)) return "";
  return ansHref(home, row.tplTaskId, row.person);
}
