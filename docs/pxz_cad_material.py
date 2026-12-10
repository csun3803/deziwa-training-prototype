"""破碎站课程 05-模型清单：从安装图纸目录解析 CAD 物料编码（G 号）。"""
from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any

_DOCS = Path(__file__).resolve().parent
_RULES_PATH = _DOCS / "pxz-model-cad-rules.json"
_LABEL_CODE_RE = re.compile(r"(G[0-9][0-9A-Za-z.\-]*P?)(?:\s|$|，|,)")


@lru_cache(maxsize=1)
def _rules() -> dict[str, Any]:
    return json.loads(_RULES_PATH.read_text(encoding="utf-8"))


def _family(model_id: str) -> str:
    if len(model_id) >= 2 and model_id[:2].isalpha():
        return model_id[:2].upper()
    return ""


def _is_generic(model_id: str, label: str) -> bool:
    rules = _rules()
    fam = _family(model_id)
    if fam in (rules.get("skipFamilyPrefixes") or []):
        return True
    if fam == rules.get("skipHandToolFamily"):
        return True
    if fam == "GF":
        for frag in rules.get("genericLabelContains") or []:
            if frag and frag in label:
                return True
    for frag in rules.get("genericLabelContains") or []:
        if frag and frag in label:
            return True
    return False


def _code_from_label_text(label: str) -> str | None:
    m = _LABEL_CODE_RE.search(label)
    if m:
        return m.group(1).rstrip("-")
    return None


def _code_from_rules(label: str) -> str | None:
    for rule in _rules().get("labelRules") or []:
        frag = rule.get("contains") or ""
        if frag and frag in label:
            return rule.get("code")
    return None


def cad_material_code(
    model_id: str,
    label: str,
    model: dict | None = None,
) -> str:
    """人读表用：通用工装/手持返回「—」；设备件返回 G 号或 JSON 覆盖。"""
    if model and model.get("cadMaterialCode"):
        return str(model["cadMaterialCode"]).strip()
    name = (label or "").strip()
    if not name:
        return "—"
    explicit = _code_from_label_text(name)
    if explicit:
        return explicit
    if _is_generic(model_id, name):
        return "—"
    matched = _code_from_rules(name)
    if matched:
        return matched
    return "—"


def cad_column_for_catalog_row(
    model_id: str,
    label: str,
    model: dict | None = None,
) -> str:
    return cad_material_code(model_id, label, model)