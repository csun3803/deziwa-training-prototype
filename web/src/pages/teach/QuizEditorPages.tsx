import { Navigate, useParams } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useEffect, useMemo, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData } from "@/hooks/useTrainingData";
import { hitKw, uid, uniqVals } from "@/lib/clone";
import {
  applyTypeToQuizQuestion,
  canEditCourseContent,
  canEditQuiz,
  courseContentLocked,
  courseLockHint,
  ensureQuizQuestionIds,
  newBlankQuizQuestion,
  beginQuizRevise,
  publishQuizItem,
  quizIssues,
  quizQuestionFromBank,
  quizStatusLabel,
  QUIZ_EDITOR_TYPES,
  QUIZ_SECTION_TITLES,
  insertQuizQuestionsByType,
  quizSectionTitleForType,
} from "@/lib/course-editor";
import { defaultBankIdForCourse, optionLetter, remapAnswerIndex } from "@/lib/paper-editor";
import { JUDGE_OPTIONS } from "@/lib/question-bank";
import { pushAudit, teachQuizzes, theoryBanks } from "@/lib/domain";
import type { Question, TeachCourse, TeachQuiz, TeachQuizQuestion, TrainingData } from "@/types/training";

/** 0 表示不限时 */
export const QUIZ_MINUTES_UNLIMITED = 0;

export function QuizSettingsModal({
  quiz,
  locked,
  onClose,
  onConfirm,
}: {
  quiz: TeachQuiz;
  locked: boolean;
  onClose: () => void;
  onConfirm: (form: { title: string; pass: number }) => boolean | void;
}) {
  const [title, setTitle] = useState(quiz.title);
  const [pass, setPass] = useState(String(quiz.pass));
  const theory = quiz.kind !== "sim";

  return (
    <Modal title="随堂测设置" onClose={onClose} onConfirm={() => onConfirm({ title: title.trim(), pass: Number(pass) || quiz.pass }) ?? true}>
      <label className="field-lab">
        测试名称
        <input className="field" disabled={locked} value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      {theory ? (
        <label className="field-lab">
          及格线
          <input className="field num" disabled={locked} value={pass} onChange={(e) => setPass(e.target.value)} />
        </label>
      ) : null}
      {!theory ? <p className="muted">三维练习在学员端完成。</p> : null}
          {locked ? <p className="muted">已发布未进修订、或课程未开放编辑时不可改设置。</p> : null}
    </Modal>
  );
}

function quizBankPool(data: TrainingData, bankId?: string) {
  const banks = theoryBanks(data).filter((b) => !bankId || bankId === "全部" || b.id === bankId);
  const out: Question[] = [];
  banks.forEach((b) =>
    (b.questions || []).forEach((q) => {
      if (q.type === "单选" || q.type === "判断" || q.type === "多选") out.push(q);
    }),
  );
  return out;
}

function patchCourseQuiz(
  commit: (fn: (d: TrainingData) => void) => void,
  courseId: string,
  quizId: string,
  fn: (quiz: TeachQuiz) => void,
) {
  commit((d) => {
    const course = d.teachCourses.find((c) => c.id === courseId);
    if (!course) return;
    const quiz = teachQuizzes(d, course).find((x) => x.id === quizId);
    if (!quiz) return;
    ensureQuizQuestionIds(quiz);
    fn(quiz);
  });
}

function quizQIndex(questions: TeachQuizQuestion[], qid: string) {
  return questions.findIndex((x) => x.id === qid);
}

function courseQuizEditGate(data: TrainingData | null, course?: TeachCourse, quiz?: TeachQuiz) {
  const courseEditable = course ? canEditCourseContent(course) : false;
  let locked = !courseEditable;
  let lockMsg =
    data && course && courseContentLocked(data, course)
      ? courseLockHint(data, course)
      : "课程未开放编辑。请从课程页选择「编辑」或「升版」。";
  if (!locked && quiz?.status === "已发布" && !quiz.revising) {
    locked = true;
    lockMsg = "已发布不可直接改题。点顶栏「编辑」进入草稿修订；学员已打开的仍看旧版，未打开的发布后用新版。";
  }
  return { editable: !locked, locked, lockMsg, courseEditable };
}

function QuizPreviewModal({ quiz, onClose }: { quiz: TeachQuiz; onClose: () => void }) {
  const items = quiz.questions || [];
  return (
    <Modal title={`预览 · ${quiz.title}`} wide cancel={false} okLabel="关闭" onClose={onClose}>
      <p className="muted" style={{ marginTop: 0 }}>
        {items.length} 题 · 及格 <span className="num">{quiz.pass}</span> · 不限时
      </p>
      {items.length
        ? items.map((item, i) => (
            <div key={item.id || i} className="exam-q" style={{ marginTop: 12 }}>
              <h3 style={{ fontSize: 14, margin: "0 0 8px" }}>
                {i + 1}. {item.q} <span className="tag tag-mute">{item.type}</span>
              </h3>
              {(item.options || []).map((o, j) => {
                const keys =
                  item.type === "多选"
                    ? Array.isArray(item.a)
                      ? item.a
                      : []
                    : [typeof item.a === "number" ? item.a : 0];
                const on = keys.indexOf(j) >= 0;
                return (
                  <label key={j} className={on ? "paper-opt is-key" : ""} style={{ display: "block", marginBottom: 6 }}>
                    <input type={item.type === "多选" ? "checkbox" : "radio"} disabled checked={on} /> {optionLetter(j)}. {o}
                  </label>
                );
              })}
            </div>
          ))
        : <p className="muted">还没有题目。</p>}
    </Modal>
  );
}

function BankFoldIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M10 3.5 5 8l5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function QuizEditorPage() {
  const { id: courseId, qid: quizId } = useParams({ strict: false }) as { id: string; qid: string };
  const { data, commit } = useTrainingData();
  const [qid, setQid] = useState("");
  const [bankOpen, setBankOpen] = useState(true);
  const [delConfirm, setDelConfirm] = useState(false);
  const [bankSrc, setBankSrc] = useState<string | null>(null);
  const [bankType, setBankType] = useState("全部");
  const [bankKw, setBankKw] = useState("");
  const [bankPick, setBankPick] = useState<Record<string, boolean>>({});
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishIssues, setPublishIssues] = useState<string[] | null>(null);
  const [editConfirm, setEditConfirm] = useState(false);

  const course = data?.teachCourses.find((c) => c.id === courseId);
  const quiz = data && course ? teachQuizzes(data, course).find((x) => x.id === quizId) : undefined;
  const questions = quiz?.questions || [];
  const qi = qid ? quizQIndex(questions, qid) : -1;
  const q = qi >= 0 ? questions[qi] : null;
  const { locked, lockMsg, courseEditable } = courseQuizEditGate(data ?? null, course, quiz);
  const quizDraft = quiz ? quiz.status !== "已发布" : false;
  const quizPublishedLocked = !!(quiz && quiz.status === "已发布" && !quiz.revising);

  useEffect(() => {
    if (!data || !course || !quiz) return;
    commit((d) => {
      const row = d.teachCourses.find((c) => c.id === courseId);
      const qz = row && teachQuizzes(d, row).find((x) => x.id === quizId);
      if (qz) ensureQuizQuestionIds(qz);
    });
  }, [courseId, quizId, data, course, quiz, commit]);

  useEffect(() => {
    if (!questions.length) {
      setQid("");
      return;
    }
    if (!qid || !questions.some((x) => x.id === qid)) setQid(questions[0].id || "");
  }, [questions, qid]);

  useEffect(() => {
    if (locked) setBankOpen(false);
  }, [locked]);

  useEffect(() => {
    setBankSrc(null);
    setBankType("全部");
    setBankPick({});
  }, [quizId]);

  const issues = useMemo(() => (quiz && !locked ? quizIssues(quiz) : []), [quiz, locked]);

  const defaultBank = data && course ? defaultBankIdForCourse(data, course.id) : "";
  const bankFilter = bankSrc ?? (defaultBank || "全部");
  const pool = data ? quizBankPool(data, bankFilter) : [];
  const bankOpts = data ? theoryBanks(data) : [];
  const onQuizBank = new Set(questions.map((item) => item.bankQid).filter(Boolean));
  const bankList = pool.filter((item) => {
    if (onQuizBank.has(item.id)) return false;
    if (bankType !== "全部" && item.type !== bankType) return false;
    return hitKw(bankKw, [item.q, item.type]);
  });

  const typeOpts = ["全部", ...uniqVals(pool, "type")];

  const chrome = { crumb: ["课程管理", course?.title || "", quiz?.title || ""], hideHead: true, noSide: true as const };
  const backTo = `/teach/courses/${courseId}?tab=quiz`;
  if (!data) return null;
  if (!course || !quiz) {
    return (
      <AppChrome opts={{ crumb: ["课程管理"] }}>
        <p>未找到随堂测。</p>
      </AppChrome>
    );
  }

  function patchQuiz(fn: (row: TeachQuiz) => void) {
    patchCourseQuiz(commit, courseId, quizId, fn);
  }

  function tryPublish() {
    if (!quiz) return;
    const issues = quiz.kind === "sim" ? [] : quizIssues(quiz);
    if (issues.length) {
      setPublishIssues(issues);
      return;
    }
    commit((d) => {
      const row = d.teachCourses.find((c) => c.id === courseId);
      const qz = row && teachQuizzes(d, row).find((x) => x.id === quizId);
      if (!qz) return;
      publishQuizItem(qz);
      pushAudit(d, "课程管理", "发布随堂测", qz.title);
    });
  }

  function barAct(simOnly: boolean) {
    return (
      <div className="paper-ed-bar-act">
        {!simOnly ? (
          <button type="button" className="btn btn-sm" onClick={() => setPreviewOpen(true)}>
            预览
          </button>
        ) : null}
        <button type="button" className="btn btn-sm" onClick={() => setSettingsOpen(true)}>
          设置
        </button>
        {courseEditable && quizDraft ? (
          <button type="button" className="btn btn-sm btn-primary" onClick={tryPublish}>
            发布
          </button>
        ) : null}
        {courseEditable && quizPublishedLocked ? (
          <button type="button" className="btn btn-sm" onClick={() => setEditConfirm(true)}>
            编辑
          </button>
        ) : null}
        <Link className="btn btn-sm" to={backTo}>
          返回
        </Link>
      </div>
    );
  }

  if (quiz.kind === "sim") {
    return (
      <AppChrome opts={chrome}>
        <div className="paper-ed is-bank-off">
          <div className="paper-ed-bar">
            <div className="paper-ed-bar-title">
              <h2>{quiz.title}</h2>
              <StatusTag label={quizStatusLabel(quiz)} />
              <span className="tag tag-mute">三维练习</span>
            </div>
            {barAct(true)}
          </div>
          {quiz.revising ? (
            <div className="paper-ed-muted" style={{ padding: "0 1.25rem", marginTop: 8 }}>
              修订中：学员端仍展示上一版；发布本草稿后，未进入过该测的学员将看到新版。
            </div>
          ) : null}
          {locked ? (
            <div className="paper-ed-alert">{lockMsg}</div>
          ) : null}
          <p className="muted" style={{ padding: "1rem 1.25rem" }}>
            三维随堂练习在学员端完成；名称与规则点顶栏「设置」。
          </p>
        </div>
        {settingsOpen ? (
          <QuizSettingsModal
            quiz={quiz}
            locked={locked}
            onClose={() => setSettingsOpen(false)}
            onConfirm={(form) => {
              if (!form.title) return false;
              if (quiz && !canEditQuiz(course, quiz)) return false;
              patchQuiz((row) => {
                row.title = form.title;
                row.minutes = QUIZ_MINUTES_UNLIMITED;
                if (row.kind !== "sim") row.pass = form.pass;
              });
              setSettingsOpen(false);
              return true;
            }}
          />
        ) : null}
        {previewOpen ? <QuizPreviewModal quiz={quiz} onClose={() => setPreviewOpen(false)} /> : null}
        {publishIssues ? (
          <Modal title="发布前校验" okLabel="返回修改" cancel={false} onClose={() => setPublishIssues(null)}>
            <p className="muted">{publishIssues.join("；")}</p>
          </Modal>
        ) : null}
        {editConfirm ? (
          <Modal
            title="修订随堂测"
            okLabel="进入草稿"
            onClose={() => setEditConfirm(false)}
            onConfirm={() => {
              commit((d) => {
                const row = d.teachCourses.find((c) => c.id === courseId);
                const qz = row && teachQuizzes(d, row).find((x) => x.id === quizId);
                if (!qz || !beginQuizRevise(qz)) return;
                pushAudit(d, "课程管理", "修订随堂测", qz.title);
              });
              setEditConfirm(false);
              return true;
            }}
          >
            <p>进入草稿后可改题；学员端继续展示当前已发布内容。发布新版后，尚未进入过该测的学员将看到新版。</p>
          </Modal>
        ) : null}
      </AppChrome>
    );
  }

  return (
    <AppChrome opts={chrome}>
      <div className={`paper-ed${bankOpen ? "" : " is-bank-off"}`}>
        <div className="paper-ed-bar">
          <div className="paper-ed-bar-title">
            <h2>{quiz.title}</h2>
            <StatusTag label={quizStatusLabel(quiz)} />
            <span className="tag tag-mute">不计入正式成绩</span>
          </div>
          {barAct(false)}
        </div>
        {quiz.revising ? (
          <div className="paper-ed-muted" style={{ padding: "0 1.25rem", marginTop: 8 }}>
            修订中：学员端仍展示上一版；发布本草稿后，未进入过该测的学员将看到新版。
          </div>
        ) : null}
        {locked ? (
          <div className="paper-ed-alert">{lockMsg}</div>
        ) : issues.length ? (
          <div className="paper-ed-alert">{issues.join("；")}</div>
        ) : null}
        <div className="paper-ed-body">
          <aside className="paper-ed-tree">
            <div className="paper-tree-kpi">
              <span>
                及格线 <b className="num">{quiz.pass}</b>
              </span>
              <span>
                题数 <b className="num">{questions.length}</b>
              </span>
              {locked ? null : (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    const blank = newBlankQuizQuestion();
                    patchQuiz((row) => row.questions.push(blank));
                    setQid(blank.id!);
                  }}
                >
                  新建
                </button>
              )}
            </div>
            <div className="paper-tree-list">
              {QUIZ_SECTION_TITLES.map((secTitle, si) => {
                const secItems = questions
                  .map((item, idx) => ({ item, idx }))
                  .filter(({ item }) => quizSectionTitleForType(item.type) === secTitle);
                return (
                  <div
                    className={`paper-tree-sec${secItems.length ? "" : " is-empty"}`}
                    key={secTitle}
                  >
                    <div className="paper-tree-sec-h">
                      {["一", "二", "三", "四"][si] || si + 1}、{secTitle}
                    </div>
                    {secItems.length
                      ? secItems.map(({ item }, j) => (
                          <div
                            key={item.id || `q-${si}-${j}`}
                            className={`paper-tree-q${qid === item.id ? " is-current" : ""}`}
                            role="button"
                            tabIndex={0}
                            onClick={() => item.id && setQid(item.id)}
                            onKeyDown={(ev) => {
                              if (ev.key === "Enter" && item.id) setQid(item.id);
                            }}
                          >
                            <b className="num">
                              {questions.findIndex((x) => x.id === item.id) + 1}
                            </b>
                            <span>{item.q.trim() || "（未填写题干）"}</span>
                          </div>
                        ))
                      : null}
                  </div>
                );
              })}
            </div>
          </aside>
          <section className="paper-ed-main">
            {!q ? (
              <div className="paper-ed-empty">从右侧题库勾选题目插入，或左侧新建题目。</div>
            ) : (
              <>
                <div className="paper-q-head">
                  <span className="tag tag-info">{q.type}</span>
                  <span className="muted">第 {qi + 1} 题</span>
                  {locked ? null : (
                    <>
                      <select
                        className="field"
                        style={{ width: 96 }}
                        value={q.type}
                        onChange={(ev) => {
                          const type = ev.target.value;
                          patchQuiz((row) => {
                            const cur = row.questions[qi];
                            if (cur) applyTypeToQuizQuestion(cur, type);
                          });
                        }}
                      >
                        {QUIZ_EDITOR_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <div className="paper-q-ops" style={{ marginLeft: "auto" }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            const copy: TeachQuizQuestion = { ...JSON.parse(JSON.stringify(q)), id: uid("tqq") };
                            copy.q = `${q.q}（副本）`.trim();
                            patchQuiz((row) => {
                              row.questions.splice(qi + 1, 0, copy);
                            });
                            setQid(copy.id!);
                          }}
                        >
                          复制
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={qi <= 0}
                          onClick={() => {
                            const curId = q.id;
                            patchQuiz((row) => {
                              if (qi <= 0) return;
                              const [item] = row.questions.splice(qi, 1);
                              row.questions.splice(qi - 1, 0, item);
                            });
                            const prev = questions[qi - 1];
                            if (prev?.id) setQid(prev.id);
                            else if (curId) setQid(curId);
                          }}
                        >
                          上移
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={qi >= questions.length - 1}
                          onClick={() => {
                            const curId = q.id;
                            patchQuiz((row) => {
                              if (qi >= row.questions.length - 1) return;
                              const [item] = row.questions.splice(qi, 1);
                              row.questions.splice(qi + 1, 0, item);
                            });
                            const next = questions[qi + 1];
                            if (next?.id) setQid(next.id);
                            else if (curId) setQid(curId);
                          }}
                        >
                          下移
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => setDelConfirm(true)}>
                          删除
                        </button>
                      </div>
                    </>
                  )}
                </div>
                <label className="field-lab">
                  题干
                  <textarea
                    className="field paper-area"
                    readOnly={locked}
                    defaultValue={q.q}
                    key={`${q.id}-stem`}
                    onBlur={(ev) =>
                      patchQuiz((row) => {
                        const cur = row.questions[qi];
                        if (cur) cur.q = ev.target.value;
                      })
                    }
                  />
                </label>
                <div className="paper-opt-list">
                  {(q.options || []).map((text, i) => {
                    const keys =
                      q.type === "多选"
                        ? Array.isArray(q.a)
                          ? q.a
                          : []
                        : [typeof q.a === "number" ? q.a : 0];
                    const on = keys.indexOf(i) >= 0;
                    return (
                      <div
                        key={i}
                        className={`paper-opt${on ? " is-key" : ""}`}
                        draggable={!locked && q.type !== "判断"}
                        onDragStart={(ev) => {
                          if (q.type === "判断") return;
                          ev.dataTransfer.setData("text/plain", `o:${i}`);
                        }}
                        onDragOver={(ev) => ev.preventDefault()}
                        onDrop={(ev) => {
                          if (q.type === "判断") return;
                          ev.preventDefault();
                          const raw = ev.dataTransfer.getData("text/plain");
                          if (!raw.startsWith("o:")) return;
                          const from = Number(raw.slice(2));
                          const to = i;
                          if (from === to) return;
                          patchQuiz((row) => {
                            const cur = row.questions[qi];
                            if (!cur?.options) return;
                            const item = cur.options.splice(from, 1)[0];
                            cur.options.splice(to, 0, item);
                            cur.a = remapAnswerIndex(cur.a, from, to) as number;
                          });
                        }}
                      >
                        <button
                          type="button"
                          className="paper-opt-key"
                          disabled={locked}
                          aria-label="正确答案"
                          onClick={() => {
                            patchQuiz((row) => {
                              const cur = row.questions[qi];
                              if (!cur) return;
                              if (cur.type === "多选") {
                                const curA = Array.isArray(cur.a) ? cur.a.slice() : [];
                                const at = curA.indexOf(i);
                                if (at >= 0) curA.splice(at, 1);
                                else curA.push(i);
                                cur.a = curA.sort((a, b) => a - b);
                              } else {
                                cur.a = i;
                              }
                            });
                          }}
                        >
                          {optionLetter(i)}
                        </button>
                        {locked || q.type === "判断" ? (
                          <input
                            className="field"
                            disabled={q.type === "判断"}
                            readOnly={q.type !== "判断"}
                            tabIndex={-1}
                            value={q.type === "判断" ? JUDGE_OPTIONS[i] ?? text : text}
                          />
                        ) : (
                          <input
                            className="field"
                            defaultValue={text}
                            key={`${q.id}-opt-${i}`}
                            onBlur={(ev) => {
                              patchQuiz((row) => {
                                const cur = row.questions[qi];
                                if (cur?.options) cur.options[i] = ev.target.value;
                              });
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
                {locked || q.type === "判断" ? null : (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() =>
                      patchQuiz((row) => {
                        const cur = row.questions[qi];
                        if (!cur) return;
                        cur.options = cur.options || [];
                        cur.options.push("");
                      })
                    }
                  >
                    添加选项
                  </button>
                )}
                <label className="field-lab" style={{ marginTop: 12 }}>
                  解析
                  <textarea
                    className="field paper-area"
                    readOnly={locked}
                    rows={3}
                    placeholder="提交后向学员展示"
                    defaultValue={q.explain || ""}
                    key={`${q.id}-explain`}
                    onBlur={(ev) =>
                      patchQuiz((row) => {
                        const cur = row.questions[qi];
                        if (cur) cur.explain = ev.target.value;
                      })
                    }
                  />
                </label>
              </>
            )}
          </section>
          <aside className="paper-ed-bank">
            <div className="paper-bank-h">
              <strong>题库</strong>
              <div className="paper-bank-h-act">
                <button type="button" className="paper-bank-fold" aria-label="收起题库" onClick={() => setBankOpen(false)}>
                  <BankFoldIcon />
                </button>
              </div>
            </div>
            <div className="paper-bank-filters">
              <label className="paper-bank-filter">
                <span>题型</span>
                <select className="field" value={bankType} onChange={(e) => setBankType(e.target.value)}>
                  {typeOpts.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="paper-bank-filter">
                <span>名称</span>
                <input
                  className="field"
                  placeholder="题干"
                  value={bankKw}
                  onChange={(e) => setBankKw(e.target.value)}
                />
              </label>
              <label className="paper-bank-filter">
                <span>题库</span>
                <select
                  className="field"
                  value={bankFilter}
                  onChange={(e) => {
                    setBankSrc(e.target.value);
                    setBankType("全部");
                    setBankPick({});
                  }}
                >
                  <option value="全部">全部</option>
                  {bankOpts.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="paper-bank-list">
              {locked ? (
                <p className="paper-tree-empty">已发布，不可插题</p>
              ) : bankList.length ? (
                bankList.map((item) => (
                  <label key={item.id} className="paper-bank-item">
                    <input
                      type="checkbox"
                      checked={Boolean(bankPick[item.id])}
                      onChange={(ev) => setBankPick((prev) => ({ ...prev, [item.id]: ev.target.checked }))}
                    />
                    <span className="paper-bank-item-body">
                      <span className="paper-bank-item-type">{item.type}</span>
                      <b>{item.q}</b>
                    </span>
                  </label>
                ))
              ) : (
                <p className="paper-tree-empty">没有可插入的题目</p>
              )}
            </div>
            {locked ? null : (
              <div className="paper-bank-foot">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const ids = Object.keys(bankPick).filter((k) => bankPick[k]);
                    const items = ids
                      .map((bid) => pool.find((x) => x.id === bid))
                      .map((bq) => (bq ? quizQuestionFromBank(bq) : null))
                      .filter((x): x is TeachQuizQuestion => Boolean(x));
                    if (!items.length) return;
                    patchQuiz((row) => {
                      row.questions = insertQuizQuestionsByType(row.questions, items);
                    });
                    setQid(items[items.length - 1].id!);
                    setBankPick({});
                  }}
                >
                  插入勾选
                </button>
              </div>
            )}
          </aside>
        </div>
        {!bankOpen ? (
          <button type="button" className="paper-bank-dock" aria-label="展开题库" title="题库" onClick={() => setBankOpen(true)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M6 3.5 11 8 6 12.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>题库</span>
          </button>
        ) : null}
      </div>
      {delConfirm ? (
        <Modal
          title="删除题目"
          okLabel="删除"
          onClose={() => setDelConfirm(false)}
          onConfirm={() => {
            const at = qi;
            const remain = questions.filter((_, i) => i !== at);
            patchQuiz((row) => row.questions.splice(at, 1));
            setQid(remain[Math.max(0, at - 1)]?.id || "");
            return true;
          }}
        >
          <p>确定删除本题？</p>
        </Modal>
      ) : null}
      {settingsOpen ? (
        <QuizSettingsModal
          quiz={quiz}
          locked={locked}
          onClose={() => setSettingsOpen(false)}
          onConfirm={(form) => {
            if (!form.title) return false;
            patchQuiz((row) => {
              row.title = form.title;
              row.minutes = QUIZ_MINUTES_UNLIMITED;
              if (row.kind !== "sim") row.pass = form.pass;
            });
            setSettingsOpen(false);
            return true;
          }}
        />
      ) : null}
      {previewOpen ? <QuizPreviewModal quiz={quiz} onClose={() => setPreviewOpen(false)} /> : null}
      {publishIssues ? (
        <Modal title="发布前校验" okLabel="返回修改" cancel={false} onClose={() => setPublishIssues(null)}>
          <p className="muted">{publishIssues.join("；")}</p>
        </Modal>
      ) : null}
      {editConfirm ? (
        <Modal
          title="修订随堂测"
          okLabel="进入草稿"
          onClose={() => setEditConfirm(false)}
          onConfirm={() => {
            commit((d) => {
              const row = d.teachCourses.find((c) => c.id === courseId);
              const qz = row && teachQuizzes(d, row).find((x) => x.id === quizId);
              if (!qz || !beginQuizRevise(qz)) return;
              pushAudit(d, "课程管理", "修订随堂测", qz.title);
            });
            setEditConfirm(false);
            return true;
          }}
        >
          <p>进入草稿后可改题；学员端继续展示当前已发布内容。发布新版后，尚未进入过该测的学员将看到新版。</p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}

export function QuizSettingsPage() {
  const { id: courseId, qid: quizId } = useParams({ strict: false }) as { id: string; qid: string };
  return <Navigate to="/teach/courses/$id/quizzes/$qid" params={{ id: courseId, qid: quizId }} replace />;
}

export function QuizPreviewPage() {
  const { id: courseId, qid: quizId } = useParams({ strict: false }) as { id: string; qid: string };
  return <Navigate to="/teach/courses/$id/quizzes/$qid" params={{ id: courseId, qid: quizId }} replace />;
}