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
  examRetrainOn,
  examRowCanMakeup,
  examTaskDone,
  examTaskScore,
  learnerCourses,
  learnerSessions,
  maybeFinishRetrain,
  openRetrain,
  retrainLabel,
  sessionHref,
  sessionStatus,
} from "@/lib/domain";

export function LearnPage() {
  const { data, commit } = useTrainingData();
  const user = useUser();
  const search = useSearch({ strict: false }) as { tab?: string };
  const isExam = search.tab === "exam";
  const [kw, setKw] = useState("");
  const [exf, setExf] = useState("all");

  useEffect(() => {
    if (!user) return;
    commit((d) => {
      learnerCourses(d).forEach((c) => maybeFinishRetrain(d, user.name, c.id));
    });
  }, [commit, user]);

  if (!data || !user) return null;

  const courses = learnerCourses(data).filter((c) => !kw || c.title.indexOf(kw) >= 0);

  return (
    <AppChrome opts={{ hideHead: true }}>
      {isExam ? (
        <div className="course-board">
          <div className="course-board-head">
            <h2>考试</h2>
            <div className="course-pane-head exam-filter" style={{ padding: 0, margin: 0, border: 0 }}>
              {[
                ["all", "全部"],
                ["1", "已完成"],
                ["0", "未完成"],
              ].map(([v, lab]) => (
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
              const n = t.snapshot?.questions?.length || 0;
              const block = examEnterBlock(data, t, user.name);
              let sub = n
                ? `${n} 题 · 及格 ${passLine} · ${t.minutes || 20} 分钟`
                : `及格 ${passLine} · ${t.kind === "实训" || t.kind === "实操" ? "培训机房" : (t.minutes || 20) + " 分钟"}`;
              if (block) sub = block.text;
              const row = t.rows.find((r) => r.name === user.name);
              const canMakeup = !block && examRowCanMakeup(t, row, score, passLine, data);
              if (canMakeup) sub = examRetrainOn(t, data) ? "前置课程补学已完成，可补考。" : "可补考。";
              let tag = <StatusTag label={st} />;
              if (block?.type === "retrain") tag = <StatusTag label="补学中" />;
              else if (block?.type === "prereq") tag = <StatusTag label="未开放" />;
              else if (block?.type === "nomakeup") tag = <StatusTag label="不及格" />;
              else if (canMakeup) tag = <StatusTag label="可补考" />;
              else if (st === "已结束") {
                tag = done ? <span className={`tag tag-${pass ? "ok" : "warn"} num`}>{score} 分</span> : <StatusTag label="缺考" />;
              } else if (st === "考试中") {
                tag = done ? <span className={`tag tag-${pass ? "ok" : "warn"} num`}>{score} 分</span> : <StatusTag label="待考" />;
              }
              const canEnter = st !== "待开考" && (!block || block.type === "nomakeup");
              const href = canEnter
                ? sessionHref(t)
                : block?.type === "retrain"
                  ? examCourseHref(data, block.courseId || t.courseId)
                  : block?.type === "prereq"
                    ? examCourseHref(data, block.courseId)
                    : "";
              const finished = (done && !block) || (st === "已结束" && !block);
              if (exf !== "all" && exf !== (finished ? "1" : "0")) return null;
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
              return href ? (
                <Link className="exam-row" to={href} key={t.id}>
                  {inner}
                </Link>
              ) : (
                <div className="exam-row" key={t.id}>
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
              return (
                <Link className="course-card" to={`/course/${c.id}`} key={c.id}>
                  <div className="course-cover">
                    <CoverArt id={c.id} />
                    {rt ? <span className="cover-badge">{retrainLabel(rt)}</span> : null}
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
                  <p>{c.kind}</p>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </AppChrome>
  );
}
