"""校验实体 JSON 每条操作的 how 与课包种子 how 一致。"""
from __future__ import annotations

import json
from pathlib import Path

import sys

DOCS = Path(__file__).parent
ANNUAL = DOCS / "旋回破碎机年度检修"
CONCAVE = DOCS / "旋回破碎机定锥衬板更换"
BEAM = DOCS / "旋回破碎机横梁部更换"
SHAFT = DOCS / "旋回破碎机主轴部更换"
DRIVE = DOCS / "旋回破碎机传动部与联轴部更换"
sys.path.insert(0, str(ANNUAL))

from export_entity_xlsx import pack_how_from_op

WEB_DATA = DOCS.parent / "web" / "src" / "data"

COURSES: list[tuple[Path, Path, str]] = [
    (ANNUAL / "sop-course-entity-s01-s10.json", WEB_DATA / "pxzAnnualPack.ts", "SOP-PXZ-ANNUAL"),
    (CONCAVE / "sop-course-entity-concave.json", WEB_DATA / "pxzConcavePack.ts", "SOP-PXZ-CONCAVE"),
    (BEAM / "sop-course-entity-beam.json", WEB_DATA / "pxzBeamPack.ts", "SOP-PXZ-BEAM"),
    (SHAFT / "sop-course-entity-shaft.json", WEB_DATA / "pxzShaftPack.ts", "SOP-PXZ-SHAFT"),
    (DRIVE / "sop-course-entity-drive.json", WEB_DATA / "pxzDrivePack.ts", "SOP-PXZ-DRIVE"),
]

OP_HOW_RE = __import__("re").compile(
    r'op\(\s*\d+\s*,\s*"[^"]*"\s*,\s*"([^"]+)"\s*,',
)


def pack_hows_by_step(pack_path: Path) -> dict[str, list[str]]:
    text = pack_path.read_text(encoding="utf-8")
    steps: dict[str, list[str]] = {}
    cur: str | None = None
    for line in text.splitlines():
        m = __import__("re").search(r'stepId:\s*"(S\d+)"', line)
        if m:
            cur = m.group(1)
            steps.setdefault(cur, [])
        if not cur:
            continue
        hm = OP_HOW_RE.search(line)
        if hm:
            steps[cur].append(hm.group(1))
    return steps


def normalize_how(how: str) -> str:
    """课包存量「场景点选题」与新建「场景多选题」同一操作类型。"""
    if how == "场景点选题":
        return "场景多选题"
    return how


def validate_course(json_path: Path, pack_path: Path, label: str) -> list[str]:
    data = json.loads(json_path.read_text(encoding="utf-8"))
    pack = pack_hows_by_step(pack_path)
    bad: list[str] = []
    for ph in data["phases"]:
        for st in ph["steps"]:
            sid = st["id"]
            ops = st.get("operations") or []
            phows = pack.get(sid, [])
            if len(phows) != len(ops):
                bad.append(f"[{label}] {sid}: pack {len(phows)} ops vs entity {len(ops)}")
            for i, op in enumerate(ops):
                want = normalize_how(pack_how_from_op(op))
                got = normalize_how(phows[i] if i < len(phows) else "?")
                if want != got:
                    bad.append(f"[{label}] {op.get('id')}: entity→{want!r} pack→{got!r}")
                if "completion" in op:
                    bad.append(f"[{label}] {op.get('id')}: remove deprecated field completion")
                if op.get("questionType") == "confirm":
                    bad.append(f"[{label}] {op.get('id')}: question/confirm removed; use action/pick + listGen/diagnosisList")
                if (
                    op.get("kind") == "action"
                    and op.get("actionType") == "pick"
                    and len(op.get("targets") or []) > 1
                ):
                    bad.append(f"[{label}] {op.get('id')}: multi-target pick use question/scene_select")
    return bad


def main() -> int:
    all_bad: list[str] = []
    for json_path, pack_path, label in COURSES:
        if not json_path.is_file() or not pack_path.is_file():
            all_bad.append(f"[{label}] missing {json_path.name} or {pack_path.name}")
            continue
        all_bad.extend(validate_course(json_path, pack_path, label))
    if all_bad:
        print("MISMATCH:")
        for line in all_bad:
            print(" ", line)
        return 1
    print(f"OK: how match for {len(COURSES)} course(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())