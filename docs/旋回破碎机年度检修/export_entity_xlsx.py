"""从 JSON（英文字段）生成给人读的中文 md / xlsx。程序侧仍读 JSON。"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.worksheet import Worksheet

from ue_s01_s10_clips import (
    UE_CLIP_NOTES,
    clip_id_for_op,
    step_demo_anim,
)

_HERE = Path(__file__).parent
_DOCS_ROOT = _HERE.parent
if str(_DOCS_ROOT) not in sys.path:
    sys.path.insert(0, str(_DOCS_ROOT))

from pxz_cad_material import cad_column_for_catalog_row
from pxz_effect_red import effect_rich_text, strip_red_markup

HERE = _HERE


def xlsx_alt_path(path: Path) -> Path:
    return path.with_name(path.stem + "-新" + path.suffix)


def _workbook_save_permission_denied(exc: BaseException) -> bool:
    if isinstance(exc, PermissionError):
        return True
    return isinstance(exc, OSError) and getattr(exc, "errno", None) in (13, 32)


def save_workbook_to_path(wb: Workbook, path: Path) -> Path:
    """写入 path；占用时写 -新 临时表。成功写入正式表时删除既有临时版。"""
    alt = xlsx_alt_path(path)
    try:
        wb.save(path)
    except (PermissionError, OSError) as exc:
        if not _workbook_save_permission_denied(exc):
            raise
        wb.save(alt)
        return alt
    if alt.is_file():
        alt.unlink()
    return path


JSON_PATH = HERE / "sop-course-entity-s01-s10.json"
PHASE_QUIZ_PATH = HERE / "pxz-phase-quiz-seeds.json"
S01_S10_DIR = HERE / "旋回年度检修-S01-S10-课程脚本"
XLSX_PATH = S01_S10_DIR / "旋回年度检修-S01-S10-课程脚本表.xlsx"
MD_PATH = S01_S10_DIR / "旋回年度检修-S01-S10-课程脚本文稿.md"

# 导出 xlsx 时跳过的工作表名（如定锥课去掉 07-三种模式对比）
XLSX_OMIT_SHEETS: set[str] = set()

# 05-模型清单是否补「仅出现在操作链、未写入 course.models」的 modelId（少见）。
INCLUDE_USAGE_EXTRAS = True

# 人读 md 不写「## 模型清单」（模型台账只在 xlsx 05；见 sop-course-script deliverable-format.md）。
MD_OMIT_MODEL_CATALOG = True

MODEL_CATALOG_SHEET_NOTE = (
    "【范围】本表为学员在操作过程中需要交互、判分或与步骤绑定的模型（Web/UE 用 modelId 通信）。"
    "开发搭建场景时可能另加仅用于展示腔体外形、氛围、示意等的模型，一般无 pipeline 编号、不在本表。"
    "【呈现效果】磨损、污垢、脂层、油膜、防锈薄膜等表述为教学侧意图参考，非强制出模清单；"
    "落地时由模型师与 UE 按观感与性能商定：做在父件网格/材质、贴花或 UE 显隐与动画均可，"
    "与「出模/场景绑定」及 JSON modelId 一致即可。"
)

DEFAULT_UE_BIND_PURPOSE = (
    "点选/通信编号；模型师不单建该网格。"
    "UE 在已有壳体或场景几何上绑碰撞、高亮或空碰撞体，Web 点选回传同一 modelId。"
)

# 人读 md/xlsx 不写出具体机位名称；JSON 仍保留 cameraId 供 Web 切镜
DOCS_CAMERA_BLANK = True
DOC_CAMERA_PLACEHOLDER = "UE填写"
DOC_CAMERA_PLACEHOLDER_MD = "UE填写"

HEAD = Font(bold=True)
HEAD_FILL = PatternFill("solid", fgColor="D6E3F0")
WRAP = Alignment(wrap_text=True, vertical="top")

# —— 中文展示；JSON / 代码仍用左侧英文 ——
ACTION_ZH = {
    "pick": "场景点选",
    "hold_tool": "拿起工具",
    "use_tool": "持工具点选",
}
QUESTION_ZH = {
    "choice": "浮层单选",
    "judge": "判断题",
    "scene_select": "场景点选",
}
CAMERA_ZH = {
    "cam.tools": "工装区",
    "cam.safety": "控制室侧",
    "cam.electrical": "高压柜",
    "cam.local": "就地盘",
    "cam.hydraulic": "液压站",
    "cam.lube": "润滑与气源",
    "cam.overview": "厂区全景",
    "cam.hopper": "受料斗 / 腔上",
    "cam.dump": "出料仓",
    "JW001": "工装区",
    "JW002": "控制室侧",
    "JW003": "高压柜",
    "JW004": "就地盘",
    "JW005": "液压站",
    "JW006": "润滑与气源",
    "JW007": "厂区全景",
    "JW008": "受料斗 / 腔上",
    "JW009": "出料仓",
}
CLIP_ZH = {
    "clip.hyd-gauge-zero": "泵站压力表回零",
    "clip.acc-gauge-zero": "蓄能器压力表回零",
    "clip.barrier-drop": "警示牌落下",
    "clip.hopper-clear": "受料斗清料",
    "clip.cavity-clear": "破碎腔清料",
    "clip.arm-ore-clear": "臂衬板料仓凿除",
    "clip.dump-clear": "出料仓清料",
    "clip.belt-lock": "皮带锁定销插入",
}
PROP_ZH = {
    "showToolsPallet": "显示工装托盘",
    "showIsoTools": "显示隔离工具台",
}
STATE_ZH = {"hoisted": "悬空", "exposed": "露出"}
CHECKLIST_STYLE_ZH = {"named": "逐项名称", "progress": "仅进度", "off": "不显示"}

# 中文列名 → JSON 英文字段（对照表）
FIELD_MAP: list[tuple[str, str, str, str]] = [
    ("结构版本", "schemaVersion", "JSON 根版本号", "文件"),
    ("编号", "id", "课程 / 阶段 / 步骤 / 操作 / 题目编号", "通用"),
    ("名称", "title", "显示标题", "课程/阶段/步骤"),
    ("顺序", "order", "同层排序", "通用"),
    ("设备型号", "device", "适用设备", "课程"),
    ("备注", "notes", "课程说明", "课程"),
    ("阶段随堂测", "quizzes", "阶段结束后小结题；非步骤内浮层单选题", "阶段"),
    ("手册位置", "manualRef", "PSZ2000-B 检修手册章节/表/控制点", "步骤"),
    ("风险提示", "risk", "每步一条", "步骤"),
    ("点选清单", "checkList", "右栏：标题固定点选清单；demo/practice（named/progress/off）；条目来自操作 targets", "步骤"),
    ("演示动画", "animationId", "演示模式整步成片/时间轴", "步骤"),
    ("默认机位", "cameraId", "进入本步三维视角；人读 md/xlsx 写 UE填写", "步骤"),
    ("场景布置", "sceneProps", "本步场景显隐（工装托盘等）", "步骤"),
    (
        "操作类型",
        "how（课包）",
        "场景点选 / 场景多选题 / 拿起工具 / 持工具点选 / 浮层单选（与 Web 管理端一致；JSON 仍为 kind + actionType/questionType）",
        "操作",
    ),
    ("操作名称", "doneLabel", "本条操作的名称；右栏「已完成」亦用此文案", "操作"),
    ("提示", "prompt", "学员短提示；演示/练习/考核右栏展示", "操作"),
    ("题干", "stem", "浮层单选题的题目文字", "题目"),
    ("诊断清单", "diagnosisList", "场景点选 listGen 后只读浮层条目", "操作"),
    ("确认按钮", "confirmLabel", "诊断浮层主按钮文案（场景点选）", "操作"),
    ("UI 归属", "uiOwner", "如 ue：该步浮层由 UE 实现", "操作"),
    ("题目编号", "quizId", "如 Q01，可与操作编号不同", "题目"),
    ("选项", "options", "A/B/C/D 文案", "题目"),
    ("正确答案", "answer", "程序里从 0 计，0 = A", "题目"),
    ("解析", "explain", "答错时练习模式展示", "题目"),
    ("是否否决", "veto", "浮层单选：布尔，true=否决题", "题目"),
    ("正选", "targets", "必须点到的对象", "操作"),
    ("干扰项", "distractors", "点错扣分、不计入完成", "操作"),
    ("名称（对象）", "label", "悬停与编辑用中文名", "目标"),
    ("模型编号", "modelId", "三维可点对象 ID，仅程序绑定", "目标"),
    ("须持工具", "requireToolId", "持工具点选前须已拿起", "操作"),
    ("动画片段", "clipId", "操作通过时播放；UE 资源名与字段值一致", "操作"),
    ("动画说明", "clipNote", "仅 UE/程序；非学员操作指引", "操作"),
]

ENUM_MAP: list[tuple[str, str, str]] = [
    ("场景点选", "action+pick", "操作类型（课包 how）"),
    ("场景多选题", "question+scene_select", "操作类型（课包 how）"),
    ("拿起工具", "action+hold_tool", "操作类型（课包 how）"),
    ("持工具点选", "action+use_tool", "操作类型（课包 how）"),
    ("浮层单选", "question+choice|judge", "操作类型（课包 how）"),
    ("工装区", "cam.tools", "机位"),
    ("控制室侧", "cam.safety", "机位"),
    ("高压柜", "cam.electrical", "机位"),
    ("就地盘", "cam.local", "机位"),
    ("液压站", "cam.hydraulic", "机位"),
    ("润滑与气源", "cam.lube", "机位"),
    ("厂区全景", "cam.overview", "机位"),
    ("受料斗 / 腔上", "cam.hopper", "机位"),
    ("出料仓", "cam.dump", "机位"),
    ("悬空", "hoisted", "onPass.revealState"),
    ("露出", "exposed", "onPass.revealState"),
    ("泵站压力表回零", "clip.hyd-gauge-zero", "动画片段"),
    ("蓄能器压力表回零", "clip.acc-gauge-zero", "动画片段"),
    ("警示牌落下", "clip.barrier-drop", "动画片段"),
    ("受料斗清料", "clip.hopper-clear", "动画片段"),
    ("破碎腔清料", "clip.cavity-clear", "动画片段"),
    ("臂衬板料仓凿除", "clip.arm-ore-clear", "动画片段"),
    ("出料仓清料", "clip.dump-clear", "动画片段"),
    ("皮带锁定销插入", "clip.belt-lock", "动画片段"),
    ("显示工装托盘", "showToolsPallet", "场景布置"),
    ("显示隔离工具台", "showIsoTools", "场景布置"),
]


def zh(mapping: dict[str, str], key: str | None, empty: str = "—") -> str:
    if not key:
        return empty
    return mapping.get(key, key)


def pack_how_from_op(op: dict) -> str:
    """与 web SIM_HOW / 课包 how 一致（五种主口径）"""
    if op.get("kind") == "question":
        qt = op.get("questionType")
        if qt == "scene_select":
            return "场景多选题"
        if qt in ("choice", "judge"):
            return "浮层单选"
        return zh(QUESTION_ZH, qt)
    return zh(ACTION_ZH, op.get("actionType"))


def op_type_zh(op: dict) -> str:
    return pack_how_from_op(op)


def camera_zh(key: str | None) -> str:
    return zh(CAMERA_ZH, key)


def clip_zh(key: str | None, op_id: str | None = None) -> str:
    if op_id and op_id in UE_CLIP_NOTES:
        return UE_CLIP_NOTES[op_id]
    return zh(CLIP_ZH, key)


def clip_note_for(op: dict) -> str:
    if op.get("clipNote"):
        return op["clipNote"]
    if op.get("id") in UE_CLIP_NOTES:
        return UE_CLIP_NOTES[op["id"]]
    return "—"


def bind_models(op: dict) -> str:
    ids: list[str] = []
    for t in op.get("targets") or []:
        mid = t.get("modelId")
        if mid:
            ids.append(mid)
    return "、".join(ids) if ids else "—"


def ensure_ue_animation_fields(data: dict) -> bool:
    """补全每步 animationId、每操作 clipId/clipNote，供 UE 与导出。"""
    changed = False
    conv = data.setdefault("conventions", {})
    ue_block = {
        "stepDemo": "JSON.animationId；UE 整步演示，资产名与字段值一致",
        "opClip": "JSON.clipId；操作判定通过时播放，资产名与字段值一致",
        "clipNote": "给人与 UE 团队的中文反馈说明",
        "modelBind": "targets[].modelId → 场景 Actor / 组件 Tag",
        "onPass": "clip 结束后执行 onPass（显隐、切镜、revealState）",
    }
    if conv.get("ueAnimation") != ue_block:
        conv["ueAnimation"] = ue_block
        changed = True
    if conv.get("animationId") != "步骤 animationId；操作 clipId（见 ueAnimation）":
        conv["animationId"] = "步骤 animationId；操作 clipId（见 ueAnimation）"
        changed = True

    for phase in data.get("phases") or []:
        for step in phase.get("steps") or []:
            sid = step["id"]
            aid = step_demo_anim(sid)
            if step.get("animationId") != aid:
                step["animationId"] = aid
                changed = True
            for op in step.get("operations") or []:
                oid = op["id"]
                cid = clip_id_for_op(oid)
                note = UE_CLIP_NOTES.get(oid, "")
                if op.get("clipId") != cid:
                    op["clipId"] = cid
                    changed = True
                if note and op.get("clipNote") != note:
                    op["clipNote"] = note
                    changed = True
                if "ueAnimType" in op:
                    del op["ueAnimType"]
                    changed = True
    if "ueAnimType" in conv.get("ueAnimation", {}):
        del conv["ueAnimation"]["ueAnimType"]
        changed = True
    return changed


def props_zh(props: dict | None) -> str:
    if not props:
        return "—"
    parts = []
    for k, v in props.items():
        name = PROP_ZH.get(k, k)
        if v is True:
            parts.append(name)
        elif v is False:
            parts.append(f"不{name}")
        else:
            parts.append(f"{name}={v}")
    return "、".join(parts)


def anim_zh(step: dict) -> str:
    aid = step.get("animationId")
    if not aid:
        return "—"
    return f"{step.get('id', '')} 整步演示"


def join_labels(items: list | None) -> str:
    if not items:
        return "—"
    return "、".join(t.get("label") or t.get("modelId") or "" for t in items)


def style_header(ws: Worksheet, n: int, last_row: int) -> None:
    for c in range(1, n + 1):
        ws.cell(1, c).font = HEAD
        ws.cell(1, c).fill = HEAD_FILL
    ws.freeze_panes = "A2"
    ws.row_dimensions[1].height = 22
    if last_row >= 2 and n >= 1:
        ws.auto_filter.ref = f"A1:{get_column_letter(n)}{last_row}"


def autosize(ws: Worksheet, max_w: int = 48) -> None:
    for col in ws.columns:
        letter = get_column_letter(col[0].column)
        width = 8
        for cell in col:
            if cell.value is None:
                continue
            for line in str(cell.value).split("\n"):
                # 中文略宽
                est = sum(2 if ord(ch) > 127 else 1 for ch in line) + 2
                width = min(max_w, max(width, est))
            cell.alignment = WRAP
        ws.column_dimensions[letter].width = width


def write_sheet(wb: Workbook, name: str, headers: list[str], rows: list[list]) -> None:
    ws = wb.create_sheet(name)
    for i, hdr in enumerate(headers, 1):
        ws.cell(1, i, hdr)
    for r, row in enumerate(rows, 2):
        for c, v in enumerate(row, 1):
            raw = v if v not in (None, "") else "—"
            ws.cell(r, c, raw)
    last_row = max(1, 1 + len(rows))
    style_header(ws, len(headers), last_row)
    autosize(ws)


def write_sheet_model_catalog(
    wb: Workbook, headers: list[str], rows: list[list], note: str = MODEL_CATALOG_SHEET_NOTE
) -> None:
    """05-模型清单：表首说明范围（与 00-说明「模型清单」项一致）。"""
    ws = wb.create_sheet("05-模型清单")
    ncol = max(len(headers), 1)
    ws.merge_cells(start_row=1, start_column=1, end_row=2, end_column=ncol)
    cell = ws.cell(1, 1, note)
    cell.alignment = WRAP
    cell.font = Font(size=10)
    hdr_row = 4
    for i, hdr in enumerate(headers, 1):
        ws.cell(hdr_row, i, hdr)
    purpose_col = 4  # 作用或呈现效果
    for r, row in enumerate(rows, hdr_row + 1):
        for c, v in enumerate(row, 1):
            raw = v if v not in (None, "") else "—"
            ws.cell(r, c, effect_rich_text(str(raw)) if c == purpose_col else raw)
    last_row = hdr_row + max(len(rows), 0)
    for c in range(1, ncol + 1):
        ws.cell(hdr_row, c).font = HEAD
        ws.cell(hdr_row, c).fill = HEAD_FILL
    ws.row_dimensions[hdr_row].height = 22
    # 冻结表头行 + 前两列（模型编号、模型名称）
    ws.freeze_panes = f"C{hdr_row + 1}"
    if last_row > hdr_row and ncol >= 1:
        ws.auto_filter.ref = f"A{hdr_row}:{get_column_letter(ncol)}{last_row}"
    autosize(ws, max_w=72)
    ws.column_dimensions[get_column_letter(1)].width = 14


SECTION_FONT = Font(bold=True, size=11)
SECTION_FILL = PatternFill("solid", fgColor="E8EEF4")


def _style_info_header_row(ws: Worksheet, row: int, ncol: int) -> None:
    for c in range(1, ncol + 1):
        ws.cell(row, c).font = HEAD
        ws.cell(row, c).fill = HEAD_FILL
    ws.row_dimensions[row].height = 22


def write_sheet00_guide(wb: Workbook, course: dict) -> None:
    """00-说明：使用说明 + 五种操作类型 + 三种模式对比（与 07 表一致）。"""
    ws = wb.create_sheet("00-说明")
    row = 1

    ws.cell(row, 1, "项")
    ws.cell(row, 2, "说明")
    _style_info_header_row(ws, row, 2)
    row += 1
    for item in build_workbook_info_rows(course):
        ws.cell(row, 1, item[0])
        ws.cell(row, 2, item[1] if len(item) > 1 else "")
        row += 1

    row += 1
    ws.cell(row, 1, "【操作类型】与 Web 管理端、课包 how 一致（五种）")
    ws.cell(row, 1).font = SECTION_FONT
    ws.cell(row, 1).fill = SECTION_FILL
    row += 1
    op_headers = ["操作类型", "说明"]
    for c, hdr in enumerate(op_headers, 1):
        ws.cell(row, c, hdr)
    _style_info_header_row(ws, row, len(op_headers))
    row += 1
    for guide in build_op_type_guide_rows():
        for c, val in enumerate(guide, 1):
            ws.cell(row, c, val)
        row += 1

    row += 1
    ws.cell(
        row,
        1,
        "【三种模式】演示学习 / 自主练习 / 考核；步骤与操作链共用同一份实体，差别在呈现与评分",
    )
    ws.cell(row, 1).font = SECTION_FONT
    ws.cell(row, 1).fill = SECTION_FILL
    row += 1
    mode_headers = ["维度", "演示学习", "自主练习", "考核"]
    for c, hdr in enumerate(mode_headers, 1):
        ws.cell(row, c, hdr)
    _style_info_header_row(ws, row, len(mode_headers))
    row += 1
    for mode_row in build_three_modes_rows():
        for c, val in enumerate(mode_row, 1):
            ws.cell(row, c, val)
        row += 1

    ws.freeze_panes = "A2"
    autosize(ws, max_w=72)


def md_table(headers: list[str], rows: list[list]) -> str:
    def cell(v) -> str:
        s = "—" if v in (None, "") else str(v)
        return s.replace("|", "\\|").replace("\n", "<br>")

    lines = [
        "| " + " | ".join(headers) + " |",
        "|" + "|".join("---" for _ in headers) + "|",
    ]
    for row in rows:
        lines.append("| " + " | ".join(cell(c) for c in row) + " |")
    return "\n".join(lines)


# 仅「通过后出现」、本步不点选的对象
REVEAL_LABEL_ZH = {
    "obj-lift-lug": "横梁臂吊耳",
}


def catalog_labels(course: dict) -> dict[str, str]:
    """course.models 为对象中文名真源；操作 targets 的 label 应与此一致。"""
    labels: dict[str, str] = dict(REVEAL_LABEL_ZH)
    for m in course.get("models") or []:
        mid = m.get("modelId")
        if mid:
            labels[mid] = m.get("label") or mid
    return labels


def target_display_label(t: dict, catalog: dict[str, str]) -> str:
    mid = t.get("modelId") or ""
    lbl = (t.get("label") or "").strip()
    if lbl and lbl != mid:
        return lbl
    return catalog.get(mid, lbl or mid)


def index_labels(phases: list, course: dict | None = None) -> dict[str, str]:
    labels = catalog_labels(course or {})
    for phase in phases:
        for step in phase.get("steps") or []:
            for op in step.get("operations") or []:
                for t in (op.get("targets") or []) + (op.get("distractors") or []):
                    mid = t.get("modelId")
                    if mid:
                        lbl = t.get("label") or ""
                        if lbl and lbl != mid:
                            labels[mid] = lbl
    return labels


def collect_model_scene_usage(phases: list) -> dict[str, str]:
    """按 modelId 汇总出现于哪些步骤（给人读 05-模型清单「场景说明」）。"""
    buckets: dict[str, list[str]] = {}

    def add(mid: str | None, note: str) -> None:
        if not mid or not note:
            return
        if note not in buckets.setdefault(mid, []):
            buckets[mid].append(note)

    def tag(sid: str, stitle: str, done: str, kind: str) -> str:
        base = f"{sid} {stitle}".strip()
        action = (done or "").strip()
        if action:
            return f"{base} · {action}（{kind}）"
        return f"{base}（{kind}）"

    for phase in phases:
        for step in phase.get("steps") or []:
            sid = step.get("id") or ""
            stitle = step.get("title") or ""
            for op in step.get("operations") or []:
                done = op.get("doneLabel") or ""
                how = op.get("actionType") or op.get("questionType") or ""
                for t in op.get("targets") or []:
                    if how == "hold_tool":
                        kind = "点选后离台持有"
                    elif how == "use_tool":
                        kind = "持工具点选"
                    elif how == "scene_select":
                        kind = "多选点选"
                    else:
                        kind = "点选"
                    add(t.get("modelId"), tag(sid, stitle, done, kind))
                for t in op.get("distractors") or []:
                    add(t.get("modelId"), tag(sid, stitle, done, "干扰"))
                req = op.get("requireToolId")
                if req:
                    add(req, tag(sid, stitle, done, "须持工具"))
                for mid in (op.get("onPass") or {}).get("revealModelIds") or []:
                    add(mid, tag(sid, stitle, done, "答对后出现"))
    return {mid: "；".join(v) for mid, v in buckets.items()}


def model_purpose_text(model: dict | None) -> str:
    """JSON sceneNote / sceneDesc：该模型的作用或三维须呈现的效果。"""
    if not model:
        return "—"
    sn = (model.get("sceneNote") or model.get("sceneDesc") or "").strip()
    return sn or "—"


def model_delivery_role(model: dict | None, in_usage: bool) -> str:
    """05 表「出模/场景绑定」：模型师网格交付 vs UE 在场景内绑定热区/逻辑体。"""
    if model is not None and model.get("ueAsset") is False:
        return "UE场景绑定（不单建网格）"
    if model is not None:
        return "模型师出模"
    if in_usage:
        return "UE场景绑定（不单建网格）"
    return "—"


def build_model_catalog_rows(
    phases: list, course: dict, labels: dict[str, str]
) -> list[list]:
    """05：课内全部 modelId（出模件 + 点选热区/工况逻辑体）；Web/UE 通信统一用 modelId。"""
    usage = collect_model_scene_usage(phases)
    by_id: dict[str, dict] = {}
    for m in course.get("models") or []:
        mid = m.get("modelId")
        if mid and mid not in by_id:
            by_id[mid] = m

    def row_for(mid: str, model: dict | None, name: str) -> list:
        in_usage = mid in usage
        role = model_delivery_role(model, in_usage)
        purpose = model_purpose_text(model)
        if purpose == "—" and role.startswith("UE"):
            purpose = DEFAULT_UE_BIND_PURPOSE
        usage_txt = usage.get(mid) or "—"
        explain = ((model or {}).get("sceneExplain") or "").strip()
        if explain:
            scene = f"{usage_txt}。{explain}" if usage_txt != "—" else explain
        else:
            scene = usage_txt
        return [
            mid,
            name,
            cad_column_for_catalog_row(mid, name, model),
            purpose,
            scene,
            role,
        ]

    rows: list[list] = []
    seen: set[str] = set()
    for m in course.get("models") or []:
        mid = m.get("modelId")
        if not mid or mid in seen:
            continue
        if mid not in usage:
            continue
        seen.add(mid)
        name = (m.get("label") or labels.get(mid) or mid).strip()
        rows.append(row_for(mid, m, name))

    if INCLUDE_USAGE_EXTRAS:
        extras = sorted(set(usage.keys()) - seen)
        for mid in extras:
            if mid in seen:
                continue
            m = by_id.get(mid)
            seen.add(mid)
            name = (m.get("label") if m else None) or labels.get(mid, mid)
            rows.append(row_for(mid, m, name))

    rows.sort(key=lambda r: r[0])
    return rows


def names_of(ids: list | None, labels: dict[str, str]) -> str:
    if not ids:
        return "—"
    return "、".join(labels.get(i, i) for i in ids)


def bind_zh(op: dict) -> str:
    if op.get("quizId"):
        return op["quizId"]
    return join_labels(op.get("targets"))


def veto_zh(op: dict) -> str:
    v = op.get("veto")
    if v is True or (isinstance(v, str) and v.strip()):
        return "是"
    return "无"


def prompt_zh(op: dict) -> str:
    if op.get("questionType") == "choice":
        return "—"
    return op.get("prompt") or "—"


def stem_zh(op: dict) -> str:
    if op.get("questionType") == "choice":
        return op.get("stem") or op.get("prompt") or "—"
    return "—"


def extra_zh(op: dict, step: dict, labels: dict[str, str]) -> str:
    bits: list[str] = []
    if op.get("distractors"):
        bits.append(f"勿点 {join_labels(op.get('distractors'))}")
    req = op.get("requireToolId")
    if req:
        bits.append(f"须先拿起 {labels.get(req, req)}")
    if op.get("veto"):
        bits.append("否决题")
    on_pass = op.get("onPass") or {}
    if not DOCS_CAMERA_BLANK:
        if op.get("cameraId") and op.get("cameraId") != step.get("cameraId"):
            bits.append(f"切到{camera_zh(op.get('cameraId'))}")
    if on_pass.get("revealModelIds"):
        bits.append(f"通过后出现 {names_of(on_pass.get('revealModelIds'), labels)}")
    if not DOCS_CAMERA_BLANK and on_pass.get("cameraId"):
        bits.append(f"通过后机位 {camera_zh(on_pass.get('cameraId'))}")
    if on_pass.get("revealState"):
        bits.append(zh(STATE_ZH, on_pass.get("revealState")))
    return "；".join(bits) if bits else "—"


def check_list_zh(step: dict) -> str:
    cl = step.get("checkList")
    if not cl:
        return "—"
    title = cl.get("title") or "点选清单"
    demo = zh(CHECKLIST_STYLE_ZH, cl.get("demo"), "—")
    practice = zh(CHECKLIST_STYLE_ZH, cl.get("practice"), "—")
    return f"{title}；演示 {demo}；练习/考核 {practice}"


def step_info_rows(step: dict) -> list[list]:
    rows = [
        ["手册位置", step.get("manualRef") or "—"],
        ["风险提示", step.get("risk", "")],
        ["点选清单", check_list_zh(step)],
        ["步骤演示动画", step.get("animationId") or step_demo_anim(step["id"])],
        ["演示说明", anim_zh(step)],
        [
            "默认机位",
            DOC_CAMERA_PLACEHOLDER_MD
            if DOCS_CAMERA_BLANK
            else (camera_zh(step.get("cameraId")) or "—"),
        ],
    ]
    layout = props_zh(step.get("sceneProps"))
    if layout != "—":
        rows.append(["场景布置", layout])
    return rows


def load_phase_quiz_seeds() -> dict:
    if not PHASE_QUIZ_PATH.is_file():
        return {"quizzes": []}
    return json.loads(PHASE_QUIZ_PATH.read_text(encoding="utf-8"))


def phase_quiz_map(seeds: dict) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for quiz in seeds.get("quizzes") or []:
        pid = quiz.get("phaseId")
        if pid:
            out[pid] = quiz
    return out


def build_phase_quiz_rows(seeds: dict) -> list[list]:
    rows: list[list] = []
    for quiz in seeds.get("quizzes") or []:
        for item in quiz.get("questions") or []:
            opts = item.get("options") or []
            ans = int(item.get("a", 0))
            rows.append(
                [
                    quiz.get("id"),
                    quiz.get("phaseId"),
                    quiz.get("title"),
                    item.get("id"),
                    item.get("q"),
                    opts[0] if len(opts) > 0 else "",
                    opts[1] if len(opts) > 1 else "",
                    opts[2] if len(opts) > 2 else "",
                    opts[3] if len(opts) > 3 else "",
                    chr(65 + ans) if 0 <= ans < 26 else ans,
                    item.get("explain") or "",
                ]
            )
    return rows


def write_phase_quiz_md(quiz: dict) -> list[str]:
    lines: list[str] = ["", f"### {quiz.get('title') or quiz.get('id')}", ""]
    for item in quiz.get("questions") or []:
        qid = item.get("id") or ""
        lines.append(f"**{qid}**  {item.get('q') or ''}")
        ans = int(item.get("a", 0))
        for i, text in enumerate(item.get("options") or []):
            mark = "　**正确**" if i == ans else ""
            lines.append(f"- {chr(65 + i)} {text}{mark}")
        if item.get("explain"):
            lines.append(f"- 解析：{item.get('explain')}")
        lines.append("")
    return lines


def collect_rows(data: dict, phase_seeds: dict | None = None) -> dict:
    course = data["course"]
    phases = data["phases"]
    catalog = catalog_labels(course)
    labels = index_labels(phases, course)

    phase_rows = []
    step_rows = []
    op_rows = []
    ue_anim_rows = []
    quiz_rows = []

    for phase in phases:
        quizzes = phase.get("quizzes") or []
        qcell = "无"
        if quizzes:
            names = []
            for item in quizzes:
                if isinstance(item, dict):
                    names.append(item.get("title") or item.get("id") or "")
                else:
                    names.append(str(item))
            qcell = "、".join([n for n in names if n]) or f"{len(quizzes)} 套"
        phase_rows.append(
            [
                phase["id"],
                phase["title"],
                phase["order"],
                qcell,
                len(phase.get("steps") or []),
            ]
        )
        for step in phase.get("steps") or []:
            step_anim = step.get("animationId") or step_demo_anim(step["id"])
            step_rows.append(
                [
                    phase["id"],
                    phase["title"],
                    step["id"],
                    step["title"],
                    step["order"],
                    step.get("manualRef") or "—",
                    step.get("risk", ""),
                    step_anim,
                    anim_zh(step),
                    props_zh(step.get("sceneProps")),
                    len(step.get("operations") or []),
                ]
            )
            for op in step.get("operations") or []:
                req = op.get("requireToolId")
                extra = extra_zh(op, step, labels)
                op_rows.append(
                    [
                        phase["title"],
                        f"{step['id']} {step['title']}",
                        op.get("id"),
                        op.get("doneLabel") or "—",
                        op.get("order"),
                        op_type_zh(op),
                        clip_note_for(op),
                        op.get("guide") or "—",
                        prompt_zh(op),
                        stem_zh(op),
                        join_labels(op.get("targets")),
                        join_labels(op.get("distractors")) if op.get("distractors") else "—",
                        op.get("quizId") or "—",
                        labels.get(req, req) if req else "—",
                        op.get("clipId") or clip_id_for_op(op.get("id", "")),
                        veto_zh(op),
                        extra,
                    ]
                )
                ue_anim_rows.append(
                    [
                        step["id"],
                        step_anim,
                        op.get("id"),
                        op.get("doneLabel") or "—",
                        op.get("clipId") or clip_id_for_op(op.get("id", "")),
                        bind_models(op),
                        clip_note_for(op),
                    ]
                )
                if op.get("questionType") == "choice":
                    opts = op.get("options") or []
                    ans = op.get("answer", 0)
                    quiz_rows.append(
                        [
                            op.get("quizId") or op.get("id"),
                            f"{step['id']} {step['title']}",
                            op.get("id"),
                            "浮层单选",
                            stem_zh(op) if stem_zh(op) != "—" else op.get("prompt", ""),
                            opts[0] if len(opts) > 0 else "",
                            opts[1] if len(opts) > 1 else "",
                            opts[2] if len(opts) > 2 else "",
                            opts[3] if len(opts) > 3 else "",
                            chr(65 + int(ans)) if isinstance(ans, int) else ans,
                            op.get("explain", ""),
                            veto_zh(op),
                        ]
                    )

    phase_quiz_rows = build_phase_quiz_rows(phase_seeds or {})
    target_rows = build_model_catalog_rows(phases, course, labels)

    return {
        "course": course,
        "phases": phases,
        "catalog": catalog,
        "labels": labels,
        "phase_rows": phase_rows,
        "step_rows": step_rows,
        "op_rows": op_rows,
        "ue_anim_rows": ue_anim_rows,
        "target_rows": target_rows,
        "quiz_rows": quiz_rows,
        "phase_quiz_rows": phase_quiz_rows,
        "phase_quiz_map": phase_quiz_map(phase_seeds or {}),
    }


def build_workbook_info_rows(course: dict) -> list[list[str]]:
    omit07 = "07-三种模式对比" in XLSX_OMIT_SHEETS
    if omit07:
        sheet_line = (
            "00说明→01课程→02阶段→03步骤→04操作→05模型清单→06选择题→"
            "07阶段随堂测（有卷时）→08UE动画"
        )
        modes_hint = "本页下文「三种模式」表（不单独建 07-三种模式对比 工作表）"
    else:
        sheet_line = (
            "00说明→01课程→02阶段→03步骤→04操作→05模型清单→06选择题→07三种模式→"
            "08阶段随堂测（有卷时）→09UE动画"
        )
        modes_hint = "本页下文「三种模式」表；亦可筛 07-三种模式对比（内容相同）"
    return [
        ["给谁看", "教研 / 脚本编辑 / UE。程序与 Web 读 JSON、课包，不读本表。"],
        ["层级", "课程 → 阶段 → 步骤 → 操作"],
        ["同源 JSON", JSON_PATH.name],
        [
            "机位",
            "本工作簿不设机位列。三维默认机位与过场由 UE 填写；程序读 JSON 字段 cameraId，Web 按步切镜。人读文稿 md 步骤表「默认机位」亦仅标注 UE填写。",
        ],
        ["操作类型", "04-操作 单列五种 how，不再分「类型」「做法」；与 Web 管理端下拉一致"],
        [
            "模型清单",
            "见 05-模型清单：**学员操作过程中**需要交互、判分或与步骤绑定的 modelId"
            "（点选、干扰、须持工具、答对后显露等）。"
            "开发/UE 为场景效果可能另加**仅展示用**模型（腔体外壳、氛围件等），通常无 pipeline 编号、**不在本表**。"
            "列：CAD物料编码；作用或呈现效果；场景说明；出模/场景绑定。"
            "磨损、涂脂/涂油等效果列为参考，模型师出模或 UE 做效果由开发阶段商定。"
            "04-操作与 JSON targets 仍以 modelId 为准。",
        ],
        [
            "UE 动画",
            "见 "
            + ("08-UE动画" if omit07 else "09-UE动画")
            + "（animationId、clipId 为英文资源名）",
        ],
        ["三种模式", modes_hint],
        [
            "阶段随堂测",
            "仅演示；见 "
            + ("07-阶段随堂测" if omit07 else "08-阶段随堂测")
            + "与 02-阶段「阶段随堂测」列",
        ],
        ["筛选", "数据表首行已冻结并启用自动筛选，可按步骤/操作编号筛选"],
        ["工作表顺序", sheet_line],
        ["课程", f"{course.get('id', '')} · {course.get('title', '')}"],
    ]


def build_op_type_guide_rows() -> list[list[str]]:
    """与 reference.md 五种 how、web SIM_HOW 一致。"""
    return [
        [
            "场景点选",
            "三维中点选单个热点或对象一次；可绑 clip、切镜、onPass 显露等。",
        ],
        [
            "场景多选题",
            "乱序点齐全部正选；干扰项闪红不计入；常配步骤右栏「点选清单」（演示逐项名、练习/考核仅进度）。",
        ],
        [
            "拿起工具",
            "点场景工具台；右栏「当前持有」只读展示。",
        ],
        [
            "持工具点选",
            "须先拿起 requireToolId 指定工具，再点场景对象。",
        ],
        [
            "浮层单选",
            "步骤内浮层单选题（A/B/C/D）；可挂考核否决、unlockQuizId 答对后再显露点选体。",
        ],
    ]


def build_three_modes_rows() -> list[list]:
    """与 .cursor/skills/sop-course-script/training-modes.md 总览一致；人读表不替代程序配置。"""
    return [
        ["推进", "正确热点高亮；可播放本步或下一步；播完回到该步第一操、不算该步完成；左树可回看", "按操作链完成本步才可下一步；顶栏可重新开始", "交互链同练习；左树不可跳未做步"],
        ["机位", "UE 填写机位；Web 读 JSON 切镜", "同演示", "同练习"],
        ["环视", "可拖拽环视", "拖拽环视与演示一致", "同练习"],
        ["点错反馈", "高亮纠正，不扣分", "闪红，按 scoring 扣分", "同练习"],
        ["顶栏", "返回、标题、进度/用时；不显示得分", "返回、重新开始、进度、当前得分、错误次数", "进度、用时；过程不显示得分；交卷后看分"],
        ["左树", "全部步骤可回看；阶段末可挂阶段卷节点", "仅已完成可回看；未到步锁定", "可收起；仅当前步与已完成可点"],
        ["中景", "悬停显示可点名称；可环视", "无高亮/悬停名称", "同练习"],
        ["右栏", "待办 + 播放/停止", "当前步骤 + 风险 + 已完成 + 下一步", "当前步骤 + 已完成 + 下一步（无风险）"],
        ["点选清单", "checkList.demo 多为逐项名称", "checkList.practice 多为仅进度", "同练习"],
        ["步骤浮层题", "必答不计档案；标正确答案；否决项仅标识", "须过关；否决题答错按规则生效", "计入成绩；无解析；否决答错立即交卷"],
        ["阶段随堂测", "仅演示：阶段步完成后阶段末弹出或左树节点；不及格可重考", "不出现", "不出现"],
        ["阶段卷与进度", "阶段卷视为独立一步；未及格不计阶段/课完成", "—", "—"],
        ["练习及格线", "—", "pack.scoring.practicePassLine", "—"],
        ["考核及格", "—", "—", "考试场次及格线（可与练习不同）"],
        ["实体", "步骤、操作链、题目 ID、场景对象三模式共用同一份 JSON/课包", "同左", "同左"],
    ]


def write_xlsx(pack: dict) -> Path:
    course = pack["course"]
    wb = Workbook()
    wb.remove(wb.active)

    write_sheet00_guide(wb, course)
    write_sheet(
        wb,
        "01-课程",
        ["编号", "名称", "设备型号", "备注"],
        [[course["id"], course["title"], course["device"], course.get("notes", "")]],
    )
    write_sheet(
        wb,
        "02-阶段",
        ["阶段编号", "阶段名称", "顺序", "阶段随堂测", "步骤数"],
        pack["phase_rows"],
    )
    write_sheet(
        wb,
        "03-步骤",
        [
            "阶段编号",
            "阶段名称",
            "步骤编号",
            "步骤名称",
            "顺序",
            "手册位置",
            "风险提示",
            "步骤演示 animationId",
            "演示说明",
            "场景布置",
            "操作条数",
        ],
        pack["step_rows"],
    )
    write_sheet(
        wb,
        "04-操作",
        [
            "阶段",
            "步骤",
            "操作编号",
            "操作名称",
            "顺序",
            "操作类型",
            "动画说明",
            "操作指引",
            "提示",
            "题干",
            "正选对象",
            "干扰项",
            "题目编号",
            "须持工具",
            "操作动画 clipId",
            "考核否决",
            "补充",
        ],
        pack["op_rows"],
    )
    write_sheet_model_catalog(
        wb,
        [
            "模型编号",
            "模型名称",
            "CAD物料编码",
            "作用或呈现效果",
            "场景说明",
            "出模/场景绑定",
        ],
        pack["target_rows"],
    )
    write_sheet(
        wb,
        "06-选择题",
        [
            "题目编号",
            "步骤",
            "操作编号",
            "题型",
            "题干",
            "A",
            "B",
            "C",
            "D",
            "正确答案",
            "解析",
            "考核否决",
        ],
        pack["quiz_rows"],
    )
    if "07-三种模式对比" not in XLSX_OMIT_SHEETS:
        write_sheet(
            wb,
            "07-三种模式对比",
            ["维度", "演示学习", "自主练习", "考核"],
            build_three_modes_rows(),
        )
    phase_quiz_sheet = (
        "07-阶段随堂测"
        if "07-三种模式对比" in XLSX_OMIT_SHEETS
        else "08-阶段随堂测"
    )
    if pack.get("phase_quiz_rows"):
        write_sheet(
            wb,
            phase_quiz_sheet,
            [
                "卷编号",
                "阶段",
                "卷名",
                "题编号",
                "题干",
                "A",
                "B",
                "C",
                "D",
                "正确答案",
                "解析",
            ],
            pack["phase_quiz_rows"],
        )

    ue_anim_sheet = (
        "08-UE动画" if "07-三种模式对比" in XLSX_OMIT_SHEETS else "09-UE动画"
    )
    write_sheet(
        wb,
        ue_anim_sheet,
        [
            "步骤编号",
            "步骤演示 animationId",
            "操作编号",
            "操作名称",
            "操作动画 clipId",
            "绑定 modelId",
            "动画说明",
        ],
        pack["ue_anim_rows"],
    )

    return save_workbook_to_path(wb, XLSX_PATH)


def write_choice_md(op: dict) -> list[str]:
    opts = op.get("options") or []
    ans = op.get("answer", 0)
    qid = op.get("quizId") or ""
    title = op.get("doneLabel") or qid
    if qid and qid not in title:
        heading = f"**{op.get('id')}　{title}（{qid}）**"
    else:
        heading = f"**{op.get('id')}　{title}**"
    lines = [heading, ""]
    stem = op.get("stem") or op.get("prompt") or ""
    if op.get("guide"):
        lines.append(f"操作指引：{op.get('guide')}")
    lines.append(f"题干：{stem}")
    for i, text in enumerate(opts):
        mark = "　**正确**" if i == ans else ""
        lines.append(f"- {chr(65 + i)} {text}{mark}")
    if op.get("explain"):
        lines.append(f"- 解析：{op.get('explain')}")
    lines.append(f"- 是否否决：{veto_zh(op)}")
    return lines


def step_span(phases: list) -> str:
    ids = [st["id"] for ph in phases for st in ph.get("steps") or []]
    if not ids:
        return ""
    return f"{ids[0]}–{ids[-1]}"


def phase_span(phases: list) -> str:
    ids = [ph["id"] for ph in phases]
    if not ids:
        return ""
    return f"{ids[0]}–{ids[-1]}"


def phase_quiz_policy_line(pack: dict) -> str:
    configured = sum(len(ph.get("quizzes") or []) for ph in pack.get("phases") or [])
    if not configured:
        return "尚未挂阶段卷（浮层单选题在步骤操作上）；练习/考核不出阶段卷"
    return (
        f"已配置 {configured} 套；仅演示出现阶段末小结卷，不及格可重考、不挡后续步；"
        "练习/考核不出阶段卷"
    )


def write_md(pack: dict) -> None:
    course = pack["course"]
    phases = pack["phases"]
    catalog = pack.get("catalog") or catalog_labels(course)
    labels = pack["labels"]
    span = step_span(phases)
    lines: list[str] = []

    lines += [
        f"# {course['title']} · 课程脚本（{span}）",
        "",
        "## 课程",
        "",
        md_table(
            ["项", "内容"],
            [
                ["编号", course["id"]],
                ["名称", course["title"]],
                ["设备型号", course["device"]],
                ["范围", f"阶段 {phase_span(phases)}，步骤 {span}"],
                ["阶段随堂测", phase_quiz_policy_line(pack)],
                ["备注", course.get("notes", "")],
            ],
        ),
        "",
    ]
    if not MD_OMIT_MODEL_CATALOG:
        lines += [
            "## 模型清单",
            "",
            "本表为**学员操作过程**中需交互、判分的模型；场景开发中可能另有仅用于展示效果的模型（一般无 pipeline 编号、不列入下表）。",
            "",
            md_table(
                [
                    "模型编号",
                    "模型名称",
                    "CAD物料编码",
                    "作用或呈现效果",
                    "场景说明",
                    "出模/场景绑定",
                ],
                pack.get("target_rows") or [],
            ),
            "",
        ]

    for phase in phases:
        quizzes = phase.get("quizzes") or []
        if not quizzes:
            qtxt = "无"
        else:
            names = []
            for item in quizzes:
                if isinstance(item, dict):
                    names.append(item.get("title") or item.get("id") or "")
                else:
                    names.append(str(item))
            qtxt = "、".join([n for n in names if n]) or f"{len(quizzes)} 套"
        lines += [
            f"## {phase['id']} {phase['title']}",
            "",
            f"阶段随堂测：{qtxt}",
        ]
        phase_quiz = (pack.get("phase_quiz_map") or {}).get(phase["id"])
        if phase_quiz:
            lines += write_phase_quiz_md(phase_quiz)
        else:
            lines.append("")
        for step in phase.get("steps") or []:
            lines += [
                f"### {step['id']} {step['title']}",
                "",
                md_table(["项", "内容"], step_info_rows(step)),
                "",
                "#### 操作顺序",
                "",
            ]
            op_table = []
            for op in step.get("operations") or []:
                op_table.append(
                    [
                        op.get("order"),
                        op.get("id"),
                        op.get("doneLabel") or "—",
                        op_type_zh(op),
                        strip_red_markup(clip_note_for(op)),
                        op.get("guide") or "—",
                        extra_zh(op, step, labels),
                    ]
                )
            lines += [
                md_table(
                    [
                        "序",
                        "操作编号",
                        "操作名称",
                        "操作类型",
                        "动画说明",
                        "操作指引",
                        "补充",
                    ],
                    op_table,
                ),
                "",
            ]

            for op in step.get("operations") or []:
                if op.get("questionType") == "choice":
                    lines += write_choice_md(op)
                    on_pass = op.get("onPass") or {}
                    if on_pass.get("revealModelIds"):
                        lines.append(
                            f"- 答对后出现：{names_of(on_pass.get('revealModelIds'), labels)}"
                        )
                    if not DOCS_CAMERA_BLANK and on_pass.get("cameraId"):
                        lines.append(f"- 答对后机位：{camera_zh(on_pass.get('cameraId'))}")
                    if on_pass.get("revealState"):
                        lines.append(f"- 出现时状态：{zh(STATE_ZH, on_pass.get('revealState'))}")
                    lines += ["", ""]
                elif op.get("targets") and (
                    op.get("questionType") == "scene_select"
                    or op.get("distractors")
                    or len(op.get("targets") or []) > 1
                ):
                    lines += [f"**{op.get('id')}　{op.get('doneLabel', '')}**", ""]
                    if op.get("guide"):
                        lines.append(f"操作指引：{op.get('guide')}")
                    note = clip_note_for(op)
                    if note and note != "—":
                        lines.append(f"- 动画说明：{strip_red_markup(note)}")
                    if op.get("prompt"):
                        lines.append(f"提示：{op.get('prompt')}")
                    if op.get("guide") or op.get("prompt"):
                        lines.append("")
                    trows = []
                    for i, t in enumerate(op.get("targets") or [], 1):
                        trows.append([i, "正选", target_display_label(t, catalog), t.get("modelId")])
                    for i, t in enumerate(op.get("distractors") or [], 1):
                        trows.append(["—", "干扰项", target_display_label(t, catalog), t.get("modelId")])
                    lines += [
                        md_table(["序", "角色", "名称", "模型编号"], trows),
                        "",
                    ]

    MD_PATH.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    S01_S10_DIR.mkdir(parents=True, exist_ok=True)
    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    if ensure_ue_animation_fields(data):
        JSON_PATH.write_text(
            json.dumps(data, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print("Updated", JSON_PATH, "(UE animation fields)")
    phase_seeds = load_phase_quiz_seeds()
    pack = collect_rows(data, phase_seeds)
    xlsx_written = write_xlsx(pack)
    write_md(pack)
    print("Wrote", MD_PATH)
    print("Wrote", xlsx_written)
    if xlsx_written == xlsx_alt_path(XLSX_PATH):
        print("(原表被占用，请关闭 Excel 后重命名替换)")


if __name__ == "__main__":
    main()
