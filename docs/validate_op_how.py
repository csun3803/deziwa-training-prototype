"""校验实体 JSON 每条操作的 how 与课包种子 how 一致（旋回年度课）。"""
from __future__ import annotations

import json
import re
from pathlib import Path

from export_entity_xlsx import pack_how_from_op

ROOT = Path(__file__).parent
JSON_PATH = ROOT / "sop-course-entity-s01-s10.json"
PACK_TS = ROOT.parent / "web" / "src" / "data" / "pxzAnnualPack.ts"

OP_HOW_RE = re.compile(
    r'op\(\s*\d+\s*,\s*"[^"]*"\s*,\s*"([^"]+)"\s*,',
)


def pack_hows_by_step() -> dict[str, list[str]]:
    text = PACK_TS.read_text(encoding="utf-8")
    steps: dict[str, list[str]] = {}
    cur: str | None = None
    for line in text.splitlines():
        m = re.search(r'stepId:\s*"(S\d+)"', line)
        if m:
            cur = m.group(1)
            steps.setdefault(cur, [])
        if not cur:
            continue
        hm = OP_HOW_RE.search(line)
        if hm:
            steps[cur].append(hm.group(1))
    return steps


def main() -> int:
    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    pack = pack_hows_by_step()
    bad: list[str] = []
    for ph in data["phases"]:
        for st in ph["steps"]:
            sid = st["id"]
            ops = st.get("operations") or []
            phows = pack.get(sid, [])
            if len(phows) != len(ops):
                bad.append(f"{sid}: pack {len(phows)} ops vs entity {len(ops)}")
            for i, op in enumerate(ops):
                want = pack_how_from_op(op)
                got = phows[i] if i < len(phows) else "?"
                if want != got:
                    bad.append(f"{op.get('id')}: entity→{want!r} pack→{got!r}")
                if op.get("kind") == "action" and op.get("actionType") == "pick" and op.get("completion") == "all_any_order":
                    bad.append(f"{op.get('id')}: forbidden action/pick/all_any_order")
    if bad:
        print("MISMATCH:")
        for line in bad:
            print(" ", line)
        return 1
    print("OK: all ops match pack how")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())