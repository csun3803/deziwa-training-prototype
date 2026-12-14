"""由 sop-course-entity-s01-s10.json 生成 web/src/data/pxzPipelineIds.ts。"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).parent
ENTITY = HERE / "sop-course-entity-s01-s10.json"
OUT = HERE.parent.parent / "web" / "src" / "data" / "pxzPipelineIds.ts"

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
    # 遗留对照（重编号前）
    "JW001": "tools",
    "JW002": "safety",
    "JW003": "electrical",
    "JW004": "local",
    "JW005": "hydraulic",
    "JW006": "lube",
    "JW007": "overview",
    "JW008": "hopper",
    "JW009": "discharge",
}


def esc(s: str) -> str:
    return s.replace("\\", "\\\\").replace('"', '\\"')


def main() -> None:
    data = json.loads(ENTITY.read_text(encoding="utf-8"))
    course = data["course"]
    lines = [
        "/** 旋回年度 v2：由 sop-course-entity-s01-s10.json 生成；JW 单独流水，MD/GF/TG 共用 */",
        "",
        'import type { CourseCameraEntry, CourseModelEntry } from "@/types/training";',
        "",
        "export const PXZ_CAMERA_MASTER: CourseCameraEntry[] = [",
    ]
    for cam in course.get("cameras") or []:
        cid = cam["cameraId"]
        label = esc(cam.get("label") or cid)
        vk = VIEW_BY_CAM.get(cid)
        note = cam.get("note")
        parts = [f'cameraId: "{cid}"', f'label: "{label}"']
        if vk:
            parts.append(f'viewKey: "{vk}"')
        if note:
            parts.append(f'note: "{esc(str(note))}"')
        lines.append("  { " + ", ".join(parts) + " },")
    lines.append("];")
    lines.append("")
    lines.append("export const PXZ_MODEL_MASTER: CourseModelEntry[] = [")
    for m in course.get("models") or []:
        mid = m["modelId"]
        label = esc(m.get("label") or mid)
        note = m.get("note")
        if note:
            lines.append(f'  {{ modelId: "{mid}", label: "{label}", note: "{esc(str(note))}" }},')
        else:
            lines.append(f'  {{ modelId: "{mid}", label: "{label}" }},')
    lines.append("];")
    lines.append("")
    OUT.write_text("\n".join(lines), encoding="utf-8", newline="\n")
    print("Wrote", OUT)


if __name__ == "__main__":
    main()