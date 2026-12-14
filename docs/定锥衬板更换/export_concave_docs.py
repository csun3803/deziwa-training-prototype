"""定锥衬板：自 entity 生成 md/xlsx。

当前课 S01–S16 写入 `定锥衬板更换-S01-S16-课程脚本/`；不覆盖 S14 归档 `定锥衬板更换-课程脚本/`。`定锥衬板更换-S01-S17-课程脚本/` 为历史目录，本脚本不再写入。
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "旋回破碎机年度检修"))

# 在 import export_entity_xlsx 前 patch 路径与 clip 模块
import export_entity_xlsx as ex
import ue_concave_clips as clips

ex.JSON_PATH = HERE / "sop-course-entity-concave.json"
ex.PHASE_QUIZ_PATH = HERE / "pxz-concave-phase-quiz-seeds.json"

MERGED_DIR = HERE / "定锥衬板更换-S01-S16-课程脚本"
LEGACY_DIR = HERE / "定锥衬板更换-课程脚本"

ex.S01_S10_DIR = MERGED_DIR
ex.XLSX_PATH = MERGED_DIR / "定锥衬板更换-课程脚本表-S01-S16.xlsx"
ex.MD_PATH = MERGED_DIR / "定锥衬板更换-课程脚本文稿-S01-S16.md"
ex.XLSX_OMIT_SHEETS = {"07-三种模式对比"}
ex.INCLUDE_USAGE_EXTRAS = True
ex.MD_OMIT_MODEL_CATALOG = True

ex.UE_CLIP_NOTES = clips.UE_CLIP_NOTES
ex.clip_id_for_op = clips.clip_id_for_op
ex.step_demo_anim = clips.step_demo_anim


def ensure_ue_animation_fields(data: dict) -> bool:
    """与 export_entity_xlsx 同逻辑，使用 concave clip 命名。"""
    changed = False
    for phase in data.get("phases") or []:
        for step in phase.get("steps") or []:
            sid = step["id"]
            aid = clips.step_demo_anim(sid)
            if step.get("animationId") != aid:
                step["animationId"] = aid
                changed = True
            for op in step.get("operations") or []:
                oid = op["id"]
                cid = clips.clip_id_for_op(oid)
                note = clips.UE_CLIP_NOTES.get(oid, "")
                if op.get("clipId") != cid:
                    op["clipId"] = cid
                    changed = True
                if note and op.get("clipNote") != note:
                    op["clipNote"] = note
                    changed = True
    return changed


def main() -> None:
    MERGED_DIR.mkdir(parents=True, exist_ok=True)
    data = json.loads(ex.JSON_PATH.read_text(encoding="utf-8"))
    if ensure_ue_animation_fields(data):
        ex.JSON_PATH.write_text(
            json.dumps(data, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print("Updated", ex.JSON_PATH, "(UE animation fields)")
    phase_seeds = ex.load_phase_quiz_seeds()
    pack = ex.collect_rows(data, phase_seeds)
    ex.write_md(pack)
    print("Wrote", ex.MD_PATH)
    try:
        ex.write_xlsx(pack)
        print("Wrote", ex.XLSX_PATH)
    except PermissionError:
        alt = ex.XLSX_PATH.with_name(ex.XLSX_PATH.stem + "-新" + ex.XLSX_PATH.suffix)
        orig = ex.XLSX_PATH
        ex.XLSX_PATH = alt
        ex.write_xlsx(pack)
        ex.XLSX_PATH = orig
        print("Wrote", alt, "(原表被占用，请关闭 Excel 后重命名替换)")
    if LEGACY_DIR.is_dir():
        print("(保留原 S14 目录不变:", LEGACY_DIR.name + ")")


if __name__ == "__main__":
    main()