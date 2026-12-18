"""统计各课浮层题与阶段卷正确项索引分布。"""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).parent
N_OPTS = 4

COURSES = [
    (
        "定锥 pxz-concave",
        ROOT / "旋回破碎机定锥衬板更换/sop-course-entity-concave.json",
        ROOT / "旋回破碎机定锥衬板更换/pxz-concave-phase-quiz-seeds.json",
    ),
    (
        "横梁 pxz-beam",
        ROOT / "旋回破碎机横梁部更换/sop-course-entity-beam.json",
        ROOT / "旋回破碎机横梁部更换/pxz-beam-phase-quiz-seeds.json",
    ),
    (
        "主轴 pxz-shaft",
        ROOT / "旋回破碎机主轴部更换/sop-course-entity-shaft.json",
        ROOT / "旋回破碎机主轴部更换/pxz-shaft-phase-quiz-seeds.json",
    ),
    (
        "传动 pxz-drive",
        ROOT / "旋回破碎机传动部与联轴部更换/sop-course-entity-drive.json",
        ROOT / "旋回破碎机传动部与联轴部更换/pxz-drive-phase-quiz-seeds.json",
    ),
]


def float_answers(entity_path: Path) -> list[tuple[str, int]]:
    data = json.loads(entity_path.read_text(encoding="utf-8"))
    out: list[tuple[str, int]] = []
    for ph in data.get("phases", []):
        for st in ph.get("steps", []):
            for op in st.get("operations", []):
                if op.get("questionType") == "choice":
                    a = op.get("answer")
                    if a is not None:
                        out.append((str(op.get("quizId")), int(a)))
    return out


def phase_answers(seeds_path: Path) -> list[tuple[str, int]]:
    if not seeds_path.is_file():
        return []
    data = json.loads(seeds_path.read_text(encoding="utf-8"))
    out: list[tuple[str, int]] = []
    for quiz in data.get("quizzes", []):
        for q in quiz.get("questions", []):
            out.append((str(q.get("id")), int(q["a"])))
    return out


def even_lo_hi(n: int, n_opts: int = N_OPTS) -> tuple[int, int]:
    if n == 0:
        return 0, 0
    return n // n_opts, (n + n_opts - 1) // n_opts


def distribution_ok(answers: list[int], n_opts: int = N_OPTS) -> bool:
    n = len(answers)
    lo, hi = even_lo_hi(n, n_opts)
    dist = Counter(answers)
    return all(lo <= dist.get(i, 0) <= hi for i in range(n_opts))


def fmt_abcd(items: list[tuple[str, int]]) -> str:
    dist = Counter(a for _, a in items)
    return f"A/B/C/D={dist.get(0, 0)}/{dist.get(1, 0)}/{dist.get(2, 0)}/{dist.get(3, 0)}"


def report(name: str, items: list[tuple[str, int]]) -> None:
    print(f"=== {name}  n={len(items)}  {fmt_abcd(items)} ===")
    for qid, a in items:
        print(f"  {qid}: {chr(65 + a)} ({a})")


def main() -> None:
    for label, ent, seeds in COURSES:
        print()
        report(f"{label} · 浮层", float_answers(ent))
        phase = phase_answers(seeds)
        if phase:
            print()
            report(f"{label} · 阶段卷", phase)


if __name__ == "__main__":
    main()
