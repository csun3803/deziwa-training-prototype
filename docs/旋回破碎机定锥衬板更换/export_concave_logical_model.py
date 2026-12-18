"""定锥衬板：导出逻辑模型落库 JSON（+ 可选 CSV）。勿从 xlsx 转。"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "旋回破碎机定锥衬板更换-逻辑模型导入"

CMD = [
    sys.executable,
    str(HERE.parent / "export_logical_model.py"),
    "--entity",
    str(HERE / "sop-course-entity-concave.json"),
    "--phase-quiz",
    str(HERE / "pxz-concave-phase-quiz-seeds.json"),
    "--course-id",
    "pxz-concave",
    "--pack-id",
    "pxz-concave-v01",
    "--version",
    "v0.1",
    "--out",
    str(OUT),
    "--basename",
    "pxz-concave-logical-model",
    "--csv",
]


def main() -> int:
    r = subprocess.call(CMD)
    if r != 0:
        return r
    return subprocess.call(
        [sys.executable, str(HERE.parent / "validate_logical_model_import.py"), "--default-courses"]
    )


if __name__ == "__main__":
    raise SystemExit(main())