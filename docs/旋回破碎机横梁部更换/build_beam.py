"""横梁部阶段 A：entity → quiz bank / pack / pipeline / 阶段卷 / 人读文档。"""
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
    run("_gen_beam_entity.py")
    run("_gen_beam_quiz_bank.py")
    run("_gen_beam_pack.py")
    run("_gen_beam_pipeline_ids.py")
    run("_gen_beam_phase_quizzes.py")
    run("export_beam_docs.py")


if __name__ == "__main__":
    main()
