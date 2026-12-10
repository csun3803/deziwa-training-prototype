"""从损坏的 entity 按 label 恢复唯一 id，再按 concave_id_v2（JW 单独；MD/GF/TG 共用流水）重编号。"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from concave_id_v2 import (
    CC,
    V2_RE,
    apply_id_mapping,
    assert_unique_course_flow,
    build_step_order_mapping,
    concave_id,
    write_mapping_artifact,
)

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
ENTITY = HERE / "sop-course-entity-concave.json"
MAP_OUT = HERE / "concave-id-step-order-map.json"
FILES = [
    HERE / "_gen_concave_entity.py",
    HERE / "_gen_concave_pack.py",
    HERE / "ue_concave_clips.py",
    ROOT / "web" / "src" / "data" / "pxzConcavePack.ts",
    ROOT / "web" / "src" / "data" / "pxzConcavePipelineIds.ts",
    ROOT / "web" / "src" / "lib" / "sim-camera-view.ts",
    ROOT / "web" / "src" / "lib" / "lesson-scene-layers.ts",
    ROOT / "web" / "src" / "components" / "sim" / "CrusherModel.ts",
    ROOT / "web" / "src" / "components" / "sim" / "CrusherCanvas.tsx",
    ROOT / "web" / "src" / "pages" / "sim" / "PxzAnnualPage.tsx",
    ROOT / ".cursor" / "skills" / "sop-course-script" / "model-catalog.md",
]


def _fam(pid: str) -> str:
    return pid[:2] if pid else "MD"


def assign_temp_catalog_ids(entity: dict[str, Any]) -> dict[str, str]:
    """label → 临时唯一 v2 id（900 段），供重排前占位。"""
    course = entity["course"]
    label_to_temp: dict[str, str] = {}
    seq = 900

    for m in course.get("models", []):
        fam = _fam(m.get("modelId", "MDPXZ02001"))
        label = m["label"]
        while not V2_RE.match(concave_id(fam, seq)) or seq > 998:
            seq += 1
        tid = concave_id(fam, seq)
        label_to_temp[label] = tid
        m["modelId"] = tid
        seq += 1

    for c in course.get("cameras", []):
        label = c["label"]
        while seq <= 998:
            tid = concave_id("JW", seq)
            if V2_RE.match(tid):
                label_to_temp[label] = tid
                c["cameraId"] = tid
                seq += 1
                break
            seq += 1

    return label_to_temp


def _patch_ops(entity: dict[str, Any], label_to_id: dict[str, str]) -> None:
    for ph in entity.get("phases", []):
        for st in ph.get("steps", []):
            cam = st.get("camera")
            if st.get("cameraId") and cam:
                pass
            label_cam = st.get("camera")  # chinese in annual, concave uses cameraId
            cid = st.get("cameraId")
            if cid:
                for c in entity["course"].get("cameras", []):
                    if c.get("cameraId") == cid:
                        break
            for op in st.get("operations", []):
                if op.get("requireToolId"):
                    for t in op.get("targets", []):
                        if t.get("label") and "tool" in op.get("actionType", ""):
                            op["requireToolId"] = label_to_id.get(t["label"], op["requireToolId"])
                lab_from_req = None
                for t in op.get("targets", []):
                    lbl = t.get("label")
                    if lbl and lbl in label_to_id:
                        t["modelId"] = label_to_id[lbl]
                    if op.get("requireToolId") and t.get("modelId") == op.get("requireToolId"):
                        lab_from_req = lbl
                if op.get("requireToolId") and lab_from_req:
                    op["requireToolId"] = label_to_id.get(lab_from_req, op["requireToolId"])
                onp = op.get("onPass") or {}
                if onp.get("revealModelIds"):
                    fixed = []
                    for mid in onp["revealModelIds"]:
                        m = next(
                            (x for x in entity["course"]["models"] if x.get("modelId") == mid),
                            None,
                        )
                        if m and m["label"] in label_to_id:
                            fixed.append(label_to_id[m["label"]])
                        elif mid in label_to_id.values():
                            fixed.append(mid)
                    onp["revealModelIds"] = fixed
                if onp.get("cameraId"):
                    for c in entity["course"]["cameras"]:
                        if c["cameraId"] == onp["cameraId"] or c["label"] in label_to_id:
                            pass
            # step default camera by id match cameras list
            if st.get("cameraId"):
                for c in entity["course"]["cameras"]:
                    if c["cameraId"] == st["cameraId"]:
                        break


def fix_refs_by_label(entity: dict[str, Any], label_to_id: dict[str, str]) -> None:
    id_by_label = dict(label_to_id)
    for m in entity["course"]["models"]:
        id_by_label[m["label"]] = m["modelId"]
    for c in entity["course"]["cameras"]:
        id_by_label[c["label"]] = c["cameraId"]

    cam_by_id = {c["cameraId"]: c for c in entity["course"]["cameras"]}
    model_by_label = {m["label"]: m for m in entity["course"]["models"]}

    for ph in entity.get("phases", []):
        for st in ph.get("steps", []):
            for op in st.get("operations", []):
                for t in op.get("targets", []):
                    lbl = t.get("label")
                    if lbl in model_by_label:
                        t["modelId"] = model_by_label[lbl]["modelId"]
                rid = op.get("requireToolId")
                if rid:
                    for t in op.get("targets", []):
                        if t.get("modelId") and _fam(t["modelId"]) == "TG":
                            op["requireToolId"] = t["modelId"]
                            break
                onp = op.get("onPass") or {}
                rev = onp.get("revealModelIds")
                if rev:
                    new_rev = []
                    for lbl in ("横梁吊离空位", "主轴已吊出位置"):
                        if lbl in model_by_label and lbl in str(op.get("clipNote", "")):
                            pass
                    if op.get("quizId") == "Q00":
                        new_rev = [
                            model_by_label["横梁吊离空位"]["modelId"],
                            model_by_label["主轴已吊出位置"]["modelId"],
                        ]
                    else:
                        for mid in rev:
                            m = next((x for x in entity["course"]["models"] if x["modelId"] == mid), None)
                            if m:
                                new_rev.append(m["modelId"])
                            else:
                                new_rev.append(mid)
                    onp["revealModelIds"] = new_rev
                if onp.get("revealModelIds") and op.get("quizId") == "Q00":
                    onp["revealModelIds"] = [
                        model_by_label["横梁吊离空位"]["modelId"],
                        model_by_label["主轴已吊出位置"]["modelId"],
                    ]
                if op.get("id") == "S03.OP1" and onp.get("revealModelIds"):
                    onp["revealModelIds"] = [model_by_label["偏心套覆盖物"]["modelId"]]


def rewrite_scene_notes(entity: dict[str, Any]) -> None:
    """sceneNote / clipNote 内 id 引用：按当前 catalog id 文本替换（已由 mapping 统一处理）。"""
    pass


def rewire_camera_ids(entity: dict[str, Any], pre_cameras: list[tuple[str, str]]) -> None:
    old_to_label = {oid: lab for oid, lab in pre_cameras}
    new_by_label = {c["label"]: c["cameraId"] for c in entity["course"]["cameras"]}

    def fix_cam(cid: str | None) -> str | None:
        if not cid:
            return cid
        lab = old_to_label.get(cid)
        if lab:
            return new_by_label.get(lab, cid)
        return cid

    for ph in entity.get("phases", []):
        for st in ph.get("steps", []):
            st["cameraId"] = fix_cam(st.get("cameraId"))
            for op in st.get("operations", []):
                op["cameraId"] = fix_cam(op.get("cameraId"))
                onp = op.get("onPass") or {}
                if onp.get("cameraId"):
                    onp["cameraId"] = fix_cam(onp["cameraId"])


def recover_entity(entity: dict[str, Any]) -> None:
    pre_cameras = [(c["cameraId"], c["label"]) for c in entity["course"].get("cameras", [])]
    label_to_temp = assign_temp_catalog_ids(entity)
    rewire_camera_ids(entity, pre_cameras)
    fix_refs_by_label(entity, label_to_temp)


def main() -> None:
    entity = json.loads(ENTITY.read_text(encoding="utf-8"))
    recover_entity(entity)
    mapping = build_step_order_mapping(entity)
    text = json.dumps(entity, ensure_ascii=False, indent=2)
    text = apply_id_mapping(text, mapping)
    entity = json.loads(text)
    all_ids = re.findall(r"(?:MD|GF|TG|JW)PXZ02\d{3}", json.dumps(entity))
    assert_unique_course_flow(list(set(all_ids)))
    ENTITY.write_text(json.dumps(entity, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    write_mapping_artifact(mapping, ENTITY, MAP_OUT)

    for path in FILES:
        if not path.is_file():
            continue
        t = path.read_text(encoding="utf-8")
        n = apply_id_mapping(t, mapping)
        if n != t:
            path.write_text(n, encoding="utf-8", newline="\n")
            print("updated", path.relative_to(ROOT))

    print("recover+renumber OK", len(set(all_ids)), "ids")
    print("NOTE: 真源为 entity；_gen_concave_entity.py 若与 entity 不一致请按 entity 手改或重生成。")


if __name__ == "__main__":
    main()