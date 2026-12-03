import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useMemo, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { SysPager } from "@/components/common/SysPager";
import { useListPager } from "@/hooks/useListPager";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { POST_OPTS, TASK_TYPE_OPTS, TPL_STATUS_OPTS } from "@/data/seed";
import { useTrainingData } from "@/hooks/useTrainingData";
import { courseVerSnapshotForInst } from "@/lib/course-editor";
import { hitAll, hitKw, nowStamp, todayYmd, uid, uniq, uniqVals } from "@/lib/clone";
import {
  instDef,
  isPaperTplTask,
  normalizeTplTaskType,
  paperById,
  planTplById,
  planTplDefById,
  pushAudit,
  tplOverdueCount,
  tplPaperIds,
  tplPeople,
  tplTaskList,
} from "@/lib/domain";
import { isSopOnlyKind } from "@/lib/paper-kind";
import {
  appendBlankTplTask,
  applyMakeupCount,
  examRulesFromPapers,
  makeupCountValue,
  paperMakeupLabel,
  planOwnerOptions,
  planTplPosts,
  planTplPostsLabel,
  instDueEnd,
  instObjectDoneCount,
  instPeopleDoneCount,
  isExamTaskType,
  importTplTaskDrafts,
  moveTplTask,
  objectOptions,
  patchTplTask,
  removeTplTask,
  syncTplTaskEvalTags,
  taskObjectTitle,
  taskPreLabel,
  tplRefInstances,
  tplTaskCounts,
  type TplTaskBindPatch,
  validateExamRules,
  canUnpublishPlanTpl,
  unpublishPlanTpl,
} from "@/lib/training-plan";
import {
  DEFAULT_REMIND_DAYS,
  REMIND_DAY_PICKS,
  planRemindDays,
  planRemindLabel,
  planRemindOn,
} from "@/lib/plan-remind";
import { PlanScopePicker } from "@/components/admin/PlanScopePicker";
import type { PlanExamRule, PlanInstance, PlanTpl, TrainingData, TplTask } from "@/types/training";

export function ExamRuleFields({
  data,
  rule,
  startYmd,
  endYmd,
  onChange,
}: {
  data: TrainingData;
  rule: PlanExamRule;
  startYmd: string;
  endYmd: string;
  onChange: (next: PlanExamRule) => void;
}) {
  function patch(part: Partial<PlanExamRule>) {
    onChange({ ...rule, ...part });
  }
  return (
    <div className="plan-form-grid plan-form-grid--exam-rule">
      <label className="field-lab">
        及格线
        <input
          className="field num"
          type="number"
          min={0}
          max={100}
          value={rule.pass}
          onChange={(e) => patch({ pass: Number(e.target.value) || 0 })}
        />
      </label>
      <label className="field-lab">
        时长（分钟）
        <input className="field num" type="number" min={1} value={rule.minutes} onChange={(e) => patch({ minutes: Number(e.target.value) || 0 })} />
      </label>
      <label className="field-lab">
        补考次数
        <input
          className="field num"
          type="number"
          min={0}
          title="0 表示不允许补考"
          value={makeupCountValue(rule)}
          onChange={(e) => patch(applyMakeupCount(Number(e.target.value)))}
        />
      </label>
    </div>
  );
}

export function ExamRulesEditor({
  data,
  rules,
  startYmd,
  endYmd,
  onChange,
}: {
  data: TrainingData;
  rules: PlanExamRule[];
  startYmd: string;
  endYmd: string;
  post?: string;
  onChange: (next: PlanExamRule[]) => void;
}) {
  if (!rules.length) return <p className="muted">本方案无考试任务。</p>;
  return (
    <>
      {rules.map((rule) => {
        const paper = paperById(data, rule.paperId);
        return (
          <div className="exam-rule" key={rule.paperId}>
            <p className="exam-rule-head">
              <strong>{paper?.title || rule.paperId}</strong>
              <StatusTag label={paper?.kind || "试卷"} />
              <StatusTag label="本班次" />
            </p>
            <ExamRuleFields
              data={data}
              rule={rule}
              startYmd={startYmd}
              endYmd={endYmd}
              onChange={(next) => onChange(rules.map((r) => (r.paperId === next.paperId ? next : r)))}
            />
          </div>
        );
      })}
    </>
  );
}

function dash() {
  return <span className="muted">—</span>;
}

function PlanInstSchemeTasksEditor({
  data,
  tpl,
  rules,
  onRulesChange,
}: {
  data: TrainingData;
  tpl?: PlanTpl | null;
  rules: PlanExamRule[];
  onRulesChange: (next: PlanExamRule[]) => void;
}) {
  const tasks = tpl ? tplTaskList(data, tpl).slice().sort((a, b) => a.order - b.order) : [];
  const ruleByPaper = useMemo(() => new Map(rules.map((r) => [r.paperId, r])), [rules]);
  function patch(paperId: string, part: Partial<PlanExamRule>) {
    onRulesChange(rules.map((r) => (r.paperId === paperId ? { ...r, ...part } : r)));
  }
  return (
    <div className="table-wrap">
      <table className="plan-create-tasks">
        <thead>
          <tr>
            <th>对象</th>
            <th>类型</th>
            <th>前置任务</th>
            <th>及格线</th>
            <th>时长</th>
            <th>补考</th>
          </tr>
        </thead>
        <tbody>
          {tasks.length
            ? tasks.map((tt) => {
                const paper = isPaperTplTask(tt.type);
                const rule = paper ? ruleByPaper.get(tt.objectId) : undefined;
                return (
                  <tr key={tt.id}>
                    <td>{taskObjectTitle(data, tt.type, tt.objectId)}</td>
                    <td>{tt.type}</td>
                    <td className="col-now">{taskPreLabel(data, tasks, tt.preId)}</td>
                    {rule ? (
                      <>
                        <td>
                          <input
                            className="field num"
                            type="number"
                            min={0}
                            max={100}
                            value={rule.pass}
                            onChange={(e) => patch(rule.paperId, { pass: Number(e.target.value) || 0 })}
                          />
                        </td>
                        <td>
                          <input
                            className="field num"
                            type="number"
                            min={1}
                            value={rule.minutes}
                            onChange={(e) => patch(rule.paperId, { minutes: Number(e.target.value) || 0 })}
                          />
                        </td>
                        <td>
                          <input
                            className="field num"
                            type="number"
                            min={0}
                            title="0 表示不允许补考"
                            value={makeupCountValue(rule)}
                            onChange={(e) => patch(rule.paperId, applyMakeupCount(Number(e.target.value)))}
                            aria-label="补考次数"
                          />
                        </td>
                      </>
                    ) : (
                      <>
                        <td>{dash()}</td>
                        <td>{dash()}</td>
                        <td>{dash()}</td>
                      </>
                    )}
                  </tr>
                );
              })
            : emptyRow(6)}
        </tbody>
      </table>
    </div>
  );
}

function PostMultiPick({
  options,
  value,
  onChange,
  disabled,
}: {
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
}) {
  function toggle(post: string) {
    if (disabled) return;
    const on = value.includes(post);
    const next = on ? value.filter((x) => x !== post) : [...value, post];
    onChange(next.slice().sort((a, b) => a.localeCompare(b, "zh")));
  }
  return (
    <div className="field-lab span-all">
      <span>适用岗位</span>
      <div className="remind-day-picks" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
        {options.map((post) => (
          <label key={post} className="switch-row" style={{ margin: 0 }}>
            <input type="checkbox" disabled={disabled} checked={value.includes(post)} onChange={() => toggle(post)} />
            {post}
          </label>
        ))}
      </div>
    </div>
  );
}

function TplRemindFields({
  remindOn,
  days,
  onRemindOn,
  onDaysChange,
}: {
  remindOn: boolean;
  days: number[];
  onRemindOn: (v: boolean) => void;
  onDaysChange: (next: number[]) => void;
}) {
  function toggle(day: number) {
    const on = days.includes(day);
    const next = on ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => b - a);
    onDaysChange(next);
  }
  return (
    <>
      <label className="field-lab">
        临期提醒
        <select className="field" value={remindOn ? "1" : "0"} onChange={(e) => onRemindOn(e.target.value === "1")}>
          <option value="1">开</option>
          <option value="0">关</option>
        </select>
      </label>
      <div className="field-lab">
        <span>提前天数</span>
        <div className="remind-day-picks" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
          {REMIND_DAY_PICKS.map((day) => (
            <label key={day} className="switch-row" style={{ margin: 0 }}>
              <input type="checkbox" disabled={!remindOn} checked={days.includes(day)} onChange={() => toggle(day)} />
              <span className="num">{day}</span> 天
            </label>
          ))}
        </div>
      </div>
    </>
  );
}

function remindDaysCommitted(on: boolean, days: number[]) {
  if (!on) return [] as number[];
  const picked = days.filter((d) => (REMIND_DAY_PICKS as readonly number[]).includes(d)).sort((a, b) => b - a);
  return picked.length ? picked : DEFAULT_REMIND_DAYS.slice();
}

type SchemeTplRow = Pick<TplTask, "id" | "type" | "objectId" | "preId" | "makeup" | "makeupN"> & { order?: number };

function blankSchemeTplRow(): SchemeTplRow {
  return { id: uid("tt"), type: "课程", objectId: "", preId: "" };
}

function schemeRowPreLabel(data: TrainingData, rows: SchemeTplRow[], preId: string) {
  if (!preId) return "无";
  const hit = rows.find((r) => r.id === preId);
  return hit?.objectId ? taskObjectTitle(data, hit.type, hit.objectId) : taskPreLabel(data, rows as TplTask[], preId);
}

function SchemeTplTaskTable({
  data,
  rows,
  editable,
  onAddRow,
  onRemove,
  onMove,
  onPatch,
}: {
  data: TrainingData;
  rows: SchemeTplRow[];
  editable: boolean;
  onAddRow?: () => void;
  onRemove?: (id: string) => void;
  onMove?: (id: string, dir: -1 | 1) => void;
  onPatch?: (id: string, patch: TplTaskBindPatch) => void;
}) {
  const colAct = editable ? 6 : 5;
  return (
    <>
      <div className="pane-label-row">
        <p className="pane-label">任务清单</p>
        {editable && onAddRow ? (
          <div className="pane-actions">
            <button type="button" className="btn" onClick={onAddRow}>
              新增一行
            </button>
          </div>
        ) : null}
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>顺序</th>
              <th>类型</th>
              <th>对象</th>
              <th>补考</th>
              <th>前置任务</th>
              {editable ? <th className="col-act">操作</th> : null}
            </tr>
          </thead>
          <tbody>
            {rows.length
              ? rows.map((x, i) => {
                  const objOpts = objectOptions(data, x.type);
                  return (
                    <tr key={x.id}>
                      <td className="num">{x.order ?? i + 1}</td>
                      <td>
                        {editable && onPatch ? (
                          <select
                            className="field"
                            value={x.type}
                            onChange={(e) => onPatch(x.id, { type: e.target.value, objectId: "" })}
                          >
                            {TASK_TYPE_OPTS.map((k) => (
                              <option key={k}>{k}</option>
                            ))}
                          </select>
                        ) : (
                          x.type
                        )}
                      </td>
                      <td>
                        {editable && onPatch ? (
                          <select
                            className="field"
                            value={x.objectId}
                            onChange={(e) => onPatch(x.id, { objectId: e.target.value })}
                          >
                            <option value="">请选择</option>
                            {objOpts.map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.title}
                              </option>
                            ))}
                          </select>
                        ) : x.objectId ? (
                          taskObjectTitle(data, x.type, x.objectId)
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td>
                        {isPaperTplTask(x.type) ? (
                          editable && onPatch ? (
                            <input
                              className="field num"
                              type="number"
                              min={0}
                              title="0 表示不允许补考"
                              value={makeupCountValue(x)}
                              onChange={(e) => onPatch(x.id, applyMakeupCount(Number(e.target.value)))}
                              aria-label="补考次数"
                            />
                          ) : (
                            paperMakeupLabel(x as TplTask)
                          )
                        ) : (
                          dash()
                        )}
                      </td>
                      <td>
                        {editable && onPatch ? (
                          <select className="field" value={x.preId} onChange={(e) => onPatch(x.id, { preId: e.target.value })}>
                            <option value="">无</option>
                            {rows
                              .filter((n) => n.id !== x.id && n.objectId)
                              .map((n) => (
                                <option key={n.id} value={n.id}>
                                  {taskObjectTitle(data, n.type, n.objectId)}
                                </option>
                              ))}
                          </select>
                        ) : (
                          schemeRowPreLabel(data, rows, x.preId)
                        )}
                      </td>
                      {editable && onRemove && onMove ? (
                        <td className="col-act">
                          {i ? (
                            <button type="button" className="btn-link" onClick={() => onMove(x.id, -1)}>
                              上移
                            </button>
                          ) : null}
                          {i < rows.length - 1 ? (
                            <button type="button" className="btn-link" onClick={() => onMove(x.id, 1)}>
                              下移
                            </button>
                          ) : null}
                          <button type="button" className="btn-link" onClick={() => onRemove(x.id)}>
                            删除
                          </button>
                        </td>
                      ) : null}
                    </tr>
                  );
                })
              : emptyRow(colAct)}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function TemplateCreatePage() {
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();
  if (!data) return null;
  const posts = data.dicts.find((d) => d.id === "d-post")?.items || [...POST_OPTS];
  const [title, setTitle] = useState("");
  const [postPicks, setPostPicks] = useState<string[]>([]);
  const [remindOn, setRemindOn] = useState(true);
  const [remindDays, setRemindDays] = useState<number[]>(DEFAULT_REMIND_DAYS.slice());
  const [desc, setDesc] = useState("");
  const [error, setError] = useState("");
  const [pendingTasks, setPendingTasks] = useState<SchemeTplRow[]>([]);
  const [taskErr, setTaskErr] = useState("");

  function removePending(taskId: string) {
    setPendingTasks((prev) => {
      const next = prev.filter((t) => t.id !== taskId);
      return next.map((t) => (t.preId === taskId ? { ...t, preId: "" } : t));
    });
  }

  function movePending(taskId: string, dir: -1 | 1) {
    setPendingTasks((prev) => {
      const i = prev.findIndex((t) => t.id === taskId);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = prev.slice();
      [next[i], next[j]] = [next[j]!, next[i]!];
      return next;
    });
  }

  function patchPending(taskId: string, patch: TplTaskBindPatch) {
    setPendingTasks((prev) => {
      const kind = patch.type != null ? normalizeTplTaskType(patch.type) : undefined;
      if (patch.objectId && kind) {
        if (prev.some((t) => t.id !== taskId && normalizeTplTaskType(t.type) === kind && t.objectId === patch.objectId)) {
          setTaskErr("该对象已在任务清单中");
          return prev;
        }
      }
      if (patch.objectId && !kind) {
        const row = prev.find((t) => t.id === taskId);
        const k = normalizeTplTaskType(row?.type || "课程");
        if (prev.some((t) => t.id !== taskId && normalizeTplTaskType(t.type) === k && t.objectId === patch.objectId)) {
          setTaskErr("该对象已在任务清单中");
          return prev;
        }
      }
      setTaskErr("");
      return prev.map((t) => {
        if (t.id !== taskId) return t;
        const next: SchemeTplRow = { ...t, ...patch };
        if (patch.type != null && patch.objectId === undefined) {
          next.objectId = "";
        }
        const kind = normalizeTplTaskType(patch.type != null ? patch.type : next.type);
        if (patch.type != null) {
          if (!isPaperTplTask(kind)) {
            delete next.makeup;
            delete next.makeupN;
          } else if (next.makeup === undefined) {
            next.makeup = true;
            next.makeupN = 1;
          }
        }
        if (patch.makeupN !== undefined) Object.assign(next, applyMakeupCount(patch.makeupN));
        if (patch.objectId && isPaperTplTask(kind) && next.makeupN == null && next.makeup == null) {
          Object.assign(next, applyMakeupCount(1));
        }
        return next;
      });
    });
  }

  return (
    <AppChrome opts={{ crumb: ["培训计划", "方案模板", "新建"], back: "/admin/templates" }}>
      <div className="page-head">
        <div>
          <h2 className="course-focus-title">新建方案模板</h2>
        </div>
        <div>
          <Link className="btn" to="/admin/templates">
            取消
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              if (!title.trim()) {
                setError("请填写方案名称");
                return;
              }
              if (!postPicks.length) {
                setError("请选择适用岗位");
                return;
              }
              const id = uid("ptpl");
              commit((d) => {
                const row: PlanTpl = {
                  id,
                  title: title.trim(),
                  posts: postPicks.slice(),
                  post: postPicks.join("、"),
                  kind: "",
                  status: "草稿",
                  desc: desc.trim(),
                  dueMode: "days",
                  dueDays: 30,
                  remindDays: remindDaysCommitted(remindOn, remindDays),
                  overdueRemind: true,
                  updatedAt: nowStamp(),
                };
                d.planTpls.unshift(row);
                importTplTaskDrafts(d, row, pendingTasks);
                pushAudit(d, "培训计划", "新建方案", title.trim());
              });
              setError("");
              void navigate({ to: "/admin/templates/$id", params: { id } });
            }}
          >
            创建
          </button>
        </div>
      </div>
      {error ? (
        <Modal title="无法创建" cancel={false} okLabel="知道了" onClose={() => setError("")}>
          <p>{error}</p>
        </Modal>
      ) : null}
      {taskErr ? <p className="modal-err">{taskErr}</p> : null}
      <div className="plan-form-grid plan-form-grid--create">
        <label className="field-lab">
          名称
          <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="方案名称" />
        </label>
        <PostMultiPick options={posts} value={postPicks} onChange={setPostPicks} />
        <TplRemindFields remindOn={remindOn} days={remindDays} onRemindOn={setRemindOn} onDaysChange={setRemindDays} />
        <label className="field-lab span-all">
          说明
          <input className="field" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </label>
      </div>
      <SchemeTplTaskTable
        data={data}
        rows={pendingTasks}
        editable
        onAddRow={() => setPendingTasks((prev) => [...prev, blankSchemeTplRow()])}
        onRemove={removePending}
        onMove={movePending}
        onPatch={patchPending}
      />
    </AppChrome>
  );
}

type PlanListView = "inst" | "detail";

export function PlanListPage() {
  const navigate = useNavigate();
  const { data } = useTrainingData();
  const search = useSearch({ strict: false }) as { overdue?: string; post?: string; view?: string };
  const [view, setView] = useState<PlanListView>(search.view === "detail" ? "detail" : "inst");
  const [draft, setDraft] = useState({
    "f-post": search.post || "全部",
    "f-status": "全部",
    "f-over": search.overdue === "1" ? "有逾期" : "全部",
    "f-q": "",
    "f-task": "",
  });
  const [applied, setApplied] = useState(draft);
  const list = useMemo(() => {
    if (!data) return [] as PlanInstance[];
    return data.planInstances.filter((t) => {
      if (!hitAll(applied["f-post"]) && !(t.posts?.includes(applied["f-post"]) || t.post === applied["f-post"] || planTplPosts(t).includes(applied["f-post"]))) {
        return false;
      }
      if (!hitAll(applied["f-status"]) && t.status !== applied["f-status"]) return false;
      if (applied["f-over"] === "有逾期" && !tplOverdueCount(data, t)) return false;
      if (!hitKw(applied["f-q"], [t.title, planTplPostsLabel(t), instDef(data, t)?.title || ""])) return false;
      if (!hitAll(applied["f-task"])) {
        const def = instDef(data, t);
        const tasks = def ? tplTaskList(data, def) : [];
        if (!tasks.some((tt) => hitKw(applied["f-task"], [taskObjectTitle(data, tt.type, tt.objectId), tt.type]))) return false;
      }
      return true;
    });
  }, [data, applied]);
  const detailLines = useMemo(() => {
    if (!data) return [] as { inst: PlanInstance; tt?: TplTask }[];
    const rows: { inst: PlanInstance; tt?: TplTask }[] = [];
    list.forEach((inst) => {
      const def = instDef(data, inst);
      const tasks = def ? tplTaskList(data, def).slice().sort((a, b) => a.order - b.order) : [];
      if (!tasks.length) rows.push({ inst });
      else
        tasks.forEach((tt) => {
          if (!hitAll(applied["f-task"]) && !hitKw(applied["f-task"], [taskObjectTitle(data, tt.type, tt.objectId), tt.type])) {
            return;
          }
          rows.push({ inst, tt });
        });
    });
    return rows;
  }, [data, list, applied]);
  const instPager = useListPager(list, `inst|${JSON.stringify(applied)}`);
  const detailPager = useListPager(detailLines, `detail|${JSON.stringify(applied)}`);
  const pager = view === "inst" ? instPager : detailPager;
  if (!data) return null;
  return (
    <AppChrome opts={{ crumb: ["培训计划", "培训班次"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const n = { "f-post": "全部", "f-status": "全部", "f-over": "全部", "f-q": "", "f-task": "" };
          setDraft(n);
          setApplied(n);
        }}
        extra={
          <button type="button" className="btn btn-primary" onClick={() => void navigate({ to: "/admin/plan/new" })}>
            新建
          </button>
        }
      >
        <label className="filter-item">
          <span>视图</span>
          <div className="theory-exam-view-toggle" role="group" aria-label="培训班次列表视图">
            <button
              type="button"
              className={`btn btn-sm${view === "inst" ? " is-on" : ""}`}
              onClick={() => setView("inst")}
            >
              班次
            </button>
            <button
              type="button"
              className={`btn btn-sm${view === "detail" ? " is-on" : ""}`}
              onClick={() => setView("detail")}
            >
              明细
            </button>
          </div>
        </label>
        <FilterSelect label="岗位" value={draft["f-post"]} options={uniqVals(data.planInstances, "post")} onChange={(v) => setDraft({ ...draft, "f-post": v })} />
        <FilterSelect label="状态" value={draft["f-status"]} options={uniqVals(data.planInstances, "status")} onChange={(v) => setDraft({ ...draft, "f-status": v })} />
        <FilterSelect label="逾期" value={draft["f-over"]} options={["有逾期"]} onChange={(v) => setDraft({ ...draft, "f-over": v })} />
        <FilterSearch label="名称" value={draft["f-q"]} placeholder="计划名称" onChange={(v) => setDraft({ ...draft, "f-q": v })} onEnter={() => setApplied({ ...draft })} />
        {view === "detail" ? (
          <FilterSearch
            label="任务"
            value={draft["f-task"]}
            placeholder="任务名称"
            onChange={(v) => setDraft({ ...draft, "f-task": v })}
            onEnter={() => setApplied({ ...draft })}
          />
        ) : null}
      </FilterBar>
      <div className={`table-wrap${view === "detail" ? " table-wrap--hscroll" : ""}`}>
        <table className={view === "detail" ? "plan-list-table--detail" : undefined}>
          <thead>
            <tr>
              <th>名称</th>
              <th>方案</th>
              <th>岗位</th>
              {view === "detail" ? (
                <>
                  <th className="col-task">任务</th>
                  <th>类型</th>
                </>
              ) : null}
              <th>人数</th>
              <th>完成</th>
              <th>逾期</th>
              <th>开始</th>
              <th>结束</th>
              <th>状态</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {view === "inst" ? (
              list.length ? (
                instPager.slice.map((t) => {
                  const overdue = tplOverdueCount(data, t);
                  const doneN = instPeopleDoneCount(data, t);
                  return (
                    <tr key={t.id}>
                      <td>
                        <Link className="btn-link" to={"/admin/plan/" + t.id}>
                          {t.title}
                        </Link>
                      </td>
                      <td>{instDef(data, t)?.title || "—"}</td>
                      <td>{planTplPostsLabel(t)}</td>
                      <td className="num col-now">{tplPeople(data, t).length}</td>
                      <td className="num col-now">{doneN == null ? "—" : doneN}</td>
                      <td>
                        {overdue ? (
                          <Link className="btn-link num" to={"/admin/plan/" + t.id}>
                            {overdue}
                          </Link>
                        ) : (
                          <span className="num">0</span>
                        )}
                      </td>
                      <td className="num col-now">{t.start || "—"}</td>
                      <td className="num col-now">{t.end || "—"}</td>
                      <td>
                        <StatusTag label={t.status} />
                      </td>
                      <td className="col-act">
                        <Link className="btn-link" to={"/admin/plan/" + t.id}>
                          详情
                        </Link>
                      </td>
                    </tr>
                  );
                })
              ) : (
                emptyRow(10)
              )
            ) : detailLines.length ? (
              detailPager.slice.map(({ inst: t, tt }) => {
                const overdue = tplOverdueCount(data, t);
                const doneN = tt ? instObjectDoneCount(data, t.id, tt.id) : instPeopleDoneCount(data, t);
                const taskHref = tt
                  ? `/admin/plan/${t.id}?task=${encodeURIComponent(tt.id)}`
                  : `/admin/plan/${t.id}`;
                return (
                  <tr key={tt ? `${t.id}-${tt.id}` : t.id}>
                    <td>
                      <Link className="btn-link" to={"/admin/plan/" + t.id}>
                        {t.title}
                      </Link>
                    </td>
                    <td>{instDef(data, t)?.title || "—"}</td>
                    <td>{planTplPostsLabel(t)}</td>
                    <td className="col-task">{tt ? taskObjectTitle(data, tt.type, tt.objectId) : "—"}</td>
                    <td>{tt?.type || "—"}</td>
                    <td className="num col-now">{tplPeople(data, t).length}</td>
                    <td className="num col-now">{doneN == null ? "—" : doneN}</td>
                    <td>
                      {overdue ? (
                        <Link className="btn-link num" to={"/admin/plan/" + t.id}>
                          {overdue}
                        </Link>
                      ) : (
                        <span className="num">0</span>
                      )}
                    </td>
                    <td className="num col-now">{t.start || "—"}</td>
                    <td className="num col-now">{t.end || "—"}</td>
                    <td>
                      <StatusTag label={t.status} />
                    </td>
                    <td className="col-act">
                      <Link className="btn-link" to={taskHref}>
                        完成情况
                      </Link>
                    </td>
                  </tr>
                );
              })
            ) : (
              emptyRow(12)
            )}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
    </AppChrome>
  );
}

function PlanInstForm({
  mode,
  inst,
  backHref,
  pageTitle,
  submitLabel,
  errorTitle,
  onDone,
}: {
  mode: "create" | "edit";
  inst?: PlanInstance;
  backHref: string;
  pageTitle: string;
  submitLabel: string;
  errorTitle: string;
  onDone: (id: string) => void;
}) {
  const { data, commit } = useTrainingData();
  const published = useMemo(() => (data ? data.planTpls.filter((t) => t.status === "已发布") : []), [data]);
  const lockedTpl = mode === "edit";
  const [tplId, setTplId] = useState(inst?.tplId || "");
  const [title, setTitle] = useState(inst?.title || "");
  const [start, setStart] = useState(inst?.start || "");
  const [end, setEnd] = useState(inst?.end || "");
  const ownerOpts = useMemo(() => (data ? planOwnerOptions(data) : []), [data]);
  const [ownerPick, setOwnerPick] = useState(inst?.owner || "");
  const [names, setNames] = useState<string[]>(() => inst?.peopleNames?.slice() || []);
  const [rules, setRules] = useState<PlanExamRule[]>(() =>
    inst?.examRules?.length ? inst.examRules.map((r) => ({ ...r })) : [],
  );
  const [remindOn, setRemindOn] = useState(() =>
    inst?.remindDays != null ? planRemindOn({ remindDays: inst.remindDays }) : false,
  );
  const [remindDays, setRemindDays] = useState<number[]>(() => {
    if (inst?.remindDays?.length) return [...inst.remindDays];
    return [];
  });
  const [overdueRemind, setOverdueRemind] = useState(() =>
    inst ? (inst.overdueRemind ?? true) : true,
  );
  const [error, setError] = useState("");

  function applyTpl(id: string) {
    if (!data || lockedTpl) return;
    if (!id) {
      setTplId("");
      setRules([]);
      setNames([]);
      setRemindOn(false);
      setRemindDays([]);
      setOverdueRemind(true);
      setError("");
      return;
    }
    const next = planTplDefById(data, id);
    if (!next) return;
    setTplId(id);
    setRules(examRulesFromPapers(data, tplPaperIds(data, next), undefined, planTplPosts(next)[0] || "", next));
    setNames([]);
    setRemindOn(planRemindOn(next));
    setRemindDays(planRemindDays(next).length ? [...next.remindDays] : DEFAULT_REMIND_DAYS.slice());
    setOverdueRemind(next.overdueRemind !== false);
    setError("");
  }

  if (!data) return null;
  const def = planTplDefById(data, tplId);
  const scopePosts = inst?.posts?.length ? inst.posts : def ? planTplPosts(def) : [];

  function submit() {
    if (!def) {
      setError("请选择已发布方案");
      return;
    }
    if (!names.length) {
      setError("请选择培训人员");
      return;
    }
    if (!ownerPick) {
      setError("请选择负责人");
      return;
    }
    const ruleErr = validateExamRules(rules);
    if (ruleErr) {
      setError(ruleErr);
      return;
    }
    const posts = planTplPosts(def);
    const postLabel = planTplPostsLabel(def);
    const remind = remindDaysCommitted(remindOn, remindDays);
    if (mode === "create") {
      const id = uid("tpl");
      commit((d) => {
        const snap = {
          modelId: "",
          modelVer: "",
          courseVers: {} as Record<string, string>,
        };
        const row: PlanInstance = {
          id,
          title: title.trim() || def.title,
          tplId: def.id,
          batch: "",
          posts,
          post: postLabel,
          peopleNames: names.slice(),
          groups: [],
          start,
          end,
          owner: ownerPick,
          status: "草稿",
          evidenceMode: "inherit",
          remindDays: remind,
          overdueRemind,
          examRules: rules.map((r) => ({ ...r })),
          snapshot: snap,
        };
        snap.courseVers = courseVerSnapshotForInst(d, row);
        d.planInstances.unshift(row);
        pushAudit(d, "培训计划", "新建安排", title.trim() || def.title);
      });
      onDone(id);
      return;
    }
    if (!inst) return;
    commit((d) => {
      const row = d.planInstances.find((x) => x.id === inst.id);
      if (!row) return;
      row.title = title.trim() || def.title;
      row.start = start;
      row.end = end;
      row.owner = ownerPick;
      row.peopleNames = names.slice();
      row.remindDays = remind;
      row.overdueRemind = overdueRemind;
      row.examRules = rules.map((r) => ({ ...r }));
      row.posts = posts;
      row.post = postLabel;
      if (row.snapshot) row.snapshot.courseVers = courseVerSnapshotForInst(d, row);
      pushAudit(d, "培训计划", "编辑安排", row.title);
    });
    onDone(inst.id);
  }

  const crumbTail = mode === "create" ? "新建" : "编辑";

  return (
    <AppChrome opts={{ crumb: ["培训计划", "培训班次", crumbTail], back: backHref }}>
      <div className="page-head">
        <div>
          <h2 className="course-focus-title">{pageTitle}</h2>
        </div>
        <div>
          <Link className="btn" to={backHref}>
            取消
          </Link>
          <button type="button" className="btn btn-primary" onClick={submit}>
            {submitLabel}
          </button>
        </div>
      </div>
      {error ? (
        <Modal title={errorTitle} cancel={false} okLabel="知道了" onClose={() => setError("")}>
          <p>{error}</p>
        </Modal>
      ) : null}
      {!published.length && mode === "create" ? (
        <p className="muted">暂无已发布方案模板，请先发布方案模板。</p>
      ) : (
        <>
          <div className="plan-create-page">
            <div className="plan-form-grid plan-form-grid--create">
              <label className="field-lab">
                名称
                <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} />
              </label>
              <label className="field-lab">
                关联方案
                {lockedTpl && def ? (
                  <input className="field" value={`${def.title} · ${planTplPostsLabel(def)}`} readOnly disabled />
                ) : (
                  <select className="field" value={tplId} onChange={(e) => applyTpl(e.target.value)}>
                    <option value="">请选择</option>
                    {published.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title} · {planTplPostsLabel(t)}
                      </option>
                    ))}
                  </select>
                )}
              </label>
              <label className="field-lab">
                岗位
                <input
                  className="field"
                  value={def ? planTplPostsLabel(def) : planTplPostsLabel({ post: scopePosts.join("、"), posts: scopePosts })}
                  readOnly
                  disabled
                  placeholder="选择方案后带出"
                />
              </label>
              <TplRemindFields remindOn={remindOn} days={remindDays} onRemindOn={setRemindOn} onDaysChange={setRemindDays} />
              <label className="field-lab">
                逾期提醒
                <select
                  className="field"
                  value={overdueRemind ? "1" : "0"}
                  onChange={(e) => setOverdueRemind(e.target.value === "1")}
                >
                  <option value="1">开</option>
                  <option value="0">关</option>
                </select>
              </label>
              <label className="field-lab">
                负责人
                <select className="field" value={ownerPick} onChange={(e) => setOwnerPick(e.target.value)}>
                  <option value="">请选择</option>
                  {ownerOpts.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field-lab">
                开始
                <input className="field" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
              </label>
              <label className="field-lab">
                结束
                <input className="field" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
              </label>
            </div>
            <p className="pane-label">方案任务</p>
            <PlanInstSchemeTasksEditor data={data} tpl={def} rules={rules} onRulesChange={setRules} />
          </div>
          {def || scopePosts.length ? (
            <>
              <p className="pane-label" style={{ marginTop: 16 }}>
                发布范围
              </p>
              <PlanScopePicker
                data={data}
                posts={scopePosts.length ? scopePosts : planTplPosts(def!)}
                names={names}
                onNamesChange={setNames}
                scoped
              />
            </>
          ) : null}
        </>
      )}
    </AppChrome>
  );
}

export function PlanCreatePage() {
  const navigate = useNavigate();
  return (
    <PlanInstForm
      mode="create"
      backHref="/admin/plan"
      pageTitle="新建培训班次"
      submitLabel="创建"
      errorTitle="无法创建"
      onDone={(id) => void navigate({ to: "/admin/plan/$id", params: { id } })}
    />
  );
}

export function PlanInstEditPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const navigate = useNavigate();
  const { data } = useTrainingData();
  if (!data) return null;
  const inst = planTplById(data, id);
  if (!inst) return <AppChrome opts={{ crumb: ["培训计划", "培训班次"] }}>未找到班次。</AppChrome>;
  const draft = inst.status === "草稿" || inst.status === "待发布";
  if (!draft) {
    void navigate({ to: "/admin/plan/$id", params: { id } });
    return null;
  }
  return (
    <PlanInstForm
      mode="edit"
      inst={inst}
      backHref={`/admin/plan/${id}`}
      pageTitle="编辑培训班次"
      submitLabel="保存"
      errorTitle="无法保存"
      onDone={() => void navigate({ to: "/admin/plan/$id", params: { id } })}
    />
  );
}

export function TemplateListPage() {
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState({ "f-post": "全部", "f-status": "全部", "f-q": "" });
  const [applied, setApplied] = useState(draft);
  const [deleting, setDeleting] = useState<PlanTpl | null>(null);
  const list = useMemo(
    () =>
      data
        ? data.planTpls.filter(
            (t) =>
              (hitAll(applied["f-post"]) || planTplPosts(t).includes(applied["f-post"])) &&
              (hitAll(applied["f-status"]) || t.status === applied["f-status"]) &&
              hitKw(applied["f-q"], [t.title, planTplPostsLabel(t), t.desc]),
          )
        : [],
    [data, applied],
  );
  const pager = useListPager(list, JSON.stringify(applied));
  const deleteRefs = deleting && data ? tplRefInstances(data, deleting.id) : [];
  if (!data) return null;
  return (
    <AppChrome opts={{ crumb: ["培训计划", "方案模板"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const n = { "f-post": "全部", "f-status": "全部", "f-q": "" };
          setDraft(n);
          setApplied(n);
        }}
        extra={
          <button type="button" className="btn btn-primary" onClick={() => void navigate({ to: "/admin/templates/create" })}>
            新建
          </button>
        }
      >
        <FilterSelect
          label="岗位"
          value={draft["f-post"]}
          options={uniq(data.planTpls.flatMap((x) => planTplPosts(x)))}
          onChange={(v) => setDraft({ ...draft, "f-post": v })}
        />
        <FilterSelect label="状态" value={draft["f-status"]} options={TPL_STATUS_OPTS as string[]} onChange={(v) => setDraft({ ...draft, "f-status": v })} />
        <FilterSearch label="名称" value={draft["f-q"]} placeholder="方案名称" onChange={(v) => setDraft({ ...draft, "f-q": v })} onEnter={() => setApplied({ ...draft })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>方案名称</th>
              <th>适用岗位</th>
              <th>课程/试卷</th>
              <th>引用次数</th>
              <th>状态</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? pager.slice.map((t) => {
                  const n = tplTaskCounts(data, t);
                  const refs = tplRefInstances(data, t.id).length;
                  return (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td>{planTplPostsLabel(t)}</td>
                      <td className="num">
                        {n.course} / {n.paper}
                      </td>
                      <td className="num">{refs}</td>
                      <td>
                        <StatusTag label={t.status} />
                      </td>
                      <td className="col-act">
                        <Link className="btn-link" to={"/admin/templates/" + t.id}>
                          详情
                        </Link>
                        <button type="button" className="btn-link" onClick={() => setDeleting(t)}>
                          删除
                        </button>
                      </td>
                    </tr>
                  );
                })
              : emptyRow(6)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {deleting ? (
        deleteRefs.length ? (
          <Modal title="删除方案" cancel={false} okLabel="关闭" onClose={() => setDeleting(null)}>
            <p className="muted">已被 {deleteRefs.length} 份安排引用，不可删除。</p>
          </Modal>
        ) : (
          <Modal
            title="删除方案"
            okLabel="删除"
            onClose={() => setDeleting(null)}
            onConfirm={() => {
              commit((d) => {
                d.tplTasks = d.tplTasks.filter((x) => x.tplId !== deleting.id);
                const i = d.planTpls.findIndex((x) => x.id === deleting.id);
                if (i >= 0) d.planTpls.splice(i, 1);
                pushAudit(d, "培训计划", "删除方案", deleting.title);
              });
            }}
          >
            <p>删除后不可恢复。</p>
          </Modal>
        )
      ) : null}
    </AppChrome>
  );
}

export function TemplateDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams({ strict: false }) as { id: string };
  const { data, commit } = useTrainingData();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [removing, setRemoving] = useState<TplTask | null>(null);
  const [error, setError] = useState("");
  const [taskErr, setTaskErr] = useState("");
  const [remindDaysLocal, setRemindDaysLocal] = useState<number[] | null>(null);
  const [editing, setEditing] = useState(false);
  if (!data) return null;
  const t = planTplDefById(data, id);
  if (!t) return <AppChrome opts={{ crumb: ["培训计划", "方案模板"] }}>未找到方案。</AppChrome>;
  const tpl = t;
  const draft = tpl.status === "草稿";
  const draftEdit = draft && editing;
  const remindPick = remindDaysLocal ?? tpl.remindDays;
  const tasks = data.tplTasks.filter((x) => x.tplId === tpl.id).slice().sort((a, b) => a.order - b.order);
  const posts = data.dicts.find((d) => d.id === "d-post")?.items || [...POST_OPTS];
  const filledTasks = tasks.filter((x) => x.objectId);
  const deleteRefs = tplRefInstances(data, t.id);

  function patchTpl(part: Partial<PlanTpl>) {
    commit((d) => {
      const row = d.planTpls.find((x) => x.id === tpl.id);
      if (!row) return;
      const next = { ...part };
      if (part.posts) next.post = part.posts.join("、");
      Object.assign(row, next);
      if (part.posts || part.post) syncTplTaskEvalTags(d, row);
      row.updatedAt = nowStamp();
    });
  }

  return (
    <AppChrome opts={{ crumb: ["培训计划", "方案模板", t.title || "未命名"], back: "/admin/templates" }}>
      <div className="page-head">
        <div>
          <h2 className="course-focus-title">{t.title || "未命名方案"}</h2>
        </div>
        <div>
          <StatusTag label={t.status} />
          <button type="button" className="btn" onClick={() => setDeleteOpen(true)}>
            删除
          </button>
          {draft && !editing ? (
            <button type="button" className="btn" onClick={() => setEditing(true)}>
              编辑
            </button>
          ) : null}
          {draftEdit ? (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setEditing(false);
                setError("");
                setTaskErr("");
                setRemoving(null);
              }}
            >
              完成编辑
            </button>
          ) : null}
          {!draft ? (
            canUnpublishPlanTpl(data, tpl.id) ? (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  commit((d) => {
                    const row = d.planTpls.find((x) => x.id === tpl.id);
                    if (row) {
                      unpublishPlanTpl(row);
                      pushAudit(d, "培训计划", "撤回方案", t.title);
                    }
                  });
                }}
              >
                撤回草稿
              </button>
            ) : null
          ) : null}
          {draft ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!t.title.trim()) {
                  setError("请填写方案名称");
                  return;
                }
                if (!planTplPosts(t).length) {
                  setError("请选择适用岗位");
                  return;
                }
                if (!filledTasks.length) {
                  setError("请至少添加一项任务");
                  return;
                }
                commit((d) => {
                  const row = d.planTpls.find((x) => x.id === t.id);
                  if (row) {
                    row.status = "已发布";
                    row.updatedAt = nowStamp();
                  }
                  pushAudit(d, "培训计划", "发布方案", t.title);
                });
                setEditing(false);
                setError("");
              }}
            >
              发布
            </button>
          ) : null}
        </div>
      </div>
      {error ? <p className="modal-err">{error}</p> : null}
      {taskErr ? <p className="modal-err">{taskErr}</p> : null}
      {draftEdit ? (
        <div className="plan-form-grid">
          <label className="field-lab">
            方案名称
            <input className="field" value={t.title} onChange={(e) => patchTpl({ title: e.target.value })} />
          </label>
          <PostMultiPick
            options={posts}
            value={planTplPosts(t)}
            onChange={(postsNext) => patchTpl({ posts: postsNext })}
          />
          <TplRemindFields
            remindOn={planRemindOn(t)}
            days={remindPick}
            onRemindOn={(on) => {
              const days = remindDaysCommitted(on, remindPick);
              setRemindDaysLocal(on ? days : remindPick);
              patchTpl({ remindDays: days });
            }}
            onDaysChange={(days) => {
              setRemindDaysLocal(days);
              if (planRemindOn(t)) patchTpl({ remindDays: remindDaysCommitted(true, days) });
            }}
          />
          <label className="field-lab span-all">
            说明
            <input className="field" value={t.desc} onChange={(e) => patchTpl({ desc: e.target.value })} />
          </label>
        </div>
      ) : (
        <dl className="meta-list meta-list--plan">
          <dt>岗位</dt>
          <dd>{planTplPostsLabel(t)}</dd>
          <dt>临期提醒</dt>
          <dd className="num">{planRemindLabel(t)}</dd>
          <dt>说明</dt>
          <dd>{t.desc || "—"}</dd>
        </dl>
      )}
      <SchemeTplTaskTable
        data={data}
        rows={tasks}
        editable={draftEdit}
        onAddRow={
          draftEdit
            ? () =>
                commit((d) => {
                  const row = d.planTpls.find((x) => x.id === t.id);
                  if (row) appendBlankTplTask(d, row);
                })
            : undefined
        }
        onRemove={
          draftEdit
            ? (taskId) => {
                const hit = tasks.find((x) => x.id === taskId);
                if (hit?.objectId) setRemoving(hit);
                else
                  commit((d) => {
                    removeTplTask(d, t.id, taskId);
                    const row = d.planTpls.find((x) => x.id === t.id);
                    if (row) row.updatedAt = nowStamp();
                  });
              }
            : undefined
        }
        onMove={
          draftEdit
            ? (taskId, dir) =>
                commit((d) => {
                  moveTplTask(d, t.id, taskId, dir);
                })
            : undefined
        }
        onPatch={
          draftEdit
            ? (taskId, patch) =>
                commit((d) => {
                  const row = d.planTpls.find((x) => x.id === t.id);
                  if (!row) return;
                  const err = patchTplTask(d, row, taskId, patch);
                  if (err) setTaskErr(err);
                  else setTaskErr("");
                })
            : undefined
        }
      />
      {removing ? (
        <Modal
          title="删除任务"
          okLabel="删除"
          onClose={() => setRemoving(null)}
          onConfirm={() => {
            commit((d) => {
              removeTplTask(d, t.id, removing.id);
              const row = d.planTpls.find((x) => x.id === t.id);
              if (row) row.updatedAt = nowStamp();
              pushAudit(d, "培训计划", "删除方案任务", t.title);
            });
            setRemoving(null);
            return true;
          }}
        >
          <p>
            从本方案移除「{taskObjectTitle(data, removing.type, removing.objectId)}」。
            {removing.itemId ? " 人员评价仍须有证。" : ""}
          </p>
        </Modal>
      ) : null}
      {deleteOpen ? (
        deleteRefs.length ? (
          <Modal title="删除方案" cancel={false} okLabel="关闭" onClose={() => setDeleteOpen(false)}>
            <p className="muted">已被 {deleteRefs.length} 份安排引用，不可删除。</p>
          </Modal>
        ) : (
          <Modal
            title="删除方案"
            okLabel="删除"
            onClose={() => setDeleteOpen(false)}
            onConfirm={() => {
              commit((d) => {
                d.tplTasks = d.tplTasks.filter((x) => x.tplId !== t.id);
                const i = d.planTpls.findIndex((x) => x.id === t.id);
                if (i >= 0) d.planTpls.splice(i, 1);
                pushAudit(d, "培训计划", "删除方案", t.title);
              });
              setDeleteOpen(false);
              void navigate({ to: "/admin/templates" });
              return true;
            }}
          >
            <p>删除后不可恢复。</p>
          </Modal>
        )
      ) : null}
    </AppChrome>
  );
}
