"""实体 ↔ 课包校验（年度 + 定锥 + 横梁 + 主轴）。"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).parent


def main() -> int:
    scripts = [
        "validate_op_how.py",
        "validate_pack_entity.py",
        "validate_logical_model_import.py",
    ]
    failed = False
    for name in scripts:
        print(f"--- {name} ---")
        r = subprocess.run([sys.executable, str(ROOT / name)], cwd=ROOT.parent)
        if r.returncode != 0:
            failed = True
        print()
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())