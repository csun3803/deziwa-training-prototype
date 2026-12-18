"""生成 sop-course-entity-drive.json（S01–S29；5.6 + 4.3；MD/GF/TG 共用流水）。"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "sop-course-entity-drive.json"

R = {
    "stop_crusher": "MDPXZ01011",
    "stop_belt": "MDPXZ01012",
    "sign_sw": "MDPXZ01031",
    "sign_se": "MDPXZ01032",
    "sign_ne": "MDPXZ01033",
    "sign_nw": "MDPXZ01034",
    "permit_lift": "MDPXZ01035",
    "permit_height": "MDPXZ01036",
    "permit_box": "MDPXZ01037",
    "ppe_hat": "MDPXZ01038",
    "ppe_shoes": "MDPXZ01039",
    "ppe_glasses": "MDPXZ01040",
    "ppe_gloves": "MDPXZ01041",
    "gf_pipe": "GFPXZ01009",
    "gf_drill": "GFPXZ01010",
    "gf_sling": "GFPXZ02040",
    "torque": "GFPXZ03002",
    "shackle": "TGPXZ03003",
    "wood": "MDPXZ03021",
    "infrared": "GFPXZ04003",
}

_n = 0


def nid(prefix: str) -> str:
    global _n
    _n += 1
    return f"{prefix}PXZ05{_n:03d}"


M: dict[str, tuple[str, str]] = {}
G: dict[str, tuple[str, str]] = {}


def addm(key: str, label: str) -> None:
    M[key] = (nid("MD"), label)


def addg(key: str, label: str, pfx: str = "GF") -> None:
    G[key] = (nid(pfx), label)


# 首次出现顺序（与操作链一致）；复用号不占 05 流水
addg("jack_bolt", "顶起螺栓组")
addg("puller", "齿轮拉拔器")
addg("dial", "千分表与磁力座", "TG")
addm("motor_guard", "电机部保护罩")
addg("wrench", "开口扳手组", "TG")
addm("float_half_motor", "电机侧半联轴")
addm("float_half_pinion", "传动侧半联轴")
addm("float_shaft", "浮动轴")
addm("lube_hose", "润滑管路总成")
addm("oil_level", "油位测量装置")
addm("flange_bolt", "传动部法兰螺栓组 M24")
addm("jack_port", "传动壳体顶起螺孔")
addm("sling_point", "传动壳体联轴器侧吊点")
addm("pinion_assy", "传动部总成")
addg("chain", "手拉葫芦")
addm("skid", "垫木支承")
addm("safe_coupling", "安全联轴器 SR-N190")
addm("cover2", "端盖 2")
addm("seal2", "联轴器端骨架油封")
addm("locknut2", "锁紧螺母 2")
addm("retain", "轴端挡圈")
addm("pinion", "小齿轮")
addm("cover1", "端盖 1")
addm("seal1", "小齿轮端骨架油封")
addm("locknut1", "锁紧螺母 1")
addm("limit_screw", "小齿轮端轴承限位螺钉")
addm("jack_plate", "反力架")
addg("hyd_jack", "液压千斤顶")
addm("drive_shaft", "传动轴")
addg("bear_puller", "轴承拉拔器")
addm("bearing", "小齿轮端圆锥滚子轴承")
addg("sandpaper", "细砂纸", "TG")
addm("spacer", "轴承隔圈")
addm("bearing_cup", "小齿轮端轴承外圈")
addg("loctite587", "乐泰 587", "TG")
addm("stop_plate", "止动片")
addm("shaft_bush", "传动壳体")
addm("bearing_drive", "驱动端圆锥滚子轴承")
addg("micrometer", "内外径量具", "TG")
addm("key_pinion", "小齿轮端平键")
addm("key_coupling", "联轴器端平键")
addg("dry_grease", "干油脂", "TG")
addg("colorant", "着色剂", "TG")
addm("gear_teeth", "大小齿轮齿面")
addm("mainshaft", "主轴升降控制")
addm("cavity_block", "破碎腔内木块")
addm("shim_unit", "垫片组")
addm("adjust_bolt", "传动壳体调节螺栓")
addm("filler", "传动部加油塞")
addm("retain_bolt", "轴端挡圈螺栓")
addm("retain_washer", "轴端挡圈垫圈")
addm("press_plate", "轴顶压板")
addg("loctite518", "乐泰 518", "TG")
addm("stop_screw", "止动片螺钉")
addg("thread_lock", "螺纹紧固胶", "TG")
addm("cover_shim2", "端盖 2 垫片")
addm("cover_shim1", "端盖 1 垫片")
addg("lube_oil", "润滑油", "TG")

G["torque"] = (R["torque"], "液压扭矩扳手")
G["infrared"] = (R["infrared"], "远红外加热毯")
M["skid_wood"] = (R["wood"], "垫木")


def mid(key: str) -> str:
    return M[key][0]


def gid(key: str) -> str:
    return G[key][0]


def mlb(key: str) -> str:
    return M[key][1]


def glb(key: str) -> str:
    return G[key][1]


def pick_raw(oid, order, done, guide, model_id, label, clip_note, **kw):
    return {
        "id": oid,
        "order": order,
        "kind": "action",
        "actionType": "pick",
        "doneLabel": done,
        "guide": guide,
        "targets": [{"modelId": model_id, "label": label}],
        "clipNote": clip_note,
        **kw,
    }


def pick(oid, order, done, guide, mkey, clip_note, **kw):
    return pick_raw(oid, order, done, guide, mid(mkey), mlb(mkey), clip_note, **kw)


def pick_g(oid, order, done, guide, gkey, clip_note, **kw):
    return pick_raw(oid, order, done, guide, gid(gkey), glb(gkey), clip_note, **kw)


def hold(oid, order, done, guide, gkey, clip_note, **kw):
    return {
        "id": oid,
        "order": order,
        "kind": "action",
        "actionType": "hold_tool",
        "doneLabel": done,
        "guide": guide,
        "targets": [{"modelId": gid(gkey), "label": glb(gkey)}],
        "clipNote": clip_note,
        **kw,
    }


def use(oid, order, done, guide, gkey, mkey, clip_note, **kw):
    return {
        "id": oid,
        "order": order,
        "kind": "action",
        "actionType": "use_tool",
        "doneLabel": done,
        "guide": guide,
        "requireToolId": gid(gkey),
        "targets": [{"modelId": mid(mkey), "label": mlb(mkey)}],
        "clipNote": clip_note,
        **kw,
    }


def choice(oid, order, done, guide, qid, stem, options, answer, explain, clip_note, **kw):
    return {
        "id": oid,
        "order": order,
        "kind": "question",
        "questionType": "choice",
        "quizId": qid,
        "doneLabel": done,
        "guide": guide,
        "stem": stem,
        "options": options,
        "answer": answer,
        "explain": explain,
        "clipNote": clip_note,
        **kw,
    }


def scene(oid, order, done, guide, prompt, clip_note, targets, distractors=None, **kw):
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


def mt(key: str) -> dict:
    return {"modelId": mid(key), "label": mlb(key)}


def gt(key: str) -> dict:
    return {"modelId": gid(key), "label": glb(key)}


def rt(rid: str, label: str) -> dict:
    return {"modelId": rid, "label": label}


CL = {"demo": "named", "practice": "progress"}

# 浮层四选一：正确项位置刻意打散（0/1/2/3 约均衡），改序时同步改 choice() 的 answer
QH01_OPTS = [
    "电气已关闸即可开工，控制室停机安排可后补",
    "控制室已安排停机即可，现场不必再确认破碎机与皮带机停稳",
    "现场确认关联设备停稳即可，调度与电气手续可检修后补办",
    "已向控制室办理检修并安排停机，电气已断电关闸，再到现场逐点确认",
]
Q00_OPTS = [
    "必须先拆下联轴部，才能拆卸传动部",
    "传动箱仍在底架上时，可先松法兰把壳体滑出，联轴部留在轴端",
    "电机侧联轴器螺栓全松后，可先抽传动箱再处理浮动轴",
    "断开润滑与油位装置后即可抽出传动箱，联轴器暂不动",
]
Q11_OPTS = [
    "排油后加工面可直接贴地，垫木只用于大件对中",
    "先贴地稳定箱体，再在法兰面补垫木作防护",
    "排净润滑油，加工面不得无保护直接接触地面",
    "只要壳内看不见积油即可，地面有无垫护不作要求",
]
Q12_OPTS = [
    "用铜棒沿外缘轻敲，使安全联轴器与键槽脱开",
    "支撑后整件沿轴向拆下，禁止锤击外缘",
    "电机侧半联轴器先拆下后，传动侧可局部撬松取下",
    "加热外圆至约 200 ℃ 后用拉拔器一次拉出",
]
Q15_OPTS = [
    "不必加热，匀速加大拉拔器载荷即可脱出",
    "齿面局部加热到约 150 ℃，配合拉拔器受力脱出",
    "外圆单点火焰加热至约 200 ℃，配合拉拔器快速脱出",
    "拉拔器受力同时可加热小齿轮体，不得加热齿面，不超过 180 ℃，勿单点加热",
]
Q17_OPTS = [
    "外观擦净后回装，明显裂纹件单独登记，余件可先回用",
    "清洗并检查全部零件，损坏和有缺陷的零件更换",
    "轴承成对更换，法兰螺栓与端盖等件不必逐件清洗检查",
    "压缩空气吹净螺纹孔即可组装，缺陷待试车负荷后再判",
]
Q18_OPTS = [
    "做好配对标记，两套轴承不得混用",
    "游隙测量值接近即可混装，不必逐套写标记",
    "只更换磨损外圈，内圈与隔圈可互换配对",
    "清洗后按手感选配，标记仅写在包装箱外侧",
]
Q19_OPTS = [
    "不超过 120 ℃，端面贴紧轴肩，冷却后确认无间隙",
    "加热至约 150 ℃ 套入，轻敲贴肩后即可紧固螺母",
    "不超过 180 ℃，套入后用锁紧螺母立即压紧消除间隙",
    "常温套入，靠锁紧螺母压紧消除间隙，不必保温测量",
]
Q20_OPTS = [
    "加热至约 150 ℃ 套入，轻敲靠紧隔圈即可",
    "不超过 180 ℃，套入后先紧固螺母再涂乐泰",
    "不超过 120 ℃，外锥靠紧隔圈，冷却后确认无间隙",
    "常温敲入外锥，靠锁紧螺母压紧，不必加热隔圈侧",
]
Q23_OPTS = [
    "170～180 ℃ 约 1 h，膨胀到能套入即可，平键可热装后补打",
    "120 ℃ 短时加热，边套边敲，不必量内孔膨胀量",
    "先热装小齿轮至贴肩，冷却收缩后再装平键并敲紧",
    "170～180 ℃ 约 3 h，内孔膨胀不小于 0.14 mm，先装键再热装",
]
Q24_OPTS = [
    "170～180 ℃ 约 3 h，先对键槽装键再加热安全联轴器外圆",
    "170～180 ℃ 约 3 h，充分膨胀后装到传动轴",
    "常温液压推进入轴，配合面涂螺纹紧固胶即可",
    "加热外缘至可见变色后套入，不必保温满 3 h",
]
Q26_OPTS = [
    "涂润滑剂：8.8 级终拧 705 N·m、10.9 级终拧 500 N·m；分两轮对角跳拧终紧",
    "干螺纹与涂润滑均按 500 N·m 一次终拧，四阶段可省略复核",
    "涂润滑剂：8.8 级终拧 500 N·m、10.9 级终拧 705 N·m；50%→75%→100% 后顺时针逐个复核",
    "涂润滑剂时两级螺栓均 500 N·m 终拧，不必区分强度等级",
]
Q27_OPTS = [
    "偏心套部与主轴必须已经安装到位",
    "传动部法兰拧紧入位后，偏心套可边测侧隙边安装",
    "主轴停在中间位即可换算侧隙，偏心套后装不影响读数",
    "先空载运转若干圈再装偏心套，侧隙读数更稳定",
]
Q28_OPTS = [
    "反向读一次最大表值，合格范围 1.2～1.6 mm 即可收工",
    "反向缓慢转动至轮齿贴合，来回 5～6 次取换算值，侧隙 1.4～1.8 mm",
    "正向再转约半圈读差值，来回 2～3 次，侧隙 2.0～2.4 mm 可用",
    "只读调零后第一次反向位移，1.0～1.2 mm 视为合格",
]
Q29_OPTS = [
    "法兰螺栓保持原扭矩，直接增减垫片组后再拧紧一次",
    "收紧法兰把侧隙压进合格带，不必使用调节螺栓",
    "重涂着色剂后空载再测一次，不必调整垫片组",
    "略松法兰螺栓，用调节螺栓转动壳体；不足再增减垫片组，复紧复测",
]
Q32_OPTS = [
    "通过端盖观察孔空载目视齿面，一般不必拆下传动部",
    "空载前着色检查一次即可，空载后只看侧隙不必再拆箱",
    "空载运行一段时间后拆下传动部再看齿面；装上后无法直接触及齿面",
    "传动部就位运行后直接办理移交，斑点由质保另档记录",
]
Q31_OPTS = [
    "沿齿长不小于 50%、沿齿高不小于 50%",
    "沿齿长不小于 40%、沿齿高不小于 40%",
    "沿齿长不小于 50%，齿高方向目视均匀即可",
    "齿长齿高各不小于 30%，侧隙已在合格带即可移交",
]


def step(sid, order, title, manual_ref, risk, ops, **kw):
    st = {
        "id": sid,
        "title": title,
        "order": order,
        "manualRef": manual_ref,
        "risk": risk,
        "checkList": CL,
        "operations": ops,
    }
    st.update(kw)
    return st


phases = [
    {
        "id": "P01",
        "title": "现场开工",
        "order": 1,
        "quizzes": [{"id": "pxz-drive-p01", "title": "现场开工 阶段随堂测"}],
        "steps": [
            step(
                "S01",
                1,
                "调度停机与停稳确认",
                "手册 3.1.1；表 3-1",
                "未办停机或电气未断电关闸就拆传动，远程启动可造成人身伤害。",
                [
                    choice(
                        "S01.OP1",
                        1,
                        "开工条件",
                        "明确调度停机与电气断电关闸均已落实，再到现场确认关联设备停稳。",
                        "QH01",
                        "开展传动部检修前，调度与电气应满足什么要求？",
                        QH01_OPTS,
                        3,
                        "手册 3.1.1：须经控制室安排停机并协调电气断电关闸，现场确认关联设备已停稳后方可作业。",
                        "弹出四选一；答对后显示两台停机确认体",
                        onPass={"revealModelIds": [R["stop_crusher"], R["stop_belt"]]},
                    ),
                    scene(
                        "S01.OP2",
                        2,
                        "设备已停确认",
                        "点选须确认停稳的设备，全部点到。",
                        "点选须停稳的设备",
                        "点破碎机（确认已停）、皮带机（确认已停）后两台均显示已停稳",
                        [
                            rt(R["stop_crusher"], "破碎机（确认已停）"),
                            rt(R["stop_belt"], "皮带机（确认已停）"),
                        ],
                        unlockQuizId="QH01",
                        sceneReveal="stopConfirm",
                    ),
                ],
            ),
            step(
                "S02",
                2,
                "标示、许可与工器具",
                "手册 3.1.1⑥；3.6；9.17.1",
                "区域未标示或许可不全；缺吊索、顶起螺栓或拉拔器会导致吊装与解体失控。",
                [
                    scene(
                        "S02.OP1",
                        1,
                        "四角警示牌",
                        "点选现场警示标识，全部落到地面。",
                        "点选现场警示标识",
                        "点齐西南角警示牌、东南角警示牌、东北角警示牌、西北角警示牌后落到地面",
                        [
                            rt(R["sign_sw"], "西南角警示牌"),
                            rt(R["sign_se"], "东南角警示牌"),
                            rt(R["sign_ne"], "东北角警示牌"),
                            rt(R["sign_nw"], "西北角警示牌"),
                        ],
                    ),
                    pick_raw(
                        "S02.OP2",
                        2,
                        "许可箱",
                        "打开许可箱，查看作业许可。",
                        R["permit_box"],
                        "许可箱",
                        "点许可箱后箱盖打开，显示许可项",
                        onPass={"revealModelIds": [R["permit_lift"], R["permit_height"]]},
                        bindFlag="permitOpen",
                    ),
                    scene(
                        "S02.OP3",
                        3,
                        "作业许可",
                        "作业许可都要勾选，漏一项不能完成。",
                        "勾选作业许可",
                        "点起重作业许可、高处作业许可后对应项打勾",
                        [
                            rt(R["permit_lift"], "起重作业许可"),
                            rt(R["permit_height"], "高处作业许可"),
                        ],
                    ),
                    scene(
                        "S02.OP4",
                        4,
                        "PPE",
                        "点齐规定的个体防护，顺序不限。",
                        "点选个体防护",
                        "点安全帽、安全鞋、护目镜、防护手套后各项穿戴示意",
                        [
                            rt(R["ppe_hat"], "安全帽"),
                            rt(R["ppe_shoes"], "安全鞋"),
                            rt(R["ppe_glasses"], "护目镜"),
                            rt(R["ppe_gloves"], "防护手套"),
                        ],
                    ),
                    scene(
                        "S02.OP5",
                        5,
                        "拆箱工器具",
                        "点选本阶段工装；勿点用途不符的工具。",
                        "点选本阶段工装",
                        "点吊索、卸扣、顶起螺栓组、齿轮拉拔器、远红外加热毯、液压扭矩扳手、千分表与磁力座、开口扳手组后变绿；点相近干扰工具后闪红不计入",
                        [
                            rt(R["gf_sling"], "吊索"),
                            rt(R["shackle"], "卸扣"),
                            gt("jack_bolt"),
                            gt("puller"),
                            gt("infrared"),
                            gt("torque"),
                            gt("dial"),
                            gt("wrench"),
                        ],
                        distractors=[
                            rt(R["gf_pipe"], "管道扳手"),
                            rt(R["gf_drill"], "手电钻"),
                        ],
                    ),
                ],
                sceneProps={"showPermit": True, "showToolsPallet": True},
            ),
        ],
    },
    {
        "id": "P02",
        "title": "入口与断润滑",
        "order": 2,
        "quizzes": [{"id": "pxz-drive-p02", "title": "入口与断润滑 阶段随堂测"}],
        "steps": [
            step(
                "S03",
                3,
                "先决条件与移出联轴部",
                "手册 5.6.1；表 2-4；联轴部拆除压缩（05 §5.3.3.10 / 06 预调试反序，非 5.6 逐步条）",
                "未先拆联轴部就动法兰螺栓，无法抽出传动部且可能拉伤联轴器。",
                [
                    choice(
                        "S03.OP1",
                        1,
                        "入口工序",
                        "确认传动箱仍在底架上，且电机侧联轴部已具备拆除条件。",
                        "Q00",
                        "拆卸传动部之前，必须先满足什么条件？",
                        Q00_OPTS,
                        0,
                        "手册 5.6.1 / 表 2-4：须先拆下联轴部（G0068B），才能拆卸传动部。",
                        "弹出四选一；答对后切至传动侧并高亮联轴器部位",
                        veto=True,
                    ),
                    pick(
                        "S03.OP2",
                        2,
                        "移出联轴部",
                        "点选联轴部中间轴段，完成脱离传动侧。",
                        "float_shaft",
                        "点浮动轴后电机护罩与把合螺栓已松脱（压缩动画），联轴部沿轴向移出，传动箱可拆法兰",
                    ),
                ],
                cameraId="JWPXZ05001",
            ),
            step(
                "S04",
                4,
                "断开润滑与油位检测",
                "手册 5.6.2（1）",
                "带压或未断润滑管路即抽箱，喷油伤人或污染现场。",
                [
                    pick(
                        "S04.OP1",
                        1,
                        "断开润滑管路",
                        "点选润滑管路并确认已卸开。",
                        "lube_hose",
                        "点润滑管路总成后接头分离，管口封堵",
                    ),
                    pick(
                        "S04.OP2",
                        2,
                        "断开油位装置",
                        "点选油位测量装置并断开。",
                        "oil_level",
                        "点油位测量装置后该装置与壳体分离",
                    ),
                ],
            ),
        ],
    },
    {
        "id": "P03",
        "title": "抽出传动部",
        "order": 3,
        "quizzes": [{"id": "pxz-drive-p03", "title": "抽出传动部 阶段随堂测"}],
        "steps": [
            step(
                "S05",
                5,
                "拆传动部法兰螺栓",
                "手册 5.6.2（2）",
                "法兰螺栓未对称松开，壳体结合面卡滞。",
                [
                    hold(
                        "S05.OP1",
                        1,
                        "拿扭矩扳手",
                        "点选液压扭矩扳手。",
                        "torque",
                        "点液压扭矩扳手后该件离台",
                    ),
                    use(
                        "S05.OP2",
                        2,
                        "松法兰螺栓",
                        "持扭矩扳手对称松开法兰螺栓组。",
                        "torque",
                        "flange_bolt",
                        "点传动部法兰螺栓组 M24（持液压扭矩扳手）后螺栓逐一松脱",
                    ),
                ],
            ),
            step(
                "S06",
                6,
                "顶起螺栓分离壳体",
                "手册 5.6.2（3）～（4）",
                "顶起螺栓非交替拧紧会导致结合面倾斜卡死。",
                [
                    pick_g(
                        "S06.OP1",
                        1,
                        "装顶起螺栓",
                        "点选显露的顶起螺栓组，装入法兰顶起孔。",
                        "jack_bolt",
                        "进入本步后顶起螺栓组出现在法兰顶起孔旁；点顶起螺栓组后螺栓拧入法兰孔",
                    ),
                    hold(
                        "S06.OP2",
                        2,
                        "拿扳手",
                        "点选开口扳手组。",
                        "wrench",
                        "点开口扳手组后该件离台",
                    ),
                    use(
                        "S06.OP3",
                        3,
                        "交替顶开",
                        "持开口扳手交替拧紧顶起螺栓，直至壳体与底架分离。",
                        "wrench",
                        "jack_port",
                        "点传动壳体顶起螺孔（持开口扳手组）后交替顶开，壳体与底架出现均匀分离缝",
                    ),
                ],
            ),
            step(
                "S07",
                7,
                "系吊拉出与滑出传动部",
                "手册 5.6.2（5）～（8）",
                "吊点或平衡不当即拉出滑出，传动部倾覆或撞击底架。",
                [
                    pick(
                        "S07.OP1",
                        1,
                        "系吊索",
                        "点选壳体联轴器侧并挂吊索、卸扣。",
                        "sling_point",
                        "点传动壳体联轴器侧吊点后吊索连起重机并承力",
                    ),
                    pick(
                        "S07.OP2",
                        2,
                        "拉出四分之三",
                        "确认起重机承力后将传动部拉出约四分之三。",
                        "pinion_assy",
                        "点传动部总成后该部外伸约 3/4",
                    ),
                    scene(
                        "S07.OP3",
                        3,
                        "挂葫芦平衡",
                        "点选手拉葫芦挂接平衡，勿在未平衡时硬拉滑出。",
                        "挂接平衡吊具",
                        "点手拉葫芦后葫芦与副吊索挂好并与起重机平衡",
                        [gt("chain")],
                        distractors=[mt("flange_bolt")],
                    ),
                    pick(
                        "S07.OP4",
                        4,
                        "完全滑出",
                        "点选传动部总成完全滑出底架。",
                        "pinion_assy",
                        "点传动部总成后该部完全滑出底架，孔口显露",
                    ),
                ],
            ),
        ],
    },
    {
        "id": "P04",
        "title": "箱内解体",
        "order": 4,
        "quizzes": [{"id": "pxz-drive-p04", "title": "箱内解体 阶段随堂测"}],
        "steps": [
            step(
                "S08",
                8,
                "落垫木并排油、卸安全联轴器",
                "手册 5.6.3（1）～（2）；附件 29",
                "加工面无保护落地或锤击拆联轴器，易磕伤轴颈、损伤配合面。",
                [
                    pick(
                        "S08.OP1",
                        1,
                        "落垫木",
                        "点选垫木支承并安放传动部。",
                        "skid",
                        "点垫木支承后传动部落在垫木上",
                    ),
                    choice(
                        "S08.OP2",
                        2,
                        "排油确认",
                        "排净壳体内润滑油并确认加工面有保护。",
                        "Q11",
                        "传动部落垫后，加工面应如何放置？",
                        Q11_OPTS,
                        2,
                        "手册 5.6.3（1）：排净润滑油；加工面不得无保护直接放在地面上。",
                        "弹出四选一；答对后播放排油动画",
                    ),
                    choice(
                        "S08.OP3",
                        3,
                        "解体前提",
                        "确认整件从轴上轴向拆下，禁止锤击外缘。",
                        "Q12",
                        "从传动轴上拆下安全联轴器整件，正确做法是？",
                        Q12_OPTS,
                        1,
                        "手册 5.6.3（2）：从传动轴上拆下安全联轴器，方法见附件 29；禁止锤击外缘。",
                        "弹出四选一；答对后显露安全联轴器",
                        onPass={"revealModelIds": [mid("safe_coupling")]},
                    ),
                    pick(
                        "S08.OP4",
                        4,
                        "取下联轴器",
                        "点选安全联轴器，沿轴向整件移出。",
                        "safe_coupling",
                        "点安全联轴器 SR-N190 后该件沿轴向脱离传动轴",
                    ),
                ],
            ),
            step(
                "S09",
                9,
                "拆端盖 2 与油封",
                "手册 5.6.3（3）",
                "油封若不随端盖分开保管，回装易装反。",
                [
                    hold(
                        "S09.OP1",
                        1,
                        "拿扳手",
                        "点选开口扳手组。",
                        "wrench",
                        "点开口扳手组后该件离台",
                    ),
                    use(
                        "S09.OP2",
                        2,
                        "拆端盖 2 螺栓",
                        "持开口扳手拆联轴器端端盖螺栓。",
                        "wrench",
                        "cover2",
                        "点端盖 2（持开口扳手组）后端盖螺栓移除",
                    ),
                    pick(
                        "S09.OP3",
                        3,
                        "取端盖 2",
                        "点选端盖 2 并取下。",
                        "cover2",
                        "点端盖 2 后该件取下，油封显露",
                    ),
                    pick(
                        "S09.OP4",
                        4,
                        "取油封",
                        "点选骨架油封并取下。",
                        "seal2",
                        "点联轴器端骨架油封后该件取下",
                    ),
                ],
            ),
            step(
                "S10",
                10,
                "拆锁紧螺母 2 与轴端挡圈",
                "手册 5.6.3（4）～（5）",
                "挡圈或紧固件未拆清无法压轴出传动轴。",
                [
                    pick(
                        "S10.OP1",
                        1,
                        "拆锁紧螺母 2",
                        "点选锁紧螺母 2。",
                        "locknut2",
                        "点锁紧螺母 2 后该件卸下",
                    ),
                    pick(
                        "S10.OP2",
                        2,
                        "拆轴端挡圈",
                        "点选传动轴尾部轴端挡圈。",
                        "retain",
                        "点轴端挡圈后挡圈取下，螺栓垫圈仍留在轴端",
                    ),
                    pick(
                        "S10.OP3",
                        3,
                        "拆挡圈螺栓",
                        "点选轴端挡圈螺栓并卸下。",
                        "retain_bolt",
                        "点轴端挡圈螺栓后螺栓卸下，垫圈仍就位",
                    ),
                    pick(
                        "S10.OP4",
                        4,
                        "拆挡圈垫圈",
                        "点选轴端挡圈垫圈并取下。",
                        "retain_washer",
                        "点轴端挡圈垫圈后垫圈取下，轴端显露",
                    ),
                ],
            ),
            step(
                "S11",
                11,
                "拉拔小齿轮",
                "手册 5.6.3（6）",
                "只拉不加热或加热齿面会损伤齿面与配合面。",
                [
                    hold(
                        "S11.OP1",
                        1,
                        "拿拉拔器",
                        "点选齿轮拉拔器。",
                        "puller",
                        "点齿轮拉拔器后该件就位于小齿轮",
                    ),
                    choice(
                        "S11.OP2",
                        2,
                        "拉拔加热",
                        "拉拔受力同时可加热小齿轮，不得加热齿面，控制温度与加热方式。",
                        "Q15",
                        "拉拔小齿轮脱出时，关于加热的做法应是？",
                        Q15_OPTS,
                        3,
                        "手册 5.6.3（6）：可在拉拔器受力同时加热小齿轮，不得加热齿面，不超过 180 ℃，勿单点加热。",
                        "弹出四选一；答对后远红外加热毯覆盖小齿轮（不得加热齿面），小齿轮可点选",
                        onPass={"revealModelIds": [gid("infrared")]},
                        veto=True,
                    ),
                    pick(
                        "S11.OP3",
                        3,
                        "小齿轮分离",
                        "点选小齿轮确认已从轴上拆下。",
                        "pinion",
                        "点小齿轮（拉拔器已就位）后均匀加热并拉拔受力，小齿轮与传动轴分离",
                        unlockQuizId="Q15",
                    ),
                ],
            ),
            step(
                "S12",
                12,
                "拆小齿轮端盖与锁紧螺母 1",
                "手册 5.6.3（7）～（8）",
                "端盖油封损坏会导致回装渗漏。",
                [
                    hold(
                        "S12.OP1",
                        1,
                        "拿扳手",
                        "点选开口扳手组。",
                        "wrench",
                        "点开口扳手组后该件离台",
                    ),
                    use(
                        "S12.OP2",
                        2,
                        "拆端盖 1 螺栓",
                        "持开口扳手拆小齿轮端端盖螺栓。",
                        "wrench",
                        "cover1",
                        "点端盖 1（持开口扳手组）后端盖螺栓移除",
                    ),
                    pick(
                        "S12.OP3",
                        3,
                        "取端盖 1",
                        "点选端盖 1 并取下。",
                        "cover1",
                        "点端盖 1 后该件取下，油封显露",
                    ),
                    pick(
                        "S12.OP4",
                        4,
                        "取油封",
                        "点选骨架油封并取下。",
                        "seal1",
                        "点小齿轮端骨架油封后该件取下",
                    ),
                    pick(
                        "S12.OP5",
                        5,
                        "拆锁紧螺母 1",
                        "点选锁紧螺母 1。",
                        "locknut1",
                        "点锁紧螺母 1 后该件卸下",
                    ),
                ],
            ),
            step(
                "S13",
                13,
                "限位、卧倒与压轴工装",
                "手册 5.6.3（9）～（11）",
                "限位未拆或压板压在壳体上，压轴会损坏壳体螺纹与结合面。",
                [
                    pick(
                        "S13.OP1",
                        1,
                        "拆限位螺钉",
                        "点选小齿轮端轴承限位螺钉。",
                        "limit_screw",
                        "点小齿轮端轴承限位螺钉后该件移除",
                    ),
                    pick_raw(
                        "S13.OP2",
                        2,
                        "卧倒组件",
                        "点选垫木上箱体组件，翻转至小齿轮端朝下。",
                        mid("pinion_assy"),
                        "小齿轮轴组件",
                        "点小齿轮轴组件后该件卧于垫木，小齿轮端向下",
                    ),
                    pick(
                        "S13.OP3",
                        3,
                        "设轴顶压板",
                        "点选轴顶压板，压在传动轴顶端，不得压在传动壳体上。",
                        "press_plate",
                        "点轴顶压板后压板落在传动轴顶端，不接触传动壳体",
                    ),
                    hold(
                        "S13.OP4",
                        4,
                        "拿液压千斤顶",
                        "点选液压千斤顶。",
                        "hyd_jack",
                        "点液压千斤顶后该件离台",
                    ),
                    use(
                        "S13.OP5",
                        5,
                        "接千斤顶",
                        "持液压千斤顶点选轴顶压板。",
                        "hyd_jack",
                        "press_plate",
                        "点轴顶压板（持液压千斤顶）后千斤顶接到压板，不压壳体",
                    ),
                    pick(
                        "S13.OP6",
                        6,
                        "装反力架",
                        "点选反力架承力就位。",
                        "jack_plate",
                        "点反力架后反力架抵实，压轴组就绪",
                    ),
                ],
            ),
            step(
                "S14",
                14,
                "压轴、拆轴承与清洗检查",
                "手册 5.6.3（12）～（14）",
                "轴承混用或带缺陷件回装，会导致咬合、偏载或漏油。",
                [
                    pick(
                        "S14.OP1",
                        1,
                        "压轴出轴",
                        "点选传动轴确认与小齿轮端轴承压出分离。",
                        "drive_shaft",
                        "点传动轴后千斤顶缓慢伸出，轴与小齿轮端轴承压出",
                    ),
                    hold(
                        "S14.OP2",
                        2,
                        "拿轴承拉拔器",
                        "点选轴承拉拔器。",
                        "bear_puller",
                        "点轴承拉拔器后该件就位",
                    ),
                    use(
                        "S14.OP3",
                        3,
                        "拉出轴承",
                        "持拉拔器拆下小齿轮端轴承。",
                        "bear_puller",
                        "bearing",
                        "点小齿轮端圆锥滚子轴承（持轴承拉拔器）后轴承退出壳体",
                    ),
                    choice(
                        "S14.OP4",
                        4,
                        "配对标记",
                        "两套轴承不得混用。",
                        "Q18",
                        "圆锥滚子轴承拆下后应如何处理？",
                        Q18_OPTS,
                        0,
                        "手册 5.6.3（13）：拆下后做好配对标记，两套轴承不得混用。",
                        "弹出四选一；答对后显示配对标记",
                        veto=True,
                    ),
                    choice(
                        "S14.OP5",
                        5,
                        "清洗检查",
                        "零件拆下后须清洗检查，损坏件更换。",
                        "Q17",
                        "箱内零件拆下之后，应如何处理？",
                        Q17_OPTS,
                        1,
                        "手册 5.6.3（14）：清洗并检查所有零件，更换损坏和有缺陷的零件。",
                        "弹出四选一；答对后零件清洗示意，缺陷件移出、完好件留在垫木",
                    ),
                ],
            ),
        ],
    },
    {
        "id": "P05",
        "title": "箱内组装",
        "order": 5,
        "quizzes": [{"id": "pxz-drive-p05", "title": "箱内组装 阶段随堂测"}],
        "steps": [
            step(
                "S15",
                15,
                "检查传动轴与装小齿轮端轴承",
                "手册 5.6.4（1）～（4）",
                "轴颈毛刺、隔圈或外圈漏装会导致轴承装不上或跑圈。",
                [
                    hold(
                        "S15.OP1",
                        1,
                        "拿砂纸",
                        "点选细砂纸。",
                        "sandpaper",
                        "点细砂纸后该件离台",
                    ),
                    use(
                        "S15.OP2",
                        2,
                        "修整轴颈",
                        "持细砂纸修整传动轴表面。",
                        "sandpaper",
                        "drive_shaft",
                        "点传动轴（持细砂纸）后轴颈毛刺去除",
                    ),
                    choice(
                        "S15.OP3",
                        3,
                        "轴承加热",
                        "内圈加热温度不得超过限值。",
                        "Q19",
                        "预热轴承内圈套入小齿轮端时，加热温度应？",
                        Q19_OPTS,
                        0,
                        "手册 5.6.4（2）：轴承加热不超过 120 ℃；端面紧靠轴肩，冷却后确认无间隙。",
                        "弹出四选一；答对后播放加热入轴动画",
                    ),
                    pick(
                        "S15.OP4",
                        4,
                        "内锥入轴",
                        "点选小齿轮端轴承内圈就位。",
                        "bearing",
                        "点小齿轮端圆锥滚子轴承后内锥套入轴肩并夹紧",
                    ),
                    pick(
                        "S15.OP5",
                        5,
                        "装隔圈",
                        "点选隔圈使其紧靠内圈内锥。",
                        "spacer",
                        "点轴承隔圈后隔圈紧靠内锥",
                    ),
                    pick(
                        "S15.OP6",
                        6,
                        "装外圈",
                        "点选轴承外圈并固定到位。",
                        "bearing_cup",
                        "点小齿轮端轴承外圈后外圈固定，待加热外锥安装面显露",
                    ),
                ],
            ),
            step(
                "S16",
                16,
                "加热外锥与锁紧螺母 1",
                "手册 5.6.4（5）",
                "外锥未加热或过温、未涂乐泰即紧固会伤轴承或渗油。",
                [
                    choice(
                        "S16.OP1",
                        1,
                        "外锥加热",
                        "内圈外锥加热温度不得超过限值。",
                        "Q20",
                        "轴承内圈外锥套入小齿轮端时，加热与装配应？",
                        Q20_OPTS,
                        2,
                        "手册 5.6.4（5）：加热内圈外锥不超过 120 ℃，靠紧隔圈无间隙；锁紧螺母前涂乐泰 587/518，固定至冷却。",
                        "弹出四选一；答对后播放加热外锥入装动画",
                    ),
                    pick(
                        "S16.OP2",
                        2,
                        "外锥就位",
                        "点选轴承内圈外锥套入并靠紧隔圈。",
                        "bearing",
                        "点小齿轮端圆锥滚子轴承后外锥套入并紧靠隔圈，确认无间隙",
                    ),
                    hold(
                        "S16.OP3",
                        3,
                        "拿乐泰 587",
                        "点选乐泰 587 螺纹紧固胶。",
                        "loctite587",
                        "点乐泰 587 后该件离台",
                    ),
                    use(
                        "S16.OP4",
                        4,
                        "涂螺纹胶",
                        "持乐泰 587 在锁紧螺母 1 螺纹上涂胶。",
                        "loctite587",
                        "locknut1",
                        "点锁紧螺母 1（持乐泰 587）后螺纹涂胶",
                    ),
                    hold(
                        "S16.OP5",
                        5,
                        "拿乐泰 518",
                        "点选乐泰 518 平面密封胶。",
                        "loctite518",
                        "点乐泰 518 后该件离台",
                    ),
                    use(
                        "S16.OP6",
                        6,
                        "涂端面密封",
                        "持乐泰 518 在螺母与轴承端面之间涂密封胶。",
                        "loctite518",
                        "locknut1",
                        "点锁紧螺母 1（持乐泰 518）后螺母与轴承端面之间涂密封胶",
                    ),
                    pick(
                        "S16.OP7",
                        7,
                        "紧固至冷却",
                        "点选锁紧螺母 1 拧固并固定至冷却。",
                        "locknut1",
                        "点锁紧螺母 1 后螺母拧紧固定，冷却至无间隙",
                    ),
                ],
            ),
            step(
                "S17",
                17,
                "止动片、螺钉与传动轴入壳",
                "手册 5.6.4（6）～（7）",
                "螺钉未涂胶或未装止动片，锁紧螺母会松退；轴肩未伸出啮合会偏载。",
                [
                    hold(
                        "S17.OP1",
                        1,
                        "拿螺纹紧固胶",
                        "点选螺纹紧固胶。",
                        "thread_lock",
                        "点螺纹紧固胶后该件离台",
                    ),
                    use(
                        "S17.OP2",
                        2,
                        "螺钉涂胶",
                        "持螺纹紧固胶在止动片螺钉螺纹上涂胶。",
                        "thread_lock",
                        "stop_screw",
                        "点止动片螺钉（持螺纹紧固胶）后螺钉螺纹涂胶",
                    ),
                    pick(
                        "S17.OP3",
                        3,
                        "装止动片",
                        "点选止动片扣住锁紧螺母 1。",
                        "stop_plate",
                        "点止动片后止动片扣住锁紧螺母 1",
                    ),
                    pick(
                        "S17.OP4",
                        4,
                        "装螺钉",
                        "点选止动片螺钉紧固止动片。",
                        "stop_screw",
                        "点止动片螺钉后螺钉紧固，止动片锁住螺母，小齿轮端轴承总成组装完成",
                    ),
                    pick(
                        "S17.OP5",
                        5,
                        "滑入传动轴",
                        "点选传动轴完全滑入传动壳体。",
                        "drive_shaft",
                        "点传动轴后轴完全滑入传动壳体，轴肩从另一侧伸出",
                    ),
                ],
            ),
            step(
                "S18",
                18,
                "组装驱动端轴承、入壳与限位螺钉",
                "手册 5.6.4（8）～（9）",
                "驱动端与小齿轮端轴承混用会咬合；止推销孔未对齐即紧固会卡死外圈。",
                [
                    pick(
                        "S18.OP1",
                        1,
                        "装驱动端轴承",
                        "点选驱动端轴承总成，按与小齿轮端相同方法组装。",
                        "bearing_drive",
                        "点驱动端圆锥滚子轴承后该套按相同加热与隔圈顺序组装完成",
                    ),
                    pick(
                        "S18.OP2",
                        2,
                        "驱动端入壳",
                        "点选传动壳体，将驱动端轴承滑入。",
                        "shaft_bush",
                        "点传动壳体后驱动端轴承滑入壳体",
                    ),
                    pick(
                        "S18.OP3",
                        3,
                        "外圈对孔",
                        "点选小齿轮端轴承外圈，转动至止推销孔与壳体螺纹孔对齐。",
                        "bearing_cup",
                        "点小齿轮端轴承外圈后外圈转动，止推销孔与传动壳体螺纹孔对齐",
                    ),
                    pick(
                        "S18.OP4",
                        4,
                        "推靠轴肩",
                        "点选驱动端轴承，推入直至紧靠壳体轴肩。",
                        "bearing_drive",
                        "点驱动端圆锥滚子轴承后该件推入并紧靠壳体轴肩",
                    ),
                    pick(
                        "S18.OP5",
                        5,
                        "装限位螺钉",
                        "点选小齿轮端限位螺钉装入对齐后的螺纹孔。",
                        "limit_screw",
                        "点小齿轮端轴承限位螺钉后限位螺钉旋入壳体螺纹孔并紧固",
                    ),
                ],
            ),
            step(
                "S19",
                19,
                "两端盖装油封、垫片并上壳体",
                "手册 5.6.4（10）",
                "油封未入端盖或垫片漏装会渗油。",
                [
                    pick(
                        "S19.OP1",
                        1,
                        "端盖 2 装油封",
                        "点选联轴器端骨架油封装入端盖 2。",
                        "seal2",
                        "点联轴器端骨架油封后油封装入端盖 2",
                    ),
                    pick(
                        "S19.OP2",
                        2,
                        "加端盖 2 垫片",
                        "点选端盖 2 垫片放到结合面。",
                        "cover_shim2",
                        "点端盖 2 垫片后垫片就位于联轴器端结合面",
                    ),
                    pick(
                        "S19.OP3",
                        3,
                        "装端盖 2",
                        "点选端盖 2 装到壳体。",
                        "cover2",
                        "点端盖 2 后该件装到传动壳体，垫片压紧",
                    ),
                    pick(
                        "S19.OP4",
                        4,
                        "端盖 1 装油封",
                        "点选小齿轮端骨架油封装入端盖 1。",
                        "seal1",
                        "点小齿轮端骨架油封后油封装入端盖 1",
                    ),
                    pick(
                        "S19.OP5",
                        5,
                        "加端盖 1 垫片",
                        "点选端盖 1 垫片放到结合面。",
                        "cover_shim1",
                        "点端盖 1 垫片后垫片就位于小齿轮端结合面",
                    ),
                    pick(
                        "S19.OP6",
                        6,
                        "装端盖 1",
                        "点选端盖 1 装到壳体。",
                        "cover1",
                        "点端盖 1 后该件装到传动壳体，垫片压紧",
                    ),
                ],
            ),
            step(
                "S20",
                20,
                "测过盈、装键并热装小齿轮",
                "手册 5.6.4（11）～（12）",
                "膨胀量不足即套装会咬死小齿轮。",
                [
                    hold(
                        "S20.OP1",
                        1,
                        "拿量具",
                        "点选内外径量具。",
                        "micrometer",
                        "点内外径量具后该件离台",
                    ),
                    use(
                        "S20.OP2",
                        2,
                        "测过盈",
                        "持量具点选传动轴，同时核对小齿轮内孔，确认过盈。",
                        "micrometer",
                        "drive_shaft",
                        "点传动轴（持内外径量具）后显示轴径与小齿轮内孔读数",
                    ),
                    pick(
                        "S20.OP3",
                        3,
                        "装键",
                        "点选小齿轮端平键装入键槽。",
                        "key_pinion",
                        "点小齿轮端平键后平键入传动轴键槽",
                    ),
                    hold(
                        "S20.OP4",
                        4,
                        "拿加热毯",
                        "点选远红外加热毯。",
                        "infrared",
                        "点远红外加热毯后该件离台",
                    ),
                    use(
                        "S20.OP5",
                        5,
                        "加热小齿轮",
                        "持加热毯覆盖小齿轮均匀加热。",
                        "infrared",
                        "pinion",
                        "点小齿轮（持远红外加热毯）后均匀加热至约 170～180 ℃，播出约 3 h 加热压缩动画",
                    ),
                    choice(
                        "S20.OP6",
                        6,
                        "过盈与加热",
                        "热装前须确认过盈并先装键。",
                        "Q23",
                        "小齿轮热装前，应满足？",
                        Q23_OPTS,
                        3,
                        "手册 5.6.4（11）～（12）：测过盈、先装键；170～180 ℃ 约 3 h，膨胀不小于 0.14 mm 后套装。",
                        "弹出四选一；答对后小齿轮内孔膨胀达标，可套装",
                    ),
                    pick(
                        "S20.OP7",
                        7,
                        "小齿轮入轴",
                        "点选小齿轮装到传动轴上。",
                        "pinion",
                        "点小齿轮后该件套入传动轴并冷却收缩就位",
                    ),
                ],
            ),
            step(
                "S21",
                21,
                "挡圈、联轴器端键与热装安全联轴器",
                "手册 5.6.4（13）～（14）",
                "安全联轴器冷装会损伤配合面。",
                [
                    pick(
                        "S21.OP1",
                        1,
                        "装轴端挡圈",
                        "点选轴端挡圈装到传动轴尾部。",
                        "retain",
                        "点轴端挡圈后挡圈就位，待装垫圈与螺栓",
                    ),
                    pick(
                        "S21.OP2",
                        2,
                        "装挡圈垫圈",
                        "点选轴端挡圈垫圈装入。",
                        "retain_washer",
                        "点轴端挡圈垫圈后垫圈就位",
                    ),
                    pick(
                        "S21.OP3",
                        3,
                        "装挡圈螺栓",
                        "点选轴端挡圈螺栓紧固挡圈。",
                        "retain_bolt",
                        "点轴端挡圈螺栓后螺栓旋入紧固，轴端挡圈组件完成",
                    ),
                    pick(
                        "S21.OP4",
                        4,
                        "装联轴器端键",
                        "点选联轴器端平键装入键槽。",
                        "key_coupling",
                        "点联轴器端平键后平键入键槽",
                    ),
                    choice(
                        "S21.OP5",
                        5,
                        "安全联轴器热装",
                        "安全联轴器须充分膨胀后套装。",
                        "Q24",
                        "安全联轴器回装时，应？",
                        Q24_OPTS,
                        1,
                        "手册 5.6.4（14）：170～180 ℃ 约 3 h，充分膨胀后装到传动轴。",
                        "弹出四选一；答对后播放热装动画",
                    ),
                    pick(
                        "S21.OP6",
                        6,
                        "联轴器就位",
                        "点选安全联轴器确认入位。",
                        "safe_coupling",
                        "点安全联轴器 SR-N190 后该件装到传动轴端并对键",
                    ),
                ],
            ),
            step(
                "S22",
                22,
                "加脂、注油与转轴",
                "手册 5.6.4（15）～（17）",
                "未转轴涂层会导致内部锈蚀。",
                [
                    hold(
                        "S22.OP1",
                        1,
                        "拿干油脂",
                        "点选干油脂。",
                        "dry_grease",
                        "点干油脂后该件离台",
                    ),
                    use(
                        "S22.OP2",
                        2,
                        "端盖加脂",
                        "持干油脂经油杯向端盖 2 内加满。",
                        "dry_grease",
                        "cover2",
                        "点端盖 2（持干油脂）后内腔加满干油脂",
                    ),
                    hold(
                        "S22.OP3",
                        3,
                        "拿润滑油",
                        "点选润滑油。",
                        "lube_oil",
                        "点润滑油后该件离台",
                    ),
                    use(
                        "S22.OP4",
                        4,
                        "壳体注油",
                        "持润滑油向传动壳体注入适量。",
                        "lube_oil",
                        "shaft_bush",
                        "点传动壳体（持润滑油）后轴承与传动轴得到涂覆",
                    ),
                    pick(
                        "S22.OP5",
                        5,
                        "转 6～8 圈",
                        "点选传动轴旋转 6～8 圈。",
                        "drive_shaft",
                        "点传动轴后该轴缓慢旋转 6～8 圈，油膜均匀",
                    ),
                ],
            ),
        ],
    },
    {
        "id": "P06",
        "title": "回装与侧隙",
        "order": 6,
        "quizzes": [{"id": "pxz-drive-p06", "title": "回装与侧隙 阶段随堂测"}],
        "steps": [
            step(
                "S23",
                23,
                "涂着色剂、装入底架并紧固法兰",
                "手册 4.3.1（1）～（2）；5.6.5（1）；表 4-1",
                "未涂着色剂即装箱无法事后看斑点；法兰扭矩不足会在试车时开缝漏油。",
                [
                    hold(
                        "S23.OP1",
                        1,
                        "拿着色剂",
                        "点选着色剂。",
                        "colorant",
                        "点着色剂后该件离台",
                    ),
                    use(
                        "S23.OP2",
                        2,
                        "涂着色剂",
                        "持着色剂在小齿轮每个轮齿上涂薄层。",
                        "colorant",
                        "gear_teeth",
                        "点大小齿轮齿面（持着色剂）后每个轮齿出现薄层蓝色着色剂",
                    ),
                    pick(
                        "S23.OP3",
                        3,
                        "吊装入位",
                        "点选传动部总成滑入底架孔。",
                        "pinion_assy",
                        "点传动部总成后该部滑入底架并与大齿轮啮合",
                    ),
                    hold(
                        "S23.OP4",
                        4,
                        "拿扭矩扳手",
                        "点选液压扭矩扳手。",
                        "torque",
                        "点液压扭矩扳手后该件离台",
                    ),
                    use(
                        "S23.OP5",
                        5,
                        "紧固法兰",
                        "持扭矩扳手分阶段紧固法兰螺栓。",
                        "torque",
                        "flange_bolt",
                        "点传动部法兰螺栓组 M24（持液压扭矩扳手）后螺栓按四阶段拧紧",
                    ),
                    choice(
                        "S23.OP6",
                        6,
                        "法兰扭矩",
                        "确认终拧力矩与四阶段顺序。",
                        "Q26",
                        "紧固传动部法兰 M24 螺栓时，终拧力矩与阶段应如何掌握？",
                        Q26_OPTS,
                        2,
                        "表 4-1：M24 涂润滑剂 8.8 级 500 N·m、10.9 级 705 N·m；干螺纹为表值 133%。手册 4.1 四阶段；5.6.5（1）、4.3.1（2）。",
                        "弹出四选一；答对后法兰扭矩标记显示",
                    ),
                ],
            ),
            step(
                "S24",
                24,
                "主轴降下、放木块并贴合齿面",
                "手册 4.3 开篇；4.3.1（2）～（4）",
                "偏心套与主轴未到位时无法换算侧隙。",
                [
                    choice(
                        "S24.OP1",
                        1,
                        "测量前置",
                        "确认偏心套部与主轴已安装到位。",
                        "Q27",
                        "测量大小齿轮侧隙之前，现场应先确认什么已经到位？",
                        Q27_OPTS,
                        0,
                        "手册 4.3：测量前偏心套部与主轴必须已安装到位。",
                        "弹出四选一；答对后主轴与偏心套高亮",
                    ),
                    pick(
                        "S24.OP2",
                        2,
                        "主轴降到底",
                        "点选主轴控制完全降下。",
                        "mainshaft",
                        "点主轴升降控制后主轴处于最低位",
                    ),
                    pick(
                        "S24.OP3",
                        3,
                        "放入木块",
                        "点选破碎腔内木块（大于排料口尺寸）。",
                        "cavity_block",
                        "点破碎腔内木块后木块置于传动轴相对侧腔体",
                    ),
                    pick(
                        "S24.OP4",
                        4,
                        "齿面贴合",
                        "点选齿面使偏心套靠向小齿轮。",
                        "gear_teeth",
                        "点大小齿轮齿面后主轴抬起，偏心套推向小齿轮，齿面贴合",
                    ),
                ],
            ),
            step(
                "S25",
                25,
                "千分表测量与判读",
                "手册 4.3.1（5）～（8）；表 4-3",
                "未在联轴器处测角位移无法换算侧隙。",
                [
                    hold(
                        "S25.OP1",
                        1,
                        "拿千分表",
                        "点选千分表与磁力座。",
                        "dial",
                        "点千分表与磁力座后该件离台",
                    ),
                    use(
                        "S25.OP2",
                        2,
                        "安装测表",
                        "表架固定在壳体，磁力座吸联轴器，测头触及联轴器。",
                        "dial",
                        "shaft_bush",
                        "点传动壳体（持千分表与磁力座）后表架固定在壳体，磁力座吸在安全联轴器、测头触及联轴器",
                    ),
                    pick(
                        "S25.OP3",
                        3,
                        "记录测量半径",
                        "记录测点到小齿轮轴中心的半径。",
                        "pinion",
                        "点小齿轮后记录测点至小齿轮轴中心半径，侧栏显示换算用 R",
                    ),
                    pick(
                        "S25.OP4",
                        4,
                        "正向贴合调零",
                        "点选传动轴转到轮齿牢固接触后调零。",
                        "drive_shaft",
                        "点传动轴后轴沿一个方向转到轮齿牢固接触，千分表调零",
                    ),
                    choice(
                        "S25.OP5",
                        5,
                        "侧隙合格范围",
                        "反向转动并来回多次后换算，对照合格带。",
                        "Q28",
                        "正向贴合并调零之后，应如何读取侧隙？",
                        Q28_OPTS,
                        1,
                        "手册 4.3.1（7）～（8）、表 4-3：反向缓慢转动至贴合，来回 5～6 次，换算侧隙 1.4～1.8 mm。",
                        "弹出四选一；答对后显示演示读数并判读",
                        veto=True,
                    ),
                ],
            ),
            step(
                "S26",
                26,
                "侧隙不合格时调整",
                "手册 4.3.2；垫片组",
                "未松法兰就硬调调节螺栓会拉变形壳体。",
                [
                    choice(
                        "S26.OP1",
                        1,
                        "调整原则",
                        "先微调调节螺栓，不足再增减垫片组。",
                        "Q29",
                        "侧隙或接触不合格时，应优先？",
                        Q29_OPTS,
                        3,
                        "手册 4.3.2：稍松法兰螺栓，用调节螺栓转动传动壳体；不足则增减垫片组，复紧复测。",
                        "弹出四选一；答对后播放调节动画",
                    ),
                    pick(
                        "S26.OP2",
                        2,
                        "调节螺栓",
                        "点选调节螺栓转动壳体。",
                        "adjust_bolt",
                        "点传动壳体调节螺栓后壳体微转，结合面间隙变化",
                    ),
                    pick(
                        "S26.OP3",
                        3,
                        "增减垫片",
                        "点选垫片组完成增减。",
                        "shim_unit",
                        "点垫片组后垫片增减，侧隙进入 1.4～1.8 mm",
                    ),
                ],
            ),
        ],
    },
    {
        "id": "P07",
        "title": "接油、联轴与空载抽检",
        "order": 7,
        "quizzes": [{"id": "pxz-drive-p07", "title": "检查与完工 阶段随堂测"}],
        "steps": [
            step(
                "S27",
                27,
                "接油路并加油",
                "手册 5.6.5（3）～（4）",
                "油路未接妥即运转会烧轴承。",
                [
                    pick(
                        "S27.OP1",
                        1,
                        "接油路",
                        "点选油位装置与传动壳体油路。",
                        "oil_level",
                        "点油位测量装置后油路恢复连接",
                    ),
                    hold(
                        "S27.OP2",
                        2,
                        "拿润滑油",
                        "点选润滑油。",
                        "lube_oil",
                        "点润滑油后该件离台",
                    ),
                    use(
                        "S27.OP3",
                        3,
                        "加注润滑油",
                        "旋开加油塞加注至规定油位。",
                        "lube_oil",
                        "filler",
                        "点传动部加油塞（持润滑油）后油位到达标线",
                    ),
                ],
            ),
            step(
                "S28",
                28,
                "装联轴部与电机护罩",
                "手册 5.6.5（5）；表 5-7",
                "联轴部未装即空载，电机无法驱动小齿轮轴。",
                [
                    pick(
                        "S28.OP1",
                        1,
                        "装入浮动轴",
                        "点选浮动轴装入两侧半联轴之间。",
                        "float_shaft",
                        "点浮动轴后该轴装入电机侧与传动侧半联轴之间",
                    ),
                    hold(
                        "S28.OP2",
                        2,
                        "拿扳手",
                        "点选开口扳手组。",
                        "wrench",
                        "点开口扳手组后该件离台",
                    ),
                    use(
                        "S28.OP3",
                        3,
                        "紧传动侧螺栓",
                        "持开口扳手紧固传动侧半联轴把合螺栓。",
                        "wrench",
                        "float_half_pinion",
                        "点传动侧半联轴（持开口扳手组）后把合螺栓紧固",
                    ),
                    use(
                        "S28.OP4",
                        4,
                        "紧电机侧螺栓",
                        "持开口扳手紧固电机侧半联轴把合螺栓。",
                        "wrench",
                        "float_half_motor",
                        "点电机侧半联轴（持开口扳手组）后把合螺栓紧固",
                    ),
                    pick(
                        "S28.OP5",
                        5,
                        "装保护罩",
                        "点选电机部保护罩就位。",
                        "motor_guard",
                        "点电机部保护罩后护罩盖合联轴器",
                    ),
                ],
            ),
            step(
                "S29",
                29,
                "空载后抽箱检查接触斑点",
                "手册 4.3.1（9）；5.6.6",
                "闭式传动装上后看不到齿面；斑点不足 50% 仍移交会导致偏载啃齿。",
                [
                    choice(
                        "S29.OP1",
                        1,
                        "抽检时机",
                        "空载后须拆下传动部才能看齿面接触。",
                        "Q32",
                        "侧隙测完并空载运行一段时间后，检查齿面接触斑点应怎么做？",
                        Q32_OPTS,
                        2,
                        "手册 4.3 开篇与 4.3.1（9）：闭式传动安装后无法直接接触；空载运行一段时间后拆下传动部检查斑点。",
                        "弹出四选一；答对后护罩可拆、齿面待显露",
                    ),
                    pick(
                        "S29.OP2",
                        2,
                        "拆联轴部",
                        "点选浮动轴，联轴部与护罩拆除。",
                        "float_shaft",
                        "点浮动轴后护罩与联轴部拆除，传动箱可抽出",
                    ),
                    pick(
                        "S29.OP3",
                        3,
                        "抽出传动部",
                        "点选传动部总成抽出落垫木。",
                        "pinion_assy",
                        "点传动部总成后法兰松开、壳体抽出落垫木，齿面显露",
                    ),
                    choice(
                        "S29.OP4",
                        4,
                        "接触斑点",
                        "齿面接触应满足规定比例。",
                        "Q31",
                        "齿面接触斑点应不小于？",
                        Q31_OPTS,
                        0,
                        "手册 4.3.1（9）/ 5.6.6：沿齿长、齿高均不小于 50%。",
                        "弹出四选一；答对后显示合格斑点示意",
                    ),
                ],
            ),
        ],
    },
]


def models_catalog():
    notes = {
        mid("gear_teeth"): "S23 涂薄层着色剂；S29 抽箱后默认显示接触斑点示意，与 Q31 50% 口径一致。",
        mid("bearing"): "S14 拆下后配对标记；成对不得混用。",
        mid("bearing_drive"): "与小齿轮端轴承成对，不得混用。",
        mid("drive_shaft"): "S15 细砂纸修整；S29 查轴颈与键槽。",
        mid("shaft_bush"): "S15 / S29 查结合面与法兰渗漏。",
        mid("safe_coupling"): "S08 整件拆下（附件 29）；S21 热装；S29 查压力保持与外表面。",
        mid("skid"): "加工面不得无保护贴地。",
        mid("pinion_assy"): "S07 底架抽出/滑出为传动部总成；S08 起垫木上解体；S13 点小齿轮轴组件卧倒（小齿轮已拔、端盖已拆）。",
        mid("press_plate"): "S13 只压在传动轴顶端；勿压在传动壳体上。",
        mid("cover_shim2"): "S19 联轴器端端盖与壳体之间；与 S25 侧隙垫片组不是同一件。",
        mid("cover_shim1"): "S19 小齿轮端端盖与壳体之间；与 S25 侧隙垫片组不是同一件。",
        mid("shim_unit"): "S25 调侧隙用 G0066B-8P；不是端盖垫片。",
        mid("jack_plate"): "S13 反力架承力；与轴顶压板、液压千斤顶组成压轴组。",
        gid("hyd_jack"): "S13 先拿起，再持具点轴顶压板就位。",
        gid("jack_bolt"): "S02 工装清单核对；S06 进入本步时显露于传动壳体顶起孔旁，点选即装入（非工装台拿起）。",
        gid("colorant"): "手持；S23 点齿面出薄层蓝色。",
        gid("dial"): "S25 一次装表：表架在壳体，磁力座吸安全联轴器，测头触及联轴器；UE 可分镜。",
        mid("pinion"): "S25 记录测点至小齿轮轴中心半径（角位移换算侧隙）。",
        gid("micrometer"): "手持；测小齿轮内孔与轴径。",
        gid("dry_grease"): "S22 经油杯向端盖 2 加满；与壳体润滑油不是同一件。",
        gid("lube_oil"): "S22 壳体注油；S27 加油塞补至规定油位。",
    }
    rows = []
    seen: set[str] = set()
    for i, label in list(M.values()) + list(G.values()):
        if i in seen:
            continue
        seen.add(i)
        row = {"modelId": i, "label": label, "sceneNote": notes.get(i, "CC=05 操作链")}
        rows.append(row)
    for i, label, note in [
        (R["stop_crusher"], "破碎机（确认已停）", "复用年度；S01 停机确认"),
        (R["stop_belt"], "皮带机（确认已停）", "复用年度；S01 停机确认"),
        (R["sign_sw"], "西南角警示牌", "复用年度 S02"),
        (R["sign_se"], "东南角警示牌", "复用年度 S02"),
        (R["sign_ne"], "东北角警示牌", "复用年度 S02"),
        (R["sign_nw"], "西北角警示牌", "复用年度 S02"),
        (R["permit_lift"], "起重作业许可", "复用年度 S02"),
        (R["permit_height"], "高处作业许可", "复用年度 S02"),
        (R["permit_box"], "许可箱", "复用年度 S02"),
        (R["ppe_hat"], "安全帽", "复用年度 S02"),
        (R["ppe_shoes"], "安全鞋", "复用年度 S02"),
        (R["ppe_glasses"], "护目镜", "复用年度 S02"),
        (R["ppe_gloves"], "防护手套", "复用年度 S02"),
        (R["gf_sling"], "吊索", "复用定锥 GFPXZ02040"),
        (R["shackle"], "卸扣", "复用横梁 TGPXZ03003"),
        (R["torque"], "液压扭矩扳手", "复用横梁 GFPXZ03002"),
        (R["infrared"], "远红外加热毯", "复用主轴 GFPXZ04003"),
        (R["wood"], "垫木", "复用横梁 MDPXZ03021"),
        (R["gf_pipe"], "管道扳手", "S02 工装干扰"),
        (R["gf_drill"], "手电钻", "S02 工装干扰"),
    ]:
        if i not in seen:
            seen.add(i)
            rows.append({"modelId": i, "label": label, "sceneNote": note})
    return rows


data = {
    "schemaVersion": "1.0",
    "course": {
        "id": "SOP-PXZ-DRIVE",
        "title": "旋回破碎机传动部更换",
        "device": "PSZ2000-B / PXZ50-65",
        "notes": (
            "P01 开工 S01–S02；P02 先拆联轴部再断润滑；着色剂在装箱前；"
            "空载后抽箱查斑点。S01–S29。不含 5.8 剪管（SOP-PXZ-SHEAR）。"
            "JSON 不预填 cameraId/clipId。MD/GF/TG 共用 CC=05 流水。"
        ),
        "cameras": [
            {"cameraId": "JWPXZ01001", "label": "工装区"},
            {"cameraId": "JWPXZ01002", "label": "控制室侧"},
            {"cameraId": "JWPXZ01007", "label": "厂区全景"},
            {"cameraId": "JWPXZ05001", "label": "传动侧 / 联轴器"},
            {"cameraId": "JWPXZ05002", "label": "垫木解体位"},
            {"cameraId": "JWPXZ05003", "label": "侧隙测量"},
        ],
        "models": [],
    },
    "conventions": {
        "hierarchy": "课程 → 阶段 → 步骤 → 操作",
        "howPackMapping": "五种 how；禁止 action+pick+all_any_order",
        "clipNote": "写「点什么 → 场景发生什么」",
        "ids": "CC=05；MD/GF/TG 共用流水；复用定锥/横梁/主轴已用开工与工装号",
        "phaseQuiz": {"demo": "各阶段卷仅演示", "rollout": "P01/P02/P03/P04/P05/P06/P07"},
        "noConfirmPick": "禁止完工确认牌；知识核验用浮层单选",
    },
    "phases": phases,
    "vetoes": [
        {"id": "V01", "title": "未先拆联轴部就抽传动部", "stepId": "S03", "quizId": "Q00"},
        {"id": "V02", "title": "加热齿面或单点加热小齿轮", "stepId": "S11", "quizId": "Q15"},
        {"id": "V03", "title": "轴承混用", "stepId": "S14", "quizId": "Q18"},
        {"id": "V04", "title": "侧隙超差仍判合格", "stepId": "S25", "quizId": "Q28"},
    ],
}


def lint() -> None:
    serials: dict[str, str] = {}
    for i, _label in list(M.values()) + list(G.values()):
        if "PXZ05" in i:
            ser = i[-3:]
            if ser in serials and serials[ser] != i:
                raise SystemExit(f"流水撞号 {ser}: {serials[ser]} vs {i}")
            serials[ser] = i
    for ph in phases:
        for st in ph["steps"]:
            held: set[str] = set()
            for op in st["operations"]:
                if op.get("actionType") == "hold_tool":
                    held.add(op["targets"][0]["modelId"])
                if op.get("actionType") == "use_tool":
                    tid = op.get("requireToolId")
                    if tid not in held:
                        raise SystemExit(f"{op['id']} 持工具点选前本步未拿起 {tid}")
                clip = op.get("clipNote") or ""
                if op.get("questionType") == "choice":
                    continue
                if "点" not in clip:
                    raise SystemExit(f"{op['id']} clipNote 未写点击对象: {clip}")


def main() -> None:
    lint()
    data["course"]["models"] = models_catalog()
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    n_steps = sum(len(p["steps"]) for p in phases)
    n_ops = sum(len(s["operations"]) for p in phases for s in p["steps"])
    print("Wrote", OUT, "steps", n_steps, "ops", n_ops, "serials", _n)


if __name__ == "__main__":
    main()
