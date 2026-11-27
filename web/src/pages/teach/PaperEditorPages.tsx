import { useNavigate, useParams } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useEffect, useRef, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { POST_OPTS } from "@/data/seed";
import { cloneQuestion } from "@/data/runtime";
import { useTrainingData } from "@/hooks/useTrainingData";
import { hitKw, uid, uniqVals } from "@/lib/clone";
import { paperById, pushAudit } from "@/lib/domain";
import {
  banksForPaperKind,
  cnSect,
  clonePaperRecord,
  defaultBankIdForCourse,
  ensurePaperEdit,
  freezePaper,
  isObjectiveQ,
  isSubjectiveQ,
  optionLetter,
  paperBankPool,
  canUnpublishPaper,
  paperEvenScores,
  paperHasAnswers,
  paperInsertQuestions,
  paperIssues,
  paperInUse,
  paperLocked,
  paperMoveQuestion,
  paperQById,
  paperQuestionsOrdered,
  paperTheoryQuestions,
  paperTotalScore,
  remapAnswerIndex,
  stemHtmlOf,
  syncPaperQids,
  unpublishPaper,
} from "@/lib/paper-editor";
import {
  applyPaperSimCourse,
  applyPaperTheoryCourse,
  paperRequiresSimCourse,
  paperShowsSimCourse,
  paperShowsTheoryCourse,
  simTeachCourses,
  theoryTeachCourses,
} from "@/lib/paper-course";
import { isSopOnlyKind, isSopScoreItem, isTheoryPaperKind } from "@/lib/paper-kind";
import { joinPostLabels, parsePostLabels } from "@/lib/question-bank";
import type { Paper, Question, TrainingData } from "@/types/training";

function withPaper(data: TrainingData, id: string, fn: (p: Paper) => void) {
  const row = data.papers.find((x) => x.id === id);
  if (row) fn(row);
}

function paperAnswerLabel(q: Question) {
  if (isSubjectiveQ(q)) return q.refAnswer || "";
  if (q.type === "多选") {
    const keys = Array.isArray(q.a) ? q.a : [];
    return keys.map((i) => optionLetter(i)).join("、");
  }
  if (typeof q.a === "number") return optionLetter(q.a);
  return "";
}

function insertStemChip(el: HTMLElement | null, kind: string) {
  if (!el) return;
  el.focus();
  const bits: Record<string, string> = {
    img: '<span class="stem-chip">图 作业现场.jpg</span>',
    math: '<span class="stem-math">P = F / A</span>',
    table:
      '<table class="stem-table"><tr><th>项</th><th>值</th></tr><tr><td>力矩</td><td>—</td></tr></table>',
    audio: '<span class="stem-chip">音频 现场声.mp3</span>',
  };
  if (kind === "bold") {
    document.execCommand("bold");
    return;
  }
  document.execCommand("insertHTML", false, bits[kind] || "");
}

function moveTreeQuestion(data: TrainingData, p: Paper, qid: string, destQid: string | null, destSecId: string | null) {
  const fromSec = (p.sections || []).find((s) => s.qids.indexOf(qid) >= 0);
  if (!fromSec) return;
  fromSec.qids = fromSec.qids.filter((id) => id !== qid);
  if (destQid) {
    const toSec = (p.sections || []).find((s) => s.qids.indexOf(destQid) >= 0);
    if (!toSec) return;
    const i = toSec.qids.indexOf(destQid);
    toSec.qids.splice(i, 0, qid);
  } else if (destSecId) {
    const toSec = (p.sections || []).find((s) => s.id === destSecId);
    if (toSec) toSec.qids.push(qid);
  }
  syncPaperQids(p);
}

function moveTreeSection(p: Paper, secId: string, destSecId: string) {
  if (!p.sections) return;
  const from = p.sections.findIndex((s) => s.id === secId);
  const to = p.sections.findIndex((s) => s.id === destSecId);
  if (from < 0 || to < 0 || from === to) return;
  const [sec] = p.sections.splice(from, 1);
  p.sections.splice(to, 0, sec);
  syncPaperQids(p);
}

export function PaperDetailPage() {
  return <PaperEditorPage />;
}

export function PaperEditorPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();
  const [qid, setQid] = useState("");
  const [bankOpen, setBankOpen] = useState(true);
  const [bankFiltersOpen, setBankFiltersOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [publishIssues, setPublishIssues] = useState<string[] | null>(null);
  const [delConfirm, setDelConfirm] = useState(false);
  const [unpublishConfirm, setUnpublishConfirm] = useState(false);
  const [bankSrc, setBankSrc] = useState<string | null>(null);
  const [bankType, setBankType] = useState("全部");
  const [bankPoint, setBankPoint] = useState("全部");
  const [bankDiff, setBankDiff] = useState("全部");
  const [bankKw, setBankKw] = useState("");
  const [bankPick, setBankPick] = useState<Record<string, boolean>>({});
  const stemRef = useRef<HTMLDivElement>(null);

  const p = data ? paperById(data, id) : undefined;

  useEffect(() => {
    if (!data || !p) return;
    if (p.sections?.length && (p.questions?.length || !p.qids?.length)) return;
    commit((d) => withPaper(d, id, (row) => ensurePaperEdit(d, row)));
  }, [id, data, p?.sections?.length, p?.questions?.length, commit]);

  const locked = data && p ? paperLocked(data, p) : false;
  const sopOnly = p ? isSopOnlyKind(p.kind) : false;
  const theoryOn = p ? isTheoryPaperKind(p.kind) : false;
  const qs = p ? (sopOnly ? [] : paperTheoryQuestions(p)) : [];
  const q = (p && qid ? paperQById(p, qid) : null) || qs[0] || null;
  const qIndex = q ? qs.findIndex((x) => x.id === q.id) + 1 : 0;

  useEffect(() => {
    if (!qs.length) {
      setQid("");
      return;
    }
    if (!qid || !qs.some((x) => x.id === qid)) setQid(qs[0].id);
  }, [qs, qid]);

  useEffect(() => {
    if (locked) setBankOpen(false);
  }, [locked]);

  useEffect(() => {
    setBankSrc(null);
    setBankType("全部");
    setBankPoint("全部");
    setBankPick({});
  }, [p?.id]);

  const issues = data && p && !locked ? paperIssues(data, p) : [];
  const total = p ? paperTotalScore(p, theoryOn) : 0;
  const indexOf: Record<string, number> = {};
  qs.forEach((item, i) => {
    indexOf[item.id] = i + 1;
  });

  const bankFilter = bankSrc ?? (p?.bankId || "全部");
  const pool =
    data && p && theoryOn ? paperBankPool(data, p, bankFilter).filter((item) => !isSopScoreItem(item)) : [];
  const bankOpts = data && p ? banksForPaperKind(data, p.kind) : [];
  const onPaperBank = new Set(qs.map((x) => x.bankQid || x.id));
  const bankList = pool.filter((item) => {
    if (onPaperBank.has(item.id)) return false;
    if (bankType !== "全部" && item.type !== bankType) return false;
    if (bankPoint !== "全部" && item.point !== bankPoint) return false;
    if (theoryOn && bankDiff !== "全部" && !isSopScoreItem(item) && (item.difficulty || "中") !== bankDiff) return false;
    return hitKw(bankKw, [item.q, item.point, item.type]);
  });
  const inUse = Boolean(data && p && paperInUse(data, p));
  const canUnpublish = Boolean(data && p && canUnpublishPaper(data, p));

  function patchPaper(fn: (row: Paper) => void) {
    commit((d) => {
      withPaper(d, id, fn);
    });
  }

  function saveStem() {
    if (!q || !stemRef.current || locked) return;
    patchPaper((row) => {
      const cur = paperQById(row, q.id);
      if (!cur || !stemRef.current) return;
      cur.stemHtml = stemRef.current.innerHTML;
      cur.q = (stemRef.current.textContent || "").replace(/\s+/g, " ").trim() || cur.q;
    });
  }

  if (!data) return null;
  if (!p) {
    return (
      <AppChrome opts={{ crumb: ["考试管理", "试卷"] }}>
        <p>未找到试卷。</p>
      </AppChrome>
    );
  }

  const typeOpts = ["全部", ...uniqVals(pool, "type")];
  const pointOpts = ["全部", ...uniqVals(pool, "point")];

  function doPublish() {
    if (!data || !p) return;
    const list = paperIssues(data, p);
    if (list.length) {
      setPublishIssues(list);
      return;
    }
    commit((d) => {
      const row = d.papers.find((x) => x.id === p.id);
      if (row) {
        freezePaper(d, row);
        pushAudit(d, "考试管理", "发布试卷", row.title);
      }
    });
  }

  function doClone() {
    if (!data || !p) return;
    const copy = clonePaperRecord(data, p);
    commit((d) => {
      d.papers.push(copy);
      pushAudit(d, "考试管理", "复制试卷", copy.title);
    });
    void navigate({ to: "/teach/papers/$id", params: { id: copy.id } });
  }

  const simHref = p.simCourseId ? `/teach/courses/${p.simCourseId}` : "";

  if (sopOnly) {
    const publishBlock = issues.length ? issues.join("；") : "";
    return (
      <AppChrome opts={{ crumb: ["考试管理", "试卷", p.title], hideHead: true }}>
        <div className="page-head">
          <div>
            <h2 className="course-focus-title">{p.title}</h2>
            <p className="muted">
              实训考试内容在关联实训课程中维护；本场次及格线与时长由培训班次配置。
            </p>
          </div>
          <div className="paper-ed-bar-act">
            <button type="button" className="btn btn-sm" onClick={() => setSettingsOpen(true)}>
              设置
            </button>
            {p.status === "已发布" ? null : (
              <button type="button" className="btn btn-sm btn-primary" onClick={doPublish}>
                发布
              </button>
            )}
            {canUnpublish ? (
              <button type="button" className="btn btn-sm" onClick={() => setUnpublishConfirm(true)}>
                撤回
              </button>
            ) : null}
            <button type="button" className="btn btn-sm" onClick={doClone}>
              复制
            </button>
            <Link className="btn btn-sm" to="/teach/papers">
              返回
            </Link>
          </div>
        </div>
        <div className="panel">
          <div className="panel-body">
            <p>
              实训课程{" "}
              {simHref ? (
                <Link className="btn-link" to={simHref}>
                  {p.simCourse || p.simCourseId}
                </Link>
              ) : (
                <span className="muted">未指定 · 请在设置中选择</span>
              )}
            </p>
            {publishBlock ? <p className="paper-ed-alert">{publishBlock}</p> : null}
          </div>
        </div>
        {publishIssues ? (
          <Modal title="发布前校验" okLabel="返回修改" cancel={false} onClose={() => setPublishIssues(null)}>
            <p>{publishIssues.join("；")}</p>
          </Modal>
        ) : null}
        {unpublishConfirm ? (
          <Modal
            title="撤回草稿"
            okLabel="撤回"
            onClose={() => setUnpublishConfirm(false)}
            onConfirm={() => {
              commit((d) => {
                const row = d.papers.find((x) => x.id === p.id);
                if (row) {
                  unpublishPaper(row);
                  pushAudit(d, "考试管理", "撤回试卷", row.title);
                }
              });
              return true;
            }}
          >
            <p>撤回为草稿后可继续改设置；重新发布后可被培训班次选用。</p>
          </Modal>
        ) : null}
        {settingsOpen ? <PaperSettingsModal id={id} onClose={() => setSettingsOpen(false)} /> : null}
      </AppChrome>
    );
  }

  return (
    <AppChrome opts={{ crumb: ["考试管理", "试卷", p.title], hideHead: true }}>
      <div className={`paper-ed${bankOpen ? "" : " is-bank-off"}`}>
        <div className="paper-ed-bar">
          <div className="paper-ed-bar-title">
            <h2>{p.title}</h2>
            <StatusTag label={p.status} />
            {inUse ? <StatusTag label="已锁定" /> : null}
          </div>
          <div className="paper-ed-bar-act">
            <Link className="btn btn-sm" to={`/teach/papers/${p.id}/preview`}>
              预览
            </Link>
            <button type="button" className="btn btn-sm" onClick={() => setSettingsOpen(true)}>
              设置
            </button>
            {p.status === "已发布" ? null : (
              <button type="button" className="btn btn-sm btn-primary" onClick={doPublish}>
                发布
              </button>
            )}
            {canUnpublish ? (
              <button type="button" className="btn btn-sm" onClick={() => setUnpublishConfirm(true)}>
                撤回
              </button>
            ) : null}
            <button type="button" className="btn btn-sm" onClick={doClone}>
              复制
            </button>
            <Link className="btn btn-sm" to="/teach/papers">
              返回
            </Link>
          </div>
        </div>
        {locked ? (
          <div className={`paper-ed-alert${inUse ? " is-lock" : ""}`}>
            {inUse ? "已有考试或作答记录，不可改原卷。请复制为新试卷。" : "已发布。修改请先撤回为草稿。"}
          </div>
        ) : issues.length ? (
          <div className="paper-ed-alert">{issues.join("；")}</div>
        ) : null}
        <div className="paper-ed-body">
          <aside className="paper-ed-tree">
            <div className="paper-tree-kpi">
              <span>
                总分 <b className="num">{total}</b>
              </span>
              <span>
                题数 <b className="num">{qs.length}</b>
              </span>
              {locked ? null : (
                <button type="button" className="btn btn-sm" onClick={() => patchPaper((row) => paperEvenScores(row))}>
                  均分
                </button>
              )}
            </div>
            <div className="paper-tree-list">
              {!qs.length ? <p className="paper-tree-empty">还没有题目</p> : null}
              {(p.sections || []).map((sec, si) => {
                const secQids = sec.qids.filter((qidItem) => qs.some((x) => x.id === qidItem));
                if (!secQids.length) return null;
                return (
                <div className="paper-tree-sec" key={sec.id} data-sec={sec.id}>
                  <div
                    className="paper-tree-sec-h"
                    draggable={!locked}
                    onDragStart={(ev) => {
                      ev.dataTransfer.setData("text/plain", `s:${sec.id}`);
                    }}
                    onDragOver={(ev) => ev.preventDefault()}
                    onDrop={(ev) => {
                      ev.preventDefault();
                      const raw = ev.dataTransfer.getData("text/plain");
                      if (raw.startsWith("s:")) {
                        patchPaper((row) => moveTreeSection(row, raw.slice(2), sec.id));
                      } else if (raw.startsWith("q:")) {
                        patchPaper((row) => moveTreeQuestion(data, row, raw.slice(2), null, sec.id));
                      }
                    }}
                  >
                    {cnSect(si)}、{sec.title}
                  </div>
                  {secQids.map((qidItem) => {
                    const qq = paperQById(p, qidItem);
                    if (!qq) return null;
                    return (
                      <div
                        key={qq.id}
                        className={`paper-tree-q${qid === qq.id ? " is-current" : ""}`}
                        role="button"
                        tabIndex={0}
                        draggable={!locked}
                        onClick={() => setQid(qq.id)}
                        onKeyDown={(ev) => {
                          if (ev.key === "Enter") setQid(qq.id);
                        }}
                        onDragStart={(ev) => ev.dataTransfer.setData("text/plain", `q:${qq.id}`)}
                        onDragOver={(ev) => ev.preventDefault()}
                        onDrop={(ev) => {
                          ev.preventDefault();
                          const raw = ev.dataTransfer.getData("text/plain");
                          if (raw.startsWith("q:")) {
                            patchPaper((row) => moveTreeQuestion(data, row, raw.slice(2), qq.id, null));
                          }
                        }}
                      >
                        <b className="num">{indexOf[qq.id]}</b>
                        <span>{qq.q}</span>
                        <em className="num">{Number(qq.score) || 0}</em>
                      </div>
                    );
                  })}
                </div>
              );
              })}
            </div>
          </aside>
          <section className="paper-ed-main">
            {!q ? (
              <div className="paper-ed-empty">
                {locked ? "没有题目。" : "从右侧题库勾选题目插入。"}
              </div>
            ) : (
              <>
                <div className="paper-q-head">
                  <span className="tag tag-info">{q.type}</span>
                  <span className="muted">第 {qIndex} 题</span>
                  <label className="paper-score-lab">
                    分值{" "}
                    <input
                      className="field num"
                      value={Number(q.score) || 0}
                      readOnly={locked}
                      onChange={(ev) => {
                        const v = Number(ev.target.value) || 0;
                        patchPaper((row) => {
                          const cur = paperQById(row, q.id);
                          if (cur) cur.score = v;
                        });
                      }}
                    />
                  </label>
                  {locked ? null : (
                    <div className="paper-q-ops">
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          patchPaper((row) => {
                            const cur = paperQById(row, q.id);
                            const sec = (row.sections || []).find((s) => s.qids.indexOf(q.id) >= 0);
                            if (!cur || !sec) return;
                            const copy = cloneQuestion(cur);
                            copy.id = uid("pq");
                            copy.bankQid = cur.bankQid;
                            copy.q = `${cur.q}（副本）`;
                            row.questions = row.questions || [];
                            row.questions.push(copy);
                            const at = sec.qids.indexOf(q.id);
                            sec.qids.splice(at + 1, 0, copy.id);
                            syncPaperQids(row);
                            setQid(copy.id);
                          });
                        }}
                      >
                        复制
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => patchPaper((row) => paperMoveQuestion(row, q.id, -1))}
                      >
                        上移
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => patchPaper((row) => paperMoveQuestion(row, q.id, 1))}
                      >
                        下移
                      </button>
                      <button type="button" className="btn btn-sm" onClick={() => setDelConfirm(true)}>
                        删除
                      </button>
                    </div>
                  )}
                </div>
                {locked ? (
                  <div className="paper-stem-view" dangerouslySetInnerHTML={{ __html: stemHtmlOf(q) }} />
                ) : (
                  <div className="paper-rte">
                    <div className="paper-rte-bar">
                      {(["bold", "img", "math", "table", "audio"] as const).map((k) => (
                        <button
                          key={k}
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            insertStemChip(stemRef.current, k);
                            saveStem();
                          }}
                        >
                          {k === "bold" ? "B" : k === "img" ? "图片" : k === "math" ? "公式" : k === "table" ? "表格" : "音频"}
                        </button>
                      ))}
                    </div>
                    <div
                      key={q.id}
                      className="paper-stem"
                      ref={stemRef}
                      contentEditable
                      role="textbox"
                      suppressContentEditableWarning
                      dangerouslySetInnerHTML={{ __html: stemHtmlOf(q) }}
                      onBlur={saveStem}
                    />
                  </div>
                )}
                {isObjectiveQ(q) ? (
                  <>
                    <div className="paper-opt-list">
                      {(q.options || []).map((text, i) => {
                        const keys =
                          q.type === "多选" ? (Array.isArray(q.a) ? q.a : []) : [Number(q.a)];
                        const on = keys.indexOf(i) >= 0;
                        return (
                          <div
                            key={i}
                            className={`paper-opt${on ? " is-key" : ""}`}
                            draggable={!locked}
                            onDragStart={(ev) => ev.dataTransfer.setData("text/plain", `o:${i}`)}
                            onDragOver={(ev) => ev.preventDefault()}
                            onDrop={(ev) => {
                              ev.preventDefault();
                              const raw = ev.dataTransfer.getData("text/plain");
                              if (!raw.startsWith("o:")) return;
                              const from = Number(raw.slice(2));
                              const to = i;
                              if (from === to) return;
                              patchPaper((row) => {
                                const cur = paperQById(row, q.id);
                                if (!cur?.options) return;
                                const item = cur.options.splice(from, 1)[0];
                                cur.options.splice(to, 0, item);
                                cur.a = remapAnswerIndex(cur.a, from, to);
                              });
                            }}
                          >
                            <button
                              type="button"
                              className="paper-opt-key"
                              disabled={locked}
                              aria-label="正确答案"
                              onClick={() => {
                                patchPaper((row) => {
                                  const cur = paperQById(row, q.id);
                                  if (!cur || !isObjectiveQ(cur)) return;
                                  const idx = i;
                                  if (cur.type === "多选") {
                                    const curA = Array.isArray(cur.a) ? cur.a.slice() : [];
                                    const at = curA.indexOf(idx);
                                    if (at >= 0) curA.splice(at, 1);
                                    else curA.push(idx);
                                    cur.a = curA.sort((a, b) => a - b);
                                  } else cur.a = idx;
                                });
                              }}
                            >
                              {optionLetter(i)}
                            </button>
                            {locked ? (
                              <span className="paper-opt-text">{text}</span>
                            ) : (
                              <input
                                className="field"
                                value={text}
                                onChange={(ev) => {
                                  patchPaper((row) => {
                                    const cur = paperQById(row, q.id);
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
                          patchPaper((row) => {
                            const cur = paperQById(row, q.id);
                            if (!cur || cur.type === "判断") return;
                            cur.options = cur.options || [];
                            cur.options.push("");
                          })
                        }
                      >
                        添加选项
                      </button>
                    )}
                  </>
                ) : null}
                {isSubjectiveQ(q) ? (
                  <div className="paper-subj">
                    <label className="field-lab">
                      参考答案
                      <textarea
                        className="field paper-area"
                        readOnly={locked}
                        value={q.refAnswer || ""}
                        onChange={(ev) =>
                          patchPaper((row) => {
                            const cur = paperQById(row, q.id);
                            if (cur) cur.refAnswer = ev.target.value;
                          })
                        }
                      />
                    </label>
                    <label className="field-lab">
                      评分标准
                      <textarea
                        className="field paper-area"
                        readOnly={locked}
                        value={q.rubric || ""}
                        onChange={(ev) =>
                          patchPaper((row) => {
                            const cur = paperQById(row, q.id);
                            if (cur) cur.rubric = ev.target.value;
                          })
                        }
                      />
                    </label>
                    <label className="switch-row">
                      {locked ? null : (
                        <span className="switch">
                          <input
                            type="checkbox"
                            checked={Boolean(q.allowAttach)}
                            onChange={(ev) =>
                              patchPaper((row) => {
                                const cur = paperQById(row, q.id);
                                if (cur) cur.allowAttach = ev.target.checked;
                              })
                            }
                          />
                          <i className="switch-ui" />
                        </span>
                      )}
                      允许上传附件
                    </label>
                  </div>
                ) : null}
                {isSopScoreItem(q) ? (
                  <label className="field-lab">
                    步骤
                    <input
                      className="field"
                      readOnly={locked}
                      value={q.point || ""}
                      onChange={(ev) =>
                        patchPaper((row) => {
                          const cur = paperQById(row, q.id);
                          if (cur) cur.point = ev.target.value;
                        })
                      }
                    />
                  </label>
                ) : null}
              </>
            )}
          </section>
          {theoryOn ? (
          <aside className="paper-ed-bank">
            <div className="paper-bank-h">
              <strong>题库</strong>
              <div className="paper-bank-h-act">
                <button
                  type="button"
                  className="paper-bank-fold is-ghost"
                  aria-label={bankFiltersOpen ? "收起筛选" : "展开筛选"}
                  aria-expanded={bankFiltersOpen}
                  onClick={() => setBankFiltersOpen((v) => !v)}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M3 5.5h10M3 8h10M3 10.5h6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  className="paper-bank-fold"
                  aria-label="收起题库"
                  onClick={() => setBankOpen(false)}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="MD010 3.5 5 8l5 4.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
            {bankFiltersOpen ? (
            <div className="paper-bank-filters">
              {theoryOn ? (
                <label className="paper-bank-filter">
                  <span>题库</span>
                  <select
                    className="field"
                    value={bankFilter}
                    onChange={(e) => {
                      setBankSrc(e.target.value);
                      setBankType("全部");
                      setBankPoint("全部");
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
              ) : null}
              <label className="paper-bank-filter">
                <span>题型</span>
                <select className="field" value={bankType} onChange={(e) => setBankType(e.target.value)}>
                  {typeOpts.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="paper-bank-filter">
                <span>知识点</span>
                <select className="field" value={bankPoint} onChange={(e) => setBankPoint(e.target.value)}>
                  {pointOpts.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              {theoryOn ? (
                <label className="paper-bank-filter">
                  <span>难度</span>
                  <select className="field" value={bankDiff} onChange={(e) => setBankDiff(e.target.value)}>
                    {["全部", "易", "中", "难"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              ) : null}
              <label className="paper-bank-filter">
                <span>名称</span>
                <input
                  className="field"
                  placeholder="题干 / 知识点"
                  value={bankKw}
                  onChange={(e) => setBankKw(e.target.value)}
                />
              </label>
            </div>
            ) : null}
            <div className="paper-bank-list">
              {locked ? (
                <p className="paper-tree-empty">已锁定，不可插题</p>
              ) : bankList.length ? (
                bankList.map((item) => (
                  <label key={item.id} className="paper-bank-item">
                    <input
                      type="checkbox"
                      checked={Boolean(bankPick[item.id])}
                      onChange={(ev) => setBankPick((prev) => ({ ...prev, [item.id]: ev.target.checked }))}
                    />
                    <span>
                      <b>{item.q}</b>
                      <i>
                        {item.type} · {item.point || ""}
                        {item.difficulty ? ` · ${item.difficulty}` : ""}
                      </i>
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
                      .filter((x): x is Question => Boolean(x));
                    if (!items.length) return;
                    patchPaper((row) => {
                      const next = paperInsertQuestions(row, items, undefined, qid);
                      if (next) setQid(next);
                    });
                    setBankPick({});
                  }}
                >
                  插入勾选
                </button>
              </div>
            )}
          </aside>
          ) : null}
        </div>
        {theoryOn && !bankOpen ? (
          <button
            type="button"
            className="paper-bank-dock"
            aria-label="展开题库"
            title="题库"
            onClick={() => setBankOpen(true)}
          >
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
      {settingsOpen && data && p ? (
        <PaperSettingsModal id={id} onClose={() => setSettingsOpen(false)} />
      ) : null}
      {publishIssues ? (
        <Modal
          title="发布前校验"
          okLabel="返回修改"
          cancel={false}
          onClose={() => setPublishIssues(null)}
          onConfirm={() => setPublishIssues(null)}
        >
          <ul className="paper-issue-list">
            {publishIssues.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </Modal>
      ) : null}
      {delConfirm ? (
        <Modal
          title="删除题目"
          okLabel="删除"
          onClose={() => setDelConfirm(false)}
          onConfirm={() => {
            patchPaper((row) => {
              row.questions = (row.questions || []).filter((x) => x.id !== qid);
              syncPaperQids(row);
              const left = paperQuestionsOrdered(row);
              setQid(left[0]?.id || "");
            });
            return true;
          }}
        >
          <p>{paperHasAnswers(data, p) ? "该试卷已有作答记录，删除后不可恢复。" : "确定删除本题？"}</p>
        </Modal>
      ) : null}
      {unpublishConfirm ? (
        <Modal
          title="撤回草稿"
          okLabel="撤回"
          onClose={() => setUnpublishConfirm(false)}
          onConfirm={() => {
            commit((d) => {
              const row = d.papers.find((x) => x.id === p.id);
              if (row) {
                unpublishPaper(row);
                pushAudit(d, "考试管理", "撤回试卷", row.title);
              }
            });
            return true;
          }}
        >
          <p>撤回为草稿后可继续改题；重新发布后可被培训班次选用。</p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}

function PaperSettingsModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, commit } = useTrainingData();
  const p = data ? paperById(data, id) : undefined;
  const postOptions = data ? data.dicts.find((d) => d.id === "d-post")?.items || [...POST_OPTS] : [...POST_OPTS];
  const banks = data && p ? banksForPaperKind(data, p.kind) : [];

  useEffect(() => {
    if (!data || !p) return;
    commit((d) => withPaper(d, id, (row) => ensurePaperEdit(d, row)));
  }, [id, data, commit, p]);

  if (!data || !p) return null;

  const locked = paperLocked(data, p);
  const theoryCourses = theoryTeachCourses(data);
  const simCourses = simTeachCourses(data);

  function togglePost(name: string) {
    commit((d) =>
      withPaper(d, id, (row) => {
        const cur = row.audiencePosts?.length ? row.audiencePosts : parsePostLabels(row.posts);
        const next = cur.indexOf(name) >= 0 ? cur.filter((x) => x !== name) : [...cur, name];
        row.audiencePosts = next;
        row.posts = joinPostLabels(next);
      }),
    );
  }

  function inheritCoursePosts(d: TrainingData, row: Paper, course: { id: string; posts: string }, withBank: boolean) {
    row.posts = course.posts;
    row.audiencePosts = parsePostLabels(course.posts);
    if (withBank && isTheoryPaperKind(row.kind) && !row.bankId) {
      row.bankId = defaultBankIdForCourse(d, course.id);
    }
  }

  function onTheoryCourseChange(courseId: string) {
    commit((d) =>
      withPaper(d, id, (row) => {
        const course = d.teachCourses.find((c) => c.id === courseId);
        applyPaperTheoryCourse(row, course);
        if (course) inheritCoursePosts(d, row, course, true);
      }),
    );
  }

  function onSimCourseChange(courseId: string) {
    commit((d) =>
      withPaper(d, id, (row) => {
        const course = d.teachCourses.find((c) => c.id === courseId);
        applyPaperSimCourse(row, course);
        if (course) inheritCoursePosts(d, row, course, false);
      }),
    );
  }

  return (
    <Modal title="试卷设置" okLabel="关闭" cancel={false} wide onClose={onClose}>
      <div className="exam-set-meta">
        <StatusTag label={p.status} />
      </div>
      <label className="field-lab">
        试卷名称
        <input
          className="field"
          disabled={locked}
          value={p.title}
          onChange={(e) => commit((d) => withPaper(d, id, (row) => { row.title = e.target.value; }))}
        />
      </label>
      <label className="field-lab">
        类型
        <input className="field" value={p.kind} disabled />
      </label>
      {paperShowsTheoryCourse(p.kind) ? (
        <label className="field-lab">
          理论课程
          <select
            className="field"
            disabled={locked}
            value={p.theoryCourseId || ""}
            onChange={(e) => onTheoryCourseChange(e.target.value)}
          >
            <option value="">不关联</option>
            {theoryCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {paperShowsSimCourse(p.kind) ? (
        <>
          <label className="field-lab">
            实训课程
            <select
              className="field"
              disabled={locked}
              value={p.simCourseId || ""}
              onChange={(e) => onSimCourseChange(e.target.value)}
            >
              <option value="">{paperRequiresSimCourse(p.kind) ? "请选择实训课程" : "不关联"}</option>
              {simCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
          {p.simCourseId ? (
            <p>
              <Link className="btn-link" to={`/teach/courses/${p.simCourseId}`}>
                前往实训课程
              </Link>
            </p>
          ) : null}
        </>
      ) : null}
      {isTheoryPaperKind(p.kind) ? (
        <label className="field-lab">
          默认题库
          <select
            className="field"
            disabled={locked}
            value={p.bankId || ""}
            onChange={(e) => commit((d) => withPaper(d, id, (row) => { row.bankId = e.target.value; }))}
          >
            <option value="">不指定</option>
            {banks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <p className="pane-label">岗位</p>
      <div className="people-checks">
        {postOptions.map((name) => (
          <label key={name}>
            <input
              type="checkbox"
              disabled={locked}
              checked={(p.audiencePosts || parsePostLabels(p.posts)).indexOf(name) >= 0}
              onChange={() => togglePost(name)}
            />{" "}
            {name}
          </label>
        ))}
      </div>
      <p className="muted" style={{ marginTop: 12 }}>
        理论课程仅作标签。含实训须指定实训课程作为考试内容。不及格是否重学、重学哪门由方案前置课程决定。
      </p>
    </Modal>
  );
}

export function PaperSettingsPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const navigate = useNavigate();
  const { data } = useTrainingData();
  const p = data ? paperById(data, id) : undefined;

  if (!data || !p) {
    return (
      <AppChrome opts={{ crumb: ["考试管理", "试卷"] }}>
        <p>未找到试卷。</p>
      </AppChrome>
    );
  }

  return (
    <AppChrome opts={{ crumb: ["考试管理", "试卷", p.title], hideHead: true }}>
      <PaperSettingsModal id={id} onClose={() => void navigate({ to: "/teach/papers/$id", params: { id } })} />
    </AppChrome>
  );
}

export function PaperPreviewPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { data } = useTrainingData();
  const p = data ? paperById(data, id) : undefined;

  if (!data || !p) {
    return (
      <AppChrome opts={{ crumb: ["考试管理", "试卷"] }}>
        <p>未找到试卷。</p>
      </AppChrome>
    );
  }
  if (p.sections && !p.questions?.length) ensurePaperEdit(data, p);
  const sopOnlyPreview = isSopOnlyKind(p.kind);
  const qs = sopOnlyPreview ? [] : paperTheoryQuestions(p);

  return (
    <AppChrome opts={{ crumb: ["考试管理", "试卷管理", p.title, "预览"], back: `/teach/papers/${id}` }}>
      <div className="course-focus">
        <div className="page-head">
          <div>
            <h2 className="course-focus-title">{p.title}</h2>
            <p className="muted">
              {p.kind} · {sopOnlyPreview ? "实训考" : `${qs.length} 题`} · {p.minutes} 分钟 · 及格 {p.pass}
            </p>
            {p.simCourseId ? (
              <p className="muted">
                实训内容见{" "}
                <Link className="btn-link" to={`/teach/courses/${p.simCourseId}`}>
                  {p.simCourse || p.simCourseId}
                </Link>
              </p>
            ) : null}
          </div>
        </div>
        {qs.length
          ? qs.map((q, i) => (
              <div key={q.id} className="exam-q">
                <h3>
                  {i + 1}. <span dangerouslySetInnerHTML={{ __html: stemHtmlOf(q) }} />{" "}
                  <span className="muted num">{Number(q.score) || 0} 分</span>
                </h3>
                {isSubjectiveQ(q) ? (
                  <>
                    <textarea className="field paper-area" readOnly placeholder="作答区" />
                    {q.allowAttach ? <p className="muted">可上传附件</p> : null}
                    {q.refAnswer ? <p className="muted">参考答案：{q.refAnswer}</p> : null}
                    {q.rubric ? <p className="muted">评分标准：{q.rubric}</p> : null}
                  </>
                ) : isSopScoreItem(q) ? (
                  <p className="muted">
                    {q.type} · {q.point || ""}
                    {q.rubric ? ` · ${q.rubric}` : ""}
                  </p>
                ) : (
                  <>
                    {(q.options || []).map((o, j) => {
                      const keys = q.type === "多选" ? (Array.isArray(q.a) ? q.a : []) : [Number(q.a)];
                      const on = keys.indexOf(j) >= 0;
                      return (
                        <label key={j} className={on ? "paper-opt is-key" : ""} style={{ display: "block", marginBottom: 6 }}>
                          <input type={q.type === "多选" ? "checkbox" : "radio"} disabled checked={on} /> {o}
                        </label>
                      );
                    })}
                    {paperAnswerLabel(q) ? <p className="muted">正确答案：{paperAnswerLabel(q)}</p> : null}
                  </>
                )}
              </div>
            ))
          : <p>没有题目。</p>}
      </div>
    </AppChrome>
  );
}