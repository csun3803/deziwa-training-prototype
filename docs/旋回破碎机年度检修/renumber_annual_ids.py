"""年度 S01–S10：遗留 MD001/JW001… 按 v2（CC=01）重排，并同步 Web / 人读稿。"""
from __future__ import annotations

import sys
from pathlib import Path

HERE = Path(__file__).parent
DOCS = HERE.parent
ROOT = DOCS.parent
if str(DOCS) not in sys.path:
    sys.path.insert(0, str(DOCS))

from pxz_course_id_v2 import apply_id_mapping, renumber_entity_file, write_mapping_artifact

CC = "01"
ENTITY = HERE / "sop-course-entity-s01-s10.json"
MAP_OUT = HERE / "annual-id-step-order-map.json"

FILES = [
    HERE / "ue_s01_s10_clips.py",
    ROOT / "web" / "src" / "data" / "pxzAnnualPack.ts",
    ROOT / "web" / "src" / "data" / "pxzPipelineIds.ts",
    ROOT / "web" / "src" / "data" / "pxzAnnual.ts",
    ROOT / "web" / "src" / "lib" / "sim-camera-view.ts",
    ROOT / "web" / "src" / "lib" / "sim-pack-pick.ts",
    ROOT / "web" / "src" / "lib" / "sim-op-engine.ts",
    ROOT / "web" / "src" / "lib" / "course-editor.ts",
    ROOT / "web" / "src" / "components" / "sim" / "CrusherModel.ts",
    ROOT / "web" / "src" / "components" / "sim" / "CrusherCanvas.tsx",
    ROOT / "web" / "src" / "pages" / "sim" / "PxzAnnualPage.tsx",
    HERE / "旋回年度检修-S01-S10-课程脚本" / "旋回年度检修-S01-S10-课程脚本文稿.md",
]


def main() -> None:
    mapping = renumber_entity_file(ENTITY, CC)
    for path in FILES:
        if not path.is_file():
            print("skip", path)
            continue
        text = path.read_text(encoding="utf-8")
        new_text = apply_id_mapping(text, mapping)
        if new_text != text:
            path.write_text(new_text, encoding="utf-8", newline="\n")
            print("updated", path.relative_to(ROOT))
    write_mapping_artifact(mapping, ENTITY, MAP_OUT, "SOP-PXZ-ANNUAL", CC)
    print("wrote", MAP_OUT.relative_to(ROOT), "rows", len(mapping))


if __name__ == "__main__":
    main()