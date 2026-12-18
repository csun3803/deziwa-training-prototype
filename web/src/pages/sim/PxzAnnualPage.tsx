import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { Modal } from "@/components/common/Modal";
import { AppChrome } from "@/components/chrome/AppChrome";
import { QuizReviewBlock, type QuizReviewRow } from "@/components/course/QuizReviewBlock";
import { CrusherCanvas } from "@/components/sim/CrusherCanvas";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import {
  PXZ_COURSE_TITLE,
  PXZ_STEPS,
  currentOpGuide,
  emptyPxzPractice,
  pxzModeLabel,
  pxzNo,
  pxzPickLabel,
  type PxzMode,
  type PxzPracticeSess,
  type PxzQuiz,
  type PxzStep,
} from "@/data/pxzAnnual";
import {
  coursePhases,
  learnerChapterFlatUnits,
  learnerCourseProgressBreakdown,
  phaseQuizOf,
  phaseOfStep,
  practiceStepBlocked,
  pxzPhaseQuizTreeItem,
} from "@/lib/phase-quiz";
import {
  floatOpByQuizId,
  floatQuizIdsInLesson,
  floatQuizVetoLabel,
  resolveGateQuiz,
} from "@/lib/gate-quiz";
import {
  groupStepsForCourse,
  overlayStepFromPack,
  playableSteps as playableStepsForCourse,
  treeGroupsForSimMode,
} from "@/lib/sim-course-nav";
import {
  buildDockChecks,
  currentHeldDockText,
  currentOpGuideFromPack,
  currentOpIdResolved,
  resolveOpId,
  resolveQuizId,
  SINGLE_OP_FLAG,
  stepCompleteFromPack,
} from "@/lib/sim-op-engine";
import {
  collectTargetsUnlocked,
  distractorFlashMessage,
  distractorsForStep,
  entryFloatQuizId,
  floatOpAfterLastSceneMulti,
  highlightNextSceneTarget,
  dockOpPromptText,
  sceneSelectUnlocked,
} from "@/lib/sim-scene-select";
import { pendingGateFloatQuiz } from "@/lib/gate-quiz";
import { lessonSceneLayers } from "@/lib/lesson-scene-layers";
import { applyPackPick, type PackPickScore } from "@/lib/sim-pack-pick";
import {
  buildSimErrorRecord,
  buildSimErrorRecordFromPick,
  errorLogSummaries,
  migrateErrorLog,
  simErrorOpDetail,
} from "@/lib/sim-error-log";
import { HOW_SCENE_MULTI, normalizePackHow } from "@/lib/sim-pack-how";
import {
  effectivePracticePassLine,
  normalizeCourseScoring,
  pickScoring,
  quizWrongScoring,
  type PickScoringKind,
} from "@/lib/sim-scoring";
import type { CourseSimOp, PxzDemoSess, SimOpErrorRecord } from "@/types/training";
import { barrierHoistFromPack, diagnosisConfirmFromPack } from "@/lib/pack-step-cues";
import { demoPackAdvanceAction } from "@/lib/sim-demo-advance";
import { viewForStep } from "@/lib/sim-camera-view";
import {
  packLessonByStep,
  collectCourseSceneModelIds,
  ensureLearnerQuizPin,
  gradeQuizAnswers,
  quizScorePercent,
  quizAnswerMatch,
  quizIsVisibleToLearners,
  resolveLearnerQuiz,
  sceneCheckListRows,
  sceneCheckListStyle,
  sceneCheckListTitle,
  syntheticPassedQuizReview,
} from "@/lib/course-editor";
import { addCourseLearnMinutes, learnerCanEnterCourse, touchCourseLearning } from "@/lib/learner-person-task";
import { isSceneMultiHow } from "@/lib/sim-pack-how";
import type { TeachQuiz } from "@/types/training";
import {
  applyExamFail,
  examEnterBlock,
  examPassLine,
  maybeFinishRetrain,
  pushArchive,
  teachQuizzes,
  resetCourseProgress,
  sessionById,
  sessionHref,
  sessionStatus,
  syncLearnerScores,
} from "@/lib/domain";
import { syncLearnerCoursePersonTasks } from "@/lib/learner-course-complete";
import { applyPaperScoreForPlan } from "@/lib/training-plan";
import { nowStamp } from "@/lib/clone";
import { getTrainingData } from "@/data/runtime";
import { sopDemo, sopPractice, setSopDemo, setSopPractice } from "@/lib/sop-sim-session";

type QuizState = { quiz: PxzQuiz; fromPick?: string } | null;

function sessEqual(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function nextCollect(step: PxzStep, collected: string[]) {
  return (step.collect || []).find((id) => !collected.includes(id)) || null;
}

function nextBeat(step: PxzStep, flags: Record<string, boolean>) {
  return (step.sequence || []).find((b) => !flags[b.flag]) || null;
}

function demoStepQuizIds(st: PxzStep, lesson?: import("@/types/training").CourseLesson) {
  const ids = new Set<string>(floatQuizIdsInLesson(lesson, st));
  if (st.quiz) ids.add(st.quiz.id);
  st.sequence?.forEach((b) => {
    if (b.quiz) ids.add(b.quiz);
  });
  return [...ids];
}

function stepComplete(
  step: PxzStep,
  collected: string[],
  flags: Record<string, boolean>,
  quizOk: Record<string, boolean>,
  mode: PxzMode,
  packLesson?: import("@/types/training").CourseLesson,
  tool = "",
) {
  if (!step.playable) return false;
  const fromPack = stepCompleteFromPack(packLesson, step, { collected, flags, quizOk, tool });
  if (fromPack !== null) return fromPack;
  if (step.id === "S03" && step.sequence?.length) {
    const seqDone = step.sequence.every((b) => flags[b.flag]);
    if (!seqDone) return false;
    return !!quizOk[step.quiz?.id || ""];
  }
  if (step.id === "S06") {
    if (!flags.localMode || !flags.tryStart || !quizOk.Q03) return false;
    return (step.collect || []).every((id) => collected.includes(id));
  }
  if (step.id === "S07") {
    if (!flags.permitOpen) return false;
    return (step.collect || []).every((id) => collected.includes(id));
  }
  if (step.id === "S10") {
    if (!(step.collect || []).every((id) => collected.includes(id))) return false;
    return !!flags.listGen && !!flags.listConfirm && !!quizOk.Q04;
  }
  if (step.collect?.length) {
    const got = step.collect.every((id) => collected.includes(id));
    if (!got) return false;
    if (step.quiz && step.quizAfter === "collect") return !!quizOk[step.quiz.id];
    return true;
  }
  if (step.quizAfter === "action") return !!quizOk[step.quiz?.id || ""];
  if (step.sequence?.length) {
    const seqDone = step.sequence.every((b) => flags[b.flag]);
    if (!seqDone) return false;
    const qid = step.sequence.find((b) => b.quiz)?.quiz;
    if (qid) return !!quizOk[qid];
    return true;
  }
  return !!quizOk[step.quiz?.id || ""];
}

function sleep(ms: number) {
  return new Promise((r) => window.setTimeout(r, ms));
}

function formatElapsed(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function parseMode(raw?: string): PxzMode {
  if (raw === "demo") return "demo";
  if (raw === "exam") return "exam";
  return "practice";
}

/** 练习/考核/演示顶栏「开发阶段工具·跳步」；本地 dev 默认开，Pages 演示构建设 `VITE_ENABLE_STEP_JUMP=true` */
const DEV_STEP_JUMP =
  import.meta.env.DEV || String(import.meta.env.VITE_ENABLE_STEP_JUMP || "").toLowerCase() === "true";

export function PxzAnnualPage({ courseId = "pxz-annual" }: { courseId?: string }) {
  const search = useSearch({ strict: false }) as { mode?: string; sid?: string; step?: string; reviewQid?: string };
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();
  const user = useUser();
  const mode = parseMode(search.mode);
  const teach = mode === "demo";
  const learner = mode === "practice" || mode === "exam";
  const searchStep = search.step && /^S\d+$/i.test(search.step) ? search.step.toUpperCase() : "";
  const examSid = search.sid || "ex-pxz-open";
  const persistSession = true;
  const courseHref = `/course/${courseId}`;
  const simHref = `/sim/${courseId}`;
  const isConcave = courseId === "pxz-concave";
  const isBeam = courseId === "pxz-beam";
  const isShaft = courseId === "pxz-shaft";

  const savedPractice = data ? sopPractice(data.session, courseId) : undefined;
  const savedDemo = data ? sopDemo(data.session, courseId) : undefined;
  const [slim, setSlim] = useState(false);
  const [stepId, setStepId] = useState(() => {
    if (searchStep && (teach || mode === "practice")) return searchStep;
    if (mode === "demo" && savedDemo?.stepId) return savedDemo.stepId;
    if (mode === "practice" && savedPractice?.stepId) return savedPractice.stepId;
    return "S01";
  });

  useEffect(() => {
    if (searchStep && (teach || mode === "practice")) setStepId(searchStep);
  }, [searchStep, teach, mode]);

  useEffect(() => {
    if (!user || mode === "exam") return;
    const live = getTrainingData();
    if (!live) return;
    const gate = learnerCanEnterCourse(live, user.name, courseId);
    if (!gate.ok) {
      void navigate({ to: "/learn" });
      return;
    }
    const t0 = Date.now();
    commit((d) => touchCourseLearning(d, user.name, courseId));
    return () => {
      const sec = (Date.now() - t0) / 1000;
      if (sec < 30) return;
      const mins = Math.max(1, Math.round(sec / 60));
      commit((d) => addCourseLearnMinutes(d, user.name, courseId, mins));
    };
  }, [commit, courseId, mode, navigate, user]);
  const [doneIds, setDoneIds] = useState<string[]>(() => {
    if (mode === "demo") return savedDemo?.doneIds || [];
    if (mode === "practice") return savedPractice?.doneIds || [];
    return [];
  });
  const [collected, setCollected] = useState<string[]>(() => {
    if (mode === "demo") return savedDemo?.collected || [];
    if (mode === "practice") return savedPractice?.collected || [];
    return [];
  });
  const [flags, setFlags] = useState<Record<string, boolean>>(() => {
    if (mode === "demo") return savedDemo?.flags || {};
    if (mode === "practice") return savedPractice?.flags || {};
    return {};
  });
  const [tool, setTool] = useState(() => {
    if (mode === "demo") return savedDemo?.tool || "";
    if (mode === "practice") return savedPractice?.tool || "";
    return "";
  });
  const [badTool, setBadTool] = useState("");
  const [score, setScore] = useState(() => (mode === "practice" && savedPractice?.score) || 100);
  const [deduct, setDeduct] = useState<string[]>(() => (mode === "practice" && savedPractice?.deduct) || []);
  const [errorLog, setErrorLog] = useState<SimOpErrorRecord[]>(() => {
    if (mode !== "practice" || !savedPractice) return [];
    if (savedPractice.errorLog?.length) return savedPractice.errorLog;
    if (savedPractice.deduct?.length) {
      const st = PXZ_STEPS.find((s) => s.id === savedPractice.stepId);
      return migrateErrorLog(savedPractice.deduct, savedPractice.stepId, st ? `${pxzNo(st)} ${st.title}` : savedPractice.stepId);
    }
    return [];
  });
  const [hint, setHint] = useState("");
  const [quiz, setQuiz] = useState<QuizState>(null);
  const [quizErr, setQuizErr] = useState("");
  const [quizWrongPicks, setQuizWrongPicks] = useState<number[]>([]);
  const [phaseQuiz, setPhaseQuiz] = useState<TeachQuiz | null>(null);
  const [phaseAns, setPhaseAns] = useState<Record<string, number>>({});
  const [phaseMsg, setPhaseMsg] = useState("");
  const [phaseReview, setPhaseReview] = useState<{ score: number; passed: boolean; rows: QuizReviewRow[] } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [diagnosisSecLeft, setDiagnosisSecLeft] = useState(0);
  const [quizOk, setQuizOk] = useState<Record<string, boolean>>(() => {
    if (mode === "demo") return savedDemo?.quizOk || {};
    if (mode === "practice") return savedPractice?.quizOk || {};
    return {};
  });
  const [flash, setFlash] = useState<string | null>(null);
  const [finished, setFinished] = useState(() => {
    if (mode === "demo") return savedDemo?.finished || false;
    if (mode === "practice") return savedPractice?.finished || false;
    return false;
  });
  /** 浮层否决题答错终止（练习/考核） */
  const [vetoEnded, setVetoEnded] = useState<string | null>(null);
  const [locateKey, setLocateKey] = useState(mode === "demo" ? 1 : 0);
  const [playing, setPlaying] = useState(false);
  const [errorCount, setErrorCount] = useState(() => {
    if (mode !== "practice" || !savedPractice) return 0;
    if (savedPractice.errorLog?.length) return savedPractice.errorLog.length;
    return savedPractice.deduct?.length || 0;
  });
  const [errorBump, setErrorBump] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [belowPassWarned, setBelowPassWarned] = useState(() => !!(mode === "practice" && savedPractice?.belowPassWarned));
  const [belowPassModalOpen, setBelowPassModalOpen] = useState(false);
  const [demoCompleteModalOpen, setDemoCompleteModalOpen] = useState(false);
  const [runResultModalOpen, setRunResultModalOpen] = useState(false);
  const [examExitOpen, setExamExitOpen] = useState(false);
  const [errorLogModalOpen, setErrorLogModalOpen] = useState(false);

  const playRef = useRef(false);
  const skipSave = useRef(true);
  const live = useRef({
    collected,
    flags,
    quizOk,
    tool,
    quiz,
    stepId,
    doneIds,
    score,
    deduct,
    errorLog: [] as SimOpErrorRecord[],
    finished,
    step: PXZ_STEPS[0] as PxzStep,
  });
  const pickRef = useRef<(id: string, toolNow?: string) => void>(() => undefined);
  const answerRef = useRef<(idx: number) => void>(() => undefined);

  const teachCourse = data?.teachCourses.find((c) => c.id === courseId);
  const packScoring = teachCourse?.pack?.scoring;
  const courseScoring = useMemo(() => normalizeCourseScoring(teachCourse?.pack), [teachCourse?.pack, packScoring]);
  const practicePassLine = useMemo(() => effectivePracticePassLine(courseScoring), [courseScoring]);

  useEffect(() => {
    if (mode !== "practice" || practicePassLine == null || belowPassWarned) return;
    if (score < practicePassLine) {
      setBelowPassWarned(true);
      setBelowPassModalOpen(true);
    }
  }, [mode, practicePassLine, score, belowPassWarned]);

  useEffect(() => {
    const qid = search.reviewQid;
    if (!qid || !data || !teachCourse) return;
    if (!data.session.quizById?.[qid]) return;
    const raw = teachQuizzes(data, teachCourse).find((x) => x.id === qid);
    if (!raw) return;
    const qz = resolveLearnerQuiz(data, raw);
    const rec = data.session.quizRecById?.[qid] || syntheticPassedQuizReview(qz);
    setPhaseQuiz(qz);
    setPhaseReview({ score: rec.score, passed: rec.passed, rows: rec.rows });
    setPhaseAns({});
    setPhaseMsg("");
  }, [search.reviewQid, data, teachCourse]);
  useEffect(() => {
    if (!data || !teachCourse || !phaseQuiz) return;
    commit((d) => {
      const raw = teachQuizzes(d, teachCourse).find((x) => x.id === phaseQuiz.id);
      if (raw) ensureLearnerQuizPin(d, raw);
    });
  }, [commit, data, phaseQuiz?.id, teachCourse]);
  const packLesson = packLessonByStep(teachCourse?.pack, stepId);
  const courseModelIds = useMemo(
    () => collectCourseSceneModelIds(teachCourse?.pack),
    [teachCourse?.pack],
  );
  const playableList = useMemo(() => playableStepsForCourse(teachCourse), [teachCourse]);
  const treeGroups = useMemo(() => groupStepsForCourse(teachCourse), [teachCourse]);
  const visibleTreeGroups = useMemo(
    () => treeGroupsForSimMode(treeGroups, playableList, stepId, mode),
    [treeGroups, playableList, stepId, mode],
  );
  const treeQuizList = useMemo(
    () => (data && teachCourse ? teachQuizzes(data, teachCourse).filter(quizIsVisibleToLearners) : []),
    [data, teachCourse],
  );
  const treeChapterFlat = useMemo(
    () => (data ? learnerChapterFlatUnits(data, courseId) : null),
    [data, courseId, data?.session.pxzDemo, data?.session.simSop, data?.session.quizById, data?.session.quizRecById],
  );
  const courseTitle =
    teachCourse?.title ||
    (isShaft
      ? "旋回破碎机主轴部更换"
      : isBeam
        ? "旋回破碎机横梁部更换"
        : isConcave
          ? "旋回破碎机定锥衬板更换"
          : PXZ_COURSE_TITLE);
  const courseCode =
    teachCourse?.pack?.code ||
    (isShaft
      ? "SOP-PXZ-SHAFT"
      : isBeam
        ? "SOP-PXZ-BEAM"
        : isConcave
          ? "SOP-PXZ-CONCAVE"
          : "SOP-PXZ-ANNUAL");
  const step = useMemo(() => {
    const fromPlayable = playableList.find((s) => s.id === stepId);
    const base = fromPlayable || playableList[0] || PXZ_STEPS[0];
    return overlayStepFromPack(base, teachCourse, fromPlayable?.id || stepId);
  }, [playableList, teachCourse, stepId]);
  const simState = useMemo(
    () => ({ collected, flags, quizOk, tool }),
    [collected, flags, quizOk, tool],
  );
  const currentPackOp = useMemo(() => {
    const id = currentOpIdResolved(packLesson, step, simState);
    if (!id) return undefined;
    return packLesson?.operations?.find((o, i) => resolveOpId(step.id, o, i) === id);
  }, [packLesson, step, simState]);
  const listStyle = sceneCheckListStyle(currentPackOp, mode);
  const sceneCheckListActive =
    listStyle !== "off" &&
    !!currentPackOp &&
    isSceneMultiHow(currentPackOp.how) &&
    sceneSelectUnlocked(currentPackOp, quizOk);
  const checkListRows = sceneCheckListRows(currentPackOp, listStyle, collected);
  const listTitle = sceneCheckListTitle(currentPackOp?.checkList);
  const sceneLayers = useMemo(() => lessonSceneLayers(packLesson, quizOk, step.id), [packLesson, quizOk, step.id]);
  const diagnosisConfirm = useMemo(
    () => diagnosisConfirmFromPack(packLesson, step, flags),
    [packLesson, step, flags.listGen, flags.listConfirm],
  );
  const dockOpPrompt = useMemo(() => dockOpPromptText(packLesson, step, simState), [packLesson, step, simState]);
  const complete = stepComplete(step, collected, flags, quizOk, mode, packLesson, tool);
  const showDockOpPrompt = (learner || teach) && !!dockOpPrompt && !complete;
  const dockRiskText = (packLesson?.risk || step.risk || "").trim();
  const showDockRisk = (mode === "practice" || mode === "demo") && !!dockRiskText;
  const examSess = data && mode === "exam" ? sessionById(data, examSid) : undefined;
  const examLine = examSess ? examPassLine(examSess) : 60;
  const examAllStepsDone = playableList.every((s) => doneIds.includes(s.id));
  const runPassed =
    vetoEnded != null
      ? false
      : mode === "practice"
        ? practicePassLine == null || score >= practicePassLine
        : mode === "exam"
          ? examAllStepsDone && score >= examLine
          : false;
  const runPassLine = mode === "exam" ? examLine : practicePassLine;
  const runErrorCount = errorLog.length;
  const view = useMemo(() => viewForStep(packLesson, step, simState), [packLesson, step, simState]);
  useEffect(() => {
    setLocateKey((k) => k + 1);
  }, [view, stepId]);
  const highlight =
    teach && !quiz && !phaseQuiz && !confirmOpen
      ? derivedHighlight(step, collected, flags, tool, quizOk, packLesson, simState)
      : null;
  const concaveWorkStep = isConcave && parseInt(stepId.slice(1), 10) >= 3;
  const shaftWorkStep = isShaft && parseInt(stepId.slice(1), 10) >= 3;
  const beamWorkStep = isBeam && parseInt(stepId.slice(1), 10) >= 4;
  const beamWoodLayout =
    isBeam && (parseInt(stepId.slice(1), 10) >= 8 || collected.includes("MDPXZ03020"));
  const heldDock = useMemo(
    () => currentHeldDockText(packLesson, step, simState, pxzPickLabel),
    [packLesson, step, simState],
  );

  const visual = useMemo(
    () => ({
      view,
      locateKey,
      highlight,
      flash,
      collected,
      selectedTool: tool,
      showToolsPallet: sceneLayers.showToolsPallet,
      showIsoTools: sceneLayers.showIsoTools,
      showStopConfirm: sceneLayers.showStopConfirm,
      showPermit: sceneLayers.showPermit,
      showHopperClear: sceneLayers.showHopperClear,
      showDischarge: sceneLayers.showDischarge,
      showDiagnose: sceneLayers.showDiagnose,
      flags: {
        ...flags,
        "MDPXZ01026": collected.includes("MDPXZ01026") || !!flags["MDPXZ01026"],
        "MDPXZ01027": collected.includes("MDPXZ01027") || !!flags["MDPXZ01027"],
        "MDPXZ01028": collected.includes("MDPXZ01028") || !!flags["MDPXZ01028"],
        lubeOff: collected.includes("MDPXZ01026"),
        airOff: collected.includes("MDPXZ01028"),
      },
      barrierHoist: barrierHoistFromPack(packLesson, step, simState),
      showNameplates: false,
      showConcaveLayer: concaveWorkStep || shaftWorkStep,
      showBeamLayer: beamWorkStep,
      showBeamWoodLayout: beamWoodLayout,
      cavityOpen:
        (concaveWorkStep || shaftWorkStep) &&
        (!!quizOk.Q00 || collected.includes("MDPXZ02001") || collected.includes("MDPXZ02002")),
      sceneTargets: (currentPackOp?.targets || []).map((t) => t.modelId).filter(Boolean) as string[],
      stepId,
      courseModelIds,
    }),
    [view, locateKey, highlight, flash, collected, flags, tool, step, packLesson, simState, sceneLayers, teach, concaveWorkStep, shaftWorkStep, beamWorkStep, beamWoodLayout, quizOk, currentPackOp, stepId, courseModelIds],
  );
  const checks = useMemo(
    () => buildDockChecks(packLesson, step, simState, mode),
    [packLesson, step, simState, mode],
  );
  live.current = { collected, flags, quizOk, tool, quiz, stepId, doneIds, score, deduct, errorLog, finished, step };

  useEffect(() => {
    if (mode !== "exam" || !data || !user) return;
    const examSess = sessionById(data, examSid);
    if (examSess && sessionStatus(examSess) === "已结束") {
      void navigate({ to: "/learn", search: { tab: "exam" } });
      return;
    }
    if (examSess) {
      const block = examEnterBlock(data, examSess, user.name);
      if (block?.type === "nomakeup") {
        void navigate({ to: sessionHref(examSess) });
      }
    }
  }, [data, user, mode, examSid, navigate]);

  useEffect(() => {
    if (mode !== "practice" || !persistSession) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    const passed = practicePassLine == null || score >= practicePassLine;
    const courseComplete = finished && passed && vetoEnded == null;
    const snap: PxzPracticeSess = {
      stepId,
      doneIds,
      collected,
      flags,
      quizOk,
      score,
      deduct,
      errorLog,
      finished,
      tool,
      belowPassWarned,
    };
    const live = getTrainingData();
    const prev = live ? sopPractice(live.session, courseId) : undefined;
    if (sessEqual(prev, snap) && !(courseComplete && live && !live.session.courseDone[courseId])) return;
    commit((d) => {
      setSopPractice(d.session, courseId, snap);
      if (user) syncLearnerCoursePersonTasks(d, user.name, courseId);
    });
  }, [
    mode,
    stepId,
    doneIds,
    collected,
    flags,
    quizOk,
    score,
    deduct,
    errorLog,
    finished,
    tool,
    belowPassWarned,
    vetoEnded,
    practicePassLine,
    playableList.length,
    commit,
    persistSession,
    courseId,
    user,
  ]);

  useEffect(() => {
    if (mode !== "demo" || !persistSession) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    const snap: PxzDemoSess = {
      stepId,
      doneIds,
      collected,
      flags,
      quizOk,
      finished,
      tool,
    };
    const live = getTrainingData();
    const prev = live ? sopDemo(live.session, courseId) : undefined;
    if (sessEqual(prev, snap)) return;
    commit((d) => {
      setSopDemo(d.session, courseId, snap);
      if (user) syncLearnerCoursePersonTasks(d, user.name, courseId);
    });
  }, [mode, stepId, doneIds, collected, flags, quizOk, finished, tool, commit, user, persistSession, courseId]);

  useEffect(() => {
    if (!errorBump) return;
    const t = window.setTimeout(() => setErrorBump(false), 650);
    return () => window.clearTimeout(t);
  }, [errorBump]);

  useEffect(() => {
    return () => {
      playRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (finished || quiz) return;
    if (diagnosisConfirmFromPack(packLesson, step, flags)) {
      setConfirmOpen(true);
      return;
    }
    const pendingQ = packLesson?.operations?.length
      ? pendingGateFloatQuiz(packLesson, step, simState)
      : null;
    if (pendingQ && !quizOk[pendingQ]) {
      const q = resolveGateQuiz(pendingQ, step, packLesson);
      if (q) {
        setQuiz({ quiz: q });
        setQuizErr("");
        setQuizWrongPicks([]);
        return;
      }
    }
    if (!packLesson?.operations?.length) {
      const entryQ = entryFloatQuizId(packLesson, step);
      if (entryQ && !quizOk[entryQ]) {
        const q = resolveGateQuiz(entryQ, step, packLesson);
        if (q) {
          setQuiz({ quiz: q });
          setQuizErr("");
          setQuizWrongPicks([]);
          return;
        }
      }
      if (step.id === "S03" && step.quiz && flags.ctrlLoop && !quizOk[step.quiz.id]) {
        const q = resolveGateQuiz(step.quiz.id, step, packLesson);
        if (q) setQuiz({ quiz: q });
        setQuizErr("");
        setQuizWrongPicks([]);
        return;
      }
      if (step.id === "S10" && flags.listConfirm && step.quiz && !quizOk.Q04) {
        const q = resolveGateQuiz(step.quiz.id, step, packLesson);
        if (q) setQuiz({ quiz: q });
        setQuizErr("");
        setQuizWrongPicks([]);
      }
    }
    if (flags.listConfirm) setConfirmOpen(false);
  }, [stepId, finished, step, quizOk, quiz, flags.ctrlLoop, flags.listGen, flags.listConfirm, packLesson, simState]);

  useEffect(() => {
    if (finished) return;
    const t = window.setInterval(() => setElapsed((n) => n + 1), 1000);
    return () => window.clearInterval(t);
  }, [finished]);

  useEffect(() => {
    if (!confirmOpen || !diagnosisConfirm) {
      setDiagnosisSecLeft(0);
      return;
    }
    const dwell = diagnosisConfirm.dwellSec;
    setDiagnosisSecLeft(dwell);
    const started = Date.now();
    const tick = window.setInterval(() => {
      setDiagnosisSecLeft(Math.max(0, dwell - Math.floor((Date.now() - started) / 1000)));
    }, 200);
    const done = window.setTimeout(() => {
      setFlags((f) => ({ ...f, listConfirm: true }));
      setConfirmOpen(false);
    }, dwell * 1000);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(done);
    };
  }, [confirmOpen, diagnosisConfirm]);

  function locate() {
    setLocateKey((k) => k + 1);
  }

  function restartPractice() {
    const fresh = emptyPxzPractice();
    playRef.current = false;
    setPlaying(false);
    setStepId(fresh.stepId);
    setDoneIds(fresh.doneIds);
    setCollected(fresh.collected);
    setFlags(fresh.flags);
    setTool(fresh.tool);
    setBadTool("");
    setScore(courseScoring.initialScore);
    setDeduct(fresh.deduct);
    setErrorLog([]);
    setQuizOk(fresh.quizOk);
    setFinished(fresh.finished);
    setQuiz(null);
    setQuizErr("");
    setPhaseQuiz(null);
    setPhaseAns({});
    setPhaseMsg("");
    setConfirmOpen(false);
    setHint("");
    setFlash(null);
    setErrorCount(0);
    setElapsed(0);
    setBelowPassWarned(false);
    setBelowPassModalOpen(false);
    setRunResultModalOpen(false);
    setVetoEnded(null);
    if (persistSession) commit((d) => resetCourseProgress(d, courseId));
  }

  function endRunOnFloatVeto(floatOp: ReturnType<typeof floatOpByQuizId>) {
    const vetoTag = "一票否决";
    appendErrorRecord({
      stepId: step.id,
      stepTitle: `${pxzNo(step)} ${step.title}`,
      opId: floatOp?.id,
      opDoneLabel: floatOp?.quizId ? `浮层题 ${floatOp.quizId}` : undefined,
      opHow: "浮层单选",
      scoringOpKind: "—",
      faultKind: mode === "exam" ? "考核否决" : "练习否决",
      points: 0,
      summary: vetoTag,
    });
    setQuiz(null);
    setQuizErr("");
    setVetoEnded(vetoTag);
    setFinished(true);
    if (mode === "exam") commitExamSubmission(live.current.doneIds, true);
    setRunResultModalOpen(true);
  }

  function applyScoreDelta(n: number) {
    setScore((s) => {
      const next = Math.max(0, s - n);
      live.current.score = next;
      return next;
    });
  }

  function appendErrorRecord(record: SimOpErrorRecord) {
    if (mode === "demo") return;
    if (record.points > 0) {
      if (mode === "practice") {
        setErrorCount((c) => c + 1);
        setErrorBump(true);
      }
      applyScoreDelta(record.points);
    }
    setErrorLog((log) => {
      const next = log.concat(record);
      const labels = errorLogSummaries(next);
      live.current.deduct = labels;
      live.current.errorLog = next;
      setDeduct(labels);
      return next;
    });
  }

  function appendErrorFromPick(pick: PackPickScore) {
    appendErrorRecord(buildSimErrorRecordFromPick(step, pick));
  }

  function scoringHowFor(kind: PickScoringKind, packOp?: CourseSimOp | null, explicitHow?: string): string {
    if (explicitHow) return normalizePackHow(explicitHow);
    if (packOp?.how) return normalizePackHow(packOp.how);
    if (kind === "toolWrong") return "拿起工具";
    if (step.collect?.length) return HOW_SCENE_MULTI;
    return "场景点选";
  }

  function penalize(kind: PickScoringKind, explicitHow?: string, packOp: CourseSimOp | null | undefined = currentPackOp) {
    if (teach) return;
    const how = scoringHowFor(kind, packOp, explicitHow);
    const hit = pickScoring(courseScoring, kind, how);
    const op = packOp ?? currentPackOp;
    appendErrorRecord(buildSimErrorRecord(step, hit, { op, opHow: how }));
  }

  function commitExamSubmission(stepDoneIds: string[] = live.current.doneIds, veto = false) {
    if (!data || mode !== "exam") return;
    const sc = live.current.score;
    const ded = live.current.deduct;
    const el = live.current.errorLog.slice();
    const completeAll = playableList.every((s) => stepDoneIds.includes(s.id));
    commit((d) => {
      if (persistSession) {
        const snap = sopPractice(d.session, courseId) || emptyPxzPractice();
        snap.finished = true;
        snap.score = sc;
        snap.deduct = ded;
        snap.errorLog = el.slice();
        setSopPractice(d.session, courseId, snap);
      }
      syncLearnerScores(d);
      pushArchive(d, "旋回破碎机实训考试 " + sc + " 分");
      const ex = sessionById(d, examSid);
      if (user && ex) {
        const row = ex.rows.find((r) => r.name === user.name);
        const pass = !veto && completeAll && sc >= examPassLine(ex);
        if (row) {
          row.score = sc;
          row.passed = pass;
          row.status = pass ? "已交卷" : "不及格";
          row.attemptsUsed = (row.attemptsUsed || 0) + 1;
          row.submittedAt = nowStamp();
          row.deduct = ded.slice();
          row.errorLog = el.slice();
        }
        if (ex.paperId && ex.tplId) {
          applyPaperScoreForPlan(d, user.name, ex.tplId, ex.paperId, sc, {
            doneAt: nowStamp(),
            scoreRef: ex.id,
          });
        }
        if (!pass) applyExamFail(d, ex, user.name);
      }
    });
  }

  function requestExamExit() {
    if (finished || runResultModalOpen) {
      void navigate({ to: "/learn", search: { tab: "exam" } });
      return;
    }
    setExamExitOpen(true);
  }

  function confirmExamExitSubmit() {
    setExamExitOpen(false);
    setFinished(true);
    commitExamSubmission(doneIds);
    setRunResultModalOpen(true);
  }

  function flashObj(id: string, msg: string) {
    setFlash(id);
    setHint(teach ? msg : "");
    window.setTimeout(() => {
      setFlash(null);
      setHint("");
    }, 900);
  }

  function markDone(cur: PxzStep) {
    setDoneIds((ids) => (ids.includes(cur.id) ? ids : ids.concat(cur.id)));
  }

  function devJumpTo(id: string) {
    const s = PXZ_STEPS.find((x) => x.id === id);
    if (!s?.playable) return;
    const targetIdx = playableList.findIndex((x) => x.id === id);
    if (targetIdx < 0) return;
    const priorDone = playableList.slice(0, targetIdx).map((x) => x.id);
    setFinished(false);
    setDoneIds(priorDone);
    setStepId(s.id);
    setCollected([]);
    setFlags({});
    setQuizOk({});
    setQuiz(null);
    setQuizErr("");
    setPhaseQuiz(null);
    setPhaseAns({});
    setPhaseMsg("");
    setConfirmOpen(false);
    setTool("");
    setBadTool("");
    setHint("");
    setFlash(null);
    const targetPhase = phaseOfStep(s.id, teachCourse);
    const phases = coursePhases(teachCourse);
    const tIdx = phases.findIndex((p) => p.id === targetPhase?.id);
    if (data && teachCourse) {
      commit((d) => {
        const row = d.teachCourses.find((c) => c.id === courseId);
        if (!row) return;
        phases.slice(0, Math.max(0, tIdx)).forEach((p) => {
          const qz = phaseQuizOf(row, p.id);
          if (qz) d.session.quizById[qz.id] = true;
        });
      });
    }
    if (mode === "demo") {
      stopPlay();
      setDemoCompleteModalOpen(false);
    }
    locate();
  }

  function goNextStep() {
    const idx = playableList.findIndex((s) => s.id === step.id);
    const nxt = playableList[idx + 1];
    markDone(step);
    setQuiz(null);
    setQuizErr("");
    setTool("");
    setBadTool("");
    if (!nxt) {
      setFinished(true);
      setHint("");
      if (mode === "demo") {
        stopPlay();
        if (data) {
          const nextDone = doneIds.includes(step.id) ? doneIds : doneIds.concat(step.id);
          commit((d) => {
            const snap: PxzDemoSess = {
              stepId,
              doneIds: nextDone,
              collected,
              flags,
              quizOk,
              finished: true,
              tool,
            };
            if (persistSession) setSopDemo(d.session, courseId, snap);
            pushArchive(d, `完成${courseTitle}演示学习`);
          });
        }
        setDemoCompleteModalOpen(true);
        return;
      }
      if (data && mode === "exam") {
        const nextDone = doneIds.includes(step.id) ? doneIds : doneIds.concat(step.id);
        commitExamSubmission(nextDone);
        setRunResultModalOpen(true);
      } else if (mode === "practice") {
        const passed = practicePassLine == null || score >= practicePassLine;
        if (data) {
          commit((d) => {
            if (passed) {
              const practiceSnap = sopPractice(d.session, courseId);
              if (persistSession && practiceSnap) {
                practiceSnap.finished = true;
                setSopPractice(d.session, courseId, practiceSnap);
              }
              pushArchive(d, `完成${courseTitle}练习，得分 ` + score);
              if (user && persistSession) {
                maybeFinishRetrain(d, user.name, courseId);
                syncLearnerCoursePersonTasks(d, user.name, courseId);
              }
            } else {
              pushArchive(d, `完成练习流程，得分 ${score}（未达练习及格线 ${practicePassLine}）`);
            }
          });
        }
        setRunResultModalOpen(true);
      }
      return;
    }
    if (isBeam && step.id === "S15" && nxt.id === "S16") {
      setCollected((c) => c.filter((id) => id !== "MDPXZ03026" && id !== "MDPXZ03036"));
    }
    setStepId(nxt.id);
    setHint("");
    locate();
  }

  function openQuiz(q: PxzQuiz, fromPick?: string) {
    if (quizOk[q.id]) return true;
    setQuiz({ quiz: q, fromPick });
    setQuizErr("");
    setQuizWrongPicks([]);
    return false;
  }

  function handlePick(pickId: string, toolNow = tool) {
    if (finished || quiz || phaseQuiz || confirmOpen) return;
    if (!step.playable) return;

    const packPick = applyPackPick(pickId, packLesson, step, simState, courseScoring);
    if (packPick.kind === "blocked" || packPick.kind === "wrong") {
      flashObj(pickId, teach ? packPick.teachMsg || "" : "");
      if (!teach && (packPick.kind === "wrong" || packPick.kind === "blocked")) appendErrorFromPick(packPick);
      return;
    }
    if (packPick.kind === "ok") {
      if (packPick.collected) setCollected(packPick.collected);
      if (packPick.flags) setFlags((f) => ({ ...f, ...packPick.flags }));
      if (packPick.setTool !== undefined) {
        setBadTool("");
        setTool(packPick.setTool);
      }
      if (packPick.clearTool) setTool("");
      if (packPick.openQuizId) {
        const q = resolveGateQuiz(packPick.openQuizId, step, packLesson);
        if (q && !quizOk[q.id]) openQuiz(q);
      }
      setHint("");
      locate();
      return;
    }

    const distractorIds = distractorsForStep(packLesson, step, simState, step.distract);
    if (distractorIds.includes(pickId)) {
      const withMeta = packLesson?.operations?.find((o) => o.distractors?.some((d) => d.modelId === pickId));
      flashObj(pickId, teach ? distractorFlashMessage(withMeta?.distractors) : "");
      penalize("distractor", withMeta?.how, withMeta);
      return;
    }

    const packDrivesS03 = !!(packLesson?.operations?.length && step.id === "S03");

    const pickedTool = step.tools?.find((t) => t.id === pickId);
    if (pickedTool && !packDrivesS03) {
      if (!pickedTool.ok) {
        setBadTool(pickedTool.id);
        penalize("toolWrong");
        flashObj(pickId, teach ? "开口扳手不能用于电气隔离。" : "");
        return;
      }
      const beat = nextBeat(step, flags);
      if (step.sequence?.length && beat && beat.tool !== pickedTool.id) {
        const msg = teach
          ? beat.tool
            ? `当前应先完成：${pxzPickLabel(beat.tool)} → ${pxzPickLabel(beat.pick)}。`
            : `请先点${pxzPickLabel(beat.pick)}；未分闸、未验电前不要拿${pickedTool.name}。`
          : "";
        flashObj(pickId, msg);
        if (!teach) penalize("sequenceBlock");
        return;
      }
      setBadTool("");
      setTool(pickedTool.id);
      setHint("");
      return;
    }
    if (pickId === "TGPXZ01017" || pickId === "TGPXZ01015" || pickId === "TGPXZ01016") return;

    const beat = nextBeat(step, flags);
    if (step.sequence?.length && beat && !packDrivesS03) {
      const allowCollect =
        (step.id === "S07" && flags.permitOpen && step.collect?.includes(pickId)) ||
        (step.id === "S06" && quizOk.Q03 && step.collect?.includes(pickId));
      if (pickId === beat.pick) {
        if (beat.tool && toolNow !== beat.tool) {
          penalize("toolWrong");
          flashObj(pickId, teach ? `请先点场景中的 ${step.tools?.find((t) => t.id === beat.tool)?.name}。` : "");
          return;
        }
        if (beat.require && !flags[beat.require]) {
          penalize("sequenceBlock");
          flashObj(pickId, teach ? (beat.require === "hvTested" ? "未验电，不能挂锁。" : "前置条件未完成。") : "");
          return;
        }
        if (beat.quiz) {
          const q = resolveGateQuiz(beat.quiz, step, packLesson);
          if (q && !quizOk[q.id]) {
            setFlags((f) => ({ ...f, [beat.flag]: true }));
            openQuiz(q, pickId);
            locate();
            return;
          }
        }
        setFlags((f) => ({ ...f, [beat.flag]: true }));
        if (step.id === "S03") setTool("");
        setHint("");
        locate();
        return;
      }
      if (step.sequence.some((b) => b.pick === pickId && flags[b.flag])) return;
      if (!allowCollect) {
        penalize("objectWrong");
        flashObj(pickId, teach ? "请点当前可点对象。" : "");
        return;
      }
    }

    if (step.collect?.length && !packLesson?.operations?.length) {
      const gate = collectTargetsUnlocked(packLesson, step, simState, pickId);
      if (!gate.ok) {
        flashObj(pickId, teach ? gate.teachMsg || "" : "");
        if (!teach) penalize("sequenceBlock");
        return;
      }
      if (step.id === "S06" && !quizOk.Q03) {
        flashObj(pickId, teach ? "请先完成试启动确认题。" : "");
        if (!teach) penalize("sequenceBlock");
        return;
      }
      if (step.id === "S07") {
        if (!flags.permitOpen) {
          flashObj(pickId, teach ? "请先打开许可箱。" : "");
          if (!teach) penalize("sequenceBlock");
          return;
        }
        const permits = ["MDPXZ01035", "MDPXZ01036"];
        const ppe = ["MDPXZ01038", "MDPXZ01039", "MDPXZ01040", "MDPXZ01041"];
        const permitsDone = permits.every((id) => collected.includes(id));
        if (!permitsDone) {
          if (!permits.includes(pickId)) {
            penalize("objectWrong");
            flashObj(pickId, teach ? "请先勾选起重许可与高处许可。" : "");
            return;
          }
        } else if (!ppe.includes(pickId) && !permits.includes(pickId)) {
          penalize("objectWrong");
          flashObj(pickId, teach ? "请点齐四项防护用品。" : "");
          return;
        }
      }
      if (step.id === "S10") {
        const seen = (step.collect || []).every((id) => collected.includes(id) || id === pickId);
        if (pickId === "MDPXZ01050") {
          if (!seen && !(step.collect || []).every((id) => collected.includes(id))) {
            penalize("sequenceBlock");
            flashObj(pickId, teach ? "请先查看衬板与油样。" : "");
            return;
          }
          setFlags((f) => ({ ...f, listGen: true }));
          setHint("");
          locate();
          return;
        }
      }
      if (step.collect.includes(pickId)) {
        const nextCollected = collected.includes(pickId) ? collected : collected.concat(pickId);
        setCollected((c) => (c.includes(pickId) ? c : c.concat(pickId)));
        const all = step.collect.every((id) => nextCollected.includes(id));
        setHint("");
        const floatAfter = floatOpAfterLastSceneMulti(packLesson);
        if (all && floatAfter) {
          const qid = resolveQuizId(floatAfter, step);
          const q = qid ? resolveGateQuiz(qid, step, packLesson) : undefined;
          if (q && !quizOk[q.id]) openQuiz(q);
        } else if (all && step.quiz && step.quizAfter === "collect" && !floatOpAfterLastSceneMulti(packLesson)) {
          const q = resolveGateQuiz(step.quiz.id, step, packLesson);
          if (q) openQuiz(q);
        }
        locate();
        return;
      }
      penalize("objectWrong");
      flashObj(pickId, teach ? "请点场景中的工装。" : "");
      return;
    }

    if (step.quizAfter === "action") {
      if (pickId === "obj-ctrl" || pickId === step.dockAction?.id) {
        setFlags((f) => ({ ...f, stopped: true }));
        if (step.quiz) {
          const q = resolveGateQuiz(step.quiz.id, step, packLesson);
          if (q) openQuiz(q);
        }
        locate();
        return;
      }
      penalize("objectWrong");
      flashObj(pickId, teach ? "请点控制室话机。" : "");
    }
  }
  pickRef.current = handlePick;

  function answerQuiz(idx: number) {
    if (!quiz) return;
    const q = quiz.quiz;
    if (idx === q.a) {
      setQuizOk((m) => ({ ...m, [q.id]: true }));
      const floatOpPass = floatOpByQuizId(packLesson, step, q.id);
      const reveal = floatOpPass?.onPass?.revealModelIds;
      if (reveal?.length) {
        setCollected((c) => [...new Set([...c, ...reveal])]);
      }
      setQuiz(null);
      setQuizErr("");
      setQuizWrongPicks([]);
      setHint("");
      if (step.quizAfter === "action") {
        setFlags((f) => ({ ...f, stopped: true, stopOk: true }));
      }
      locate();
      return;
    }
    const floatOp = floatOpByQuizId(packLesson, step, q.id);
    const alreadyWrong = quizWrongPicks.includes(idx);
    if (!alreadyWrong) {
      const wrong = quizWrongScoring(courseScoring, q.id);
      appendErrorRecord(buildSimErrorRecord(step, wrong, { op: floatOp || undefined, quizId: q.id }));
      setQuizWrongPicks((prev) => prev.concat(idx));
    }
    if ((mode === "exam" || mode === "practice") && floatOp?.examVeto) {
      endRunOnFloatVeto(floatOp);
      return;
    }
    if (teach) {
      setQuizErr(q.explain || "请点击正确答案后继续。");
      return;
    }
  }
  answerRef.current = answerQuiz;

  function demoAdvanceOnce() {
    const st = live.current.step;
    const col = live.current.collected;
    const fl = live.current.flags;
    const qok = live.current.quizOk;
    const les = packLessonByStep(teachCourse?.pack, st.id);
    const demoState = {
      collected: col,
      flags: fl,
      quizOk: qok,
      tool: live.current.tool,
    };
    const packAct = demoPackAdvanceAction(les, st, demoState);
    if (packAct.type === "pick") {
      pickRef.current(packAct.id, packAct.tool);
      return;
    }
    if (packAct.type === "quiz") {
      const q = resolveGateQuiz(packAct.quizId, st, les);
      if (q) openQuiz(q);
      return;
    }
    if (les?.operations?.length) return;
    if (st.sequence?.length) {
      const beat = nextBeat(st, fl);
      if (beat) {
        if (beat.tool && live.current.tool !== beat.tool) {
          pickRef.current(beat.tool);
          return;
        }
        pickRef.current(beat.pick, beat.tool || live.current.tool);
        return;
      }
    }
    if (st.id === "S10") {
      const id = nextCollect(st, col);
      if (id) {
        pickRef.current(id);
        return;
      }
      if (!fl.listGen) {
        pickRef.current("MDPXZ01050");
        return;
      }
      if (!fl.listConfirm) return;
      if (st.quiz && !qok[st.quiz.id]) {
        const les = packLessonByStep(teachCourse?.pack, st.id);
        const q = resolveGateQuiz(st.quiz.id, st, les);
        if (q) openQuiz(q);
      }
      return;
    }
    if (st.collect?.length) {
      if (st.id === "S06" && !qok.Q03) return;
      const id = nextCollect(st, col);
      if (id) {
        pickRef.current(id);
        return;
      }
      if (st.quiz && st.quizAfter === "collect" && !qok[st.quiz.id]) {
        const les = packLessonByStep(teachCourse?.pack, st.id);
        const q = resolveGateQuiz(st.quiz.id, st, les);
        if (q) openQuiz(q);
      }
      return;
    }
    if (st.quizAfter === "action") {
      pickRef.current("obj-ctrl");
      return;
    }
  }

  function resetDemoStepForReplay(st: PxzStep) {
    const les = packLessonByStep(teachCourse?.pack, st.id);
    const dropIds = new Set<string>(st.collect || []);
    const dropFlags = new Set<string>();
    (les?.operations || []).forEach((op, i) => {
      dropFlags.add(resolveOpId(st.id, op, i));
      (op.targets || []).forEach((t) => {
        if (t.modelId) dropIds.add(t.modelId);
      });
      (op.onPass?.revealModelIds || []).forEach((id) => dropIds.add(id));
      if (op.bindFlag) dropFlags.add(op.bindFlag);
    });
    Object.entries(SINGLE_OP_FLAG).forEach(([opId, flag]) => {
      if (opId.startsWith(`${st.id}.`)) dropFlags.add(flag);
    });
    st.sequence?.forEach((b) => dropFlags.add(b.flag));
    if (st.quizAfter === "action") {
      dropFlags.add("stopped");
      dropFlags.add("stopOk");
    }
    if (st.id === "S10") {
      dropFlags.add("listGen");
      dropFlags.add("listConfirm");
      setConfirmOpen(false);
    }
    if (dropIds.size) {
      setCollected((c) => c.filter((id) => !dropIds.has(id)));
    }
    if (dropFlags.size) {
      setFlags((f) => {
        const next = { ...f };
        dropFlags.forEach((k) => delete next[k]);
        return next;
      });
    }
    const qids = demoStepQuizIds(st, les);
    if (qids.length) {
      setQuizOk((m) => {
        const next = { ...m };
        qids.forEach((id) => delete next[id]);
        return next;
      });
    }
    setTool("");
    setBadTool("");
    setQuiz(null);
    setQuizErr("");
    setHint("");
  }

  async function playCurrentStep() {
    if (mode !== "demo" || playing) return;
    stopPlay();
    resetDemoStepForReplay(step);
    playRef.current = true;
    setPlaying(true);
    locate();
    await sleep(700);
    let guard = 0;
    let pausedOnQuiz = false;
    while (playRef.current && guard++ < 40) {
      const st = playableList.find((s) => s.id === live.current.stepId) || step;
      const q = live.current.quiz;
      if (q) {
        pausedOnQuiz = true;
        playRef.current = false;
        setPlaying(false);
        break;
      }
      const les = packLessonByStep(teachCourse?.pack, st.id);
      if (stepComplete(st, live.current.collected, live.current.flags, live.current.quizOk, "demo", les, live.current.tool))
        break;
      demoAdvanceOnce();
      await sleep(900);
    }
    const playFinished = playRef.current && !pausedOnQuiz;
    playRef.current = false;
    setPlaying(false);
    if (pausedOnQuiz || !playFinished) return;
    const st = playableList.find((s) => s.id === live.current.stepId) || step;
    resetDemoStepForReplay(st);
    locate();
  }

  function stopPlay() {
    playRef.current = false;
    setPlaying(false);
  }

  function openDemoTreePhaseQuiz(item: import("@/lib/phase-quiz").PxzPhaseQuizTreeItem) {
    if (!data || !teachCourse || item.locked) return;
    stopPlay();
    setQuiz(null);
    setQuizErr("");
    setQuizWrongPicks([]);
    setConfirmOpen(false);
    if (item.done) {
      const raw = teachQuizzes(data, teachCourse).find((x) => x.id === item.quiz.id);
      const qz = raw ? resolveLearnerQuiz(data, raw) : item.quiz;
      const rec = data.session.quizRecById?.[item.quiz.id] || syntheticPassedQuizReview(qz);
      setPhaseQuiz(qz);
      setPhaseReview({ score: rec.score, passed: rec.passed, rows: rec.rows });
      setPhaseAns({});
      setPhaseMsg("");
      return;
    }
    setPhaseQuiz(null);
    setPhaseReview(null);
    setPhaseAns({});
    setPhaseMsg("");
    setStepId(item.lastStepId);
    setHint("");
    locate();
  }

  function onNext() {
    if (!complete || quiz || finished || confirmOpen || phaseQuiz) return;
    goNextStep();
  }

  function submitPhaseQuiz() {
    if (!phaseQuiz) return;
    const items = phaseQuiz.questions || [];
    const keyOf = (item: (typeof items)[number], i: number) => item.id || String(i);
    for (let i = 0; i < items.length; i++) {
      if (phaseAns[keyOf(items[i], i)] == null) {
        setPhaseMsg("请完成全部题目后再提交。");
        return;
      }
    }
    const graded = gradeQuizAnswers(items, phaseAns, keyOf);
    const scorePct = quizScorePercent(items, graded);
    const passed = scorePct >= phaseQuiz.pass;
    const rows = graded.map((r) => ({ item: r.item, ok: r.ok, ans: r.ans }));
    setPhaseReview({
      score: scorePct,
      passed,
      rows,
    });
    commit((d) => {
      d.session.quizRecById = {
        ...(d.session.quizRecById || {}),
        [phaseQuiz.id]: { score: scorePct, passed, rows },
      };
    });
    setPhaseMsg("");
  }

  function finishPhaseQuizAfterReview() {
    if (!phaseQuiz || !phaseReview?.passed) return;
    const qid = phaseQuiz.id;
    const scorePct = phaseReview.score;
    commit((d) => {
      d.session.quizById[qid] = true;
      pushArchive(d, `完成《${phaseQuiz.title}》${scorePct} 分`);
    });
    setPhaseQuiz(null);
    setPhaseAns({});
    setPhaseMsg("");
    setPhaseReview(null);
    goNextStep();
  }

  const opGuide = teach ? currentOpGuideFromPack(packLesson, step, simState, currentOpGuide) : "";
  const liveHint = teach
    ? hint ||
      (finished
        ? "S01–S10 已完成。"
        : complete && !quiz && !phaseQuiz
          ? "本步已完成，可点下一步。"
          : opGuide)
    : "";
  const demoFloatVetoLabel =
    quiz && teach ? floatQuizVetoLabel(packLesson, step, quiz.quiz.id, quiz.quiz) : null;
  const playableCount = playableList.length;
  const doneCount = doneIds.filter((id) => playableList.some((s) => s.id === id)).length;
  const meta = `${courseCode} · PXZ50-65 · ${pxzModeLabel(mode)}`;

  return (
    <AppChrome opts={{ hideHead: true, noSide: true }}>
      <div className="sim-page">
        <div className="sim-bar">
          {mode === "exam" ? (
            <button type="button" className="btn-back" onClick={requestExamExit} aria-label="返回">
              返回
            </button>
          ) : (
            <Link className="btn-back" to={courseHref}>
              返回
            </Link>
          )}
          {mode === "practice" ? (
            <button type="button" className="btn btn-ghost sim-bar-restart" onClick={restartPractice}>
              重新开始
            </button>
          ) : null}
          {DEV_STEP_JUMP && (mode === "practice" || mode === "exam" || mode === "demo") ? (
            <div
              className="sim-dev-jump"
              role="group"
              aria-labelledby="sim-dev-jump-title"
              title="开发阶段工具：快速切换步骤，便于联调与演示；正式培训不提供"
            >
              <span id="sim-dev-jump-title" className="sim-dev-jump-kicker">
                开发阶段工具
              </span>
              <label className="sim-dev-jump-field">
                <span className="aside-label">跳步</span>
                <select value={stepId} onChange={(e) => devJumpTo(e.target.value)} aria-label="跳步：选择目标步骤">
                  {playableList.map((s) => (
                    <option key={s.id} value={s.id} disabled={!s.playable}>
                      {pxzNo(s)} {s.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : null}
          <strong>{courseTitle}</strong>
          <span className="meta">{meta}</span>
          <dl className="sim-stats">
            <div className="sim-stat">
              <dt>当前阶段</dt>
              <dd>{step.phase}</dd>
            </div>
            <div className="sim-stat">
              <dt>训练进度</dt>
              <dd className="num">
                {doneCount} / {playableCount}
              </dd>
            </div>
            {mode === "practice" ? (
              <div className="sim-stat">
                <dt>错误次数</dt>
                <dd className="sim-stat-dd-row">
                  <span className={`num sim-stat-err${errorBump ? " is-bump" : ""}`}>{errorCount}</span>
                  <button
                    type="button"
                    className="btn-link sim-stat-view"
                    disabled={errorCount === 0}
                    onClick={() => setErrorLogModalOpen(true)}
                  >
                    查看
                  </button>
                </dd>
              </div>
            ) : null}
            <div className="sim-stat">
              <dt>实训用时</dt>
              <dd className="num">{formatElapsed(elapsed)}</dd>
            </div>
            {mode === "practice" ? (
              <div className="sim-stat">
                <dt>当前得分</dt>
                <dd className="num">{score}</dd>
              </div>
            ) : null}
            {mode === "practice" && practicePassLine != null ? (
              <div className="sim-stat">
                <dt>练习及格</dt>
                <dd className="num">≥{practicePassLine}</dd>
              </div>
            ) : null}
          </dl>
        </div>
        <div className={`sim-body is-learner-sim${slim ? " is-slim" : ""}`}>
          <aside className="sim-tree">
            <div className="sim-tree-head">
              {slim ? null : <p className="aside-label">课程与场景</p>}
              <button
                type="button"
                className="sim-tree-fold"
                aria-label={slim ? "展开目录" : "收起目录"}
                onClick={() => setSlim((v) => !v)}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  {slim ? (
                    <path d="M6 3.5 11 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  ) : (
                    <path d="MDPXZ01023 3.5 5 8l5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  )}
                </svg>
              </button>
            </div>
            {visibleTreeGroups.map((g, si) => {
              const phaseQuizItem =
                mode === "demo" && data && teachCourse
                  ? pxzPhaseQuizTreeItem(data, teachCourse, si, treeQuizList, treeChapterFlat)
                  : null;
              return (
              <div key={g.phase} className="sim-tree-group">
                <p className="aside-label">{g.phase}</p>
                {g.steps.map((s) => {
                  const current = s.id === step.id;
                  const done = doneIds.includes(s.id);
                  const phaseLocked = practiceStepBlocked(data || null, teachCourse, s.id, mode);
                  const locked =
                    !s.playable ||
                    phaseLocked ||
                    (mode === "exam" && s.id !== step.id) ||
                    (mode === "practice" &&
                      s.id !== step.id &&
                      !doneIds.includes(s.id) &&
                      playableList.findIndex((x) => x.id === s.id) > playableList.findIndex((x) => x.id === step.id));
                  return (
                    <button
                      type="button"
                      key={s.id}
                      className={`sim-node${done ? " is-done" : ""}${current ? " is-current" : ""}${locked ? " is-locked" : ""}`}
                      onClick={() => {
                        if (locked) return;
                        if (mode === "demo") stopPlay();
                        setStepId(s.id);
                        setQuiz(null);
                        setPhaseQuiz(null);
                        setConfirmOpen(false);
                        setTool("");
                        setHint("");
                        locate();
                      }}
                    >
                      {pxzNo(s)} {s.title}
                    </button>
                  );
                })}
                {phaseQuizItem ? (
                  <button
                    type="button"
                    key={phaseQuizItem.quiz.id}
                    className={`sim-node sim-node--quiz${phaseQuizItem.done ? " is-done" : ""}${
                      phaseQuiz?.id === phaseQuizItem.quiz.id ? " is-current" : ""
                    }${phaseQuizItem.locked ? " is-locked" : ""}`}
                    disabled={phaseQuizItem.locked}
                    onClick={() => openDemoTreePhaseQuiz(phaseQuizItem)}
                  >
                    <span className="sim-node-quiz-mark" aria-hidden>
                      测
                    </span>
                    {phaseQuizItem.quiz.title}
                  </button>
                ) : null}
              </div>
            );
            })}
            <p className="aside-label sim-tree-foot" style={{ marginTop: 12 }}>
              前置段 {doneCount} / {playableCount}
            </p>
          </aside>
          <section className="sim-stage canvas-bg">
            <CrusherCanvas onPick={handlePick} visual={visual} hoverLabel={pxzPickLabel} />
            {confirmOpen && diagnosisConfirm ? (
              <div className="sim-quiz" role="dialog" aria-label="诊断记录">
                <p className="aside-label">诊断记录</p>
                <h3>{diagnosisConfirm.title}</h3>
                <ul className="sim-checks">
                  {diagnosisConfirm.items.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <p className="muted num" style={{ marginTop: 12, fontSize: 13 }}>
                  {diagnosisSecLeft > 0 ? `${diagnosisSecLeft} 秒后自动关闭并进入答题` : "即将进入答题"}
                </p>
              </div>
            ) : null}
            {phaseQuiz ? (
              <>
                <div className="sim-quiz-backdrop" aria-hidden />
                <div
                  className={`sim-quiz sim-quiz--phase${phaseReview ? (phaseReview.passed ? " is-pass" : " is-fail") : ""}`}
                  role="dialog"
                  aria-label={phaseQuiz.title}
                >
                {phaseReview ? (
                  <>
                    <div className="sim-phase-quiz-result" aria-live="polite">
                      <p className="sim-phase-quiz-result-status">{phaseReview.passed ? "已通过" : "未通过"}</p>
                      <p className="sim-phase-quiz-result-score">
                        <span className="num">{phaseReview.score}</span>
                        <span className="sim-phase-quiz-result-unit">分</span>
                      </p>
                      <p className="sim-phase-quiz-result-title muted">{phaseQuiz.title}</p>
                    </div>
                    <div className="sim-phase-quiz-body">
                      <QuizReviewBlock rows={phaseReview.rows} className="sim-phase-quiz-review" />
                    </div>
                    <footer className="sim-phase-quiz-foot">
                      {phaseReview.passed ? (
                        search.reviewQid ? (
                          <Link className="btn btn-primary" to={courseHref}>
                            返回章节
                          </Link>
                        ) : (
                          <button type="button" className="btn btn-primary" onClick={finishPhaseQuizAfterReview}>
                            进入下一阶段
                          </button>
                        )
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => {
                              setPhaseReview(null);
                              setPhaseAns({});
                              setPhaseMsg("");
                            }}
                          >
                            重新作答
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => {
                              setPhaseQuiz(null);
                              setPhaseReview(null);
                              setPhaseAns({});
                              setPhaseMsg("");
                            }}
                          >
                            关闭
                          </button>
                        </>
                      )}
                    </footer>
                  </>
                ) : (
                  <>
                    <header className="sim-phase-quiz-head">
                      <p className="aside-label">
                        阶段随堂测
                        <span className="sim-phase-quiz-meta num"> · {(phaseQuiz.questions || []).length} 题</span>
                      </p>
                      <h3>{phaseQuiz.title}</h3>
                    </header>
                    <div className="sim-phase-quiz-body">
                      {(phaseQuiz.questions || []).map((item, i) => {
                        const qid = item.id || String(i);
                        return (
                          <div className="sim-phase-q" key={qid}>
                            <p>
                              {i + 1}. {item.q}
                            </p>
                            <div className="sim-quiz-opts">
                              {(item.options || []).map((opt, j) => (
                                <button
                                  type="button"
                                  key={opt}
                                  className={`sim-quiz-opt${phaseAns[qid] === j ? " is-picked" : ""}`}
                                  onClick={() => setPhaseAns((prev) => ({ ...prev, [qid]: j }))}
                                >
                                  <span className="num">{String.fromCharCode(65 + j)}</span>
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <footer className="sim-phase-quiz-foot">
                      <button type="button" className="btn btn-primary" onClick={submitPhaseQuiz}>
                        提交
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          setPhaseQuiz(null);
                          setPhaseReview(null);
                          setPhaseAns({});
                          setPhaseMsg("");
                        }}
                      >
                        关闭
                      </button>
                      {phaseMsg ? <p className="sim-quiz-err">{phaseMsg}</p> : null}
                    </footer>
                  </>
                )}
                </div>
              </>
            ) : null}
            {quiz ? (
              <div
                className={`sim-quiz${demoFloatVetoLabel ? " has-veto" : ""}`}
                role="dialog"
                aria-label={quiz.quiz.id}
              >
                <div className="sim-quiz-head">
                  <p className="aside-label">
                    {quiz.quiz.id}
                    {teach ? " · 演示已标出答案" : ""}
                  </p>
                  {demoFloatVetoLabel ? (
                    <span className="sim-quiz-veto-tag">{demoFloatVetoLabel}</span>
                  ) : null}
                </div>
                <h3>{quiz.quiz.q}</h3>
                <div className="sim-quiz-opts">
                  {quiz.quiz.options.map((opt, i) => (
                    <button
                      type="button"
                      key={opt}
                      className={`sim-quiz-opt${teach && i === quiz.quiz.a ? " is-answer" : ""}${
                        !teach && quizWrongPicks.includes(i) ? " is-wrong-pick" : ""
                      }`}
                      onClick={() => answerQuiz(i)}
                    >
                      <span className="num">{String.fromCharCode(65 + i)}</span>
                      {opt}
                    </button>
                  ))}
                </div>
                {quizErr ? <p className="sim-quiz-err">{quizErr}</p> : null}
              </div>
            ) : null}
            {liveHint ? (
              <p className="sim-hint">
                <span className="sim-guide-k">操作指引</span>
                <span className="sim-guide-v">{liveHint}</span>
              </p>
            ) : null}
          </section>
          <aside className="sim-dock">
            <section className="sim-block">
              <p className="aside-label">当前步骤</p>
              <h2>
                {pxzNo(step)} {step.title}
              </h2>
              {teach ? (
                <ul className="sim-checks">
                  {checks.map((c) => (
                    <li key={c.label} className={c.done ? "is-done" : ""}>
                      {c.done ? "✓ " : ""}
                      {c.label}
                    </li>
                  ))}
                </ul>
              ) : learner ? (
                <>
                  {complete ? <p className="sim-dock-status">本步已完成</p> : null}
                  {checks.some((c) => c.done) ? (
                    <>
                      <p className="aside-label sim-dock-done-head">已完成</p>
                      <ul className="sim-checks sim-checks-done-only">
                        {checks
                          .filter((c) => c.done)
                          .map((c) => (
                            <li key={c.label} className="is-done">
                              ✓ {c.label}
                            </li>
                          ))}
                      </ul>
                    </>
                  ) : null}
                </>
              ) : null}
              {mode === "demo" ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ marginTop: 8 }}
                  onClick={playing ? stopPlay : playCurrentStep}
                  disabled={finished}
                >
                  {playing ? "停止" : "播放"}
                </button>
              ) : null}
            </section>
            {showDockOpPrompt ? (
              <section className="sim-block">
                <p className="aside-label">操作提示</p>
                <p className="sim-dock-prompt">{dockOpPrompt}</p>
              </section>
            ) : null}
            {sceneCheckListActive && (listStyle === "progress" || checkListRows.length > 0) ? (
              <section className="sim-block">
                <p className="aside-label">{listTitle}</p>
                {checkListRows.length > 0 ? (
                  <ul className="sim-checks">
                    {checkListRows.map((t) => {
                      const done = t.modelId ? collected.includes(t.modelId) : false;
                      return (
                        <li key={t.modelId || t.label} className={done ? "is-done" : ""}>
                          {done ? "✓ " : ""}
                          {t.label}
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </section>
            ) : null}
            {heldDock.show ? (
              <section className="sim-block">
                <p className="aside-label">当前持有</p>
                <p className="sim-msg">{heldDock.text}</p>
              </section>
            ) : null}
            {showDockRisk ? (
              <section className="sim-block">
                <p className="aside-label">风险提示</p>
                <p className="sim-msg">{dockRiskText}</p>
              </section>
            ) : null}
            <button type="button" className="btn btn-primary sim-dock-next" onClick={onNext} disabled={!complete || !!quiz || !!phaseQuiz || confirmOpen || finished}>
              下一步
            </button>
          </aside>
        </div>
      </div>
      {errorLogModalOpen && learner ? (
        <Modal
          title="操作记录"
          wide
          onClose={() => setErrorLogModalOpen(false)}
          cancel={false}
          okLabel="关闭"
          onConfirm={() => setErrorLogModalOpen(false)}
        >
          <p className="muted" style={{ marginTop: 0 }}>
            共 <span className="num">{errorCount}</span> 次操作错误，当前得分 <span className="num">{score}</span>
            {mode === "practice" && practicePassLine != null ? (
              <>
                ，练习及格线 <span className="num">{practicePassLine}</span>
              </>
            ) : null}
            。
          </p>
          {errorLog.length ? (
            <div className="table-wrap" style={{ marginTop: 12 }}>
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
                  {errorLog.map((row, i) => (
                    <tr key={`${row.summary}-${i}`}>
                      <td>{row.stepTitle || row.stepId}</td>
                      <td>
                        {row.opId ? (
                          <span className="mono">
                            {row.opId}
                            {row.opDoneLabel ? ` ${row.opDoneLabel}` : ""}
                          </span>
                        ) : (
                          row.opDoneLabel || "—"
                        )}
                      </td>
                      <td>{row.opHow || "—"}</td>
                      <td>{row.faultKind}</td>
                      <td className="num">−{row.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">尚无记录。</p>
          )}
        </Modal>
      ) : null}
      {demoCompleteModalOpen && mode === "demo" ? (
        <Modal
          title="演示学习完成"
          extraClass="modal-sim-milestone"
          onClose={() => setDemoCompleteModalOpen(false)}
          cancel={false}
          okLabel="进入练习"
          onConfirm={() => {
            void navigate({ to: simHref, search: {} });
          }}
          footerExtra={
            <button type="button" className="btn btn-ghost" onClick={() => setDemoCompleteModalOpen(false)}>
              稍后
            </button>
          }
        >
          <p className="modal-sim-milestone-lead">
            你已完成 {playableList[0]?.id || "S01"}–{playableList[playableList.length - 1]?.id || "S10"} 演示步骤，已熟悉本课流程。
          </p>
          <p className="muted modal-sim-milestone-sub">练习模式将按操作计分并记录进度，退出后可继续。</p>
        </Modal>
      ) : null}
      {examExitOpen && mode === "exam" ? (
        <Modal
          title="离开将自动交卷"
          extraClass="modal-sim-milestone is-fail"
          onClose={() => setExamExitOpen(false)}
          okLabel="确认交卷并离开"
          onConfirm={confirmExamExitSubmit}
        >
          <p>考核中途不可退出。确认离开后将自动交卷。</p>
          <p className="muted" style={{ marginTop: 8 }}>
            未完成全部步骤将记为不及格，不以当前过程分判定合格。
          </p>
        </Modal>
      ) : null}
      {runResultModalOpen && (mode === "practice" || mode === "exam") ? (
        <Modal
          title={
            vetoEnded
              ? mode === "exam"
                ? "考核未通过"
                : "练习未通过"
              : mode === "exam"
                ? runPassed
                  ? "考核通过"
                  : "考核未通过"
                : runPassed
                  ? "练习达标"
                  : "练习未达标"
          }
          extraClass={`modal-sim-milestone${runPassed ? "" : " is-fail"}`}
          onClose={() => setRunResultModalOpen(false)}
          cancel={false}
          okLabel={
            mode === "exam" ? "返回考试中心" : runPassed ? "返回课程" : "继续练习"
          }
          onConfirm={() => {
            if (mode === "exam") {
              void navigate({ to: "/learn", search: { tab: "exam" } });
              return;
            }
            if (runPassed) {
              void navigate({ to: courseHref });
              return;
            }
            setRunResultModalOpen(false);
            setFinished(false);
          }}
          footerExtra={
            mode === "practice" && runPassed ? (
              <button type="button" className="btn btn-ghost" onClick={() => setRunResultModalOpen(false)}>
                稍后
              </button>
            ) : mode === "practice" && !runPassed ? (
              <>
                <button type="button" className="btn btn-ghost" onClick={() => restartPractice()}>
                  重新开始
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setRunResultModalOpen(false);
                    void navigate({ to: courseHref });
                  }}
                >
                  返回课程
                </button>
              </>
            ) : null
          }
        >
          <p className="modal-sim-milestone-score">
            <span className="num">{score}</span>
            {runPassLine != null ? <span className="muted"> / {runPassLine}</span> : null}
          </p>
          <p className="modal-sim-milestone-lead">
            {vetoEnded
              ? mode === "exam"
                ? `触发${vetoEnded}，成绩已记录并交卷。`
                : `触发${vetoEnded}，本轮已终止，须重新开始。`
              : mode === "exam"
                ? !examAllStepsDone
                  ? "未完成全部步骤，已按不及格交卷。过程分仅作记录。"
                  : runPassed
                    ? "成绩已回传考试中心。"
                    : "未达到及格线，成绩已记录。"
                : runPassed
                  ? "过程分已记入学习档案。"
                  : "未达到练习及格线。可继续练习或重新开始，课程不算完成。"}
          </p>
          <p className="muted modal-sim-milestone-sub">
            用时 <span className="num">{formatElapsed(elapsed)}</span>
            {runErrorCount ? (
              <>
                ，操作错误 <span className="num">{runErrorCount}</span> 次
              </>
            ) : (
              "，无操作错误"
            )}
            。
          </p>
          {runErrorCount ? (
            <ul className="modal-sim-milestone-errors">
              {errorLog.map((row, i) => (
                <li key={`${row.stepId}-${row.faultKind}-${row.opId || ""}-${i}`}>
                  <p className="modal-sim-milestone-err-line1">
                    <span className="modal-sim-milestone-err-step">{row.stepTitle || row.stepId}</span>
                    <span className="num modal-sim-milestone-err-pts">−{row.points}</span>
                  </p>
                  <p className="modal-sim-milestone-err-line2">
                    {simErrorOpDetail(row)} · {row.faultKind}
                  </p>
                </li>
              ))}
            </ul>
          ) : null}
        </Modal>
      ) : null}
      {belowPassModalOpen && practicePassLine != null ? (
        <Modal
          title="得分低于练习要求"
          onClose={() => setBelowPassModalOpen(false)}
          cancel={false}
          okLabel="继续练习"
          onConfirm={() => setBelowPassModalOpen(false)}
          footerExtra={
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setBelowPassModalOpen(false);
                restartPractice();
              }}
            >
              重新开始
            </button>
          }
        >
          <p>
            当前得分 <span className="num">{score}</span>，低于练习及格线 <span className="num">{practicePassLine}</span>
            。你可以继续练习本课，或重新开始练习。
          </p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}

function derivedHighlight(
  step: PxzStep,
  collected: string[],
  flags: Record<string, boolean>,
  tool: string,
  quizOk: Record<string, boolean>,
  packLesson?: import("@/types/training").CourseLesson,
  simState?: { collected: string[]; flags: Record<string, boolean>; quizOk: Record<string, boolean>; tool: string },
) {
  if (packLesson && simState) {
    const fromPack = highlightNextSceneTarget(packLesson, step, simState, nextCollect);
    if (fromPack) return fromPack;
  }
  if (step.id === "S06" && quizOk.Q03 && step.collect?.length) {
    return step.collect.find((id) => !collected.includes(id)) || null;
  }
  if (step.id === "S07") {
    if (!flags.permitOpen) return "MDPXZ01037";
    const permits = ["MDPXZ01035", "MDPXZ01036"];
    const missP = permits.find((id) => !collected.includes(id));
    if (missP) return missP;
    return nextCollect(step, collected);
  }
  if (step.id === "S10") {
    const miss = nextCollect(step, collected);
    if (miss) return miss;
    if (!flags.listGen) return "MDPXZ01050";
    return null;
  }
  if (step.collect) return nextCollect(step, collected);
  if (step.quizAfter === "action" && !flags.stopped) return "obj-ctrl";
  const beat = nextBeat(step, flags);
  if (!beat) return null;
  if (step.id === "S03" && !flags.hvOpen) return "MDPXZ01014";
  if (beat.tool && tool !== beat.tool) return beat.tool;
  return beat.pick;
}



