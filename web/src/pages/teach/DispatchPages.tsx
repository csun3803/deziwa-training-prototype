import { useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppLink as Link } from "@/components/common/AppLink";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { SysPager } from "@/components/common/SysPager";
import { PlanScopePicker } from "@/components/admin/PlanScopePicker";
import { useListPager } from "@/hooks/useListPager";
import { useTrainingData } from "@/hooks/useTrainingData";
import { hitAll, hitKw, nowStamp, uid, uniqVals } from "@/lib/clone";
import { dispatchObjectOptions, dispatchTplTaskId, validateDispatchJob } from "@/lib/dispatch-jobs";
import { instObjectProgress, planOwnerOptions, taskObjectTitle } from "@/lib/training-plan";
import { pushAudit } from "@/lib/domain";
import { drillHref } from "@/pages/admin/PlanDetailPage";
import type { DispatchJob } from "@/types/training";

type Draft = { kw: string; status: string; kind: string };

function CreateDispatchModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<"课程" | "考试">("课程");
  const [objectId, setObjectId] = useState("");
  const [end, setEnd] = useState("");
  const [owner, setOwner] = useState(planOwnerOptions(data!)[0] || "刘管理员");
  const [names, setNames] = useState<string[]>([]);
  const [error, setError] = useState("");

  if (!data) return null;
  const objects = dispatchObjectOptions(data, kind);

  return (
    <Modal
      title="新建任务"
      wide
      error={error}
      extraClass="modal-form"
      onClose={onClose}
      onConfirm={() => {
        const row: DispatchJob = {
          id: uid("dj"),
          title: title.trim(),
          kind,
          objectId,
          peopleNames: names.slice(),
          post: "机电部",
          start: nowStamp().slice(0, 10),
          end,
          owner,
          status: "草稿",
          createdAt: nowStamp(),
        };
        const err = validateDispatchJob(row, data);
        if (err) {
          setError(err);
          return false;
        }
        commit((d) => {
          if (!d.dispatchJobs) d.dispatchJobs = [];
          d.dispatchJobs.unshift(row);
          pushAudit(d, "试卷管理", "新建任务派发", row.title);
        });
        void navigate({ to: "/teach/dispatch/$id", params: { id: row.id } });
      }}
    >
      <div className="field-grid">
        <label className="field-lab">
          任务名称
          <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="如 11 月机修理论考核" />
        </label>
        <label className="field-lab">
          类型
          <select
            className="field"
            value={kind}
            onChange={(e) => {
              const next = e.target.value as "课程" | "考试";
              setKind(next);
              setObjectId("");
            }}
          >
            <option value="课程">课程</option>
            <option value="考试">考试</option>
          </select>
        </label>
        <label className="field-lab">
          {kind === "考试" ? "试卷" : "课程"}
          <select className="field" value={objectId} onChange={(e) => setObjectId(e.target.value)}>
            <option value="">请选择</option>
            {objects.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
          </select>
        </label>
        <label className="field-lab">
          截止日期
          <input className="field" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
        <label className="field-lab">
          负责人
          <select className="field" value={owner} onChange={(e) => setOwner(e.target.value)}>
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
      <PlanScopePicker data={data} names={names} onNamesChange={setNames} />
    </Modal>
  );
}

export function DispatchListPage() {
  const { data } = useTrainingData();
  const [draft, setDraft] = useState<Draft>({ kw: "", status: "全部", kind: "全部" });
  const [applied, setApplied] = useState(draft);
  const [createOpen, setCreateOpen] = useState(false);

  const rows = useMemo(() => {
    if (!data) return [];
    const list = data.dispatchJobs || [];
    return list.filter((j) => {
      if (!hitAll(applied.status) && j.status !== applied.status) return false;
      if (!hitAll(applied.kind) && j.kind !== applied.kind) return false;
      const obj = taskObjectTitle(data, j.kind === "考试" ? "试卷" : "课程", j.objectId);
      return hitKw(applied.kw, [j.title, obj, j.owner, j.status]);
    });
  }, [data, applied]);

  const pager = useListPager(rows, JSON.stringify(applied));

  if (!data) return null;

  return (
    <AppChrome opts={{ crumb: ["试卷管理", "任务派发"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const clean = { kw: "", status: "全部", kind: "全部" };
          setDraft(clean);
          setApplied(clean);
        }}
        extra={
          <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            新建
          </button>
        }
      >
        <FilterSearch label="关键词" value={draft.kw} onChange={(v) => setDraft({ ...draft, kw: v })} />
        <FilterSelect label="状态" value={draft.status} options={uniqVals(data.dispatchJobs || [], "status")} onChange={(v) => setDraft({ ...draft, status: v })} />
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
              <th>截止</th>
              <th>状态</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {pager.slice.length
              ? pager.slice.map((j) => {
                  const ttId = dispatchTplTaskId(j.id);
                  const prog = j.status === "草稿" ? "" : instObjectProgress(data, j.id, ttId);
                  const obj = taskObjectTitle(data, j.kind === "考试" ? "试卷" : "课程", j.objectId);
                  return (
                    <tr key={j.id}>
                      <td>{j.title}</td>
                      <td>{j.kind}</td>
                      <td>{obj}</td>
                      <td className="num">{(j.peopleNames || []).length}</td>
                      <td className="num">{prog || "—"}</td>
                      <td className="num">{j.end || "—"}</td>
                      <td>
                        <StatusTag label={j.status} />
                      </td>
                      <td className="col-act">
                        {j.status === "草稿" ? (
                          <Link className="btn-link" to={"/teach/dispatch/" + j.id}>
                            待发布
                          </Link>
                        ) : (
                          <Link className="btn-link" to={drillHref("/teach/dispatch/" + j.id, { task: ttId })}>
                            完成情况
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })
              : emptyRow(8, "暂无任务，可新建并派发给学员。")}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {createOpen ? <CreateDispatchModal onClose={() => setCreateOpen(false)} /> : null}
    </AppChrome>
  );
}