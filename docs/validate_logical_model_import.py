"""校验逻辑模型落库 JSON 与 entity 一致、外键与操作剖面合法。仅标准库。"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

DOCS = Path(__file__).parent
sys.path.insert(0, str(DOCS))

from export_logical_model import build_logical_tables

SCENE_TYPES = frozenset({"场景点选", "场景多选题", "拿起工具", "持工具点选"})
REQUIRED_TABLES = (
    "@课程",
    "@课包",
    "@课程机位",
    "@课程模型",
    "@阶段",
    "@步骤",
    "@操作",
    "@随堂测",
    "@课包资料",
)

DEFAULT_CHECKS: list[tuple[Path, Path, str, str]] = [
    (
        DOCS / "旋回破碎机定锥衬板更换/旋回破碎机定锥衬板更换-逻辑模型导入/pxz-concave-logical-model.json",
        DOCS / "旋回破碎机定锥衬板更换/sop-course-entity-concave.json",
        "pxz-concave",
        "pxz-concave-v01",
    ),
]


def _err(errors: list[str], msg: str) -> None:
    errors.append(msg)


def validate_bundle_structure(bundle: dict, errors: list[str]) -> None:
    if bundle.get("schema") != "sim-training-logical-model/1.0":
        _err(errors, f"schema 应为 sim-training-logical-model/1.0，实际 {bundle.get('schema')!r}")
    tables = bundle.get("tables")
    if not isinstance(tables, dict):
        _err(errors, "tables 缺失或不是对象")
        return
    for name in REQUIRED_TABLES:
        if name not in tables:
            _err(errors, f"tables 缺少 {name}")
        elif not isinstance(tables[name], list):
            _err(errors, f"{name} 应为数组")
    if len(tables.get("@课程") or []) != 1:
        _err(errors, "@课程 应恰好 1 行")
    if len(tables.get("@课包") or []) != 1:
        _err(errors, "@课包 应恰好 1 行")


def validate_fks_and_ops(bundle: dict, errors: list[str]) -> None:
    tables = bundle["tables"]
    course_id = tables["@课程"][0]["课程ID"]
    pack_id = tables["@课包"][0]["课包ID"]
    if tables["@课包"][0]["课程ID"] != course_id:
        _err(errors, "@课包.课程ID 与 @课程.课程ID 不一致")
    if tables["@课程"][0]["现行课包ID"] != pack_id:
        _err(errors, "@课程.现行课包ID 与 @课包.课包ID 不一致")

    model_ids = {r["模型编号"] for r in tables["@课程模型"]}
    camera_ids = {r["机位编号"] for r in tables["@课程机位"]}
    phase_ids = {r["阶段ID"] for r in tables["@阶段"]}
    step_ids = {r["步骤ID"] for r in tables["@步骤"]}
    quiz_ids = {r["随堂测ID"] for r in tables["@随堂测"]}

    for row in tables["@课程机位"]:
        if row["课程ID"] != course_id:
            _err(errors, f"机位 {row['机位编号']} 课程ID 错误")
    for row in tables["@课程模型"]:
        if row["课程ID"] != course_id:
            _err(errors, f"模型 {row['模型编号']} 课程ID 错误")

    for row in tables["@阶段"]:
        if row["课包ID"] != pack_id:
            _err(errors, f"阶段 {row['阶段编码']} 课包ID 错误")
        qid = row.get("随堂测ID") or ""
        if qid and qid not in quiz_ids:
            _err(errors, f"阶段 {row['阶段编码']} 随堂测ID {qid} 不在 @随堂测")

    for row in tables["@步骤"]:
        if row["课包ID"] != pack_id:
            _err(errors, f"步骤 {row['步骤编号']} 课包ID 错误")
        if row["阶段ID"] not in phase_ids:
            _err(errors, f"步骤 {row['步骤编号']} 阶段ID 无效")

    op_ids: set[str] = set()
    for row in tables["@操作"]:
        oid = row["操作ID"]
        if oid in op_ids:
            _err(errors, f"操作ID 重复: {oid}")
        op_ids.add(oid)
        if row["课包ID"] != pack_id:
            _err(errors, f"操作 {oid} 课包ID 错误")
        if row["步骤ID"] not in step_ids:
            _err(errors, f"操作 {oid} 步骤ID 无效")
        how = row["操作类型"]
        cam = row.get("本条机位") or ""
        if cam and cam not in camera_ids:
            _err(errors, f"操作 {oid} 机位 {cam} 未登记")
        if how in SCENE_TYPES:
            targets = row.get("正选对象") or []
            if how == "场景点选" and len(targets) != 1:
                _err(errors, f"操作 {oid} 场景点选须 1 个正选，实际 {len(targets)}")
            if how == "场景多选题" and len(targets) < 2:
                _err(errors, f"操作 {oid} 场景多选题须 ≥2 正选")
            if how == "拿起工具" and len(targets) != 1:
                _err(errors, f"操作 {oid} 拿起工具须 1 个正选")
            if how == "持工具点选":
                if len(targets) != 1:
                    _err(errors, f"操作 {oid} 持工具点选须 1 个正选")
                rt = row.get("须持工具") or ""
                if not rt:
                    _err(errors, f"操作 {oid} 持工具点选缺少须持工具")
                elif rt not in model_ids:
                    _err(errors, f"操作 {oid} 须持工具 {rt} 未登记")
            forbidden = ("题干", "选项", "正确答案", "题目编号")
            if any(k in row for k in forbidden):
                _err(errors, f"操作 {oid} 场景类不应含浮层字段")
            for t in targets + (row.get("干扰项") or []):
                mid = t.get("模型编号") or ""
                if mid and mid not in model_ids:
                    _err(errors, f"操作 {oid} 模型 {mid} 未在 @课程模型 登记")
        elif how == "浮层单选":
            if "正选对象" in row or "干扰项" in row or "操作提示" in row:
                _err(errors, f"操作 {oid} 浮层单选不应含点选剖面")
            opts = row.get("选项") or []
            if len(opts) < 2:
                _err(errors, f"操作 {oid} 浮层选项不足")
            ans = row.get("正确答案")
            if ans is None or ans < 0 or ans >= len(opts):
                _err(errors, f"操作 {oid} 正确答案下标无效")
        else:
            _err(errors, f"操作 {oid} 未知操作类型 {how!r}")

    for row in tables["@随堂测"]:
        if row["课包ID"] != pack_id:
            _err(errors, f"随堂测 {row['随堂测ID']} 课包ID 错误")
        if row["阶段ID"] not in phase_ids:
            _err(errors, f"随堂测 {row['随堂测ID']} 阶段ID 无效")
        total = sum(int(q.get("分值") or 0) for q in row.get("题目") or [])
        if total != 100 and row.get("题目"):
            _err(errors, f"随堂测 {row['随堂测ID']} 题目分值合计 {total}≠100")


def entity_op_fingerprint(entity: dict) -> list[str]:
    out: list[str] = []
    for phase in entity.get("phases") or []:
        for step in phase.get("steps") or []:
            for op in step.get("operations") or []:
                out.append(op["id"])
    return out


def validate_matches_entity(
    bundle: dict,
    entity_path: Path,
    course_id: str,
    pack_id: str,
    phase_quiz_path: Path | None,
    errors: list[str],
) -> None:
    entity = json.loads(entity_path.read_text(encoding="utf-8"))
    seeds = None
    if phase_quiz_path and phase_quiz_path.is_file():
        seeds = json.loads(phase_quiz_path.read_text(encoding="utf-8"))
    tables = build_logical_tables(
        entity,
        course_id=course_id,
        pack_id=pack_id,
        version=bundle["tables"]["@课程"][0].get("版本号", "v0.1"),
        course_type=bundle["tables"]["@课程"][0].get("课程类型", "三维实训"),
        roles=bundle["tables"]["@课程"][0].get("适用岗位", "机修"),
        hours=bundle["tables"]["@课程"][0].get("学时", "2.0 h"),
        pack_status=bundle["tables"]["@课程"][0].get("状态", "草稿"),
        start_score=int(bundle["tables"]["@课包"][0].get("起始分", 100)),
        practice_pass=int(bundle["tables"]["@课包"][0].get("练习及格线", 60)),
        phase_quiz_seeds=seeds,
    )
    for name in REQUIRED_TABLES:
        if len(tables.get(name) or []) != len(bundle["tables"].get(name) or []):
            _err(
                errors,
                f"{name} 行数与 entity 导出不一致: 文件={len(bundle['tables'].get(name) or [])} "
                f"期望={len(tables.get(name) or [])}",
            )
    file_ops = [r["操作ID"] for r in bundle["tables"]["@操作"]]
    exp_ops = [r["操作ID"] for r in tables["@操作"]]
    if file_ops != exp_ops:
        _err(errors, "操作链顺序/ID 与 entity 不一致（请重新 export_logical_model）")
    ent_ops = entity_op_fingerprint(entity)
    if len(ent_ops) != len(exp_ops):
        _err(errors, f"entity 操作数 {len(ent_ops)} ≠ 导出 {len(exp_ops)}")


def validate_file(
    bundle_path: Path,
    entity_path: Path | None,
    course_id: str,
    pack_id: str,
    phase_quiz_path: Path | None,
) -> list[str]:
    errors: list[str] = []
    bundle = json.loads(bundle_path.read_text(encoding="utf-8"))
    validate_bundle_structure(bundle, errors)
    if not errors:
        validate_fks_and_ops(bundle, errors)
    if entity_path and entity_path.is_file() and not errors:
        validate_matches_entity(bundle, entity_path, course_id, pack_id, phase_quiz_path, errors)
    return errors


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate logical-model import JSON bundle")
    ap.add_argument("--bundle", type=Path, action="append", help="主包 json；可重复")
    ap.add_argument("--default-courses", action="store_true", help="校验仓库内已定锥默认包")
    args = ap.parse_args()

    jobs: list[tuple[Path, Path | None, str, str, Path | None]] = []
    if args.default_courses or not args.bundle:
        for b, ent, cid, pid in DEFAULT_CHECKS:
            pq = DOCS / "旋回破碎机定锥衬板更换/pxz-concave-phase-quiz-seeds.json"
            jobs.append((b, ent, cid, pid, pq))
    for bp in args.bundle or []:
        jobs.append((bp, None, "", "", None))

    failed = False
    for bundle_path, entity_path, course_id, pack_id, pq in jobs:
        label = bundle_path.name
        print(f"--- validate_logical_model_import: {label} ---")
        if not bundle_path.is_file():
            print(f"MISSING {bundle_path}")
            failed = True
            continue
        errors = validate_file(bundle_path, entity_path, course_id, pack_id, pq)
        if errors:
            failed = True
            for e in errors:
                print(f"  ERROR: {e}")
        else:
            tables = json.loads(bundle_path.read_text(encoding="utf-8"))["tables"]
            counts = ", ".join(f"{k}={len(v)}" for k, v in tables.items())
            print(f"  OK ({counts})")
        print()

    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())