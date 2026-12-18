"""由 pxz-concave-phase-quiz-seeds.json 生成 web/src/data/pxzConcavePhaseQuizzes.ts。"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).parent
SEEDS = HERE / "pxz-concave-phase-quiz-seeds.json"
OUT = HERE.parent.parent / "web" / "src" / "data" / "pxzConcavePhaseQuizzes.ts"


def esc(s: str) -> str:
    return s.replace("\\", "\\\\").replace('"', '\\"')


def main() -> None:
    data = json.loads(SEEDS.read_text(encoding="utf-8"))
    pass_default = data.get("passDefault", 60)
    lines = [
        'import type { TeachQuiz } from "@/types/training";',
        "",
        "function q(",
        '  id: string,',
        "  text: string,",
        "  options: string[],",
        "  a: number,",
        "  explain?: string,",
        '): TeachQuiz["questions"][number] {',
        '  return { id, q: text, type: "单选", options, a, explain };',
        "}",
        "",
        "/** 由 docs/旋回破碎机定锥衬板更换/pxz-concave-phase-quiz-seeds.json 生成；勿手改 */",
        "export const PXZ_CONCAVE_PHASE_QUIZ_SEEDS: TeachQuiz[] = [",
    ]
    for quiz in data.get("quizzes") or []:
        qid = quiz["id"]
        title = esc(quiz.get("title") or qid)
        phase_id = quiz.get("phaseId", "")
        lines.append("  {")
        lines.append(f'    id: "{qid}",')
        lines.append(f'    title: "{title}",')
        lines.append('    status: "已发布",')
        lines.append(f"    pass: {pass_default},")
        lines.append(f"    minutes: {10 if len(quiz.get('questions') or []) > 1 else 8},")
        lines.append('    kind: "paper",')
        lines.append(f'    phaseId: "{phase_id}",')
        lines.append("    questions: [")
        for qu in quiz.get("questions") or []:
            opts = ", ".join(f'"{esc(o)}"' for o in qu.get("options") or [])
            exp = qu.get("explain")
            exp_part = f', "{esc(exp)}"' if exp else ""
            lines.append(
                f'      q("{qu["id"]}", "{esc(qu.get("q") or "")}", [{opts}], {qu.get("a", 0)}{exp_part}),'
            )
        lines.append("    ],")
        lines.append("  },")
    lines.append("];")
    lines.append("")
    OUT.write_text("\n".join(lines), encoding="utf-8", newline="\n")
    print("Wrote", OUT)


if __name__ == "__main__":
    main()