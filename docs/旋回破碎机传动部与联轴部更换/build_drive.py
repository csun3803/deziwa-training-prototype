"""传动部阶段 A：entity → pack / pipeline / 阶段卷 / 人读文档。"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent


def run(script: str) -> None:
    r = subprocess.run([sys.executable, str(HERE / script)], cwd=str(ROOT))
    if r.returncode != 0:
        raise SystemExit(r.returncode)


def main() -> None:
    run("_gen_drive_entity.py")
    run("_gen_drive_quiz_bank.py")
    run("_gen_drive_pack.py")
    run("_gen_drive_pipeline_ids.py")
    run("_gen_drive_phase_quizzes.py")
    run("export_drive_docs.py")


if __name__ == "__main__":
    main()