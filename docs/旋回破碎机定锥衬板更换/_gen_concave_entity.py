"""生成 sop-course-entity-concave.json。"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "sop-course-entity-concave.json"

Q00_OPTS = [
    "横梁仍在、主轴在位可进腔割衬板",
    "横梁与主轴已拆，具备定锥衬板更换条件",
    "仅需停机未隔离即可作业",
    "通过给料口吊具进腔更换",
]
Q01_OPTS = [
    "衬板垂直接缝间隙偏大，无法落在允许值内",
    "起重机不能从给料口垂直吊出旧衬板",
    "垫板上填料无法均匀铺开、衬板坐不实",
    "切割碎屑或背衬掉入偏心套，损伤铜套与摩擦副",
]
Q01_STEM = "腔内切割、撬除衬板与浇注背衬时，覆盖偏心套部主要是为了防止什么？"
Q01_EXPLAIN = "手册 5.7.1：须覆盖保护偏心套部，防止碎屑与浇注背衬进入损伤铜套及摩擦副。"
Q02_OPTS = [
    "只沿衬板开缝切割，不得切入壳体",
    "为加快速度可切入中架体壳体少量",
    "先切壳体再找衬板边界",
    "用气割熔穿整块衬板与壳体",
]
Q03_OPTS = [
    "吊物下方可短暂停留监护",
    "确认吊点可靠、起重在正上方且吊物下方无人",
    "歪拉快吊提高效率",
    "吊耳未焊牢也可先试吊",
]
Q05_OPTS = [
    "顶下 80～100 mm（约该层高度满），重量比 13.3:1，一次连续浇注",
    "顶下 50～75 mm（约该层高度 3/4），重量比 13.3:1，一次连续浇注",
    "顶下 50～75 mm（约该层高度 3/4），重量比 13.3:1，分两次浇注、允许重缝",
    "顶下 50～75 mm（约该层高度 3/4），重量比 7:1，一次连续浇注",
]
Q05_EXPLAIN = (
    "手册 5.7.3：浇注至衬板顶下 50～75 mm，一般取该层衬板高度的 3/4；"
    "一次连续浇注，避免同一部位出现重缝。"
    "Korrobond 65 重量比 13.3:1（体积比 7:1），10 kg Kit 预称重、整包混合搅拌。"
)
Q06_OPTS = [
    "6～16 mm（理论 10 mm）",
    "0～5 mm（理论 3 mm）",
    "20～30 mm（理论 25 mm）",
    "越大越好防止卡料（理论 30 mm）",
]
Q07_OPTS = [
    "仅有踏板即可，护栏可后补",
    "可借用腔内衬板当踏步",
    "脚手架稳固，通道与护栏齐全",
    "无护栏但有人监护即可",
]
Q08_OPTS = [
    "带伤安装新衬板",
    "用背衬填平即可",
    "必要时修理后再安装衬板",
    "垫板损坏与衬板无关，可忽略",
]
Q09_OPTS = [
    "尽量挤紧不留缝",
    "只保证一块贴靠壳体",
    "间隙越大越好",
    "均匀分布，衬板之间间隙尽量均匀",
]


def pick(oid, order, done, guide, mid, label, clip_note, **kw):
    op = {
        "id": oid,
        "order": order,
        "kind": "action",
        "actionType": "pick",
        "doneLabel": done,
        "guide": guide,
        "targets": [{"modelId": mid, "label": label}],
        "clipNote": clip_note,
    }
    op.update(kw)
    return op


def choice(oid, order, done, guide, quiz_id, stem, options, answer, explain, clip_note, **kw):
    op = {
        "id": oid,
        "order": order,
        "kind": "question",
        "questionType": "choice",
        "quizId": quiz_id,
        "doneLabel": done,
        "guide": guide,
        "stem": stem,
        "options": options,
        "answer": answer,
        "explain": explain,
        "clipNote": clip_note,
    }
    op.update(kw)
    return op


def hold_tool(oid, order, done, guide, tid, label, clip_note, **kw):
    return {
        "id": oid,
        "order": order,
        "kind": "action",
        "actionType": "hold_tool",
        "doneLabel": done,
        "guide": guide,
        "targets": [{"modelId": tid, "label": label}],
        "clipNote": clip_note,
        **kw,
    }


def use_tool(oid, order, done, guide, tid, mid, mlabel, clip_note, **kw):
    return {
        "id": oid,
        "order": order,
        "kind": "action",
        "actionType": "use_tool",
        "doneLabel": done,
        "guide": guide,
        "requireToolId": tid,
        "targets": [{"modelId": mid, "label": mlabel}],
        "clipNote": clip_note,
        **kw,
    }


def scene_select(oid, order, done, guide, prompt, targets, clip_note, distractors=None, **kw):
    op = {
        "id": oid,
        "order": order,
        "kind": "question",
        "questionType": "scene_select",
        "doneLabel": done,
        "guide": guide,
        "prompt": prompt,
        "targets": targets,
        "clipNote": clip_note,
    }
    if distractors:
        op["distractors"] = distractors
    op.update(kw)
    return op


data = {
    "schemaVersion": "1.0",
    "course": {
        "id": "SOP-PXZ-CONCAVE",
        "title": "旋回破碎机定锥衬板更换",
        "device": "PSZ2000-B / PXZ50-65",
        "notes": "演示/练习/考核共用。S01–S14 全部可玩（无 catalog 占位）。",
        "cameras": [
            {"cameraId": "JWPXZ02001", "label": "破碎腔俯视"},
            {"cameraId": "JWPXZ02005", "label": "一层衬板作业"},
            {"cameraId": "JWPXZ02033", "label": "浇注侧视"},
            {"cameraId": "JWPXZ02035", "label": "层间间隙"},
        ],
        "models": [
            {"modelId": "GFPXZ02050", "label": "脚手架", "sceneNote": "腔内作业通道与护栏。S02 点选 MDPXZ02044 搭设位后从腔底搭至作业面并保持就位。"},
            {"modelId": "GFPXZ02042", "label": "电焊机", "sceneNote": "焊吊耳用场景工装。S06.OP3 焊耳时可见焊机/焊把。"},
            {"modelId": "GFPXZ02043", "label": "起重机吊索", "sceneNote": "吊出/吊入衬板的起升件。S06.OP5 挂钩挂在吊耳上后垂直起升，衬板离开中架体；S07、S11 同类吊运须可见吊索与垂直起升，勿做成衬板原地消失。"},
            {"modelId": "TGPXZ02012", "label": "热喷枪（氧乙炔）", "sceneNote": "手持切割工具。点工具台后离台、右栏显示持有；持枪点 1# 层接缝沿缝开槽，壳体无切口。"},
            {"modelId": "TGPXZ02015", "label": "楔子/撬杆", "sceneNote": "手持撬具。点工具台后离台；持具点已开缝的首块衬板，将该块撬离壳体。"},
            {"modelId": "TGPXZ02047", "label": "填料/腻子", "sceneNote": "封缝用腻子/填料件（S11.OP5 必出）。点选 MDPXZ02048 接缝区后，填料塞入板缝、腻子封严边缘与底部。与 MDPXZ02049 垫板支承填料排区分：本件用于板缝封堵。"},
            {
                "modelId": "MDPXZ02044",
                "label": "横梁吊离空位",
                "ueAsset": False,
                "sceneNote": "入口工况。S01 Q00 答对后腔体切到横梁、主轴已吊离（clip，非点选）；UE 用场景状态/空位示意，不单建交付网格。",
            },
            {
                "modelId": "MDPXZ02044",
                "label": "主轴已吊出位置",
                "ueAsset": False,
                "sceneNote": "与 MDPXZ02044 同批 Q00 通过后显露的工况示意；UE 场景状态，非点选 target。",
            },
            {
                "modelId": "MDPXZ02044",
                "label": "腔内脚手架搭设位",
                "ueAsset": False,
                "sceneNote": "点选热区。UE 在腔底/壳体内表面绑碰撞与高亮（modelId=MDPXZ02044），点后 GFPXZ02050 脚手架出现；模型师不单独出该热区网格。",
            },
            {
                "modelId": "MDPXZ02051",
                "label": "偏心套外露区域",
                "ueAsset": False,
                "sceneNote": "点选热区。UE 在偏心套外露部位绑 MDPXZ02051，点后铺开 MDPXZ02044 覆盖物；模型师不单独出热区件。",
            },
            {
                "modelId": "MDPXZ02048",
                "label": "封缝/接缝区",
                "ueAsset": False,
                "sceneNote": "点选热区。UE 在衬板接缝处绑碰撞/高亮，点后 TGPXZ02047 封缝动画；模型师不单独出接缝区网格。",
            },
            {
                "modelId": "MDPXZ02051",
                "label": "背衬浇注观察口",
                "ueAsset": False,
                "sceneNote": "点选热区。UE 在壳体观察位绑 MDPXZ02051，点后播背衬液面升至约 3/4 层高；模型师不单独出观察口件。",
            },
            {
                "modelId": "MDPXZ02044",
                "label": "环衬板下口",
                "ueAsset": False,
                "sceneNote": "点选热区。UE 在腔顶绑 MDPXZ02044；点半透明下沿参照与试堆顶尺寸示意，不单建环衬板件。",
            },
            {
                "modelId": "MDPXZ02048",
                "label": "中架体内腔",
                "ueAsset": False,
                "sceneNote": "点选热区。UE 在腔体内表面绑 MDPXZ02048，点后清洁动画；模型师不单独出「内腔」网格。",
            },
            {
                "modelId": "MDPXZ02044",
                "label": "偏心套覆盖物",
                "sceneNote": "保护偏心套，防止碎屑与背衬进入。S03 点 MDPXZ02051 后铺开；具体覆盖材种手册未规定，需现场确认。",
            },
            {"modelId": "MDPXZ02044", "label": "腔顶积料", "sceneNote": "清腔。点后积料消失。"},
            {"modelId": "MDPXZ02051", "label": "一层旧衬板积料", "sceneNote": "清腔。点后积料去掉，露出衬板表面。"},
            {"modelId": "MDPXZ02044", "label": "一层残留背衬块", "sceneNote": "清腔。点后该处化合物清除，壳体露出。"},
            {"modelId": "MDPXZ02051", "label": "1#旧定锥衬板（代表）", "sceneNote": "首块旧衬板。S05 沿缝开槽；S06 撬离壳体、焊上吊耳后由吊索垂直吊离中架体（勿原地消失）。"},
            {"modelId": "MDPXZ02048", "label": "1#旧衬板（第2块）", "sceneNote": "1# 层其余旧板。S07 点选后吊离中架体。"},
            {"modelId": "MDPXZ02051", "label": "1#旧衬板（第3块）", "sceneNote": "1# 层其余旧板。S07 点选后吊离中架体。"},
            {"modelId": "MDPXZ02049", "label": "1#旧衬板（第4块）", "sceneNote": "1# 层其余旧板。S07 点选后吊离中架体。"},
            {"modelId": "MDPXZ02044", "label": "1#旧衬板（第5块）", "sceneNote": "1# 层其余旧板。S07 点选后吊离中架体。"},
            {"modelId": "MDPXZ02044", "label": "焊接吊耳", "sceneNote": "临时耳板（小块钢板，常带吊孔穿卸扣），焊在衬板外表面，不是在衬板上掏洞。S06.OP3 焊上首块；S06.OP5 挂钩起吊；新板装完后 S14 割除，表面无残留。"},
            {"modelId": "MDPXZ02048", "label": "2#旧衬板层", "sceneNote": "2# 旧层压缩表现。点后按切割—吊出套路拆除至该层清空。"},
            {"modelId": "MDPXZ02051", "label": "下架体垫板（有损伤示意）", "sceneNote": "检查对象。点后特写可见裂纹或凹坑；Q08 通过后保持可安装状态。"},
            {"modelId": "MDPXZ02044", "label": "1#新衬板（第1块）", "sceneNote": "1# 层新板。S11 点选后下放、推靠壳体并落在已铺填料的垫板上。"},
            {"modelId": "MDPXZ02048", "label": "1#新衬板（第2块）", "sceneNote": "1# 层新板。S11 点选后就位，落在垫板填料上。"},
            {"modelId": "MDPXZ02051", "label": "1#新衬板（第3块）", "sceneNote": "1# 层新板。S11 点选后就位，落在垫板填料上。"},
            {"modelId": "MDPXZ02049", "label": "1#新衬板（第4块）", "sceneNote": "1# 层新板。S11 点选后就位，落在垫板填料上。"},
            {"modelId": "MDPXZ02044", "label": "1#新衬板（第5块）", "sceneNote": "1# 层新板。S11 点选后就位，落在垫板填料上。"},
            {"modelId": "MDPXZ02051", "label": "3#旧衬板层", "sceneNote": "3# 旧层压缩表现。点后按切割—吊出套路拆除至该层清空。"},
            {"modelId": "MDPXZ02049", "label": "4#旧衬板层", "sceneNote": "4# 旧层压缩表现。点后按切割—吊出套路拆除至该层清空。"},
            {"modelId": "MDPXZ02044", "label": "壳体内壁残留背衬", "sceneNote": "拆除后残留化合物。点后剥落清除，露出清洁壳体。"},
            {"modelId": "MDPXZ02048", "label": "2#新衬板层", "sceneNote": "2# 新层压缩表现。点后试堆收起，该层就位、封缝并浇注背衬。"},
            {"modelId": "MDPXZ02039", "label": "3#新衬板层", "sceneNote": "3# 新层压缩表现。点后该层就位、封缝并浇注背衬。"},
            {"modelId": "MDPXZ02040", "label": "4#新衬板层", "sceneNote": "4# 新层压缩表现。点后该层就位、封缝并浇注背衬。"},
            {"modelId": "MDPXZ02049", "label": "层间试堆衬板列", "sceneNote": "点后每层一块衬板竖叠至破碎机顶部，层间标出理论 5 mm 填料厚度。"},
            {"modelId": "MDPXZ02049", "label": "垫板上填料排", "sceneNote": "支承填料排（S11.OP1）。铺在垫板上供新衬板落座；与 TGPXZ02047 封缝腻子不是同一件。"},
        ],
    },
    "conventions": {
        "hierarchy": "课程 → 阶段 → 步骤 → 操作",
        "howPackMapping": "人读「操作类型」= 课包 how = Web SIM_HOW 五种；禁止「类型+做法」双列；禁止 action+pick+all_any_order",
        "checkListTitleDefault": "点选清单",
        "clipNote": "写「点什么 → 场景发生什么」，禁止「××完成确认」类概括",
        "modelCatalog": (
            "05-模型清单=课内全部 modelId（点选、显露、场景件）；列「出模/场景绑定」区分模型师网格 vs UE 场景热区绑定；"
            "ueAsset:false 或绑定类在 sceneNote 写明 UE 如何体现，Web/UE 通信仍用同一 modelId"
        ),
        "noConfirmPick": "工序完成不要单独场景点选「确认点」；知识核验用浮层单选",
        "phaseQuiz": {
            "demo": "P01、P03 阶段卷仅演示；练习/考核不出",
            "rollout": "P01 1 题；P03 2 题（复习 S10–S14 指引/风险/浮层单选题要点）",
        },
    },
    "phases": [
        {
            "id": "P01",
            "title": "作业准备",
            "order": 1,
            "quizzes": [{"id": "pxz-concave-p01", "title": "作业准备 阶段随堂测"}],
            "steps": [
                {
                    "id": "S01",
                    "title": "入口工况确认",
                    "order": 1,
                    "manualRef": "手册 5.7.1",
                    "risk": "横梁或主轴未拆除不得在腔内组织切割换板。",
                    "cameraId": "JWPXZ02001",
                    "operations": [
                        choice(
                            "S01.OP1",
                            1,
                            "Q00 入口",
                            "先明确破碎腔须在横梁、主轴拆除后才能换定锥衬板。",
                            "Q00",
                            "进入定锥衬板更换作业时，破碎腔应处于何种状态？",
                            Q00_OPTS,
                            1,
                            "手册 5.7.1：拆除衬板前必须拆除横梁部与主轴部。",
                            "弹出四选一；答对后腔体切到横梁、主轴已吊离状态（不点选）",
                            onPass={"revealModelIds": ["MDPXZ02044", "MDPXZ02044"]},
                            veto=True,
                        ),
                    ],
                },
                {
                    "id": "S02",
                    "title": "搭设脚手架",
                    "order": 2,
                    "manualRef": "手册 5.7.1、5.7.2①",
                    "risk": "未搭设稳固脚手架，腔壁作业坠落或工具掉落伤人。",
                    "cameraId": "JWPXZ02001",
                    "operations": [
                        pick(
                            "S02.OP1",
                            1,
                            "搭设位",
                            "点腔内脚手架搭设位。",
                            "MDPXZ02044",
                            "腔内脚手架搭设位",
                            "点腔内搭设位后，脚手架从腔底搭起至作业面，护栏与通道出现",
                            cameraId="JWPXZ02001",
                        ),
                        choice(
                            "S02.OP2",
                            2,
                            "Q07 脚手架",
                            "对照已搭好的脚手架，选择作业前必须满足的条件。",
                            "Q07",
                            "脚手架搭设后、腔壁作业前必须满足？",
                            Q07_OPTS,
                            2,
                            "手册 5.7.2①：更换衬板需搭设脚手架；须稳固并具备通道与护栏。",
                            "弹出四选一；答对后脚手架保持就位",
                        ),
                    ],
                },
                {
                    "id": "S03",
                    "title": "覆盖偏心套区",
                    "order": 3,
                    "manualRef": "手册 5.7.1",
                    "risk": "切割碎屑或背衬落入偏心套会损伤铜套与摩擦副。",
                    "cameraId": "JWPXZ02005",
                    "operations": [
                        pick(
                            "S03.OP1",
                            1,
                            "铺覆盖",
                            "点偏心套外露区域。",
                            "MDPXZ02051",
                            "偏心套外露区域",
                            "点偏心套外露区域后覆盖物铺开并遮住偏心套",
                            onPass={"revealModelIds": ["MDPXZ02044"]},
                        ),
                        choice(
                            "S03.OP2",
                            2,
                            "Q01 保护",
                            "判断覆盖偏心套部要防的主要风险。",
                            "Q01",
                            Q01_STEM,
                            Q01_OPTS,
                            3,
                            Q01_EXPLAIN,
                            "弹出四选一；答对后覆盖物保持",
                        ),
                    ],
                },
                {
                    "id": "S04",
                    "title": "清理腔内积料",
                    "order": 4,
                    "manualRef": "手册 5.7.2①",
                    "risk": "腔内积料与残留背衬未清，切割与吊运时滑落伤人。",
                    "cameraId": "JWPXZ02001",
                    "checkList": {"demo": "named", "practice": "progress"},
                    "operations": [
                        scene_select(
                            "S04.OP1",
                            1,
                            "清腔",
                            "乱序点齐腔顶积料、一层旧衬板积料与一层残留背衬块。",
                            "清除积料",
                            [
                                {"modelId": "MDPXZ02044", "label": "腔顶积料"},
                                {"modelId": "MDPXZ02051", "label": "一层旧衬板积料"},
                                {"modelId": "MDPXZ02044", "label": "一层残留背衬块"},
                            ],
                            "点腔顶积料后积料消失；点一层旧衬板积料后露出衬板表面；点一层残留背衬块后该处壳体露出",
                        ),
                    ],
                },
            ],
        },
        {
            "id": "P02",
            "title": "拆除",
            "order": 2,
            "quizzes": [],
            "steps": [
                {
                    "id": "S05",
                    "title": "切开衬板接缝",
                    "order": 1,
                    "manualRef": "手册 5.7.2②",
                    "risk": (
                        "热喷切割切入壳体会削弱中架体强度。"
                        "氧乙炔/热喷切割须办热工作业许可并佩戴防护用品；"
                        "切割旧衬板及残留背衬可能释放有毒或刺激性烟气，按背衬（Korrobond 65）MSDS 与动火规定防护。"
                    ),
                    "cameraId": "JWPXZ02005",
                    "operations": [
                        choice(
                            "S05.OP1",
                            1,
                            "Q02 切割",
                            "切割前确认只沿衬板开缝、不得切入壳体。",
                            "Q02",
                            "在第一排衬板上热喷切割时，正确做法是？",
                            Q02_OPTS,
                            0,
                            "手册 5.7.2：注意不要切入壳体。",
                            "弹出四选一；答错考核终止（否决 V01）；答对后可拿热喷枪",
                            veto=True,
                        ),
                        hold_tool(
                            "S05.OP2",
                            2,
                            "拿热喷枪",
                            "在工具台点选热喷枪。",
                            "TGPXZ02012",
                            "热喷枪（氧乙炔）",
                            "点工具台热喷枪后该件离台，右栏显示当前持有热喷枪",
                        ),
                        use_tool(
                            "S05.OP3",
                            3,
                            "开缝切割",
                            "持热喷枪点 1# 层一对衬板接缝。",
                            "TGPXZ02012",
                            "MDPXZ02051",
                            "1#旧定锥衬板（代表）",
                            "持热喷枪点 1# 层一对衬板接缝后沿缝开槽，壳体无切口",
                            cameraId="JWPXZ02005",
                        ),
                    ],
                },
                {
                    "id": "S06",
                    "title": "吊出首块衬板",
                    "order": 2,
                    "manualRef": "手册 5.7.2③",
                    "risk": "吊点不牢、吊物下方有人，起吊造成挤压或砸伤。",
                    "cameraId": "JWPXZ02005",
                    "operations": [
                        hold_tool(
                            "S06.OP1",
                            1,
                            "拿撬具",
                            "在工具台点选楔子/撬杆。",
                            "TGPXZ02015",
                            "楔子/撬杆",
                            "点工具台楔子/撬杆后该件离台，右栏显示当前持有撬具",
                        ),
                        use_tool(
                            "S06.OP2",
                            2,
                            "撬起首块",
                            "持撬具点已开缝的第一块衬板。",
                            "TGPXZ02015",
                            "MDPXZ02051",
                            "1#旧定锥衬板（代表）",
                            "持撬具点第一块衬板后该块被撬起离开壳体",
                        ),
                        pick(
                            "S06.OP3",
                            3,
                            "焊吊耳",
                            "点已撬起衬板上的吊耳焊接位。",
                            "MDPXZ02044",
                            "焊接吊耳",
                            "点吊耳焊接位后吊耳焊上该块衬板",
                        ),
                        choice(
                            "S06.OP4",
                            4,
                            "Q03 吊运",
                            "起吊前确认吊点与清场。",
                            "Q03",
                            "吊出衬板前必须确认？",
                            Q03_OPTS,
                            1,
                            "起重作业须吊点可靠且吊物下方无人。",
                            "弹出四选一；答错考核终止（否决 V03）；答对后可点带吊耳的首块衬板",
                            veto=True,
                        ),
                        pick(
                            "S06.OP5",
                            5,
                            "吊出首块",
                            "点带吊耳的第一块衬板。",
                            "MDPXZ02051",
                            "1#旧定锥衬板（代表）",
                            "点带吊耳的第一块衬板后起重机垂直吊离，该块离开中架体",
                        ),
                    ],
                },
                {
                    "id": "S07",
                    "title": "拆完一层衬板",
                    "order": 3,
                    "manualRef": "手册 5.7.2④",
                    "risk": "层内残留块未清，影响背衬施工质量。",
                    "cameraId": "JWPXZ02005",
                    "operations": [
                        scene_select(
                            "S07.OP1",
                            1,
                            "拆其余块",
                            "按顺序点选 1# 层剩余衬板（自首块两侧依次吊出）。",
                            "按顺序点选剩余衬板",
                            [
                                {"modelId": "MDPXZ02048", "label": "1#旧衬板（第2块）"},
                                {"modelId": "MDPXZ02051", "label": "1#旧衬板（第3块）"},
                                {"modelId": "MDPXZ02049", "label": "1#旧衬板（第4块）"},
                                {"modelId": "MDPXZ02044", "label": "1#旧衬板（第5块）"},
                            ],
                            "依次点 1# 层剩余各块后该块吊离中架体，直至 1# 层清空",
                        ),
                    ],
                },
                {
                    "id": "S08",
                    "title": "拆除其余衬板层",
                    "order": 4,
                    "manualRef": "手册 5.7.2④",
                    "risk": "须自下而上逐层拆除，注意吊运清场。",
                    "cameraId": "JWPXZ02005",
                    "operations": [
                        pick(
                            "S08.OP1",
                            1,
                            "拆 2# 层",
                            "点 2# 旧衬板层。",
                            "MDPXZ02048",
                            "2#旧衬板层",
                            "点 2# 层后该层按切割—吊出套路拆除至清空",
                        ),
                        pick(
                            "S08.OP2",
                            2,
                            "拆 3# 层",
                            "点 3# 旧衬板层。",
                            "MDPXZ02051",
                            "3#旧衬板层",
                            "点 3# 层后该层按切割—吊出套路拆除至清空",
                        ),
                        pick(
                            "S08.OP3",
                            3,
                            "拆 4# 层",
                            "点 4# 旧衬板层。",
                            "MDPXZ02049",
                            "4#旧衬板层",
                            "点 4# 层后该层按切割—吊出套路拆除至清空",
                        ),
                    ],
                },
                {
                    "id": "S09",
                    "title": "清除残留背衬",
                    "order": 5,
                    "manualRef": "手册 5.7.2⑤",
                    "risk": "残留背衬影响新衬板贴合与浇注。",
                    "cameraId": "JWPXZ02001",
                    "operations": [
                        pick(
                            "S09.OP1",
                            1,
                            "清背衬",
                            "点壳体内壁残留背衬。",
                            "MDPXZ02044",
                            "壳体内壁残留背衬",
                            "点壳体内壁残留背衬后化合物剥落清除，露出清洁壳体",
                        ),
                    ],
                },
            ],
        },
        {
            "id": "P03",
            "title": "安装背衬",
            "order": 3,
            "quizzes": [{"id": "pxz-concave-p03", "title": "安装与维护要点 阶段随堂测"}],
            "steps": [
                {
                    "id": "S10",
                    "title": "清洁内腔检查垫板",
                    "order": 1,
                    "manualRef": "手册 5.7.3①②",
                    "risk": "垫板损坏未修，新衬板支撑不良。",
                    "cameraId": "JWPXZ02001",
                    "operations": [
                        pick(
                            "S10.OP1",
                            1,
                            "清洁内腔",
                            "点中架体内腔。",
                            "MDPXZ02048",
                            "中架体内腔",
                            "点中架体内腔后锈蚀与污垢被清除，内壁露出金属本色",
                        ),
                        pick(
                            "S10.OP2",
                            2,
                            "查看垫板",
                            "点下架体垫板，目视裂纹或变形（场景须呈现损伤状态）。",
                            "MDPXZ02051",
                            "下架体垫板（有损伤示意）",
                            "点垫板后特写显示可见裂纹或凹坑损伤，与 Q08「必要时修理」衔接",
                        ),
                        choice(
                            "S10.OP3",
                            3,
                            "Q08 垫板",
                            "对照垫板检查结果，选择损坏时的正确处置。",
                            "Q08",
                            "检查下架体垫板发现损坏时，应如何处理？",
                            Q08_OPTS,
                            2,
                            "手册 5.7.3②：检查垫板有无损坏，必要时修理。",
                            "弹出四选一；答对后垫板保持可安装状态",
                        ),
                    ],
                },
                {
                    "id": "S11",
                    "title": "安装一层衬板",
                    "order": 2,
                    "manualRef": "手册 5.7.3③～⑤；垂直接缝 6～16 mm",
                    "risk": "未先放垫板填料、衬板未推靠壳体或封缝不严，背衬泄漏或衬板挤紧。",
                    "cameraId": "JWPXZ02005",
                    "operations": [
                        pick(
                            "S11.OP1",
                            1,
                            "放置填料",
                            "点垫板上的填料排，先放一排支承填料再落衬板。",
                            "MDPXZ02049",
                            "垫板上填料排",
                            "点垫板填料排后一排填料铺在垫板上，供衬板落座",
                        ),
                        scene_select(
                            "S11.OP2",
                            2,
                            "衬板就位",
                            "按顺序点选 1# 层各块新衬板吊装位，一块一块就位。",
                            "按顺序点选新衬板",
                            [
                                {"modelId": "MDPXZ02044", "label": "1#新衬板（第1块）"},
                                {"modelId": "MDPXZ02048", "label": "1#新衬板（第2块）"},
                                {"modelId": "MDPXZ02051", "label": "1#新衬板（第3块）"},
                                {"modelId": "MDPXZ02049", "label": "1#新衬板（第4块）"},
                                {"modelId": "MDPXZ02044", "label": "1#新衬板（第5块）"},
                            ],
                            "依次点 1# 层各块新衬板后该块下放、推靠壳体并落在已放好的垫板填料上，直至本层就位",
                        ),
                        choice(
                            "S11.OP3",
                            3,
                            "Q09 均布",
                            "选择衬板就位后的分布要求。",
                            "Q09",
                            "全部衬板就位后应确认？",
                            Q09_OPTS,
                            3,
                            "手册 5.7.3④：全部衬板就位后确认均匀分布，尽量保持衬板之间间隙均匀。",
                            "弹出四选一；答对后确认垂直接缝数值",
                        ),
                        choice(
                            "S11.OP4",
                            4,
                            "Q06 垂直接缝",
                            "确认本层衬板垂直接缝允许间隙。",
                            "Q06",
                            "定锥衬板垂直接缝允许间隙为？",
                            Q06_OPTS,
                            0,
                            "手册 5.7.3：垂直接缝理论 10 mm，允许 6～16 mm。",
                            "弹出四选一；答对后可封缝",
                        ),
                        pick(
                            "S11.OP5",
                            5,
                            "封缝",
                            "点衬板接缝区。",
                            "MDPXZ02048",
                            "封缝/接缝区",
                            "点衬板接缝区（热区）后，填料/腻子（TGPXZ02047）塞入板缝并封严边缘与底部",
                        ),
                    ],
                },
                {
                    "id": "S12",
                    "title": "浇注一层背衬",
                    "order": 3,
                    "manualRef": "手册 5.7.3⑥⑦",
                    "risk": "浇注高度不当、重缝或配比错误导致背衬失效、衬板松动。",
                    "cameraId": "JWPXZ02033",
                    "operations": [
                        choice(
                            "S12.OP1",
                            1,
                            "Q05 浇注",
                            "选择背衬浇注高度、连续浇注与配比要求。",
                            "Q05",
                            "背衬浇注的合理要求是？",
                            Q05_OPTS,
                            1,
                            Q05_EXPLAIN,
                            "弹出四选一；答对后可点浇注观察口",
                        ),
                        pick(
                            "S12.OP2",
                            2,
                            "浇注",
                            "点背衬浇注观察口。",
                            "MDPXZ02051",
                            "背衬浇注观察口",
                            "点浇注观察口后背衬一次连续升至约该层高度 3/4（顶下 50～75 mm），接缝无漏浆、无重缝",
                        ),
                    ],
                },
                {
                    "id": "S13",
                    "title": "安装其余衬板层",
                    "order": 4,
                    "manualRef": "手册 5.7.3⑧⑨",
                    "risk": "层间填料不足或环衬板下口间隙不够，影响上层安装与环衬板就位。",
                    "cameraId": "JWPXZ02035",
                    "operations": [
                        pick(
                            "S13.OP1",
                            1,
                            "层间试堆",
                            "点层间试堆衬板列（每层一块竖叠至腔顶），确认层间填料理论 5 mm。",
                            "MDPXZ02049",
                            "层间试堆衬板列",
                            "点试堆列后每层一块衬板竖叠至破碎机顶部，层间标出理论 5 mm 填料厚度",
                        ),
                        pick(
                            "S13.OP2",
                            2,
                            "下口间隙",
                            "点环衬板下口，核对试堆顶面到环衬板下沿的预留间隙。",
                            "MDPXZ02044",
                            "环衬板下口",
                            "点环衬板下口（热区）后试堆顶面高亮；腔顶仅呈现环衬板下沿参照（虚线环/窄环带/剖向下唇，半透明、无厚度或极薄，不摆整件环衬板）；尺寸线打在试堆顶面与下沿之间，确认预留间隙足够安装环衬板，示意播毕可隐去",
                        ),
                        pick(
                            "S13.OP3",
                            3,
                            "装 2# 层",
                            "点 2# 新衬板层。",
                            "MDPXZ02048",
                            "2#新衬板层",
                            "点 2# 新衬板层后试堆收起，该层就位、封缝并浇注背衬",
                            cameraId="JWPXZ02005",
                        ),
                        pick(
                            "S13.OP4",
                            4,
                            "装 3# 层",
                            "点 3# 新衬板层。",
                            "MDPXZ02039",
                            "3#新衬板层",
                            "点 3# 新衬板层后该层就位、封缝并浇注背衬",
                            cameraId="JWPXZ02005",
                        ),
                        pick(
                            "S13.OP5",
                            5,
                            "装 4# 层",
                            "点 4# 新衬板层。",
                            "MDPXZ02040",
                            "4#新衬板层",
                            "点 4# 新衬板层后该层就位、封缝并浇注背衬",
                            cameraId="JWPXZ02005",
                        ),
                    ],
                },
                {
                    "id": "S14",
                    "title": "割除吊耳",
                    "order": 5,
                    "manualRef": "手册 5.7.3⑩",
                    "risk": "吊耳遗留影响投料或划伤皮带。",
                    "cameraId": "JWPXZ02005",
                    "operations": [
                        pick(
                            "S14.OP1",
                            1,
                            "割吊耳",
                            "点新衬板上的焊接吊耳。",
                            "MDPXZ02044",
                            "焊接吊耳",
                            "点焊接吊耳后吊耳被割除，衬板表面无残留吊耳",
                        ),
                    ],
                },
            ],
        },
    ],
}

OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("Wrote", OUT)