import { useParams } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useMemo, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { SysPager } from "@/components/common/SysPager";
import { useListPager } from "@/hooks/useListPager";
import { Modal } from "@/components/common/Modal";
import { useTrainingData } from "@/hooks/useTrainingData";
import { hitAll, hitKw, uniqVals } from "@/lib/clone";
import { pushAudit } from "@/lib/domain";
import type { AuditRow, SysDict, SysParam } from "@/types/training";

export function AuditPage() {
  const { data } = useTrainingData();
  const [draft, setDraft] = useState({ "f-mod": "全部", "f-q": "" });
  const [applied, setApplied] = useState(draft);
  const [open, setOpen] = useState<AuditRow | null>(null);
  const list = useMemo(
    () =>
      data
        ? data.audits.filter(
            (a) => (hitAll(applied["f-mod"]) || a.module === applied["f-mod"]) && hitKw(applied["f-q"], [a.user, a.action, a.target, a.module]),
          )
        : [],
    [data, applied],
  );
  const pager = useListPager(list, JSON.stringify(applied));
  if (!data) return null;
  return (
    <AppChrome opts={{ crumb: ["系统管理", "操作审计"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const n = { "f-mod": "全部", "f-q": "" };
          setDraft(n);
          setApplied(n);
        }}
      >
        <FilterSelect label="模块" value={draft["f-mod"]} options={uniqVals(data.audits, "module")} onChange={(v) => setDraft({ ...draft, "f-mod": v })} />
        <FilterSearch label="内容" value={draft["f-q"]} placeholder="人员 / 操作 / 对象" onChange={(v) => setDraft({ ...draft, "f-q": v })} onEnter={() => setApplied({ ...draft })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>时间</th>
              <th>人员</th>
              <th>模块</th>
              <th>操作</th>
              <th>对象</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? pager.slice.map((a) => (
                  <tr key={a.id}>
                    <td className="num">{a.time}</td>
                    <td>{a.user}</td>
                    <td>{a.module}</td>
                    <td>{a.action}</td>
                    <td>{a.target}</td>
                    <td className="col-act">
                      <button type="button" className="btn-link" onClick={() => setOpen(a)}>
                        详情
                      </button>
                    </td>
                  </tr>
                ))
              : emptyRow(6)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {open ? (
        <Modal title="操作记录" cancel={false} okLabel="关闭" onClose={() => setOpen(null)}>
          <dl className="meta-list meta-list--plan">
            <dt>时间</dt>
            <dd className="num">{open.time}</dd>
            <dt>人员</dt>
            <dd>{open.user}</dd>
            <dt>角色</dt>
            <dd>{open.role}</dd>
            <dt>模块</dt>
            <dd>{open.module}</dd>
            <dt>操作</dt>
            <dd>{open.action}</dd>
            <dt>对象</dt>
            <dd>{open.target}</dd>
            <dt>来源</dt>
            <dd className="num">{open.ip}</dd>
          </dl>
        </Modal>
      ) : null}
    </AppChrome>
  );
}

function ParamEditModal({
  param,
  onClose,
  onSave,
}: {
  param: SysParam;
  onClose: () => void;
  onSave: (value: string) => void;
}) {
  return (
    <Modal
      title="编辑参数"
      onClose={onClose}
      onConfirm={() => {
        const v = (document.querySelector("#m-param-val") as HTMLInputElement)?.value.trim();
        if (!v) return false;
        const n = Number(v);
        if (param.id === "p-quiz" || param.id === "p-theory" || param.id === "p-sop") {
          if (!Number.isFinite(n) || n < 0 || n > 100) return false;
        }
        onSave(v);
        return true;
      }}
    >
      <label className="field-lab">
        {param.name}
        <input className="field num" id="m-param-val" defaultValue={param.value} />
      </label>
      {param.id === "p-quiz" ? <p className="muted">学员课程随堂测按百分制计分，不低于该值即通过。</p> : null}
    </Modal>
  );
}

export function DictPage() {
  const { data } = useTrainingData();
  const list = useMemo(() => data?.dicts ?? [], [data]);
  const pager = useListPager(list, data?.dicts.length ?? 0);
  if (!data) return null;
  return (
    <AppChrome opts={{ crumb: ["系统管理", "数据字典"] }}>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>字典</th>
              <th>项数</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? pager.slice.map((d) => (
                  <tr key={d.id}>
                    <td>{d.name}</td>
                    <td className="num">{d.items.length}</td>
                    <td className="col-act">
                      <Link className="btn-link" to={"/admin/system/dict/" + d.id}>
                        编辑
                      </Link>
                    </td>
                  </tr>
                ))
              : emptyRow(3)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
    </AppChrome>
  );
}

export function ParamsPage() {
  const { data, commit } = useTrainingData();
  const [paramEdit, setParamEdit] = useState<SysParam | null>(null);
  const list = useMemo(() => data?.params ?? [], [data]);
  const pager = useListPager(list, data?.params.length ?? 0);
  if (!data) return null;
  return (
    <AppChrome opts={{ crumb: ["系统管理", "运行参数"] }}>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>参数</th>
              <th>取值</th>
              <th>单位</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? pager.slice.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td className="num">{p.value}</td>
                    <td>{p.unit}</td>
                    <td className="col-act">
                      <button type="button" className="btn-link" onClick={() => setParamEdit(p)}>
                        编辑
                      </button>
                    </td>
                  </tr>
                ))
              : emptyRow(4)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {paramEdit ? (
        <ParamEditModal
          param={paramEdit}
          onClose={() => setParamEdit(null)}
          onSave={(v) => {
            commit((x) => {
              const hit = x.params.find((row) => row.id === paramEdit.id);
              if (hit) hit.value = v;
              pushAudit(x, "系统管理", "调整参数", paramEdit.name);
            });
            setParamEdit(null);
          }}
        />
      ) : null}
    </AppChrome>
  );
}

export function DictDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { data, commit } = useTrainingData();
  const [edit, setEdit] = useState<{ name: string; index: number } | "new" | null>(null);
  const d = data?.dicts.find((x) => x.id === id);
  const rows = useMemo(
    () => (d ? d.items.map((name, index) => ({ name, index })) : []),
    [d],
  );
  const pager = useListPager(rows, `${id}|${rows.length}`);
  if (!data) return null;
  if (!d) return <AppChrome opts={{ crumb: ["系统管理", "数据字典"] }}>未找到字典。</AppChrome>;
  return (
    <AppChrome opts={{ crumb: ["系统管理", "数据字典", d.name], back: "/admin/system/dict", title: d.name, hideHead: true }}>
      <div className="page-head">
        <div>
          <h2 className="course-focus-title">{d.name}</h2>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEdit("new")}>
          新增项
        </button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>项</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.length
              ? pager.slice.map(({ name, index: i }) => (
                  <tr key={`${name}-${i}`}>
                    <td>{name}</td>
                    <td className="col-act">
                      <button type="button" className="btn-link" onClick={() => setEdit({ name, index: i })}>
                        编辑
                      </button>
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() =>
                          commit((x) => {
                            const dict = x.dicts.find((y) => y.id === d.id);
                            if (!dict) return;
                            dict.items.splice(i, 1);
                            pushAudit(x, "系统管理", "删除字典项", d.name + " / " + name);
                          })
                        }
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                ))
              : emptyRow(2)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {edit ? (
        <Modal
          title={edit === "new" ? "新增字典项" : "编辑字典项"}
          onClose={() => setEdit(null)}
          onConfirm={() => {
            const name = (document.querySelector("#m-item") as HTMLInputElement).value.trim();
            if (!name) return false;
            commit((x) => {
              const dict = x.dicts.find((y) => y.id === d.id) as SysDict;
              if (edit === "new") dict.items.push(name);
              else dict.items[edit.index] = name;
              pushAudit(x, "系统管理", edit === "new" ? "新增字典项" : "编辑字典项", d.name + " / " + name);
            });
          }}
        >
          <label className="field-lab">
            名称
            <input className="field" id="m-item" defaultValue={edit === "new" ? "" : edit.name} />
          </label>
        </Modal>
      ) : null}
    </AppChrome>
  );
}
