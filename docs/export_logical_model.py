"""从 sop-course-entity JSON 导出与《逻辑模型》表结构对齐的落库文件（JSON + 可选 CSV）。

Excel 人读稿含演示/UE 冗余列，不入本导出；机位在 xlsx 无独立 sheet，本脚本从 entity.cameras 写出 @课程机位。
"""
from __future__ import annotations

import argparse
import csv
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

# 与 export_entity_xlsx.pack_how_from_op 同源，并补单目标 scene_select → 场景点选（PRD）
ACTION_ZH = {
    "pick": "场景点选",
    "hold_tool": "拿起工具",
    "use_tool": "持工具点选",
}


def operation_type_zh(op: dict) -> str:
    if op.get("kind") == "question":
        qt = op.get("questionType")
        if qt == "scene_select":
            n = len(op.get("targets") or [])
            return "场景点选" if n <= 1 else "场景多选题"
        if qt in ("choice", "judge"):
            return "浮层单选"
        return "浮层单选"
    return ACTION_ZH.get(op.get("actionType") or "", "场景点选")


def _pick_rows(items: list[dict], key_map: dict[str, str]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for row in items:
        out.append({cn: row.get(src) for cn, src in key_map.items()})
    return out


def _targets_cn(targets: list[dict] | None) -> list[dict[str, str]] | None:
    if not targets:
        return None
    return [{"名称": t.get("label", ""), "模型编号": t.get("modelId", "")} for t in targets]


def _distractors_cn(distractors: list[dict] | None) -> list[dict[str, str]] | None:
    if not distractors:
        return None
    return [{"名称": d.get("label", ""), "模型编号": d.get("modelId", "")} for d in distractors]


def build_logical_tables(
    entity: dict,
    *,
    course_id: str,
    pack_id: str,
    version: str,
    course_type: str,
    roles: str,
    hours: str,
    pack_status: str,
    start_score: int,
    practice_pass: int,
    phase_quiz_seeds: dict | None,
) -> dict[str, list[dict]]:
    """返回与逻辑模型对齐的 tables。"""
    course_meta = entity["course"]
    script_code = course_meta["id"]

    tables: dict[str, list[dict]] = {}

    tables["@课程"] = [
        {
            "课程ID": course_id,
            "课程名称": course_meta.get("title", ""),
            "课程类型": course_type,
            "脚本编码": script_code,
            "版本号": version,
            "状态": pack_status,
            "适用岗位": roles,
            "学时": hours,
            "现行课包ID": pack_id,
        }
    ]

    tables["@课包"] = [
        {
            "课包ID": pack_id,
            "课程ID": course_id,
            "起始分": start_score,
            "练习及格线": practice_pass,
        }
    ]

    tables["@课程机位"] = [
        {
            "机位行ID": f"{course_id}-{c['cameraId']}",
            "课程ID": course_id,
            "机位编号": c["cameraId"],
            "名称": c.get("label", ""),
            "备注": c.get("note") or "",
        }
        for c in course_meta.get("cameras") or []
    ]

    tables["@课程模型"] = [
        {
            "模型行ID": f"{course_id}-{m['modelId']}",
            "课程ID": course_id,
            "模型编号": m["modelId"],
            "名称": m.get("label", ""),
            "备注": (m.get("sceneNote") or m.get("note") or "")[:2000],
        }
        for m in course_meta.get("models") or []
    ]

    phases_out: list[dict] = []
    steps_out: list[dict] = []
    ops_out: list[dict] = []

    phase_order = 0
    for phase in entity.get("phases") or []:
        phase_order += 1
        pid = phase["id"]
        phase_row_id = f"{pack_id}-{pid}"
        quiz_ref = None
        if phase.get("quizzes"):
            quiz_ref = phase["quizzes"][0].get("id")
        phases_out.append(
            {
                "阶段ID": phase_row_id,
                "课包ID": pack_id,
                "阶段编码": pid,
                "阶段名称": phase.get("title", ""),
                "排序": phase.get("order", phase_order),
                "随堂测ID": quiz_ref or "",
            }
        )

        for step in phase.get("steps") or []:
            sid = step["id"]
            step_row_id = f"{pack_id}-{sid}"
            steps_out.append(
                {
                    "步骤ID": step_row_id,
                    "阶段ID": phase_row_id,
                    "课包ID": pack_id,
                    "步骤编号": sid,
                    "步骤名称": step.get("title", ""),
                    "排序": step.get("order", 0),
                    "风险提示": step.get("risk") or "",
                }
            )

            for op in step.get("operations") or []:
                op_id = op["id"]
                how = operation_type_zh(op)
                row: dict[str, Any] = {
                    "操作ID": op_id,
                    "步骤ID": step_row_id,
                    "课包ID": pack_id,
                    "排序": op.get("order", 0),
                    "操作名称": op.get("doneLabel", ""),
                    "操作类型": how,
                    "动画片段ID": op.get("clipId") or "",
                    "本条机位": op.get("cameraId") or "",
                    "操作指引": op.get("guide") or "",
                    "操作提示": "",
                    "正选对象": None,
                    "干扰项": None,
                    "须持工具": None,
                    "题目编号": None,
                    "题干": None,
                    "选项": None,
                    "正确答案": None,
                    "解析": None,
                    "是否否决": None,
                }

                if how in ("场景点选", "场景多选题", "拿起工具", "持工具点选"):
                    row["正选对象"] = _targets_cn(op.get("targets"))
                    row["干扰项"] = _distractors_cn(op.get("distractors"))
                    if how == "持工具点选":
                        row["须持工具"] = op.get("requireToolId") or ""
                    row["操作提示"] = op.get("prompt") or ""
                elif how == "浮层单选":
                    row["题目编号"] = op.get("quizId") or op_id
                    row["题干"] = op.get("stem") or ""
                    row["选项"] = list(op.get("options") or [])
                    ans = op.get("answer")
                    row["正确答案"] = ans if ans is not None else ""
                    row["解析"] = op.get("explain") or ""
                    row["是否否决"] = bool(op.get("examVeto")) if op.get("examVeto") is not None else False

                ops_out.append(row)

    tables["@阶段"] = phases_out
    tables["@步骤"] = steps_out
    tables["@操作"] = _strip_null_type_fields(ops_out)

    quizzes_out: list[dict] = []
    if phase_quiz_seeds:
        default_pass = int(phase_quiz_seeds.get("passDefault", 60))
        seed_by_id = {q["id"]: q for q in phase_quiz_seeds.get("quizzes") or []}
        for phase in entity.get("phases") or []:
            for ref in phase.get("quizzes") or []:
                qid = ref["id"]
                seed = seed_by_id.get(qid)
                if not seed:
                    continue
                questions = []
                qs = seed.get("questions") or []
                per_score = 100 // len(qs) if qs else 0
                remainder = 100 - per_score * len(qs)
                for i, q in enumerate(qs):
                    score = per_score + (1 if i < remainder else 0)
                    questions.append(
                        {
                            "题目ID": q.get("id", f"{qid}-{i+1}"),
                            "题干": q.get("q", ""),
                            "选项": list(q.get("options") or []),
                            "正确序号": q.get("a", 0),
                            "解析": q.get("explain", ""),
                            "分值": score,
                        }
                    )
                quizzes_out.append(
                    {
                        "随堂测ID": qid,
                        "课包ID": pack_id,
                        "阶段ID": f"{pack_id}-{seed.get('phaseId') or phase['id']}",
                        "标题": seed.get("title") or ref.get("title", ""),
                        "及格线": default_pass,
                        "题目": questions,
                        "状态": "草稿",
                    }
                )
    tables["@随堂测"] = quizzes_out
    tables["@课包资料"] = []

    return tables


def _strip_null_type_fields(ops: list[dict]) -> list[dict]:
    """各操作类型专用列：非本类型写 null 的键删掉，便于落库校验。"""
    scene_types = {"场景点选", "场景多选题", "拿起工具", "持工具点选"}
    out = []
    for row in ops:
        how = row["操作类型"]
        r = dict(row)
        if how in scene_types:
            for k in ("题目编号", "题干", "选项", "正确答案", "解析", "是否否决"):
                r.pop(k, None)
            if how != "持工具点选":
                r.pop("须持工具", None)
        elif how == "浮层单选":
            for k in ("正选对象", "干扰项", "须持工具", "操作提示"):
                r.pop(k, None)
        out.append({k: v for k, v in r.items() if v is not None and v != "" and v != []})
    return out


def write_csv_dir(tables: dict[str, list[dict]], out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, rows in tables.items():
        safe = name.replace("@", "").replace("/", "-")
        path = out_dir / f"{safe}.csv"
        if not rows:
            path.write_text("", encoding="utf-8-sig")
            continue
        fieldnames: list[str] = []
        for row in rows:
            for k in row:
                if k not in fieldnames:
                    fieldnames.append(k)
        with path.open("w", encoding="utf-8-sig", newline="") as f:
            w = csv.DictWriter(f, fieldnames=fieldnames)
            w.writeheader()
            for row in rows:
                flat = {}
                for k, v in row.items():
                    if isinstance(v, (list, dict)):
                        flat[k] = json.dumps(v, ensure_ascii=False)
                    else:
                        flat[k] = v
                w.writerow(flat)


def main() -> int:
    ap = argparse.ArgumentParser(description="Export entity JSON to logical-model import bundle")
    ap.add_argument("--entity", type=Path, required=True)
    ap.add_argument("--phase-quiz", type=Path, default=None)
    ap.add_argument("--course-id", required=True, help="Web/@课程 课程ID，如 pxz-concave")
    ap.add_argument("--pack-id", required=True, help="首版课包ID，如 pxz-concave-v01")
    ap.add_argument("--version", default="v0.1")
    ap.add_argument("--course-type", default="三维实训")
    ap.add_argument("--roles", default="机修")
    ap.add_argument("--hours", default="2.0 h")
    ap.add_argument("--status", default="草稿", help="@课程 状态，首导建议草稿")
    ap.add_argument("--start-score", type=int, default=100)
    ap.add_argument("--practice-pass", type=int, default=60)
    ap.add_argument("--out", type=Path, required=True, help="输出目录")
    ap.add_argument("--basename", default="logical-model-import")
    ap.add_argument("--csv", action="store_true", help="同时输出各表 CSV")
    args = ap.parse_args()

    entity = json.loads(args.entity.read_text(encoding="utf-8"))
    seeds = None
    if args.phase_quiz and args.phase_quiz.is_file():
        seeds = json.loads(args.phase_quiz.read_text(encoding="utf-8"))

    repo_root = args.entity.resolve().parent.parent.parent

    tables = build_logical_tables(
        entity,
        course_id=args.course_id,
        pack_id=args.pack_id,
        version=args.version,
        course_type=args.course_type,
        roles=args.roles,
        hours=args.hours,
        pack_status=args.status,
        start_score=args.start_score,
        practice_pass=args.practice_pass,
        phase_quiz_seeds=seeds,
    )

    args.out.mkdir(parents=True, exist_ok=True)
    bundle = {
        "schema": "sim-training-logical-model/1.0",
        "reference": "docs/产品设计_仿真培训/01_逻辑模型/逻辑模型_仿真培训_v0.01_20261207.md §2",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "source": {
            "entity": str(args.entity.resolve().relative_to(repo_root)).replace("\\", "/"),
            "phaseQuiz": (
                str(args.phase_quiz.resolve().relative_to(repo_root)).replace("\\", "/")
                if args.phase_quiz and args.phase_quiz.is_file()
                else None
            ),
        },
        "importNotes": [
            "@课程机位、@课程模型 按课程ID 写入，不随课包升版拷贝。",
            "@阶段/@步骤/@操作/@随堂测 按课包ID 写入。",
            "点选清单不入库；仅使用 @操作.正选对象。",
            "操作提示在浮层单选行不编制；本导出已省略。",
            "动画片段ID 写入 @操作.动画片段ID；手册/演示动画/onPass 等不进本落库包（仿真由课包 entity 另供）。",
        ],
        "tables": tables,
    }
    json_path = args.out / f"{args.basename}.json"
    json_path.write_text(json.dumps(bundle, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    if args.csv:
        write_csv_dir(tables, args.out / "csv")

    counts = ", ".join(f"{k}={len(v)}" for k, v in tables.items())
    print(f"Wrote {json_path}")
    if args.csv:
        print(f"Wrote CSV under {args.out / 'csv'}")
    print(counts)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())