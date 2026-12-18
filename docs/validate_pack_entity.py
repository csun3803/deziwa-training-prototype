"""实体 JSON 与课包种子：targets / 工具 / 机位 对齐。"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

DOCS = Path(__file__).parent
ANNUAL = DOCS / "旋回破碎机年度检修"
CONCAVE = DOCS / "旋回破碎机定锥衬板更换"
BEAM = DOCS / "旋回破碎机横梁部更换"
SHAFT = DOCS / "旋回破碎机主轴部更换"
DRIVE = DOCS / "旋回破碎机传动部与联轴部更换"
WEB_DATA = DOCS.parent / "web" / "src" / "data"

COURSES: list[tuple[Path, Path, str]] = [
    (ANNUAL / "sop-course-entity-s01-s10.json", WEB_DATA / "pxzAnnualPack.ts", "SOP-PXZ-ANNUAL"),
    (CONCAVE / "sop-course-entity-concave.json", WEB_DATA / "pxzConcavePack.ts", "SOP-PXZ-CONCAVE"),
    (BEAM / "sop-course-entity-beam.json", WEB_DATA / "pxzBeamPack.ts", "SOP-PXZ-BEAM"),
    (SHAFT / "sop-course-entity-shaft.json", WEB_DATA / "pxzShaftPack.ts", "SOP-PXZ-SHAFT"),
    (DRIVE / "sop-course-entity-drive.json", WEB_DATA / "pxzDrivePack.ts", "SOP-PXZ-DRIVE"),
]

ID_RE = re.compile(r'id:\s*"(S\d+\.OP\d+)"')
STEP_ID_RE = re.compile(r'stepId:\s*"(S\d+)"')
MODEL_ID_RE = re.compile(r'["\']?modelId["\']?\s*:\s*"([^"]+)"')
BIND_FLAG_RE = re.compile(r'bindFlag:\s*"([^"]+)"')
REQUIRE_TOOL_RE = re.compile(r'requireToolId:\s*"([^"]+)"')
# v2：{族2}PXZ{课码2}{流水3} → 族+PXZ 后固定 5 位数字
CAMERA_ID_RE = re.compile(
    r'cameraId:\s*"(cam\.[^"]+|(?:MD|GF|TG|JW)\d{3}|(?:MD|GF|TG|JW)PXZ\d{5})"'
)


def _slice_after(text: str, needle: str, stop_patterns: list[re.Pattern[str]]) -> str:
    i = text.find(needle)
    if i < 0:
        return ""
    rest = text[i + len(needle) :]
    end = len(rest)
    for pat in stop_patterns:
        m = pat.search(rest)
        if m:
            end = min(end, m.start())
    return rest[:end]


def _slice_op_chunk(text: str, op_id: str) -> str:
    return _slice_after(
        text,
        f'id: "{op_id}"',
        [re.compile(r'\bid:\s*"S\d+\.OP\d+"'), re.compile(r"\n            op\(")],
    )


def _slice_step_chunk(text: str, step_id: str) -> str:
    return _slice_after(
        text,
        f'stepId: "{step_id}"',
        [STEP_ID_RE],
    )


def _ids_in_section(chunk: str, key: str) -> list[str]:
    m = re.search(rf"{key}:\s*\[", chunk)
    if not m:
        return []
    sub = chunk[m.end() :]
    # 单行 targets / distractors（定锥课包等）取到首个 ]
    inline = re.match(r"([^\]]*)\]", sub)
    if inline:
        return MODEL_ID_RE.findall(inline.group(1))
    buf: list[str] = []
    for line in sub.splitlines():
        if "]" in line:
            buf.append(line.split("]")[0])
            break
        buf.append(line)
    return MODEL_ID_RE.findall("\n".join(buf))


def _on_pass_camera(chunk: str) -> str | None:
    if "onPass:" not in chunk:
        return None
    sub = chunk[chunk.find("onPass:") : chunk.find("onPass:") + 600]
    m = CAMERA_ID_RE.search(sub)
    return m.group(1) if m else None


def pack_ops_by_id(text: str) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for m in ID_RE.finditer(text):
        op_id = m.group(1)
        chunk = _slice_op_chunk(text, op_id)
        cam = CAMERA_ID_RE.search(chunk)
        out[op_id] = {
            "targets": _ids_in_section(chunk, "targets"),
            "distractors": _ids_in_section(chunk, "distractors"),
            "bindFlag": (m.group(1) if (m := BIND_FLAG_RE.search(chunk)) else None),
            "requireToolId": (m.group(1) if (m := REQUIRE_TOOL_RE.search(chunk)) else None),
            "cameraId": cam.group(1) if cam else None,
            "onPassCameraId": _on_pass_camera(chunk),
        }
    return out


def pack_steps_camera(text: str) -> dict[str, str | None]:
    out: dict[str, str | None] = {}
    for m in STEP_ID_RE.finditer(text):
        sid = m.group(1)
        chunk = _slice_step_chunk(text, sid)
        cam = CAMERA_ID_RE.search(chunk)
        out[sid] = cam.group(1) if cam else None
    return out


def entity_ops(data: dict) -> list[dict]:
    rows: list[dict] = []
    for ph in data["phases"]:
        for st in ph["steps"]:
            for op in st.get("operations") or []:
                rows.append(op)
    return rows


def target_ids(op: dict) -> list[str]:
    return [t["modelId"] for t in (op.get("targets") or []) if t.get("modelId")]


def distractor_ids(op: dict) -> list[str]:
    return [t["modelId"] for t in (op.get("distractors") or []) if t.get("modelId")]


def validate_course(json_path: Path, pack_path: Path, label: str) -> list[str]:
    data = json.loads(json_path.read_text(encoding="utf-8"))
    pack_text = pack_path.read_text(encoding="utf-8")
    pack = pack_ops_by_id(pack_text)
    step_cam = pack_steps_camera(pack_text)
    bad: list[str] = []
    for op in entity_ops(data):
        oid = op.get("id")
        if not oid:
            continue
        prow = pack.get(oid)
        if not prow:
            bad.append(f"[{label}] {oid}: missing in pack")
            continue
        et = sorted(target_ids(op))
        pt = sorted(prow["targets"])
        if et and pt and et != pt:
            bad.append(f"[{label}] {oid}: targets entity {et!r} pack {pt!r}")
        elif et and not pt:
            bad.append(f"[{label}] {oid}: entity has targets but pack empty")
        ed = sorted(distractor_ids(op))
        pd = sorted(prow["distractors"])
        if ed and pd and ed != pd:
            bad.append(f"[{label}] {oid}: distractors entity {ed!r} pack {pd!r}")
        rt = op.get("requireToolId")
        if rt and prow["requireToolId"] != rt:
            bad.append(f"[{label}] {oid}: requireToolId entity {rt!r} pack {prow['requireToolId']!r}")
        bf = op.get("bindFlag")
        if bf and prow["bindFlag"] != bf:
            bad.append(f"[{label}] {oid}: bindFlag entity {bf!r} pack {prow['bindFlag']!r}")
        ec = op.get("cameraId")
        if ec and prow["cameraId"] != ec:
            bad.append(f"[{label}] {oid}: cameraId entity {ec!r} pack {prow['cameraId']!r}")
        opc = (op.get("onPass") or {}).get("cameraId")
        if opc and prow["onPassCameraId"] != opc:
            bad.append(f"[{label}] {oid}: onPass.cameraId entity {opc!r} pack {prow['onPassCameraId']!r}")
    return bad


def main() -> int:
    all_bad: list[str] = []
    counts: list[str] = []
    for json_path, pack_path, label in COURSES:
        if not json_path.is_file() or not pack_path.is_file():
            all_bad.append(f"[{label}] missing files")
            continue
        pack_text = pack_path.read_text(encoding="utf-8")
        pack = pack_ops_by_id(pack_text)
        step_cam = pack_steps_camera(pack_text)
        all_bad.extend(validate_course(json_path, pack_path, label))
        counts.append(f"{label}: {len(pack)} ops, {len(step_cam)} steps")
    if all_bad:
        print("MISMATCH:")
        for line in all_bad:
            print(" ", line)
        return 1
    print("OK: " + "; ".join(counts))
    return 0


if __name__ == "__main__":
    sys.exit(main())