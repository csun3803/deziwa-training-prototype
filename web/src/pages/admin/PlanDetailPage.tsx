import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { AppLink as Link } from "@/components/common/AppLink";
import { AppChrome } from "@/components/chrome/AppChrome";
import { emptyRow } from "@/components/common/FilterBar";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData } from "@/hooks/useTrainingData";
import {
  examPassLine,
  instDef,
  isPaperTplTask,
  paperById,
  personPost,
  planPhase,
  planTplById,
  pushAudit,
  tplPeople,
  tplTaskList,
} from "@/lib/domain";
import {
  examCounts,
  examErrorStats,
  examItemStats,
  examPaperStats,
  examScoreStats,
  paperRosterPhase,
  rowNeedsReview,
  rowPartScores,
} from "@/lib/exam-plan";
import {
  examRulesForInst,
  examPersonPaperRow,
  examSessionForPersonPaper,
  personCourseLastLearn,
  instObjectProgress,
  instPeopleRows,
  paperMakeupForInst,
  personInstStatus,
  personPlanProgress,
  primaryPlanPaperSession,
  publishPlanInstance,
  taskExamScore,
  taskObjectTitle,
  taskPreLabel,
  validatePublishInst,
  planTplPosts,
  planTplPostsLabel,
} from "@/lib/training-plan";
import type { ExamRow, ExamSession, PersonTask, PlanExamRule, PlanInstance, PlanTask, TrainingData, TplTask } from "@/types/training";
import { answerEntryHref, answerHeadStatus, answerNeighbors, PlanAnswerView } from "@/pages/admin/PlanAnswerView";
import { instOverdueRemindLabel, instRemindLabel } from "@/lib/plan-remind";

export const TASK_TABS_COURSE = [{ id: "roster", name: "学习进度" }] as const;

export const TASK_TABS_PAPER = [
  { id: "roster", name: "学员与作答" },
  { id: "stats", name: "成绩与统计" },
] as const;

const INST_TABS = [
  { id: "tasks", name: "任务" },
  { id: "people", name: "人员" },
] as const;

const WHO_TABS = [{ id: "tasks", name: "任务" }] as const;

export function drillHref(home: string, q: { task?: string; who?: string; tab?: string; ans?: string }) {
  const p = new URLSearchParams();
  if (q.ans && q.task) {
    p.set("task", q.task);
    p.set("ans", q.ans);
  } else if (q.who) {
    p.set("who", q.who);
    if (q.tab && q.tab !== "tasks") p.set("tab", q.tab);
  } else if (q.task) {
    p.set("task", q.task);
    if (q.tab && q.tab !== "roster") p.set("tab", q.tab);
  } else if (q.tab && q.tab !== "tasks") {
    p.set("tab", q.tab);
  }
  const s = p.toString();
  return s ? `${home}?${s}` : home;
}

export function pickTab(ids: readonly string[], raw?: string, fallback = "roster") {
  if (raw === "overview") return fallback;
  return ids.includes(raw || "") ? (raw as string) : fallback;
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

function Fact({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="plan-fact">
      <span className="k">{k}</span>
      <div className="v">{children}</div>
    </div>
  );
}

function PlanKpis({ items }: { items: { k: string; n: number | string }[] }) {
  return (
    <div className="plan-kpis">
      {items.map((x) => (
        <div key={x.k}>
          <span>{x.k}</span>
          <b className="num">{x.n}</b>
        </div>
      ))}
    </div>
  );
}

export function PlanDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { data, commit } = useTrainingData();
  const search = useSearch({ strict: false }) as { task?: string; who?: string; tab?: string; ans?: string };
  const navigate = useNavigate();
  const [endOpen, setEndOpen] = useState(false);
  const [remindOpen, setRemindOpen] = useState(false);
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
  const remindTargets = peopleRows
    .map((x) => ({
      name: x.name,
      status: personInstStatus(data, inst.id, x.name, draft),
      due: x.due,
    }))
    .filter((x) => x.status !== "已完成" && x.status !== "免修")
    .sort((a, b) => a.name.localeCompare(b.name, "zh"));
  const home = "/admin/plan/" + inst.id;

  const focusTask = taskId ? schemeTasks.find((x) => x.id === taskId) : undefined;
  const whoTasks = who ? data.personTasks.filter((row) => row.person === who && row.planId === inst.id) : [];
  const taskPeople = focusTask ? data.personTasks.filter((row) => row.planId === inst.id && row.tplTaskId === focusTask.id) : [];
  const paperFocus = !!(focusTask && isPaperTplTask(focusTask.type));
  const instHome = !who && !focusTask && !ans;
  const whoHome = !!who && !focusTask && !ans;
  const tabIds = who
    ? WHO_TABS.map((t) => t.id)
    : focusTask
      ? (paperFocus ? TASK_TABS_PAPER : TASK_TABS_COURSE).map((t) => t.id)
      : INST_TABS.map((t) => t.id);
  const tab = pickTab(tabIds, search.tab, instHome || whoHome ? "tasks" : "roster");

  function doPublish() {
    const err = validatePublishInst(data!, live);
    if (err) {
      setError(err);
      if (err.indexOf("人员") >= 0) {
        void navigate({ to: "/admin/plan/$id/edit", params: { id: inst.id } });
      }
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

  const paperSess = (paperId: string) => primaryPlanPaperSession(data, inst, paperId);

  const drill = !!(who || focusTask || ans);
  const ansView = !!(ans && focusTask && isPaperTplTask(focusTask.type));
  const chromeTitle = ans || who || (focusTask ? taskObjectTitle(data, focusTask.type, focusTask.objectId) : inst.title);

  let chromeBack: string | undefined = "/admin/plan";
  let chromeBadge: ReactNode = <StatusTag label={inst.status} />;
  let chromeActions: ReactNode = null;
  if (ansView && focusTask) {
    chromeBack = drillHref(home, { task: focusTask.id, tab: "roster" });
    const sess = paperSess(focusTask.objectId);
    const er = sess?.rows.find((r) => r.name === ans);
    const sc = sess && er ? rowPartScores(sess, er).total : null;
    chromeBadge = sess ? <StatusTag label={answerHeadStatus(sess, er, sc)} /> : null;
    const { prev, next } = answerNeighbors(sess, taskPeople, ans || "");
    chromeActions = (
      <>
        {prev ? (
          <Link className="btn btn-sm" to={drillHref(home, { task: focusTask.id, ans: prev })}>
            上一位
          </Link>
        ) : null}
        {next ? (
          <Link className="btn btn-sm" to={drillHref(home, { task: focusTask.id, ans: next })}>
            下一位
          </Link>
        ) : null}
      </>
    );
  } else if (who) {
    chromeBack = home;
    const planRow = peopleRows.find((x) => x.name === who);
    chromeBadge = <StatusTag label={personInstStatus(data, inst.id, who, draft) || rowsPhase(whoTasks, draft)} />;
    chromeActions = (
      <Link className="btn btn-sm" to={"/admin/people/who/" + encodeURIComponent(who) + "?pane=plan&inst=" + inst.id}>
        档案
      </Link>
    );
  } else if (focusTask) {
    chromeBack = home;
    const paper = isPaperTplTask(focusTask.type);
    const sess = paper ? paperSess(focusTask.objectId) : undefined;
    chromeBadge = (
      <>
        <span className="tag">{focusTask.type}</span>
        <StatusTag label={sess ? planPhase(sess) : rowsPhase(taskPeople, draft)} />
      </>
    );
  } else if (draft) {
    chromeActions = (
      <>
        <Link className="btn" to={`/admin/plan/${inst.id}/edit`}>
          编辑
        </Link>
        <button type="button" className="btn btn-primary" onClick={doPublish}>
          发布
        </button>
      </>
    );
  } else if (inst.status === "进行中") {
    chromeActions = (
      <>
        <button type="button" className="btn" onClick={() => setRemindOpen(true)}>
          提醒
        </button>
        <button type="button" className="btn" onClick={() => setEndOpen(true)}>
          结束
        </button>
      </>
    );
  }

  let body = null;
  if (ans && focusTask && isPaperTplTask(focusTask.type)) {
    body = (
      <PlanAnswerView
        data={data}
        planId={inst.id}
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
      />
    );
  } else {
    body = (
      <div className="plan-inst-page">
        {error ? <p className="modal-err">{error}</p> : null}
        <div className="plan-id">
        <div className="plan-facts">
          {draft ? (
            <>
              <Fact k="名称">{inst.title || "—"}</Fact>
              <Fact k="关联方案">
                {def ? (
                  <Link className="btn-link" to={"/admin/templates/" + def.id}>
                    {def.title}
                  </Link>
                ) : (
                  "—"
                )}
              </Fact>
              <Fact k="岗位">{inst.posts?.length ? inst.posts.join("、") : planTplPostsLabel(def) || inst.post}</Fact>
              <Fact k="临期提醒">
                <span className="num">{instRemindLabel(data, inst)}</span>
              </Fact>
              <Fact k="逾期提醒">{instOverdueRemindLabel(data, inst)}</Fact>
              <Fact k="负责人">{inst.owner || "—"}</Fact>
              <Fact k="开始">
                <span className="num">{inst.start || "—"}</span>
              </Fact>
              <Fact k="结束">
                <span className="num">{inst.end || "—"}</span>
              </Fact>
              <Fact k="发布范围">
                <span className="num">{people.length}</span> 人
              </Fact>
            </>
          ) : (
            <>
              <Fact k="方案">
                {def ? (
                  <Link className="btn-link" to={"/admin/templates/" + (inst.tplId || def.id)}>
                    {def.title}
                  </Link>
                ) : (
                  "—"
                )}
              </Fact>
              <Fact k="岗位">{inst.posts?.length ? inst.posts.join("、") : planTplPostsLabel(def) || inst.post}</Fact>
              <Fact k="负责人">{inst.owner || "—"}</Fact>
              <Fact k="人员">
                <span className="num">{people.length}</span> 人
              </Fact>
            </>
          )}
        </div>
        </div>
        <nav className="board-tabs" aria-label="班次">
          {INST_TABS.map((t) => (
            <Link
              key={t.id}
              className={`board-tab${tab === t.id ? " is-active" : ""}`}
              to={drillHref(home, { tab: t.id })}
            >
              {t.name}
            </Link>
          ))}
        </nav>
        <div className="plan-inst-pane">
          {tab === "tasks" ? (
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
          ) : null}
          {tab === "people" ? (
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
                    ? peopleRows.map((x) => {
                        const st = personInstStatus(data, inst.id, x.name, draft);
                        return (
                        <tr key={x.id}>
                          <td>
                            <Link className="btn-link" to={drillHref(home, { who: x.name })}>
                              {x.name}
                            </Link>
                          </td>
                          <td className="num">{personPlanProgress(data, x.name, inst.id) || "—"}</td>
                          <td>
                            <StatusTag label={st} />
                          </td>
                          <td className="num">{x.due}</td>
                          <td className="col-act">
                            <Link className="btn-link" to={drillHref(home, { who: x.name })}>
                              完成情况
                            </Link>
                          </td>
                        </tr>
                        );
                      })
                    : emptyRow(5, draft ? "发布后按名单生成人员任务。" : "没有符合条件的记录。")}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <AppChrome
      opts={{
        crumb: ["培训计划", "培训班次", inst.title, drill ? chromeTitle : undefined].filter(Boolean) as string[],
        hideHead: ansView,
        back: chromeBack,
        title: chromeTitle,
        badge: chromeBadge,
        actions: chromeActions,
      }}
    >
      {body}
      {remindOpen ? (
        <Modal
          title="发送提醒"
          extraClass="modal-form modal-plan"
          wide
          okLabel="发送"
          onClose={() => setRemindOpen(false)}
          onConfirm={() => {
            if (!remindTargets.length) return false;
            const names = remindTargets.map((x) => x.name).join("、");
            commit((d) => {
              pushAudit(d, "培训计划", "发送提醒", `${inst.title}：${names}`);
            });
          }}
        >
          <p style={{ marginBottom: 12 }}>
            将向本班未完成学员发送提醒消息，督促完成本班培训任务。共 <span className="num">{remindTargets.length}</span> 人。
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>学员</th>
                  <th>状态</th>
                  <th>到期</th>
                </tr>
              </thead>
              <tbody>
                {remindTargets.length
                  ? remindTargets.map((x) => (
                      <tr key={x.name}>
                        <td>{x.name}</td>
                        <td>
                          <StatusTag label={x.status} />
                        </td>
                        <td className="num">{x.due || "—"}</td>
                      </tr>
                    ))
                  : emptyRow(3, "本班学员均已完成或免修")}
              </tbody>
            </table>
          </div>
        </Modal>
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

type PaperRosterLine = {
  key: string;
  person: string;
  attemptLabel: string;
  attemptNo: number;
  personTask: PersonTask;
  ex?: ExamSession;
  exRow?: ExamRow;
  active: boolean;
  used: number;
  passLine: number;
};

function paperRosterLines(
  data: TrainingData,
  inst: PlanInstance,
  tt: TplTask,
  rows: PersonTask[],
  sess?: ExamSession,
): PaperRosterLine[] {
  const makeup = paperMakeupForInst(data, inst, tt.objectId);
  const maxAttempts = makeup.makeup ? 1 + Math.max(0, makeup.makeupN || 0) : 1;
  const out: PaperRosterLine[] = [];
  rows.forEach((pt) => {
    const hit = examPersonPaperRow(data, inst.id, tt.objectId, pt.person, pt.scoreRef);
    const ex = hit.ex || sess;
    const er = hit.row ?? ex?.rows.find((r) => r.name === pt.person);
    const passLine = ex ? examPassLine(ex) : 60;
    const used = Math.max(0, er?.attemptsUsed ?? (er?.submittedAt || er?.score != null ? 1 : 0));
    const hasTried = Boolean(er?.submittedAt || er?.score != null || used > 0);
    const pass = er?.score != null && er.score >= passLine;
    let showN = 1;
    if (pass) showN = 1;
    else if (makeup.makeup && hasTried && used < maxAttempts) showN = used + 1;
    else if (makeup.makeup && hasTried && used >= maxAttempts) showN = used;
    for (let a = 1; a <= Math.min(maxAttempts, showN); a++) {
      const active = a === used || (used === 0 && a === 1) || (a === used + 1 && hasTried && !pass);
      out.push({
        key: `${pt.id}-a${a}`,
        person: pt.person,
        attemptLabel: a === 1 ? "—" : String(a - 1),
        attemptNo: a,
        personTask: pt,
        ex,
        exRow: er,
        active,
        used,
        passLine,
      });
    }
  });
  return out;
}

function paperAttemptStatus(line: PaperRosterLine, _dispatch?: boolean): string {
  const { ex, exRow, attemptNo, used, passLine, active } = line;
  if (!ex || !exRow) return attemptNo === 1 ? "未开始" : "—";
  if (attemptNo < used) {
    if (exRow.score != null && exRow.score < passLine) return "不及格";
    return "已完成";
  }
  if (!active) return "待考";
  return paperRosterPhase(ex, exRow);
}

export type DispatchTaskSummary = {
  kind: "课程" | "考试";
  objectTitle: string;
  owner: string;
  start: string;
  end: string;
};

export function TaskCheckView({
  data,
  inst,
  tt,
  tab,
  home,
  draft,
  rows,
  rule,
  sess,
  dispatchSummary,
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
  /** 任务派发完成情况：摘要展示派发字段，与培训班次区分 */
  dispatchSummary?: DispatchTaskSummary;
}) {
  const paper = isPaperTplTask(tt.type);
  const tabs = paper ? TASK_TABS_PAPER : TASK_TABS_COURSE;
  const rosterLines = paper ? paperRosterLines(data, inst, tt, rows, sess) : [];
  const n = rows.length;
  const done = doneN(rows);
  const due = rows.find((r) => r.due)?.due || inst.end || "—";
  const makeup = paper ? paperMakeupForInst(data, inst, tt.objectId) : undefined;
  const paperRow = paper ? paperById(data, tt.objectId) : undefined;
  const ps = sess ? examPaperStats(data, sess) : null;
  const ct = sess ? examCounts(sess) : null;
  const preLabel = taskPreLabel(data, tplTaskList(data, instDef(data, inst) || inst), tt.preId);
  const pendingReviewN = ct?.pending ?? 0;
  const firstPendingPerson = paper
    ? rows
        .map((pt) => {
          const hit = examPersonPaperRow(data, inst.id, tt.objectId, pt.person, pt.scoreRef);
          const ex = hit.ex || sess;
          const er = hit.row;
          if (ex && er && rowNeedsReview(ex, er)) return pt.person;
          return "";
        })
        .find(Boolean)
    : "";

  return (
  <div className="plan-check-shell">
      <div className="plan-id">
        <div className="plan-facts">
          {dispatchSummary ? (
            <>
              <Fact k="类型">{dispatchSummary.kind}</Fact>
              <Fact k="对象">
                {dispatchSummary.objectTitle}
                {paper && paperRow ? (
                  <>
                    {" · "}
                    <Link className="btn-link" to={"/teach/papers/" + paperRow.id + "/preview"}>
                      预览
                    </Link>
                    {ps ? (
                      <>
                        {" · "}
                        总分 <span className="num">{ps.total}</span> · <span className="num">{ps.n}</span> 题
                      </>
                    ) : null}
                  </>
                ) : null}
              </Fact>
              <Fact k="负责人">{dispatchSummary.owner || "—"}</Fact>
              <Fact k="开始">
                <span className="num">{dispatchSummary.start || "—"}</span>
              </Fact>
              <Fact k="截止">
                <span className="num">{dispatchSummary.end || "—"}</span>
              </Fact>
            </>
          ) : null}
          {!dispatchSummary && paper && paperRow ? (
            <Fact k="卷面">
              <Link className="btn-link" to={"/teach/papers/" + paperRow.id + "/preview"}>
                预览
              </Link>
              {ps ? (
                <>
                  {" · "}
                  总分 <span className="num">{ps.total}</span> · <span className="num">{ps.n}</span> 题
                </>
              ) : null}
            </Fact>
          ) : null}
          {!dispatchSummary && !paper ? (
            <Fact k="到期">
              <span className="num">{due}</span>
            </Fact>
          ) : null}
          {paper ? (
            <>
              <Fact k="及格">
                <span className="num">{rule?.pass ?? "—"}</span>
              </Fact>
              <Fact k="时长">
                <span className="num">{rule?.minutes ?? "—"}</span> 分钟
              </Fact>
              {!dispatchSummary ? (
                <>
                  <Fact k="补考">{makeup?.makeup ? `可补 ${makeup.makeupN || 1} 次` : "不可补考"}</Fact>
                  <Fact k="前置">{preLabel}</Fact>
                </>
              ) : null}
            </>
          ) : (
            <Fact k="完成">
              <span className="num">{n ? `${done} / ${n}` : "—"}</span>
            </Fact>
          )}
          <Fact k={dispatchSummary ? "学员" : "本班"}>
            <span className="num">{n || (inst.peopleNames || []).length}</span> 人
          </Fact>
          {paper && pendingReviewN > 0 && firstPendingPerson && !dispatchSummary ? (
            <Fact k="批阅">
              <Link className="btn btn-sm btn-primary" to={drillHref(home, { task: tt.id, ans: firstPendingPerson })}>
                待批阅 <span className="num">{pendingReviewN}</span> 份
              </Link>
            </Fact>
          ) : null}
        </div>
        <PlanKpis
          items={
            paper
              ? [
                  { k: "应考", n: ct?.n ?? n },
                  { k: "已提交", n: ct?.submitted ?? done },
                  { k: "待批阅", n: ct?.pending ?? Math.max(0, n - done) },
                ]
              : [
                  { k: "应学", n },
                  { k: "已完成", n: done },
                  { k: "未完成", n: Math.max(0, n - done) },
                ]
          }
        />
      </div>

      {paper ? (
        <nav className="board-tabs" aria-label="完成情况">
          {tabs.map((t) => (
            <Link key={t.id} className={`board-tab${tab === t.id ? " is-active" : ""}`} to={drillHref(home, { task: tt.id, tab: t.id })}>
              {t.name}
            </Link>
          ))}
        </nav>
      ) : (
        <div className="pane-label-row plan-check-pane-label">
          <p className="pane-label">学习进度</p>
        </div>
      )}

      <div className="exam-plan-pane">
        {tab === "roster" ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>人员</th>
                  {paper ? (
                    <>
                      <th>岗位</th>
                      {!dispatchSummary ? <th>补考</th> : null}
                    </>
                  ) : null}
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
                      {!dispatchSummary ? <th>到期</th> : null}
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.length
                  ? paper
                    ? rosterLines.map((line) => {
                        const ph = paperAttemptStatus(line, !!dispatchSummary);
                        const exRow = line.exRow;
                        const canAnswer = line.active && exRow && ph !== "未开始" && ph !== "—";
                        const needsReview = Boolean(line.ex && exRow && rowNeedsReview(line.ex, exRow));
                        const score = line.active ? taskExamScore(data, line.personTask) : null;
                        return (
                          <tr key={line.key}>
                            <td>{line.person}</td>
                            <td>{personPost(data, line.person, exRow)}</td>
                            {!dispatchSummary ? (
                              <td className={line.attemptNo > 1 ? "num col-now" : "col-now"}>{line.attemptLabel}</td>
                            ) : null}
                            <td>
                              <StatusTag label={ph} />
                            </td>
                            <td className="num">{score == null ? "—" : score}</td>
                            <td className="num">{line.active ? exRow?.submittedAt || "—" : "—"}</td>
                            <td className="col-act">
                              {canAnswer ? (
                                <Link className="btn-link" to={drillHref(home, { task: tt.id, ans: line.person })}>
                                  {needsReview ? "批阅" : "作答详情"}
                                </Link>
                              ) : (
                                "—"
                              )}
                            </td>
                          </tr>
                        );
                      })
                    : rows.map((row) => {
                        const ph = row.status;
                        return (
                          <tr key={row.id}>
                            <td>{row.person}</td>
                            <td>
                              <StatusTag label={ph} />
                            </td>
                            <td className="num">{row.progress ?? 0}%</td>
                            <td className="num">{personCourseLastLearn(row) || "—"}</td>
                            {!dispatchSummary ? <td className="num">{row.due || "—"}</td> : null}
                          </tr>
                        );
                      })
                  : emptyRow(paper ? (dispatchSummary ? 6 : 7) : dispatchSummary ? 4 : 5, draft ? "发布后按名单生成人员任务。" : "没有符合条件的记录。")}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === "stats" ? <TaskStatsPane data={data} sess={sess} hidePendingNote={!!dispatchSummary} /> : null}
      </div>
  </div>
  );
}

function TaskStatsPane({
  data,
  sess,
  hidePendingNote,
}: {
  data: TrainingData;
  sess?: ExamSession;
  /** 任务派发 · 成绩与统计：不展示待批阅相关说明 */
  hidePendingNote?: boolean;
}) {
  if (!sess) return <div className="exam-ov-empty">发布后按名单开考，再统计成绩。</div>;
  const phase = planPhase(sess);
  if (phase === "未开始" || phase === "已取消") {
    return <div className="exam-ov-empty">{phase === "已取消" ? "计划已取消" : "尚未开始"}</div>;
  }
  const st = examScoreStats(sess);
  const pending = examCounts(sess).pending;
  const reviewedN = sess.rows.filter((r) => r.score != null && r.reviewed !== false).length;
  const items = examItemStats(data, sess);
  const errors = examErrorStats(data, sess);

  if (!st) return <div className="exam-ov-empty">暂无成绩</div>;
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
      {pending && !hidePendingNote ? <p className="muted">基于已批阅 {reviewedN} 份</p> : null}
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
          <h3>高频错误</h3>
          <div className="panel-body">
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
          </div>
        </section>
      </div>
      <div className="pane-label-row" style={{ marginTop: 16 }}>
        <p className="pane-label">每题正确率</p>
      </div>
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
  const n = rows.length;
  const done = doneN(rows);
  const due = planRow?.due || rows.find((r) => r.due)?.due || inst.end || "—";

  return (
    <div className="plan-check-shell">
      <div className="plan-id">
        <div className="plan-facts">
          <Fact k="岗位">{planRow?.post || inst.post}</Fact>
          <Fact k="部门">{planRow?.dept || "—"}</Fact>
          <Fact k="到期">
            <span className="num">{due}</span>
          </Fact>
        </div>
        <PlanKpis
          items={[
            { k: "任务", n },
            { k: "已完成", n: done },
            { k: "缺口", n: Math.max(0, n - done) },
          ]}
        />
      </div>

      <nav className="board-tabs" aria-label="完成情况">
        {WHO_TABS.map((t) => (
          <Link key={t.id} className={`board-tab${tab === t.id ? " is-active" : ""}`} to={drillHref(home, { who, tab: t.id })}>
            {t.name}
          </Link>
        ))}
      </nav>

      <div className="exam-plan-pane">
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
                      const paperSess = isPaperTplTask(row.type)
                        ? examSessionForPersonPaper(data, inst.id, row.objectId, row.scoreRef)
                        : undefined;
                      const ansTo = answerEntryHref(home, row, paperSess);
                      const exRow = paperSess?.rows.find((r) => r.name === who);
                      const st =
                        paperSess && exRow ? paperRosterPhase(paperSess, exRow) : row.status;
                      return (
                        <tr key={row.id}>
                          <td>{taskObjectTitle(data, row.type, row.objectId)}</td>
                          <td>{row.type}</td>
                          <td>
                            <StatusTag label={st} />
                          </td>
                          <td className="num">{row.due || "—"}</td>
                          <td className="num">{score == null ? "—" : score}</td>
                          <td className="col-act">
                            {ansTo ? (
                              <Link className="btn-link" to={ansTo}>
                                作答详情
                              </Link>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      );
                    })
                  : emptyRow(6, draft ? "发布后按名单生成人员任务。" : "没有符合条件的记录。")}
              </tbody>
            </table>
          </div>
        ) : null}

      </div>
    </div>
  );
}
