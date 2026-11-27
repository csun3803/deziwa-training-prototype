import { useEffect, useMemo, useRef, useState } from "react";
import { formatSimTargets, parseSimTargets, simTargetKey } from "@/lib/course-editor";
import type { CourseSimTarget } from "@/types/training";

function targetLabel(t: CourseSimTarget, nameOnly?: boolean) {
  if (nameOnly) return t.label?.trim() || t.modelId || "未命名";
  return t.modelId ? `${t.label} · ${t.modelId}` : t.label;
}

function matchesQuery(t: CourseSimTarget, q: string) {
  if (!q) return true;
  const hay = `${t.label || ""} ${t.modelId || ""}`.toLowerCase();
  return hay.includes(q);
}

export function SimTargetPickField({
  label,
  value,
  catalog,
  locked,
  placeholder,
  selectionMode = "multiple",
  nameOnly = false,
  onChange,
  onBlur,
}: {
  label: string;
  value: string;
  catalog: CourseSimTarget[];
  locked?: boolean;
  placeholder?: string;
  selectionMode?: "single" | "multiple";
  nameOnly?: boolean;
  onChange: (text: string) => void;
  onBlur: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const selected = parseSimTargets(value) || [];
  const selectedKeys = new Set(selected.map((t) => simTargetKey(t)));
  const single = selectionMode === "single";

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((t) => matchesQuery(t, q));
  }, [catalog, query]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open && !locked) searchRef.current?.focus();
  }, [open, locked]);

  function commit(next: CourseSimTarget[]) {
    onChange(formatSimTargets(next));
    onBlur();
  }

  function pick(item: CourseSimTarget) {
    const key = simTargetKey(item);
    if (single) {
      if (selectedKeys.has(key)) return;
      commit([item]);
      setOpen(false);
      setQuery("");
      return;
    }
    if (selectedKeys.has(key)) return;
    commit([...selected, item]);
  }

  function toggle(item: CourseSimTarget, on: boolean) {
    const key = simTargetKey(item);
    if (single) {
      if (on) pick(item);
      else if (selectedKeys.has(key)) commit([]);
      return;
    }
    if (on) {
      if (selectedKeys.has(key)) return;
      commit([...selected, item]);
      return;
    }
    commit(selected.filter((t) => simTargetKey(t) !== key));
  }

  function remove(key: string) {
    commit(selected.filter((t) => simTargetKey(t) !== key));
  }

  function openPicker() {
    if (locked || !catalog.length) return;
    setOpen(true);
  }

  return (
    <div className="field-lab sim-op-span sim-target-pick">
      <span className="sim-target-pick-lab">{label}</span>
      <div ref={wrapRef} className="sim-target-pick-wrap">
        <div
          className={`sim-target-tags field${open ? " is-open" : ""}${locked ? " is-readonly" : ""}${!locked && catalog.length ? " is-clickable" : ""}`}
          role="combobox"
          aria-expanded={open}
          aria-label={label}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest(".sim-target-search")) return;
            openPicker();
          }}
        >
          {selected.map((t) => {
            const key = simTargetKey(t);
            return (
              <span key={key} className="sim-target-tag">
                {targetLabel(t, nameOnly)}
                {locked ? null : (
                  <button
                    type="button"
                    className="sim-target-tag-x"
                    aria-label={`移除 ${t.label}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      e.stopPropagation();
                      remove(key);
                    }}
                  >
                    ×
                  </button>
                )}
              </span>
            );
          })}
          {!selected.length && !open ? <span className="muted sim-target-empty">{placeholder || "点击选择"}</span> : null}
          {!locked && catalog.length ? (
            <input
              ref={searchRef}
              type="search"
              className="sim-target-search"
              value={query}
              disabled={locked}
              placeholder={selected.length ? "输入筛选…" : "输入筛选或选择…"}
              aria-label={`${label} 搜索`}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !query && selected.length && single) {
                  e.stopPropagation();
                  commit([]);
                }
              }}
            />
          ) : null}
        </div>
        {open && !locked && catalog.length ? (
          <div className="sim-target-options is-drop" role="listbox" aria-label={`${label} 候选项`}>
            {filteredCatalog.length ? (
              filteredCatalog.map((t) => {
                const key = simTargetKey(t);
                const on = selectedKeys.has(key);
                return (
                  <label key={key} className="sim-target-opt">
                    <input
                      type={single ? "radio" : "checkbox"}
                      name={single ? `sim-target-${label}` : undefined}
                      checked={on}
                      onChange={(e) => toggle(t, e.target.checked)}
                    />
                    <span>{targetLabel(t, nameOnly)}</span>
                  </label>
                );
              })
            ) : (
              <p className="muted sim-target-extra">无匹配项</p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}