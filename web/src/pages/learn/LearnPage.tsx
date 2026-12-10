import { useNavigate, useSearch } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useEffect, useState } from "react";
import { CoverArt } from "@/components/chrome/CoverArt";
import { AppChrome } from "@/components/chrome/AppChrome";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import {
  courseProgress,
  examCourseHref,
  examEnterBlock,
  examAttemptPassed,
  examPassLine,
  examTaskDone,
  examQuestionCount,
  examTaskScore,
  learnerCourses,
  examWindowLabel,
  learnerExamFilterKey,
  learnerExamNeedsEnterConfirm,
  learnerSessions,
  maybeFinishRetrain,
  openRetrain,
  retrainLabel,
  sessionHref,
  sessionStatus,
} from "@/lib/domain";
import { isSopOnlyKind, normalizePaperKind } from "@/lib/paper-kind";
import type { ExamSession } from "@/types/training";
import { learnerCourseCardMeta, learnerPlanOpenTodos, sortLearnerCourseList } from "@/lib/learner-plan-access";
import { learnerObjectRemind } from "@/lib/plan-remind";
import { ArchiveBoard } from "@/pages/archive/ArchivePage";

export function LearnPage() {
  const { data, commit } = useTrainingData();
  const user = useUser();
  const search = useSearch({ strict: false }) as { tab?: string };
  const isExam = search.tab === "exam";
  const isTodo = search.tab === "todo";
  const isArchive = search.tab === "archive";
  const [kw, setKw] = useState("");
  const [exf, setExf] = useState<"all" | "wait" | "prereq" | "pending" | "pass" | "fail" | "miss">("all");
  const [enterAsk, setEnterAsk] = useState<ExamSession | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    commit((d) => {
      learnerCourses(d).forEach((c) => maybeFinishRetrain(d, user.name, c.id));
    });
  }, [commit, user]);

  if (!data || !user) return null;

  const courses = sortLearnerCourseList(
    data,
    user.name,
    learnerCourses(data).filter((c) => !kw || c.title.indexOf(kw) >= 0),
  );
  const todos = learnerPlanOpenTodos(data, user.name);

  return (
    <AppChrome opts={{ hideHead: true }}>
      {isArchive ? (
        <ArchiveBoard />
      ) : isTodo ? (
        <div className="course-board">
          <div className="course-board-head">
            <h2>待办</h2>
          </div>
          <div className="learner-todo-list">
            {todos.length ? (
              todos.map((r) => {
                const meta = [
                  r.planTitle,
                  r.due ? `到期 ${r.due.slice(0, 10)}` : "",
                  r.remind?.kind === "逾期"
                    ? `已逾期 ${Math.abs(r.remind.daysLeft)} 天`
                    : r.remind
                      ? `剩余 ${r.remind.daysLeft} 天`
                      : "",
                  r.blockText || "",
                ]
                  .filter(Boolean)
                  .join(" · ");
                const inner = (
                  <>
                    <span className="learner-todo-head">
                      <StatusTag label={r.taskKind} />
                      <strong>{r.title}</strong>
                      <StatusTag label={r.status} />
                    </span>
                    <span className="learner-todo-meta">{meta}</span>
                  </>
                );
                if (r.dimmed || !r.href) {
                  return (
                    <div className={"learner-todo" + (r.dimmed ? " is-locked" : "")} key={r.id}>
                      {inner}
                    </div>
                  );
                }
                return (
                  <Link className="learner-todo" to={r.href} key={r.id}>
                    {inner}
                  </Link>
                );
              })
            ) : (
              <p className="muted">没有待办</p>
            )}
          </div>
        </div>
      ) : isExam ? (
        <div className="course-board">
          <div className="course-board-head">
            <h2>考试</h2>
            <div className="course-pane-head exam-filter" style={{ padding: 0, margin: 0, border: 0 }}>
              {(
                [
                  ["all", "全部"],
                  ["wait", "待开考"],
                  ["prereq", "未开放"],
                  ["pending", "待考"],
                  ["pass", "已通过"],
                  ["fail", "不及格"],
                  ["miss", "逾期"],
                ] as const
              ).map(([v, lab]) => (
                <label className="filter-opt" key={v}>
                  <input type="radio" name="exf" value={v} checked={exf === v} onChange={() => setExf(v)} /> {lab}
                </label>
              ))}
            </div>
          </div>
          <div className="exam-rows">
            {learnerSessions(data).map((t) => {
              const st = sessionStatus(t);
              const score = examTaskScore(data, t.id);
              const done = examTaskDone(data, t.id);
              const passLine = examPassLine(t);
              const row = t.rows.find((r) => r.name === user.name);
              const pass = examAttemptPassed(row, passLine);
              const n = examQuestionCount(t, data);
              const block = examEnterBlock(data, t, user.name);
              const filterKey = learnerExamFilterKey(data, t, user.name);
              const planTitle = t.tplId ? data.planInstances.find((p) => p.id === t.tplId)?.title : "";
              let sub = n
                ? `${n} 题 · 及格 ${passLine} · ${t.minutes || 20} 分钟`
                : `及格 ${passLine} · ${t.kind === "实训" || t.kind === "实操" ? "培训机房" : (t.minutes || 20) + " 分钟"}`;
              if (planTitle) sub = planTitle + " · " + sub;
              if (block?.type === "prereq") sub = block.text;
              else if (done && score != null && !pass) sub = "点击查看答题情况。";
              let tag = <StatusTag label={st} />;
              if (st === "待开考") tag = <StatusTag label="待开考" />;
              else if (block?.type === "prereq") tag = <StatusTag label="未开放" />;
              else if (row?.status === "不及格" || (done && score != null && !pass) || row?.passed === false)
                tag = <StatusTag label="不及格" />;
              else if (done && pass) tag = <span className="tag tag-ok num">{score} 分</span>;
              else if (st === "已结束" && !done) tag = <StatusTag label="逾期" />;
              else if (!done) tag = <StatusTag label="待考" />;
              else if (done && score != null) tag = <span className={`tag tag-${pass ? "ok" : "warn"} num`}>{score} 分</span>;
              const overdueBlock = st === "已结束" && !done;
              const href =
                block?.type === "prereq" ? examCourseHref(data, block.courseId) : sessionHref(t);
              const confirmEnter = learnerExamNeedsEnterConfirm(st, done, block);
              if (exf !== "all" && exf !== filterKey) return null;
              const inner = (
                <>
                  <span className="tag tag-info">{normalizePaperKind(t.kind)}</span>
                  <span className="exam-row-copy">
                    <strong>{t.title}</strong>
                    <em>{sub}</em>
                  </span>
                  {tag}
                </>
              );
              if (overdueBlock) {
                return (
                  <div className="exam-row is-disabled" key={t.id} aria-disabled title="已逾期，不可再考。请联系管理员延长截止日。">
                    {inner}
                  </div>
                );
              }
              if (confirmEnter) {
                return (
                  <button type="button" className="exam-row" key={t.id} onClick={() => setEnterAsk(t)}>
                    {inner}
                  </button>
                );
              }
              return (
                <Link className="exam-row" to={href} key={t.id}>
                  {inner}
                </Link>
              );
            })}
          </div>
          {enterAsk ? (
            <Modal
              title={isSopOnlyKind(enterAsk.kind) ? "进入考核" : "开始考试"}
              okLabel="开始"
              onClose={() => setEnterAsk(null)}
              onConfirm={() => {
                const href = sessionHref(enterAsk);
                setEnterAsk(null);
                void navigate({ to: href });
              }}
            >
              <p style={{ marginTop: 0 }}>{enterAsk.title}</p>
              <div className="plan-facts" style={{ marginTop: 12 }}>
                <div className="plan-fact">
                  <span className="k">类型</span>
                  <div className="v">{normalizePaperKind(enterAsk.kind)}</div>
                </div>
                <div className="plan-fact">
                  <span className="k">及格线</span>
                  <div className="v">
                    <span className="num">{examPassLine(enterAsk)}</span> 分
                  </div>
                </div>
                {isSopOnlyKind(enterAsk.kind) ? (
                  <div className="plan-fact">
                    <span className="k">形式</span>
                    <div className="v">三维实训考核</div>
                  </div>
                ) : (
                  <>
                    <div className="plan-fact">
                      <span className="k">题量</span>
                      <div className="v">
                        <span className="num">{examQuestionCount(enterAsk, data)}</span> 题
                      </div>
                    </div>
                    <div className="plan-fact">
                      <span className="k">时长</span>
                      <div className="v">
                        <span className="num">{enterAsk.minutes || 20}</span> 分钟
                      </div>
                    </div>
                  </>
                )}
                <div className="plan-fact">
                  <span className="k">考试时间</span>
                  <div className="v">{examWindowLabel(enterAsk)}</div>
                </div>
              </div>
              <p className="muted" style={{ marginBottom: 0 }}>
                {isSopOnlyKind(enterAsk.kind)
                  ? "确认后进入三维考核；未完成全部步骤交卷将记不及格。"
                  : "确认后开始计时，请确保时间充足。"}
              </p>
            </Modal>
          ) : null}
        </div>
      ) : (
        <div className="course-board">
          <div className="course-board-head">
            <h2>课程</h2>
            <input className="field search" placeholder="搜索" aria-label="搜索课程" value={kw} onChange={(e) => setKw(e.target.value)} />
          </div>
          <div className="course-grid">
            {courses.map((c) => {
              const pct = courseProgress(data, c.id);
              const done = Math.round((pct / 100) * c.points);
              const rt = openRetrain(data, user.name, c.id);
              const dueR = learnerObjectRemind(data, user.name, c.id);
              const card = learnerCourseCardMeta(data, user.name, c.id);
              const hint = [card.planHint, card.blockText].filter(Boolean).join(" · ");
              const body = (
                <>
                  <div className="course-cover">
                    <CoverArt id={c.id} />
                    {rt ? (
                      <span className="cover-badge">{retrainLabel(rt)}</span>
                    ) : dueR ? (
                      <span className="cover-badge">{dueR.kind === "逾期" ? "逾期" : "临期"}</span>
                    ) : card.status && card.status !== "未开始" ? (
                      <span className="cover-badge">{card.status}</span>
                    ) : null}
                    <div className="cover-meter">
                      <div className="row">
                        <span>
                          学习进度 {done}/{c.points}
                        </span>
                        <span className="num">{pct}%</span>
                      </div>
                      <div className="progress" aria-hidden="true">
                        <i style={{ width: pct + "%" }} />
                      </div>
                    </div>
                  </div>
                  <h3>{c.title}</h3>
                  <span className="tag tag-info course-card-kind">{c.kind}</span>
                  {hint ? <p>{hint}</p> : null}
                </>
              );
              return (
                <Link className="course-card" to={card.href} key={c.id}>
                  {body}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </AppChrome>
  );
}
