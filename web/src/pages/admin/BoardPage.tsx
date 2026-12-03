import { AppLink as Link } from "@/components/common/AppLink";
import { useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSelect } from "@/components/common/FilterBar";
import { Modal } from "@/components/common/Modal";
import { StatFunnel, StatGrouped, StatHist, StatTrend } from "@/components/admin/StatCharts";
import { useTrainingData } from "@/hooks/useTrainingData";
import { pctLabel } from "@/lib/format";
import { hitAll, uniqVals } from "@/lib/clone";
import { pushAudit } from "@/lib/domain";
import { evalBoardHref, statBoard, type StatBoardFilter, type StatRankRow } from "@/lib/stat-board";

const EMPTY_FILTER: StatBoardFilter = {
  "f-post": "全部",
  "f-dept": "全部",
  "f-batch": "全部",
  "f-inst": "全部",
  "f-retrain": "全部",
};

function RankList({
  rows,
  empty,
  value,
}: {
  rows: StatRankRow[];
  empty: string;
  value: (row: StatRankRow) => string;
}) {
  if (!rows.length) return <p className="muted">{empty}</p>;
  return (
    <>
      {rows.map((r) => (
        <Link className="stat-rank" to={r.href} key={r.id}>
          <span className="stat-rank-name" title={r.kind ? `${r.name} · ${r.kind}` : r.name}>
            {r.name}
          </span>
          <div className="pane-bar" aria-hidden="true">
            <i style={{ width: r.pct + "%" }} />
          </div>
          <span className="num">{value(r)}</span>
        </Link>
      ))}
    </>
  );
}

export function BoardPage() {
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState<StatBoardFilter>(EMPTY_FILTER);
  const [applied, setApplied] = useState(draft);
  const [exportOpen, setExportOpen] = useState(false);
  if (!data) return null;
  const board = statBoard(data, applied);
  const {
    courseDone,
    courseN,
    examOk,
    examJudged,
    gapHits,
    courseRank,
    people,
    scoreAvg,
    scoreN,
    scoreGood,
    scoreBands,
    funnel,
    postCompare,
    onTimeN,
    onTimeD,
    trend,
  } = board;
  const batchOpts = uniqVals(data.planInstances, "batch").filter((b) => b && !hitAll(b));

  return (
    <AppChrome opts={{ hideHead: true }}>
      <div className="stat-board">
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
        </FilterBar>
        <div className="kpi-row kpi-row-stat">
          <div className="kpi">
            <span>课程完成率</span>
            <strong className="num">{pctLabel(courseDone, courseN)}</strong>
          </div>
          <div className="kpi">
            <span>考试达标率</span>
            <strong className="num">{pctLabel(examOk, examJudged)}</strong>
          </div>
          <div className="kpi">
            <span>考试均分</span>
            <strong className="num">{scoreAvg == null ? "—" : scoreAvg}</strong>
          </div>
          <div className="kpi">
            <span>优秀率 ≥90</span>
            <strong className="num">{pctLabel(scoreGood, scoreN)}</strong>
          </div>
          <div className="kpi">
            <span>按时完成率</span>
            <strong className="num">{pctLabel(onTimeN, onTimeD)}</strong>
          </div>
          <Link className="kpi" to={evalBoardHref(applied, { st: "不合格" })}>
            <span>能力项缺口</span>
            <strong className="num">{gapHits}</strong>
          </Link>
        </div>
        <div className="stat-grid">
          <div className="panel">
            <h3>
              培训漏斗
              <span className="muted">人 · 相对上一级</span>
            </h3>
            <div className="panel-body">
              <StatFunnel stages={funnel} />
            </div>
          </div>
          <div className="panel">
            <h3>
              成绩分布
              <span className="muted">{scoreN ? scoreN + " 份" : "暂无成绩"}</span>
            </h3>
            <div className="panel-body">
              {scoreN ? <StatHist bands={scoreBands} /> : <p className="muted">范围内还没有已出分的试卷。</p>}
            </div>
          </div>
          <div className="panel">
            <h3>
              岗位对比
              <span className="muted">课% / 考%</span>
            </h3>
            <div className="panel-body">
              <StatGrouped rows={postCompare} />
            </div>
          </div>
          <div className="panel">
            <h3>
              完成趋势
              <span className="muted">近 6 个月任务完成</span>
            </h3>
            <div className="panel-body">
              <StatTrend points={trend} />
            </div>
          </div>
          <div className="panel">
            <h3>
              课程短板
              <span className="muted">完成率由低到高</span>
            </h3>
            <div className="panel-body">
              <RankList rows={courseRank} empty="范围内没有课程任务。" value={(r) => `${r.done}/${r.n}`} />
            </div>
          </div>
        </div>
      </div>
      {exportOpen ? (
        <Modal
          title="导出统计快照"
          onClose={() => setExportOpen(false)}
          okLabel="确认导出"
          onConfirm={() => {
            commit((d) => pushAudit(d, "统计分析", "导出快照", people.length + " 人 · 缺口 " + gapHits));
          }}
        >
          <p>
            当前范围 <b className="num">{people.length}</b> 人，课程完成 <b className="num">{pctLabel(courseDone, courseN)}</b>，考试达标{" "}
            <b className="num">{pctLabel(examOk, examJudged)}</b>
            {scoreAvg != null ? (
              <>
                ，均分 <b className="num">{scoreAvg}</b>
              </>
            ) : null}
            。演示不下载文件。
          </p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}
