import { useSearch } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { emptyRow } from "@/components/common/FilterBar";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import { computePersonEval, type ItemEval } from "@/lib/competency";
import { itemDisplayName, normalizeTplTaskType, paperById, retrainStatusLabel, teachCourseTitle } from "@/lib/domain";
import { formatLearnDuration, learnerLearnSummary } from "@/lib/learner-learn-record";
import { personPlanProgress, taskExamScore } from "@/lib/training-plan";
import type { Person, PersonTask, Retrain, TrainingData } from "@/types/training";

const PANES = [
  { id: "overview", name: "总览" },
  { id: "comp", name: "岗位能力" },
  { id: "train", name: "培训班次" },
] as const;

type Pane = (typeof PANES)[number]["id"];

function normalizePane(raw?: string): Pane {
  if (raw === "comp" || raw === "overview" || raw === "train") return raw;
  if (raw === "learn" || raw === "plan" || raw === "retrain" || raw === "exam") return "train";
  return "overview";
}

function asPerson(p: Person | undefined, fallback: { name: string; id: string; post: string; org: string }): Person {
  return (
    p || {
      name: fallback.name,
      account: fallback.id,
      post: fallback.post,
      dept: fallback.org,
      role: "学员",
      group: "",
      enabled: "启用",
      learn: "",
      exam: "",
      sop: "",
      status: "",
    }
  );
}

function taskName(data: TrainingData, t: PersonTask) {
  return normalizeTplTaskType(t.type) === "试卷" ? paperById(data, t.objectId)?.title || t.objectId : teachCourseTitle(data, t.objectId);
}

function stampDay(s?: string) {
  return s ? s.slice(0, 10) : "—";
}

function CompTable({
  items,
  data,
  personName,
  emptyHint,
}: {
  items: ItemEval[];
  data: TrainingData;
  personName: string;
  emptyHint: string;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>能力项</th>
            <th className="col-now">类型</th>
            <th className="col-now">达标线</th>
            <th className="col-now">状态</th>
            <th>来源</th>
          </tr>
        </thead>
        <tbody>
          {items.length
            ? items.map((row) => {
                const label = itemDisplayName(data, row.item);
                return (
                  <tr key={row.item.id}>
                    <td>{label}</td>
                    <td className="col-now">{row.item.kind}</td>
                    <td className="num col-now">{row.passLine != null ? row.passLine : "—"}</td>
                    <td className="col-now">
                      <StatusTag label={row.status} />
                      {row.overridden ? <span className="muted-count">复核</span> : null}
                    </td>
                    <td>{row.source || "—"}</td>
                  </tr>
                );
              })
            : emptyRow(5, emptyHint)}
        </tbody>
      </table>
    </div>
  );
}

function RetrainTable({ data, retrains }: { data: TrainingData; retrains: Retrain[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>类型</th>
            <th>对象</th>
            <th>原因</th>
            <th className="col-now">轮次</th>
            <th className="col-now">期限</th>
            <th className="col-now">结果</th>
          </tr>
        </thead>
        <tbody>
          {retrains.length
            ? retrains.map((r) => {
                const it = data.items.find((x) => x.id === r.itemId);
                const label = it ? itemDisplayName(data, it) : teachCourseTitle(data, r.courseId) || r.itemId || "—";
                return (
                  <tr key={r.id}>
                    <td>{r.kind || "补学补考"}</td>
                    <td>{label}</td>
                    <td>{(r.reasons || []).join("、") || "—"}</td>
                    <td className="num col-now">{r.round}</td>
                    <td className="num col-now">{r.due || "—"}</td>
                    <td className="col-now">
                      <StatusTag label={retrainStatusLabel(r.status)} />
                      {r.result ? <span className="muted-count">{r.result}</span> : null}
                    </td>
                  </tr>
                );
              })
            : emptyRow(6)}
        </tbody>
      </table>
    </div>
  );
}

export function ArchiveBoard() {
  const { data } = useTrainingData();
  const user = useUser();
  const search = useSearch({ strict: false }) as { pane?: string; inst?: string };
  if (!data || !user) return null;

  const person = asPerson(
    data.people.find((p) => p.name === user.name),
    { name: user.name, id: user.id, post: user.post, org: user.org },
  );
  const view = computePersonEval(data, person);
  const e = view.result;
  const pane = normalizePane(search.pane);
  const instId = pane === "train" ? search.inst || "" : "";
  const inst = instId ? data.planInstances.find((x) => x.id === instId) : undefined;
  const href = (next: Pane, extra = "") =>
    next === "overview" && !extra ? "/learn?tab=archive" : `/learn?tab=archive&pane=${next}${extra}`;

  const items = [...view.items].sort((a, b) => Number(a.pass) - Number(b.pass) || a.item.name.localeCompare(b.item.name, "zh"));
  const planRows = data.planTasks.filter((t) => t.name === person.name);
  const learnSummary = learnerLearnSummary(data, person.name);
  const retrains = data.retrains.filter((r) => r.name === person.name);
  const openRetrains = retrains.filter((r) => r.status === "复训中");
  const openPlanN = planRows.filter((t) => t.status !== "已完成" && t.status !== "免修").length;
  const meta = [person.post, person.dept, person.group].filter(Boolean).join(" · ");
  const postTone =
    e.postStatus === "合格" ? "ok" : e.postStatus === "不合格" ? "danger" : e.postStatus === "复训中" || e.postStatus === "已过期" ? "warn" : "";

  let body = null;
  if (pane === "overview") {
    body = (
      <div className="archive-overview">
        <div className="archive-overview-metrics">
          <div className="kpi-row kpi-row-4 archive-overview-kpi" role="group" aria-label="岗位与学习概览">
            <div className="kpi">
              <span>岗位状态</span>
              <strong className={postTone}>{e.postStatus || "未评价"}</strong>
            </div>
            <div className="kpi">
              <span>能力达标</span>
              <strong className="num">{e.allN ? `${e.okN} / ${e.allN}` : "—"}</strong>
            </div>
            <div className="kpi">
              <span>课程完成</span>
              <strong className="num">{learnSummary.courseN ? `${learnSummary.courseDone} / ${learnSummary.courseN}` : "—"}</strong>
            </div>
            <div className="kpi">
              <span>累计学习</span>
              <strong className="num">{formatLearnDuration(learnSummary.totalMin)}</strong>
            </div>
          </div>
          <div className="archive-fact-row archive-overview-detail" role="group" aria-label="过程指标">
          <div className="archive-fact">
            <span>进行中</span>
            <strong className="num">{learnSummary.courseN ? learnSummary.courseInProgress : "—"}</strong>
          </div>
          <div className="archive-fact">
            <span>最近学习</span>
            <strong className="num">{stampDay(learnSummary.lastLearn)}</strong>
          </div>
          <div className="archive-fact">
            <span>考试通过</span>
            <strong className="num">{learnSummary.examDone ? `${learnSummary.examPass} / ${learnSummary.examDone}` : "—"}</strong>
          </div>
          <div className="archive-fact">
            <span>在途班次</span>
            <strong className="num">{planRows.length ? openPlanN : "—"}</strong>
          </div>
          <div className="archive-fact">
            <span>在途补学</span>
            <strong className="num">{openRetrains.length}</strong>
          </div>
          </div>
        </div>
        {openRetrains.length ? (
          <>
            <div className="pane-label-row">
              <p className="pane-label">在途补学补考</p>
            </div>
            <RetrainTable data={data} retrains={openRetrains} />
          </>
        ) : null}
      </div>
    );
  } else if (pane === "comp") {
    body = (
      <CompTable
        items={items}
        data={data}
        personName={person.name}
        emptyHint={view.model ? "未配置能力项。" : "该岗位尚无已发布模型。"}
      />
    );
  } else if (instId) {
    const objectTasks = data.personTasks.filter((t) => t.person === person.name && t.planId === instId);
    body = (
      <>
        <div className="pane-label-row">
          <Link className="btn-link" to={href("train")}>
            返回培训班次
          </Link>
          <p className="pane-label">{inst?.title || instId}</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>对象</th>
                <th>类型</th>
                <th>状态</th>
                <th>到期</th>
                <th>成绩</th>
              </tr>
            </thead>
            <tbody>
              {objectTasks.length
                ? objectTasks.map((t) => {
                    const score = taskExamScore(data, t);
                    return (
                      <tr key={t.id}>
                        <td>{taskName(data, t)}</td>
                        <td>{normalizeTplTaskType(t.type)}</td>
                        <td>
                          <StatusTag label={t.status} />
                        </td>
                        <td className="num">{t.due || "—"}</td>
                        <td className="num">{score == null ? "—" : score}</td>
                      </tr>
                    );
                  })
                : emptyRow(5)}
            </tbody>
          </table>
        </div>
      </>
    );
  } else {
    body = (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>安排</th>
              <th>批次</th>
              <th>状态</th>
              <th>到期</th>
              <th>完成</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {planRows.length
              ? planRows.map((t) => {
                  const rowInst = data.planInstances.find((x) => x.id === t.tplId);
                  const prog = personPlanProgress(data, person.name, t.tplId);
                  return (
                    <tr key={t.id}>
                      <td>{rowInst?.title || t.tplId}</td>
                      <td className="num">{rowInst?.batch || "—"}</td>
                      <td>
                        <StatusTag label={t.status} />
                      </td>
                      <td className="num">{t.due || "—"}</td>
                      <td className="num">{prog || "—"}</td>
                      <td className="col-act">
                        <Link className="btn-link" to={href("train", `&inst=${encodeURIComponent(t.tplId)}`)}>
                          培训记录
                        </Link>
                      </td>
                    </tr>
                  );
                })
              : emptyRow(6)}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="course-board archive-board">
      <div className="course-board-head archive-head">
        <div>
          <h2>{person.name}</h2>
          {meta ? <p className="archive-meta">{meta}</p> : null}
        </div>
      </div>
      <div className="page-head is-tabs">
        <nav className="board-tabs" aria-label="档案栏目">
          {PANES.map((item) => (
            <Link key={item.id} className={`board-tab${pane === item.id ? " is-active" : ""}`} to={href(item.id)}>
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
      {body}
    </div>
  );
}