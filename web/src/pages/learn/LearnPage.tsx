import { useSearch } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useEffect, useState } from "react";
import { CoverArt } from "@/components/chrome/CoverArt";
import { AppChrome } from "@/components/chrome/AppChrome";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import {
  courseProgress,
  examCourseHref,
  examEnterBlock,
  examPassLine,
  examRowCanMakeup,
  examTaskDone,
  examQuestionCount,
  examTaskScore,
  learnerCourses,
  learnerExamFilterKey,
  learnerSessions,
  maybeFinishRetrain,
  openRetrain,
  retrainLabel,
  sessionHref,
  sessionStatus,
} from "@/lib/domain";
import { learnerCourseCardMeta, learnerPlanOpenTodos } from "@/lib/learner-plan-access";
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
  const [exf, setExf] = useState<"all" | "wait" | "prereq" | "pending" | "makeup" | "pass" | "fail" | "miss">("all");

  useEffect(() => {
    if (!user) return;
    commit((d) => {
      learnerCourses(d).forEach((c) => maybeFinishRetrain(d, user.name, c.id));
    });
  }, [commit, user]);

  if (!data || !user) return null;

  const courses = learnerCourses(data).filter((c) => !kw || c.title.indexOf(kw) >= 0);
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
                  ["makeup", "可补考"],
                  ["pass", "已通过"],
                  ["fail", "不及格"],
                  ["miss", "缺考"],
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
              const pass = score != null && score >= passLine;
              const n = examQuestionCount(t, data);
              const block = examEnterBlock(data, t, user.name);
              const filterKey = learnerExamFilterKey(data, t, user.name);
              const planTitle = t.tplId ? data.planInstances.find((p) => p.id === t.tplId)?.title : "";
              const locked = st === "待开考";
              let sub = n
                ? `${n} 题 · 及格 ${passLine} · ${t.minutes || 20} 分钟`
                : `及格 ${passLine} · ${t.kind === "实训" || t.kind === "实操" ? "培训机房" : (t.minutes || 20) + " 分钟"}`;
              if (planTitle) sub = planTitle + " · " + sub;
              if (block?.type === "prereq") sub = block.text;
              else if (block?.type === "nomakeup") sub = "点击查看答题情况。";
              else if (filterKey === "makeup") sub = "可补考。";
              const row = t.rows.find((r) => r.name === user.name);
              const canMakeup = !block && examRowCanMakeup(t, row, score, passLine, data);
              let tag = <StatusTag label={st} />;
              if (st === "待开考") tag = <StatusTag label="待开考" />;
              else if (block?.type === "prereq") tag = <StatusTag label="未开放" />;
              else if (canMakeup) tag = <StatusTag label="可补考" />;
              else if (block?.type === "nomakeup" || (done && score != null && !pass)) tag = <StatusTag label="不及格" />;
              else if (done && pass) tag = <span className="tag tag-ok num">{score} 分</span>;
              else if (st === "已结束" && !done) tag = <StatusTag label="缺考" />;
              else if (!done) tag = <StatusTag label="待考" />;
              else if (done && score != null) tag = <span className={`tag tag-${pass ? "ok" : "warn"} num`}>{score} 分</span>;
              const href =
                st === "待开考"
                  ? ""
                  : block?.type === "prereq"
                    ? examCourseHref(data, block.courseId)
                    : sessionHref(t);
              if (exf !== "all" && exf !== filterKey) return null;
              const inner = (
                <>
                  <span className="tag tag-info">{t.kind}</span>
                  <span className="exam-row-copy">
                    <strong>{t.title}</strong>
                    <em>{sub}</em>
                  </span>
                  {tag}
                </>
              );
              const rowClass = "exam-row" + (locked ? " is-locked" : "");
              return href ? (
                <Link className={rowClass} to={href} key={t.id}>
                  {inner}
                </Link>
              ) : (
                <div className={rowClass} key={t.id}>
                  {inner}
                </div>
              );
            })}
          </div>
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
                  <p>{hint || c.kind}</p>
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
