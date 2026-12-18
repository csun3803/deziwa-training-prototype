"""Audit beam course: entity ops ↔ 05 catalog ↔ on-disk xlsx."""
from __future__ import annotations

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "旋回破碎机年度检修"))

import export_entity_xlsx as ex  # noqa: E402

ex.JSON_PATH = HERE / "sop-course-entity-beam.json"
ex.PHASE_QUIZ_PATH = HERE / "pxz-beam-phase-quiz-seeds.json"
ex.INCLUDE_USAGE_EXTRAS = True

data = json.loads(ex.JSON_PATH.read_text(encoding="utf-8"))
phase_seeds = ex.load_phase_quiz_seeds()
pack = ex.collect_rows(data, phase_seeds)

course = data["course"]
phases = data["phases"]
master = {m["modelId"]: (m.get("label") or "").strip() for m in course.get("models") or []}
name05 = {r[0]: r[1].strip() for r in pack["target_rows"] if r and r[0]}
usage05 = {r[0]: r[4] for r in pack["target_rows"] if r and r[0]}

op_labels: dict[str, set[str]] = {}
used_from_ops: set[str] = set()

for ph in phases:
    for st in ph.get("steps") or []:
        for op in st.get("operations") or []:
            for key in ("targets", "distractors"):
                for t in op.get(key) or []:
                    mid = t.get("modelId")
                    if mid:
                        used_from_ops.add(mid)
                        op_labels.setdefault(mid, set()).add((t.get("label") or "").strip())
            rt = op.get("requireToolId")
            if rt:
                used_from_ops.add(rt)
            for mid in (op.get("onPass") or {}).get("revealModelIds") or []:
                used_from_ops.add(mid)


def used_in_chain(mid: str) -> bool:
    return mid in used_from_ops


issues: list[tuple] = []
for mid in sorted(used_from_ops):
    names_in_op = {x for x in op_labels.get(mid, set()) if x}
    n05 = name05.get(mid, "")
    cat = master.get(mid, "")
    if mid not in name05:
        issues.append(("MISSING_05", mid, names_in_op))
        continue
    for n in names_in_op:
        if n and n != n05:
            issues.append(("LABEL_OP_vs_05", mid, n, n05))
    if names_in_op and cat and not any(n == cat for n in names_in_op) and n05 == cat:
        issues.append(("LABEL_OP_vs_JSON", mid, names_in_op, cat))

orphan = [mid for mid in name05 if not used_in_chain(mid)]

xlsx = HERE / "旋回破碎机横梁部更换-S01-S26-课程脚本/旋回破碎机横梁部更换-课程脚本表-S01-S26.xlsx"
from openpyxl import load_workbook

wb = load_workbook(xlsx, read_only=True, data_only=True)
disk_ops = sum(1 for r in wb["04-操作"].iter_rows(min_row=2, values_only=True) if r and r[2])
disk05 = sum(
    1
    for row in wb["05-模型清单"].iter_rows(min_row=1, values_only=True)
    if row and str(row[0] or "").startswith(("MD", "GF", "TG", "JW"))
)
# Sample compare first op row op id
gen_op_ids = [r[2] for r in pack["op_rows"]]
disk_op_ids = [r[2] for r in wb["04-操作"].iter_rows(min_row=2, values_only=True) if r and r[2]]
wb.close()

mismatch_ops = gen_op_ids != disk_op_ids

print("=== 横梁课：模型 ↔ 操作 对照（真源 entity JSON + export 逻辑）===\n")
print(f"04 操作行: 生成={len(pack['op_rows'])}  磁盘={disk_ops}")
print(f"05 模型行: 生成={len(pack['target_rows'])}  磁盘={disk05}")
print(f"操作链引用 modelId（含须持工具/答对后出现）: {len(used_from_ops)}")
print(f"04 OP 顺序与磁盘一致: {not mismatch_ops}")
print()

print("--- 操作引用但不在 05 ---")
missing = [i for i in issues if i[0] == "MISSING_05"]
print(len(missing) if missing else "0")
for row in missing:
    print(" ", row)

print("\n--- 04 正选/干扰 label 与 05 模型名称不一致 ---")
label_m = [i for i in issues if i[0] == "LABEL_OP_vs_05"]
print(len(label_m))
for row in label_m:
    print(f"  {row[1]}: 操作中「{row[2]}」 vs 05「{row[3]}」")

print("\n--- 05 在册、操作链未引用（清单预留）---")
for mid in orphan:
    print(f"  {mid}\t{name05[mid]}")

print("\n--- 抽查：磁盘 04 正选 vs 生成（首条不一致）---")
wb = load_workbook(xlsx, read_only=True, data_only=True)
first_diff = None
for gen, disk in zip(pack["op_rows"], wb["04-操作"].iter_rows(min_row=2, values_only=True)):
    if not disk:
        break
    # col 9 正选对象 (0-based index 9)
    if gen[9] != (disk[9] or ""):
        first_diff = (gen[2], gen[9], disk[9])
        break
wb.close()
print(first_diff or "（正文选列与 export 一致）")

if __name__ == "__main__":
  pass