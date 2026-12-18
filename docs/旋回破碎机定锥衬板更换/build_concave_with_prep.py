"""裁切草案三步 + 原定锥 S01–S14 → 新课实体（S01–S17，P01–P06）。"""
from __future__ import annotations

import copy
import json
from pathlib import Path

HERE = Path(__file__).parent
SLIM = HERE.parent / "旋回破碎机年度检修" / "sop-course-entity-s01-s10-slim-draft.json"
CONCAVE = HERE / "sop-course-entity-concave.json"
SLIM_QUIZ = HERE.parent / "旋回破碎机年度检修" / "pxz-phase-quiz-seeds-slim-draft.json"
QUIZ_OUT = HERE / "pxz-concave-phase-quiz-seeds.json"
MERGED_MARKER = "含开工准备"

STEP_OFFSET = 3
MERGED_NOTE = (
    "定锥衬板更换（含开工准备）：前 3 步来自年度裁切草案（工装、停机与标示、许可与防护），"
    "后 14 步为原 5.7 换板 S01–S14，重编号为 S04–S17。Web 与文档以本 JSON 为真源。"
)

PREP_CLIP_NOTES = {
    "S01.OP1": "正选工装点中后变绿并保持；干扰项点选闪红不计入",
    "S01.OP2": "浮层单选题 QP01",
    "S02.OP1": "浮层 Q16；答对后显示三台停机确认体",
    "S02.OP2": "点选三台已停设备确认",
    "S02.OP3": "演示入场四角警示牌悬空琥珀闪烁；点选后牌落下，乱序点齐即可",
    "S03.OP1": "打开许可箱，显示许可项",
    "S03.OP2": "勾选起重、高处作业许可",
    "S03.OP3": "四项 PPE 穿戴状态（顺序不限）",
}


def step_num(step_id: str) -> int:
    return int(step_id[1:])


def bump_step_id(step_id: str, delta: int) -> str:
    return f"S{step_num(step_id) + delta:02d}"


def bump_op_id(op_id: str, delta: int) -> str:
    step, rest = op_id.split(".", 1)
    return f"{bump_step_id(step, delta)}.{rest}"


def renumber_step_tree(step: dict, delta: int) -> dict:
    st = copy.deepcopy(step)
    old_id = st["id"]
    new_id = bump_step_id(old_id, delta)
    st["id"] = new_id
    st["animationId"] = f"anim.pxz-concave.{new_id.lower()}.demo"
    for i, op in enumerate(st.get("operations") or [], start=1):
        op["id"] = f"{new_id}.OP{i}"
        op["order"] = i
        op["clipId"] = f"clip.pxz-concave.{new_id.lower()}.op{i}"
    return st


def prep_phases_from_slim(slim: dict) -> list[dict]:
    phases = []
    for ph in slim["phases"]:
        p = copy.deepcopy(ph)
        for st in p.get("steps") or []:
            sid = st["id"]
            st["animationId"] = f"anim.pxz-concave.{sid.lower()}.demo"
            for i, op in enumerate(st.get("operations") or [], start=1):
                op["id"] = f"{sid}.OP{i}"
                op["order"] = i
                cid = f"clip.pxz-concave.{sid.lower()}.op{i}"
                op["clipId"] = cid
                if op.get("quizId") == "Q01":
                    op["quizId"] = "QP01"
                note = PREP_CLIP_NOTES.get(f"{sid}.OP{i}")
                if note:
                    op["clipNote"] = note
        if p.get("quizzes"):
            for q in p["quizzes"]:
                if q["id"].startswith("pxz-annual"):
                    q["id"] = q["id"].replace("pxz-annual", "pxz-concave")
        phases.append(p)
    return phases


def merge_catalog(concave_course: dict, slim_course: dict) -> None:
    cams = {c["cameraId"]: c for c in concave_course.get("cameras") or []}
    for c in slim_course.get("cameras") or []:
        cams.setdefault(c["cameraId"], c)
    concave_course["cameras"] = sorted(cams.values(), key=lambda x: x["cameraId"])

    models = {m["modelId"]: m for m in concave_course.get("models") or []}
    for m in slim_course.get("models") or []:
        models.setdefault(m["modelId"], m)
    concave_course["models"] = sorted(models.values(), key=lambda x: x["modelId"])


def tail_phases_from_concave(concave: dict) -> list[dict]:
    """取原定锥阶段（未合并时 S01 起；勿对已合并实体重复跑本脚本）。"""
    notes = concave.get("course", {}).get("notes") or ""
    if MERGED_MARKER in notes:
        raise SystemExit(
            "sop-course-entity-concave.json 已是合并课；请 git checkout 该文件与 pxz-concave-phase-quiz-seeds.json 后再跑。"
        )
    tail: list[dict] = []
    for ph in concave["phases"]:
        p = copy.deepcopy(ph)
        p["id"] = f"P{int(p['id'][1:]) + STEP_OFFSET:02d}"
        p["order"] = int(p["id"][1:])
        for q in p.get("quizzes") or []:
            if q["id"] == "pxz-concave-p01":
                q["id"] = "pxz-concave-p04"
            elif q["id"] == "pxz-concave-p03":
                q["id"] = "pxz-concave-p06"
        p["steps"] = [renumber_step_tree(st, STEP_OFFSET) for st in p.get("steps") or []]
        tail.append(p)
    return tail


def build_entity() -> dict:
    slim = json.loads(SLIM.read_text(encoding="utf-8"))
    concave = json.loads(CONCAVE.read_text(encoding="utf-8"))
    merged = copy.deepcopy(concave)
    merged["course"]["notes"] = MERGED_NOTE
    merge_catalog(merged["course"], slim["course"])
    merged["phases"] = prep_phases_from_slim(slim) + tail_phases_from_concave(concave)
    pq = merged.get("conventions", {}).get("phaseQuiz")
    if isinstance(pq, dict):
        pq = copy.deepcopy(pq)
        pq["rollout"] = "P02–P03 开工准备卷；P04 作业准备；P06 安装要点；练习/考核不出阶段卷"
        merged.setdefault("conventions", {})["phaseQuiz"] = pq
    return merged


def build_merged_phase_quizzes(slim_quiz: dict, old_quiz: dict) -> dict:
    by_id: dict[str, dict] = {q["id"]: copy.deepcopy(q) for q in old_quiz.get("quizzes") or []}

    if "pxz-concave-p01" in by_id:
        p04 = by_id.pop("pxz-concave-p01")
        p04["id"] = "pxz-concave-p04"
        p04["phaseId"] = "P04"
        for qu in p04.get("questions") or []:
            exp = qu.get("explain") or ""
            if "S03/Q01" in exp:
                qu["explain"] = exp.replace("S03/Q01", "S06/Q01")
        by_id["pxz-concave-p04"] = p04

    if "pxz-concave-p03" in by_id:
        p06 = by_id.pop("pxz-concave-p03")
        p06["id"] = "pxz-concave-p06"
        p06["phaseId"] = "P06"
        by_id["pxz-concave-p06"] = p06

    for q in slim_quiz.get("quizzes") or []:
        q2 = copy.deepcopy(q)
        q2["id"] = q2["id"].replace("pxz-annual", "pxz-concave")
        q2["phaseId"] = {"pxz-concave-p02": "P02", "pxz-concave-p03": "P03"}.get(q2["id"], q2.get("phaseId"))
        by_id[q2["id"]] = q2

    order = ["pxz-concave-p02", "pxz-concave-p03", "pxz-concave-p04", "pxz-concave-p06"]
    quizzes = [by_id[i] for i in order if i in by_id]
    return {"passDefault": old_quiz.get("passDefault", 60), "quizzes": quizzes}


def main() -> None:
    slim_quiz = json.loads(SLIM_QUIZ.read_text(encoding="utf-8"))
    concave = json.loads(CONCAVE.read_text(encoding="utf-8"))
    if MERGED_MARKER not in (concave.get("course", {}).get("notes") or ""):
        old_quiz = json.loads(QUIZ_OUT.read_text(encoding="utf-8"))
        merged = build_entity()
        CONCAVE.write_text(json.dumps(merged, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("Wrote", CONCAVE)
        quiz_out = build_merged_phase_quizzes(slim_quiz, old_quiz)
        QUIZ_OUT.write_text(json.dumps(quiz_out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("Wrote", QUIZ_OUT)
    else:
        # 已合并：仅刷新阶段卷（若 seeds 仍是旧版）
        seeds = json.loads(QUIZ_OUT.read_text(encoding="utf-8"))
        if any(q.get("id") == "pxz-concave-p01" for q in seeds.get("quizzes") or []):
            old_quiz = seeds
            quiz_out = build_merged_phase_quizzes(slim_quiz, old_quiz)
            QUIZ_OUT.write_text(json.dumps(quiz_out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            print("Wrote", QUIZ_OUT)
        print("Entity already merged; ue_concave_clips.py 请手维或从 git 基准重跑 shift。")


if __name__ == "__main__":
    main()