"""生成 S01–S10 裁切草案 JSON，并导出 md/xlsx（不写真源 JSON / 不改 web）。"""
from __future__ import annotations

import copy
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
DRAFT_DIR = HERE / "旋回年度检修-S01-S10-课程脚本-裁切草案"
DRAFT_JSON = HERE / "sop-course-entity-s01-s10-slim-draft.json"
DRAFT_QUIZ = HERE / "pxz-phase-quiz-seeds-slim-draft.json"

DRAFT_NOTE = (
    "【裁切草案，确认前不入课包】"
    "已删除原 S03.OP1–S06.OP3（电气/液压/润滑/试启动验能等隔离验能操作链）"
    "及原 S08.OP1–S10.OP5（上部/出料清料、诊断与 Q04）。"
    "重组为 3 阶段、3 步（S01 工装；S02 停机与现场标示；S03 许可与防护）。"
    "确认后再同步 sop-course-entity-s01-s10.json 与 web 原型。"
)


def find_step(data: dict, step_id: str) -> dict:
    for ph in data["phases"]:
        for st in ph["steps"]:
            if st["id"] == step_id:
                return copy.deepcopy(st)
    raise KeyError(step_id)


def find_op(data: dict, op_id: str) -> dict:
    step_id = op_id.split(".")[0]
    st = find_step(data, step_id)
    for op in st["operations"]:
        if op["id"] == op_id:
            return copy.deepcopy(op)
    raise KeyError(op_id)


def renumber_op(op: dict, new_id: str, order: int, clip_suffix: str) -> dict:
    op = copy.deepcopy(op)
    op["id"] = new_id
    op["order"] = order
    old_clip = op.get("clipId") or ""
    if old_clip:
        op["clipId"] = f"clip.pxz-annual.{clip_suffix}"
    note = op.get("clipNote") or ""
    note = note.replace("答对 Q03 后四角警示牌悬空琥珀闪烁；", "演示入场四角警示牌悬空琥珀闪烁；")
    note = note.replace("答对后四角警示牌悬空琥珀闪烁并切全景（否决 V01）", "")
    op["clipNote"] = note.strip() or op.get("clipNote", "")
    return op


def renumber_step_ops(step: dict, step_id: str, clip_step: str) -> None:
    for i, op in enumerate(step["operations"], start=1):
        old = op["id"]
        op["order"] = i
        op["id"] = f"{step_id}.OP{i}"
        if op.get("clipId"):
            op["clipId"] = f"clip.pxz-annual.{clip_step}.op{i}"


def build_entity(source: dict) -> dict:
    slim = copy.deepcopy(source)
    slim["course"]["notes"] = DRAFT_NOTE

    s01 = find_step(source, "S01")
    s02_src = find_step(source, "S02")
    s06_op4 = find_op(source, "S06.OP4")
    s07 = find_step(source, "S07")

    corner_op = renumber_op(s06_op4, "S02.OP3", 3, "s02.op3")
    corner_op["guide"] = "四角警示牌都要点落到地面，顺序不限。"
    corner_op["prompt"] = "落实现场警示标识"
    corner_op["doneLabel"] = "四角警示牌"
    corner_op["cameraId"] = "JWPXZ01007"

    s02 = {
        "id": "S02",
        "title": "停机确认与现场标示",
        "order": 1,
        "manualRef": "手册 3.1.1 ①、⑥；表 3-1（通知停机确认）；H2 现场标示",
        "risk": "关联设备未停稳就开工可能来料伤人；检修区域未设明显标示，人员误入或交叉作业易造成伤害。",
        "animationId": "anim.pxz-annual.s02.demo",
        "cameraId": "JWPXZ01002",
        "checkList": {"demo": "named", "practice": "progress"},
        "sceneProps": {"cornerSignsHoisted": True},
        "operations": [*copy.deepcopy(s02_src["operations"]), corner_op],
    }
    renumber_step_ops(s02, "S02", "s02")

    s03 = copy.deepcopy(s07)
    s03["id"] = "S03"
    s03["title"] = "许可与防护"
    s03["order"] = 1
    s03["animationId"] = "anim.pxz-annual.s03.demo"
    renumber_step_ops(s03, "S03", "s03")

    conv = slim.get("conventions") or {}
    pq = conv.get("phaseQuiz") or {}
    if isinstance(pq, dict):
        pq = copy.deepcopy(pq)
        pq["rollout"] = "P02、P03 各 1 套精简阶段随堂测；步骤内浮层题保留 S01/S02；考核不出阶段卷"
        conv["phaseQuiz"] = pq
    slim["conventions"] = conv

    slim["phases"] = [
        {
            "id": "P01",
            "title": "技术准备",
            "order": 1,
            "quizzes": [],
            "steps": [s01],
        },
        {
            "id": "P02",
            "title": "停机与现场标示",
            "order": 2,
            "quizzes": [{"id": "pxz-annual-p02", "title": "停机与现场标示 阶段随堂测"}],
            "steps": [s02],
        },
        {
            "id": "P03",
            "title": "许可与防护",
            "order": 3,
            "quizzes": [{"id": "pxz-annual-p03", "title": "许可与防护 阶段随堂测"}],
            "steps": [s03],
        },
    ]
    return slim


def build_phase_quizzes() -> dict:
    return {
        "passDefault": 60,
        "quizzes": [
            {
                "id": "pxz-annual-p02",
                "phaseId": "P02",
                "title": "停机与现场标示 阶段随堂测",
                "questions": [
                    {
                        "id": "p02-1",
                        "q": "停机确认须覆盖破碎机、皮带与给料设备，主要是为了防止什么？",
                        "options": [
                            "关联工艺仍向作业区域来料",
                            "漏记停机设备无法追溯",
                            "试启动按钮失灵无法复位",
                            "液压油温偏高需强制冷却",
                        ],
                        "a": 0,
                        "explain": "未停稳关联设备，腔体与来料侧仍有物料与动能风险。",
                    },
                ],
            },
            {
                "id": "pxz-annual-p03",
                "phaseId": "P03",
                "title": "许可与防护 阶段随堂测",
                "questions": [
                    {
                        "id": "p03-1",
                        "q": "进入吊装与高处交叉作业前，作业许可应如何确认？",
                        "options": [
                            "仅办理起重许可",
                            "起重与高许可二选一",
                            "起重许可与高处许可均须确认",
                            "个体防护齐全视同许可",
                        ],
                        "a": 2,
                        "explain": "本阶段涉及起重与高处交叉作业，两项许可均须落实。",
                    },
                ],
            },
        ],
    }


def export_docs(entity: dict, phase_seeds: dict) -> None:
    DRAFT_DIR.mkdir(parents=True, exist_ok=True)
    import export_entity_xlsx as ex

    ex.JSON_PATH = DRAFT_JSON
    ex.PHASE_QUIZ_PATH = DRAFT_QUIZ
    ex.S01_S10_DIR = DRAFT_DIR
    ex.XLSX_PATH = DRAFT_DIR / "旋回年度检修-S01-S10-课程脚本表-裁切草案.xlsx"
    ex.MD_PATH = DRAFT_DIR / "旋回年度检修-S01-S10-课程脚本文稿-裁切草案.md"

    pack = ex.collect_rows(entity, phase_seeds)
    ex.write_xlsx(pack)
    ex.write_md(pack)
    print("Wrote", ex.MD_PATH)
    print("Wrote", ex.XLSX_PATH)


def main() -> None:
    src_path = HERE / "sop-course-entity-s01-s10.json"
    source = json.loads(src_path.read_text(encoding="utf-8"))
    entity = build_entity(source)
    quizzes = build_phase_quizzes()

    DRAFT_JSON.write_text(json.dumps(entity, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    DRAFT_QUIZ.write_text(json.dumps(quizzes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Wrote", DRAFT_JSON)
    print("Wrote", DRAFT_QUIZ)

    sys.path.insert(0, str(HERE))
    export_docs(entity, quizzes)


if __name__ == "__main__":
    main()