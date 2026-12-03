import { useMemo, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { SysPager } from "@/components/common/SysPager";
import { useListPager } from "@/hooks/useListPager";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { ROLE_MENUS, ROLE_PORTALS } from "@/data/seed";
import { useTrainingData } from "@/hooks/useTrainingData";
import { hitAll, hitKw, uid, uniqVals } from "@/lib/clone";
import { deptNames, peopleInDept, peopleInPost, postNames, pushAudit } from "@/lib/domain";
import type { OrgDept, OrgGroup, SysRole } from "@/types/training";

export function DeptsPage() {
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState({ "f-status": "全部", "f-q": "" });
  const [applied, setApplied] = useState(draft);
  const [edit, setEdit] = useState<OrgDept | null | "new">(null);
  const list = useMemo(
    () => (data ? data.depts.filter((d) => (hitAll(applied["f-status"]) || d.status === applied["f-status"]) && hitKw(applied["f-q"], [d.name, d.code, d.lead])) : []),
    [data, applied],
  );
  const pager = useListPager(list, JSON.stringify(applied));
  if (!data) return null;
  return (
    <AppChrome opts={{ crumb: ["系统管理", "部门"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const n = { "f-status": "全部", "f-q": "" };
          setDraft(n);
          setApplied(n);
        }}
        extra={
          <button type="button" className="btn btn-primary" onClick={() => setEdit("new")}>
            新建
          </button>
        }
      >
        <FilterSelect label="状态" value={draft["f-status"]} options={uniqVals(data.depts, "status")} onChange={(v) => setDraft({ ...draft, "f-status": v })} />
        <FilterSearch label="部门" value={draft["f-q"]} placeholder="名称 / 编码 / 负责人" onChange={(v) => setDraft({ ...draft, "f-q": v })} onEnter={() => setApplied({ ...draft })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>部门</th>
              <th>编码</th>
              <th>负责人</th>
              <th>人数</th>
              <th>状态</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? pager.slice.map((d) => (
                  <tr key={d.id}>
                    <td>{d.name}</td>
                    <td className="num">{d.code || "—"}</td>
                    <td>{d.lead || "—"}</td>
                    <td className="num">{peopleInDept(data, d.name)}</td>
                    <td>
                      <StatusTag label={d.status} />
                    </td>
                    <td className="col-act">
                      <button type="button" className="btn-link" onClick={() => setEdit(d)}>
                        编辑
                      </button>
                    </td>
                  </tr>
                ))
              : emptyRow(6)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {edit ? (
        <Modal
          title={edit === "new" ? "新建部门" : "编辑部门"}
          onClose={() => setEdit(null)}
          onConfirm={() => {
            const dlg = document.querySelector(".modal") as HTMLElement;
            const name = (dlg.querySelector("#m-name") as HTMLInputElement).value.trim();
            if (!name) return false;
            const next = {
              id: edit === "new" ? uid("dept") : edit.id,
              name,
              code: (dlg.querySelector("#m-code") as HTMLInputElement).value.trim(),
              lead: (dlg.querySelector("#m-lead") as HTMLInputElement).value.trim(),
              status: (dlg.querySelector("#m-status") as HTMLSelectElement).value,
            };
            commit((d) => {
              if (edit === "new") d.depts.push(next);
              else Object.assign(edit, next);
              pushAudit(d, "系统管理", edit === "new" ? "新建部门" : "编辑部门", name);
            });
          }}
        >
          <label className="field-lab">
            名称
            <input className="field" id="m-name" defaultValue={edit === "new" ? "" : edit.name} />
          </label>
          <label className="field-lab">
            编码
            <input className="field" id="m-code" defaultValue={edit === "new" ? "" : edit.code} />
          </label>
          <label className="field-lab">
            负责人
            <input className="field" id="m-lead" defaultValue={edit === "new" ? "" : edit.lead} />
          </label>
          <label className="field-lab">
            状态
            <select className="field" id="m-status" defaultValue={edit === "new" ? "启用" : edit.status}>
              <option>启用</option>
              <option>禁用</option>
            </select>
          </label>
        </Modal>
      ) : null}
    </AppChrome>
  );
}

export function GroupsPage() {
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState({ "f-post": "全部", "f-status": "全部", "f-q": "" });
  const [applied, setApplied] = useState(draft);
  const [edit, setEdit] = useState<OrgGroup | null | "new">(null);
  const list = useMemo(
    () =>
      data
        ? data.groups.filter(
            (g) =>
              (hitAll(applied["f-post"]) || g.post === applied["f-post"]) &&
              (hitAll(applied["f-status"]) || g.status === applied["f-status"]) &&
              hitKw(applied["f-q"], [g.name, ...(g.names || [])]),
          )
        : [],
    [data, applied],
  );
  const pager = useListPager(list, JSON.stringify(applied));
  if (!data) return null;
  return (
    <AppChrome opts={{ crumb: ["系统管理", "班组"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const n = { "f-post": "全部", "f-status": "全部", "f-q": "" };
          setDraft(n);
          setApplied(n);
        }}
        extra={
          <button type="button" className="btn btn-primary" onClick={() => setEdit("new")}>
            新建
          </button>
        }
      >
        <FilterSelect label="岗位" value={draft["f-post"]} options={postNames(data)} onChange={(v) => setDraft({ ...draft, "f-post": v })} />
        <FilterSelect label="状态" value={draft["f-status"]} options={uniqVals(data.groups, "status")} onChange={(v) => setDraft({ ...draft, "f-status": v })} />
        <FilterSearch label="班组" value={draft["f-q"]} placeholder="名称 / 成员" onChange={(v) => setDraft({ ...draft, "f-q": v })} onEnter={() => setApplied({ ...draft })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>班组</th>
              <th>岗位</th>
              <th>人数</th>
              <th>成员</th>
              <th>状态</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? pager.slice.map((g) => (
                  <tr key={g.id}>
                    <td>{g.name}</td>
                    <td>{g.post || "—"}</td>
                    <td className="num">{(g.names || []).length}</td>
                    <td>{(g.names || []).join("、") || "—"}</td>
                    <td>
                      <StatusTag label={g.status} />
                    </td>
                    <td className="col-act">
                      <button type="button" className="btn-link" onClick={() => setEdit(g)}>
                        编辑
                      </button>
                    </td>
                  </tr>
                ))
              : emptyRow(6)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {edit ? (
        <Modal
          title={edit === "new" ? "新建班组" : "编辑班组"}
          onClose={() => setEdit(null)}
          onConfirm={() => {
            const dlg = document.querySelector(".modal") as HTMLElement;
            const name = (dlg.querySelector("#m-name") as HTMLInputElement).value.trim();
            if (!name) return false;
            const names = (dlg.querySelector("#m-names") as HTMLInputElement).value.split(/[、,，]/).map((s) => s.trim()).filter(Boolean);
            commit((d) => {
              const row: OrgGroup = {
                id: edit === "new" ? uid("g") : edit.id,
                name,
                post: (dlg.querySelector("#m-post") as HTMLInputElement).value.trim(),
                names,
                status: (dlg.querySelector("#m-status") as HTMLSelectElement).value,
              };
              if (edit === "new") d.groups.push(row);
              else Object.assign(edit, row);
              d.people.forEach((p) => {
                if (names.indexOf(p.name) >= 0) p.group = name;
                else if (p.group === name) p.group = "";
              });
              pushAudit(d, "系统管理", edit === "new" ? "新建班组" : "编辑班组", name);
            });
          }}
        >
          <label className="field-lab">
            名称
            <input className="field" id="m-name" defaultValue={edit === "new" ? "" : edit.name} />
          </label>
          <label className="field-lab">
            岗位
            <input className="field" id="m-post" defaultValue={edit === "new" ? "" : edit.post} />
          </label>
          <label className="field-lab">
            成员
            <input className="field" id="m-names" defaultValue={edit === "new" ? "" : (edit.names || []).join("、")} />
          </label>
          <label className="field-lab">
            状态
            <select className="field" id="m-status" defaultValue={edit === "new" ? "启用" : edit.status}>
              <option>启用</option>
              <option>禁用</option>
            </select>
          </label>
        </Modal>
      ) : null}
    </AppChrome>
  );
}

export function RolesPage() {
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState({ "f-portal": "全部", "f-status": "全部" });
  const [applied, setApplied] = useState(draft);
  const [edit, setEdit] = useState<SysRole | null | "new">(null);
  const [portal, setPortal] = useState("学生端");
  const list = useMemo(
    () =>
      data
        ? data.roles.filter(
            (r) =>
              (hitAll(applied["f-portal"]) || r.portal === applied["f-portal"]) &&
              (hitAll(applied["f-status"]) || r.status === applied["f-status"]),
          )
        : [],
    [data, applied],
  );
  const pager = useListPager(list, JSON.stringify(applied));
  if (!data) return null;
  return (
    <AppChrome opts={{ crumb: ["系统管理", "角色权限"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const n = { "f-portal": "全部", "f-status": "全部" };
          setDraft(n);
          setApplied(n);
        }}
        extra={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setPortal("学生端");
              setEdit("new");
            }}
          >
            新建
          </button>
        }
      >
        <FilterSelect label="门户" value={draft["f-portal"]} options={ROLE_PORTALS as string[]} onChange={(v) => setDraft({ ...draft, "f-portal": v })} />
        <FilterSelect label="状态" value={draft["f-status"]} options={uniqVals(data.roles, "status")} onChange={(v) => setDraft({ ...draft, "f-status": v })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>角色</th>
              <th>门户</th>
              <th>说明</th>
              <th>菜单</th>
              <th>状态</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? pager.slice.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{r.portal}</td>
                    <td>{r.desc}</td>
                    <td>{(r.menus || []).join("、")}</td>
                    <td>
                      <StatusTag label={r.status} />
                    </td>
                    <td className="col-act">
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() => {
                          setPortal(r.portal);
                          setEdit(r);
                        }}
                      >
                        编辑
                      </button>
                    </td>
                  </tr>
                ))
              : emptyRow(6)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {edit ? (
        <Modal
          title={edit === "new" ? "新建角色" : "编辑角色"}
          extraClass="modal-form modal-plan"
          onClose={() => setEdit(null)}
          onConfirm={() => {
            const dlg = document.querySelector(".modal") as HTMLElement;
            const name = (dlg.querySelector("#m-name") as HTMLInputElement).value.trim();
            if (!name) return false;
            const menus: string[] = [];
            dlg.querySelectorAll<HTMLInputElement>("[data-menu]:checked").forEach((inp) => menus.push(inp.getAttribute("data-menu") || ""));
            commit((d) => {
              const row: SysRole = {
                id: edit === "new" ? uid("r") : edit.id,
                name,
                desc: (dlg.querySelector("#m-desc") as HTMLInputElement).value.trim(),
                portal: (dlg.querySelector("#m-portal") as HTMLSelectElement).value,
                menus,
                status: (dlg.querySelector("#m-status") as HTMLSelectElement).value,
              };
              if (edit === "new") d.roles.push(row);
              else Object.assign(edit, row);
              pushAudit(d, "系统管理", edit === "new" ? "新建角色" : "调整角色", name);
            });
          }}
        >
          <label className="field-lab">
            名称
            <input className="field" id="m-name" defaultValue={edit === "new" ? "" : edit.name} />
          </label>
          <label className="field-lab">
            说明
            <input className="field" id="m-desc" defaultValue={edit === "new" ? "" : edit.desc} />
          </label>
          <div className="plan-form-grid">
            <label className="field-lab">
              门户
              <select
                className="field"
                id="m-portal"
                value={portal}
                onChange={(e) => setPortal(e.target.value)}
              >
                {(ROLE_PORTALS as string[]).map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className="field-lab">
              状态
              <select className="field" id="m-status" defaultValue={edit === "new" ? "启用" : edit.status}>
                <option>启用</option>
                <option>禁用</option>
              </select>
            </label>
          </div>
          <p className="aside-label">菜单</p>
          <div className="people-checks">
            {((ROLE_MENUS as Record<string, string[]>)[portal] || []).map((m) => (
              <label key={m}>
                <input type="checkbox" data-menu={m} defaultChecked={edit !== "new" && edit.menus.indexOf(m) >= 0} /> {m}
              </label>
            ))}
          </div>
        </Modal>
      ) : null}
    </AppChrome>
  );
}
