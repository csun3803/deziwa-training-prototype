import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppLink as Link } from "@/components/common/AppLink";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { SysPager } from "@/components/common/SysPager";
import { PlanScopePicker } from "@/components/admin/PlanScopePicker";
import { useListPager } from "@/hooks/useListPager";
import { useTrainingData } from "@/hooks/useTrainingData";
import { hitAll, hitKw, nowStamp, uid } from "@/lib/clone";
import { paperById } from "@/lib/domain";
import {
  buildDispatchExamRule,
  deleteDispatchJob,
  dispatchObjectOptions,
  dispatchTplTaskId,
  effectiveDispatchJobStatus,
  publishDispatchJob,
  syncAllDispatchJobStatuses,
  updateDispatchJob,
  validateDispatchJob,
} from "@/lib/dispatch-jobs";
import { defaultExamRule } from "@/lib/training-plan";
import { instObjectProgress, planOwnerOptions, taskObjectTitle } from "@/lib/training-plan";
import { pushAudit } from "@/lib/domain";
import { EXAM_PERM, hasExamPerm } from "@/lib/exam-perms";
import { drillHref } from "@/pages/admin/PlanDetailPage";
import type { DispatchJob } from "@/types/training";

type Draft = { title: string; object: string; owner: string; status: string; kind: string };

function DispatchJobModal({ mode, job, onClose }: { mode: "create" | "edit"; job?: DispatchJob; onClose: () => void }) {
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();
  const [title, setTitle] = useState(job?.title || "");
  const [kind, setKind] = useState<"课程" | "考试">(job?.kind || "课程");
  const [objectId, setObjectId] = useState(job?.objectId || "");
  const [start, setStart] = useState(job?.start || "");
  const [end, setEnd] = useState(job?.end || "");
  const [pass, setPass] = useState(job?.examRule?.pass ?? 60);
  const [minutes, setMinutes] = useState(job?.examRule?.minutes ?? 45);
  const [owner, setOwner] = useState(job?.owner || planOwnerOptions(data!)[0] || "刘管理员");
  const [names, setNames] = useState<string[]>(job?.peopleNames?.slice() || []);
  const [error, setError] = useState("");
  const editPhase =
    mode === "edit" && job
      ? job.status === "已结束"
        ? "ended"
        : effectiveDispatchJobStatus(job) === "进行中"
          ? "running"
          : "not_started"
      : "create";
  const rosterAddOnly = editPhase === "running";
  const fieldLocked = editPhase === "running" || editPhase === "ended";
  const rosterLocked = editPhase === "ended";
  const lockedRoster = rosterAddOnly && job ? (job.peopleNames || []).slice() : undefined;

  function syncExamDefaults(nextObjectId: string, post: string) {
    const paper = nextObjectId ? paperById(data!, nextObjectId) : undefined;
    if (!paper) return;
    const rule = defaultExamRule(paper, data!, post);
    setPass(rule.pass);
    setMinutes(rule.minutes);
  }

  if (!data) return null;
  const objects = dispatchObjectOptions(data, kind);

  return (
    <Modal
      title={mode === "create" ? "新建任务" : "编辑任务"}
      wide
      error={error}
      extraClass="modal-form"
      onClose={onClose}
      okLabel={mode === "create" ? "发布" : "保存"}
      onConfirm={() => {
        if (mode === "edit" && job) {
          let saveErr = "";
          commit((d) => {
            saveErr = updateDispatchJob(d, job.id, {
              title,
              start,
              end,
              owner,
              peopleNames: names.slice(),
              pass: kind === "考试" ? pass : undefined,
              minutes: kind === "考试" ? minutes : undefined,
            });
            if (!saveErr) pushAudit(d, "试卷管理", "编辑任务派发", title.trim());
          });
          if (saveErr) {
            setError(saveErr);
            return false;
          }
          onClose();
          return true;
        }
        const row: DispatchJob = {
          id: uid("dj"),
          title: title.trim(),
          kind,
          objectId,
          peopleNames: names.slice(),
          post: "机电部",
          start,
          end,
          owner,
          status: "未开始",
          createdAt: nowStamp(),
        };
        if (kind === "考试" && objectId) {
          const paper = paperById(data, objectId);
          if (paper) {
            row.examRule = {
              ...buildDispatchExamRule(row, paper, data),
              pass,
              minutes,
            };
          }
        }
        const err = validateDispatchJob(row, data);
        if (err) {
          setError(err);
          return false;
        }
        let pubErr = "";
        commit((d) => {
          if (!d.dispatchJobs) d.dispatchJobs = [];
          d.dispatchJobs.unshift(row);
          pubErr = publishDispatchJob(d, row);
          if (pubErr) {
            d.dispatchJobs = d.dispatchJobs.filter((j) => j.id !== row.id);
            return;
          }
          pushAudit(d, "试卷管理", "发布任务派发", row.title);
        });
        if (pubErr) {
          setError(pubErr);
          return false;
        }
        onClose();
        void navigate({ to: "/teach/dispatch/$id", params: { id: row.id }, search: { task: dispatchTplTaskId(row.id) } });
      }}
    >
      <div className="field-grid">
        <label className="field-lab">
          任务名称
          <input
            className="field"
            value={title}
            disabled={fieldLocked}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="如 11 月机修理论考核"
          />
        </label>
        <label className="field-lab">
          类型
          <select
            className="field"
            value={kind}
            disabled={mode === "edit"}
            onChange={(e) => {
              const next = e.target.value as "课程" | "考试";
              setKind(next);
              setObjectId("");
              setError("");
            }}
          >
            <option value="课程">课程</option>
            <option value="考试">考试</option>
          </select>
        </label>
        <label className="field-lab">
          {kind === "考试" ? "试卷" : "课程"}
          <select
            className="field"
            value={objectId}
            disabled={mode === "edit"}
            onChange={(e) => {
              const id = e.target.value;
              setObjectId(id);
              if (kind === "考试" && id) syncExamDefaults(id, "机电部");
            }}
          >
            <option value="">请选择</option>
            {objects.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
          </select>
        </label>
        <label className="field-lab">
          开始时间
          <input className="field" type="date" value={start} disabled={fieldLocked} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label className="field-lab">
          截止日期
          <input className="field" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
        {kind === "考试" ? (
          <>
            <label className="field-lab">
              及格线
              <input
                className="field num"
                type="number"
                min={0}
                max={100}
                value={pass}
                disabled={fieldLocked}
                onChange={(e) => setPass(Number(e.target.value) || 0)}
              />
            </label>
            <label className="field-lab">
              时长（分钟）
              <input
                className="field num"
                type="number"
                min={1}
                value={minutes}
                disabled={fieldLocked}
                onChange={(e) => setMinutes(Number(e.target.value) || 0)}
              />
            </label>
          </>
        ) : null}
        <label className="field-lab">
          负责人
          <select className="field" value={owner} disabled={fieldLocked} onChange={(e) => setOwner(e.target.value)}>
            {planOwnerOptions(data).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="pane-label" style={{ marginTop: 16 }}>
        派发学员
      </p>
      {editPhase === "ended" ? null : (
        <PlanScopePicker
          data={data}
          names={names}
          onNamesChange={setNames}
          lockedNames={lockedRoster}
        />
      )}
    </Modal>
  );
}

export function DispatchListPage() {
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState<Draft>({ title: "", object: "", owner: "", status: "全部", kind: "全部" });
  const [applied, setApplied] = useState(draft);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DispatchJob | null>(null);
  const [editTarget, setEditTarget] = useState<DispatchJob | null>(null);

  const rows = useMemo(() => {
    if (!data) return [];
    const list = data.dispatchJobs || [];
    return list.filter((j) => {
      if (!hitAll(applied.status) && j.status !== applied.status) return false;
      if (!hitAll(applied.kind) && j.kind !== applied.kind) return false;
      const obj = taskObjectTitle(data, j.kind === "考试" ? "试卷" : "课程", j.objectId);
      if (!hitKw(applied.title, [j.title])) return false;
      if (!hitKw(applied.object, [obj])) return false;
      if (!hitKw(applied.owner, [j.owner])) return false;
      return true;
    });
  }, [data, applied]);

  const pager = useListPager(rows, JSON.stringify(applied));
  const canManage = data ? hasExamPerm(data, EXAM_PERM.dispatchManage) : false;

  useEffect(() => {
    if (!data) return;
    const stale = (data.dispatchJobs || []).some((j) => {
      if (j.status === "已结束") return false;
      return effectiveDispatchJobStatus(j) !== j.status;
    });
    if (!stale) return;
    commit((d) => {
      syncAllDispatchJobStatuses(d);
    });
  }, [data, commit]);

  if (!data) return null;

  return (
    <AppChrome opts={{ crumb: ["试卷管理", "任务派发"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const clean = { title: "", object: "", owner: "", status: "全部", kind: "全部" };
          setDraft(clean);
          setApplied(clean);
        }}
        extra={
          canManage ? (
            <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
              新建
            </button>
          ) : null
        }
      >
        <FilterSearch label="任务名称" placeholder="任务名称" value={draft.title} onChange={(v) => setDraft({ ...draft, title: v })} />
        <FilterSearch label="对象" placeholder="课程或试卷名称" value={draft.object} onChange={(v) => setDraft({ ...draft, object: v })} />
        <FilterSearch label="负责人" placeholder="负责人姓名" value={draft.owner} onChange={(v) => setDraft({ ...draft, owner: v })} />
        <FilterSelect label="状态" value={draft.status} options={["全部", "未开始", "进行中", "已结束"]} onChange={(v) => setDraft({ ...draft, status: v })} />
        <FilterSelect label="类型" value={draft.kind} options={["全部", "课程", "考试"]} onChange={(v) => setDraft({ ...draft, kind: v })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>任务</th>
              <th>类型</th>
              <th>对象</th>
              <th>学员</th>
              <th>完成</th>
              <th>开始</th>
              <th>截止</th>
              <th>负责人</th>
              <th>状态</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {pager.slice.length
              ? pager.slice.map((j) => {
                  const ttId = dispatchTplTaskId(j.id);
                  const prog = instObjectProgress(data, j.id, ttId);
                  const obj = taskObjectTitle(data, j.kind === "考试" ? "试卷" : "课程", j.objectId);
                  return (
                    <tr key={j.id}>
                      <td>{j.title}</td>
                      <td>{j.kind}</td>
                      <td>{obj}</td>
                      <td className="num">{(j.peopleNames || []).length}</td>
                      <td className="num">{prog || "—"}</td>
                      <td className="num">{j.start || "—"}</td>
                      <td className="num">{j.end || "—"}</td>
                      <td>{j.owner || "—"}</td>
                      <td>
                        <StatusTag label={j.status} />
                      </td>
                      <td className="col-act">
                        <Link className="btn-link" to={drillHref("/teach/dispatch/" + j.id, { task: ttId })}>
                          完成情况
                        </Link>
                        {canManage ? (
                          <>
                            {" · "}
                            <button type="button" className="btn-link" onClick={() => setEditTarget(j)}>
                              {j.status === "已结束" ? "延期" : "编辑"}
                            </button>
                            {" · "}
                            <button type="button" className="btn-link" onClick={() => setDeleteTarget(j)}>
                              删除
                            </button>
                          </>
                        ) : null}
                      </td>
                    </tr>
                  );
                })
              : emptyRow(10, "暂无任务，可新建并派发给学员。")}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {createOpen ? <DispatchJobModal mode="create" onClose={() => setCreateOpen(false)} /> : null}
      {editTarget ? (
        <DispatchJobModal
          key={editTarget.id}
          mode="edit"
          job={data.dispatchJobs?.find((x) => x.id === editTarget.id) || editTarget}
          onClose={() => setEditTarget(null)}
        />
      ) : null}
      {deleteTarget ? (
        <Modal
          title="删除任务"
          okLabel="删除"
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => {
            const id = deleteTarget.id;
            const title = deleteTarget.title;
            commit((d) => {
              const err = deleteDispatchJob(d, id);
              if (!err) pushAudit(d, "试卷管理", "删除任务派发", title);
            });
            setDeleteTarget(null);
          }}
        >
          <p>
            删除「{deleteTarget.title}」后，将移除本派发产生的学员任务与考试场次。确定删除？
          </p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}