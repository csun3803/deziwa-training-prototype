import { AppLink as Link } from "@/components/common/AppLink";
import { useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData } from "@/hooks/useTrainingData";
import { pctLabel } from "@/lib/format";
import { hitAll, uniqVals } from "@/lib/clone";
import { personEvalOf } from "@/lib/competency";
import { pushAudit } from "@/lib/domain";
import { instRetrainLabel } from "@/lib/training-plan";
import {
  STAT_INST_STATUS,
  STAT_RETRAIN_OPTS,
  evalBoardHref,
  planOverdueHref,
  statBoard,
  type StatBoardFilter,
} from "@/lib/stat-board";

const EMPTY_FILTER: StatBoardFilter = {
  "f-post": "全部",
  "f-dept": "全部",
  "f-batch": "全部",
  "f-inst": "全部",
  "f-retrain": "全部",
};

export function BoardPage() {
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState<StatBoardFilter>(EMPTY_FILTER);
  const [applied, setApplied] = useState(draft);
  const [exportOpen, setExportOpen] = useState(false);
  if (!data) return null;
  const board = statBoard(data, applied);
  const { people, instRows, gaps, courseDone, courseN, examOk, examJudged, overdueN } = board;
  const postStatusOf = (name: string) => personEvalOf(data, name)?.postStatus || "未评价";
  const passN = people.filter((p) => postStatusOf(p.name) === "合格").length;
  const retrainN = people.filter((p) => postStatusOf(p.name) === "复训中").length;
  const failN = people.filter((p) => postStatusOf(p.name) === "不合格").length;
  const batchOpts = uniqVals(data.planInstances, "batch").filter((b) => b && !hitAll(b));
  const posts = uniqVals(people, "post");
  const postRows = posts.map((post) => {
    const g = people.filter((p) => p.post === post);
    const ok = g.filter((p) => postStatusOf(p.name) === "合格").length;
    return { name: post, pct: g.length ? Math.round((ok / g.length) * 100) : 0, label: ok + "/" + g.length };
  });

  return (
    <AppChrome opts={{ crumb: ["统计分析"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          setDraft(EMPTY_FILTER);
          setApplied(EMPTY_FILTER);
        }}
        extra={
          <button type="button" className="btn" onClick={() => setExportOpen(true)}>
            导出
          </button>
        }
      >
        <FilterSelect label="岗位" value={draft["f-post"]} options={uniqVals(data.people, "post")} onChange={(v) => setDraft({ ...draft, "f-post": v })} />
        <FilterSelect label="部门" value={draft["f-dept"]} options={uniqVals(data.people, "dept")} onChange={(v) => setDraft({ ...draft, "f-dept": v })} />
        <FilterSelect label="班次" value={draft["f-batch"]} options={batchOpts} onChange={(v) => setDraft({ ...draft, "f-batch": v })} />
        <FilterSelect label="班次状态" value={draft["f-inst"]} options={STAT_INST_STATUS} onChange={(v) => setDraft({ ...draft, "f-inst": v })} />
        <FilterSelect label="是否复训" value={draft["f-retrain"]} options={STAT_RETRAIN_OPTS} onChange={(v) => setDraft({ ...draft, "f-retrain": v })} />
      </FilterBar>
      <div className="kpi-row kpi-row-6">
        <Link className="kpi" to={evalBoardHref(applied)}>
          <span>范围内人数</span>
          <strong className="num">{people.length}</strong>
        </Link>
        <Link className="kpi" to={evalBoardHref(applied, { st: "合格" })}>
          <span>岗位合格</span>
          <strong className="num">{passN}</strong>
        </Link>
        <Link className="kpi" to={evalBoardHref(applied, { st: "复训中" })}>
          <span>复训中</span>
          <strong className="num">{retrainN}</strong>
        </Link>
        <Link className="kpi" to={planOverdueHref(applied)}>
          <span>逾期任务</span>
          <strong className={`num${overdueN ? " warn" : ""}`}>{overdueN}</strong>
        </Link>
        <div className="kpi">
          <span>课程完成率</span>
          <strong className="num">{pctLabel(courseDone, courseN)}</strong>
        </div>
        <div className="kpi">
          <span>考试达标率</span>
          <strong className="num">{pctLabel(examOk, examJudged)}</strong>
        </div>
      </div>
      <p className="muted" style={{ margin: "-8px 0 12px" }}>
        课程按人员任务（已完成+免修）；同一课跨班进度共用。考试达标按各班次自己的达标线，已完成 /（已完成+不及格）。
      </p>
      <div className="split-2 stat-split">
        <div className="panel">
          <h3>岗位合格</h3>
          <div className="panel-body">
            {postRows.length ? (
              postRows.map((r) => (
                <Link className="stat-rank" to={evalBoardHref(applied, { post: r.name })} key={r.name}>
                  <span className="stat-rank-name">{r.name}</span>
                  <div className="pane-bar" aria-hidden="true">
                    <i style={{ width: r.pct + "%" }} />
                  </div>
                  <span className="num">{r.label}</span>
                </Link>
              ))
            ) : (
              <p className="muted">没有符合条件的记录。</p>
            )}
            {failN ? (
              <p className="muted" style={{ marginTop: 8 }}>
                不合格 <span className="num">{failN}</span>
              </p>
            ) : null}
          </div>
        </div>
        <div className="panel">
          <h3>能力项缺口</h3>
          <div className="panel-body">
            {gaps.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>能力项</th>
                      <th>类型</th>
                      <th>未达标</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gaps.map((g) => (
                      <tr key={g.name + g.kind}>
                        <td>
                          <Link className="btn-link" to={evalBoardHref(applied, { post: g.post, st: "不合格" })}>
                            {g.name}
                          </Link>
                        </td>
                        <td>{g.kind}</td>
                        <td className="num">{g.n}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="muted">当前范围没有未达标项。</p>
            )}
          </div>
        </div>
      </div>
      <div className="pane-label-row">
        <p className="pane-label">培训执行</p>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>班次</th>
              <th>岗位</th>
              <th className="col-now">是否复训</th>
              <th>状态</th>
              <th>课程</th>
              <th>考试达标</th>
              <th>逾期</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {instRows.length
              ? instRows.map((row) => (
                  <tr key={row.inst.id}>
                    <td>
                      <Link className="btn-link" to={"/admin/plan/" + row.inst.id}>
                        {row.inst.title}
                      </Link>
                    </td>
                    <td>{row.inst.post}</td>
                    <td className="col-now">{instRetrainLabel(row.retrain)}</td>
                    <td>
                      <StatusTag label={row.inst.status} />
                    </td>
                    <td className="num col-now">{row.courseN ? `${row.courseDone} / ${row.courseN}` : "—"}</td>
                    <td className="num col-now">
                      {row.examN ? (
                        <Link className="btn-link" to={row.statsTo}>
                          {row.examOk} / {row.examN}
                          {row.examFail ? ` · 不及格 ${row.examFail}` : ""}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="num col-now">
                      {row.overdue ? (
                        <Link className="btn-link" to={"/admin/plan/" + row.inst.id}>
                          {row.overdue}
                        </Link>
                      ) : (
                        0
                      )}
                    </td>
                    <td className="col-act">
                      <Link className="btn-link" to={"/admin/plan/" + row.inst.id}>
                        详情
                      </Link>
                    </td>
                  </tr>
                ))
              : emptyRow(8)}
          </tbody>
        </table>
      </div>
      {exportOpen ? (
        <Modal
          title="导出统计快照"
          onClose={() => setExportOpen(false)}
          okLabel="确认导出"
          onConfirm={() => {
            commit((d) => pushAudit(d, "统计分析", "导出快照", people.length + " 人 · " + instRows.length + " 班"));
          }}
        >
          <p>
            当前范围 <b className="num">{people.length}</b> 人、<b className="num">{instRows.length}</b> 个班次。演示不下载文件。
          </p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}
