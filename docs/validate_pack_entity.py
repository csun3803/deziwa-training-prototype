"""实体 JSON 与课包种子：targets / 工具 / 机位 对齐（旋回年度 S01–S10）。"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).parent
JSON_PATH = ROOT / "sop-course-entity-s01-s10.json"
PACK_TS = ROOT.parent / "web" / "src" / "data" / "pxzAnnualPack.ts"

ID_RE = re.compile(r'id:\s*"(S\d+\.OP\d+)"')
STEP_ID_RE = re.compile(r'stepId:\s*"(S\d+)"')
MODEL_ID_RE = re.compile(r'modelId:\s*"([^"]+)"')
BIND_FLAG_RE = re.compile(r'bindFlag:\s*"([^"]+)"')
REQUIRE_TOOL_RE = re.compile(r'requireToolId:\s*"([^"]+)"')
CAMERA_ID_RE = re.compile(r'cameraId:\s*"(cam\.[^"]+|JW\d{3})"')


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


def entity_steps(data: dict) -> list[dict]:
    rows: list[dict] = []
    for ph in data["phases"]:
        for st in ph["steps"]:
            rows.append(st)
    return rows


def target_ids(op: dict) -> list[str]:
    return [t["modelId"] for t in (op.get("targets") or []) if t.get("modelId")]


def distractor_ids(op: dict) -> list[str]:
    return [t["modelId"] for t in (op.get("distractors") or []) if t.get("modelId")]


def main() -> int:
    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    pack_text = PACK_TS.read_text(encoding="utf-8")
    pack = pack_ops_by_id(pack_text)
    step_cam = pack_steps_camera(pack_text)
    bad: list[str] = []
    for op in entity_ops(data):
        oid = op.get("id")
        if not oid:
            continue
        prow = pack.get(oid)
        if not prow:
            bad.append(f"{oid}: missing in pack")
            continue
        et = sorted(target_ids(op))
        pt = sorted(prow["targets"])
        if et and pt and et != pt:
            bad.append(f"{oid}: targets entity {et!r} pack {pt!r}")
        elif et and not pt:
            bad.append(f"{oid}: entity has targets but pack empty")
        ed = sorted(distractor_ids(op))
        pd = sorted(prow["distractors"])
        if ed and pd and ed != pd:
            bad.append(f"{oid}: distractors entity {ed!r} pack {pd!r}")
        rt = op.get("requireToolId")
        if rt and prow["requireToolId"] != rt:
            bad.append(f"{oid}: requireToolId entity {rt!r} pack {prow['requireToolId']!r}")
        bf = op.get("bindFlag")
        if bf and prow["bindFlag"] != bf:
            bad.append(f"{oid}: bindFlag entity {bf!r} pack {prow['bindFlag']!r}")
        ec = op.get("cameraId")
        if ec and prow["cameraId"] != ec:
            bad.append(f"{oid}: cameraId entity {ec!r} pack {prow['cameraId']!r}")
        opc = (op.get("onPass") or {}).get("cameraId")
        if opc and prow["onPassCameraId"] != opc:
            bad.append(f"{oid}: onPass.cameraId entity {opc!r} pack {prow['onPassCameraId']!r}")
    for st in entity_steps(data):
        sid = st.get("id")
        if not sid or sid not in step_cam:
            continue
        ec = st.get("cameraId")
        pc = step_cam.get(sid)
        if ec and pc and ec != pc:
            bad.append(f"{sid}: step cameraId entity {ec!r} pack {pc!r}")
        elif ec and not pc:
            bad.append(f"{sid}: step cameraId in entity but missing in pack")
    if bad:
        print("MISMATCH:")
        for line in bad:
            print(" ", line)
        return 1
    print(f"OK: {len(pack)} pack ops, {len(step_cam)} steps — fields match entity")
    return 0


if __name__ == "__main__":
    sys.exit(main())