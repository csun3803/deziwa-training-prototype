"""由 entity 浮层单选题生成 web/src/data/pxzShaftQuizBank.ts。"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).parent
ENTITY = HERE / "sop-course-entity-shaft.json"
OUT = HERE.parent.parent / "web" / "src" / "data" / "pxzShaftQuizBank.ts"


def esc(s: str) -> str:
    return s.replace("\\", "\\\\").replace('"', '\\"')


def main() -> None:
    data = json.loads(ENTITY.read_text(encoding="utf-8"))
    rows: list[tuple[str, list[str], int]] = []
    seen: set[str] = set()
    for ph in data["phases"]:
        for st in ph["steps"]:
            for op in st.get("operations") or []:
                if op.get("questionType") != "choice":
                    continue
                qid = op.get("quizId")
                if not qid or qid in seen:
                    continue
                seen.add(qid)
                rows.append((qid, list(op.get("options") or []), int(op.get("answer") or 0)))
    lines = [
        "/** 主轴部课 · 浮层单选题选项（与 entity quizId 对应；由 _gen_shaft_quiz_bank.py 生成） */",
        "export const PXZ_SHAFT_QUIZ_BANK = {",
    ]
    for qid, opts, ans in rows:
        lines.append(f"  {qid}: {{")
        lines.append("    options: [")
        for o in opts:
            lines.append(f'      "{esc(o)}",')
        lines.append("    ],")
        lines.append(f"    a: {ans},")
        lines.append("  },")
    lines.append("} as const;")
    lines.append("")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print("Wrote", OUT, len(rows), "quizzes")


if __name__ == "__main__":
    main()
