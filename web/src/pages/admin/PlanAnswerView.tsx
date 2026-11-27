import { useEffect, useState, type ReactNode } from "react";
import { AppLink as Link } from "@/components/common/AppLink";
import { StatusTag } from "@/components/common/StatusTag";
import { examPassLine, isPaperTplTask } from "@/lib/domain";
import {
  ensureRowAnswers,
  examPaperStats,
  optionText,
  rowAnswers,
  rowDeducts,
  rowPartScores,
  rowPhase,
} from "@/lib/exam-plan";
import { isSopOnlyKind } from "@/lib/paper-kind";
import { taskObjectTitle } from "@/lib/training-plan";
import type { ExamRow, ExamSession, PersonTask, Question, TrainingData, TplTask } from "@/types/training";

function ansHref(home: string, taskId: string, name: string) {
  return `${home}?task=${encodeURIComponent(taskId)}&ans=${encodeURIComponent(name)}`;
}

function optLetter(i: number) {
  return String.fromCharCode(65 + i);
}

function canOpenAnswer(sess: ExamSession | undefined, name: string) {
  if (!sess) return false;
  const row = sess.rows.find((r) => r.name === name);
  if (!row) return false;
  return rowPhase(sess, row) !== "未开始";
}

function resultTag(ex: ExamSession, row: ExamRow | undefined, score: number | null) {
  if (!row || score == null) return row ? (rowPhase(ex, row) === "缺考" ? "缺考" : "未交卷") : "未交卷";
  return score >= examPassLine(ex) ? "及格" : "不及格";
}

function deductAmt(q: Question) {
  if (q.score) return Number(q.score);
  return q.type === "关键安全" ? 20 : 10;
}

type QNavState = "ok" | "bad" | "empty" | "pending" | "deduct";

function theoryNavState(item: Question, pick: unknown, row: ExamRow): QNavState {
  const subj = item.type === "简答";
  const answered = pick != null && pick !== "";
  if (subj) return row.reviewed ? "ok" : "pending";
  if (!answered) return "empty";
  return Number(pick) === Number(item.a) ? "ok" : "bad";
}

function scrollToAns(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function useAnsNavSpy(ids: string[]) {
  const [activeId, setActiveId] = useState(ids[0] || "");

  useEffect(() => {
    setActiveId(ids[0] || "");
  }, [ids.join("|")]);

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

function theoryNavLabel(state: QNavState) {
  if (state === "ok") return "正确";
  if (state === "bad") return "错误";
  if (state === "pending") return "待批";
  return "未答";
}

function stepNavLabel(state: QNavState) {
  return state === "deduct" ? "扣分" : "达标";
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
  title,
  items,
  activeId,
}: {
  title: string;
  items: { id: string; n: number; state: QNavState }[];
  activeId: string;
}) {
  const current = items.find((x) => x.id === activeId)?.n;
  return (
    <>
      <h3 className="ans-q-nav-title">
        <span>{title}</span>
        {current ? (
          <span className="ans-q-nav-now">
            当前 <b className="num">{current}</b>
          </span>
        ) : null}
      </h3>
      <ul className="ans-q-nav-steps">
        {items.map((it) => (
          <li key={it.id}>
            <button
              type="button"
              className={`ans-q-nav-step is-${it.state}${activeId === it.id ? " is-current" : ""}`}
              onClick={() => scrollToAns(it.id)}
            >
              <span className="num">{it.n}</span>
              <span className="ans-q-nav-step-s">{theoryNavLabel(it.state)}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function AnswerStepNav({ items, activeId }: { items: { id: string; n: number; state: QNavState }[]; activeId: string }) {
  const current = items.find((x) => x.id === activeId)?.n;
  return (
    <>
      <h3 className="ans-q-nav-title">
        <span>步骤</span>
        {current ? (
          <span className="ans-q-nav-now">
            当前 <b className="num">{current}</b>
          </span>
        ) : null}
      </h3>
      <ul className="ans-q-nav-steps">
        {items.map((it) => (
          <li key={it.id}>
            <button
              type="button"
              className={`ans-q-nav-step is-${it.state}${activeId === it.id ? " is-current" : ""}`}
              onClick={() => scrollToAns(it.id)}
            >
              <span className="num">{it.n}</span>
              <span className="ans-q-nav-step-s">{stepNavLabel(it.state)}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

export function PlanAnswerView({
  data,
  tt,
  home,
  sess,
  name,
  people,
}: {
  data: TrainingData;
  tt: TplTask;
  home: string;
  sess?: ExamSession;
  name: string;
  people: PersonTask[];
}) {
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

  const row = sess.rows.find((r) => r.name === name);
  if (row) ensureRowAnswers(data, sess, row);
  const ph = row ? rowPhase(sess, row) : "未开始";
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

  const ps = examPaperStats(data, sess);
  const score = row ? rowPartScores(sess, row).total : null;
  const pass = examPassLine(sess);
  const paperTitle = sess.paperTitle || ps.paper?.title || taskObjectTitle(data, tt.type, tt.objectId);
  const sop = isSopOnlyKind(sess.kind) || isSopOnlyKind(ps.paper?.kind || "");
  const neighbors = people.map((p) => p.person).filter((n) => canOpenAnswer(sess, n));
  const i = neighbors.indexOf(name);
  const prev = i > 0 ? neighbors[i - 1] : "";
  const next = i >= 0 && i < neighbors.length - 1 ? neighbors[i + 1] : "";
  const cheat = row?.cheatSwitch || 0;
  const ans = row ? rowAnswers(data, sess, row) : {};
  const okN = sop
    ? 0
    : ps.qs.filter((q) => q.type !== "简答" && Number(ans[q.id]) === Number(q.a)).length;
  const tag = resultTag(sess, row, score);

  return (
    <div className="plan-check-shell">
      <div className="exam-sum">
        <div className="exam-sum-head">
          <div className="exam-sum-title">
            <h2 className="course-focus-title">{name}</h2>
            <StatusTag label={tag} />
          </div>
          <div className="exam-sum-act">
            {prev ? (
              <Link className="btn btn-sm" to={ansHref(home, tt.id, prev)}>
                上一位
              </Link>
            ) : null}
            {next ? (
              <Link className="btn btn-sm" to={ansHref(home, tt.id, next)}>
                下一位
              </Link>
            ) : null}
            <Link className="btn btn-sm" to={rosterBack}>
              返回
            </Link>
          </div>
        </div>
        <div className="exam-sum-grid">
          <div>
            <span className="k">试卷</span>
            <strong>
              <Link className="btn-link" to={"/teach/papers/" + (sess.paperId || tt.objectId) + "/preview"}>
                {paperTitle}
              </Link>
            </strong>
            <p className="muted">
              {ps.n} 题 · 总分 <span className="num">{ps.total}</span>
            </p>
          </div>
          <div>
            <span className="k">得分</span>
            <strong className="num">{score == null ? "—" : score}</strong>
            <p className="muted">
              及格 <span className="num">{pass}</span>
              {row?.durationMin != null ? ` · 用时 ${row.durationMin} 分` : ""}
            </p>
          </div>
          <div>
            <span className="k">提交</span>
            <strong className="num">{row?.submittedAt || "—"}</strong>
            <p className="muted">
              尝试 <span className="num">{row?.attemptsUsed || 0}</span> / {sess.attempts || 1}
            </p>
          </div>
          <div className="exam-sum-nums">
            <div>
              <span className="k">得分</span>
              <b className="num">{score == null ? "—" : score}</b>
            </div>
            <div>
              <span className="k">{sop ? "扣分" : "正确"}</span>
              <b className="num">{sop ? Math.max(0, (ps.total || 100) - (score || 0)) : okN}</b>
            </div>
            <div>
              <span className="k">切屏</span>
              <b className="num">{cheat}</b>
            </div>
          </div>
        </div>
      </div>
      <div className="exam-plan-pane">
        {!row || score == null ? (
          <div className="exam-ov-empty">未交卷</div>
        ) : sop ? (
          <SopSheet data={data} ex={sess} row={row} qs={ps.qs} total={ps.total} score={score} />
        ) : (
          <TheorySheet qs={ps.qs} ans={ans} row={row} />
        )}
      </div>
    </div>
  );
}

function TheorySheet({
  qs,
  ans,
  row,
}: {
  qs: Question[];
  ans: Record<string, unknown>;
  row: ExamRow;
}) {
  const navItems = qs.map((item, i) => {
    const pick = ans[item.id];
    const state = theoryNavState(item, pick, row);
    return { id: `ans-q-${item.id}`, n: i + 1, state };
  });
  const activeId = useAnsNavSpy(navItems.map((x) => x.id));
  if (!qs.length) return <div className="exam-ov-empty">试卷题目未就绪。</div>;
  return (
    <AnsDetailLayout nav={<AnswerQNav title="题目导航" items={navItems} activeId={activeId} />}>
      <div className="ans-sheet">
      {qs.map((item, i) => {
        const pick = ans[item.id];
        const subj = item.type === "简答";
        const score = Number(item.score) || Math.round(100 / Math.max(1, qs.length));
        const answered = pick != null && pick !== "";
        const ok = !subj && Number(pick) === Number(item.a);
        const mark = subj ? (row.reviewed ? "已批阅" : "待批阅") : !answered ? "未作答" : ok ? "正确" : "错误";
        const opts = item.options || [];
        const correctIdx = Number(item.a);
        const pickIdx = Number(pick);
        return (
          <div key={item.id} id={`ans-q-${item.id}`} className="ans-q">
            <div className="ans-q-h">
              <b className="num">{i + 1}.</b>
              <span>{item.type || "单选"}</span>
              <span className="num">{score} 分</span>
              <StatusTag label={mark} />
            </div>
            <p className="ans-q-stem">{item.q}</p>
            {subj ? (
              <p className="muted">{answered ? String(pick) : "未作答"}</p>
            ) : (
              <ul className="ans-opts">
                {opts.map((t, oi) => {
                  const isPick = answered && oi === pickIdx;
                  const isOk = oi === correctIdx;
                  return (
                    <li
                      key={t}
                      className={`ans-opt${isPick ? " is-pick" : ""}${isOk ? " is-ok" : ""}`}
                    >
                      <span className="num">{optLetter(oi)}</span>
                      {t}
                    </li>
                  );
                })}
              </ul>
            )}
            {subj ? null : ok ? (
              <p className="ans-q-result">正确</p>
            ) : (
              <p className="ans-q-result">
                学员：{answered ? `${optLetter(pickIdx)} ${optionText(item, pick)}` : "未作答"}
                {" · "}
                正确：{optLetter(correctIdx)} {optionText(item, item.a)}
              </p>
            )}
          </div>
        );
      })}
      </div>
    </AnsDetailLayout>
  );
}

function SopSheet({
  data,
  ex,
  row,
  qs,
  total,
  score,
}: {
  data: TrainingData;
  ex: ExamSession;
  row: ExamRow;
  qs: Question[];
  total: number;
  score: number;
}) {
  const raw = rowDeducts(data, ex, row);
  const hits = qs.map((q) => {
    const rec = raw.find((d) => d.indexOf(q.q) >= 0 || (!!q.point && d.indexOf(q.point) >= 0));
    const n = rec ? deductAmt(q) : 0;
    return { step: q.point || q.q, rec: rec || "—", n, q };
  });
  const listed = hits.reduce((s, x) => s + x.n, 0);
  const deduct = listed || Math.max(0, total - score);
  const rest = Math.max(0, deduct - listed);
  const stepNav = hits.map((x, i) => ({
    id: `ans-step-${x.q.id}`,
    n: i + 1,
    state: (x.n > 0 ? "deduct" : "ok") as QNavState,
  }));
  const activeId = useAnsNavSpy(stepNav.map((x) => x.id));
  return (
    <AnsDetailLayout nav={<AnswerStepNav items={stepNav} activeId={activeId} />}>
      <div className="ans-sheet">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>步骤</th>
              <th>记录</th>
              <th>扣分</th>
            </tr>
          </thead>
          <tbody>
            {hits.length
              ? hits.map((x) => (
                  <tr key={x.q.id} id={`ans-step-${x.q.id}`}>
                    <td>{x.step}</td>
                    <td>{x.rec}</td>
                    <td className="num">{x.n ? `−${x.n}` : "0"}</td>
                  </tr>
                ))
              : raw.length
                ? raw.map((d) => (
                    <tr key={d}>
                      <td>—</td>
                      <td>{d}</td>
                      <td className="num">—</td>
                    </tr>
                  ))
                : (
                    <tr>
                      <td colSpan={3}>无扣分记录</td>
                    </tr>
                  )}
            {rest ? (
              <tr>
                <td>其他</td>
                <td>过程扣分</td>
                <td className="num">−{rest}</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <p className="ans-q-result">
        满分 <span className="num">{total}</span>
        {" − "}
        扣分 <span className="num">{deduct}</span>
        {" = "}
        得分 <span className="num">{score}</span>
      </p>
      </div>
    </AnsDetailLayout>
  );
}

export function answerEntryHref(home: string, row: PersonTask, sess?: ExamSession) {
  if (!isPaperTplTask(row.type) || !row.tplTaskId) return "";
  if (!canOpenAnswer(sess, row.person)) return "";
  return ansHref(home, row.tplTaskId, row.person);
}
