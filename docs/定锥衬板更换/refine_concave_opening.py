"""现场开工段：P01 合并为 2 步（S01 一道浮层 + 停稳确认；S02 标示/许可/PPE/换板工具），后续整体步号 -1。"""
from __future__ import annotations

import copy
import json
from pathlib import Path

HERE = Path(__file__).parent
ENTITY = HERE / "sop-course-entity-concave.json"
QUIZ = HERE / "pxz-concave-phase-quiz-seeds.json"

MERGED_NOTE = (
    "定锥衬板更换：P01 现场开工（S01 调度停机与停稳确认；S02 标示、许可与工器具）；"
    "P02 起为 5.7 作业准备与拆安（S03 起）。前序解体由 Q00 确认工况，不在本课逐步上演。"
)


def step_num(sid: str) -> int:
    return int(sid[1:])


def bump_step_tree(step: dict, delta: int) -> dict:
    st = copy.deepcopy(step)
    new_id = f"S{step_num(st['id']) + delta:02d}"
    st["id"] = new_id
    st["order"] = step_num(new_id)
    st["animationId"] = f"anim.pxz-concave.{new_id.lower()}.demo"
    for i, op in enumerate(st.get("operations") or [], start=1):
        op["id"] = f"{new_id}.OP{i}"
        op["order"] = i
        op["clipId"] = f"clip.pxz-concave.{new_id.lower()}.op{i}"
    return st


def build_opening_phase() -> dict:
    return {
        "id": "P01",
        "title": "现场开工",
        "order": 1,
        "quizzes": [{"id": "pxz-concave-p01", "title": "现场开工 阶段随堂测"}],
        "steps": [
            {
                "id": "S01",
                "title": "调度停机与停稳确认",
                "order": 1,
                "manualRef": "手册 3.1.1；表 3-1（通知停机确认）；电气断电关闸由电气落实",
                "risk": "未办停机或电气未断电关闸就进腔，气割焊接与上电风险可能导致人身伤害。",
                "animationId": "anim.pxz-concave.s01.demo",
                "cameraId": "JWPXZ01002",
                "checkList": {"demo": "named", "practice": "progress"},
                "operations": [
                    {
                        "id": "S01.OP1",
                        "order": 1,
                        "kind": "question",
                        "questionType": "choice",
                        "quizId": "QH01",
                        "doneLabel": "开工条件",
                        "stem": "开展定锥衬板检修前，调度与电气应满足什么要求？",
                        "options": [
                            "现场自行停机即可，电气断电由检修人员随手关闸",
                            "已向控制室办理检修并安排停机，电气已断电关闸，再到现场逐点确认",
                            "仅办理停机挂牌，不断电即可进腔气割",
                            "电气关闸与调度停机可并行，无需控制室参与",
                        ],
                        "answer": 1,
                        "explain": "定锥检修须经控制室安排停机并协调电气断电关闸，现场确认关联设备已停稳后方可进入后续许可与作业。",
                        "guide": "明确调度停机与电气断电关闸均已落实，再到现场确认设备停稳。",
                        "clipId": "clip.pxz-concave.s01.op1",
                        "clipNote": "浮层单选题 QH01；答对后显示三台停机确认体",
                        "onPass": {
                            "revealModelIds": [
                                "MDPXZ01011",
                                "MDPXZ01012",
                                "MDPXZ01013",
                            ]
                        },
                    },
                    {
                        "id": "S01.OP2",
                        "order": 2,
                        "kind": "question",
                        "questionType": "scene_select",
                        "prompt": "在场景中选择需要停机的设备",
                        "doneLabel": "设备已停确认",
                        "unlockQuizId": "QH01",
                        "sceneReveal": "stopConfirm",
                        "targets": [
                            {"modelId": "MDPXZ01011", "label": "破碎机（确认已停）"},
                            {"modelId": "MDPXZ01012", "label": "皮带机（确认已停）"},
                            {"modelId": "MDPXZ01013", "label": "给料设备（确认已停）"},
                        ],
                        "guide": "在场景中点选已停稳的设备，三台都要点到。",
                        "clipId": "clip.pxz-concave.s01.op2",
                        "clipNote": "点选三台已停设备确认",
                        "cameraId": "JWPXZ01003",
                    },
                ],
            },
            {
                "id": "S02",
                "title": "标示、许可与工器具",
                "order": 2,
                "manualRef": "手册 3.1.1⑥ 现场标示；3.6 作业许可；5.7.2 换板工具",
                "risk": "区域未标示、许可或 PPE 不全；换板工具缺项影响气割吊装封缝。",
                "animationId": "anim.pxz-concave.s02.demo",
                "cameraId": "JWPXZ01007",
                "checkList": {"demo": "named", "practice": "progress"},
                "sceneProps": {"cornerSignsHoisted": True},
                "operations": [
                    {
                        "id": "S02.OP1",
                        "order": 1,
                        "kind": "question",
                        "questionType": "scene_select",
                        "doneLabel": "四角警示牌",
                        "prompt": "落实现场警示标识",
                        "cameraId": "JWPXZ01007",
                        "clipId": "clip.pxz-concave.s02.op1",
                        "clipNote": "演示入场四角警示牌悬空琥珀闪烁；点选后牌落下，乱序点齐即可",
                        "targets": [
                            {"modelId": "MDPXZ01031", "label": "西南角警示牌"},
                            {"modelId": "MDPXZ01032", "label": "东南角警示牌"},
                            {"modelId": "MDPXZ01033", "label": "东北角警示牌"},
                            {"modelId": "MDPXZ01034", "label": "西北角警示牌"},
                        ],
                        "guide": "四角警示牌都要点落到地面，顺序不限。",
                    },
                    {
                        "id": "S02.OP2",
                        "order": 2,
                        "kind": "action",
                        "actionType": "pick",
                        "doneLabel": "许可箱",
                        "guide": "点厂区入口许可箱，查看起重与高处作业许可。",
                        "targets": [{"modelId": "MDPXZ01037", "label": "许可箱"}],
                        "onPass": {"revealModelIds": ["MDPXZ01035", "MDPXZ01036"]},
                        "clipId": "clip.pxz-concave.s02.op2",
                        "clipNote": "打开许可箱，显示许可项",
                        "bindFlag": "permitOpen",
                    },
                    {
                        "id": "S02.OP3",
                        "order": 3,
                        "kind": "question",
                        "questionType": "scene_select",
                        "prompt": "勾选作业许可",
                        "doneLabel": "作业许可",
                        "guide": "起重许可、高处许可都要勾选，漏一项不能完成。",
                        "targets": [
                            {"modelId": "MDPXZ01035", "label": "起重许可"},
                            {"modelId": "MDPXZ01036", "label": "高处许可"},
                        ],
                        "clipId": "clip.pxz-concave.s02.op3",
                        "clipNote": "勾选起重、高处作业许可",
                    },
                    {
                        "id": "S02.OP4",
                        "order": 4,
                        "kind": "question",
                        "questionType": "scene_select",
                        "doneLabel": "PPE",
                        "guide": "点齐安全帽、安全鞋、防护眼镜、手套四项 PPE（手册要求必备，未规定穿戴顺序）。",
                        "targets": [
                            {"modelId": "MDPXZ01038", "label": "安全帽"},
                            {"modelId": "MDPXZ01039", "label": "安全鞋"},
                            {"modelId": "MDPXZ01040", "label": "防护眼镜"},
                            {"modelId": "MDPXZ01041", "label": "手套"},
                        ],
                        "clipId": "clip.pxz-concave.s02.op4",
                        "clipNote": "四项 PPE 穿戴状态（顺序不限）",
                        "cameraId": "JWPXZ01008",
                    },
                    {
                        "id": "S02.OP5",
                        "order": 5,
                        "kind": "question",
                        "questionType": "scene_select",
                        "prompt": "点选换板工器具",
                        "doneLabel": "换板工具",
                        "guide": "点选本课气割、撬除、吊装、焊吊耳、封缝所需工具；勿点外观相近但用途不符的扳手、手电钻等。",
                        "cameraId": "JWPXZ01001",
                        "clipId": "clip.pxz-concave.s02.op5",
                        "clipNote": "正选换板工具变绿；相近干扰工具点选闪红不计入",
                        "sceneProps": {"showToolsPallet": True},
                        "targets": [
                            {"modelId": "TGPXZ02009", "label": "热喷枪（氧乙炔）"},
                            {"modelId": "TGPXZ02012", "label": "楔子/撬杆"},
                            {"modelId": "GFPXZ02040", "label": "起重机吊索"},
                            {"modelId": "GFPXZ02039", "label": "电焊机"},
                            {"modelId": "TGPXZ02041", "label": "填料/腻子"},
                        ],
                        "distractors": [
                            {"modelId": "GFPXZ01008", "label": "电焊机（工装区备用）"},
                            {"modelId": "GFPXZ01009", "label": "管道扳手"},
                            {"modelId": "GFPXZ01010", "label": "手电钻"},
                            {"modelId": "TGPXZ01016", "label": "开口扳手"},
                        ],
                    },
                ],
            },
        ],
    }


def rephase_tail(phases: list[dict], delta_step: int = -1) -> list[dict]:
    out = []
    for ph in phases:
        if ph["id"] in ("P01", "P02", "P03"):
            continue
        p = copy.deepcopy(ph)
        new_order = int(p["id"][1:]) - 2  # P04->2, P05->3, P06->4
        p["id"] = f"P{new_order:02d}"
        p["order"] = new_order
        quiz_map = {
            "pxz-concave-p04": "pxz-concave-p02",
            "pxz-concave-p06": "pxz-concave-p04",
        }
        for q in p.get("quizzes") or []:
            q["id"] = quiz_map.get(q["id"], q["id"])
        p["steps"] = [bump_step_tree(st, delta_step) for st in p.get("steps") or []]
        out.append(p)
    return out


def build_phase_quizzes() -> dict:
    return {
        "passDefault": 60,
        "quizzes": [
            {
                "id": "pxz-concave-p01",
                "phaseId": "P01",
                "title": "现场开工 阶段随堂测",
                "questions": [
                    {
                        "id": "p01-1",
                        "q": "停机确认须覆盖破碎机、皮带与给料设备，主要是为了防止什么？",
                        "options": [
                            "关联工艺仍向作业区域来料",
                            "漏记停机设备无法追溯",
                            "试启动按钮失灵无法复位",
                            "液压油温偏高需强制冷却",
                        ],
                        "a": 0,
                        "explain": "未停稳关联设备，腔体与来料侧仍有物料与动能风险。",
                    },
                    {
                        "id": "p01-2",
                        "q": "进入吊装与高处交叉作业前，作业许可应如何确认？",
                        "options": [
                            "仅办理起重许可",
                            "起重与高许可二选一",
                            "起重许可与高处许可均须确认",
                            "个体防护齐全视同许可",
                        ],
                        "a": 2,
                        "explain": "本阶段涉及起重与高处交叉作业，两项许可均须落实。",
                    },
                ],
            },
            {
                "id": "pxz-concave-p02",
                "phaseId": "P02",
                "title": "作业准备 阶段随堂测",
                "questions": [
                    {
                        "id": "cp01-1",
                        "q": "更换定锥衬板前，对偏心套部区域的首要要求是？",
                        "options": [
                            "拆卸偏心套便于清扫",
                            "覆盖保护，防止切割碎屑与背衬掉入",
                            "先浇注背衬再覆盖",
                            "仅在有风向标时覆盖",
                        ],
                        "a": 1,
                        "explain": "手册 5.7.1；本阶段 S05/Q01：须覆盖保护偏心套部。",
                    },
                ],
            },
            {
                "id": "pxz-concave-p04",
                "phaseId": "P04",
                "title": "安装与维护要点 阶段随堂测",
                "questions": [
                    {
                        "id": "cp03-1",
                        "q": "安装 2#～4# 层前做层间试堆（S15）时，层间标出的填料理论厚度约为？",
                        "options": ["1 mm", "5 mm", "10 mm", "50～75 mm"],
                        "a": 1,
                        "explain": "S15.OP1 / 手册 5.7.3 层间填料：试堆列层间标出理论 5 mm。",
                    },
                    {
                        "id": "cp03-2",
                        "q": "背衬浇注步骤（S14）的风险提示中，浇注高度不当、重缝或配比错误较直接导致？",
                        "options": [
                            "衬板颜色变深",
                            "背衬失效、衬板松动",
                            "环衬板无法采购",
                            "皮带跑偏",
                        ],
                        "a": 1,
                        "explain": "S14 步骤风险：浇注高度不当、重缝或配比错误导致背衬失效、衬板松动。",
                    },
                ],
            },
        ],
    }


def update_ue_clips() -> None:
    path = HERE / "ue_concave_clips.py"
    text = path.read_text(encoding="utf-8")
    # regenerate full file for S01-S16
    notes = {
        "S01.OP1": "浮层单选题 QH01；答对后显示三台停机确认体",
        "S01.OP2": "点选三台已停设备确认",
        "S02.OP1": "演示入场四角警示牌悬空琥珀闪烁；点选后牌落下，乱序点齐即可",
        "S02.OP2": "打开许可箱，显示许可项",
        "S02.OP3": "勾选起重、高处作业许可",
        "S02.OP4": "四项 PPE 穿戴状态（顺序不限）",
        "S02.OP5": "正选换板工具变绿；年度解体工装点选闪红不计入",
        "S03.OP1": "弹出四选一；答对后腔体切到横梁、主轴已吊离状态（不点选）",
        "S04.OP1": "点腔内搭设位后，脚手架从腔底搭起至作业面，护栏与通道出现",
        "S04.OP2": "弹出四选一；答对后脚手架保持就位",
        "S05.OP1": "点偏心套外露区域后覆盖物铺开并遮住偏心套",
        "S05.OP2": "弹出四选一；答对后覆盖物保持",
        "S06.OP1": "点腔顶积料后积料消失；点一层旧衬板积料后露出衬板表面；点一层残留背衬块后该处壳体露出",
        "S07.OP1": "弹出四选一；答错考核终止（否决 V01）；答对后可拿热喷枪",
        "S07.OP2": "点工具台热喷枪后该件离台，右栏显示当前持有热喷枪",
        "S07.OP3": "持热喷枪点 1# 层一对衬板接缝后沿缝开槽，壳体无切口",
        "S08.OP1": "点工具台楔子/撬杆后该件离台，右栏显示当前持有撬具",
        "S08.OP2": "持撬具点第一块衬板后该块被撬起离开壳体",
        "S08.OP3": "点吊耳焊接位后吊耳焊上该块衬板",
        "S08.OP4": "弹出四选一；答错考核终止（否决 V03）；答对后可点带吊耳的首块衬板",
        "S08.OP5": "点带吊耳的第一块衬板后起重机垂直吊离，该块离开中架体",
        "S09.OP1": "依次点 1# 层剩余各块后该块吊离中架体，直至 1# 层清空",
        "S10.OP1": "点 2# 层后该层按切割—吊出套路拆除至清空",
        "S10.OP2": "点 3# 层后该层按切割—吊出套路拆除至清空",
        "S10.OP3": "点 4# 层后该层按切割—吊出套路拆除至清空",
        "S11.OP1": "点壳体内壁残留背衬后化合物剥落清除，露出清洁壳体",
        "S12.OP1": "点中架体内腔后锈蚀与污垢被清除，内壁露出金属本色",
        "S12.OP2": "点垫板后特写显示可见裂纹或凹坑损伤，与 Q08「必要时修理」衔接",
        "S12.OP3": "弹出四选一；答对后垫板保持可安装状态",
        "S13.OP1": "点垫板填料排后一排填料铺在垫板上，供衬板落座",
        "S13.OP2": "依次点 1# 层各块新衬板后该块下放、推靠壳体并落在已放好的垫板填料上，直至本层就位",
        "S13.OP3": "弹出四选一；答对后确认垂直接缝数值",
        "S13.OP4": "弹出四选一；答对后可封缝",
        "S13.OP5": "点衬板接缝区（热区）后，填料/腻子（TGPXZ02047）塞入板缝并封严边缘与底部",
        "S14.OP1": "弹出四选一；答对后可点浇注观察口",
        "S14.OP2": "点浇注观察口后背衬一次连续升至约该层高度 3/4（顶下 50～75 mm），接缝无漏浆、无重缝",
        "S15.OP1": "点试堆列后每层一块衬板竖叠至破碎机顶部，层间标出理论 5 mm 填料厚度",
        "S15.OP2": "点环衬板下口（热区）后试堆顶面高亮；腔顶仅呈现环衬板下沿参照；尺寸线打在试堆顶面与下沿之间，确认预留间隙足够安装环衬板",
        "S15.OP3": "点 2# 新衬板层后试堆收起，该层就位、封缝并浇注背衬",
        "S15.OP4": "点 3# 新衬板层后该层就位、封缝并浇注背衬",
        "S15.OP5": "点 4# 新衬板层后该层就位、封缝并浇注背衬",
        "S16.OP1": "点焊接吊耳后吊耳被割除，衬板表面无残留吊耳",
    }
    lines = [
        '"""定锥衬板 S01–S16 操作动画说明（点什么 → 场景发生什么）。"""',
        "from __future__ import annotations",
        "",
        "UE_CLIP_NOTES: dict[str, str] = {",
    ]
    for k in sorted(notes.keys(), key=lambda x: (step_num(x.split(".")[0]), x)):
        lines.append(f'    "{k}": "{notes[k]}",')
    lines += [
        "}",
        "",
        "",
        "def clip_id_for_op(op_id: str) -> str:",
        '    return f"clip.pxz-concave.{op_id.lower()}"',
        "",
        "",
        "def step_demo_anim(step_id: str) -> str:",
        '    return f"anim.pxz-concave.{step_id.lower()}.demo"',
        "",
    ]
    path.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    data = json.loads(ENTITY.read_text(encoding="utf-8"))
    data["course"]["notes"] = MERGED_NOTE
    tail = rephase_tail(data["phases"], delta_step=-1)
    data["phases"] = [build_opening_phase()] + tail
    pq = data.setdefault("conventions", {}).setdefault("phaseQuiz", {})
    if isinstance(pq, dict):
        pq["rollout"] = "P01 开工卷；P02 作业准备；P04 安装要点；练习/考核不出阶段卷"
        pq["demo"] = "P01、P02、P04 阶段卷仅演示；练习/考核不出"

    ENTITY.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    QUIZ.write_text(
        json.dumps(build_phase_quizzes(), ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    update_ue_clips()
    print("Wrote", ENTITY)
    print("Wrote", QUIZ)


if __name__ == "__main__":
    main()