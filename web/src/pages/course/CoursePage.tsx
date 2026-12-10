import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useEffect, useState, type ReactNode } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { Modal } from "@/components/common/Modal";
import { CoverArt } from "@/components/chrome/CoverArt";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import { COURSE_NAV, QUIZ } from "@/data/seed";
import { nowStamp, uniq } from "@/lib/clone";
import { fileKindMark } from "@/lib/format";
import { QuizReviewBlock, type QuizReviewRow } from "@/components/course/QuizReviewBlock";
import {
  ensureLearnerQuizPin,
  gradeQuizAnswers,
  planTitleForCourse,
  quizAnswerMatch,
  quizIsVisibleToLearners,
  resolveLearnerQuiz,
  syntheticPassedQuizReview,
} from "@/lib/course-editor";
import {
  courseLessonDone,
  coursePackOf,
  courseProgress,
  courseQuizDone,
  learnerCourse,
  learnerQuizzes,
  teachQuizzes,
  maybeFinishRetrain,
  openRetrain,
  pushArchive,
  syncPersonObjectProgress,
  quizPassLine,
  retrainsOf,
  toRoute,
} from "@/lib/domain";
import {
  learnerChapterFlatUnits,
  learnerCourseProgressBreakdown,
  learnerLessonOpenHref,
  learnerQuizOpenHref,
  learnerSectionQuizLocked,
  phaseStepsDone,
  sectionBoundQuiz,
} from "@/lib/phase-quiz";
import { isSopPackSim, sopDemo, sopPractice, sopSimFinished } from "@/lib/sop-sim-session";
import {
  courseLastLearnAt,
  courseLearnedMinutes,
  courseLearnStatus,
  formatLearnDuration,
} from "@/lib/learner-learn-record";
import { effectivePracticePassLine, normalizeCourseScoring } from "@/lib/sim-scoring";
import {
  courseFileCanDownload,
  courseFileCanPreview,
  courseFilePreviewHref,
  triggerCourseFileDownload,
  type CoursePackFile,
} from "@/lib/course-files";

export function CoursePage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const search = useSearch({ strict: false }) as { tab?: string; qid?: string };
  const { data, commit } = useTrainingData();
  const user = useUser();
  const navigate = useNavigate();
  const [fileKw, setFileKw] = useState("");
  const [filePreview, setFilePreview] = useState<CoursePackFile | null>(null);
  const [quizMsg, setQuizMsg] = useState("");
  const [answers, setAnswers] = useState<Record<string, number | number[]>>({});
  const [quizReview, setQuizReview] = useState<{ score: number; passed: boolean; rows: QuizReviewRow[] } | null>(null);

  useEffect(() => {
    setQuizMsg("");
    if (!data || !id) return;
    const learner = learnerCourse(data, id);
    if (!search.qid || !learner) {
      setQuizReview(null);
      setAnswers({});
      return;
    }
    const qz = learnerQuizzes(data, learner).find((x) => x.id === search.qid);
    if (!qz || qz.kind === "sim") {
      setQuizReview(null);
      setAnswers({});
      return;
    }
    const passedMark =
      !!(data.session.quizById && data.session.quizById[qz.id]) ||
      (!!((QUIZ as Record<string, unknown>)[id]) && courseQuizDone(data, id) && qz.id.indexOf("-q1") >= 0);
    const rec = data.session.quizRecById?.[qz.id];
    if (passedMark) {
      const syn = rec || syntheticPassedQuizReview(qz);
      setQuizReview({ score: syn.score, passed: syn.passed, rows: syn.rows });
      setAnswers({});
      return;
    }
    setQuizReview(null);
    setAnswers({});
  }, [search.qid, id, data, data?.session.quizById, data?.session.quizRecById]);

  useEffect(() => {
    if (!data || !id) return;
    const teach = data.teachCourses.find((t) => t.id === id);
    const pack = teach?.pack;
    if (!teach || !pack) return;
    commit((d) => {
      const liveQuizzes = teachQuizzes(d, teach).filter(quizIsVisibleToLearners);
      pack.sections.forEach((sec, si) => {
        let raw = sec.quizId ? liveQuizzes.find((q) => q.id === sec.quizId) : undefined;
        if (!raw && sec.phaseId) raw = liveQuizzes.find((q) => q.phaseId === sec.phaseId);
        if (!raw || raw.kind === "sim") return;
        const view = resolveLearnerQuiz(d, raw);
        if (learnerSectionQuizLocked(d, id, teach, pack, si, view)) return;
        ensureLearnerQuizPin(d, raw);
      });
    });
  }, [commit, data, id, data.session.quizById, data.session.courseDone]);

  useEffect(() => {
    if (!data || !id || !search.qid) return;
    const teach = data.teachCourses.find((t) => t.id === id);
    if (!teach) return;
    commit((d) => {
      const raw = teachQuizzes(d, teach).find((x) => x.id === search.qid);
      if (raw) ensureLearnerQuizPin(d, raw);
    });
  }, [commit, data, id, search.qid]);

  useEffect(() => {
    if (!data || !id || !user) return;
    const pct = courseProgress(data, id);
    if (pct <= 0) return;
    commit((d) => {
      maybeFinishRetrain(d, user.name, id);
      if (pct >= 100) d.session.courseDone[id] = true;
      syncPersonObjectProgress(
        d,
        user.name,
        "课程",
        id,
        {
          status: pct >= 100 ? "已完成" : "进行中",
          progress: pct,
          ...(pct >= 100 ? { doneAt: nowStamp() } : {}),
        },
        { onlyOpen: pct < 100 },
      );
    });
  }, [commit, id, user, data.session.quizById, data.session.quizRecById, data.session.pxzPractice, data.session.sim]);

  if (!data) return null;
  const store = data;
  const c = learnerCourse(store, id);
  const pack = coursePackOf(store, id);
  if (!c || !pack) {
    void navigate({ to: "/learn" });
    return null;
  }
  const coursePack = pack;
  const course = c;
  const teachCourse = store.teachCourses.find((t) => t.id === id);

  const view = (COURSE_NAV as Array<{ id: string }>).some((n) => n.id === search.tab) ? search.tab! : "chapters";
  const lessons = coursePack.sections.reduce((n, s) => n + s.lessons.length, 0);
  const doneN = coursePack.sections.reduce((n, s, si) => {
    return (
      n +
      s.lessons.filter((_, li) => {
        let g = 0;
        for (let i = 0; i < si; i++) g += coursePack.sections[i].lessons.length;
        return courseLessonDone(store, id, g + li);
      }).length
    );
  }, 0);
  const pct = Math.round((doneN / lessons) * 100);
  const chapterProgress = learnerCourseProgressBreakdown(store, id);
  const progressDone = chapterProgress?.done ?? doneN;
  const progressTotal = chapterProgress?.total ?? lessons;
  const progressPct = chapterProgress?.pct ?? pct;
  const simTraining = c.kind === "三维实训";
  const simPracticeStarted =
    progressDone > 0 ||
    progressPct > 0 ||
    (isSopPackSim(id) &&
      (!!(sopPractice(store.session, id)?.doneIds?.length || sopPractice(store.session, id)?.finished) ||
        sopSimFinished(store.session, id))) ||
    (id === "liner" && (store.session.sim.step > 1 || !!store.session.sim.done.liner));
  const simDemoHref = isSopPackSim(id) ? `/sim/${id}?mode=demo` : `/sim/${id}`;
  const simPracticeHref = `/sim/${id}`;
  const quizList = learnerQuizzes(store, c);
  const chapterFlat = learnerChapterFlatUnits(store, id);
  const quizFocus = search.qid ? quizList.find((x) => x.id === search.qid) : null;
  const navView = view === "quiz" && !search.qid ? "chapters" : view;
  const chapterSequenceClear = chapterFlat ? chapterFlat.every((u) => u.done) : true;
  const practiceScoring = teachCourse ? normalizeCourseScoring(teachCourse.pack) : null;
  const practicePassLine = practiceScoring ? effectivePracticePassLine(practiceScoring) : null;
  const pxzPractice = isSopPackSim(id) ? sopPractice(store.session, id) : undefined;
  const practiceInProgress =
    !!pxzPractice &&
    ((pxzPractice.doneIds?.length || 0) > 0 ||
      pxzPractice.finished ||
      (pxzPractice.score ?? 100) < (practiceScoring?.initialScore ?? 100));
  const practiceBelowPassLine =
    simTraining && practicePassLine != null && practiceInProgress && (pxzPractice?.score ?? 100) < practicePassLine;

  function lessonSeqLocked(g: number) {
    const unit = chapterFlat?.find((u) => u.kind === "step" && u.g === g);
    return unit?.locked ?? (chapterFlat != null);
  }

  function quizSeqLocked(quizId: string) {
    const unit = chapterFlat?.find((u) => u.kind === "quiz" && u.id === quizId);
    return unit?.locked ?? (chapterFlat != null);
  }

  function quizDoneOf(qz: (typeof quizList)[number]) {
    return qz.kind === "sim"
      ? id === "liner" && store.session.sim.done.liner
      : !!(store.session.quizById && store.session.quizById[qz.id]) ||
          (!!((QUIZ as Record<string, unknown>)[id]) && courseQuizDone(store, id) && qz.id.indexOf("-q1") >= 0);
  }

  function renderSectionQuiz(si: number, section: (typeof coursePack.sections)[number]) {
    const qz = sectionBoundQuiz(teachCourse, section, quizList);
    if (!qz) return null;
    const done = quizDoneOf(qz);
    const locked =
      learnerSectionQuizLocked(store, id, teachCourse, coursePack, si, qz) || (!done && quizSeqLocked(qz.id));
    if (qz.kind === "sim") {
      if (locked) {
        return (
          <div className="cat-lesson cat-lesson--quiz is-locked" key={`quiz-${qz.id}`} aria-disabled>
            <svg className="cat-lock" viewBox="0 0 16 16" aria-hidden="true">
              <rect x="3.5" y="7.5" width="9" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="M5.5 7.5V5.2a2.5 2.5 0 0 1 5 0v2.3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span className="cat-quiz-mark">测</span>
            <strong>{qz.title}</strong>
            <span className="tag tag-mute" style={{ marginLeft: "auto" }}>
              完成本阶段后开放
            </span>
          </div>
        );
      }
      return (
        <Link className={`cat-lesson cat-lesson--quiz${done ? " is-done" : ""}`} to={toRoute(`/sim/${id}`)} key={`quiz-${qz.id}`}>
          <span className="cat-quiz-mark">测</span>
          <strong>{qz.title}</strong>
          <span className="tag tag-mute" style={{ marginLeft: "auto" }}>
            三维练习
          </span>
        </Link>
      );
    }
    if (locked) {
      return (
        <div className="cat-lesson cat-lesson--quiz is-locked" key={`quiz-${qz.id}`} aria-disabled>
          <svg className="cat-lock" viewBox="0 0 16 16" aria-hidden="true">
            <rect x="3.5" y="7.5" width="9" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M5.5 7.5V5.2a2.5 2.5 0 0 1 5 0v2.3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span className="cat-quiz-mark">测</span>
          <strong>{qz.title}</strong>
          <span className="tag tag-mute" style={{ marginLeft: "auto" }}>
            完成本阶段后开放
          </span>
        </div>
      );
    }
    const pxzPhaseDemoHref =
      isSopPackSim(id) && qz.phaseId
        ? toRoute(
            `/sim/${id}?mode=demo&step=${encodeURIComponent(
              coursePack.sections[si]?.lessons[coursePack.sections[si]!.lessons.length - 1]?.stepId || "S01",
            )}`,
          )
        : null;
    return (
      <Link
        className={`cat-lesson cat-lesson--quiz${done ? " is-done" : ""}`}
        to={done || !pxzPhaseDemoHref ? learnerQuizOpenHref(id, qz.id, done) : pxzPhaseDemoHref}
        key={`quiz-${qz.id}`}
      >
        <span className="cat-quiz-mark">测</span>
        <strong>{qz.title}</strong>
        {done ? (
          <span style={{ marginLeft: "auto" }}>
            <StatusTag label="已完成" />
          </span>
        ) : null}
      </Link>
    );
  }

  const quizItems =
    quizFocus && quizFocus.kind !== "sim"
      ? quizFocus.questions.map((e, i) => ({
          id: quizFocus.id + "-i" + i,
          q: e.q,
          type: e.type,
          options:
            e.options?.length
              ? e.options
              : e.type === "判断"
                ? ["是", "否"]
                : ["选项 A", "选项 B", "选项 C", "选项 D"],
          a:
            e.type === "多选"
              ? Array.isArray(e.a)
                ? e.a
                : []
              : typeof e.a === "number"
                ? e.a
                : 0,
        }))
      : [];

  const quizDone = quizFocus ? quizDoneOf(quizFocus) : false;

  const quizPass = quizFocus && quizFocus.kind !== "sim" ? quizFocus.pass : quizPassLine(data);

  function submitQuiz() {
    if (!quizFocus) return;
    const questions = quizFocus.questions || [];
    const keyOf = (_: (typeof questions)[number], i: number) => quizFocus.id + "-i" + i;
    for (let i = 0; i < questions.length; i++) {
      const ans = answers[keyOf(questions[i], i)];
      const item = questions[i];
      if (item.type === "多选") {
        if (!Array.isArray(ans) || !ans.length) {
          setQuizMsg("请完成全部题目后再提交。");
          return;
        }
      } else if (ans == null) {
        setQuizMsg("请完成全部题目后再提交。");
        return;
      }
    }
    const graded = gradeQuizAnswers(questions, answers, keyOf);
    const correct = graded.filter((r) => r.ok).length;
    const score = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    const passed = score >= quizPass;
    const rows: QuizReviewRow[] = graded.map((r) => ({ item: r.item, ok: r.ok, ans: r.ans }));
    setQuizReview({ score, passed, rows });
    setQuizMsg("");
    if (!passed) return;
    commit((d) => {
      d.session.quizRecById = {
        ...(d.session.quizRecById || {}),
        [quizFocus.id]: { score, passed, rows },
      };
      d.session.quizById[quizFocus.id] = true;
      if ((QUIZ as Record<string, unknown>)[id]) d.session.quiz[id] = true;
      if (user) {
        maybeFinishRetrain(d, user.name, id);
        if (courseProgress(d, id) >= 100) {
          syncPersonObjectProgress(d, user.name, "课程", id, {
            status: "已完成",
            progress: 100,
            doneAt: nowStamp(),
          });
        }
      }
      pushArchive(d, "完成《" + course.title + "》随堂测试 " + score + " 分");
    });
  }

  let pane: ReactNode = null;
  if (view === "chapters") {
    pane = (
      <>
        <div className="course-pane-head">
          <span className="pane-dot" />
          <span>
            已完成任务点：
            <b className="num">
              {progressDone}/{progressTotal}
            </b>
          </span>
          <div className="course-pane-progress-inline">
            <div
              className="pane-bar"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="课程进度"
            >
              <i style={{ width: `${progressPct}%` }} />
            </div>
            <span className="course-pane-progress-meta num" aria-live="polite">
              {progressPct}%
              {practiceBelowPassLine ? <StatusTag label="未达标" /> : null}
            </span>
          </div>
        </div>
        {simTraining ? (
          <section className="course-sim-cta" aria-label="实训入口">
            <div className="course-sim-cta-copy">
              <strong>三维实训</strong>
              <p className="muted">演示学习推进学习进度；完成学习且练习达标后结课。</p>
            </div>
            <div className="course-sim-cta-btns">
              <Link className="btn" to={simDemoHref}>
                演示学习
              </Link>
              <Link className="btn btn-primary" to={simPracticeHref}>
                {simPracticeStarted ? "继续练习" : "开始练习"}
              </Link>
            </div>
          </section>
        ) : null}
        <p className="pane-label">目录</p>
        <div id="chapter-list">
          {coursePack.sections.map((s, si) => (
            <details className="cat-group" open key={s.title}>
              <summary className="cat-head">
                <span className="cat-no num">{si + 1}</span>
                <b>{s.title}</b>
              </summary>
              <div className="cat-body">
                {s.lessons.map((les, li) => {
                  let g = 0;
                  for (let i = 0; i < si; i++) g += coursePack.sections[i].lessons.length;
                  const globalIdx = g + li;
                  const done = courseLessonDone(data, id, globalIdx);
                  let locked = false;
                  if (!simTraining) {
                    locked = lessonSeqLocked(globalIdx);
                    if (!done && id === "liner" && globalIdx + 1 > data.session.sim.step) locked = true;
                  }
                  const rowClass = `cat-lesson${locked ? " is-locked" : ""}${done ? " is-done" : ""}`;
                  const rowInner = (
                    <>
                      <svg className="cat-lock" viewBox="0 0 16 16" aria-hidden="true">
                        <rect x="3.5" y="7.5" width="9" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                        <path d="M5.5 7.5V5.2a2.5 2.5 0 0 1 5 0v2.3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                      </svg>
                      <span className="num">{les.no}</span>
                      <strong>{les.title}</strong>
                    </>
                  );
                  if (locked) {
                    return (
                      <div className={rowClass} key={les.no} aria-disabled>
                        {rowInner}
                      </div>
                    );
                  }
                  return (
                    <Link className={rowClass} to={learnerLessonOpenHref(id, les, done)} key={les.no}>
                      {rowInner}
                    </Link>
                  );
                })}
                {renderSectionQuiz(si, s)}
              </div>
            </details>
          ))}
          {(() => {
            const bound = new Set(
              coursePack.sections
                .map((s, si) => sectionBoundQuiz(teachCourse, s, quizList)?.id)
                .filter(Boolean) as string[],
            );
            const orphans = quizList.filter((q) => q.kind !== "sim" && !bound.has(q.id));
            if (!orphans.length) return null;
            return (
              <div className="cat-group cat-group--flat" style={{ marginTop: 12 }}>
                <p className="pane-label">其他随堂测</p>
                <div className="cat-body">
                  {orphans.map((qz) => {
                    const done = quizDoneOf(qz);
                    const locked = !chapterSequenceClear && !done;
                    const rowClass = `cat-lesson cat-lesson--quiz${locked ? " is-locked" : ""}${done ? " is-done" : ""}`;
                    if (locked) {
                      return (
                        <div className={rowClass} key={qz.id} aria-disabled>
                          <svg className="cat-lock" viewBox="0 0 16 16" aria-hidden="true">
                            <rect x="3.5" y="7.5" width="9" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                            <path
                              d="M5.5 7.5V5.2a2.5 2.5 0 0 1 5 0v2.3"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className="cat-quiz-mark">测</span>
                          <strong>{qz.title}</strong>
                          <span className="tag tag-mute" style={{ marginLeft: "auto" }}>
                            完成章节后开放
                          </span>
                        </div>
                      );
                    }
                    return (
                      <Link
                        className={rowClass}
                        key={qz.id}
                        to={learnerQuizOpenHref(id, qz.id, done)}
                      >
                        <span className="cat-quiz-mark">测</span>
                        <strong>{qz.title}</strong>
                        {done ? (
                          <span style={{ marginLeft: "auto" }}>
                            <StatusTag label="已完成" />
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </>
    );
  } else if (view === "quiz") {
    const pxzDoneIds = sopDemo(data.session, id)?.doneIds || [];
    const pxzFinished = sopSimFinished(data.session, id);
    const quizSi =
      quizFocus != null
        ? coursePack.sections.findIndex((s) => sectionBoundQuiz(teachCourse, s, quizList)?.id === quizFocus.id)
        : -1;
    const focusLocked = Boolean(
      quizFocus &&
        !quizDoneOf(quizFocus) &&
        (quizSeqLocked(quizFocus.id) ||
          (quizSi >= 0
            ? learnerSectionQuizLocked(store, id, teachCourse, coursePack, quizSi, quizFocus)
            : !chapterSequenceClear) ||
          (isSopPackSim(id) &&
            quizFocus.kind !== "sim" &&
            !!quizFocus.phaseId &&
            !pxzFinished &&
            !phaseStepsDone(pxzDoneIds, quizFocus.phaseId, teachCourse))),
    );
    if (focusLocked) {
      pane = (
        <>
          <p className="page-lead">该随堂测在演示学习中、对应阶段全部步骤完成后出现（阶段要点复习）。</p>
          <p>
            <Link className="btn btn-primary" to={simDemoHref}>
              继续演示学习
            </Link>
          </p>
        </>
      );
    } else if (quizFocus) {
      if (quizFocus.kind === "sim") {
        pane = (
          <>
            <p className="page-lead">在三维训练中完成本章随堂练习，不计入正式考试成绩。</p>
            <p>
              <Link className="btn btn-primary" to={`/sim/${id}`}>
                进入三维训练
              </Link>
            </p>
          </>
        );
      } else if (quizDone || quizReview) {
        const review = quizReview || (quizFocus ? syntheticPassedQuizReview(quizFocus) : null);
        pane = review ? (
          <>
            <div className="course-pane-head">
              <Link className="btn-back" to={`/course/${id}`}>
                返回章节
              </Link>
              <span>{quizFocus?.title}</span>
            </div>
            <p className="page-lead">
              得分 <span className="num">{review.score}</span> 分（及格 {quizPass}）
              {review.passed ? (
                <>
                  {" "}
                  <StatusTag label="已通过" />
                </>
              ) : (
                <>
                  {" "}
                  <StatusTag label="未通过" />
                </>
              )}
            </p>
            <QuizReviewBlock rows={review.rows} />
            {quizDone ? (
              <p className="muted" style={{ marginTop: 12 }}>
                已记入学习进度。
              </p>
            ) : (
              <button
                type="button"
                className="btn"
                style={{ marginTop: 12 }}
                onClick={() => {
                  setQuizReview(null);
                  setAnswers({});
                  setQuizMsg("");
                }}
              >
                重新作答
              </button>
            )}
          </>
        ) : null;
      } else {
        pane = (
          <>
            {quizReview ? (
              <>
                <p className="page-lead">
                  得分 <span className="num">{quizReview.score}</span> 分（及格 {quizPass}）
                  {quizReview.passed ? (
                    <>
                      {" "}
                      <StatusTag label="已通过" />
                    </>
                  ) : (
                    <>
                      {" "}
                      <StatusTag label="未通过" />
                    </>
                  )}
                </p>
                <QuizReviewBlock rows={quizReview.rows} />
                {!quizReview.passed ? (
                  <button
                    type="button"
                    className="btn"
                    style={{ marginTop: 12 }}
                    onClick={() => {
                      setQuizReview(null);
                      setAnswers({});
                      setQuizMsg("");
                    }}
                  >
                    重新作答
                  </button>
                ) : null}
              </>
            ) : (
              <>
                {quizItems.map((item, i) => (
                  <div className="quiz-item" key={item.id}>
                    <p>
                      {i + 1}. {item.q}
                    </p>
                    {item.options.map((o, j) => {
                      const picked = answers[item.id];
                      return item.type === "多选" ? (
                        <label key={o + j}>
                          <input
                            type="checkbox"
                            disabled={quizDone}
                            checked={Array.isArray(picked) && picked.indexOf(j) >= 0}
                            onChange={() =>
                              setAnswers((prev) => {
                                const raw = prev[item.id];
                                const cur = Array.isArray(raw) ? raw.slice() : [];
                                const at = cur.indexOf(j);
                                if (at >= 0) cur.splice(at, 1);
                                else cur.push(j);
                                return { ...prev, [item.id]: cur.sort((a: number, b: number) => a - b) };
                              })
                            }
                          />
                          {o}
                        </label>
                      ) : (
                        <label key={o + j}>
                          <input
                            type="radio"
                            name={item.id}
                            value={j}
                            disabled={quizDone}
                            checked={picked === j}
                            onChange={() => setAnswers((prev) => ({ ...prev, [item.id]: j }))}
                          />
                          {o}
                        </label>
                      );
                    })}
                  </div>
                ))}
                <p className="page-lead muted" style={{ marginBottom: 8 }}>
                  共 {quizItems.length} 题 · 及格线 <span className="num">{quizPass}</span> 分
                </p>
                <button type="button" className="btn btn-primary" onClick={submitQuiz}>
                  提交
                </button>
                <p className="page-lead">{quizMsg}</p>
              </>
            )}
          </>
        );
      }
    } else {
      pane = (
        <p className="muted">
          请从
          <Link to={`/course/${id}`}>章节目录</Link>
          中进入对应阶段的随堂测。
        </p>
      );
    }
  } else if (view === "files") {
    pane = (
      <>
        <div className="course-pane-head">
          <span>全部文件</span>
          <span className="muted-count">当前共 {coursePack.files.length} 个</span>
          <input className="field search" placeholder="搜索" value={fileKw} onChange={(e) => setFileKw(e.target.value)} />
        </div>
        <div className="table-wrap file-table">
          <table>
            <thead>
              <tr>
                <th>文件名</th>
                <th>大小</th>
                <th>创建者</th>
                <th>创建日期</th>
                <th className="col-act">操作</th>
              </tr>
            </thead>
            <tbody>
              {coursePack.files
                .filter((f) => !fileKw || f.name.indexOf(fileKw) >= 0)
                .map((f) => (
                  <tr key={f.name}>
                    <td>
                      <span className={`file-kind is-${f.kind}`}>{fileKindMark(f.kind)}</span>
                      <span>{f.name}</span>
                    </td>
                    <td className="num">{f.size}</td>
                    <td>{f.by}</td>
                    <td className="num">{f.date}</td>
                    <td className="col-act">
                      {courseFileCanPreview(f) ? (
                        <button type="button" className="btn-link" onClick={() => setFilePreview(f)}>
                          查看
                        </button>
                      ) : (
                        <span className="muted">—</span>
                      )}
                      {courseFileCanDownload(f) ? (
                        <>
                          {" "}
                          <button type="button" className="btn-link" onClick={() => triggerCourseFileDownload(id, f)}>
                            下载
                          </button>
                        </>
                      ) : null}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {filePreview ? (
          <Modal
            title={filePreview.name}
            okLabel="关闭"
            wide
            extraClass="modal-form modal-file-preview"
            onClose={() => setFilePreview(null)}
          >
            <iframe
              title={filePreview.name}
              src={courseFilePreviewHref(id, filePreview)}
              style={{ width: "100%", height: "min(70vh, 640px)", border: "0", borderRadius: 8 }}
            />
          </Modal>
        ) : null}
      </>
    );
  } else {
    const breakdown = chapterProgress;
    const ringPct = breakdown?.pct ?? courseProgress(data, id);
    const recordStatus = courseLearnStatus(ringPct);
    const planTasks = user
      ? data.personTasks.filter((t) => t.person === user.name && t.type === "课程" && t.objectId === id)
      : [];
    const lastLearn = user ? courseLastLearnAt(data, user.name, id) : "";
    const learnedMin = courseLearnedMinutes(data, id, ringPct, teachCourse?.hours || c.hours);

    const all = user ? retrainsOf(data, user.name).filter((r) => r.courseId === id) : [];
    const open = user ? openRetrain(data, user.name, id) : null;
    pane = (
      <>
        <div className="course-pane-head">
          <span>学习记录</span>
        </div>
        <section className="record-progress-hero">
          <div className="record-progress-top">
            <div>
              <p className="record-progress-kicker">课程进度</p>
              <div className="record-progress-meta">
                <StatusTag label={recordStatus} />
                {breakdown ? (
                  <span className="num record-progress-count">
                    {breakdown.done}
                    <small> / {breakdown.total} 项</small>
                    <span className="record-progress-pct">{ringPct}%</span>
                  </span>
                ) : (
                  <span className="num record-progress-pct-only">{ringPct}%</span>
                )}
              </div>
            </div>
          </div>
          <div className="progress record-progress-bar" role="progressbar" aria-valuenow={ringPct} aria-valuemin={0} aria-valuemax={100}>
            <i style={{ width: `${ringPct}%` }} />
          </div>
          <p className="record-progress-hint">含章节步骤与章末随堂测；细项见左侧章节目录</p>
        </section>

        <div className="record-stack">
          <section className="record-card">
            <h3>学习时长</h3>
            <dl className="meta-list meta-list--plan">
              <dt>额定学时</dt>
              <dd className="num">{teachCourse?.hours || c.hours || "—"}</dd>
              <dt>累计学习</dt>
              <dd className="num">{formatLearnDuration(learnedMin)}</dd>
              <dt>最近学习</dt>
              <dd className="num">{lastLearn || "—"}</dd>
            </dl>
          </section>

          {planTasks.length ? (
            <section className="record-card">
              <h3>培训任务</h3>
              {uniq(planTasks.map((t) => t.planId)).map((planId, pi) => {
                const rows = planTasks.filter((t) => t.planId === planId);
                const roll = rows.reduce((best, t) => (t.progress > best.progress ? t : best), rows[0]!);
                return (
                  <dl key={planId} className={`meta-list meta-list--plan${pi ? " record-plan-gap" : ""}`}>
                    <dt>计划</dt>
                    <dd>{planTitleForCourse(data, planId)}</dd>
                    <dt>状态</dt>
                    <dd>
                      <StatusTag label={roll.status} />
                    </dd>
                    <dt>截止</dt>
                    <dd className="num">{roll.due || "—"}</dd>
                  </dl>
                );
              })}
            </section>
          ) : null}

          {open || all.length ? (
            <section className="record-card">
              <h3>补学轮次</h3>
              <div className="task-row task-row--status">
                <span>初学</span>
                <StatusTag label="已完成" />
              </div>
              {all.map((r) => (
                <div className="task-row task-row--status" key={r.id}>
                  <span>
                    补学第{r.round}轮{(r.reasons || []).length ? " · " + r.reasons.join("、") : ""}
                  </span>
                  <StatusTag label={r.status === "复训中" ? "进行中" : "已完成"} />
                </div>
              ))}
            </section>
          ) : null}

        </div>
      </>
    );
  }

  const quizTaking = Boolean(quizFocus && navView === "quiz" && !quizDone);

  const nav = (COURSE_NAV as Array<{ id: string; name: string }>).map((n) => (
    <Link
      key={n.id}
      className={`course-nav-item${n.id === navView ? " is-active" : ""}`}
      to={n.id === "chapters" ? `/course/${id}` : `/course/${id}?tab=${n.id}`}
    >
      <span>{n.name}</span>
    </Link>
  ));

  return (
    <AppChrome opts={{ hideHead: true, noSide: true, back: "/learn", title: c.title }}>
      <div className={`course-room${quizTaking ? " course-room--quiz-focus" : ""}`}>
        <aside className={`course-side${quizTaking ? " course-side--quiz" : ""}`}>
          {quizTaking ? (
            <>
              <Link className="btn-back" to={`/course/${id}`}>
                返回章节
              </Link>
              <div className="quiz-side-body">
                <p className="quiz-side-kicker">{c.kind}</p>
                <strong className="quiz-side-title">{quizFocus.title}</strong>
                <dl className="quiz-side-meta">
                  <dt>类型</dt>
                  <dd>{quizFocus.kind === "sim" ? "三维练习" : "理论测试"}</dd>
                  <dt>题量</dt>
                  <dd className="num">{quizFocus.kind === "sim" ? "—" : quizFocus.questions.length || "—"}</dd>
                  <dt>及格</dt>
                  <dd className="num">{quizFocus.kind === "sim" ? "—" : quizPass}</dd>
                  <dt>时长</dt>
                  <dd>{quizFocus.minutes > 0 ? <span className="num">{quizFocus.minutes} 分钟</span> : "不限时"}</dd>
                  <dt>进度</dt>
                  <dd>
                    <StatusTag label={quizDone ? "已完成" : "未完成"} />
                  </dd>
                </dl>
              </div>
            </>
          ) : (
            <>
              <div className="course-cover-sm">
                <CoverArt id={c.id} />
              </div>
              <div className="course-side-meta">
                <strong>{c.title}</strong>
                <em>
                  {c.kind} · {coursePack.code}
                </em>
              </div>
              <nav className="course-side-nav" aria-label="课程栏目">
                {nav}
              </nav>
            </>
          )}
        </aside>
        <div className="course-pane">{pane}</div>
      </div>
    </AppChrome>
  );
}
