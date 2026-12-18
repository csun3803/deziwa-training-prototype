"""兼容入口：年度课 + 定锥 + 横梁 + 主轴 + 传动联轴课文档导出。"""
from __future__ import annotations

import sys
from pathlib import Path

DOCS = Path(__file__).parent


def main() -> None:
    annual_dir = str(DOCS / "旋回破碎机年度检修")
    concave_dir = str(DOCS / "旋回破碎机定锥衬板更换")

    sys.path.insert(0, annual_dir)
    from export_entity_xlsx import main as export_annual

    export_annual()
    print()

    # 定锥脚本会 patch 同一套 export_entity_xlsx 路径，须在年度导出完成后再导入
    if concave_dir not in sys.path:
        sys.path.insert(0, concave_dir)
    from export_concave_docs import main as export_concave

    export_concave()
    print()

    beam_dir = str(DOCS / "旋回破碎机横梁部更换")
    if beam_dir not in sys.path:
        sys.path.insert(0, beam_dir)
    from export_beam_docs import main as export_beam

    export_beam()
    print()

    shaft_dir = str(DOCS / "旋回破碎机主轴部更换")
    if shaft_dir not in sys.path:
        sys.path.insert(0, shaft_dir)
    from export_shaft_docs import main as export_shaft

    export_shaft()
    print()

    drive_dir = str(DOCS / "旋回破碎机传动部与联轴部更换")
    if drive_dir not in sys.path:
        sys.path.insert(0, drive_dir)
    from export_drive_docs import main as export_drive

    export_drive()


if __name__ == "__main__":
    main()
