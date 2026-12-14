"""临时：核对定锥 entity 模型清单与操作链。"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "旋回破碎机年度检修"))
import export_entity_xlsx as ex

ENTITY = Path(__file__).parent / "sop-course-entity-concave.json"


def main() -> None:
    data = json.loads(ENTITY.read_text(encoding="utf-8"))
    course = data["course"]
    phases = data["phases"]
    labels = ex.catalog_labels(course)
    pack_rows = ex.build_model_catalog_rows(phases, course, labels)
    catalog_ids = {m["modelId"] for m in course.get("models") or []}
    master = {m["modelId"]: m.get("label", "") for m in course.get("models") or []}

    miss: list[str] = []
    used: set[str] = set()
    label_issues: list[str] = []

    for ph in phases:
        for st in ph.get("steps") or []:
            for op in st.get("operations") or []:
                oid = op.get("id", "")
                for k in ("targets", "distractors"):
                    for t in op.get(k) or []:
                        mid = t.get("modelId")
                        if not mid:
                            continue
                        used.add(mid)
                        if mid not in catalog_ids:
                            miss.append(f"missing in course.models: {mid} @ {oid}")
                        if mid in master and t.get("label") and t["label"] != master[mid]:
                            label_issues.append(
                                f'{oid} {mid}: op "{t["label"]}" != catalog "{master[mid]}"'
                            )
                for mid in (op.get("onPass") or {}).get("revealModelIds") or []:
                    used.add(mid)
                    if mid not in catalog_ids:
                        miss.append(f"missing reveal in models: {mid} @ {oid}")
                rt = op.get("requireToolId")
                if rt:
                    used.add(rt)
                    if rt not in catalog_ids:
                        miss.append(f"missing requireToolId: {rt} @ {oid}")

    row_ids = {r[0] for r in pack_rows if r and r[0]}
    unused_catalog = sorted(catalog_ids - used)
    used_not_in_rows = sorted(used - row_ids)
    orphan_in_rows = sorted(row_ids - used)

    print("course.models:", len(catalog_ids))
    print("used in operations:", len(used))
    print("05 sheet rows:", len(row_ids))
    print()
    print("--- CRITICAL: ops reference id not in course.models ---")
    print("count:", len(miss))
    for x in miss:
        print(" ", x)
    print()
    print("--- used in ops but missing from 05 rows ---")
    print("count:", len(used_not_in_rows))
    for x in used_not_in_rows:
        print(" ", x)
    print()
    print("--- label mismatches (op vs course.models) ---")
    print("count:", len(label_issues))
    for x in label_issues:
        print(" ", x)
    print()
    print("--- in catalog, never in ops (dead inventory) ---")
    print("count:", len(unused_catalog))
    for x in unused_catalog:
        print(f"  {x}\t{master.get(x, '')}")
    print()
    print("--- in 05 rows but never in ops ---")
    print("count:", len(orphan_in_rows))
    for x in orphan_in_rows[:30]:
        print(f"  {x}\t{master.get(x, '')}")
    if len(orphan_in_rows) > 30:
        print(f"  ... and {len(orphan_in_rows) - 30} more")


if __name__ == "__main__":
    main()