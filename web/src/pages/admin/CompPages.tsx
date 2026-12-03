import { useNavigate, useSearch } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useEffect, useMemo, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { SysPager } from "@/components/common/SysPager";
import { useListPager } from "@/hooks/useListPager";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { POST_OPTS } from "@/data/seed";
import { useTrainingData } from "@/hooks/useTrainingData";
import { hitAll, hitKw, todayYmd, uid } from "@/lib/clone";
import { POST_STATUS_OPTS, computePersonEval } from "@/lib/competency";
import { deptNames, itemDisplayName, itemObjectId, paperById, postNames, pushAudit } from "@/lib/domain";
import { publishedPapers } from "@/lib/training-plan";
import type { CompItem, TrainingData } from "@/types/training";

function courseOf(data: TrainingData, it: CompItem) {
  return data.teachCourses.find((c) => c.id === itemObjectId(it));
}

const EVAL_KPIS = POST_STATUS_OPTS.map((id) => ({ id, label: id }));

function bumpModelVer(ver: string) {
  const m = /^v?(\d+)\.(\d+)/.exec(ver || "");
  if (!m) return "v1.1";
  return `v${m[1]}.${Number(m[2]) + 1}`;
}

function evalSearch(next: { post: string; dept: string; st: string; q: string }) {
  const s: Record<string, string> = {};
  if (next.post && next.post !== "全部") s.post = next.post;
  if (next.dept && next.dept !== "全部") s.dept = next.dept;
  if (next.st && next.st !== "全部") s.st = next.st;
  if (next.q) s.q = next.q;
  return s;
}

function evalQuery(next: { post: string; dept: string; st: string; q: string }) {
  const s = new URLSearchParams(evalSearch(next)).toString();
  return s ? `/admin/comp/people?${s}` : "/admin/comp/people";
}

export function CompEvalPage() {
  const { data } = useTrainingData();
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { post?: string; dept?: string; st?: string; q?: string };
  const applied = {
    post: search.post || "全部",
    dept: search.dept || "全部",
    st: search.st || "全部",
    q: search.q || "",
  };
  const [draft, setDraft] = useState(applied);
  useEffect(() => {
    setDraft(applied);
  }, [applied.post, applied.dept, applied.st, applied.q]);

  const views = useMemo(() => {
    if (!data) return [];
    const scoped = data.people.filter((p) => {
      if (!hitAll(applied.post) && p.post !== applied.post) return false;
      if (!hitAll(applied.dept) && p.dept !== applied.dept) return false;
      return hitKw(applied.q, [p.name, p.post, p.dept]);
    });
    return scoped.map((p) => ({ p, view: computePersonEval(data, p) }));
  }, [data, applied.post, applied.dept, applied.q]);
  const list = useMemo(
    () => views.filter((x) => hitAll(applied.st) || x.view.result.postStatus === applied.st),
    [views, applied.st],
  );
  const pager = useListPager(list, `${applied.post}|${applied.dept}|${applied.st}|${applied.q}`);
  const countOf = (st: string) => views.filter((x) => x.view.result.postStatus === st).length;

  if (!data) return null;

  function go(next: typeof applied) {
    void navigate({ to: "/admin/comp/people", search: evalSearch(next) as never });
  }

  return (
    <AppChrome opts={{ crumb: ["岗位能力", "人员评价"] }}>
      <FilterBar
        onQuery={() => go(draft)}
        onReset={() => go({ post: "全部", dept: "全部", st: "全部", q: "" })}
      >
        <FilterSelect label="岗位" value={draft.post} options={postNames(data)} onChange={(v) => setDraft({ ...draft, post: v })} />
        <FilterSelect label="部门" value={draft.dept} options={deptNames(data)} onChange={(v) => setDraft({ ...draft, dept: v })} />
        <FilterSelect
          label="岗位状态"
          value={draft.st}
          options={[...POST_STATUS_OPTS]}
          onChange={(v) => setDraft({ ...draft, st: v })}
        />
        <FilterSearch
          label="姓名"
          value={draft.q}
          placeholder="姓名"
          onChange={(v) => setDraft({ ...draft, q: v })}
          onEnter={() => go(draft)}
        />
      </FilterBar>
      <div className="kpi-row kpi-row-5">
        {EVAL_KPIS.map((k) => {
          const on = applied.st === k.id;
          return (
            <Link
              key={k.id}
              className={`kpi${on ? " is-active" : ""}`}
              to={evalQuery({ ...applied, st: on ? "全部" : k.id })}
            >
              <span>{k.label}</span>
              <strong className="num">{countOf(k.id)}</strong>
            </Link>
          );
        })}
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>人员</th>
              <th>岗位</th>
              <th>部门</th>
              <th>岗位状态</th>
              <th>能力项</th>
              <th>缺口</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? pager.slice.map(({ p, view }) => {
                  const e = view.result;
                  return (
                    <tr key={p.name}>
                      <td>
                        <Link className="btn-link" to={`/admin/people/who/${encodeURIComponent(p.name)}?pane=comp&from=eval`}>
                          {p.name}
                        </Link>
                      </td>
                      <td>{p.post}</td>
                      <td>{p.dept}</td>
                      <td>
                        <StatusTag label={e.postStatus || "未评价"} />
                      </td>
                      <td className="num">{e.allN ? e.okN + " / " + e.allN : "—"}</td>
                      <td>{e.gaps?.length ? e.gaps.join("、") : "—"}</td>
                      <td className="col-act">
                        <Link className="btn-link" to={`/admin/people/who/${encodeURIComponent(p.name)}?pane=comp&from=eval`}>
                          档案
                        </Link>
                      </td>
                    </tr>
                  );
                })
              : emptyRow(7)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
    </AppChrome>
  );
}

export function CompModelPage() {
  const { data, commit } = useTrainingData();
  const search = useSearch({ strict: false }) as { post?: string };
  const [edit, setEdit] = useState<{ item?: CompItem; kind: string } | null>(null);
  if (!data) return null;
  const live = data;
  const qPost = search.post || (POST_OPTS as string[])[0];
  const model = data.models.find((m) => m.post === qPost) || data.models[0];
  const items = data.items.filter((i) => i.modelId === model.id);
  const courses = items.filter((i) => i.kind === "课程");
  const exams = items.filter((i) => i.kind === "考试");
  const published = model.status === "已发布";

  function ItemTable({ kind, rows }: { kind: string; rows: CompItem[] }) {
    const exam = kind === "考试";
    const cols = published ? (exam ? 2 : 3) : exam ? 3 : 4;
    return (
      <>
        <div className="pane-label-row">
          <p className="pane-label">{kind}</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{exam ? "试卷" : "课程"}</th>
                {exam ? (
                  <th>卷类</th>
                ) : (
                  <>
                    <th>类型</th>
                    <th>学时</th>
                  </>
                )}
                {published ? null : <th className="col-act">操作</th>}
              </tr>
            </thead>
            <tbody>
              {rows.length
                ? rows.map((it) => (
                    <tr key={it.id}>
                      <td>{itemDisplayName(live, it)}</td>
                      {exam ? (
                        <td>{paperById(live, itemObjectId(it))?.kind || "—"}</td>
                      ) : (
                        <>
                          <td>{courseOf(live, it)?.type || "—"}</td>
                          <td className="num">{courseOf(live, it)?.hours || "—"}</td>
                        </>
                      )}
                      {published ? null : (
                        <td className="col-act">
                          <button type="button" className="btn-link" onClick={() => setEdit({ item: it, kind })}>
                            编辑
                          </button>
                          <button
                            type="button"
                            className="btn-link"
                            onClick={() =>
                              commit((d) => {
                                d.items.splice(d.items.indexOf(it), 1);
                              })
                            }
                          >
                            删除
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                : emptyRow(cols)}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  return (
    <AppChrome opts={{ crumb: ["岗位能力", "能力模型"] }}>
      <div className="page-head">
        <div>
          <h2 className="course-focus-title">{model.post}岗位能力模型</h2>
        </div>
        <div>
          <StatusTag label={model.status} />
          <span className="num muted">{model.ver}</span>
          {published ? (
            <button
              type="button"
              className="btn"
              onClick={() =>
                commit((d) => {
                  const m = d.models.find((x) => x.id === model.id);
                  if (!m) return;
                  m.status = "草稿";
                  m.ver = bumpModelVer(m.ver);
                  m.updatedAt = todayYmd();
                  pushAudit(d, "岗位能力", "升版本", model.post + " " + m.ver);
                })
              }
            >
              升版本
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                commit((d) => {
                  const m = d.models.find((x) => x.id === model.id);
                  if (m) {
                    m.status = "已发布";
                    m.updatedAt = todayYmd();
                  }
                  pushAudit(d, "岗位能力", "发布模型", model.post);
                })
              }
            >
              发布
            </button>
          )}
          {published ? null : (
            <>
              <button type="button" className="btn" onClick={() => setEdit({ kind: "课程" })}>
                新增课程
              </button>
              <button type="button" className="btn" onClick={() => setEdit({ kind: "考试" })}>
                新增考试
              </button>
            </>
          )}
        </div>
      </div>
      <nav className="board-tabs" aria-label="岗位">
        {(POST_OPTS as string[]).map((p) => (
          <Link key={p} className={`board-tab${p === model.post ? " is-active" : ""}`} to={"/admin/comp/model?post=" + encodeURIComponent(p)}>
            {p}
          </Link>
        ))}
      </nav>
      <ItemTable kind="课程" rows={courses} />
      <ItemTable kind="考试" rows={exams} />
      {edit ? (
        <Modal
          title={edit.item ? (edit.kind === "考试" ? "编辑考试" : "编辑课程") : edit.kind === "考试" ? "新增考试" : "新增课程"}
          extraClass="modal-form modal-plan"
          onClose={() => setEdit(null)}
          onConfirm={() => {
            const dlg = document.querySelector(".modal") as HTMLElement;
            const oid = (dlg.querySelector("#m-obj") as HTMLSelectElement).value;
            if (!oid) return false;
            commit((d) => {
              if (edit.item) {
                edit.item.objectId = oid;
                edit.item.kind = edit.kind;
                edit.item.links = [{ type: edit.kind === "考试" ? "考试" : "课程", id: oid }];
                edit.item.name = itemDisplayName(d, edit.item);
              } else {
                const it: CompItem = {
                  id: uid("ci"),
                  modelId: model.id,
                  kind: edit.kind,
                  objectId: oid,
                  name: "",
                  weight: 0,
                  judge: "必达",
                  threshold: 0,
                  validMonths: 0,
                  links: [{ type: edit.kind === "考试" ? "考试" : "课程", id: oid }],
                };
                it.name = itemDisplayName(d, it);
                d.items.push(it);
              }
            });
          }}
        >
          <div className="plan-form-grid">
            <label className="field-lab">
              {edit.kind === "考试" ? "试卷" : "课程"}
              <select className="field" id="m-obj" defaultValue={edit.item ? itemObjectId(edit.item) : ""}>
                {edit.kind === "考试"
                  ? publishedPapers(data).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))
                  : data.teachCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
              </select>
            </label>
          </div>
        </Modal>
      ) : null}
    </AppChrome>
  );
}
