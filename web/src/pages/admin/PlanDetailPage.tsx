import { useParams, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { AppLink as Link } from "@/components/common/AppLink";
import { AppChrome } from "@/components/chrome/AppChrome";
import { emptyRow } from "@/components/common/FilterBar";
import { Modal } from "@/components/common/Modal";
import { RetrainTable } from "@/components/common/RetrainTable";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData } from "@/hooks/useTrainingData";
import {
  instDef,
  isPaperTplTask,
  openRetrainCount,
  paperById,
  personClass,
  planPhase,
  planTplById,
  pushAudit,
  retrainsForPlanPerson,
  retrainsForTplTask,
  sessionsForTplPaper,
  teachCourseTitle,
  tplPeople,
  tplTaskList,
} from "@/lib/domain";
import { examCounts, examErrorStats, examItemStats, examPaperStats, examPointStats, examScoreStats, examSessionHasSubmission, rowPhase } from "@/lib/exam-plan";
import {
  EVIDENCE_MODE_OPTS,
  evidenceModeLabel,
  examOpenShort,
  examRuleSummary,
  examRulesForInst,
  examRulesFromPapers,
  instEvidenceMode,
  saveInstExamRule,
  instIsRetrain,
  instRetrainLabel,
  personCourseLastLearn,
  instObjectProgress,
  instPeopleRows,
  paperMakeupForInst,
  personPlanProgress,
  publishPlanInstance,
  taskExamScore,
  taskObjectTitle,
  taskPreLabel,
  validateExamRules,
  validatePublishInst,
} from "@/lib/training-plan";
import type { EvidenceMode, ExamSession, PersonTask, PlanExamRule, PlanInstance, PlanTask, TrainingData, TplTask } from "@/types/training";
import { answerEntryHref, PlanAnswerView } from "@/pages/admin/PlanAnswerView";
import { PlanScopePicker } from "@/components/admin/PlanScopePicker";
import { ExamRulesEditor } from "@/pages/admin/PlanPages";

const TASK_TABS_COURSE = [
  { id: "overview", name: "概览" },
  { id: "roster", name: "学习进度" },
  { id: "retrain", name: "补学补考" },
] as const;

const TASK_TABS_PAPER = [
  { id: "overview", name: "概览" },
  { id: "roster", name: "学员与作答" },
  { id: "stats", name: "成绩与统计" },
  { id: "retrain", name: "补学补考" },
  { id: "settings", name: "规则" },
] as const;

const WHO_TABS = [
  { id: "overview", name: "概览" },
  { id: "tasks", name: "任务" },
  { id: "retrain", name: "补学补考" },
] as const;

const STATUS_KEYS = ["已完成", "进行中", "未开始", "不及格", "逾期", "免修"];

function drillHref(home: string, q: { task?: string; who?: string; tab?: string; ans?: string }) {
  const p = new URLSearchParams();
  if (q.ans && q.task) {
    p.set("task", q.task);
    p.set("ans", q.ans);
  } else if (q.who) {
    p.set("who", q.who);
    if (q.tab && q.tab !== "overview") p.set("tab", q.tab);
  } else if (q.task) {
    p.set("task", q.task);
    if (q.tab && q.tab !== "overview") p.set("tab", q.tab);
  }
  const s = p.toString();
  return s ? `${home}?${s}` : home;
}

function pickTab(ids: readonly string[], raw?: string) {
  return ids.includes(raw || "") ? (raw as string) : "overview";
}

function countByStatus(rows: { status: string }[]) {
  const c: Record<string, number> = {};
  rows.forEach((r) => {
    c[r.status] = (c[r.status] || 0) + 1;
  });
  return c;
}

function doneN(rows: { status: string }[]) {
  return rows.filter((r) => r.status === "已完成" || r.status === "免修").length;
}

function rowsPhase(rows: { status: string }[], draft: boolean) {
  if (draft) return "草稿";
  if (!rows.length) return "未开始";
  if (doneN(rows) === rows.length) return "已完成";
  if (rows.some((r) => r.status === "逾期")) return "逾期";
  return "进行中";
}

function ProgressBar({ n, max }: { n: number; max: number }) {
  const pct = max ? Math.round((n / max) * 100) : 0;
  return (
    <span className="task-bar">
      <i style={{ width: `${pct}%` }} />
    </span>
  );
}

function ExamRuleModal({
  data,
  inst,
  tt,
  rules,
  sess,
  error,
  onChange,
  onClose,
  onConfirm,
}: {
  data: TrainingData;
  inst: PlanInstance;
  tt: TplTask;
  rules: PlanExamRule[] | null;
  sess?: ExamSession;
  error: string;
  onChange: (v: PlanExamRule[] | null) => void;
  onClose: () => void;
  onConfirm: () => boolean | void;
}) {
  const locked = examSessionHasSubmission(sess);
  const rule = rules?.[0];
  const makeup = paperMakeupForInst(data, inst, tt.objectId);
  const title = taskObjectTitle(data, tt.type, tt.objectId);
  return (
    <Modal
      title={locked ? `考试规则 · ${title}` : `编辑考试规则 · ${title}`}
      extraClass="modal-form modal-plan"
      wide
      okLabel={locked ? "关闭" : "保存"}
      cancel={!locked}
      error={error}
      onClose={onClose}
      onConfirm={locked ? onClose : onConfirm}
    >
      {locked ? (
        <>
          <dl className="meta-list">
            <dt>当前规则</dt>
            <dd>{rule ? examRuleSummary(rule, makeup) : "—"}</dd>
          </dl>
          <p className="muted">已有学员交卷，规则不可再改。</p>
        </>
      ) : rules ? (
        <ExamRulesEditor data={data} rules={rules} startYmd={inst.start} endYmd={inst.end} post={inst.post} onChange={onChange} />
      ) : null}
    </Modal>
  );
}

function StatusBars({ rows }: { rows: { status: string }[] }) {
  const c = countByStatus(rows);
  const n = rows.length;
  const keys = STATUS_KEYS.filter((k) => c[k]);
  if (!n) return <p className="muted">发布后按名单生成人员任务。</p>;
  return (
    <>
      {(keys.length ? keys : STATUS_KEYS).map((k) => (
        <div key={k} className="task-row">
          <span>{k}</span>
          <ProgressBar n={c[k] || 0} max={n} />
          <b className="num">{c[k] || 0}</b>
        </div>
      ))}
    </>
  );
}

export function PlanDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { data, commit } = useTrainingData();
  const search = useSearch({ strict: false }) as { task?: string; who?: string; tab?: string; ans?: string };
  const [peopleOpen, setPeopleOpen] = useState(false);
  const [peopleNames, setPeopleNames] = useState<string[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const [ruleModalTask, setRuleModalTask] = useState<TplTask | null>(null);
  const [ruleModalRules, setRuleModalRules] = useState<PlanExamRule[] | null>(null);
  const [ruleModalErr, setRuleModalErr] = useState("");
  const [error, setError] = useState("");
  const ans = search.ans || "";
  const who = ans ? "" : search.who || "";
  const taskId = who ? "" : search.task || "";

  if (!data) return null;
  const store = data;
  const inst = planTplById(store, id);
  if (!inst) return <AppChrome opts={{ crumb: ["培训计划"] }}>未找到计划。</AppChrome>;
  const planInst = inst;
  const live = inst;
  const def = instDef(data, inst);
  const rules = examRulesForInst(data, inst);
  const draft = inst.status === "草稿" || inst.status === "待发布";
  const people = tplPeople(data, inst);
  const schemeTasks = def ? tplTaskList(data, def).slice().sort((a, b) => a.order - b.order) : [];
  const peopleRows = instPeopleRows(data, inst.id)
    .slice()
    .sort((a, b) => Number(b.status === "逾期") - Number(a.status === "逾期"));
  const home = "/admin/plan/" + inst.id;

  function openRuleModal(tt: TplTask) {
    const rule = rules.find((r) => r.paperId === tt.objectId);
    setRuleModalTask(tt);
    setRuleModalRules(rule ? [{ ...rule }] : examRulesFromPapers(store, [tt.objectId], undefined, planInst.post));
    setRuleModalErr("");
  }

  function saveRuleModal() {
    if (!ruleModalRules?.length || !ruleModalTask) return false;
    if (examSessionHasSubmission(paperSess(ruleModalTask.objectId))) return false;
    const err = validateExamRules(ruleModalRules);
    if (err) {
      setRuleModalErr(err);
      return false;
    }
    const one = ruleModalRules[0];
    commit((d) => {
      const row = d.planInstances.find((x) => x.id === planInst.id);
      if (!row) return;
      saveInstExamRule(d, row, one);
      pushAudit(d, "培训计划", "编辑考试规则", planInst.title);
    });
    setRuleModalErr("");
    return true;
  }

  const focusTask = taskId ? schemeTasks.find((x) => x.id === taskId) : undefined;
  const whoTasks = who ? data.personTasks.filter((row) => row.person === who && row.planId === inst.id) : [];
  const taskPeople = focusTask ? data.personTasks.filter((row) => row.planId === inst.id && row.tplTaskId === focusTask.id) : [];
  const paperFocus = !!(focusTask && isPaperTplTask(focusTask.type));
  const tabIds = who ? WHO_TABS.map((t) => t.id) : paperFocus ? TASK_TABS_PAPER.map((t) => t.id) : TASK_TABS_COURSE.map((t) => t.id);
  const tab = pickTab(tabIds, search.tab);

  function openPeopleEditor() {
    setPeopleNames(inst.peopleNames || []);
    setPeopleOpen(true);
  }

  function doPublish() {
    const err = validatePublishInst(data!, live);
    if (err) {
      setError(err);
      if (err.indexOf("人员") >= 0) openPeopleEditor();
      return;
    }
    commit((d) => {
      const row = d.planInstances.find((x) => x.id === live.id);
      if (!row) return;
      publishPlanInstance(d, row);
      pushAudit(d, "培训计划", "发布计划", live.title);
    });
    setError("");
  }

  const paperSess = (paperId: string) => sessionsForTplPaper(data, inst, paperId)[0];

  const drill = !!(who || focusTask || ans);
  const chromeTitle = ans || who || (focusTask ? taskObjectTitle(data, focusTask.type, focusTask.objectId) : inst.title);

  let body = null;
  if (ans && focusTask && isPaperTplTask(focusTask.type)) {
    body = (
      <PlanAnswerView
        data={data}
        tt={focusTask}
        home={home}
        sess={paperSess(focusTask.objectId)}
        name={ans}
        people={taskPeople}
      />
    );
  } else if (who) {
    body = (
      <WhoCheckView
        data={data}
        inst={inst}
        who={who}
        tab={tab}
        home={home}
        draft={draft}
        rows={whoTasks}
        planRow={peopleRows.find((x) => x.name === who)}
      />
    );
  } else if (focusTask) {
    const paper = isPaperTplTask(focusTask.type);
    const rule = paper ? rules.find((r) => r.paperId === focusTask.objectId) : undefined;
    const sess = paper ? paperSess(focusTask.objectId) : undefined;
    body = (
      <TaskCheckView
        data={data}
        inst={inst}
        tt={focusTask}
        tab={tab}
        home={home}
        draft={draft}
        rows={taskPeople}
        rule={rule}
        sess={sess}
        onEditRule={() => openRuleModal(focusTask)}
      />
    );
  } else {
    body = (
      <>
        <div className="page-head">
          <div>
            <StatusTag label={inst.status} />
          </div>
          <div>
            {draft ? (
              <>
                <button type="button" className="btn" onClick={() => setEditOpen(true)}>
                  编辑
                </button>
                <button type="button" className="btn btn-primary" onClick={doPublish}>
                  发布
                </button>
              </>
            ) : null}
            {inst.status === "进行中" ? (
              <button type="button" className="btn" onClick={() => setEndOpen(true)}>
                结束
              </button>
            ) : null}
          </div>
        </div>
        {error ? <p className="modal-err">{error}</p> : null}
        <dl className="meta-list meta-list--plan">
          <dt>方案</dt>
          <dd>
            {def ? (
              <Link className="btn-link" to={"/admin/templates/" + (inst.tplId || def.id)}>
                {def.title}
              </Link>
            ) : (
              "—"
            )}
            {inst.snapshot?.tplVer ? ` · ${inst.snapshot.tplVer}` : ""}
          </dd>
          <dt>岗位</dt>
          <dd>{inst.post}</dd>
          <dt>开始</dt>
          <dd className="num">{inst.start || "—"}</dd>
          <dt>结束</dt>
          <dd className="num">{inst.end || "—"}</dd>
          <dt>负责人</dt>
          <dd>{inst.owner || "—"}</dd>
          <dt>取证方式</dt>
          <dd>
            {draft ? (
              <select
                className="field"
                value={instEvidenceMode(inst)}
                onChange={(e) =>
                  commit((d) => {
                    const row = d.planInstances.find((x) => x.id === inst.id);
                    if (row) row.evidenceMode = e.target.value as EvidenceMode;
                  })
                }
              >
                {EVIDENCE_MODE_OPTS.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.label}
                  </option>
                ))}
              </select>
            ) : (
              evidenceModeLabel(instEvidenceMode(inst))
            )}
          </dd>
          <dt>是否复训</dt>
          <dd>
            {draft ? (
              <select
                className="field"
                value={instIsRetrain(data, inst) ? "1" : "0"}
                onChange={(e) =>
                  commit((d) => {
                    const row = d.planInstances.find((x) => x.id === inst.id);
                    if (row) row.retrain = e.target.value === "1";
                  })
                }
              >
                <option value="0">否</option>
                <option value="1">是</option>
              </select>
            ) : (
              instRetrainLabel(instIsRetrain(data, inst))
            )}
          </dd>
          <dt>人员</dt>
          <dd className="num">
            {people.length} 人
            {draft ? (
              <>
                {" · "}
                <button type="button" className="btn-link" onClick={openPeopleEditor}>
                  编辑名单
                </button>
              </>
            ) : null}
          </dd>
        </dl>
        <div className="pane-label-row">
          <p className="pane-label">任务</p>
        </div>
        <div className="table-wrap">
          <table className="plan-inst-tasks">
            <thead>
              <tr>
                <th>对象</th>
                <th>类型</th>
                <th>完成</th>
                <th>前置任务</th>
                <th>及格线</th>
                <th>时长</th>
                <th className="col-act">操作</th>
              </tr>
            </thead>
            <tbody>
              {schemeTasks.length
                ? schemeTasks.map((tt) => {
                    const paper = isPaperTplTask(tt.type);
                    const prog = instObjectProgress(data, inst.id, tt.id);
                    const rule = paper ? rules.find((r) => r.paperId === tt.objectId) : undefined;
                    return (
                      <tr key={tt.id}>
                        <td>{taskObjectTitle(data, tt.type, tt.objectId)}</td>
                        <td>{tt.type}</td>
                        <td className="num">{prog || "—"}</td>
                        <td className="col-now">{taskPreLabel(data, schemeTasks, tt.preId)}</td>
                        {rule ? (
                          <>
                            <td className="num">{rule.pass}</td>
                            <td className="num">{rule.minutes}</td>
                          </>
                        ) : (
                          <>
                            <td className="muted">—</td>
                            <td className="muted">—</td>
                          </>
                        )}
                        <td className="col-act">
                          <Link className="btn-link" to={drillHref(home, { task: tt.id })}>
                            完成情况
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                : emptyRow(7)}
            </tbody>
          </table>
        </div>
        <div className="pane-label-row" style={{ marginTop: 16 }}>
          <p className="pane-label">人员</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>人员</th>
                <th>完成</th>
                <th>状态</th>
                <th>到期</th>
                <th className="col-act">操作</th>
              </tr>
            </thead>
            <tbody>
              {peopleRows.length
                ? peopleRows.map((x) => (
                    <tr key={x.id}>
                      <td>
                        <Link className="btn-link" to={drillHref(home, { who: x.name })}>
                          {x.name}
                        </Link>
                      </td>
                      <td className="num">{personPlanProgress(data, x.name, inst.id) || "—"}</td>
                      <td>
                        <StatusTag label={x.status} />
                      </td>
                      <td className="num">{x.due}</td>
                      <td className="col-act">
                        <Link className="btn-link" to={drillHref(home, { who: x.name })}>
                          完成情况
                        </Link>
                      </td>
                    </tr>
                  ))
                : emptyRow(5, draft ? "发布后按名单生成人员任务。" : "没有符合条件的记录。")}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  return (
    <AppChrome
      opts={{
        crumb: ["培训计划", "培训班次", inst.title, drill ? chromeTitle : undefined].filter(Boolean) as string[],
        hideHead: drill,
        back: drill ? undefined : "/admin/plan",
        title: drill ? undefined : inst.title,
      }}
    >
      {body}
      {peopleOpen ? (
        <Modal
          title="计划人员"
          extraClass="modal-form modal-plan"
          wide
          onClose={() => setPeopleOpen(false)}
          onConfirm={() => {
            if (!peopleNames.length) {
              setError("请选择培训人员");
              return false;
            }
            commit((d) => {
              const row = d.planInstances.find((x) => x.id === inst.id);
              if (row) row.peopleNames = peopleNames.slice();
              pushAudit(d, "培训计划", "编辑名单", inst.title);
            });
            setError("");
          }}
        >
          <PlanScopePicker compact data={data} post={inst.post} names={peopleNames} onNamesChange={setPeopleNames} />
        </Modal>
      ) : null}
      {editOpen ? (
        <Modal
          title="编辑安排"
          extraClass="modal-form modal-plan"
          onClose={() => setEditOpen(false)}
          onConfirm={() => {
            const dlg = document.querySelector(".modal") as HTMLElement;
            const val = (fid: string) => (dlg.querySelector("#" + fid) as HTMLInputElement)?.value.trim() || "";
            commit((d) => {
              const row = d.planInstances.find((x) => x.id === inst.id);
              if (!row) return;
              row.title = val("m-inst-title") || row.title;
              row.start = val("m-inst-start");
              row.end = val("m-inst-end");
              row.owner = val("m-inst-owner") || row.owner;
              row.retrain = (dlg.querySelector("#m-inst-retrain") as HTMLSelectElement)?.value === "1";
              pushAudit(d, "培训计划", "编辑安排", row.title);
            });
          }}
        >
          <label className="field-lab">
            名称
            <input className="field" id="m-inst-title" defaultValue={inst.title} />
          </label>
          <div className="plan-form-grid">
            <label className="field-lab">
              负责人
              <input className="field" id="m-inst-owner" defaultValue={inst.owner || ""} />
            </label>
            <label className="field-lab">
              开始
              <input className="field" id="m-inst-start" type="date" defaultValue={inst.start || ""} />
            </label>
            <label className="field-lab">
              结束
              <input className="field" id="m-inst-end" type="date" defaultValue={inst.end || ""} />
            </label>
            <label className="field-lab">
              是否复训
              <select className="field" id="m-inst-retrain" defaultValue={instIsRetrain(data, inst) ? "1" : "0"}>
                <option value="0">否</option>
                <option value="1">是</option>
              </select>
            </label>
          </div>
        </Modal>
      ) : null}
      {ruleModalTask ? (
        <ExamRuleModal
          data={data}
          inst={inst}
          tt={ruleModalTask}
          rules={ruleModalRules}
          error={ruleModalErr}
          sess={paperSess(ruleModalTask.objectId)}
          onChange={setRuleModalRules}
          onClose={() => {
            setRuleModalTask(null);
            setRuleModalRules(null);
            setRuleModalErr("");
          }}
          onConfirm={saveRuleModal}
        />
      ) : null}
      {endOpen ? (
        <Modal
          title="结束安排"
          extraClass="modal-form modal-plan"
          onClose={() => setEndOpen(false)}
          onConfirm={() => {
            commit((d) => {
              const row = d.planInstances.find((x) => x.id === inst.id);
              if (row) row.status = "已结束";
              pushAudit(d, "培训计划", "结束安排", inst.title);
            });
          }}
        >
          <p>结束后不再派发本班任务，成绩与作答记录保留。确定结束「{inst.title}」？</p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}

function TaskCheckView({
  data,
  inst,
  tt,
  tab,
  home,
  draft,
  rows,
  rule,
  sess,
  onEditRule,
}: {
  data: TrainingData;
  inst: PlanInstance;
  tt: TplTask;
  tab: string;
  home: string;
  draft: boolean;
  rows: PersonTask[];
  rule?: PlanExamRule;
  sess?: ExamSession;
  onEditRule: () => void;
}) {
  const paper = isPaperTplTask(tt.type);
  const tabs = paper ? TASK_TABS_PAPER : TASK_TABS_COURSE;
  const title = taskObjectTitle(data, tt.type, tt.objectId);
  const retrains = retrainsForTplTask(data, inst, tt);
  const rtN = openRetrainCount(retrains);
  const n = rows.length;
  const done = doneN(rows);
  const failN = rows.filter((r) => r.status === "不及格").length;
  const due = rows.find((r) => r.due)?.due || inst.end || "—";
  const phase = sess ? planPhase(sess) : rowsPhase(rows, draft);
  const makeup = paper ? paperMakeupForInst(data, inst, tt.objectId) : undefined;
  const paperRow = paper ? paperById(data, tt.objectId) : undefined;
  const ps = sess ? examPaperStats(data, sess) : null;
  const ct = sess ? examCounts(sess) : null;
  const st = sess ? examScoreStats(sess) : null;
  const ruleLocked = paper && examSessionHasSubmission(sess);
  const preLabel = taskPreLabel(data, tplTaskList(data, instDef(data, inst) || inst), tt.preId);

  const todos: { href: string; t: string; n: number }[] = [];
  if (ct?.pending) todos.push({ href: drillHref(home, { task: tt.id, tab: "roster" }), t: "主观题待批阅", n: ct.pending });
  if (failN) todos.push({ href: drillHref(home, { task: tt.id, tab: "roster" }), t: "不及格", n: failN });
  if (rtN) todos.push({ href: drillHref(home, { task: tt.id, tab: "retrain" }), t: "补学补考", n: rtN });

  return (
  <div className="plan-check-shell">
      <div className="exam-sum">
        <div className="exam-sum-head">
          <div className="exam-sum-title">
            <h2 className="course-focus-title">{title}</h2>
            <StatusTag label={phase} />
          </div>
          <div className="exam-sum-act">
            <Link className="btn btn-sm" to={home}>
              返回
            </Link>
          </div>
        </div>
        <div className={`exam-sum-grid${paper ? "" : " plan-check-sum-grid--course"}`}>
          <div>
            <span className="k">{paper ? "关联试卷" : "关联课程"}</span>
            <strong>
              {paper && paperRow ? (
                <Link className="btn-link" to={"/teach/papers/" + paperRow.id + "/preview"}>
                  {paperRow.title}
                </Link>
              ) : (
                teachCourseTitle(data, tt.objectId) || title
              )}
            </strong>
            {ps ? (
              <p className="muted">
                总分 <span className="num">{ps.total}</span> · {ps.n} 题
              </p>
            ) : (
              <p className="muted">{tt.type}</p>
            )}
          </div>
          <div>
            <span className="k">{paper ? "考试规则" : "完成"}</span>
            <strong className={paper ? undefined : "num"}>{paper ? (rule ? examOpenShort(rule) : "—") : n ? `${done} / ${n}` : "—"}</strong>
            <p className="muted">{paper ? (rule ? examRuleSummary(rule, makeup) : "草稿填规则") : `到期 ${due}`}</p>
          </div>
          <div>
            <span className="k">{paper ? "前置任务" : "到期"}</span>
            <strong className={paper ? "col-now" : "num"}>{paper ? preLabel : due}</strong>
            <p className="muted">
              本班 <span className="num">{n || (inst.peopleNames || []).length}</span> 人
            </p>
          </div>
          <div className="exam-sum-nums">
            <div>
              <span className="k">{paper ? "应考" : "应学"}</span>
              <b className="num">{ct?.n ?? n}</b>
            </div>
            <div>
              <span className="k">{paper ? "已提交" : "已完成"}</span>
              <b className="num">{ct?.submitted ?? done}</b>
            </div>
            <div>
              <span className="k">{paper ? "待批阅" : "未完成"}</span>
              <b className="num">{ct?.pending ?? Math.max(0, n - done)}</b>
            </div>
          </div>
        </div>
      </div>

      <nav className="board-tabs" aria-label="完成情况">
        {tabs.map((t) => (
          <Link key={t.id} className={`board-tab${tab === t.id ? " is-active" : ""}`} to={drillHref(home, { task: tt.id, tab: t.id })}>
            {t.name}
          </Link>
        ))}
      </nav>

      <div className="exam-plan-pane">
        {tab === "overview" ? (
          draft && !n ? (
            <div className="exam-ov-empty">尚未发布</div>
          ) : (
            <div className={`exam-ov${paper ? "" : " exam-ov-2"}`}>
              <section className="panel">
                <h3>进度</h3>
                <div className="panel-body">
                  {sess && ct ? (
                    ["未开始", "进行中", "已提交", "已批阅"].map((k) => (
                      <div key={k} className="task-row">
                        <span>{k}</span>
                        <ProgressBar n={ct.c[k] || 0} max={ct.n} />
                        <b className="num">{ct.c[k] || 0}</b>
                      </div>
                    ))
                  ) : (
                    <StatusBars rows={rows} />
                  )}
                </div>
              </section>
              {paper ? (
                <section className="panel">
                  <h3>成绩速览</h3>
                  <div className="panel-body">
                    {st ? (
                      <>
                        <div className="exam-score-kpis">
                          <div>
                            <span>平均分</span>
                            <b className="num">{st.avg}</b>
                          </div>
                          <div>
                            <span>最高</span>
                            <b className="num">{st.max}</b>
                          </div>
                          <div>
                            <span>最低</span>
                            <b className="num">{st.min}</b>
                          </div>
                          <div>
                            <span>及格率</span>
                            <b className="num">{st.passRate}%</b>
                          </div>
                        </div>
                        {st.bands.map((b) => (
                          <div key={b.lab} className="task-row">
                            <span>{b.lab}</span>
                            <ProgressBar n={b.n} max={st.n} />
                            <b className="num">{b.n}</b>
                          </div>
                        ))}
                      </>
                    ) : (
                      <p className="muted">暂无提交成绩</p>
                    )}
                  </div>
                </section>
              ) : null}
              <section className="panel">
                <h3>待办</h3>
                <div className="panel-body exam-todo-list">
                  {todos.length ? (
                    todos.map((x) => (
                      <Link key={x.t} className="exam-todo" to={x.href}>
                        <span>{x.t}</span>
                        <b className="num">{x.n}</b>
                      </Link>
                    ))
                  ) : (
                    <p className="muted">没有待办</p>
                  )}
                </div>
              </section>
            </div>
          )
        ) : null}

        {tab === "roster" ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>人员</th>
                  {paper ? <th>班级</th> : null}
                  <th>状态</th>
                  {paper ? (
                    <>
                      <th>成绩</th>
                      <th>提交时间</th>
                      <th className="col-act">操作</th>
                    </>
                  ) : (
                    <>
                      <th>进度</th>
                      <th>最近学习</th>
                      <th>到期</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.length
                  ? rows.map((row) => {
                      const score = taskExamScore(data, row);
                      const exRow = sess?.rows.find((r) => r.name === row.person);
                      const ph = sess && exRow ? rowPhase(sess, exRow) : row.status;
                      const canAnswer = paper && exRow && ph !== "未开始";
                      return (
                        <tr key={row.id}>
                          <td>{row.person}</td>
                          {paper ? <td>{exRow?.className || personClass(data, row.person)}</td> : null}
                          <td>
                            <StatusTag label={typeof ph === "string" ? ph : row.status} />
                          </td>
                          {paper ? (
                            <>
                              <td className="num">{score == null ? "—" : score}</td>
                              <td className="num">{exRow?.submittedAt || "—"}</td>
                              <td className="col-act">
                                {canAnswer ? (
                                  <Link className="btn-link" to={drillHref(home, { task: tt.id, ans: row.person })}>
                                    作答详情
                                  </Link>
                                ) : (
                                  "—"
                                )}
                              </td>
                            </>
                          ) : (
                            <>
                              <td>
                                <div className="task-row" style={{ maxWidth: 200 }}>
                                  <ProgressBar n={row.progress || 0} max={100} />
                                  <b className="num">{row.progress || 0}%</b>
                                </div>
                              </td>
                              <td className="num">{personCourseLastLearn(row) || "—"}</td>
                              <td className="num">{row.due || "—"}</td>
                            </>
                          )}
                        </tr>
                      );
                    })
                  : emptyRow(paper ? 6 : 5, draft ? "发布后按名单生成人员任务。" : "没有符合条件的记录。")}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === "stats" ? <TaskStatsPane data={data} sess={sess} /> : null}

        {tab === "retrain" ? <RetrainTable data={data} rows={retrains} hideCourse={!paper} /> : null}

        {tab === "settings" ? (
          <div className="panel">
            <h3>考试规则</h3>
            <div className="panel-body">
              <dl className="meta-list">
                <dt>考试规则</dt>
                <dd>{rule ? examRuleSummary(rule, makeup) : "—"}</dd>
                <dt>说明</dt>
                <dd>
                  {ruleLocked
                    ? "已有学员交卷，规则已锁定；需调整窗口或次数时结束本班并新建安排。"
                    : "及格线与时长在安排任务表中展示，不可直接修改。"}
                </dd>
              </dl>
              {rule && !ruleLocked ? (
                <div className="page-head" style={{ marginTop: 12 }}>
                  <div />
                  <button type="button" className="btn btn-primary" onClick={onEditRule}>
                    编辑
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
  </div>
  );
}

function TaskStatsPane({ data, sess }: { data: TrainingData; sess?: ExamSession }) {
  if (!sess) return <div className="exam-ov-empty">发布后按名单开考，再统计成绩。</div>;
  const phase = planPhase(sess);
  if (phase === "未开始" || phase === "已取消") {
    return <div className="exam-ov-empty">{phase === "已取消" ? "计划已取消" : "尚未开始"}</div>;
  }
  const st = examScoreStats(sess);
  if (!st) return <div className="exam-ov-empty">暂无成绩</div>;
  const pending = examCounts(sess).pending;
  const reviewedN = sess.rows.filter((r) => r.score != null && r.reviewed !== false).length;
  const items = examItemStats(data, sess);
  const errors = examErrorStats(data, sess);
  const points = examPointStats(data, sess);
  return (
    <>
      <div className="exam-stat-kpis">
        <div className="kpi">
          <span>平均分</span>
          <strong className="num">{st.avg}</strong>
        </div>
        <div className="kpi">
          <span>中位数</span>
          <strong className="num">{st.mid}</strong>
        </div>
        <div className="kpi">
          <span>及格率</span>
          <strong className="num">{st.passRate}%</strong>
        </div>
        <div className="kpi">
          <span>优秀率</span>
          <strong className="num">{st.goodRate}%</strong>
        </div>
      </div>
      {pending ? <p className="muted">基于已批阅 {reviewedN} 份</p> : null}
      <div className="exam-ov exam-ov-2">
        <section className="panel">
          <h3>分数段</h3>
          <div className="panel-body">
            {st.bands.map((b) => (
              <div key={b.lab} className="task-row">
                <span>{b.lab}</span>
                <ProgressBar n={b.n} max={st.n} />
                <b className="num">{b.n}</b>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <h3>每题正确率</h3>
          <div className="panel-body">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>题号</th>
                    <th>题型</th>
                    <th>分值</th>
                    <th>正确率</th>
                    <th>平均得分</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => (
                    <tr key={it.i} className={it.rate != null && it.rate < 50 ? "is-wait" : ""}>
                      <td className="num">{it.i}</td>
                      <td>{it.type}</td>
                      <td className="num">{it.score}</td>
                      <td className="num">{it.rate == null ? "—" : `${it.rate}%`}</td>
                      <td className="num">{it.avg == null ? "—" : it.avg}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
      <div className="pane-label-row" style={{ marginTop: 16 }}>
        <p className="pane-label">高频错误</p>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>问题</th>
              <th>类型</th>
              <th>人次</th>
            </tr>
          </thead>
          <tbody>
            {errors.length
              ? errors.map((e) => (
                  <tr key={e.i}>
                    <td>{e.item}</td>
                    <td>{e.kind}</td>
                    <td className="num">{e.n}</td>
                  </tr>
                ))
              : emptyRow(3, "暂无错题")}
          </tbody>
        </table>
      </div>
      <div className="pane-label-row" style={{ marginTop: 16 }}>
        <p className="pane-label">薄弱知识点</p>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>知识点</th>
              <th>作答次数</th>
              <th>错过率</th>
            </tr>
          </thead>
          <tbody>
            {points.length
              ? points.map((e) => (
                  <tr key={e.point} className={e.miss >= 50 ? "is-wait" : ""}>
                    <td>{e.point}</td>
                    <td className="num">{e.n}</td>
                    <td className="num">{e.miss}%</td>
                  </tr>
                ))
              : emptyRow(3, "暂无知识点统计")}
          </tbody>
        </table>
      </div>
    </>
  );
}

function WhoCheckView({
  data,
  inst,
  who,
  tab,
  home,
  draft,
  rows,
  planRow,
}: {
  data: TrainingData;
  inst: PlanInstance;
  who: string;
  tab: string;
  home: string;
  draft: boolean;
  rows: PersonTask[];
  planRow?: PlanTask;
}) {
  const retrains = retrainsForPlanPerson(data, inst.id, who);
  const rtN = openRetrainCount(retrains);
  const n = rows.length;
  const done = doneN(rows);
  const failN = rows.filter((r) => r.status === "不及格").length;
  const overdueN = rows.filter((r) => r.status === "逾期").length;
  const phase = planRow?.status || rowsPhase(rows, draft);
  const due = planRow?.due || rows.find((r) => r.due)?.due || inst.end || "—";
  const todos: { href: string; t: string; n: number }[] = [];
  if (failN) todos.push({ href: drillHref(home, { who, tab: "tasks" }), t: "不及格", n: failN });
  if (overdueN) todos.push({ href: drillHref(home, { who, tab: "tasks" }), t: "逾期", n: overdueN });
  if (rtN) todos.push({ href: drillHref(home, { who, tab: "retrain" }), t: "补学补考", n: rtN });

  return (
    <div className="plan-check-shell">
      <div className="exam-sum">
        <div className="exam-sum-head">
          <div className="exam-sum-title">
            <h2 className="course-focus-title">{who}</h2>
            <StatusTag label={phase} />
          </div>
          <div className="exam-sum-act">
            <Link className="btn btn-sm" to={"/admin/people/who/" + encodeURIComponent(who) + "?pane=plan&inst=" + inst.id}>
              档案
            </Link>
            <Link className="btn btn-sm" to={home}>
              返回
            </Link>
          </div>
        </div>
        <div className="exam-sum-grid">
          <div>
            <span className="k">岗位</span>
            <strong>{planRow?.post || inst.post}</strong>
            <p className="muted">{planRow?.dept || "—"}</p>
          </div>
          <div>
            <span className="k">完成</span>
            <strong className="num">{n ? `${done} / ${n}` : "—"}</strong>
            <p className="muted">{inst.title}</p>
          </div>
          <div>
            <span className="k">到期</span>
            <strong className="num">{due}</strong>
            <p className="muted">本班任务</p>
          </div>
          <div className="exam-sum-nums">
            <div>
              <span className="k">任务</span>
              <b className="num">{n}</b>
            </div>
            <div>
              <span className="k">已完成</span>
              <b className="num">{done}</b>
            </div>
            <div>
              <span className="k">缺口</span>
              <b className="num">{Math.max(0, n - done)}</b>
            </div>
          </div>
        </div>
      </div>

      <nav className="board-tabs" aria-label="完成情况">
        {WHO_TABS.map((t) => (
          <Link key={t.id} className={`board-tab${tab === t.id ? " is-active" : ""}`} to={drillHref(home, { who, tab: t.id })}>
            {t.name}
          </Link>
        ))}
      </nav>

      <div className="exam-plan-pane">
        {tab === "overview" ? (
          draft && !n ? (
            <div className="exam-ov-empty">尚未发布</div>
          ) : (
            <div className="exam-ov exam-ov-2">
              <section className="panel">
                <h3>进度</h3>
                <div className="panel-body">
                  <StatusBars rows={rows} />
                </div>
              </section>
              <section className="panel">
                <h3>待办</h3>
                <div className="panel-body exam-todo-list">
                  {todos.length ? (
                    todos.map((x) => (
                      <Link key={x.t} className="exam-todo" to={x.href}>
                        <span>{x.t}</span>
                        <b className="num">{x.n}</b>
                      </Link>
                    ))
                  ) : (
                    <p className="muted">没有待办</p>
                  )}
                </div>
              </section>
            </div>
          )
        ) : null}

        {tab === "tasks" ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>对象</th>
                  <th>类型</th>
                  <th>状态</th>
                  <th>到期</th>
                  <th>成绩</th>
                  <th className="col-act">操作</th>
                </tr>
              </thead>
              <tbody>
                {rows.length
                  ? rows.map((row) => {
                      const score = taskExamScore(data, row);
                      const paperSess = isPaperTplTask(row.type) ? sessionsForTplPaper(data, inst, row.objectId)[0] : undefined;
                      const ansTo = answerEntryHref(home, row, paperSess);
                      return (
                        <tr key={row.id}>
                          <td>{taskObjectTitle(data, row.type, row.objectId)}</td>
                          <td>{row.type}</td>
                          <td>
                            <StatusTag label={row.status} />
                          </td>
                          <td className="num">{row.due || "—"}</td>
                          <td className="num">{score == null ? "—" : score}</td>
                          <td className="col-act">
                            {row.tplTaskId ? (
                              <Link className="btn-link" to={drillHref(home, { task: row.tplTaskId })}>
                                任务
                              </Link>
                            ) : null}
                            {ansTo ? (
                              <Link className="btn-link" to={ansTo}>
                                作答详情
                              </Link>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })
                  : emptyRow(6, draft ? "发布后按名单生成人员任务。" : "没有符合条件的记录。")}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === "retrain" ? <RetrainTable data={data} rows={retrains} /> : null}
      </div>
    </div>
  );
}
