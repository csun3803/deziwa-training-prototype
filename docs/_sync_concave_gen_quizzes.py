"""将 entity 中浮层题 options/answer 同步回 _gen_concave_entity.py（不含 QH01）。"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
ENT = ROOT / "旋回破碎机定锥衬板更换/sop-course-entity-concave.json"
GEN = ROOT / "旋回破碎机定锥衬板更换/_gen_concave_entity.py"


def format_opts_py(name: str, opts: list[str]) -> str:
    lines = [f"{name} = ["]
    for o in opts:
        lines.append(f'    "{o}",')
    lines.append("]")
    return "\n".join(lines)


def main() -> None:
    data = json.loads(ENT.read_text(encoding="utf-8"))
    by_quiz: dict[str, tuple[list[str], int]] = {}
    for ph in data["phases"]:
        for st in ph["steps"]:
            for op in st.get("operations", []):
                if op.get("questionType") == "choice":
                    q = op["quizId"]
                    by_quiz[q] = (op["options"], int(op["answer"]))

    text = GEN.read_text(encoding="utf-8")
    for qid, (opts, ans) in by_quiz.items():
        if qid == "QH01":
            continue
        var = f"{qid}_OPTS"
        pat = rf"{re.escape(var)} = \[\s*(?:\"(?:\\.|[^\"])*\"\s*,\s*)*\"(?:\\.|[^\"])*\"\s*,?\s*\]"
        new_block = format_opts_py(var, opts)
        if not re.search(pat, text, flags=re.S):
            continue
        text = re.sub(pat, new_block, text, count=1, flags=re.S)
        pat_ans = (
            rf"(choice\s*\([\s\S]*?[\"']{re.escape(qid)}[\"'][\s\S]*?"
            rf"{re.escape(var)}[\s\S]*?\n\s*)\d+(\s*,)"
        )
        text, n = re.subn(pat_ans, rf"\g<1>{ans}\2", text, count=1)
        if n != 1:
            raise SystemExit(f"answer sync failed {qid}")

    GEN.write_text(text, encoding="utf-8")
    print("synced", len(by_quiz) - 1, "quizzes to _gen_concave_entity.py")


if __name__ == "__main__":
    main()