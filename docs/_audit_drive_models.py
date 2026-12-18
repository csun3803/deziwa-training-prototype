"""传动课模型清单：操作链引用 vs course.models / PipelineIds / 05 导出。"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).parent.parent
DOCS = Path(__file__).parent
HERE = DOCS / "旋回破碎机传动部与联轴部更换"
ENT = HERE / "sop-course-entity-drive.json"
PACK = ROOT / "web/src/data/pxzDrivePack.ts"
PIPE = ROOT / "web/src/data/pxzDrivePipelineIds.ts"
XLSX_DIR = HERE / "旋回破碎机传动部更换-S01-S29-课程脚本"

sys.path.insert(0, str(DOCS / "旋回破碎机年度检修"))
from export_entity_xlsx import build_model_catalog_rows  # noqa: E402

ID_V2 = re.compile(r"^(MD|GF|TG|JW)PXZ05\d{3}$")


def collect_used(data: dict, pack_text: str) -> set[str]:
    used: set[str] = set()

    def walk(obj: object) -> None:
        if isinstance(obj, dict):
            for k, v in obj.items():
                if k in ("modelId", "requireToolId") and isinstance(v, str) and v:
                    used.add(v)
                if k == "revealModelIds" and isinstance(v, list):
                    used.update(x for x in v if isinstance(x, str))
                walk(v)
        elif isinstance(obj, list):
            for x in obj:
                walk(x)

    walk(data)
    for m in re.finditer(r'modelId:\s*"([^"]+)"', pack_text):
        used.add(m.group(1))
    for m in re.finditer(r'requireToolId:\s*"([^"]+)"', pack_text):
        used.add(m.group(1))
    return used


def main() -> int:
    data = json.loads(ENT.read_text(encoding="utf-8"))
    pack_text = PACK.read_text(encoding="utf-8")
    pipe_text = PIPE.read_text(encoding="utf-8")

    models = data.get("course", {}).get("models", [])
    catalog = {m["modelId"]: m for m in models}
    used = collect_used(data, pack_text)

    ids = [m["modelId"] for m in models]
    dups = [k for k, v in Counter(ids).items() if v > 1]

    missing_catalog = sorted(used - set(catalog))
    orphan_catalog = sorted(set(catalog) - used)

    pipe_ids = set(re.findall(r'"(?:MD|GF|TG|JW)PXZ05\d{3}"', pipe_text))
    pipe_ids = {x.strip('"') for x in pipe_ids}
    catalog_v2 = {mid for mid in catalog if ID_V2.match(mid)}
    missing_pipe = sorted(catalog_v2 - pipe_ids)
    extra_pipe = sorted(pipe_ids - catalog_v2)

    empty_scene = [
        m["modelId"]
        for m in models
        if not (m.get("sceneNote") or m.get("sceneDesc") or "").strip()
    ]
    ue_false_no_note = [
        m["modelId"]
        for m in models
        if m.get("ueAsset") is False and not (m.get("sceneNote") or "").strip()
    ]

    label_mismatch: list[tuple[str, str, str]] = []
    pack_pairs = re.findall(
        r"modelId:\s*\"([^\"]+)\".*?label:\s*\"([^\"]+)\"",
        pack_text,
        flags=re.S,
    )
    seen_pack: dict[str, str] = {}
    for mid, lab in pack_pairs:
        if mid not in seen_pack:
            seen_pack[mid] = lab
    for mid, plab in seen_pack.items():
        if mid in catalog and catalog[mid].get("label") != plab:
            label_mismatch.append((mid, catalog[mid].get("label", ""), plab))

    labels = {m["modelId"]: m.get("label", "") for m in models}
    rows_05 = build_model_catalog_rows(data["phases"], data["course"], labels)
    export_ids = {r[0] for r in rows_05 if r and r[0]}
    missing_05 = sorted(used - export_ids)
    extra_05 = sorted(export_ids - used)

    fail = False
    print("=== 传动 SOP-PXZ-DRIVE 模型清单审计 ===\n")
    print(f"course.models: {len(models)}  操作链引用 id: {len(used)}")

    if dups:
        fail = True
        print("FAIL 重复 modelId:", dups)
    if missing_catalog:
        fail = True
        print(f"FAIL 操作链有、models 无 ({len(missing_catalog)}):", missing_catalog)
    if orphan_catalog:
        print(f"WARN models 未引用 ({len(orphan_catalog)}):", orphan_catalog[:25])
        if len(orphan_catalog) > 25:
            print("  ...", len(orphan_catalog) - 25, "more")
    if missing_pipe:
        fail = True
        print(f"FAIL catalog 无 PipelineIds ({len(missing_pipe)}):", missing_pipe)
    if extra_pipe:
        print(f"NOTE PipelineIds 多于 catalog ({len(extra_pipe)}):", extra_pipe[:15])
    if label_mismatch:
        fail = True
        print("FAIL label entity≠pack:")
        for row in label_mismatch[:20]:
            print(" ", row)
    if ue_false_no_note:
        fail = True
        print("FAIL ueAsset:false 无 sceneNote:", ue_false_no_note)
    if empty_scene:
        print(f"WARN 无 sceneNote/sceneDesc ({len(empty_scene)}):", empty_scene[:15])
    if missing_05:
        fail = True
        print(f"FAIL 05 导出缺 id ({len(missing_05)}):", missing_05)
    if extra_05:
        print(f"NOTE 05 行未在操作链 ({len(extra_05)}):", extra_05[:15])

    # wrong course code PXZ02 on drive?
    wrong_code = [mid for mid in catalog if re.match(r"^(MD|GF|TG|JW)PXZ02\d{3}$", mid)]
    if wrong_code:
        fail = True
        print("FAIL 误用定锥课码 PXZ02:", wrong_code)
    wrong_other = [
        mid
        for mid in catalog
        if re.match(r"^(MD|GF|TG|JW)PXZ\d{5}$", mid) and not ID_V2.match(mid)
    ]
    if wrong_other:
        print("WARN 非 PXZ05 编号:", wrong_other[:20])

    print("\n" + ("有硬错误，见 FAIL" if fail else "无 FAIL 项；WARN/NOTE 供人工判断"))
    return 1 if fail else 0


if __name__ == "__main__":
    raise SystemExit(main())