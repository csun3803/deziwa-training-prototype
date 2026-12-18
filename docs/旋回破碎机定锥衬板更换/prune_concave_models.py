"""裁剪 course.models、补手持工具、sceneNote/clipNote 去 pipeline 编号写法。"""
from __future__ import annotations

import json
import re
from pathlib import Path

ENTITY = Path(__file__).parent / "sop-course-entity-concave.json"

REMOVE_IDS = {
    "GFPXZ01001",
    "GFPXZ01002",
    "GFPXZ01003",
    "GFPXZ01004",
    "GFPXZ01005",
    "GFPXZ01006",
    "GFPXZ01007",
    "MDPXZ01014",
    "MDPXZ01018",
    "MDPXZ01019",
    "MDPXZ01020",
    "MDPXZ01021",
    "MDPXZ01022",
    "MDPXZ01023",
    "MDPXZ01024",
    "MDPXZ01025",
    "MDPXZ01026",
    "MDPXZ01027",
    "MDPXZ01028",
    "MDPXZ01029",
    "MDPXZ01030",
    "MDPXZ01042",
    "MDPXZ01043",
    "MDPXZ01044",
    "MDPXZ01045",
    "MDPXZ01046",
    "MDPXZ01047",
    "MDPXZ01048",
    "MDPXZ01049",
    "MDPXZ01050",
    "TGPXZ01015",
    "TGPXZ01017",
}

HOLD_TOOLS = [
    {
        "modelId": "TGPXZ02010",
        "label": "手持热喷枪",
        "ueAsset": False,
        "sceneNote": "持枪状态（工具台领取热喷枪后的持有体）。S07 持枪点 1# 层接缝开槽；UE 绑手上/持具姿态，不单建与台位重复的网格。",
    },
    {
        "modelId": "TGPXZ02013",
        "label": "手持撬具",
        "ueAsset": False,
        "sceneNote": "持撬状态（工具台领取楔子/撬杆后的持有体）。S08 持具撬起首块衬板；UE 绑手上/持具姿态。",
    },
]

# sceneNote / clipNote 中人读替换（勿在说明里写 pipeline 编号）
NOTE_REPLACEMENTS = [
    (r"modelId=MDPXZ02003", "腔内脚手架搭设位"),
    (r"modelId=MDPXZ02042", "腔内脚手架搭设位"),
    (r"MDPXZ02042", "腔内脚手架搭设位"),
    (r"MDPXZ02045", "偏心套外露区域"),
    (r"MDPXZ02004", "偏心套覆盖物"),
    (r"MDPXZ02023", "中架体内腔"),
    (r"MDPXZ02043", "封缝/接缝区"),
    (r"MDPXZ02031", "封缝/接缝区"),
    (r"MDPXZ02044", "垫板上填料排"),
    (r"MDPXZ02025", "垫板上填料排"),
    (r"TGPXZ02046", "填料/腻子"),
    (r"TGPXZ02047", "填料/腻子"),
    (r"GFPXZ02038", "脚手架"),
]


def humanize_note(text: str) -> str:
    if not text:
        return text
    out = text
    for pat, repl in NOTE_REPLACEMENTS:
        out = re.sub(pat, repl, out)
    # 去掉「（modelId=…）」残留
    out = re.sub(r"modelId=[A-Z0-9]+", "", out)
    out = re.sub(r"（[A-Z]{2}PXZ[0-9]+）", "", out)
    out = re.sub(r"\([A-Z]{2}PXZ[0-9]+\)", "", out)
    out = re.sub(r"\s{2,}", " ", out).replace("；；", "；").strip()
    return out


def main() -> None:
    data = json.loads(ENTITY.read_text(encoding="utf-8"))
    course = data["course"]
    models = course.get("models") or []
    kept = [m for m in models if m.get("modelId") not in REMOVE_IDS]
    have = {m["modelId"] for m in kept}
    for h in HOLD_TOOLS:
        if h["modelId"] not in have:
            kept.append(h)
            have.add(h["modelId"])
    # 电焊机两台：用人读区分，不用编号
    for m in kept:
        if m.get("modelId") == "GFPXZ01008":
            m["label"] = "电焊机（工装台）"
        if m.get("modelId") == "GFPXZ02039":
            m["label"] = "电焊机（焊吊耳）"
        sn = m.get("sceneNote") or m.get("sceneDesc")
        if sn:
            m["sceneNote"] = humanize_note(sn)
    course["models"] = sorted(kept, key=lambda x: x.get("modelId", ""))

    for ph in data.get("phases") or []:
        for st in ph.get("steps") or []:
            for op in st.get("operations") or []:
                if op.get("clipNote"):
                    op["clipNote"] = humanize_note(op["clipNote"])
                for k in ("targets", "distractors"):
                    for t in op.get(k) or []:
                        mid = t.get("modelId")
                        if mid == "GFPXZ01008":
                            t["label"] = "电焊机（工装台）"

    ENTITY.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("models:", len(kept), "removed:", len(REMOVE_IDS))


if __name__ == "__main__":
    main()