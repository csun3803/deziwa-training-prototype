"""定锥课 v2：{族}PXZ02{流水}。JW 单独 001…；MD/GF/TG 共用一套连续流水、按步骤首次出现。"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

DEV = "PXZ"
CC = "02"
MODEL_FAMILIES = ("MD", "GF", "TG")
FAMILIES = ("JW",) + MODEL_FAMILIES
V2_RE = re.compile(r"^(MD|GF|TG|JW)PXZ02\d{3}$")
ID_IN_TEXT_RE = re.compile(r"(MD|GF|TG|JW)PXZ02\d{3}")
_LEGACY_RE = re.compile(r"\b(MD|GF|TG|JW)(1\d{2})\b")


def concave_id(family: str, seq: int) -> str:
    if seq < 1 or seq > 999:
        raise ValueError(f"seq out of range: {seq}")
    return f"{family}{DEV}{CC}{seq:03d}"


def migrate_legacy_id(old: str) -> str:
    m = _LEGACY_RE.fullmatch(old)
    if not m:
        return old
    return concave_id(m.group(1), int(m.group(2)))


def replace_legacy_text(text: str) -> str:
    return _LEGACY_RE.sub(lambda m: concave_id(m.group(1), int(m.group(2))), text)


def _add_id(
    pid: str | None,
    seen: set[str],
    order_jw: list[str],
    order_models: list[str],
) -> None:
    if not pid or pid in seen or not V2_RE.match(pid):
        return
    seen.add(pid)
    fam = pid[:2]
    if fam == "JW":
        order_jw.append(pid)
    elif fam in MODEL_FAMILIES:
        order_models.append(pid)


def _walk_steps(
    entity: dict[str, Any],
    seen: set[str],
    order_jw: list[str],
    order_models: list[str],
) -> None:
    steps: list[dict[str, Any]] = []
    for ph in sorted(entity["phases"], key=lambda p: p["order"]):
        steps.extend(ph.get("steps", []))
    for st in steps:
        _add_id(st.get("cameraId"), seen, order_jw, order_models)
        for op in sorted(st.get("operations", []), key=lambda o: o["order"]):
            _add_id(op.get("cameraId"), seen, order_jw, order_models)
            _add_id(op.get("requireToolId"), seen, order_jw, order_models)
            on_pass = op.get("onPass") or {}
            _add_id(on_pass.get("cameraId"), seen, order_jw, order_models)
            for mid in on_pass.get("revealModelIds") or []:
                _add_id(mid, seen, order_jw, order_models)
            for t in op.get("targets") or []:
                _add_id(t.get("modelId"), seen, order_jw, order_models)
            for d in op.get("distractors") or []:
                mid = d.get("modelId") if isinstance(d, dict) else d
                _add_id(mid, seen, order_jw, order_models)


def build_step_order_mapping(entity: dict[str, Any]) -> dict[str, str]:
    """旧 → 新。JW 001…；MD/GF/TG 按步骤混排共用流水 001…（全课该三位数不重复）。"""
    seen: set[str] = set()
    order_jw: list[str] = []
    order_models: list[str] = []

    _walk_steps(entity, seen, order_jw, order_models)

    course = entity["course"]
    for m in course.get("models", []):
        _add_id(m.get("modelId"), seen, order_jw, order_models)
    for cam in course.get("cameras", []):
        _add_id(cam.get("cameraId"), seen, order_jw, order_models)

    blob = json.dumps(entity, ensure_ascii=False)
    for m in ID_IN_TEXT_RE.finditer(blob):
        _add_id(m.group(0), seen, order_jw, order_models)

    mapping: dict[str, str] = {}
    for seq, old in enumerate(order_jw, start=1):
        mapping[old] = concave_id("JW", seq)
    for seq, old in enumerate(order_models, start=1):
        mapping[old] = concave_id(old[:2], seq)
    return mapping


def assert_family_flows(ids: list[str], cc: str = CC) -> None:
    """JW：001…N 连续。MD+GF+TG：三位流水全课共用 001…N、不重复（族前缀随角色）。"""
    jw_flows: list[int] = []
    model_flows: list[int] = []
    for pid in set(ids):
        if not V2_RE.match(pid) or pid[5:7] != cc:
            continue
        fam = pid[:2]
        n = int(pid[-3:])
        if fam == "JW":
            jw_flows.append(n)
        elif fam in MODEL_FAMILIES:
            model_flows.append(n)
    if jw_flows:
        if len(jw_flows) != len(set(jw_flows)):
            raise ValueError(f"JW: duplicate flow in {jw_flows}")
        jw_sorted = sorted(jw_flows)
        if jw_sorted != list(range(1, len(jw_sorted) + 1)):
            raise ValueError(f"JW: expected 1..{len(jw_sorted)}, got {jw_sorted}")
    if model_flows:
        if len(model_flows) != len(set(model_flows)):
            raise ValueError(f"MD/GF/TG pool: duplicate flow in {model_flows}")
        model_sorted = sorted(model_flows)
        if model_sorted != list(range(1, len(model_sorted) + 1)):
            raise ValueError(f"MD/GF/TG pool: expected 1..{len(model_sorted)}, got {model_sorted}")


def assert_unique_course_flow(ids: list[str], cc: str = CC) -> None:
    assert_family_flows(ids, cc)
    if len(set(ids)) != len(ids):
        raise ValueError("duplicate full modelId/cameraId")


def apply_id_mapping(text: str, mapping: dict[str, str]) -> str:
    todo = {old: new for old, new in mapping.items() if old != new}
    if not todo:
        return text
    tokens: dict[str, str] = {}
    for i, old in enumerate(sorted(todo, key=len, reverse=True)):
        tok = f"__PXID_{i:04d}__"
        tokens[tok] = todo[old]
        text = text.replace(old, tok)
    for tok, new in tokens.items():
        text = text.replace(tok, new)
    return text


def renumber_entity_file(entity_path: Path) -> dict[str, str]:
    raw = json.loads(entity_path.read_text(encoding="utf-8"))
    mapping = build_step_order_mapping(raw)
    out = apply_id_mapping(json.dumps(raw, ensure_ascii=False, indent=2), mapping)
    entity_path.write_text(
        json.dumps(json.loads(out), ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return mapping


def write_mapping_artifact(mapping: dict[str, str], entity_path: Path, out: Path) -> None:
    raw = json.loads(entity_path.read_text(encoding="utf-8"))
    labels: dict[str, str] = {}
    for m in raw["course"].get("models", []):
        labels[m["modelId"]] = m.get("label", "")
    for c in raw["course"].get("cameras", []):
        labels[c["cameraId"]] = c.get("label", "")

    def sort_key(item: tuple[str, str]) -> tuple[int, int, str]:
        _old, new = item
        pool = 0 if new.startswith("JW") else 1
        return pool, int(new[-3:]), new[:2]

    rows = [
        {
            "old": old,
            "new": new,
            "family": old[:2],
            "label": labels.get(new, labels.get(old, "")),
        }
        for old, new in sorted(mapping.items(), key=sort_key)
    ]
    out.write_text(
        json.dumps({"course": "SOP-PXZ-CONCAVE", "cc": CC, "mapping": rows}, ensure_ascii=False, indent=2)
        + "\n",
        encoding="utf-8",
    )