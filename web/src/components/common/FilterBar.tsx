import { type ReactNode } from "react";

export function FilterBar({
  children,
  extra,
  onQuery,
  onReset,
}: {
  children: ReactNode;
  extra?: ReactNode;
  onQuery: () => void;
  onReset: () => void;
}) {
  return (
    <div className="filter-bar">
      {children}
      <div className="filter-actions">
        <button type="button" className="btn btn-primary" onClick={onQuery}>
          查询
        </button>
        <button type="button" className="btn" onClick={onReset}>
          重置
        </button>
        {extra}
      </div>
    </div>
  );
}

export function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="filter-item">
      <span>{label}</span>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="全部">全部</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

export function FilterSearch({
  label,
  value,
  placeholder,
  onChange,
  onEnter,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
  onEnter?: () => void;
}) {
  return (
    <label className="filter-item filter-item--kw">
      <span>{label}</span>
      <input
        type="search"
        className="field"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onEnter?.();
          }
        }}
      />
    </label>
  );
}

export function emptyRow(cols: number, text = "没有符合条件的记录。") {
  return (
    <tr>
      <td colSpan={cols}>{text}</td>
    </tr>
  );
}
