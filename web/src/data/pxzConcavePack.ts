import type { CoursePack, CourseSimOp } from "@/types/training";
import { simOpKindFromHow } from "@/lib/course-editor";
import { DEFAULT_COURSE_SCORING } from "@/lib/sim-scoring";
import { PXZ_CONCAVE_QUIZ_BANK } from "@/data/pxzConcaveQuizBank";

function packChoiceQuiz(qid: keyof typeof PXZ_CONCAVE_QUIZ_BANK, stem: string, explain?: string) {
  const row = PXZ_CONCAVE_QUIZ_BANK[qid];
  return { stem, options: [...row.options], answer: row.a, explain };
}

function op(
  order: number,
  doneLabel: string,
  how: string,
  guide: string,
  clipNote: string,
  extra?: Partial<CourseSimOp>,
): CourseSimOp {
  return {
    id: extra?.id || `OP${order}`,
    order,
    doneLabel,
    kind: extra?.kind || simOpKindFromHow(how),
    how,
    guide,
    clipNote,
    clipId: extra?.clipId,
    stem: extra?.stem,
    options: extra?.options,
    answer: extra?.answer,
    explain: extra?.explain,
    quizId: extra?.quizId,
    targets: extra?.targets,
    distractors: extra?.distractors,
    requireToolId: extra?.requireToolId,
    prompt: extra?.prompt,
    cameraId: extra?.cameraId,
    examVeto: extra?.examVeto,
    unlockQuizId: extra?.unlockQuizId,
    onPass: extra?.onPass,
    bindFlag: extra?.bindFlag,
  };
}

const href = "/sim/pxz-concave";

const PXZ_CONCAVE_SECTIONS = [
    {
      title: "现场开工",
      phaseId: "P01",
      lessons: [
        {
          no: "S01",
          stepId: "S01",
          title: "调度停机与停稳确认",
          href,
          checkList: { demo: "named", practice: "progress" },
          risk: "未办停机或电气未断电关闸就进腔，气割焊接与上电风险可能导致人身伤害。",
          camera: "控制室侧",
          cameraId: "JWPXZ01002",
          manualRef: "手册 3.1.1；表 3-1（通知停机确认）；电气断电关闸由电气落实",
          operations: [
            op(1, "开工条件", "浮层单选", "明确调度停机与电气断电关闸均已落实，再到现场确认设备停稳。", "浮层单选题 QH01；答对后显示三台停机确认体", { id: "S01.OP1", quizId: "QH01", ...packChoiceQuiz("QH01", "开展定锥衬板检修前，调度与电气应满足什么要求？", "定锥检修须经控制室安排停机并协调电气断电关闸，现场确认关联设备已停稳后方可进入后续许可与作业。"), onPass: {"revealModelIds": ["MDPXZ01011", "MDPXZ01012", "MDPXZ01013"]}, clipId: "clip.pxz-concave.s01.op1" }),
            op(2, "设备已停确认", "场景多选题", "在场景中点选已停稳的设备，三台都要点到。", "点选三台已停设备确认", { id: "S01.OP2", prompt: "在场景中选择需要停机的设备", targets: [{"label": "破碎机（确认已停）", "modelId": "MDPXZ01011"}, {"label": "皮带机（确认已停）", "modelId": "MDPXZ01012"}, {"label": "给料设备（确认已停）", "modelId": "MDPXZ01013"}], cameraId: "JWPXZ01003", unlockQuizId: "QH01", clipId: "clip.pxz-concave.s01.op2" }),
          ],
        },
        {
          no: "S02",
          stepId: "S02",
          title: "标示、许可与工器具",
          href,
          checkList: { demo: "named", practice: "progress" },
          risk: "区域未标示、许可或 PPE 不全；换板工具缺项影响气割吊装封缝。",
          camera: "厂区全景",
          cameraId: "JWPXZ01007",
          manualRef: "手册 3.1.1⑥ 现场标示；3.6 作业许可；5.7.2 换板工具",
          operations: [
            op(1, "四角警示牌", "场景多选题", "四角警示牌都要点落到地面，顺序不限。", "演示入场四角警示牌悬空琥珀闪烁；点选后牌落下，乱序点齐即可", { id: "S02.OP1", prompt: "落实现场警示标识", targets: [{"label": "西南角警示牌", "modelId": "MDPXZ01031"}, {"label": "东南角警示牌", "modelId": "MDPXZ01032"}, {"label": "东北角警示牌", "modelId": "MDPXZ01033"}, {"label": "西北角警示牌", "modelId": "MDPXZ01034"}], cameraId: "JWPXZ01007", clipId: "clip.pxz-concave.s02.op1" }),
            op(2, "许可箱", "场景点选", "点厂区入口许可箱，查看起重与高处作业许可。", "打开许可箱，显示许可项", { id: "S02.OP2", targets: [{"label": "许可箱", "modelId": "MDPXZ01037"}], bindFlag: "permitOpen", onPass: {"revealModelIds": ["MDPXZ01035", "MDPXZ01036"]}, clipId: "clip.pxz-concave.s02.op2" }),
            op(3, "作业许可", "场景多选题", "起重许可、高处许可都要勾选，漏一项不能完成。", "勾选起重、高处作业许可", { id: "S02.OP3", prompt: "勾选作业许可", targets: [{"label": "起重许可", "modelId": "MDPXZ01035"}, {"label": "高处许可", "modelId": "MDPXZ01036"}], clipId: "clip.pxz-concave.s02.op3" }),
            op(4, "PPE", "场景多选题", "点齐安全帽、安全鞋、防护眼镜、手套四项 PPE（手册要求必备，未规定穿戴顺序）。", "四项 PPE 穿戴状态（顺序不限）", { id: "S02.OP4", targets: [{"label": "安全帽", "modelId": "MDPXZ01038"}, {"label": "安全鞋", "modelId": "MDPXZ01039"}, {"label": "防护眼镜", "modelId": "MDPXZ01040"}, {"label": "手套", "modelId": "MDPXZ01041"}], cameraId: "JWPXZ01008", clipId: "clip.pxz-concave.s02.op4" }),
            op(5, "换板工具", "场景多选题", "点选本课气割、撬除、吊装、焊吊耳、封缝所需工具；勿点外观相近但用途不符的扳手、手电钻等。", "正选换板工具变绿；相近干扰工具点选闪红不计入", { id: "S02.OP5", prompt: "点选换板工器具", targets: [{"label": "热喷枪（氧乙炔）", "modelId": "TGPXZ02009"}, {"label": "楔子/撬杆", "modelId": "TGPXZ02012"}, {"label": "起重机吊索", "modelId": "GFPXZ02040"}, {"label": "电焊机（焊吊耳）", "modelId": "GFPXZ02039"}, {"label": "填料/腻子", "modelId": "TGPXZ02041"}], distractors: [{"label": "电焊机（工装台）", "modelId": "GFPXZ01008"}, {"label": "管道扳手", "modelId": "GFPXZ01009"}, {"label": "手电钻", "modelId": "GFPXZ01010"}, {"label": "开口扳手", "modelId": "TGPXZ01016"}], cameraId: "JWPXZ01001", clipId: "clip.pxz-concave.s02.op5" }),
          ],
        },
      ],
    },
    {
      title: "作业准备",
      phaseId: "P02",
      lessons: [
        {
          no: "S03",
          stepId: "S03",
          title: "入口工况确认",
          href,
          risk: "横梁或主轴未拆除不得在腔内组织切割换板。",
          camera: "破碎腔俯视",
          cameraId: "JWPXZ02001",
          manualRef: "手册 5.7.1",
          operations: [
            op(1, "Q00 入口", "浮层单选", "先明确破碎腔须在横梁、主轴拆除后才能换定锥衬板。", "弹出四选一；答对后腔体切到横梁、主轴已吊离状态（不点选）", { id: "S03.OP1", quizId: "Q00", ...packChoiceQuiz("Q00", "进入定锥衬板更换作业时，破碎腔应处于何种状态？", "手册 5.7.1：拆除衬板前必须拆除横梁部与主轴部。"), examVeto: true, onPass: {"revealModelIds": ["MDPXZ02001", "MDPXZ02002"]}, clipId: "clip.pxz-concave.s03.op1" }),
          ],
        },
        {
          no: "S04",
          stepId: "S04",
          title: "搭设脚手架",
          href,
          risk: "未搭设稳固脚手架，腔壁作业坠落或工具掉落伤人。",
          camera: "破碎腔俯视",
          cameraId: "JWPXZ02001",
          manualRef: "手册 5.7.1、5.7.2①",
          operations: [
            op(1, "搭设位", "场景点选", "点腔内脚手架搭设位。", "点腔内搭设位后，脚手架从腔底搭起至作业面，护栏与通道出现", { id: "S04.OP1", targets: [{"label": "腔内脚手架搭设位", "modelId": "MDPXZ02003"}], cameraId: "JWPXZ02001", clipId: "clip.pxz-concave.s04.op1" }),
            op(2, "Q07 脚手架", "浮层单选", "对照已搭好的脚手架，选择作业前必须满足的条件。", "弹出四选一；答对后脚手架保持就位", { id: "S04.OP2", quizId: "Q07", ...packChoiceQuiz("Q07", "脚手架搭设后、腔壁作业前必须满足？", "手册 5.7.2①：更换衬板需搭设脚手架；须稳固并具备通道与护栏。"), clipId: "clip.pxz-concave.s04.op2" }),
          ],
        },
        {
          no: "S05",
          stepId: "S05",
          title: "覆盖偏心套区",
          href,
          risk: "切割碎屑或背衬落入偏心套会损伤铜套与摩擦副。",
          camera: "一层衬板作业",
          cameraId: "JWPXZ02002",
          manualRef: "手册 5.7.1",
          operations: [
            op(1, "铺覆盖", "场景点选", "点偏心套外露区域。", "点偏心套外露区域后覆盖物铺开并遮住偏心套", { id: "S05.OP1", targets: [{"label": "偏心套外露区域", "modelId": "MDPXZ02005"}], onPass: {"revealModelIds": ["MDPXZ02004"]}, clipId: "clip.pxz-concave.s05.op1" }),
            op(2, "Q01 保护", "浮层单选", "判断覆盖偏心套部要防的主要风险。", "弹出四选一；答对后覆盖物保持", { id: "S05.OP2", quizId: "Q01", ...packChoiceQuiz("Q01", "腔内切割、撬除衬板与浇注背衬时，覆盖偏心套部主要是为了防止什么？", "手册 5.7.1：须覆盖保护偏心套部，防止碎屑与浇注背衬进入损伤铜套及摩擦副。"), clipId: "clip.pxz-concave.s05.op2" }),
          ],
        },
        {
          no: "S06",
          stepId: "S06",
          title: "清理腔内积料",
          href,
          checkList: { demo: "named", practice: "progress" },
          risk: "腔内积料与残留背衬未清，切割与吊运时滑落伤人。",
          camera: "破碎腔俯视",
          cameraId: "JWPXZ02001",
          manualRef: "手册 5.7.2①",
          operations: [
            op(1, "清腔", "场景多选题", "乱序点齐腔顶积料、一层旧衬板积料与一层残留背衬块。", "点腔顶积料后积料消失；点一层旧衬板积料后露出衬板表面；点一层残留背衬块后该处壳体露出", { id: "S06.OP1", prompt: "清除积料", targets: [{"label": "腔顶积料", "modelId": "MDPXZ02006"}, {"label": "一层旧衬板积料", "modelId": "MDPXZ02007"}, {"label": "一层残留背衬块", "modelId": "MDPXZ02008"}], clipId: "clip.pxz-concave.s06.op1" }),
          ],
        },
      ],
    },
    {
      title: "拆除",
      phaseId: "P03",
      lessons: [
        {
          no: "S07",
          stepId: "S07",
          title: "切开衬板接缝",
          href,
          risk: "热喷切割切入壳体会削弱中架体强度。氧乙炔/热喷切割须办热工作业许可并佩戴防护用品；切割旧衬板及残留背衬可能释放有毒或刺激性烟气，按背衬（Korrobond 65）MSDS 与动火规定防护。",
          camera: "一层衬板作业",
          cameraId: "JWPXZ02002",
          manualRef: "手册 5.7.2②",
          operations: [
            op(1, "Q02 切割", "浮层单选", "切割前确认只沿衬板开缝、不得切入壳体。", "弹出四选一；答错考核终止（否决 V01）；答对后可拿热喷枪", { id: "S07.OP1", quizId: "Q02", ...packChoiceQuiz("Q02", "在第一排衬板上热喷切割时，正确做法是？", "手册 5.7.2：注意不要切入壳体。"), examVeto: true, clipId: "clip.pxz-concave.s07.op1" }),
            op(2, "拿热喷枪", "拿起工具", "在工具台点选热喷枪。", "点工具台热喷枪后该件离台，右栏显示当前持有热喷枪", { id: "S07.OP2", targets: [{"label": "热喷枪（氧乙炔）", "modelId": "TGPXZ02009"}], clipId: "clip.pxz-concave.s07.op2" }),
            op(3, "开缝切割", "持工具点选", "持热喷枪点 1# 层一对衬板接缝。", "持热喷枪点 1# 层一对衬板接缝后沿缝开槽，壳体无切口", { id: "S07.OP3", targets: [{"label": "1#旧定锥衬板（代表）", "modelId": "MDPXZ02011"}], requireToolId: "TGPXZ02010", cameraId: "JWPXZ02002", clipId: "clip.pxz-concave.s07.op3" }),
          ],
        },
        {
          no: "S08",
          stepId: "S08",
          title: "吊出首块衬板",
          href,
          risk: "吊点不牢、吊物下方有人，起吊造成挤压或砸伤。",
          camera: "一层衬板作业",
          cameraId: "JWPXZ02002",
          manualRef: "手册 5.7.2③",
          operations: [
            op(1, "拿撬具", "拿起工具", "在工具台点选楔子/撬杆。", "点工具台楔子/撬杆后该件离台，右栏显示当前持有撬具", { id: "S08.OP1", targets: [{"label": "楔子/撬杆", "modelId": "TGPXZ02012"}], clipId: "clip.pxz-concave.s08.op1" }),
            op(2, "撬起首块", "持工具点选", "持撬具点已开缝的第一块衬板。", "持撬具点第一块衬板后该块被撬起离开壳体", { id: "S08.OP2", targets: [{"label": "1#旧定锥衬板（代表）", "modelId": "MDPXZ02011"}], requireToolId: "TGPXZ02013", clipId: "clip.pxz-concave.s08.op2" }),
            op(3, "焊吊耳", "场景点选", "点已撬起衬板上的吊耳焊接位。", "点吊耳焊接位后吊耳焊上该块衬板", { id: "S08.OP3", targets: [{"label": "焊接吊耳", "modelId": "MDPXZ02014"}], clipId: "clip.pxz-concave.s08.op3" }),
            op(4, "Q03 吊运", "浮层单选", "起吊前确认吊点与清场。", "弹出四选一；答错考核终止（否决 V03）；答对后可点带吊耳的首块衬板", { id: "S08.OP4", quizId: "Q03", ...packChoiceQuiz("Q03", "吊出衬板前必须确认？", "起重作业须吊点可靠且吊物下方无人。"), examVeto: true, clipId: "clip.pxz-concave.s08.op4" }),
            op(5, "吊出首块", "场景点选", "点带吊耳的第一块衬板。", "点带吊耳的第一块衬板后起重机垂直吊离，该块离开中架体", { id: "S08.OP5", targets: [{"label": "1#旧定锥衬板（代表）", "modelId": "MDPXZ02011"}], clipId: "clip.pxz-concave.s08.op5" }),
          ],
        },
        {
          no: "S09",
          stepId: "S09",
          title: "拆完一层衬板",
          href,
          risk: "层内残留块未清，影响背衬施工质量。",
          camera: "一层衬板作业",
          cameraId: "JWPXZ02002",
          manualRef: "手册 5.7.2④",
          operations: [
            op(1, "拆其余块", "场景多选题", "按顺序点选 1# 层剩余衬板（自首块两侧依次吊出）。", "依次点 1# 层剩余各块后该块吊离中架体，直至 1# 层清空", { id: "S09.OP1", prompt: "按顺序点选剩余衬板", targets: [{"label": "1#旧衬板（第2块）", "modelId": "MDPXZ02015"}, {"label": "1#旧衬板（第3块）", "modelId": "MDPXZ02016"}, {"label": "1#旧衬板（第4块）", "modelId": "MDPXZ02017"}, {"label": "1#旧衬板（第5块）", "modelId": "MDPXZ02018"}], clipId: "clip.pxz-concave.s09.op1" }),
          ],
        },
        {
          no: "S10",
          stepId: "S10",
          title: "拆除其余衬板层",
          href,
          risk: "须自下而上逐层拆除，注意吊运清场。",
          camera: "一层衬板作业",
          cameraId: "JWPXZ02002",
          manualRef: "手册 5.7.2④",
          operations: [
            op(1, "拆 2# 层", "场景点选", "点 2# 旧衬板层。", "点 2# 层后该层按切割—吊出套路拆除至清空", { id: "S10.OP1", targets: [{"label": "2#旧衬板层", "modelId": "MDPXZ02019"}], clipId: "clip.pxz-concave.s10.op1" }),
            op(2, "拆 3# 层", "场景点选", "点 3# 旧衬板层。", "点 3# 层后该层按切割—吊出套路拆除至清空", { id: "S10.OP2", targets: [{"label": "3#旧衬板层", "modelId": "MDPXZ02020"}], clipId: "clip.pxz-concave.s10.op2" }),
            op(3, "拆 4# 层", "场景点选", "点 4# 旧衬板层。", "点 4# 层后该层按切割—吊出套路拆除至清空", { id: "S10.OP3", targets: [{"label": "4#旧衬板层", "modelId": "MDPXZ02021"}], clipId: "clip.pxz-concave.s10.op3" }),
          ],
        },
        {
          no: "S11",
          stepId: "S11",
          title: "清除残留背衬",
          href,
          risk: "残留背衬影响新衬板贴合与浇注。",
          camera: "破碎腔俯视",
          cameraId: "JWPXZ02001",
          manualRef: "手册 5.7.2⑤",
          operations: [
            op(1, "清背衬", "场景点选", "点壳体内壁残留背衬。", "点壳体内壁残留背衬后化合物剥落清除，露出清洁壳体", { id: "S11.OP1", targets: [{"label": "壳体内壁残留背衬", "modelId": "MDPXZ02022"}], clipId: "clip.pxz-concave.s11.op1" }),
          ],
        },
      ],
    },
    {
      title: "安装背衬",
      phaseId: "P04",
      lessons: [
        {
          no: "S12",
          stepId: "S12",
          title: "清洁内腔检查垫板",
          href,
          risk: "垫板损坏未修，新衬板支撑不良。",
          camera: "破碎腔俯视",
          cameraId: "JWPXZ02001",
          manualRef: "手册 5.7.3①②",
          operations: [
            op(1, "清洁内腔", "场景点选", "点中架体内腔。", "点中架体内腔后锈蚀与污垢被清除，内壁露出金属本色", { id: "S12.OP1", targets: [{"label": "中架体内腔", "modelId": "MDPXZ02023"}], clipId: "clip.pxz-concave.s12.op1" }),
            op(2, "查看垫板", "场景点选", "点下架体垫板，目视裂纹或变形（场景须呈现损伤状态）。", "点垫板后特写显示可见裂纹或凹坑损伤，与 Q08「必要时修理」衔接", { id: "S12.OP2", targets: [{"label": "下架体垫板（有损伤示意）", "modelId": "MDPXZ02024"}], clipId: "clip.pxz-concave.s12.op2" }),
            op(3, "Q08 垫板", "浮层单选", "对照垫板检查结果，选择损坏时的正确处置。", "弹出四选一；答对后垫板保持可安装状态", { id: "S12.OP3", quizId: "Q08", ...packChoiceQuiz("Q08", "检查下架体垫板发现损坏时，应如何处理？", "手册 5.7.3②：检查垫板有无损坏，必要时修理。"), clipId: "clip.pxz-concave.s12.op3" }),
          ],
        },
        {
          no: "S13",
          stepId: "S13",
          title: "安装一层衬板",
          href,
          risk: "未先放垫板填料、衬板未推靠壳体或封缝不严，背衬泄漏或衬板挤紧。",
          camera: "一层衬板作业",
          cameraId: "JWPXZ02002",
          manualRef: "手册 5.7.3③～⑤；垂直接缝 6～16 mm",
          operations: [
            op(1, "放置填料", "场景点选", "点垫板上的填料排，先放一排支承填料再落衬板。", "点垫板填料排后一排填料铺在垫板上，供衬板落座", { id: "S13.OP1", targets: [{"label": "垫板上填料排", "modelId": "MDPXZ02025"}], clipId: "clip.pxz-concave.s13.op1" }),
            op(2, "衬板就位", "场景多选题", "按顺序点选 1# 层各块新衬板吊装位，一块一块就位。", "依次点 1# 层各块新衬板后该块下放、推靠壳体并落在已放好的垫板填料上，直至本层就位", { id: "S13.OP2", prompt: "按顺序点选新衬板", targets: [{"label": "1#新衬板（第1块）", "modelId": "MDPXZ02026"}, {"label": "1#新衬板（第2块）", "modelId": "MDPXZ02027"}, {"label": "1#新衬板（第3块）", "modelId": "MDPXZ02028"}, {"label": "1#新衬板（第4块）", "modelId": "MDPXZ02029"}, {"label": "1#新衬板（第5块）", "modelId": "MDPXZ02030"}], clipId: "clip.pxz-concave.s13.op2" }),
            op(3, "Q09 均布", "浮层单选", "选择衬板就位后的分布要求。", "弹出四选一；答对后确认垂直接缝数值", { id: "S13.OP3", quizId: "Q09", ...packChoiceQuiz("Q09", "全部衬板就位后应确认？", "手册 5.7.3④：全部衬板就位后确认均匀分布，尽量保持衬板之间间隙均匀。"), clipId: "clip.pxz-concave.s13.op3" }),
            op(4, "Q06 垂直接缝", "浮层单选", "确认本层衬板垂直接缝允许间隙。", "弹出四选一；答对后可封缝", { id: "S13.OP4", quizId: "Q06", ...packChoiceQuiz("Q06", "定锥衬板垂直接缝允许间隙为？", "手册 5.7.3：垂直接缝理论 10 mm，允许 6～16 mm。"), clipId: "clip.pxz-concave.s13.op4" }),
            op(5, "封缝", "场景点选", "点衬板接缝区。", "点衬板接缝区（热区）后，填料/腻子（填料/腻子）塞入板缝并封严边缘与底部", { id: "S13.OP5", targets: [{"label": "封缝/接缝区", "modelId": "MDPXZ02031"}], clipId: "clip.pxz-concave.s13.op5" }),
          ],
        },
        {
          no: "S14",
          stepId: "S14",
          title: "浇注一层背衬",
          href,
          risk: "浇注高度不当、重缝或配比错误导致背衬失效、衬板松动。",
          camera: "浇注侧视",
          cameraId: "JWPXZ02003",
          manualRef: "手册 5.7.3⑥⑦",
          operations: [
            op(1, "Q05 浇注", "浮层单选", "选择背衬浇注高度、连续浇注与配比要求。", "弹出四选一；答对后可点浇注观察口", { id: "S14.OP1", quizId: "Q05", ...packChoiceQuiz("Q05", "背衬浇注的合理要求是？", "手册 5.7.3：浇注至衬板顶下 50～75 mm，一般取该层衬板高度的 3/4；一次连续浇注，避免同一部位出现重缝。Korrobond 65 重量比 13.3:1（体积比 7:1），10 kg Kit 预称重、整包混合搅拌。"), clipId: "clip.pxz-concave.s14.op1" }),
            op(2, "浇注", "场景点选", "点背衬浇注观察口。", "点浇注观察口后背衬一次连续升至约该层高度 3/4（顶下 50～75 mm），接缝无漏浆、无重缝", { id: "S14.OP2", targets: [{"label": "背衬浇注观察口", "modelId": "MDPXZ02032"}], clipId: "clip.pxz-concave.s14.op2" }),
          ],
        },
        {
          no: "S15",
          stepId: "S15",
          title: "安装其余衬板层",
          href,
          risk: "层间填料不足或环衬板下口间隙不够，影响上层安装与环衬板就位。",
          camera: "层间间隙",
          cameraId: "JWPXZ02004",
          manualRef: "手册 5.7.3⑧⑨",
          operations: [
            op(1, "层间试堆", "场景点选", "点层间试堆衬板列（每层一块竖叠至腔顶），确认层间填料理论 5 mm。", "点试堆列后每层一块衬板竖叠至破碎机顶部，层间标出理论 5 mm 填料厚度", { id: "S15.OP1", targets: [{"label": "层间试堆衬板列", "modelId": "MDPXZ02033"}], clipId: "clip.pxz-concave.s15.op1" }),
            op(2, "下口间隙", "场景点选", "点环衬板下口，核对试堆顶面到环衬板下沿的预留间隙。", "点环衬板下口（热区）后试堆顶面高亮；腔顶仅呈现环衬板下沿参照；尺寸线打在试堆顶面与下沿之间，确认预留间隙足够安装环衬板", { id: "S15.OP2", targets: [{"label": "环衬板下口", "modelId": "MDPXZ02034"}], clipId: "clip.pxz-concave.s15.op2" }),
            op(3, "装 2# 层", "场景点选", "点 2# 新衬板层。", "点 2# 新衬板层后试堆收起，该层就位、封缝并浇注背衬", { id: "S15.OP3", targets: [{"label": "2#新衬板层", "modelId": "MDPXZ02035"}], cameraId: "JWPXZ02002", clipId: "clip.pxz-concave.s15.op3" }),
            op(4, "装 3# 层", "场景点选", "点 3# 新衬板层。", "点 3# 新衬板层后该层就位、封缝并浇注背衬", { id: "S15.OP4", targets: [{"label": "3#新衬板层", "modelId": "MDPXZ02036"}], cameraId: "JWPXZ02002", clipId: "clip.pxz-concave.s15.op4" }),
            op(5, "装 4# 层", "场景点选", "点 4# 新衬板层。", "点 4# 新衬板层后该层就位、封缝并浇注背衬", { id: "S15.OP5", targets: [{"label": "4#新衬板层", "modelId": "MDPXZ02037"}], cameraId: "JWPXZ02002", clipId: "clip.pxz-concave.s15.op5" }),
          ],
        },
        {
          no: "S16",
          stepId: "S16",
          title: "割除吊耳",
          href,
          risk: "吊耳遗留影响投料或划伤皮带。",
          camera: "一层衬板作业",
          cameraId: "JWPXZ02002",
          manualRef: "手册 5.7.3⑩",
          operations: [
            op(1, "割吊耳", "场景点选", "点新衬板上的焊接吊耳。", "点焊接吊耳后吊耳被割除，衬板表面无残留吊耳", { id: "S16.OP1", targets: [{"label": "焊接吊耳", "modelId": "MDPXZ02014"}], clipId: "clip.pxz-concave.s16.op1" }),
          ],
        },
      ],
    },
];

export const PXZ_CONCAVE_PACK: CoursePack = {
  code: "SOP-PXZ-CONCAVE",
  scoring: { ...DEFAULT_COURSE_SCORING, practicePassLine: 80 },
  sections: PXZ_CONCAVE_SECTIONS,
  files: [
    { name: "PSZ2000-B 定锥衬板更换 SOP.pdf", size: "—", by: "机电部", date: "12-04 15:00", kind: "pdf" },
  ],
};

