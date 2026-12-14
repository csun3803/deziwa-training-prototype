import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { TheoryExamBody } from "@/components/exam/TheoryExamBody";
import { TheoryExamReview } from "@/components/exam/TheoryExamReview";
import { TheoryExamResultModal } from "@/components/exam/TheoryExamResultModal";
import { TheoryExamNav, TheoryExamShell } from "@/components/exam/TheoryExamShell";
import { StatusTag } from "@/components/common/StatusTag";
import { Modal } from "@/components/common/Modal";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import {
  applyExamFail,
  examTaskDone,
  examFailHint,
  examPassLine,
  examQuestions,
  examRec,
  learnerSessions,
  mirrorTheoryAnswersToRow,
  persistTheoryExamRow,
  pushArchive,
  sessionById,
  sessionStatus,
  syncLearnerScores,
  userOf,
} from "@/lib/domain";
import { syncPlanFromExamSubmit } from "@/lib/training-plan";
import { nowStamp } from "@/lib/clone";
import {
  gradeTheoryExamScore,
  theoryExamSections,
  theoryGradeBreakdown,
  theoryNavMark,
  theoryReviewRows,
  theoryUnansweredCount,
} from "@/lib/theory-exam";

export function ExamPage() {
  const search = useSearch({ strict: false }) as { sid?: string };
  const { data, commit } = useTrainingData();
  const user = useUser();
  const navigate = useNavigate();
  const [left, setLeft] = useState<number | null>(null);
  const [submitAsk, setSubmitAsk] = useState(false);
  const [exitAsk, setExitAsk] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const tick = useRef<number | null>(null);

  const sid = search.sid || "ex-theory-11";
  const ex = data
    ? sessionById(data, sid) ||
        learnerSessions(data).find((x) => x.kind === "理论") ||
        data.sessions.find((x) => x.kind === "理论" && x.tplId)
    : undefined;

  useEffect(() => {
    if (!data || !user || !ex) return;
    const st = sessionStatus(ex);
    const done = examTaskDone(data, ex.id);
    if (st === "已结束" && !done) {
      void navigate({ to: "/learn", search: { tab: "exam" } });
      return;
    }
  }, [data, user, ex, navigate]);

  const doSubmit = useCallback(
    (opts?: { showResult?: boolean }) => {
      if (!data || !ex || !user) return;
      const passLine = examPassLine(ex);
      commit((d) => {
        const r = examRec(d, ex.id);
        const sess = d.sessions.find((x) => x.id === ex.id) || ex;
        const qs = examQuestions(sess, d);
        r.score = gradeTheoryExamScore(qs, r.ans || {});
        r.makeupOpen = false;
        const at = nowStamp();
        persistTheoryExamRow(d, sess, user.name, { score: r.score, ans: r.ans || {}, questions: qs });
        syncPlanFromExamSubmit(d, sess, user.name, r.score, { doneAt: at });
        syncLearnerScores(d);
        pushArchive(d, `${ex.title} ${r.score} 分`);
        if (r.score < passLine) applyExamFail(d, d.sessions.find((x) => x.id === ex.id) || ex, user.name);
      });
      setSubmitAsk(false);
      setExitAsk(false);
      if (opts?.showResult !== false) setResultOpen(true);
      if (tick.current) {
        clearInterval(tick.current);
        tick.current = null;
      }
    },
    [commit, data, ex, user],
  );

  const submitRef = useRef(doSubmit);
  submitRef.current = doSubmit;

  useEffect(() => {
    if (!ex) return;
    const rec = data ? examRec(data, ex.id) : null;
    const submitted = rec && rec.score != null;
    if (submitted) return;
    const minutes = (ex.snapshot && ex.snapshot.minutes) || ex.minutes || 20;
    setLeft(minutes * 60);
    tick.current = window.setInterval(() => {
      setLeft((v) => {
        const n = (v ?? minutes * 60) - 1;
        if (n <= 0) {
          if (tick.current) clearInterval(tick.current);
          submitRef.current();
          return 0;
        }
        return n;
      });
    }, 1000);
    return () => {
      if (tick.current) clearInterval(tick.current);
    };
  }, [ex?.id, data]);

  if (!data || !user || !ex) return null;

  const rec = examRec(data, ex.id);
  const row0 = ex.rows.find((r) => r.name === user.name);
  if (rec.score == null && row0 && row0.score != null) rec.score = row0.score;
  const passLine0 = examPassLine(ex);
  const submitted = rec.score != null || (row0 != null && row0.score != null);
  const st = sessionStatus(ex);
  const questions = examQuestions(ex, data);
  const sections = theoryExamSections(questions);
  const passLine = passLine0;
  const minutes = (ex.snapshot && ex.snapshot.minutes) || ex.minutes || 20;
  const mm = String(Math.floor((left ?? minutes * 60) / 60)).padStart(2, "0");
  const ss = String((left ?? 0) % 60).padStart(2, "0");
  const chromeOpts = submitted
    ? { hideHead: true, noSide: true, back: "/learn?tab=exam", title: ex.title }
    : {
        hideHead: true,
        noSide: true,
        title: ex.title,
        onBack: () => setExitAsk(true),
      };
  const unanswered = theoryUnansweredCount(questions, rec.ans || {});
  const reviewRows = submitted ? theoryReviewRows(questions, rec.ans || {}) : [];
  const ans = rec.ans || {};
  const gradeBreakdown = submitted ? theoryGradeBreakdown(questions, ans) : null;
  const examNav = (
    <TheoryExamNav
      sections={sections}
      markFor={(q) => theoryNavMark(q, ans, submitted)}
    />
  );

  function requestSubmit() {
    if (unanswered > 0) setSubmitAsk(true);
    else doSubmit();
  }

  if (st === "待开考" || (st === "已结束" && !submitted)) {
    const wait = st === "待开考" ? "待开考" : "逾期";
    return (
      <AppChrome opts={{ hideHead: true, noSide: true, back: "/learn?tab=exam", title: ex.title }}>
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
    <AppChrome opts={chromeOpts}>
      <div className="course-focus theory-exam-focus is-learner">
        <TheoryExamShell
          title={ex.title}
          sections={sections}
          aside={examNav}
          meta={
            <>
              {questions.length} 题 · 及格 {passLine}
            </>
          }
          timer={submitted ? null : <span className="num exam-timer theory-exam-timer">{mm}:{ss}</span>}
        >
          {submitted ? (
            <>
              {gradeBreakdown?.hasSubjective ? (
                <p className="theory-exam-score-line page-lead muted">
                  客观 <strong className="num">{gradeBreakdown.objectivePct}</strong> 分 · 简答待批阅 · 档案暂记{" "}
                  <strong className="num">{rec.score}</strong> 分
                  {rec.score! < passLine ? ` · ${examFailHint(ex, data)}` : " · 已写入档案"}
                </p>
              ) : (
                <p className="theory-exam-score-line page-lead">
                  成绩 <strong className="num">{rec.score}</strong>
                  {rec.score! < passLine ? ` · ${examFailHint(ex, data)}` : " · 已写入档案"}
                </p>
              )}
              <TheoryExamReview rows={reviewRows} />
            </>
          ) : (
            <>
              <TheoryExamBody
                sections={sections}
                mode="attempt"
                answers={rec.ans}
                onAnswer={(qid, value) => {
                  commit((d) => {
                    const r = examRec(d, ex.id);
                    if (!r.ans) r.ans = {};
                    r.ans[qid] = value;
                    const u = userOf(d);
                    if (u) mirrorTheoryAnswersToRow(d, ex.id, u.name, r.ans);
                  });
                }}
              />
              <div className="theory-exam-foot">
                <button type="button" className="btn btn-primary" onClick={requestSubmit}>
                  交卷
                </button>
              </div>
            </>
          )}
        </TheoryExamShell>
      </div>
      {submitAsk ? (
        <Modal
          title="确认交卷"
          okLabel="交卷"
          onClose={() => setSubmitAsk(false)}
          onConfirm={() => {
            doSubmit();
            return true;
          }}
        >
          <p>还有 {unanswered} 题未作答，确定交卷？</p>
        </Modal>
      ) : null}
      {exitAsk ? (
        <Modal
          title="离开将自动交卷"
          okLabel="确认交卷并离开"
          onClose={() => setExitAsk(false)}
          onConfirm={() => {
            doSubmit({ showResult: false });
            void navigate({ to: "/learn", search: { tab: "exam" } });
            return true;
          }}
        >
          <p>考试中途退出将按当前作答自动交卷，未作答题不计分。</p>
        </Modal>
      ) : null}
      {submitted && gradeBreakdown ? (
        <TheoryExamResultModal
          open={resultOpen}
          title={ex.title}
          passLine={passLine}
          breakdown={gradeBreakdown}
          onClose={() => setResultOpen(false)}
        />
      ) : null}
    </AppChrome>
  );
}