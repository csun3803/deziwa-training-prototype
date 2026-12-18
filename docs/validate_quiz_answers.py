"""浮层单选 / 阶段卷正确项须在 A–D 上尽量均匀（floor(n/4)～ceil(n/4)）。"""
from __future__ import annotations

import sys
from pathlib import Path

DOCS = Path(__file__).parent
sys.path.insert(0, str(DOCS))

from _audit_quiz_answers import (  # noqa: E402
    COURSES,
    distribution_ok,
    even_lo_hi,
    float_answers,
    fmt_abcd,
    phase_answers,
)


def check_block(label: str, items: list[tuple[str, int]]) -> bool:
    answers = [a for _, a in items]
    n = len(answers)
    lo, hi = even_lo_hi(n)
    ok = distribution_ok(answers)
    status = "OK" if ok else "FAIL"
    print(f"  {status}: {label}  n={n}  {fmt_abcd(items)}  (each {lo}–{hi})")
    return ok


def main() -> int:
    failed = False
    print("validate_quiz_answers: A–D 须尽量均匀（阶段 A 默认，非事后优化）")
    for label, ent, seeds in COURSES:
        if not ent.is_file():
            print(f"  FAIL: missing entity {ent}")
            failed = True
            continue
        if not check_block(f"{label} · 浮层", float_answers(ent)):
            failed = True
        phase = phase_answers(seeds)
        if phase and not check_block(f"{label} · 阶段卷", phase):
            failed = True
    if failed:
        print(
            "偏了：同一轮跑 docs/_rebalance_quiz_opts.py 后 build_*，"
            "再 python docs/_audit_quiz_answers.py；勿等用户点「优化」。"
        )
        return 1
    print("OK: quiz answer slots even")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
