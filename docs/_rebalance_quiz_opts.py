"""打散浮层题/阶段卷正确项索引（0–3 轮转）。改 _gen_*_entity.py 与 phase seeds；定锥另写 entity。"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).parent


def rebalance_list(opts: list[str], ans: int, new_ans: int) -> tuple[list[str], int]:
    correct = opts[ans]
    wrong = [o for i, o in enumerate(opts) if i != ans]
    new: list[str | None] = [None] * len(opts)
    new[new_ans] = correct
    j = 0
    for i in range(len(opts)):
        if i != new_ans:
            new[i] = wrong[j]
            j += 1
    return [str(x) for x in new], new_ans


def format_opts_py(name: str, opts: list[str]) -> str:
    lines = [f"{name} = ["]
    for o in opts:
        lines.append(f'    "{o}",')
    lines.append("]")
    return "\n".join(lines)


def patch_opts_block(text: str, name: str, opts: list[str]) -> str:
    pat = rf"{re.escape(name)} = \[\s*(?:\"(?:\\.|[^\"])*\"\s*,\s*)*\"(?:\\.|[^\"])*\"\s*,?\s*\]"
    new_block = format_opts_py(name, opts)
    if not re.search(pat, text, flags=re.S):
        raise SystemExit(f"OPTS block not found: {name}")
    return re.sub(pat, new_block, text, count=1, flags=re.S)


def parse_gen_choices(gen_text: str) -> list[tuple[str, str, int]]:
    """返回 [(quizId, opts_var, answer), ...] 按 choice 出现顺序。"""
    out: list[tuple[str, str, int]] = []
    for m in re.finditer(
        r"choice\s*\([\s\S]*?[\"'](QH?\d+)[\"'][\s\S]*?(QH?\d+_OPTS)\s*,\s*(\d+)\s*,",
        gen_text,
    ):
        out.append((m.group(1), m.group(2), int(m.group(3))))
    return out


def patch_gen_answers(gen_text: str, quiz_to_ans: dict[str, int]) -> str:
    for qid, ans in quiz_to_ans.items():
        pat = (
            rf"(choice\s*\([\s\S]*?[\"']{re.escape(qid)}[\"'][\s\S]*?"
            rf"QH?\d+_OPTS\s*,\s*)\d+(\s*,)"
        )
        gen_text, n = re.subn(pat, rf"\g<1>{ans}\2", gen_text, count=1)
        if n != 1:
            raise SystemExit(f"answer patch failed for {qid}")
    return gen_text


def rebalance_gen(path: Path) -> dict[str, int]:
    text = path.read_text(encoding="utf-8")
    choices = parse_gen_choices(text)
    if not choices:
        raise SystemExit(f"no choices in {path}")
    new_answers: dict[str, int] = {}
    for i, (qid, opts_var, old_ans) in enumerate(choices):
        new_ans = i % 4
        block_pat = rf"{re.escape(opts_var)} = \[(.*?)\]"
        bm = re.search(block_pat, text, flags=re.S)
        if not bm:
            raise SystemExit(f"no {opts_var}")
        opts = re.findall(r"\"((?:\\.|[^\"])*)\"", bm.group(1))
        opts = [bytes(o, "utf-8").decode("unicode_escape") if "\\" in o else o for o in opts]
        # unescape simple - opts from file are normal unicode
        opts = re.findall(r'"([^"]*)"', bm.group(1))
        new_opts, new_ans = rebalance_list(opts, old_ans, new_ans)
        text = patch_opts_block(text, opts_var, new_opts)
        new_answers[qid] = new_ans
    text = patch_gen_answers(text, new_answers)
    path.write_text(text, encoding="utf-8")
    return new_answers


def rebalance_entity(path: Path) -> None:
    data = json.loads(path.read_text(encoding="utf-8"))
    idx = 0
    for ph in data.get("phases", []):
        for st in ph.get("steps", []):
            for op in st.get("operations", []):
                if op.get("questionType") != "choice":
                    continue
                opts = op["options"]
                old = int(op["answer"])
                new = idx % 4
                idx += 1
                new_opts, new_ans = rebalance_list(opts, old, new)
                op["options"] = new_opts
                op["answer"] = new_ans
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def rebalance_phase_seeds(path: Path) -> None:
    data = json.loads(path.read_text(encoding="utf-8"))
    idx = 0
    for quiz in data.get("quizzes", []):
        for q in quiz.get("questions", []):
            opts = q["options"]
            old = int(q["a"])
            new = idx % 4
            idx += 1
            new_opts, new_ans = rebalance_list(opts, old, new)
            q["options"] = new_opts
            q["a"] = new_ans
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def sync_qh01_in_refine(refine_path: Path, entity_path: Path) -> None:
    data = json.loads(entity_path.read_text(encoding="utf-8"))
    qh = None
    for ph in data["phases"]:
        for st in ph["steps"]:
            for op in st.get("operations", []):
                if op.get("quizId") == "QH01":
                    qh = op
                    break
    if not qh:
        return
    text = refine_path.read_text(encoding="utf-8")
    opts_str = ",\n".join(f'                            "{o}",' for o in qh["options"])
    pat = (
        r'("quizId": "QH01",[\s\S]*?"options": \[)[\s\S]*?(\],\s*\n\s*"answer": )\d+'
    )
    rep = rf'\g<1>\n{opts_str}\n                        \g<2>{qh["answer"]}'
    text2, n = re.subn(pat, rep, text, count=1)
    if n != 1:
        raise SystemExit("refine_concave_opening QH01 patch failed")
    refine_path.write_text(text2, encoding="utf-8")


def main(course: str = "all") -> None:
    want = course
    gen_courses = [
        ("beam", ROOT / "旋回破碎机横梁部更换/_gen_beam_entity.py", ROOT / "旋回破碎机横梁部更换/pxz-beam-phase-quiz-seeds.json"),
        ("shaft", ROOT / "旋回破碎机主轴部更换/_gen_shaft_entity.py", ROOT / "旋回破碎机主轴部更换/pxz-shaft-phase-quiz-seeds.json"),
        ("drive", ROOT / "旋回破碎机传动部与联轴部更换/_gen_drive_entity.py", ROOT / "旋回破碎机传动部与联轴部更换/pxz-drive-phase-quiz-seeds.json"),
        ("concave", ROOT / "旋回破碎机定锥衬板更换/_gen_concave_entity.py", None),
    ]
    for name, gen, seeds in gen_courses:
        if want not in ("all", name):
            continue
        print(f"rebalance {name} gen:", rebalance_gen(gen))
        if seeds:
            rebalance_phase_seeds(seeds)
            print(f"  phase seeds {seeds.name}")

    if want in ("all", "concave"):
        concave_ent = ROOT / "旋回破碎机定锥衬板更换/sop-course-entity-concave.json"
        rebalance_entity(concave_ent)
        print("rebalance concave entity")
        rebalance_phase_seeds(ROOT / "旋回破碎机定锥衬板更换/pxz-concave-phase-quiz-seeds.json")
        sync_qh01_in_refine(ROOT / "旋回破碎机定锥衬板更换/refine_concave_opening.py", concave_ent)
        print("synced refine_concave_opening QH01")


if __name__ == "__main__":
    import argparse

    p = argparse.ArgumentParser(description="打散浮层题/阶段卷正确项索引")
    p.add_argument(
        "--course",
        choices=["all", "beam", "shaft", "drive", "concave"],
        default="all",
    )
    main(p.parse_args().course)