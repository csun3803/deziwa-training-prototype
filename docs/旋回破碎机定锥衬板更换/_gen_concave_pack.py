"""生成 pxzConcavePack.ts 骨架（与 entity 对齐）。"""
from __future__ import annotations

import json
import re
from pathlib import Path

HERE = Path(__file__).parent
ENTITY = HERE / "sop-course-entity-concave.json"
OUT = HERE.parent.parent / "web" / "src" / "data" / "pxzConcavePack.ts"

from ue_concave_clips import clip_id_for_op

data = json.loads(ENTITY.read_text(encoding="utf-8"))

CAM_ZH = {
    "JWPXZ01001": "工装区",
    "JWPXZ01002": "控制室侧",
    "JWPXZ01003": "高压柜",
    "JWPXZ01004": "就地盘",
    "JWPXZ01005": "液压站",
    "JWPXZ01006": "润滑与气源",
    "JWPXZ01007": "厂区全景",
    "JWPXZ01008": "受料斗 / 腔上",
    "JWPXZ01009": "出料仓",
    "JWPXZ02001": "破碎腔俯视",
    "JWPXZ02002": "一层衬板作业",
    "JWPXZ02003": "浇注侧视",
    "JWPXZ02004": "层间间隙",
}


def how_for(op: dict) -> str:
    if op["kind"] == "question":
        if op.get("questionType") == "scene_select":
            return "场景多选题"
        return "浮层单选"
    if op.get("actionType") == "hold_tool":
        return "拿起工具"
    if op.get("actionType") == "use_tool":
        return "持工具点选"
    return "场景点选"


def esc(s: str) -> str:
    return s.replace("\\", "\\\\").replace('"', '\\"')


lines = [
    'import type { CoursePack, CourseSimOp } from "@/types/training";',
    'import { simOpKindFromHow } from "@/lib/course-editor";',
    'import { DEFAULT_COURSE_SCORING } from "@/lib/sim-scoring";',
    'import { PXZ_CONCAVE_QUIZ_BANK } from "@/data/pxzConcaveQuizBank";',
    "",
    "function packChoiceQuiz(qid: keyof typeof PXZ_CONCAVE_QUIZ_BANK, stem: string, explain?: string) {",
    "  const row = PXZ_CONCAVE_QUIZ_BANK[qid];",
    "  return { stem, options: [...row.options], answer: row.a, explain };",
    "}",
    "",
    "function op(",
    "  order: number,",
    '  doneLabel: string,',
    '  how: string,',
    '  guide: string,',
    '  clipNote: string,',
    "  extra?: Partial<CourseSimOp>,",
    "): CourseSimOp {",
    "  return {",
    '    id: extra?.id || `OP${order}`,',
    "    order,",
    "    doneLabel,",
    '    kind: extra?.kind || simOpKindFromHow(how),',
    "    how,",
    "    guide,",
    "    clipNote,",
    "    clipId: extra?.clipId,",
    "    stem: extra?.stem,",
    "    options: extra?.options,",
    "    answer: extra?.answer,",
    "    explain: extra?.explain,",
    "    quizId: extra?.quizId,",
    "    targets: extra?.targets,",
    "    distractors: extra?.distractors,",
    "    requireToolId: extra?.requireToolId,",
    "    prompt: extra?.prompt,",
    "    cameraId: extra?.cameraId,",
    "    examVeto: extra?.examVeto,",
    "    unlockQuizId: extra?.unlockQuizId,",
    "    onPass: extra?.onPass,",
    "    bindFlag: extra?.bindFlag,",
    "  };",
    "}",
    "",
    'const href = "/sim/pxz-concave";',
    "",
    "const PXZ_CONCAVE_SECTIONS = [",
]

phase_blocks = []
for ph in data["phases"]:
    lessons = []
    for st in ph["steps"]:
        cam = st.get("cameraId") or "JWPXZ02001"
        op_lines = ["          operations: ["]
        for op in st.get("operations") or []:
            how = how_for(op)
            oid = op["id"]
            done = esc(op["doneLabel"])
            guide = esc(op.get("guide") or "")
            clip = esc(op.get("clipNote") or "—")
            extra_parts = [f'id: "{oid}"']
            if op.get("prompt"):
                extra_parts.append(f'prompt: "{esc(op["prompt"])}"')
            qid = op.get("quizId")
            if qid and op.get("questionType") == "choice":
                extra_parts.append(f'quizId: "{qid}"')
                extra_parts.append(
                    f'...packChoiceQuiz("{qid}", "{esc(op.get("stem") or "")}", "{esc(op.get("explain") or "")}")'
                )
            if op.get("veto"):
                extra_parts.append("examVeto: true")
            if op.get("targets"):
                tgts = [{"label": t["label"], "modelId": t["modelId"]} for t in op["targets"]]
                extra_parts.append(f"targets: {json.dumps(tgts, ensure_ascii=False)}")
            if op.get("distractors"):
                dis = [{"label": t["label"], "modelId": t["modelId"]} for t in op["distractors"]]
                extra_parts.append(f"distractors: {json.dumps(dis, ensure_ascii=False)}")
            if op.get("requireToolId"):
                extra_parts.append(f'requireToolId: "{op["requireToolId"]}"')
            if op.get("cameraId"):
                extra_parts.append(f'cameraId: "{op["cameraId"]}"')
            if op.get("unlockQuizId"):
                extra_parts.append(f'unlockQuizId: "{op["unlockQuizId"]}"')
            if op.get("bindFlag"):
                extra_parts.append(f'bindFlag: "{op["bindFlag"]}"')
            if op.get("onPass"):
                extra_parts.append(f"onPass: {json.dumps(op['onPass'], ensure_ascii=False)}")
            extra_parts.append(f'clipId: "{op.get("clipId") or clip_id_for_op(oid)}"')
            extra = ", ".join(extra_parts)
            op_lines.append(
                f'            op({op["order"]}, "{done}", "{how}", "{guide}", "{clip}", {{ {extra} }}),'
            )
        op_lines.append("          ],")
        check = st.get("checkList")
        check_line = ""
        if check:
            check_line = (
                f'\n          checkList: {{ demo: "{check["demo"]}", practice: "{check["practice"]}" }},'
            )
        lessons.append(
            f"""        {{
          no: "{st["id"]}",
          stepId: "{st["id"]}",
          title: "{esc(st["title"])}",
          href,{check_line}
          risk: "{esc(st.get("risk") or "")}",
          camera: "{CAM_ZH.get(cam, cam)}",
          cameraId: "{cam}",
          manualRef: "{esc(st.get("manualRef") or "")}",
{chr(10).join(op_lines)}
        }},"""
        )
    phase_blocks.append(
        f"""    {{
      title: "{esc(ph["title"])}",
      phaseId: "{ph["id"]}",
      lessons: [
{chr(10).join(lessons)}
      ],
    }},"""
    )

lines.extend(phase_blocks)
lines.extend(
    [
        "];",
        "",
        "export const PXZ_CONCAVE_PACK: CoursePack = {",
        '  code: "SOP-PXZ-CONCAVE",',
        "  scoring: { ...DEFAULT_COURSE_SCORING, practicePassLine: 80 },",
        "  sections: PXZ_CONCAVE_SECTIONS,",
        "  files: [",
        '    { name: "PSZ2000-B 旋回破碎机定锥衬板更换 SOP.pdf", size: "—", by: "机电部", date: "12-04 15:00", kind: "pdf" },',
        "  ],",
        "};",
        "",
    ]
)

OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
print("Wrote", OUT)