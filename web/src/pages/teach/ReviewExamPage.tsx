import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppLink as Link } from "@/components/common/AppLink";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSelect } from "@/components/common/FilterBar";
import { Modal } from "@/components/common/Modal";
import { RetrainTable } from "@/components/common/RetrainTable";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData } from "@/hooks/useTrainingData";
import {
  examMakeupLabel,
  examRowRetrainMark,
  examWindowLabel,
  examWindowOpen,
  openRetrainCount,
  parsePlanTime,
  planPhase,
  planTplById,
  personClass,
  pushAudit,
  refreshSessionStatus,
  retrainsForExam,
  sessionById,
  syncLearnerScores,
} from "@/lib/domain";
import {
  ensureRowAnswers,
  examAudienceSummary,
  examCounts,
  examFilterRows,
  examItemStats,
  examPaperStats,
  examScoreStats,
  examFollowsPlan,
  fromLocalInput,
  optionText,
  rowAnswers,
  rowDeducts,
  rowNeedsReview,
  rowPartScores,
  rowPhase,
  sessionHasAnswers,
  toLocalInput,
} from "@/lib/exam-plan";
import type { ExamRow, ExamSession, TrainingData } from "@/types/training";

type ExamSearch = {
  tab?: string;
  st?: string;
  klass?: string;
  review?: string;
  ab?: string;
  who?: string;
};

const TABS = [
  { id: "overview", name: "概览" },
  { id: "roster", name: "学员与作答" },
  { id: "stats", name: "成绩与统计" },
  { id: "retrain", name: "补学补考" },
  { id: "settings", name: "场次设置" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function tabLink(id: string, tab: TabId, extra?: ExamSearch) {
  const q = new URLSearchParams();
  if (tab !== "overview") q.set("tab", tab);
  Object.entries(extra || {}).forEach(([k, v]) => {
    if (v != null && v !== "" && v !== "全部") q.set(k, v);
  });
  const s = q.toString();
  return `/teach/review/${id}${s ? `?${s}` : ""}`;
}

function ExamProgressBar({ n, max }: { n: number; max: number }) {
  const pct = max ? Math.round((n / max) * 100) : 0;
  return (
    <span className="task-bar">
      <i style={{ width: `${pct}%` }} />
    </span>
  );
}

function withSession(data: TrainingData, id: string, fn: (ex: ExamSession) => void) {
  const ex = sessionById(data, id);
  if (ex) {
    refreshSessionStatus(data, ex);
    fn(ex);
  }
}

export function ReviewExamPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const search = useSearch({ strict: false }) as ExamSearch;
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();

  const tab = (TABS.some((t) => t.id === search.tab) ? search.tab : "overview") as TabId;
  const [modal, setModal] = useState<
    | null
    | "early"
    | "cancel"
    | "extend"
    | "force"
    | "export"
    | "exportStat"
    | "delete"
    | "title"
    | "attempts"
    | "time"
    | "people"
    | "cheat"
  >(null);
  const [filterDraft, setFilterDraft] = useState({
    status: search.st || "全部",
    klass: search.klass || "全部",
    review: search.review === "1" ? "待批阅" : search.review || "全部",
    ab: search.ab || "",
  });
  const [filterApplied, setFilterApplied] = useState(filterDraft);

  useEffect(() => {
    setFilterDraft({
      status: search.st || "全部",
      klass: search.klass || "全部",
      review: search.review === "1" ? "待批阅" : search.review || "全部",
      ab: search.ab || "",
    });
    setFilterApplied({
      status: search.st || "全部",
      klass: search.klass || "全部",
      review: search.review === "1" ? "待批阅" : search.review || "全部",
      ab: search.ab || "",
    });
  }, [search.st, search.klass, search.review, search.ab]);

  useEffect(() => {
    if (!data) return;
    commit((d) => {
      syncLearnerScores(d);
      withSession(d, id, () => undefined);
    });
  }, [id, data, commit]);

  const ex = data ? sessionById(data, id) : undefined;
  if (!data) return null;
  if (!ex) {
    return (
      <AppChrome opts={{ crumb: ["培训计划", "培训班次"] }}>
        <p>未找到场次。</p>
      </AppChrome>
    );
  }

  const phase = planPhase(ex);
  const ps = examPaperStats(data, ex);
  const ct = examCounts(ex);
  const follow = examFollowsPlan(ex);
  const tpl = ex.tplId ? planTplById(data, ex.tplId) : null;

  const patch = (fn: (ex: ExamSession) => void) => commit((d) => withSession(d, id, fn));

  const openWho = (name: string) => {
    void navigate({
      to: "/teach/review/$id",
      params: { id },
      search: {
        tab: "roster",
        st: filterApplied.status !== "全部" ? filterApplied.status : undefined,
        klass: filterApplied.klass !== "全部" ? filterApplied.klass : undefined,
        review: filterApplied.review === "待批阅" ? "1" : undefined,
        ab: filterApplied.ab || undefined,
        who: name,
      },
    });
  };

  const closeDrawer = () => {
    void navigate({
      to: "/teach/review/$id",
      params: { id },
      search: {
        tab: "roster",
        st: search.st,
        klass: search.klass,
        review: search.review,
        ab: search.ab,
      },
    });
  };

  const drawerRow = search.who ? ex.rows.find((r) => r.name === search.who) : null;
  if (drawerRow) ensureRowAnswers(data, ex, drawerRow);

  const rosterClasses = useMemo(() => {
    const classes: string[] = [];
    ex.rows.forEach((r) => {
      const g = r.className || personClass(data, r.name);
      if (g && classes.indexOf(g) < 0) classes.push(g);
    });
    return classes;
  }, [ex.rows, data]);

  const rosterList = useMemo(
    () =>
      examFilterRows(data, ex, {
        status: filterApplied.status,
        klass: filterApplied.klass,
        review: filterApplied.review,
        ab: filterApplied.ab,
      }),
    [data, ex, filterApplied],
  );

  const summaryActions = () => {
    if (phase === "未开始") {
      return (
        <>
          <button type="button" className="btn btn-sm" onClick={() => void navigate({ to: tabLink(id, "settings") })}>
            场次设置
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setModal("early")}>
            提前开始
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setModal("cancel")}>
            取消
          </button>
        </>
      );
    }
    if (phase === "进行中") {
      return examWindowOpen(ex) ? (
        <Link className="btn btn-sm" to={tabLink(id, "overview")}>
          查看实时进度
        </Link>
      ) : (
        <>
          <button type="button" className="btn btn-sm" onClick={() => setModal("extend")}>
            延长截止时间
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setModal("force")}>
            强制交卷
          </button>
          <Link className="btn btn-sm" to={tabLink(id, "overview")}>
            查看实时进度
          </Link>
        </>
      );
    }
    if (phase === "已结束") {
      return (
        <button type="button" className="btn btn-sm btn-primary" onClick={() => setModal("export")}>
          导出成绩
        </button>
      );
    }
    return null;
  };

  const paperHref = ex.paperId ? `/teach/papers/${ex.paperId}/preview` : "";

  return (
    <AppChrome opts={{ crumb: ["培训计划", tpl?.title || "培训班次", ex.title], hideHead: true }}>
      <div className="exam-sum">
        <div className="exam-sum-head">
          <div className="exam-sum-title">
            <h2 className="course-focus-title">{ex.title}</h2>
            <StatusTag label={phase} />
          </div>
          <div className="exam-sum-act">
            {summaryActions()}
            <Link className="btn btn-sm" to={tpl ? `/admin/plan/${tpl.id}` : "/admin/plan"}>
              返回
            </Link>
          </div>
        </div>
        <div className="exam-sum-grid">
          <div>
            <span className="k">关联试卷</span>
            <strong>
              {paperHref ? (
                <Link className="btn-link" to={paperHref}>
                  {ex.paperTitle || ps.paper?.title || "—"}
                </Link>
              ) : (
                ex.paperTitle || "—"
              )}
            </strong>
            <p className="muted">
              总分 <span className="num">{ps.total}</span> · {ps.n} 题
            </p>
          </div>
          <div>
            <span className="k">发放对象</span>
            <strong>{examAudienceSummary(data, ex)}</strong>
            <p className="muted">
              {follow ? "跟随培训计划 · " : ""}参考 <span className="num">{ct.n}</span> 人
            </p>
          </div>
          <div>
            <span className="k">时间窗</span>
            <strong className="num">{examWindowLabel(ex)}</strong>
            {follow ? <p className="muted">达标考不限时段</p> : null}
          </div>
          <div className="exam-sum-nums">
            <div>
              <span className="k">参考</span>
              <b className="num">{ct.n}</b>
            </div>
            <div>
              <span className="k">已提交</span>
              <b className="num">{ct.submitted}</b>
            </div>
            <div>
              <span className="k">待批阅</span>
              <b className="num">{ct.pending}</b>
            </div>
          </div>
        </div>
      </div>

      <nav className="board-tabs" aria-label="考试场次">
        {TABS.map((t) => (
          <Link key={t.id} className={`board-tab${tab === t.id ? " is-active" : ""}`} to={tabLink(id, t.id)}>
            {t.name}
          </Link>
        ))}
      </nav>

      <div className="exam-plan-pane">
        {tab === "overview" ? <TabOverview data={data} ex={ex} phase={phase} ct={ct} id={id} /> : null}
        {tab === "roster" ? (
          <TabRoster
            data={data}
            ex={ex}
            phase={phase}
            list={rosterList}
            classes={rosterClasses}
            filterDraft={filterDraft}
            filterApplied={filterApplied}
            setFilterDraft={setFilterDraft}
            setFilterApplied={setFilterApplied}
            onOpen={openWho}
            onExport={() => setModal("export")}
            onBatch={() => {
              const pending = rosterList.filter((r) => rowNeedsReview(ex, r));
              if (pending[0]) openWho(pending[0].name);
            }}
          />
        ) : null}
        {tab === "stats" ? <TabStats data={data} ex={ex} phase={phase} onExport={() => setModal("exportStat")} /> : null}
        {tab === "retrain" ? <TabRetrain data={data} ex={ex} /> : null}
        {tab === "settings" ? (
          <TabSettings
            data={data}
            ex={ex}
            phase={phase}
            follow={follow}
            tpl={tpl}
            onEdit={(k) => setModal(k === "extend" ? "extend" : k)}
            onCancel={() => setModal("cancel")}
            onDelete={() => setModal("delete")}
          />
        ) : null}
      </div>

      {drawerRow ? (
        <ExamDrawer
          data={data}
          ex={ex}
          row={drawerRow}
          onClose={closeDrawer}
          onNext={() => {
            const i = rosterList.findIndex((x) => x.name === drawerRow.name);
            const nxt = rosterList[i + 1] || rosterList.find((x) => rowNeedsReview(ex, x) && x.name !== drawerRow.name);
            if (nxt) openWho(nxt.name);
            else closeDrawer();
          }}
          onGrade={() => {
            patch((sess) => {
              const r = sess.rows.find((x) => x.name === drawerRow.name);
              if (r) r.reviewed = true;
            });
            closeDrawer();
          }}
        />
      ) : null}

      {modal === "early" ? (
        <Modal title="提前开始" okLabel="提前开始" onClose={() => setModal(null)} onConfirm={() => { patch((sess) => { sess.start = "2026-11-16 08:00"; sess.when = sess.start; if (!sess.end) sess.end = "2026-11-16 18:00"; }); return true; }}>
          <p>将立即开放本场，学员可进入作答。开始时间改为当前。</p>
        </Modal>
      ) : null}
      {modal === "cancel" ? (
        <Modal title="取消计划" okLabel="确认取消" onClose={() => setModal(null)} onConfirm={() => {
          commit((d) => {
            withSession(d, id, (sess) => {
              sess.cancelled = true;
              pushAudit(d, "培训计划", "取消场次", sess.title);
            });
          });
          return true;
        }}>
          <p>取消后学员无法进入本场，已发放通知作废。不可恢复为进行中。</p>
        </Modal>
      ) : null}
      {modal === "extend" ? (
        <ExtendModal ex={ex} onClose={() => setModal(null)} onSave={(end) => { patch((sess) => { sess.end = end; }); return true; }} />
      ) : null}
      {modal === "force" ? (
        <Modal title="强制交卷" okLabel="强制交卷" onClose={() => setModal(null)} onConfirm={() => {
          patch((sess) => {
            sess.rows.forEach((r) => {
              if (r.score == null) {
                r.inProgress = false;
                r.online = false;
                r.status = "缺考";
              }
            });
            sess.end = "2026-11-16 08:00";
            sess.cancelled = false;
          });
          return true;
        }}>
          <p>未交卷学员将记为缺考并结束本场，不可撤销。</p>
        </Modal>
      ) : null}
      {(modal === "export" || modal === "exportStat") ? (
        <Modal
          title={modal === "exportStat" ? "导出统计报告" : "导出成绩"}
          okLabel="导出"
          onClose={() => setModal(null)}
          onConfirm={() => true}
        >
          <p>
            将导出当前 {modal === "export" ? rosterList.length : ex.rows.length} 人（Excel / CSV）。范围跟随筛选。
          </p>
          <label className="field-lab">
            格式
            <select className="field" defaultValue="Excel">
              <option>Excel</option>
              <option>CSV</option>
            </select>
          </label>
        </Modal>
      ) : null}
      {modal === "delete" ? (
        <Modal title="删除计划" okLabel="删除" onClose={() => setModal(null)} onConfirm={() => {
          commit((d) => {
            const i = d.sessions.findIndex((x) => x.id === id);
            if (i >= 0) d.sessions.splice(i, 1);
          });
          void navigate({ to: ex.tplId ? `/admin/plan/${ex.tplId}` : "/admin/plan" });
          return true;
        }}>
          <p>删除后不可恢复。仅未开始且无作答时可用。</p>
        </Modal>
      ) : null}
      {modal === "title" ? <TitleModal ex={ex} onClose={() => setModal(null)} patch={patch} /> : null}
      {modal === "attempts" ? <AttemptsModal ex={ex} onClose={() => setModal(null)} patch={patch} /> : null}
      {modal === "time" ? <TimeModal ex={ex} onClose={() => setModal(null)} patch={patch} /> : null}
      {modal === "people" ? <PeopleModal data={data} ex={ex} onClose={() => setModal(null)} patch={patch} /> : null}
      {modal === "cheat" ? <CheatModal ex={ex} onClose={() => setModal(null)} patch={patch} /> : null}
    </AppChrome>
  );
}

function TabOverview({
  data,
  ex,
  phase,
  ct,
  id,
}: {
  data: TrainingData;
  ex: ExamSession;
  phase: string;
  ct: ReturnType<typeof examCounts>;
  id: string;
}) {
  if (phase === "未开始") return <div className="exam-ov-empty">尚未开始</div>;
  if (phase === "已取消") return <div className="exam-ov-empty">计划已取消</div>;
  const st = examScoreStats(ex);
  const keys = ["未开始", "进行中", "已提交", "已批阅"];
  const todos: { href: string; t: string; n: number }[] = [];
  const rtN = openRetrainCount(retrainsForExam(data, ex));
  if (ct.pending) todos.push({ href: tabLink(id, "roster", { review: "1" }), t: "主观题待批阅", n: ct.pending });
  if (ct.missN) todos.push({ href: tabLink(id, "roster", { st: phase === "已结束" ? "缺考" : "未开始", ab: "超时" }), t: "超时未交", n: ct.missN });
  if (ct.cheatN) todos.push({ href: tabLink(id, "roster", { ab: "切屏" }), t: "切屏次数异常", n: ct.cheatN });
  if (rtN) todos.push({ href: tabLink(id, "retrain"), t: "补学补考", n: rtN });

  return (
    <div className="exam-ov">
      <section className="panel">
        <h3>进度</h3>
        <div className="panel-body">
          {phase === "进行中" ? (
            <p className="muted">
              实时在线 <span className="num">{ct.online}</span> 人
            </p>
          ) : null}
          {keys.map((k) => (
            <div key={k} className="task-row">
              <span>{k}</span>
              <ExamProgressBar n={ct.c[k] || 0} max={ct.n} />
              <b className="num">{ct.c[k] || 0}</b>
            </div>
          ))}
        </div>
      </section>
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
              {phase === "进行中" ? <StatusTag label="实时" /> : null}
              {st.bands.map((b) => (
                <div key={b.lab} className="task-row">
                  <span>{b.lab}</span>
                  <ExamProgressBar n={b.n} max={st.n} />
                  <b className="num">{b.n}</b>
                </div>
              ))}
            </>
          ) : (
            <p className="muted">暂无提交成绩</p>
          )}
        </div>
      </section>
      <section className="panel">
        <h3>待办</h3>
        <div className="panel-body exam-todo-list">
          {todos.length
            ? todos.map((x) => (
                <Link key={x.t} className="exam-todo" to={x.href}>
                  <span>{x.t}</span>
                  <b className="num">{x.n}</b>
                </Link>
              ))
            : <p className="muted">没有待办</p>}
        </div>
      </section>
    </div>
  );
}

function TabRoster({
  ex,
  phase,
  list,
  classes,
  filterDraft,
  filterApplied,
  setFilterDraft,
  setFilterApplied,
  onOpen,
  onExport,
  onBatch,
  data,
}: {
  data: TrainingData;
  ex: ExamSession;
  phase: string;
  list: ExamRow[];
  classes: string[];
  filterDraft: { status: string; klass: string; review: string; ab: string };
  filterApplied: { status: string; klass: string; review: string; ab: string };
  setFilterDraft: (v: typeof filterDraft) => void;
  setFilterApplied: (v: typeof filterApplied) => void;
  onOpen: (name: string) => void;
  onExport: () => void;
  onBatch: () => void;
}) {
  return (
    <>
      <FilterBar
        onQuery={() => setFilterApplied({ ...filterDraft })}
        onReset={() => {
          const n = { status: "全部", klass: "全部", review: "全部", ab: "" };
          setFilterDraft(n);
          setFilterApplied(n);
        }}
        extra={
          <>
            {phase === "已结束" || phase === "进行中" ? (
              <button type="button" className="btn" onClick={onBatch}>
                批量批阅
              </button>
            ) : null}
            <button type="button" className="btn" onClick={onExport}>
              导出成绩
            </button>
          </>
        }
      >
        <FilterSelect
          label="状态"
          value={filterDraft.status}
          options={["未开始", "进行中", "已提交", "已批阅", "缺考"]}
          onChange={(v) => setFilterDraft({ ...filterDraft, status: v })}
        />
        <FilterSelect label="班级" value={filterDraft.klass} options={classes} onChange={(v) => setFilterDraft({ ...filterDraft, klass: v })} />
        <FilterSelect
          label="待批阅"
          value={filterDraft.review}
          options={["待批阅"]}
          onChange={(v) => setFilterDraft({ ...filterDraft, review: v })}
        />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>姓名</th>
              <th>班级</th>
              <th>状态</th>
              <th>得分</th>
              <th>提交时间</th>
              <th>用时</th>
              <th>异常</th>
              <th>补学补考</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? list.map((r) => {
                  const ph = rowPhase(ex, r);
                  const s = rowPartScores(ex, r).total;
                  const wait = ph === "已提交" ? " is-wait" : "";
                  const abnormal: string[] = [];
                  if ((ex.switchLimit || 0) > 0 && (r.cheatSwitch || 0) > (ex.switchLimit || 0)) abnormal.push("切屏");
                  if (r.overtime || ph === "缺考") abnormal.push("超时");
                  const rtMark = examRowRetrainMark(data, ex, r);
                  return (
                    <tr key={r.name} className={wait} onClick={() => onOpen(r.name)} style={{ cursor: "pointer" }}>
                      <td>{r.name}</td>
                      <td>{r.className || personClass(data, r.name)}</td>
                      <td>
                        <StatusTag label={ph} />
                      </td>
                      <td className="num">{s == null || ph === "进行中" ? "—" : s}</td>
                      <td className="num">{r.submittedAt || "—"}</td>
                      <td className="num">{r.durationMin != null ? `${r.durationMin} 分` : "—"}</td>
                      <td>
                        {abnormal.length ? abnormal.map((t) => <StatusTag key={t} label={t} />) : "—"}
                      </td>
                      <td>
                        {rtMark ? (
                          <>
                            <StatusTag label={rtMark.label} />
                            {rtMark.round && rtMark.round > 1 ? <span className="muted num"> 第{rtMark.round}轮</span> : null}
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="col-act" onClick={(e) => e.stopPropagation()}>
                        {s != null || r.inProgress ? (
                          <button type="button" className="btn-link" onClick={() => onOpen(r.name)}>
                            {ph === "已提交" ? "批阅" : "查看答卷"}
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })
              : (
                <tr>
                  <td colSpan={9} className="muted">
                    没有匹配学员
                  </td>
                </tr>
              )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function TabStats({ data, ex, phase, onExport }: { data: TrainingData; ex: ExamSession; phase: string; onExport: () => void }) {
  if (phase === "未开始" || phase === "已取消") {
    return <div className="exam-ov-empty">{phase === "已取消" ? "计划已取消" : "尚未开始"}</div>;
  }
  const st = examScoreStats(ex);
  if (!st) return <div className="exam-ov-empty">暂无成绩</div>;
  const pending = examCounts(ex).pending;
  const reviewedN = ex.rows.filter((r) => r.score != null && r.reviewed !== false).length;
  const items = examItemStats(data, ex);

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
                <ExamProgressBar n={b.n} max={st.n} />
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
      <div className="page-head" style={{ marginTop: 12 }}>
        <div />
        <button type="button" className="btn" onClick={onExport}>
          导出统计报告
        </button>
      </div>
  </>
  );
}

function TabSettings({
  data,
  ex,
  phase,
  follow,
  tpl,
  onEdit,
  onCancel,
  onDelete,
}: {
  data: TrainingData;
  ex: ExamSession;
  phase: string;
  follow: boolean;
  tpl: ReturnType<typeof planTplById> | null;
  onEdit: (k: "title" | "attempts" | "time" | "people" | "cheat" | "extend") => void;
  onCancel: () => void;
  onDelete: () => void;
}) {
  const canBase = phase === "未开始";
  const canTime = phase === "未开始";
  const canEndOnly = phase === "进行中";
  const canCheat = phase === "未开始";
  const canDel = phase === "未开始" && !sessionHasAnswers(ex);

  const editBtn = (k: "title" | "attempts" | "time" | "people" | "cheat", on: boolean) =>
    on ? (
      <button type="button" className="btn-link" onClick={() => onEdit(k)}>
        编辑
      </button>
    ) : null;

  return (
    <>
      <section className="panel exam-set">
        <h3>基本信息</h3>
        <div className="panel-body">
          <dl className="meta-list meta-list--plan">
            <dt>场次名称</dt>
            <dd>
              {ex.title} {editBtn("title", canBase)}
            </dd>
            <dt>关联试卷</dt>
            <dd>
              {ex.paperTitle}
            </dd>
            <dt>尝试次数</dt>
            <dd className="num">
              {ex.attempts || 1} {editBtn("attempts", canBase)}
            </dd>
            <dt>补考</dt>
            <dd>{examMakeupLabel(ex)}</dd>
          </dl>
        </div>
      </section>
      <section className="panel exam-set">
        <h3>时间与发放</h3>
        <div className="panel-body">
          <dl className="meta-list meta-list--plan">
            <dt>关联计划</dt>
            <dd>
              {tpl ? (
                <Link className="btn-link" to={`/admin/plan/${tpl.id}`}>
                  {tpl.title}
                </Link>
              ) : (
                "不关联"
              )}
              {follow ? <span className="muted"> · 达标考，名单跟随计划</span> : null}
            </dd>
            <dt>时间窗</dt>
            <dd className="num">
              {examWindowLabel(ex)} {editBtn("time", canTime)}
              {canEndOnly ? (
                <button type="button" className="btn-link" onClick={() => onEdit("extend")}>
                  延长截止
                </button>
              ) : null}
            </dd>
            <dt>发放对象</dt>
            <dd>
              {follow
                ? `${examAudienceSummary(data, ex)} · ${ex.rows.length} 人 `
                : `${ex.posts || examAudienceSummary(data, ex)} · ${ex.rows.length} 人 `}
              {follow ? <span className="muted">请在培训计划中改名单</span> : editBtn("people", canBase)}
            </dd>
          </dl>
        </div>
      </section>
      <section className="panel exam-set">
        <h3>防作弊</h3>
        <div className="panel-body">
          <dl className="meta-list meta-list--plan">
            <dt>切屏限制</dt>
            <dd>
              {ex.switchLimit ? `${ex.switchLimit} 次` : "关闭"} {editBtn("cheat", canCheat)}
            </dd>
            <dt>题目乱序</dt>
            <dd>
              {ex.shuffleQ ? "是" : "否"} {editBtn("cheat", canCheat)}
            </dd>
            <dt>提前交卷</dt>
            <dd>
              {ex.allowEarly !== false ? "允许" : "不允许"} {editBtn("cheat", canCheat)}
            </dd>
          </dl>
        </div>
      </section>
      <section className="panel exam-set exam-set-danger">
        <h3>危险操作</h3>
        <div className="panel-body">
          {phase === "未开始" ? (
            <button type="button" className="btn" onClick={onCancel}>
              取消计划
            </button>
          ) : null}
          {canDel ? (
            <button type="button" className="btn" onClick={onDelete}>
              删除计划
            </button>
          ) : (
            <p className="muted">已有作答或已开考，不可删除。</p>
          )}
        </div>
      </section>
    </>
  );
}

function ExamDrawer({
  data,
  ex,
  row,
  onClose,
  onNext,
  onGrade,
}: {
  data: TrainingData;
  ex: ExamSession;
  row: ExamRow;
  onClose: () => void;
  onNext: () => void;
  onGrade: () => void;
}) {
  const qs = examPaperStats(data, ex).qs;
  const ans = rowAnswers(data, ex, row);
  const ph = rowPhase(ex, row);
  const s = rowPartScores(ex, row).total;
  const cheat = row.cheatSwitch || 0;

  return (
    <>
      <div className="exam-drawer-mask" onClick={onClose} role="presentation" />
      <aside className="exam-drawer">
        <div className="exam-drawer-h">
          <div>
            <h3>{row.name}</h3>
            <p className="muted">
              <StatusTag label={ph} /> · {s == null ? "—" : `${s} 分`}
            </p>
          </div>
          <button type="button" className="btn" onClick={onClose}>
            关闭
          </button>
        </div>
        <div className="exam-drawer-b">
          {ex.kind === "理论"
            ? qs.map((item, i) => {
                const pick = ans[item.id];
                const subj = item.type === "简答";
                const ok = !subj && Number(pick) === item.a;
                const mark = subj ? (row.reviewed ? "已批阅" : "待批阅") : ok ? "正确" : "错误";
                return (
                  <div key={item.id} className="exam-draw-q">
                    <p>
                      <b className="num">{i + 1}.</b> {item.q} <StatusTag label={mark} />
                    </p>
                    <p className="muted">作答：{subj ? (pick ? String(pick) : "未作答") : optionText(item, pick)}</p>
                  </div>
                );
              })
            : (
                <ul className="rev-log">
                  {(rowDeducts(data, ex, row).length ? rowDeducts(data, ex, row) : ["无扣分记录"]).map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              )}
          <p className="pane-label">切屏记录</p>
          <p>
            {cheat
              ? `切屏 ${cheat} 次${ex.switchLimit && cheat > (ex.switchLimit || 0) ? " · 超出限制" : ""}`
              : "无切屏"}
          </p>
        </div>
        <div className="exam-drawer-f">
          {ph === "已提交" ? (
            <button type="button" className="btn btn-primary" onClick={onGrade}>
              完成批阅
            </button>
          ) : null}
          <button type="button" className="btn" onClick={onNext}>
            下一位
          </button>
        </div>
      </aside>
    </>
  );
}

function ExtendModal({ ex, onClose, onSave }: { ex: ExamSession; onClose: () => void; onSave: (end: string) => boolean | void }) {
  const [end, setEnd] = useState(toLocalInput(ex.end));
  return (
    <Modal
      title="延长截止时间"
      onClose={onClose}
      onConfirm={() => {
        const v = fromLocalInput(end);
        if (!v) return false;
        const start = parsePlanTime(ex.start || ex.when);
        const endT = parsePlanTime(v);
        if (start && endT && endT < start) return false;
        if (ex.end && parsePlanTime(ex.end) && endT < parsePlanTime(ex.end) && planPhase(ex) === "进行中") return false;
        onSave(v);
        return true;
      }}
    >
      <label className="field-lab">
        截止时间
        <input className="field" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
      </label>
    </Modal>
  );
}

function TitleModal({ ex, onClose, patch }: { ex: ExamSession; onClose: () => void; patch: (fn: (ex: ExamSession) => void) => void }) {
  const [title, setTitle] = useState(ex.title);
  return (
    <Modal title="计划名称" onClose={onClose} onConfirm={() => { if (!title.trim()) return false; patch((s) => { s.title = title.trim(); }); return true; }}>
      <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} />
    </Modal>
  );
}

function AttemptsModal({ ex, onClose, patch }: { ex: ExamSession; onClose: () => void; patch: (fn: (ex: ExamSession) => void) => void }) {
  const [n, setN] = useState(String(ex.attempts || 1));
  return (
    <Modal title="尝试次数" onClose={onClose} onConfirm={() => { patch((s) => { s.attempts = Number(n) || 1; }); return true; }}>
      <input className="field" type="number" value={n} onChange={(e) => setN(e.target.value)} />
    </Modal>
  );
}

function TabRetrain({ data, ex }: { data: TrainingData; ex: ExamSession }) {
  return <RetrainTable data={data} rows={retrainsForExam(data, ex)} />;
}

function TimeModal({ ex, onClose, patch }: { ex: ExamSession; onClose: () => void; patch: (fn: (ex: ExamSession) => void) => void }) {
  const [start, setStart] = useState(toLocalInput(ex.start || ex.when));
  const [end, setEnd] = useState(toLocalInput(ex.end));
  return (
    <Modal
      title="时间窗"
      onClose={onClose}
      onConfirm={() => {
        patch((s) => {
          s.start = fromLocalInput(start);
          s.end = fromLocalInput(end);
          s.when = s.start;
        });
        return true;
      }}
    >
      <label className="field-lab">
        开始
        <input className="field" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
      </label>
      <label className="field-lab">
        截止
        <input className="field" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
      </label>
    </Modal>
  );
}

function PeopleModal({
  data,
  ex,
  onClose,
  patch,
}: {
  data: TrainingData;
  ex: ExamSession;
  onClose: () => void;
  patch: (fn: (ex: ExamSession) => void) => void;
}) {
  const [pick, setPick] = useState<Record<string, boolean>>(() => {
    const m: Record<string, boolean> = {};
    ex.rows.forEach((r) => { m[r.name] = true; });
    return m;
  });
  return (
    <Modal
      title="发放对象"
      wide
      onClose={onClose}
      onConfirm={() => {
        const names = Object.keys(pick).filter((k) => pick[k]);
        if (!names.length) return false;
        patch((sess) => {
          const keep: Record<string, ExamRow> = {};
          sess.rows.forEach((r) => { keep[r.name] = r; });
          sess.rows = names.map((name) =>
            keep[name] || {
              name,
              post: data.people.find((p) => p.name === name)?.post || "",
              className: personClass(data, name),
              score: null,
              status: "未开考",
            },
          );
          sess.n = sess.rows.length;
        });
        return true;
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 320, overflow: "auto" }}>
        {data.people.map((p) => (
          <label key={p.name} className="switch-row">
            <input
              type="checkbox"
              checked={Boolean(pick[p.name])}
              onChange={(e) => setPick((prev) => ({ ...prev, [p.name]: e.target.checked }))}
            />
            {p.name} · {p.post}
          </label>
        ))}
      </div>
    </Modal>
  );
}

function CheatModal({ ex, onClose, patch }: { ex: ExamSession; onClose: () => void; patch: (fn: (ex: ExamSession) => void) => void }) {
  const [sw, setSw] = useState(String(ex.switchLimit || 0));
  const [sh, setSh] = useState(Boolean(ex.shuffleQ));
  const [early, setEarly] = useState(ex.allowEarly !== false);
  return (
    <Modal
      title="防作弊"
      onClose={onClose}
      onConfirm={() => {
        patch((s) => {
          s.switchLimit = Number(sw) || 0;
          s.shuffleQ = sh;
          s.allowEarly = early;
        });
        return true;
      }}
    >
      <label className="field-lab">
        切屏限制（次，0 关闭）
        <input className="field" value={sw} onChange={(e) => setSw(e.target.value)} />
      </label>
      <label className="switch-row">
        <input type="checkbox" checked={sh} onChange={(e) => setSh(e.target.checked)} /> 题目乱序
      </label>
      <label className="switch-row">
        <input type="checkbox" checked={early} onChange={(e) => setEarly(e.target.checked)} /> 允许提前交卷
      </label>
    </Modal>
  );
}