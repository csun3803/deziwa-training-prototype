"""由 sop-course-entity-concave.json 生成 web/src/data/pxzConcavePipelineIds.ts。"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).parent
ENTITY = HERE / "sop-course-entity-concave.json"
OUT = HERE.parent.parent / "web" / "src" / "data" / "pxzConcavePipelineIds.ts"

VIEW_BY_CAM = {
    "JWPXZ01001": "tools",
    "JWPXZ01002": "safety",
    "JWPXZ01003": "electrical",
    "JWPXZ01004": "local",
    "JWPXZ01005": "hydraulic",
    "JWPXZ01006": "lube",
    "JWPXZ01007": "overview",
    "JWPXZ01008": "hopper",
    "JWPXZ01009": "discharge",
    "JWPXZ02001": "concave-over",
    "JWPXZ02002": "concave-layer",
    "JWPXZ02003": "concave-pour",
    "JWPXZ02004": "concave-gap",
}


def esc(s: str) -> str:
    return s.replace("\\", "\\\\").replace('"', '\\"')


def main() -> None:
    data = json.loads(ENTITY.read_text(encoding="utf-8"))
    course = data["course"]
    lines = [
        "/** 定锥 v2：由 docs/旋回破碎机定锥衬板更换/sop-course-entity-concave.json 生成；勿手改 */",
        "",
        'import type { CourseCameraEntry, CourseModelEntry } from "@/types/training";',
        "",
        "export const PXZ_CONCAVE_CAMERA_MASTER: CourseCameraEntry[] = [",
    ]
    for cam in course.get("cameras") or []:
        cid = cam["cameraId"]
        label = esc(cam.get("label") or cid)
        vk = VIEW_BY_CAM.get(cid)
        if vk:
            lines.append(f'  {{ cameraId: "{cid}", label: "{label}", viewKey: "{vk}" }},')
        else:
            lines.append(f'  {{ cameraId: "{cid}", label: "{label}" }},')
    lines.append("];")
    lines.append("")
    lines.append("export const PXZ_CONCAVE_MODEL_MASTER: CourseModelEntry[] = [")
    for m in course.get("models") or []:
        mid = m["modelId"]
        label = esc(m.get("label") or mid)
        lines.append(f'  {{ modelId: "{mid}", label: "{label}" }},')
    lines.append("];")
    lines.append("")
    OUT.write_text("\n".join(lines), encoding="utf-8", newline="\n")
    print("Wrote", OUT)


if __name__ == "__main__":
    main()