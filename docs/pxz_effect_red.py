"""Excel 导出：脂层 / 磨损 / 污垢等呈现词标红。

源文本在 md / JSON / 生成器里用 ⟦红字内容⟧ 标出须标红片段（可多处）。
export_entity_xlsx.effect_rich_text 读取并转为 openpyxl CellRichText。
"""
from __future__ import annotations

import re

from openpyxl.cell.rich_text import CellRichText, TextBlock
from openpyxl.cell.text import InlineFont

RED_OPEN = "⟦"
RED_CLOSE = "⟧"
EFFECT_RED = InlineFont(color="FF0000")
_MARKUP = re.compile(re.escape(RED_OPEN) + r"(.*?)" + re.escape(RED_CLOSE))


def effect_rich_text(text: str) -> str | CellRichText:
    if not text or text == "—":
        return text or "—"
    if RED_OPEN not in text:
        return text
    parts: list[str | TextBlock] = []
    pos = 0
    for m in _MARKUP.finditer(text):
        if m.start() > pos:
            parts.append(text[pos : m.start()])
        parts.append(TextBlock(EFFECT_RED, m.group(1)))
        pos = m.end()
    if pos < len(text):
        parts.append(text[pos:])
    if not parts:
        return text
    if len(parts) == 1 and not isinstance(parts[0], TextBlock):
        return text
    return CellRichText(*parts)


def strip_red_markup(text: str) -> str:
    """人读 md 等纯文本：去掉标红括号，保留字面。"""
    if RED_OPEN not in text:
        return text
    return _MARKUP.sub(r"\1", text)