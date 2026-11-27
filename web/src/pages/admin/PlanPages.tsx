import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { POST_OPTS, TASK_TYPE_OPTS, TPL_STATUS_OPTS } from "@/data/seed";
import { useTrainingData } from "@/hooks/useTrainingData";
import { courseVerSnapshotForInst } from "@/lib/course-editor";
import { hitAll, hitKw, nowStamp, todayYmd, uid, uniqVals } from "@/lib/clone";
import {
  instDef,
  isPaperTplTask,
  paperById,
  planTplDefById,
  pushAudit,
  tplOverdueCount,
  tplPaperIds,
  tplPeople,
  tplTaskList,
} from "@/lib/domain";
import { fromLocalInput, toLocalInput } from "@/lib/exam-plan";
import { isSopOnlyKind } from "@/lib/paper-kind";
import { publishedModelForPost } from "@/lib/competency";
import {
  addTplTask,
  canDeleteTpl,
  defaultWindowRange,
  examRulesFromPapers,
  planOwnerOptions,
  instDueEnd,
  instIsRetrain,
  instPeopleProgress,
  instRetrainLabel,
  isExamTaskType,
  moveTplTask,
  objectOptions,
  paperMakeupLabel,
  defaultPlanScopeNames,
  rematchTplTasksToPost,
  removeTplTask,
  taskObjectTitle,
  taskPreLabel,
  tplRefInstances,
  tplTaskCounts,
  validateExamRules,
} from "@/lib/training-plan";
import { PlanScopePicker } from "@/components/admin/PlanScopePicker";
import type { PlanExamRule, PlanTpl, TrainingData, TplTask } from "@/types/training";

export function ExamRuleFields({
  data,
  rule,
  startYmd,
  endYmd,
  onChange,
  showShuffle = true,
}: {
  data: TrainingData;
  rule: PlanExamRule;
  startYmd: string;
  endYmd: string;
  onChange: (next: PlanExamRule) => void;
  showShuffle?: boolean;
}) {
  const paper = paperById(data, rule.paperId);
  const hideShuffle = paper ? isSopOnlyKind(paper.kind) : false;
  function patch(part: Partial<PlanExamRule>) {
    onChange({ ...rule, ...part });
  }
  return (
    <div className="plan-form-grid plan-form-grid--exam-rule">
      <label className="field-lab">
        开考
        <select
          className="field"
          value={rule.windowMode}
          onChange={(e) => {
            const windowMode = e.target.value === "window" ? "window" : "open";
            const range = windowMode === "window" ? defaultWindowRange(startYmd, endYmd) : { start: "", end: "" };
            patch({ windowMode, start: range.start, end: range.end });
          }}
        >
          <option value="open">学完开放</option>
          <option value="window">统考</option>
        </select>
      </label>
      {rule.windowMode === "window" ? (
        <>
          <label className="field-lab">
            开始
            <input
              className="field"
              type="datetime-local"
              value={toLocalInput(rule.start)}
              onChange={(e) => patch({ start: fromLocalInput(e.target.value) })}
            />
          </label>
          <label className="field-lab">
            截止
            <input
              className="field"
              type="datetime-local"
              value={toLocalInput(rule.end)}
              onChange={(e) => patch({ end: fromLocalInput(e.target.value) })}
            />
          </label>
        </>
      ) : (
        <label className="field-lab">
          窗口
          <input className="field" value="不限" disabled />
        </label>
      )}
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
        尝试次数
        <input className="field num" type="number" min={1} value={rule.attempts} onChange={(e) => patch({ attempts: Number(e.target.value) || 1 })} />
      </label>
      {showShuffle && !hideShuffle ? (
        <label className="field-lab">
          题目乱序
          <select className="field" value={rule.shuffleQ ? "1" : "0"} onChange={(e) => patch({ shuffleQ: e.target.value === "1" })}>
            <option value="1">开</option>
            <option value="0">关</option>
          </select>
        </label>
      ) : null}
      <label className="field-lab">
        切屏限制
        <input className="field num" type="number" min={0} value={rule.switchLimit} onChange={(e) => patch({ switchLimit: Number(e.target.value) || 0 })} />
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

function OwnerMultiSelect({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);
  function toggle(name: string) {
    onChange(value.includes(name) ? value.filter((x) => x !== name) : [...value, name]);
  }
  return (
    <div className="ms-select" ref={box}>
      <button type="button" className="field ms-select-trigger" onClick={() => setOpen((v) => !v)}>
        <span className={value.length ? undefined : "muted"}>{value.length ? value.join("、") : "请选择"}</span>
      </button>
      {open ? (
        <div className="ms-select-panel">
          {options.map((name) => (
            <label key={name}>
              <input type="checkbox" checked={value.includes(name)} onChange={() => toggle(name)} /> {name}
            </label>
          ))}
        </div>
      ) : null}
    </div>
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
                      </>
                    ) : (
                      <>
                        <td>{dash()}</td>
                        <td>{dash()}</td>
                      </>
                    )}
                  </tr>
                );
              })
            : emptyRow(5)}
        </tbody>
      </table>
    </div>
  );
}

function CreateTplModal({
  data,
  onClose,
}: {
  data: TrainingData;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { commit } = useTrainingData();
  const posts = data.dicts.find((d) => d.id === "d-post")?.items || [...POST_OPTS];
  const [title, setTitle] = useState("");
  const [post, setPost] = useState(posts[0] || "机修");
  const [dueDays, setDueDays] = useState("30");
  const [desc, setDesc] = useState("");
  const model = publishedModelForPost(data, post);

  return (
    <Modal
      title="新建方案模板"
      onClose={onClose}
      onConfirm={() => {
        if (!title.trim()) return false;
        const id = uid("ptpl");
        commit((d) => {
          d.planTpls.unshift({
            id,
            title: title.trim(),
            post,
            kind: "",
            modelId: model?.id || "",
            modelVer: model?.ver || "",
            ver: "v1.0",
            status: "草稿",
            desc: desc.trim(),
            dueMode: "days",
            dueDays: Number(dueDays) || 30,
            remindDays: [7],
            overdueRemind: true,
            updatedAt: nowStamp(),
          });
          pushAudit(d, "培训计划", "新建方案", title.trim());
        });
        void navigate({ to: "/admin/templates/$id", params: { id } });
        return true;
      }}
    >
      <label className="field-lab">
        名称
        <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="方案名称" />
      </label>
      <div className="plan-form-grid">
        <label className="field-lab">
          岗位
          <select className="field" value={post} onChange={(e) => setPost(e.target.value)}>
            {posts.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="field-lab">
          完成时限（天）
          <input className="field num" type="number" min={1} value={dueDays} onChange={(e) => setDueDays(e.target.value)} />
        </label>
      </div>
      <label className="field-lab">
        说明
        <input className="field" value={desc} onChange={(e) => setDesc(e.target.value)} />
      </label>
    </Modal>
  );
}

function AddTaskModal({
  data,
  onClose,
  onConfirm,
}: {
  data: TrainingData;
  onClose: () => void;
  onConfirm: (type: string, objectId: string) => boolean | void;
}) {
  const [type, setType] = useState<(typeof TASK_TYPE_OPTS)[number]>("课程");
  const options = objectOptions(data, type);
  const [objectId, setObjectId] = useState(options[0]?.id || "");
  const [error, setError] = useState("");

  function onTypeChange(next: (typeof TASK_TYPE_OPTS)[number]) {
    setType(next);
    const opts = objectOptions(data, next);
    setObjectId(opts[0]?.id || "");
    setError("");
  }

  return (
    <Modal
      title="添加任务"
      error={error}
      onClose={onClose}
      onConfirm={() => {
        if (!objectId) {
          setError(isExamTaskType(type) ? "请选择已发布试卷" : "请选择已发布课程");
          return false;
        }
        const ok = onConfirm(type, objectId);
        if (ok === false) {
          setError("该对象已在任务清单中");
          return false;
        }
        return true;
      }}
    >
      <label className="field-lab">
        类型
        <select className="field" value={type} onChange={(e) => onTypeChange(e.target.value as (typeof TASK_TYPE_OPTS)[number])}>
          {TASK_TYPE_OPTS.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <label className="field-lab">
        {isExamTaskType(type) ? "试卷" : "课程"}
        <select className="field" value={objectId} onChange={(e) => setObjectId(e.target.value)}>
          {!options.length ? <option value="">暂无已发布对象</option> : null}
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.title}
            </option>
          ))}
        </select>
      </label>
    </Modal>
  );
}

export function PlanListPage() {
  const navigate = useNavigate();
  const { data } = useTrainingData();
  const search = useSearch({ strict: false }) as { overdue?: string; post?: string };
  const [draft, setDraft] = useState({
    "f-post": search.post || "全部",
    "f-status": "全部",
    "f-over": search.overdue === "1" ? "有逾期" : "全部",
    "f-q": "",
  });
  const [applied, setApplied] = useState(draft);
  if (!data) return null;
  const list = data.planInstances.filter((t) => {
    if (!hitAll(applied["f-post"]) && t.post !== applied["f-post"]) return false;
    if (!hitAll(applied["f-status"]) && t.status !== applied["f-status"]) return false;
    if (applied["f-over"] === "有逾期" && !tplOverdueCount(data, t)) return false;
    return hitKw(applied["f-q"], [t.title, t.post, instDef(data, t)?.title || ""]);
  });
  return (
    <AppChrome opts={{ crumb: ["培训计划", "培训班次"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const n = { "f-post": "全部", "f-status": "全部", "f-over": "全部", "f-q": "" };
          setDraft(n);
          setApplied(n);
        }}
        extra={
          <button type="button" className="btn btn-primary" onClick={() => void navigate({ to: "/admin/plan/new" })}>
            新建
          </button>
        }
      >
        <FilterSelect label="岗位" value={draft["f-post"]} options={uniqVals(data.planInstances, "post")} onChange={(v) => setDraft({ ...draft, "f-post": v })} />
        <FilterSelect label="状态" value={draft["f-status"]} options={uniqVals(data.planInstances, "status")} onChange={(v) => setDraft({ ...draft, "f-status": v })} />
        <FilterSelect label="逾期" value={draft["f-over"]} options={["有逾期"]} onChange={(v) => setDraft({ ...draft, "f-over": v })} />
        <FilterSearch label="名称" value={draft["f-q"]} placeholder="计划名称" onChange={(v) => setDraft({ ...draft, "f-q": v })} onEnter={() => setApplied({ ...draft })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>名称</th>
              <th>方案</th>
              <th>岗位</th>
              <th className="col-now">是否复训</th>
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
            {list.length
              ? list.map((t) => {
                  const overdue = tplOverdueCount(data, t);
                  const done = instPeopleProgress(data, t);
                  return (
                    <tr key={t.id}>
                      <td>
                        <Link className="btn-link" to={"/admin/plan/" + t.id}>
                          {t.title}
                        </Link>
                      </td>
                      <td>{instDef(data, t)?.title || "—"}</td>
                      <td>{t.post}</td>
                      <td className="col-now">{instRetrainLabel(instIsRetrain(data, t))}</td>
                      <td className="num col-now">{tplPeople(data, t).length}</td>
                      <td className="num col-now">{done || "—"}</td>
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
              : emptyRow(11)}
          </tbody>
        </table>
      </div>
    </AppChrome>
  );
}

export function PlanCreatePage() {
  const { data, commit } = useTrainingData();
  const navigate = useNavigate();
  const published = useMemo(() => (data ? data.planTpls.filter((t) => t.status === "已发布") : []), [data]);
  const first = published[0];
  const [tplId, setTplId] = useState(first?.id || "");
  const [title, setTitle] = useState(first?.title || "");
  const [start, setStart] = useState(todayYmd());
  const [end, setEnd] = useState(instDueEnd(first));
  const ownerOpts = useMemo(() => (data ? planOwnerOptions(data) : []), [data]);
  const [ownerPick, setOwnerPick] = useState<string[]>(["刘管理员"]);
  const [retrain, setRetrain] = useState(first?.kind === "复训");
  const [names, setNames] = useState<string[]>(() => (data && first ? defaultPlanScopeNames(data, first.post) : []));
  const [rules, setRules] = useState<PlanExamRule[]>(() => (data && first ? examRulesFromPapers(data, tplPaperIds(data, first), undefined, first.post) : []));
  const [error, setError] = useState("");
  if (!data) return null;
  const def = planTplDefById(data, tplId);

  function applyTpl(id: string) {
    const next = planTplDefById(data!, id);
    if (!next) return;
    setTplId(id);
    setTitle(next.title);
    setEnd(instDueEnd(next, start));
    setNames(defaultPlanScopeNames(data!, next.post));
    setRules(examRulesFromPapers(data!, tplPaperIds(data!, next), undefined, next.post));
    setRetrain(next.kind === "复训");
    setError("");
  }

  return (
    <AppChrome opts={{ crumb: ["培训计划", "培训班次", "新建"], back: "/admin/plan" }}>
      <div className="page-head">
        <div>
          <h2 className="course-focus-title">新建培训班次</h2>
        </div>
        <div>
          <Link className="btn" to="/admin/plan">
            取消
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              if (!def) {
                setError("请选择已发布方案");
                return;
              }
              if (!names.length) {
                setError("请选择培训人员");
                return;
              }
              if (!ownerPick.length) {
                setError("请选择负责人");
                return;
              }
              const ruleErr = validateExamRules(rules);
              if (ruleErr) {
                setError(ruleErr);
                return;
              }
              const id = uid("tpl");
              commit((d) => {
                const snap = {
                  modelId: publishedModelForPost(d, def.post)?.id || def.modelId,
                  modelVer: publishedModelForPost(d, def.post)?.ver || def.modelVer,
                  tplVer: def.ver,
                  courseVers: {} as Record<string, string>,
                };
                const row: (typeof d.planInstances)[number] = {
                  id,
                  title: title.trim() || def.title,
                  tplId: def.id,
                  batch: "",
                  post: def.post,
                  peopleNames: names.slice(),
                  groups: [],
                  start,
                  end,
                  owner: ownerPick.join("、"),
                  status: "草稿",
                  evidenceMode: "inherit",
                  retrain,
                  examRules: rules.map((r) => ({ ...r })),
                  snapshot: snap,
                };
                snap.courseVers = courseVerSnapshotForInst(d, row);
                d.planInstances.unshift(row);
                pushAudit(d, "培训计划", "新建安排", title.trim() || def.title);
              });
              void navigate({ to: "/admin/plan/$id", params: { id } });
            }}
          >
            创建
          </button>
        </div>
      </div>
      {error ? <p className="modal-err">{error}</p> : null}
      {!published.length ? (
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
              <select className="field" value={tplId} onChange={(e) => applyTpl(e.target.value)}>
                {published.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} · {t.post}
                  </option>
                ))}
              </select>
            </label>
            <label className="field-lab">
              负责人
              <OwnerMultiSelect options={ownerOpts} value={ownerPick} onChange={setOwnerPick} />
            </label>
            <label className="field-lab">
              开始
              <input
                className="field"
                type="date"
                value={start}
                onChange={(e) => {
                  setStart(e.target.value);
                  if (def) setEnd(instDueEnd(def, e.target.value));
                }}
              />
            </label>
            <label className="field-lab">
              结束
              <input className="field" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </label>
            <label className="field-lab">
              是否复训
              <select className="field" value={retrain ? "1" : "0"} onChange={(e) => setRetrain(e.target.value === "1")}>
                <option value="0">否</option>
                <option value="1">是</option>
              </select>
            </label>
          </div>
          <p className="pane-label">方案任务</p>
          <PlanInstSchemeTasksEditor data={data} tpl={def} rules={rules} onRulesChange={setRules} />
        </div>
          <p className="pane-label" style={{ marginTop: 16 }}>
            发布范围
          </p>
          {def ? (
            <PlanScopePicker data={data} post={def.post} names={names} onNamesChange={setNames} />
          ) : null}
        </>
      )}
    </AppChrome>
  );
}

export function TemplateListPage() {
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState({ "f-post": "全部", "f-status": "全部", "f-q": "" });
  const [applied, setApplied] = useState(draft);
  const [create, setCreate] = useState(false);
  const [deleting, setDeleting] = useState<PlanTpl | null>(null);
  if (!data) return null;
  const list = data.planTpls.filter(
    (t) =>
      (hitAll(applied["f-post"]) || t.post === applied["f-post"]) &&
      (hitAll(applied["f-status"]) || t.status === applied["f-status"]) &&
      hitKw(applied["f-q"], [t.title, t.post, t.desc]),
  );
  const deleteRefs = deleting ? tplRefInstances(data, deleting.id) : [];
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
          <button type="button" className="btn btn-primary" onClick={() => setCreate(true)}>
            新建
          </button>
        }
      >
        <FilterSelect label="岗位" value={draft["f-post"]} options={uniqVals(data.planTpls, "post")} onChange={(v) => setDraft({ ...draft, "f-post": v })} />
        <FilterSelect label="状态" value={draft["f-status"]} options={TPL_STATUS_OPTS as string[]} onChange={(v) => setDraft({ ...draft, "f-status": v })} />
        <FilterSearch label="名称" value={draft["f-q"]} placeholder="方案名称" onChange={(v) => setDraft({ ...draft, "f-q": v })} onEnter={() => setApplied({ ...draft })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>方案名称</th>
              <th>适用岗位</th>
              <th>岗位模型</th>
              <th>课程/试卷</th>
              <th>引用次数</th>
              <th>版本</th>
              <th>状态</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? list.map((t) => {
                  const n = tplTaskCounts(data, t);
                  const refs = tplRefInstances(data, t.id).length;
                  const bound = publishedModelForPost(data, t.post);
                  return (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td>{t.post}</td>
                      <td>{bound ? `${bound.post} ${bound.ver}` : "—"}</td>
                      <td className="num">
                        {n.course} / {n.paper}
                      </td>
                      <td className="num">{refs}</td>
                      <td className="num">{t.ver}</td>
                      <td>
                        <StatusTag label={t.status} />
                      </td>
                      <td className="col-act">
                        <Link className="btn-link" to={"/admin/templates/" + t.id}>
                          {t.status === "草稿" ? "编辑" : "详情"}
                        </Link>
                        {canDeleteTpl(data, t.id) ? (
                          <button type="button" className="btn-link" onClick={() => setDeleting(t)}>
                            删除
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  );
                })
              : emptyRow(8)}
          </tbody>
        </table>
      </div>
      {create ? <CreateTplModal data={data} onClose={() => setCreate(false)} /> : null}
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
  const { id } = useParams({ strict: false }) as { id: string };
  const { data, commit } = useTrainingData();
  const [addOpen, setAddOpen] = useState(false);
  const [removing, setRemoving] = useState<TplTask | null>(null);
  const [error, setError] = useState("");
  if (!data) return null;
  const t = planTplDefById(data, id);
  if (!t) return <AppChrome opts={{ crumb: ["培训计划", "方案模板"] }}>未找到方案。</AppChrome>;
  const tpl = t;
  const draft = tpl.status === "草稿";
  const tasks = data.tplTasks.filter((x) => x.tplId === tpl.id).slice().sort((a, b) => a.order - b.order);
  const posts = data.dicts.find((d) => d.id === "d-post")?.items || [...POST_OPTS];
  const model = publishedModelForPost(data, tpl.post);

  function patchTpl(part: Partial<PlanTpl>) {
    commit((d) => {
      const row = d.planTpls.find((x) => x.id === tpl.id);
      if (!row) return;
      Object.assign(row, part);
      if (part.post) rematchTplTasksToPost(d, row);
      row.updatedAt = nowStamp();
    });
  }

  function preTitle(preId: string) {
    const hit = tasks.find((x) => x.id === preId);
    return hit ? taskObjectTitle(data!, hit.type, hit.objectId) : "无";
  }

  return (
    <AppChrome opts={{ crumb: ["培训计划", "方案模板", t.title || "未命名"], back: "/admin/templates" }}>
      <div className="page-head">
        <div>
          <h2 className="course-focus-title">{t.title || "未命名方案"}</h2>
        </div>
        <div>
          <StatusTag label={t.status} />
          {draft ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!t.title.trim()) {
                  setError("请填写方案名称");
                  return;
                }
                if (!tasks.length) {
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
                setError("");
              }}
            >
              发布
            </button>
          ) : null}
        </div>
      </div>
      {error ? <p className="modal-err">{error}</p> : null}
      {draft ? (
        <div className="plan-form-grid">
          <label className="field-lab">
            方案名称
            <input className="field" value={t.title} onChange={(e) => patchTpl({ title: e.target.value })} />
          </label>
          <label className="field-lab">
            适用岗位
            <select className="field" value={t.post} onChange={(e) => patchTpl({ post: e.target.value })}>
              {posts.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="field-lab">
            完成时限（天）
            <input className="field num" type="number" min={1} value={t.dueDays} onChange={(e) => patchTpl({ dueDays: Number(e.target.value) || 30 })} />
          </label>
          <label className="field-lab span-all">
            说明
            <input className="field" value={t.desc} onChange={(e) => patchTpl({ desc: e.target.value })} />
          </label>
        </div>
      ) : (
        <dl className="meta-list meta-list--plan">
          <dt>岗位</dt>
          <dd>{t.post}</dd>
          <dt>完成时限</dt>
          <dd className="num">{t.dueDays} 天</dd>
          <dt>岗位模型</dt>
          <dd>{model ? `${model.post} ${model.ver}` : "—"}</dd>
          <dt>说明</dt>
          <dd>{t.desc || "—"}</dd>
        </dl>
      )}
      <div className="pane-label-row">
        <p className="pane-label">任务清单</p>
        {draft ? (
          <div className="pane-actions">
            <button type="button" className="btn" onClick={() => setAddOpen(true)}>
              添加任务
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
              <th>属性</th>
              <th>补考</th>
              <th>前置任务</th>
              {draft ? <th className="col-act">操作</th> : null}
            </tr>
          </thead>
          <tbody>
            {tasks.length
              ? tasks.map((x, i) => {
                  return (
                    <tr key={x.id}>
                      <td className="num">{x.order}</td>
                      <td>{x.type}</td>
                      <td>{taskObjectTitle(data, x.type, x.objectId)}</td>
                      <td>
                        {draft ? (
                          <select
                            className="field"
                            value={x.locked ? "1" : "0"}
                            onChange={(e) =>
                              commit((d) => {
                                const row = d.tplTasks.find((n) => n.id === x.id);
                                if (row) row.locked = e.target.value === "1";
                              })
                            }
                          >
                            <option value="1">必修</option>
                            <option value="0">选修</option>
                          </select>
                        ) : (
                          <StatusTag label={x.locked ? "必修" : "选修"} />
                        )}
                      </td>
                      <td>
                        {isPaperTplTask(x.type) ? (
                          draft ? (
                            <div className="plan-form-grid" style={{ gridTemplateColumns: "1fr auto", gap: 8 }}>
                              <select
                                className="field"
                                value={x.makeup === false ? "0" : "1"}
                                onChange={(e) =>
                                  commit((d) => {
                                    const row = d.tplTasks.find((n) => n.id === x.id);
                                    if (!row) return;
                                    const on = e.target.value === "1";
                                    row.makeup = on;
                                    row.makeupN = on ? Math.max(1, row.makeupN || 1) : 0;
                                  })
                                }
                              >
                                <option value="1">允许</option>
                                <option value="0">不允许</option>
                              </select>
                              {x.makeup === false ? null : (
                                <input
                                  className="field num"
                                  type="number"
                                  min={1}
                                  style={{ width: 64 }}
                                  value={x.makeupN || 1}
                                  onChange={(e) =>
                                    commit((d) => {
                                      const row = d.tplTasks.find((n) => n.id === x.id);
                                      if (row) row.makeupN = Number(e.target.value) || 1;
                                    })
                                  }
                                />
                              )}
                            </div>
                          ) : (
                            paperMakeupLabel(x)
                          )
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        {draft ? (
                          <select
                            className="field"
                            value={x.preId}
                            onChange={(e) =>
                              commit((d) => {
                                const row = d.tplTasks.find((n) => n.id === x.id);
                                if (!row) return;
                                row.preId = e.target.value;
                              })
                            }
                          >
                            <option value="">无</option>
                            {tasks
                              .filter((n) => n.id !== x.id)
                              .map((n) => (
                                <option key={n.id} value={n.id}>
                                  {taskObjectTitle(data, n.type, n.objectId)}
                                </option>
                              ))}
                          </select>
                        ) : (
                          preTitle(x.preId)
                        )}
                      </td>
                      {draft ? (
                        <td className="col-act">
                          {i ? (
                            <button
                              type="button"
                              className="btn-link"
                              onClick={() =>
                                commit((d) => {
                                  moveTplTask(d, t.id, x.id, -1);
                                })
                              }
                            >
                              上移
                            </button>
                          ) : null}
                          {i < tasks.length - 1 ? (
                            <button
                              type="button"
                              className="btn-link"
                              onClick={() =>
                                commit((d) => {
                                  moveTplTask(d, t.id, x.id, 1);
                                })
                              }
                            >
                              下移
                            </button>
                          ) : null}
                          <button type="button" className="btn-link" onClick={() => setRemoving(x)}>
                            删除
                          </button>
                        </td>
                      ) : null}
                    </tr>
                  );
                })
              : emptyRow(draft ? 7 : 6)}
          </tbody>
        </table>
      </div>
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
      {addOpen ? (
        <AddTaskModal
          data={data}
          onClose={() => setAddOpen(false)}
          onConfirm={(type, objectId) => {
            let ok = true;
            commit((d) => {
              const row = d.planTpls.find((x) => x.id === t.id);
              if (!row || !addTplTask(d, row, type, objectId)) {
                ok = false;
                return;
              }
              rematchTplTasksToPost(d, row);
              pushAudit(d, "培训计划", "添加方案任务", t.title);
            });
            return ok;
          }}
        />
      ) : null}
    </AppChrome>
  );
}
