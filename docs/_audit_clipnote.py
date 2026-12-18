"""Audit clipNote / vague 点后 for click OPs."""
import json
import re
from pathlib import Path

BARE_AFTER = re.compile(r"(?<![\u4e00-\u9fffA-Za-z0-9_）\)）])点后|点选后(?![\u4e00-\u9fff])")


def is_click_op(op: dict) -> bool:
    if op.get("questionType") == "choice":
        return False
    at = op.get("actionType")
    return at in ("pick", "hold_tool", "use_tool") or op.get("questionType") in (
        "scene_select",
        "scene_multi",
    )


def audit_entity(path: Path) -> list[tuple[str, str, str]]:
    data = json.loads(path.read_text(encoding="utf-8"))
    out = []
    for ph in data["phases"]:
        for st in ph["steps"]:
            for op in st["operations"]:
                if not is_click_op(op):
                    continue
                clip = (op.get("clipNote") or "").strip()
                if not clip or re.search(r"弹出|四选一|答错考核|否决 V", clip):
                    continue
                if BARE_AFTER.search(clip):
                    out.append((st["id"], op.get("id", "?"), clip))
    return out


if __name__ == "__main__":
    root = Path(__file__).resolve().parent
    for sub, name in [
        ("旋回破碎机主轴部更换", "shaft"),
        ("旋回破碎机横梁部更换", "beam"),
        ("旋回破碎机传动部与联轴部更换", "drive"),
    ]:
        ent = root / sub / f"sop-course-entity-{name}.json"
        print(f"=== {name} ===")
        rows = audit_entity(ent)
        if not rows:
            print("OK (no bare 点后)")
        for row in rows:
            print(row)