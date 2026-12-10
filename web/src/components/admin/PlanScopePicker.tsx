import { useMemo, useState } from "react";
import { FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { hitAll, hitKw, uniq } from "@/lib/clone";
import { allPlantPeopleNames, peopleOnPost, peopleOnPosts } from "@/lib/training-plan";
import type { TrainingData } from "@/types/training";

function toggleName(list: string[], name: string, locked?: Set<string> | null) {
  if (list.indexOf(name) >= 0) {
    if (locked?.has(name)) return list;
    return list.filter((x) => x !== name);
  }
  return list.concat(name);
}

function sortNames(list: string[]) {
  return list.slice().sort((a, b) => a.localeCompare(b, "zh"));
}

export function PlanScopePicker({
  data,
  post,
  posts,
  names,
  onNamesChange,
  compact,
  scoped,
  lockedNames,
}: {
  data: TrainingData;
  post?: string;
  posts?: string[];
  names: string[];
  onNamesChange: (names: string[]) => void;
  compact?: boolean;
  /** 为 true 时仅展示 posts 内人员，且不展示「全厂员工」 */
  scoped?: boolean;
  /** 已派发学员：不可取消勾选（仅可追加） */
  lockedNames?: string[];
}) {
  const locked = lockedNames?.length ? new Set(lockedNames) : null;
  const postList = posts?.length ? posts : post ? [post] : [];
  const people = postList.length ? peopleOnPosts(data, postList) : scoped ? [] : peopleOnPost(data, post || "");
  const [draft, setDraft] = useState({ dept: "全部", group: "全部", kw: "" });
  const [applied, setApplied] = useState(draft);
  const deptOpts = uniq(people.map((p) => p.dept).filter(Boolean));
  const groupOpts = uniq(people.map((p) => p.group).filter(Boolean));

  const filteredPeople = useMemo(
    () =>
      people.filter((p) => {
        if (!hitAll(applied.dept) && p.dept !== applied.dept) return false;
        if (!hitAll(applied.group) && p.group !== applied.group) return false;
        return hitKw(applied.kw, [p.name, p.account, p.dept, p.group]);
      }),
    [people, applied],
  );

  const filteredNames = filteredPeople.map((p) => p.name);
  const allFilteredOn = filteredNames.length > 0 && filteredNames.every((n) => names.indexOf(n) >= 0);

  function selectFiltered(on: boolean) {
    if (on) {
      const next = new Set(names);
      filteredNames.forEach((n) => next.add(n));
      onNamesChange(sortNames([...next]));
      return;
    }
    onNamesChange(names.filter((n) => filteredNames.indexOf(n) < 0 && !locked?.has(n)));
  }

  return (
    <div className={`plan-scope${compact ? " plan-scope--compact" : ""}`}>
      <div className="plan-scope-head">
        <p className="plan-scope-sum">
          已选 <b className="num">{names.length}</b> / <span className="num">{people.length}</span> 人
        </p>
        <div className="plan-scope-head-act">
          {!scoped && !postList.length ? (
            <button type="button" className="btn-link" onClick={() => onNamesChange(sortNames(allPlantPeopleNames(data)))}>
              全厂员工
            </button>
          ) : null}
          <button type="button" className="btn-link" onClick={() => onNamesChange(sortNames(people.map((p) => p.name)))}>
            全选
          </button>
          {!locked?.size ? (
            <button type="button" className="btn-link" onClick={() => onNamesChange([])}>
              清空
            </button>
          ) : null}
        </div>
      </div>
      <div className="plan-scope-toolbar">
        <FilterSelect label="部门" value={draft.dept} options={deptOpts} onChange={(v) => setDraft({ ...draft, dept: v })} />
        <FilterSelect label="班组" value={draft.group} options={groupOpts} onChange={(v) => setDraft({ ...draft, group: v })} />
        <FilterSearch
          label="人员"
          value={draft.kw}
          placeholder="姓名 / 账号"
          onChange={(v) => setDraft({ ...draft, kw: v })}
          onEnter={() => setApplied({ ...draft })}
        />
        <button type="button" className="btn btn-sm" onClick={() => setApplied({ ...draft })}>
          查询
        </button>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => {
            const n = { dept: "全部", group: "全部", kw: "" };
            setDraft(n);
            setApplied(n);
          }}
        >
          重置
        </button>
      </div>
      <div className="table-wrap plan-scope-table">
        <table>
          <thead>
            <tr>
              <th className="col-check">
                <input
                  type="checkbox"
                  checked={allFilteredOn}
                  onChange={() => selectFiltered(!allFilteredOn)}
                  aria-label="全选当前结果"
                />
              </th>
              <th>姓名</th>
              <th>部门</th>
              <th>班组</th>
            </tr>
          </thead>
          <tbody>
            {filteredPeople.length
              ? filteredPeople.map((p) => (
                  <tr key={p.name}>
                    <td className="col-check">
                      <input
                        type="checkbox"
                        checked={names.indexOf(p.name) >= 0}
                        onChange={() => onNamesChange(toggleName(names, p.name, locked))}
                        disabled={locked?.has(p.name) && names.indexOf(p.name) >= 0}
                      />
                    </td>
                    <td>{p.name}</td>
                    <td>{p.dept || "—"}</td>
                    <td>{p.group || "—"}</td>
                  </tr>
                ))
              : emptyRow(4, "无匹配人员。")}
          </tbody>
        </table>
      </div>
    </div>
  );
}
