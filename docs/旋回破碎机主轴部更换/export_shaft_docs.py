"""主轴部：自 entity 生成 md/xlsx。不回写 clipId/animationId（0b：留给 UE）。"""
from __future__ import annotations

import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "旋回破碎机年度检修"))

import export_entity_xlsx as ex

ex.JSON_PATH = HERE / "sop-course-entity-shaft.json"
ex.PHASE_QUIZ_PATH = HERE / "pxz-shaft-phase-quiz-seeds.json"

OUT_DIR = HERE / "旋回破碎机主轴部更换-S01-S31-课程脚本"
ex.S01_S10_DIR = OUT_DIR
ex.XLSX_PATH = OUT_DIR / "旋回破碎机主轴部更换-课程脚本表-S01-S31.xlsx"
ex.MD_PATH = OUT_DIR / "旋回破碎机主轴部更换-课程脚本文稿-S01-S31.md"
ex.XLSX_OMIT_SHEETS = {"07-三种模式对比"}
ex.INCLUDE_USAGE_EXTRAS = True
ex.MD_OMIT_MODEL_CATALOG = True

ex.UE_CLIP_NOTES = {}
ex.clip_id_for_op = lambda oid: ""  # noqa: E731
ex.step_demo_anim = lambda sid: ""  # noqa: E731


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    data = json.loads(ex.JSON_PATH.read_text(encoding="utf-8"))
    phase_seeds = ex.load_phase_quiz_seeds()
    pack = ex.collect_rows(data, phase_seeds)
    ex.write_md(pack)
    print("Wrote", ex.MD_PATH)
    written = ex.write_xlsx(pack)
    print("Wrote", written)
    if written == ex.xlsx_alt_path(ex.XLSX_PATH):
        print("(原表被占用，请关闭 Excel 后重命名替换)")


if __name__ == "__main__":
    main()
