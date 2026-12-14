"""PXZ 课 v2 编号：JW 单独流水；MD/GF/TG 共用连续流水。CC=01 年度 / 02 定锥…"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

DEV = "PXZ"
MODEL_FAMILIES = ("MD", "GF", "TG")


def v2_re(cc: str) -> re.Pattern[str]:
    return re.compile(rf"^(MD|GF|TG|JW){DEV}{cc}\d{{3}}$")


def id_in_text_re(cc: str) -> re.Pattern[str]:
    return re.compile(rf"(MD|GF|TG|JW){DEV}{cc}\d{{3}}")


LEGACY_RE = re.compile(r"^(MD|GF|TG|JW)(\d{3})$")


def course_id(family: str, cc: str, seq: int) -> str:
    if seq < 1 or seq > 999:
        raise ValueError(f"seq out of range: {seq}")
    return f"{family}{DEV}{cc}{seq:03d}"


def is_course_pipeline_id(pid: str | None, cc: str) -> bool:
    if not pid:
        return False
    return bool(v2_re(cc).match(pid)) or bool(LEGACY_RE.match(pid))


def _add_id(
    pid: str | None,
    seen: set[str],
    order_jw: list[str],
    order_models: list[str],
    cc: str,
) -> None:
    if not pid or pid in seen or not is_course_pipeline_id(pid, cc):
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
    cc: str,
) -> None:
    steps: list[dict[str, Any]] = []
    for ph in sorted(entity["phases"], key=lambda p: p["order"]):
        steps.extend(ph.get("steps", []))
    for st in steps:
        _add_id(st.get("cameraId"), seen, order_jw, order_models, cc)
        for op in sorted(st.get("operations", []), key=lambda o: o["order"]):
            _add_id(op.get("cameraId"), seen, order_jw, order_models, cc)
            _add_id(op.get("requireToolId"), seen, order_jw, order_models, cc)
            on_pass = op.get("onPass") or {}
            _add_id(on_pass.get("cameraId"), seen, order_jw, order_models, cc)
            for mid in on_pass.get("revealModelIds") or []:
                _add_id(mid, seen, order_jw, order_models, cc)
            for mid in on_pass.get("revealEquipmentIds") or []:
                _add_id(mid, seen, order_jw, order_models, cc)
            for t in op.get("targets") or []:
                _add_id(t.get("modelId"), seen, order_jw, order_models, cc)
            for d in op.get("distractors") or []:
                mid = d.get("modelId") if isinstance(d, dict) else d
                _add_id(mid, seen, order_jw, order_models, cc)


def build_step_order_mapping(entity: dict[str, Any], cc: str) -> dict[str, str]:
    seen: set[str] = set()
    order_jw: list[str] = []
    order_models: list[str] = []

    _walk_steps(entity, seen, order_jw, order_models, cc)

    course = entity["course"]
    for m in course.get("models", []):
        _add_id(m.get("modelId"), seen, order_jw, order_models, cc)
    for cam in course.get("cameras", []):
        _add_id(cam.get("cameraId"), seen, order_jw, order_models, cc)

    blob = json.dumps(entity, ensure_ascii=False)
    for m in id_in_text_re(cc).finditer(blob):
        _add_id(m.group(0), seen, order_jw, order_models, cc)
    for m in LEGACY_RE.finditer(blob):
        _add_id(m.group(0), seen, order_jw, order_models, cc)

    mapping: dict[str, str] = {}
    for seq, old in enumerate(order_jw, start=1):
        mapping[old] = course_id("JW", cc, seq)
    for seq, old in enumerate(order_models, start=1):
        mapping[old] = course_id(old[:2], cc, seq)
    return mapping


def assert_family_flows(ids: list[str], cc: str) -> None:
    jw_flows: list[int] = []
    model_flows: list[int] = []
    v2 = v2_re(cc)
    for pid in set(ids):
        if not v2.match(pid):
            continue
        if pid[5:7] != cc:
            continue
        fam = pid[:2]
        n = int(pid[-3:])
        if fam == "JW":
            jw_flows.append(n)
        elif fam in MODEL_FAMILIES:
            model_flows.append(n)
    if jw_flows:
        jw_sorted = sorted(jw_flows)
        if jw_sorted != list(range(1, len(jw_sorted) + 1)):
            raise ValueError(f"JW: expected 1..{len(jw_sorted)}, got {jw_sorted}")
    if model_flows:
        model_sorted = sorted(model_flows)
        if model_sorted != list(range(1, len(model_sorted) + 1)):
            raise ValueError(f"MD/GF/TG: expected 1..{len(model_sorted)}, got {model_sorted}")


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


def renumber_entity_file(entity_path: Path, cc: str) -> dict[str, str]:
    raw = json.loads(entity_path.read_text(encoding="utf-8"))
    mapping = build_step_order_mapping(raw, cc)
    out = apply_id_mapping(json.dumps(raw, ensure_ascii=False, indent=2), mapping)
    entity_path.write_text(
        json.dumps(json.loads(out), ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return mapping


def write_mapping_artifact(
    mapping: dict[str, str], entity_path: Path, out: Path, course_code: str, cc: str
) -> None:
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
            "family": old[:2] if LEGACY_RE.match(old) else old[:2],
            "label": labels.get(new, labels.get(old, "")),
        }
        for old, new in sorted(mapping.items(), key=sort_key)
    ]
    out.write_text(
        json.dumps({"course": course_code, "cc": cc, "mapping": rows}, ensure_ascii=False, indent=2)
        + "\n",
        encoding="utf-8",
    )