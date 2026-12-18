"""由 sop-course-entity-beam.json 生成 web/src/data/pxzBeamPipelineIds.ts。"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).parent
ENTITY = HERE / "sop-course-entity-beam.json"
OUT = HERE.parent.parent / "web" / "src" / "data" / "pxzBeamPipelineIds.ts"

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
    "JWPXZ03001": "beam-top",
    "JWPXZ03002": "beam-flange",
    "JWPXZ03003": "beam-wood",
    "JWPXZ03004": "beam-rim",
}


def esc(s: str) -> str:
    return s.replace("\\", "\\\\").replace('"', '\\"')


def main() -> None:
    data = json.loads(ENTITY.read_text(encoding="utf-8"))
    course = data["course"]
    lines = [
        "/** 横梁部 v2：由 docs/旋回破碎机横梁部更换/sop-course-entity-beam.json 生成；勿手改 */",
        "",
        'import type { CourseCameraEntry, CourseModelEntry } from "@/types/training";',
        "",
        "export const PXZ_BEAM_CAMERA_MASTER: CourseCameraEntry[] = [",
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
    lines.append("export const PXZ_BEAM_MODEL_MASTER: CourseModelEntry[] = [")
    for m in course.get("models") or []:
        mid = m["modelId"]
        label = esc(m.get("label") or mid)
        lines.append(f'  {{ modelId: "{mid}", label: "{label}" }},')
    lines.append("];")
    lines.append("")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print("Wrote", OUT)


if __name__ == "__main__":
    main()
