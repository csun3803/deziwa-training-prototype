"""兼容入口：年度课 + 定锥衬板课文档导出。"""
from __future__ import annotations

import sys
from pathlib import Path

DOCS = Path(__file__).parent


def main() -> None:
    annual_dir = str(DOCS / "旋回破碎机年度检修")
    concave_dir = str(DOCS / "定锥衬板更换")

    sys.path.insert(0, annual_dir)
    from export_entity_xlsx import main as export_annual

    export_annual()
    print()

    # 定锥脚本会 patch 同一套 export_entity_xlsx 路径，须在年度导出完成后再导入
    if concave_dir not in sys.path:
        sys.path.insert(0, concave_dir)
    from export_concave_docs import main as export_concave

    export_concave()


if __name__ == "__main__":
    main()
