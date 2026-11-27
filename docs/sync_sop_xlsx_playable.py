"""Sync Excel S01–S06 with web scene (pxzAnnual.ts / PxzAnnualPage). Run from repo root."""
from __future__ import annotations

import openpyxl
from pathlib import Path

XLSX = Path(__file__).with_name("sop-psz2000-annual-overhaul.xlsx")

S02_ENTER = (
    "左树「通知停机」。进入本步自动弹 Q16（无话机点选）。"
    "答对后场景出现三台停机确认体；练习可提示「在场景中选择设备」。"
    "右栏：演示为 Q16+点选进度；练习/考核为「已完成」项。"
)
S02_SCRIPT = (
    "1. 三模式统一：进入先答【Q16】（题干不出现具体设备名）→ 答对后在场景点选三台停机确认体。\n"
    "2. 【Q16】正确项：通知控制室安排停机，再到现场逐点确认已停稳。\n"
    "3. 三台点齐即完成（无二次 Q16）。答错 −5，练习给解析可重答。"
)
S02_DONE = "Q16 + 三台停机确认点选（三模式一致）"
S02_OBJ = "obj-stop-crusher, obj-stop-belt, obj-stop-feeder"

S03_ENTER = (
    "高压柜旁工装台（仅 S03）。右栏「当前持有」。"
    "顺序：分闸→验电→挂牌→断控制电源；就地盘完成后弹 Q17。"
)
S03_SCRIPT = (
    "1. 点高压柜分闸（不要求先拿锁）。开口扳手干扰 −8。\n"
    "2. 工装台拿验电笔 → 点验电孔。未验电不得挂牌。\n"
    "3. 拿挂锁牌 → 点挂锁点挂牌。\n"
    "4. 点就地盘断控制电源。\n"
    "5. 自动弹【Q17】远程启动许可如何处理（联系控制室完成远程闭锁并确认）。无话机、无闭锁热点。\n"
    "6. 挂牌完成 + 答对 Q17 → 下一步。考核跳过 → V01。"
)
S03_DONE = "主回路挂牌 + 控制电源断开 + 答对 Q17"
S03_OBJ = "obj-hv-switch, obj-hv-test, obj-lock, obj-local-panel"
S03_Q = "Q17"

S04_OBJ = "obj-hyd-pump, obj-hyd-valve, obj-hyd-bleed, obj-accumulator, obj-acc-valve"

S06_SCRIPT = (
    "1. 点就地/远程切就地 → 点试启动弹【Q03】。\n"
    "2. 答对 Q03 后视切换全景；四角警示牌在对应位置上空琥珀闪烁。\n"
    "3. 点选警示牌落下，顺序不限；落地后不高亮；右栏「四角警示牌 n/4」。\n"
    "4. 验能 + 四角警示牌齐 → 下一步。考核 Q03 错 → V01。"
)
S06_DONE = "试启动验能通过（Q03）+ 四角警示牌落下（乱序点齐）"
S06_OBJ = "obj-local-mode, obj-try-start, obj-barrier-1, obj-barrier-2, obj-barrier-3, obj-barrier-4"

S01_ENTER = (
    "工装托盘（仅 S01）。演示右栏 7 项全名；练习/考核仅步骤状态 +「已完成」（无工装名列表）。"
)

S01_SCRIPT = (
    "1. 点选 7 件必到工装（演示悬停显名）。\n"
    "2. 干扰件闪红；练习 −8。\n"
    "3. 收齐后弹【Q01】。答对 → 下一步。"
)

MODE_PRACTICE = (
    "自行点三维；完成本步点「下一步」；顶栏「重新开始」；"
    "开发构建「跳步」且前置步记完成；右栏「已完成」仅列本步已做项；无 n/7、无待办清单"
)
MODE_RIGHT = (
    "步骤清单 + 播放/停止 + 风险 + S01 工装全名"
    "｜当前步骤 + 风险 + 本步「已完成」+ 下一步"
    "｜当前步骤 + 过程记录 + 本步「已完成」+ 下一步"
)

Q16 = {
    "q": "进入本步，接下来应先做什么？",
    "ok": "通知控制室安排停机，再到现场逐点确认已停稳",
    "d1": "直接进入电气隔离，停机与挂牌可同时进行",
    "d2": "现场就地停机后即可开工，不必通知控制室",
    "d3": "先开展检修与清料，停机由后续班组协调",
}

Q17 = {
    "q": "主回路与控制电源已挂牌后，远程启动许可应如何处理？",
    "ok": "联系控制室，由其完成远程闭锁并确认后方可继续",
    "d1": "检修负责人在就地盘切到远程即可视为闭锁",
    "d2": "验电合格即视同远程启动许可已撤销",
    "d3": "现场在主机旁自行完成软件闭锁即可开工",
}

OBJECTS_PREFIX = [
    ("obj-stop-crusher", "破碎机停机确认体", "S02"),
    ("obj-stop-belt", "皮带机停机确认体", "S02"),
    ("obj-stop-feeder", "给料停机确认体", "S02"),
    ("obj-ctrl", "控制室话机（S01–S06 未用；S30 等）", "S30"),
    ("obj-hv-switch", "高压柜分闸", "S03"),
    ("obj-hv-test", "验电孔", "S03"),
    ("obj-lock", "挂锁挂牌点", "S03"),
    ("obj-local-panel", "就地盘控制电源", "S03"),
    ("obj-local-mode", "就地 / 远程旋钮", "S06"),
    ("obj-try-start", "试启动按钮", "S06"),
    ("obj-hyd-pump", "液压泵停按钮", "S04"),
    ("obj-hyd-valve", "截止阀", "S04"),
    ("obj-hyd-bleed", "泵站泄压阀", "S04"),
    ("obj-accumulator", "蓄能平衡缸", "S04"),
    ("obj-acc-valve", "蓄能器泄压阀", "S04"),
    ("obj-lube", "润滑站", "S05"),
    ("obj-grease", "干油系统", "S05"),
    ("obj-air", "气源阀", "S05"),
    ("obj-barrier-1", "西南角警示牌（Q03 后悬空）", "S06"),
    ("obj-barrier-2", "东南角警示牌", "S06"),
    ("obj-barrier-3", "东北角警示牌", "S06"),
    ("obj-barrier-4", "西北角警示牌", "S06"),
]


def find_row_by_step(ws, step_id: str) -> int | None:
    for r in range(2, ws.max_row + 1):
        if ws.cell(r, 1).value == step_id:
            return r
    return None


def upsert_quiz(ws, qid: str, step: str, row_data: dict) -> None:
    for r in range(2, ws.max_row + 1):
        if ws.cell(r, 1).value == qid:
            ws.cell(r, 2, value=step)
            ws.cell(r, 3, value="操作")
            ws.cell(r, 4, value=row_data["q"])
            ws.cell(r, 5, value=row_data["ok"])
            ws.cell(r, 6, value=row_data["d1"])
            ws.cell(r, 7, value=row_data["d2"])
            ws.cell(r, 8, value=row_data["d3"])
            if qid == "Q17":
                ws.cell(r, 9, value="否")
            return
    # insert before footnote row
    ins = ws.max_row
    for r in range(2, ws.max_row + 1):
        v = ws.cell(r, 1).value
        if v and str(v).startswith("题目挂在"):
            ins = r
            break
    ws.insert_rows(ins)
    ws.cell(ins, 1, value=qid)
    ws.cell(ins, 2, value=step)
    ws.cell(ins, 3, value="操作")
    ws.cell(ins, 4, value=row_data["q"])
    ws.cell(ins, 5, value=row_data["ok"])
    ws.cell(ins, 6, value=row_data["d1"])
    ws.cell(ins, 7, value=row_data["d2"])
    ws.cell(ins, 8, value=row_data["d3"])
    ws.cell(ins, 9, value="否")
    ws.cell(ins, 10, value="答错给解析，可重答一次，第一次仍扣分")
    ws.cell(ins, 11, value="扣分，不给解析")


def main() -> None:
    wb = openpyxl.load_workbook(XLSX)

    # 02-步骤脚本
    ws = wb["02-步骤脚本"]
    r = find_row_by_step(ws, "S01")
    if r:
        ws.cell(r, 7, value=S01_ENTER)
        ws.cell(r, 8, value=S01_SCRIPT)
    r = find_row_by_step(ws, "S02")
    if r:
        ws.cell(r, 7, value=S02_ENTER)
        ws.cell(r, 8, value=S02_SCRIPT)
        ws.cell(r, 9, value=S02_DONE)
        ws.cell(r, 13, value=S02_OBJ)
    r = find_row_by_step(ws, "S03")
    if r:
        ws.cell(r, 7, value=S03_ENTER)
        ws.cell(r, 8, value=S03_SCRIPT)
        ws.cell(r, 9, value=S03_DONE)
        ws.cell(r, 13, value=S03_OBJ)
        ws.cell(r, 14, value=S03_Q)
    r = find_row_by_step(ws, "S04")
    if r:
        ws.cell(r, 13, value=S04_OBJ)
    r = find_row_by_step(ws, "S06")
    if r:
        ws.cell(r, 8, value=S06_SCRIPT)
        ws.cell(r, 9, value=S06_DONE)
        ws.cell(r, 13, value=S06_OBJ)

    # 03-题目
    ws = wb["03-题目"]
    upsert_quiz(ws, "Q16", "S02", Q16)
    upsert_quiz(ws, "Q17", "S03", Q17)

    # 06-三维对象：刷新前置段行，保留其后行
    ws = wb["06-三维对象"]
    # find first row after header that's not in our prefix - keep from obj-permit
    tail_start = None
    for r in range(2, ws.max_row + 1):
        v = ws.cell(r, 1).value
        if v == "obj-permit":
            tail_start = r
            break
    if tail_start:
        for r in range(tail_start - 1, 1, -1):
            ws.delete_rows(r)
    else:
        ws.delete_rows(2, ws.max_row - 1)
        tail_start = 2
    for i, row in enumerate(OBJECTS_PREFIX, start=2):
        ws.cell(i, 1, value=row[0])
        ws.cell(i, 2, value=row[1])
        ws.cell(i, 3, value=row[2])

    # 07-三种模式
    ws = wb["07-三种模式"]
    ws.cell(2, 3, value=MODE_PRACTICE)
    ws.cell(4, 2, value="右栏")
    ws.cell(
        4,
        3,
        value="步骤清单 + 播放/停止 + 风险 + S01 工装全名",
    )
    ws.cell(
        4,
        4,
        value="当前步骤 + 风险 + 本步「已完成」+ 下一步（无工装名列表）",
    )
    ws.cell(
        4,
        5,
        value="当前步骤 + 过程记录 + 本步「已完成」+ 下一步",
    )

    try:
        wb.save(XLSX)
        print("Updated", XLSX)
    except PermissionError:
        alt = XLSX.with_name(XLSX.stem + ".synced.xlsx")
        wb.save(alt)
        print("Permission denied on", XLSX, "— wrote", alt, "(close Excel and re-run to overwrite)")


if __name__ == "__main__":
    main()