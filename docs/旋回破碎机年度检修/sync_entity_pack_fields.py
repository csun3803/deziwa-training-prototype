"""按 pxzAnnualPack.ts 回填实体 JSON 的 targets / distractors / bindFlag / requireToolId / 步骤机位。"""
from __future__ import annotations

import json
import re
from pathlib import Path

import sys

ROOT = Path(__file__).parent
DOCS = ROOT.parent
sys.path.insert(0, str(DOCS))

from validate_pack_entity import pack_ops_by_id, pack_steps_camera

JSON_PATH = ROOT / "sop-course-entity-s01-s10.json"
PACK_TS = DOCS.parent / "web" / "src" / "data" / "pxzAnnualPack.ts"


def _label_map(pack_ids: list[str], ent_targets: list[dict]) -> list[dict]:
    by_id = {t["modelId"]: t.get("label", t["modelId"]) for t in ent_targets}
    out = []
    for mid in pack_ids:
        out.append({"modelId": mid, "label": by_id.get(mid) or mid})
    return out


def main() -> int:
    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    pack_text = PACK_TS.read_text(encoding="utf-8")
    pack = pack_ops_by_id(pack_text)
    step_cam = pack_steps_camera(pack_text)
    for ph in data["phases"]:
        for st in ph["steps"]:
            sid = st.get("id")
            if sid and sid in step_cam and step_cam[sid]:
                st["cameraId"] = step_cam[sid]
            for op in st.get("operations") or []:
                oid = op.get("id")
                prow = pack.get(oid)
                if not prow:
                    continue
                if prow["targets"]:
                    op["targets"] = _label_map(prow["targets"], op.get("targets") or [])
                if prow["distractors"]:
                    op["distractors"] = _label_map(prow["distractors"], op.get("distractors") or [])
                elif "distractors" in op and not prow["distractors"]:
                    op.pop("distractors", None)
                if prow["bindFlag"]:
                    op["bindFlag"] = prow["bindFlag"]
                if prow["requireToolId"]:
                    op["requireToolId"] = prow["requireToolId"]
                elif "requireToolId" in op and not prow["requireToolId"]:
                    op.pop("requireToolId", None)
                if prow["cameraId"]:
                    op["cameraId"] = prow["cameraId"]
                elif "cameraId" in op and not prow["cameraId"]:
                    op.pop("cameraId", None)
                opc = prow.get("onPassCameraId")
                if opc:
                    op.setdefault("onPass", {})["cameraId"] = opc
    JSON_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Patched {JSON_PATH.name} from pack")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())