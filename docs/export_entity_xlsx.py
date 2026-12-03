"""从 JSON（英文字段）生成给人读的中文 md / xlsx。程序侧仍读 JSON。"""
from __future__ import annotations

import json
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

HERE = Path(__file__).parent
JSON_PATH = HERE / "sop-course-entity-s01-s10.json"
PHASE_QUIZ_PATH = HERE / "pxz-phase-quiz-seeds.json"
S01_S10_DIR = HERE / "旋回年度检修-S01-S10-课程脚本"
XLSX_PATH = S01_S10_DIR / "旋回年度检修-S01-S10-课程脚本表.xlsx"
MD_PATH = S01_S10_DIR / "旋回年度检修-S01-S10-课程脚本文稿.md"

# 人读 md/xlsx 不写出具体机位（由 UE 填）；JSON 仍保留 cameraId 供 Web
DOCS_CAMERA_BLANK = True
DOC_CAMERA_PLACEHOLDER = ""  # xlsx 留空；md 表格无法真空白时用下方文案
DOC_CAMERA_PLACEHOLDER_MD = "（UE 填写）"

HEAD = Font(bold=True)
HEAD_FILL = PatternFill("solid", fgColor="D6E3F0")
WRAP = Alignment(wrap_text=True, vertical="top")

# —— 中文展示；JSON / 代码仍用左侧英文 ——
KIND_ZH = {"action": "具体操作", "question": "题目"}  # 弃用展示；见 kind_zh
QUESTION_KIND_ZH = {
    "scene_select": "三维选择题",
    "choice": "浮层选择题",
    "confirm": "浮层确认",
    "judge": "浮层选择题",
}
ACTION_ZH = {
    "pick": "场景点选",
    "hold_tool": "拿起工具",
    "use_tool": "持工具点选",
}
QUESTION_ZH = {
    "choice": "浮层单选",
    "confirm": "浮层确认",
    "judge": "判断题",
    "scene_select": "场景点选",
}
COMPLETION_ZH = {
    "single": "点一次即可",
    "all_any_order": "乱序点齐",
    "all_in_order": "按顺序点齐",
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
    ("阶段随堂测", "quizzes", "阶段结束后小结题；非步骤内闸门题", "阶段"),
    ("手册位置", "manualRef", "PSZ2000-B 检修手册章节/表/控制点", "步骤"),
    ("风险提示", "risk", "每步一条", "步骤"),
    ("点选清单", "checkList", "右栏：标题固定点选清单；demo/practice（named/progress/off）；条目来自操作 targets", "步骤"),
    ("演示动画", "animationId", "演示模式整步成片/时间轴", "步骤"),
    ("默认机位", "cameraId", "进入本步三维视角；人读 md/xlsx 留空，由 UE 填写", "步骤"),
    ("场景布置", "sceneProps", "本步场景显隐（工装托盘等）", "步骤"),
    ("类型", "kind", "具体操作 / 三维选择题 / 浮层选择题 / 浮层确认（JSON 仍为 action|question + questionType）", "操作"),
    ("做法", "actionType / questionType", "点选、拿工具、持工具点选、浮层单选、场景点选", "操作"),
    ("完成方式", "completion", "点一次 / 乱序点齐 / 按顺序点齐", "操作"),
    ("操作名称", "doneLabel", "本条操作的名称；右栏「已完成」亦用此文案", "操作"),
    ("操作指引", "guide", "演示模式三维左下角；每条操作一条", "操作"),
    ("提示", "prompt", "场景点选题的现场提示；练习可弱提示", "操作"),
    ("题干", "stem", "浮层单选题的题目文字", "题目"),
    ("诊断清单", "diagnosisList", "confirm 浮层只读条目", "题目"),
    ("确认按钮", "confirmLabel", "confirm 浮层主按钮文案", "题目"),
    ("UI 归属", "uiOwner", "如 ue：该步浮层由 UE 实现", "操作"),
    ("题目编号", "quizId", "如 Q01，可与操作编号不同", "题目"),
    ("选项", "options", "A/B/C/D 文案", "题目"),
    ("正确答案", "answer", "程序里从 0 计，0 = A", "题目"),
    ("解析", "explain", "答错时练习模式展示", "题目"),
    ("考核否决", "veto", "考核答错即终止", "题目"),
    ("正选", "targets", "必须点到的对象", "操作"),
    ("干扰项", "distractors", "点错扣分、不计入完成", "操作"),
    ("名称（对象）", "label", "悬停与编辑用中文名", "目标"),
    ("模型编号", "modelId", "三维可点对象 ID，仅程序绑定", "目标"),
    ("须持工具", "requireToolId", "持工具点选前须已拿起", "操作"),
    ("动画片段", "clipId", "操作通过时播放；UE 资源名与字段值一致", "操作"),
    ("动画说明", "clipNote", "仅 UE/程序；非学员操作指引", "操作"),
]

ENUM_MAP: list[tuple[str, str, str]] = [
    ("具体操作", "action", "类型（JSON kind）"),
    ("三维选择题", "question+scene_select", "类型（展示）"),
    ("浮层选择题", "question+choice|judge", "类型（展示）"),
    ("浮层确认", "question+confirm", "类型（展示）"),
    ("场景点选", "pick", "做法（具体操作）"),
    ("拿起工具", "hold_tool", "做法（具体操作）"),
    ("持工具点选", "use_tool", "做法（具体操作）"),
    ("浮层单选", "choice", "做法（题目）"),
    ("浮层确认", "confirm", "做法（题目）"),
    ("判断题", "judge", "做法（题目）"),
    ("场景点选", "scene_select", "做法（题目）"),
    ("点一次即可", "single", "完成方式"),
    ("乱序点齐", "all_any_order", "完成方式"),
    ("按顺序点齐", "all_in_order", "完成方式"),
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
    """与 web SIM_HOW / 课包 how 一致"""
    if op.get("kind") == "question":
        qt = op.get("questionType")
        if qt == "scene_select":
            return "场景点选题"
        if qt == "confirm":
            return "浮层确认"
        if qt in ("choice", "judge"):
            return "浮层单选"
        return zh(QUESTION_ZH, qt)
    at = op.get("actionType")
    if at == "pick" and op.get("completion") == "all_any_order":
        return "场景点选题"
    return zh(ACTION_ZH, at)


def how_zh(op: dict) -> str:
    return pack_how_from_op(op)


def kind_zh(op: dict) -> str:
    if op.get("kind") == "question":
        qt = op.get("questionType")
        if qt in QUESTION_KIND_ZH:
            return QUESTION_KIND_ZH[qt]
        return "浮层选择题" if qt else "题目"
    return zh(KIND_ZH, op.get("kind"), "—")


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


def style_header(ws: Worksheet, n: int) -> None:
    for c in range(1, n + 1):
        ws.cell(1, c).font = HEAD
        ws.cell(1, c).fill = HEAD_FILL
    ws.freeze_panes = "A2"
    ws.row_dimensions[1].height = 22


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
            ws.cell(r, c, v if v not in (None, "") else "—")
    style_header(ws, len(headers))
    autosize(ws)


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


def names_of(ids: list | None, labels: dict[str, str]) -> str:
    if not ids:
        return "—"
    return "、".join(labels.get(i, i) for i in ids)


def bind_zh(op: dict) -> str:
    if op.get("quizId"):
        return op["quizId"]
    return join_labels(op.get("targets"))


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
        bits.append(f"否决 {op['veto']}")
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
    target_rows = []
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
                    "" if DOCS_CAMERA_BLANK else camera_zh(step.get("cameraId")),
                    props_zh(step.get("sceneProps")),
                    len(step.get("operations") or []),
                ]
            )
            for op in step.get("operations") or []:
                req = op.get("requireToolId")
                op_cam = op.get("cameraId")
                if DOCS_CAMERA_BLANK:
                    cam_show = ""
                else:
                    cam_show = camera_zh(op_cam) if op_cam else "同步骤"
                extra = extra_zh(op, step, labels)
                op_rows.append(
                    [
                        phase["title"],
                        f"{step['id']} {step['title']}",
                        op.get("id"),
                        op.get("doneLabel") or "—",
                        op.get("order"),
                        kind_zh(op),
                        how_zh(op),
                        zh(COMPLETION_ZH, op.get("completion") or "single"),
                        op.get("guide") or "—",
                        prompt_zh(op),
                        stem_zh(op),
                        join_labels(op.get("targets")),
                        join_labels(op.get("distractors")) if op.get("distractors") else "—",
                        op.get("quizId") or "—",
                        labels.get(req, req) if req else "—",
                        op.get("clipId") or clip_id_for_op(op.get("id", "")),
                        clip_note_for(op),
                        cam_show,
                        op.get("veto") or "无",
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
                for i, t in enumerate(op.get("targets") or [], 1):
                    target_rows.append(
                        [
                            op.get("id"),
                            op.get("doneLabel") or "",
                            "正选",
                            i,
                            target_display_label(t, catalog),
                            t.get("modelId"),
                        ]
                    )
                for i, t in enumerate(op.get("distractors") or [], 1):
                    target_rows.append(
                        [
                            op.get("id"),
                            op.get("doneLabel") or "",
                            "干扰项",
                            i,
                            target_display_label(t, catalog),
                            t.get("modelId"),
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
                            op.get("veto") or "无",
                        ]
                    )

    phase_quiz_rows = build_phase_quiz_rows(phase_seeds or {})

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


def write_xlsx(pack: dict) -> None:
    course = pack["course"]
    wb = Workbook()
    wb.remove(wb.active)

    write_sheet(
        wb,
        "00-读法",
        ["项", "说明"],
        [
            ["给谁看", "教研 / 脚本编辑。程序不要读本表，读同目录 JSON。"],
            ["层级", "课程 → 阶段 → 步骤 → 操作"],
            [
                "类型",
                "具体操作；三维选择题（scene_select，场景点选/点齐）；浮层选择题（choice/judge，四选一）；浮层确认（confirm）。JSON 仍为 kind+questionType。",
            ],
            ["完成方式", "点一次即可 / 乱序点齐 / 按顺序点齐"],
            ["三种模式", "演示、练习、考核共用同一份脚本，只改呈现与评分"],
            ["点选清单", "步骤 checkList 管右栏怎么显示；标题全课「点选清单」；条目来自操作 targets"],
            ["操作指引", "演示模式显示在三维画布左下角，随当前操作切换"],
            ["提示", "场景点选题的现场提示，不是选择题题干"],
            ["题干", "浮层单选题的题目文字"],
            [
                "阶段随堂测",
                "挂在阶段结束（phases[].quizzes）；练习：不及格卡阶段末、可重考、及格解锁下阶段；考核：不出阶段卷",
            ],
            ["模型编号", "仅用于对接三维，学员界面看「名称」"],
            ["默认机位 / 机位", "本表与文稿留空，由 UE 侧填写；程序读 JSON cameraId（Web 切镜）"],
            ["中英对照", "见最后一张表；改程序字段请改 JSON"],
            ["同源", JSON_PATH.name],
            ["UE 动画", "见 08-UE动画；clipId / animationId 为 UE 资源名（英文）"],
        ],
    )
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
            "默认机位",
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
            "类型",
            "做法",
            "完成方式",
            "操作指引",
            "提示",
            "题干",
            "正选对象",
            "干扰项",
            "题目编号",
            "须持工具",
            "操作动画 clipId",
            "动画说明",
            "机位",
            "考核否决",
            "补充",
        ],
        pack["op_rows"],
    )
    write_sheet(
        wb,
        "05-点选目标",
        ["操作编号", "操作名称", "角色", "顺序", "名称", "模型编号"],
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
    if pack.get("phase_quiz_rows"):
        write_sheet(
            wb,
            "09-阶段随堂测",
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

    map_rows = [[cn, en, desc, scope] for cn, en, desc, scope in FIELD_MAP]
    map_rows.append(["", "", "", ""])
    map_rows.append(["【取值对照】", "", "", ""])
    for cn, en, scope in ENUM_MAP:
        map_rows.append([cn, en, "脚本中文 ↔ JSON 英文", scope])
    write_sheet(wb, "07-中英对照", ["中文（本表）", "英文（JSON/代码）", "说明", "用在"], map_rows)
    write_sheet(
        wb,
        "08-UE动画",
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

    wb.save(XLSX_PATH)


def write_confirm_md(op: dict) -> list[str]:
    lines = [f"**{op.get('id')}　{op.get('doneLabel', '')}**", ""]
    if op.get("guide"):
        lines.append(f"操作指引：{op.get('guide')}")
    lines.append(f"标题：{op.get('stem') or '诊断记录'}")
    for row in op.get("diagnosisList") or []:
        lines.append(f"- {row.get('label', '')}")
    lines.append(f"- 按钮：{op.get('confirmLabel') or '确认'}")
    if op.get("uiOwner") == "ue":
        lines.append("- 实现：UE 浮层")
    lines.append(f"- 动画说明：{clip_note_for(op)}")
    return lines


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
    lines.append(f"- 考核否决：{op.get('veto') or '无'}")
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
    base = (
        "练习：阶段末小结卷，不及格卡阶段、可重考，及格解锁下阶段；考核：不出阶段卷"
    )
    if not configured:
        return f"尚未挂卷（闸门题在步骤操作上）；{base}"
    return f"已配置 {configured} 套；{base}"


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
                        clip_note_for(op),
                        kind_zh(op),
                        how_zh(op),
                        zh(COMPLETION_ZH, op.get("completion") or "single"),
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
                        "动画说明",
                        "类型",
                        "做法",
                        "完成方式",
                        "操作指引",
                        "补充",
                    ],
                    op_table,
                ),
                "",
            ]

            for op in step.get("operations") or []:
                if op.get("questionType") == "confirm":
                    lines += write_confirm_md(op)
                    lines += ["", ""]
                elif op.get("questionType") == "choice":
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
                    or (op.get("actionType") == "pick" and op.get("completion") != "single")
                    or op.get("distractors")
                    or len(op.get("targets") or []) > 1
                ):
                    lines += [f"**{op.get('id')}　{op.get('doneLabel', '')}**", ""]
                    if op.get("guide"):
                        lines.append(f"操作指引：{op.get('guide')}")
                    note = clip_note_for(op)
                    if note and note != "—":
                        lines.append(f"- 动画说明：{note}")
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
    write_xlsx(pack)
    write_md(pack)
    print("Wrote", MD_PATH)
    print("Wrote", XLSX_PATH)


if __name__ == "__main__":
    main()
