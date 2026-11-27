import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import {
  applyExamFail,
  examCourseHref,
  examEnterBlock,
  examFailHint,
  examPassLine,
  examQuestions,
  examRec,
  examRowCanMakeup,
  pushArchive,
  sessionById,
  sessionStatus,
  syncLearnerScores,
} from "@/lib/domain";
import { applyPaperScoreForPlan } from "@/lib/training-plan";
import { nowStamp } from "@/lib/clone";

export function ExamPage() {
  const search = useSearch({ strict: false }) as { sid?: string };
  const { data, commit } = useTrainingData();
  const user = useUser();
  const navigate = useNavigate();
  const [left, setLeft] = useState<number | null>(null);
  const tick = useRef<number | null>(null);

  const sid = search.sid || "ex-theory-11";
  const ex = data ? sessionById(data, sid) || sessionById(data, "ex-theory-11") || data.sessions.find((x) => x.kind === "理论") : undefined;

  useEffect(() => {
    if (!data || !user || !ex) return;
    const block = examEnterBlock(data, ex, user.name);
    if (block?.type === "retrain") {
      void navigate({ to: examCourseHref(data, block.courseId || block.rt.courseId) });
      return;
    }
    if (block?.type === "prereq") {
      void navigate({ to: examCourseHref(data, block.courseId) });
    }
  }, [data, user, ex, navigate]);

  useEffect(() => {
    if (!data || !ex) return;
    const rec = examRec(data, ex.id);
    const submitted = rec.score != null && !rec.makeupOpen;
    if (submitted) return;
    const minutes = (ex.snapshot && ex.snapshot.minutes) || ex.minutes || 20;
    setLeft(minutes * 60);
    tick.current = window.setInterval(() => {
      setLeft((v) => {
        const n = (v ?? minutes * 60) - 1;
        if (n <= 0) {
          if (tick.current) clearInterval(tick.current);
          submit();
          return 0;
        }
        return n;
      });
    }, 1000);
    return () => {
      if (tick.current) clearInterval(tick.current);
    };
  }, [ex?.id]);

  if (!data || !user || !ex) return null;

  const rec = examRec(data, ex.id);
  const row0 = ex.rows.find((r) => r.name === user.name);
  if (ex.id === "ex-theory-11" && rec.score == null && data.session.examScore != null) rec.score = data.session.examScore;
  if (rec.score == null && row0 && row0.score != null) rec.score = row0.score;
  const passLine0 = examPassLine(ex);
  const canMakeup = examRowCanMakeup(ex, row0, rec.score, passLine0, data);
  if (canMakeup && !rec.makeupOpen) {
    rec.ans = {};
    rec.makeupOpen = true;
  }
  const submitted = rec.score != null && !rec.makeupOpen;
  const st = sessionStatus(ex);
  const questions = examQuestions(ex);
  const passLine = passLine0;
  const minutes = (ex.snapshot && ex.snapshot.minutes) || ex.minutes || 20;
  const mm = String(Math.floor((left ?? minutes * 60) / 60)).padStart(2, "0");
  const ss = String((left ?? 0) % 60).padStart(2, "0");
  const opts = { hideHead: true, noSide: true, back: "/learn?tab=exam", title: ex.title };

  function submit() {
    if (!data || !ex) return;
    commit((d) => {
      const r = examRec(d, ex.id);
      const qs = examQuestions(ex);
      let ok = 0;
      qs.forEach((item) => {
        if (Number(r.ans[item.id]) === item.a) ok += 1;
      });
      r.score = qs.length ? Math.round((ok / qs.length) * 100) : 0;
      r.makeupOpen = false;
      if (ex.id === "ex-theory-11") d.session.examScore = r.score;
      const row = d.sessions.find((x) => x.id === ex.id)?.rows.find((x) => x.name === user!.name);
      if (row) {
        row.score = r.score;
        row.submittedAt = nowStamp();
        if (row.status === "未考" || row.status === "未开考" || row.status === "缺考") row.status = "已交卷";
        row.attemptsUsed = (row.attemptsUsed || 0) + 1;
      }
      if (ex.paperId && ex.tplId && user) {
        applyPaperScoreForPlan(d, user.name, ex.tplId, ex.paperId, r.score, {
          doneAt: nowStamp(),
          scoreRef: ex.id,
        });
      }
      syncLearnerScores(d);
      pushArchive(d, ex.title + " " + r.score + " 分");
      if (r.score < passLine) applyExamFail(d, d.sessions.find((x) => x.id === ex.id) || ex, user!.name);
    });
  }

  if (st === "待开考" || (st === "已结束" && !submitted)) {
    const wait = st === "待开考" ? "待开考" : "缺考";
    return (
      <AppChrome opts={opts}>
        <div className="course-focus">
          <div className="page-head">
            <div>
              <h2 className="course-focus-title">{ex.title}</h2>
              <p className="page-lead" style={{ margin: 0 }}>
                {ex.start || ex.when} — {ex.end || ""}
              </p>
            </div>
            <StatusTag label={wait} />
          </div>
        </div>
      </AppChrome>
    );
  }

  return (
    <AppChrome opts={opts}>
      <div className="course-focus">
        <div className="page-head">
          <div>
            <h2 className="course-focus-title">{ex.title}</h2>
            <p className="page-lead" style={{ margin: 0 }}>
              {questions.length} 题 · 及格 {passLine}
              {rec.makeupOpen ? " · 补考" : ""}
            </p>
          </div>
          {submitted ? null : <span className="num exam-timer">{mm}:{ss}</span>}
        </div>
        <div className="panel">
          <div className="panel-body">
            {questions.map((item, i) => (
              <div className="exam-q" key={item.id}>
                <h3>
                  {i + 1}. {item.q}
                </h3>
                {(item.options || ["是", "否"]).map((o, j) => (
                  <label key={o}>
                    <input
                      type="radio"
                      name={"e" + item.id}
                      value={j}
                      disabled={submitted}
                      checked={Number(rec.ans[item.id]) === j}
                      onChange={() =>
                        commit((d) => {
                          examRec(d, ex.id).ans[item.id] = j;
                        })
                      }
                    />
                    {o}
                  </label>
                ))}
              </div>
            ))}
            {submitted ? (
              <p className="page-lead">
                成绩 <strong className="num">{rec.score}</strong>。{rec.score! < passLine ? examFailHint(ex, data) : "已写入档案。"}
              </p>
            ) : (
              <button type="button" className="btn btn-primary" onClick={submit}>
                交卷
              </button>
            )}
          </div>
        </div>
      </div>
    </AppChrome>
  );
}
