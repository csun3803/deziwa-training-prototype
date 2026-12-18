# B 课共用模式（定锥 + 横梁沉淀）

旋回 **部件拆分 SOP**（A/B 类中的 B）在阶段 A/B/D 反复出现的口径。**新机修仍走 0a/0b**；本文是「已定课」的索引，不是新铁律。

| 课 | courseId | 步数 | 人读脚本目录 |
|---|---|---:|---|
| 旋回破碎机定锥衬板更换 | `pxz-concave` | S01–S16 | `docs/旋回破碎机定锥衬板更换/旋回破碎机定锥衬板更换-S01-S16-课程脚本/` |
| 旋回破碎机横梁部更换 | `pxz-beam` | S01–S26 | `docs/旋回破碎机横梁部更换/旋回破碎机横梁部更换-S01-S26-课程脚本/` |
| 旋回破碎机主轴部更换 | `pxz-shaft` | S01–S31 | `docs/旋回破碎机主轴部更换/旋回破碎机主轴部更换-S01-S31-课程脚本/` |
| 旋回破碎机传动部更换 | `pxz-drive` | S01–S29 | `docs/旋回破碎机传动部与联轴部更换/旋回破碎机传动部更换-S01-S29-课程脚本/` |

实体范例：[course-archetypes.md](course-archetypes.md)。挂课：[sop-course-web-publish/add-course-playbook.md](../sop-course-web-publish/add-course-playbook.md)。

---

## 1. 脚本与步骤划分

| 模式 | 规则 | 详文 |
|---|---|---|
| 单步约 **4～5 OP** | 课内其它步的密度；过长左树难用 | [op-design.md](op-design.md) §8 |
| **≥8 OP** 且手册「先拆后装」 | **先问你**拆成两步（如横梁 S15 拆臂衬 / S16 回装+帽），全课 **顺延编号** | 同上 |
| **≥8 OP** 同一件 **安装子工序** | 穿栓悬挂、多紧固等（主轴 **S28**）→ 须你确认后可 **单步保留** ≥8 OP，自查备注 | [op-design.md](op-design.md) §8 |
| **止口去毛刺** 等 | 并入回装链，**不单独立步** | [self-check.md](self-check.md)「步骤划分」 |
| **两零件两道手续** | 拆 OP（如吊入臂衬 vs 帽落止口），禁止一次点选糊完 | [op-design.md](op-design.md) §6、§8 |
| 拆装之间 | 手册写了清洁/去毛刺/涂剂 → 独立 OP | [op-design.md](op-design.md) §6 |
| `guide` / `prompt` | 不罗列零件名；**清洁部位**手册写了区域须写清 | [op-design.md](op-design.md) §4 |
| **手册 5.2.2 拆梁序**（横梁 P03） | **先顶升接装 → 等长吊索 → 拆 M80 → 顶开/起吊/落木垛**（落木垛不单步，并入 **S08** 末 OP） | `docs/旋回破碎机横梁部更换/intake/00-手册摘录.md` §5.2.2 |
| **5.3.6 衬套装序**（主轴） | **（2）3）～4）** 预紧螺母 → 拆螺母查锥面接触；**（2）8）** 凝固后重装并查间隙（不接触周长 ≤25%）；**（2）9）** 螺纹防卡剂、锤紧、销焊分 OP；**（2）10）** 割吊耳独立 OP；**锥面阶段不涂防卡剂** | `docs/旋回破碎机主轴部更换/intake/00-手册摘录.md` §5.3.6；逻辑门禁 [op-design.md](op-design.md) §9 |
| **5.3.7 挡油密封**（主轴） | 拆 **S19**（防尘环螺栓 → 取密封）；装 **S28**（涂脂 4.6 → 穿栓 → 上提穿孔 → 螺母垫圈 → 终紧），与拆序对称 | `intake/00-手册摘录.md` §5.3.7；[op-design.md](op-design.md) §5.1 |
| **主轴 P05 平台深拆步表**（**S11～S19**，非旧六步压缩） | S11 切凿切割环 → S12 锁紧螺母 → S13 压板 M30 → S14～S15 轴套切楔凿 → S16 轴颈检查 → S17 衬套 → S18 密封环 → S19 挡油密封 | `intake/01-资料范围.md` §3、`02-总体方案.md` §6；**改 entity 后必须同步 intake** |
| **OP 与手册**（全课） | 每条 OP 须反查子条；禁止跨子条借动作、禁止惯例填补 | [self-check.md](self-check.md)「〇」1b +「三」 |
| **intake 步表与 entity** | `01-资料范围` §3、`02-总体方案` §6 的 **S 编号/标题** 与 `_gen_*_entity.py` **一致**；重编号 OP 后同步 intake，勿用旧表对 md | [workflow-pipeline.md](workflow-pipeline.md) A5 |

### 传动部 `pxz-drive`（5.6 + 4.3 细化，2026-12）

真源：`docs/旋回破碎机传动部与联轴部更换/intake/00-手册摘录.md`；生成器 `_gen_drive_entity.py`；**S01–S29**（步数随压缩/并步变动，以 entity 为准）。

| 主题 | 沉淀 |
|---|---|
| **手册子条 → OP** | 分号/顿号并列的 **介质、紧固件、部位、动作** 须在操作链里**能点到**，禁止只写在 `guide` 括号或一句 `clipNote`（例：587/518 分拿分涂；止动片螺钉螺纹胶；端盖垫片；干油脂 vs 润滑油） |
| **步与手册编号** | 5.6.4（1）～（4）可与一**步**合并（如 S15）；（5）及以后按工序边界拆**步**（S16 外锥与螺母、S19 仅端盖 （10））；**8）（9）** 可同一步（S18），**（10）** 单独一步 |
| **加热** | 温限/禁令 → **浮层单选**（Q19/Q20/Q23/Q24，可否决）；动作 → 浮层后 **播压缩动画** 或 **拿毯 + 持毯点件**；内外锥两次加热**不必**重复两遍完整拿毯链 |
| **装表 4.3.1（5）** | 表架 + 磁力座 + 测头为**一次装表工况** → 单条 **持具点选**（点壳体，`clipNote` 写全三部分结果）；**记录 R**、**正向调零** 分 OP、分点选件（避免同一物体连点两次） |
| **侧隙 S25** | （7）（8）→ 浮层 Q28（否决）；S26 调垫片用 **垫片组**，与 S19 **端盖垫片** 分模型 |
| **完工 S29** | 4.3.1（9）链条：Q32 → 拆联轴 → 抽箱 → **Q31 斑点**；**不宜**用六点判废场景多选顶替手册（9）；5.6.6 全件检查若要做另立步或靠 sceneNote/复检课 |
| **拆解对称** | 拆挡圈三件套（S10）与装回（S21）OP 顺序对称；拆 SAFESET / 小齿轮加热与装回浮层+动画对照 S11/S21 |
| **模型流水** | 新课件 **`addm`/`addg` 接在课内 `filler` 之后**（螺钉、胶、端盖垫片、润滑油等），避免撞已有 MD/GF/TG 流水 |
| **生成器** | **禁止**全局字符串替换 `Snn` 编号；改 `_gen_drive_entity.py` 后 `build_drive.py` + `validate_all`；同步 `intake/01-资料范围.md` 步标题与手册区间 |
| **合并 vs 拆分** | 场景多选「点齐表+壳体+联轴器」「点齐挡圈螺栓垫圈」→ 评审后改 **顺序点选** 或 **一次持具 + 完整 clipNote**；假「完工确认」场景点选按 [op-design.md](op-design.md) §3 删或改浮层 |

一句话：**并列子款要嘛分 OP，要嘛一条安装工况用一段动画讲清；规程进浮层，介质和垫片分 modelId。**

---

## 2. 模型清单与 Excel

| 模式 | 规则 | 详文 |
|---|---|---|
| 04 vs 05 | 04 导出 **中文名**，不能正则抽 modelId；对号用 **entity JSON** + 05 | [model-catalog.md](model-catalog.md) |
| 名称一致 | `targets[].label` = `course.models[].label` = 05 模型名称 | [self-check.md](self-check.md) |
| 05 多出行 | 操作链未引用 → **清单预留/UE**，不是漏 OP | 同上 |
| 全部 id 进 05 | 含 `ueAsset:false` 热区与 sceneNote；**仅 clip/onPass 叙事**（入口态横梁、吊离空位）也须在 JSON `models` 有行，05 与 sceneExplain 对齐 UE | [model-catalog.md](model-catalog.md) |
| **删掉干扰项** | 同步删 `distractors`、`course.models`、PipelineIds、Web 可点网格；`risk` 可保留现场禁则（如单根吊带偏载），**不再**留可点 `modelId` | `pxz-beam` S06/S22、`pxz-shaft` S05 范例 |
| **检查/涂剂 sceneNote**（横梁） | S09/S10：`检查步默认可视 ⟦压痕⟧/⟦锈蚀⟧/⟦老化⟧…`，配套 Q10；S21：`⟦防卡剂薄层⟧` 绑锥面；换新/回装步写「老化示意关闭」 | `sop-course-entity-beam.json` 03022、03046、03029、03034 等 |

---

## 3. 共用三维（`PxzAnnualPage` + `CrusherModel`）

定锥、横梁已共用 **pack 引擎**；**第三门 B 课**仍要查 session、阶段卷 migrate、是否加训练层（见挂课 playbook §4）。

### 显隐与过滤

- 只显示本课 `collectCourseSceneModelIds`；其它课 pick 隐藏（[reconcile-3d.md](reconcile-3d.md)）
- `applyCourseModelFilter`：允许的 pick 每帧须能 **visible=true**，不能只写 false

### 机位与坐标

- `cameraId` 切木垛/法兰/环衬时，pick **不能仍停在破碎机顶**；木垛阶段须平移 pick 或 `*WoodLayout`（横梁）
- 大件（回转吊等）要对准当前 `CRUSHER_VIEWS` 的取景

### 拆装同件

- 同一 `modelId` 先拆后装：`collected` 会占坑 → **进回装步前清掉**（或拆除/回装两个 id）
- 三维：`HIDE_ON_COLLECT` + `REVEAL_FROM_STEP` / 按步显露

### 学员 UI（原型约定）

- **演示 / 练习 / 考核**：三维 **不对**当前正选做呼吸高亮；仅 **`teach`** 管理端预览用 `derivedHighlight`
- 学员靠右栏「操作提示」、点选清单、可见几何
- 右栏「当前持有」：课包「拿起/持工具」或 `showToolsPallet` → `pxzPickLabel(tool)`，**不**用年度 `step.tools`

### 定锥特有（简）

- 腔内层 `concaveLayer`、半剖、cue 按步藏显（对照 `CrusherModel` concave 常量）

### 横梁特有（简）

- `beamLayer`（约 S04+）、木垛布局 S09+、`beamCue` 与环衬步号 S17–S20（顺延后）

阶段 B/C 逐步对照表仍用 [reconcile-3d.md](reconcile-3d.md)。

---

## 4. 真源与命令（仓库）

| 用途 | 路径 |
|---|---|
| 横梁一键阶段 A | `docs/旋回破碎机横梁部更换/build_beam.py` |
| 主轴一键阶段 A | `docs/旋回破碎机主轴部更换/build_shaft.py` |
| 传动部一键阶段 A | `docs/旋回破碎机传动部与联轴部更换/build_drive.py` |
| 定锥文档 | `docs/build_sop_docs.py`（课目录见定锥 README） |
| md/xlsx 抽查 | `python docs/_audit_clipnote.py`；人读 md 行数 = JSON OP 数 |
| 校验 | `python docs/validate_all.py` |
| **浮层/阶段卷答案位次审计** | `python docs/_audit_quiz_answers.py`（读 **entity JSON** + `*-phase-quiz-seeds.json`） |
| **打散正确答案索引** | `python docs/_rebalance_quiz_opts.py`（见下文 §5） |
| 年度回落说明 | `docs/runtime-config-gap.md`（定锥/横梁以 pack 为主） |

AGENTS.md 记启动与两课范例路径；**步数、课码以本表与各课 README 为准**。

---

## 5. 浮层题与阶段卷 · 正确项位次（A–D）

**内容质量**仍按 [training-modes.md](training-modes.md)「选项写法」、[op-design.md](op-design.md) §4：干扰项近真、长度相近、数值自含。**位次打散**是原型/UI 习惯：避免全课正确答案停在同一字母（早期 B 课几乎全是 **B**），减轻「选最长/选 B」应试感。

### 目标与参照

| 范围 | 期望（课内题量 N 较小时允差） | 参照课 |
|---|---|---|
| 步骤内 **浮层单选** | A/B/C/D 大致均匀（±1） | 传动 `pxz-drive` 浮层 **5/4/4/4**（17 题）；主轴 **5/5/4/4**（18 题） |
| **阶段随堂测** | 理想 **2/2/2/2**（8 题卷）；题少时可不对称 | 横梁/主轴阶段卷已为 2/2/2/2 |

打散**不**改题干语义，只 **重排 `options[]` 并同步 `answer`（0–3）**；阶段卷同步改 `a`。

### 仓库脚本

| 脚本 | 作用 |
|---|---|
| `docs/_audit_quiz_answers.py` | 改前/改后必跑；按课打印每题 `quizId` → A–D |
| `docs/_rebalance_quiz_opts.py` | 按 **choice 在 `_gen_*_entity.py` 中出现顺序** 轮转 `new_ans = i % 4`；重写 `Q*_OPTS` + `choice(..., answer)`；并平衡各课 `*-phase-quiz-seeds.json` |
| `docs/_sync_concave_gen_quizzes.py` | 定锥：**entity 为真源**时，把浮层 `options/answer` 拷回 `_gen_concave_entity.py`（**跳过 QH01**） |

### 默认流程（横梁 / 主轴 / 定锥 / 传动）

1. `python docs/_audit_quiz_answers.py` 记录基线。
2. 改生成器或跑 `python docs/_rebalance_quiz_opts.py`（脚本当前覆盖 **beam / shaft / concave** 三路；**传动**已手调时可跳过全局轮转）。
3. **横梁 / 主轴**：`build_beam.py` / `build_shaft.py`（entity、Pack、QuizBank、文稿/xlsx）。
4. **定锥**（合并 entity 已存在时）：
   - rebalance 会写 `sop-course-entity-concave.json`、`pxz-concave-phase-quiz-seeds.json`，并 **`refine_concave_opening.py` 内 QH01**；
   - 若先改 entity 再对齐生成器：`python docs/_sync_concave_gen_quizzes.py`；
   - `python docs/旋回破碎机定锥衬板更换/_gen_concave_pack.py`（及课内既有 quiz bank 导出）；
   - **勿**为打散答案盲目重跑 `build_concave_with_prep.py` 覆盖合并 entity（见 `entity-sync.md`）。
5. `python docs/validate_all.py` → 再跑 `_audit_quiz_answers.py` 确认分布。

### 坑：`OPTS` 已改但 `answer` 仍为 1

`patch_gen_answers` 用正则定位 `choice(..., "Qxx", ..., Qxx_OPTS, <digit>,`。若 `_gen_beam_entity.py` / `_gen_shaft_entity.py` 写成 **`quiz_id="Qxx"`**、换行与传动课不一致，会 **只洗选项、不改答案** → 审计仍显示全 B。**修法**：统一 `choice(..., "Qid", stem, Qid_OPTS, n, explain, ...)` 形态，或手改 `answer` 后与 `build_*` 重出 entity。**真源以 build 后的 entity 为准**，审计只看 JSON。

### QH01（开工浮层）

各 B 课 S01 首 OP 多为 **QH01**；定锥 QH01 同时出现在 **`refine_concave_opening.py`** 与 entity/_gen 中。对定锥 entity 做 rebalance 后须 **`sync_qh01_in_refine`**（已内置于 `_rebalance_quiz_opts.py`）或手工对齐，避免 merge 脚本与 `_gen` 两套选项不一致。

### 与阶段 D

位次变更会进 **entity → Pack → `pxz*QuizBank.ts` / `*PhaseQuizzes.ts`**；挂课后演示/练习/考核读 Pack，**无需**单独改 Web 硬编码答案索引。