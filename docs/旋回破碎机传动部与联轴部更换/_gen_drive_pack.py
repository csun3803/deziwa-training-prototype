"""生成 pxzDrivePack.ts（与 entity 对齐；不预填 cameraId/clipId）。"""
from __future__ import annotations

import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from pxz_effect_red import strip_red_markup
ENTITY = HERE / "sop-course-entity-drive.json"
OUT = HERE.parent.parent / "web" / "src" / "data" / "pxzDrivePack.ts"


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


def main() -> None:
    data = json.loads(ENTITY.read_text(encoding="utf-8"))
    lines = [
        'import type { CoursePack, CourseSimOp } from "@/types/training";',
        'import { simOpKindFromHow } from "@/lib/course-editor";',
        'import { DEFAULT_COURSE_SCORING } from "@/lib/sim-scoring";',
        'import { PXZ_DRIVE_QUIZ_BANK } from "@/data/pxzDriveQuizBank";',
        "",
        "function packChoiceQuiz(qid: keyof typeof PXZ_DRIVE_QUIZ_BANK, stem: string, explain?: string) {",
        "  const row = PXZ_DRIVE_QUIZ_BANK[qid];",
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
        'const href = "/sim/pxz-drive";',
        "",
        "const PXZ_DRIVE_SECTIONS = [",
    ]
    for ph in data["phases"]:
        lessons: list[str] = []
        for st in ph["steps"]:
            op_lines = ["          operations: ["]
            for op in st.get("operations") or []:
                how = how_for(op)
                oid = op["id"]
                done = esc(op["doneLabel"])
                guide = esc(op.get("guide") or "")
                clip = esc(strip_red_markup(op.get("clipNote") or "—"))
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
                if op.get("sceneReveal"):
                    extra_parts.append(f'sceneReveal: "{op["sceneReveal"]}"')
                if op.get("clipId"):
                    extra_parts.append(f'clipId: "{op["clipId"]}"')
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
            cam = st.get("cameraId") or ""
            cam_line = f'\n          cameraId: "{cam}",' if cam else ""
            allowed_props = {
                "showToolsPallet",
                "showStopConfirm",
                "showIsoTools",
                "showPermit",
                "showHopperClear",
                "showDischarge",
                "showDiagnose",
            }
            props = {k: v for k, v in (st.get("sceneProps") or {}).items() if k in allowed_props}
            for opx in st.get("operations") or []:
                for k, v in (opx.get("sceneProps") or {}).items():
                    if k in allowed_props:
                        props[k] = v
            props_line = (
                f"\n          sceneProps: {json.dumps(props, ensure_ascii=False)}," if props else ""
            )
            lessons.append(
                f"""        {{
          no: "{st["id"]}",
          stepId: "{st["id"]}",
          title: "{esc(st["title"])}",
          href,{check_line}{cam_line}{props_line}
          risk: "{esc(st.get("risk") or "")}",
          manualRef: "{esc(st.get("manualRef") or "")}",
{chr(10).join(op_lines)}
        }},"""
            )
        qz = ph.get("quizzes") or []
        qid_line = f'\n      quizId: "{qz[0]["id"]}",' if qz else ""
        lines.append(
            f"""    {{
      title: "{esc(ph["title"])}",
      phaseId: "{ph["id"]}",{qid_line}
      lessons: [
{chr(10).join(lessons)}
      ],
    }},"""
        )
    lines.extend(
        [
            "];",
            "",
            "export const PXZ_DRIVE_PACK: CoursePack = {",
            '  code: "SOP-PXZ-DRIVE",',
            "  scoring: { ...DEFAULT_COURSE_SCORING, practicePassLine: 80 },",
            "  sections: PXZ_DRIVE_SECTIONS,",
            "  files: [",
            '    { name: "PSZ2000-B 旋回破碎机传动部更换 SOP.pdf", size: "—", by: "机电部", date: "12-17 14:00", kind: "pdf" },',
            "  ],",
            "};",
            "",
        ]
    )
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print("Wrote", OUT)


if __name__ == "__main__":
    main()
