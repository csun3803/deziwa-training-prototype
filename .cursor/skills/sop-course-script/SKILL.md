---
name: sop-course-script
description: >-
  Handbook→0a/0b→stage A generates md/xlsx from intake via entity/Pack; stages
  B/C doc↔3D reconcile; stage D see sop-course-web-publish. A/B course types.
  NOT 三大机零件确认表. Use for 手册, 课程脚本, entity JSON, 三维对照, 脚本文稿.
---

# SOP 课程脚本：手册 → 方案 → 脚本 → 三维对照

总工作流 **A→B→C→D**：[workflow-pipeline.md](workflow-pipeline.md)。**阶段 A 的 md/xlsx 由输入资料（手册等）经 entity/Pack 自动生成**，不是手写空表。阶段 **D（学员/管理端挂课）** 用 [sop-course-web-publish](../sop-course-web-publish/SKILL.md)。

## 铁律

0. **开始前首先确认资料范围**：列清输入目录、采用/不采用的文件、手册章线与 **明确不含** → 用户确认后再做 0a/0b（见 [intake-scope.md](intake-scope.md)）。
1. **先对话、后写盘**：未完成 **总体方案** 且用户**未确认**前，不生成脚本实体文件（JSON/课包/课程脚本目录）。
2. **方案闸门 + 阶段 A**：**0a 想法 → 0b 总体方案 → 你确认** 后，读 **输入资料** 写 JSON/Pack，再 `build_sop_docs` 产出 **md/xlsx**。跳过某轮须你明示。
3. **阶段门禁**：未确认「进三维 / 挂课」不扩 **B**、不挂 **D**。你确认「可进三维」「可挂课」或「进三维和挂课一起做」后，**B 与 D 默认同步**（仿真可玩 + 学员/管理端挂课），不必等阶段 C 冻结。只要三维或只要挂课须明示。考试/班次 seed 仍须另说。C 是对照后回写实体，不是挂课前置。
4. **有疑问必问你**：凡 **不确定、缺资料、手册歧义、方案分叉、与现仓库不一致** 之处，一律列出并等你确认；**不得默认假设、不得悄悄选一种做法**。
5. **严格基于输入**：步骤、风险、点选对象、考题选项须可追溯到已读 **手册**（及方案批准的 ppt 辅助）；**每条 OP** 的动作（对象/时机/顺序）须与锚定 **手册子条** 一致，禁止跨子条借动作、禁止用维修惯例填补子条未写事项；无依据不得定稿，只能标「待确认」。全课 OP 反查见 [self-check.md](self-check.md)「〇」1b、[op-design.md](op-design.md) §9。
6. **不用零件确认表建模**：`场景4-…/三大机零件确认表.xlsx` **不是**脚本真源，不用于步骤范围、MD 拆分或「后置建模」决策；模型细度只跟 **手册章节 + 已确认总体方案** 走。
7. **场景操作以五种 how 为主**：场景点选 / 场景多选题 / 拿起工具 / 持工具点选 / 浮层单选（见 [reference.md](reference.md)）。人读 md/xlsx **只写「操作类型」**（与原型下拉一致），**禁止「类型+做法」双列**。**第六种 how** 或在五种之上 **新增 JSON/Web 交互字段能力**，须先在总体方案写明并**等你确认**，不得擅自发明。交互设计禁忌（假确认点、clipNote 概括句、编审过程用语、同一物体连点两次）见 [op-design.md](op-design.md)。
8. **三模式**：演示 / 练习 / 考核共用同一实体，差别见 [training-modes.md](training-modes.md)；写入或改 Skill 中模式表前须与你确认口径。**阶段随堂测**仅演示；正确项须是该卷**之前已出现**的知识点（与浮层题相近不论，禁止新知识点）。**演示播放**：播完回到该步第一操作，**不算该步完成**。
9. **生成后先手册对照，再自查**：md/xlsx 一出来，**先**做手册章节↔步骤全表对照，并评审步骤划分是否合理（见 [self-check.md](self-check.md)「〇」）。对不上、单操作空壳步、混章、无故调序，必须在对话列出，**等你确认后再改或宣称阶段 A 完成**。然后才跑 `validate_all` 并输出自查报告。校验通过**不等于**手册已对齐。
9b. **考题第一次就要完善**：浮层单选与阶段卷在 **A3 写题即按** [training-modes.md](training-modes.md)「选项写法」与 [op-design.md](op-design.md) §4；`answer` 按出现顺序 `i % 4`。导出后 **同一轮 A4b** 过选项质量 + `_audit_quiz_answers` / 必要时 `_rebalance_quiz_opts`（[b-course-patterns.md](b-course-patterns.md) §5）。**禁止**等用户说「优化干扰项 / 打散答案」才改；`validate_all` 含位次门禁。
10. **三维只显本课操作链 modelId**（共用场景过滤、B 课机位与拆装同件等）→ [reconcile-3d.md](reconcile-3d.md)、[b-course-patterns.md](b-course-patterns.md) §3。

## 输入目录（破碎站默认）

`D:\My\袋鼠云\迪兹瓦\迪兹瓦数字孪生工厂系列\场景4-孪生三维仿真培训平台\破碎站SOP相关`

主：`PSZ2000-B破碎站检修流程与检修零件手册.docx`（表 2-1 区分 **年度主要机械检修** 与 **部件更换检修**）。辅：部件 ppt、安装介绍 ppt。详见 [intake-handbook.md](intake-handbook.md)。

**不是输入**：`docs/sop-psz2000-annual-overhaul.md`、从既有 S01–S33 拆段、`三大机零件确认表.xlsx`。

## 阶段 0 与 A～C（本 Skill）

```
阶段 0    资料范围（输入文件 + 手册章线 + 不含）→ 用户确认 → [intake-scope.md](intake-scope.md)
阶段 0a  读已确认资料 → 对话「想法」→ 用户确认
阶段 0b  对话「总体方案」全文 → 用户确认
阶段 A   输入资料 → intake 摘录（可选）→ entity JSON、Pack、PipelineIds
         （浮层/阶段卷写题即按规范 + answer i%4）
         → build → **同一轮**考题质量过一遍 + 位次审计/打散 → validate_all → md + xlsx
阶段 B+D 你确认进三维/挂课后默认同步：三维可玩 + 平台挂课
         （B 对照 [reconcile-3d.md](reconcile-3d.md)；D → [sop-course-web-publish](../sop-course-web-publish/SKILL.md)）
阶段 C   对照迭代回写 JSON/Pack → 再 validate + build_sop_docs → 脚本冻结
```

### 阶段 0a：想法（必做，轻量）

**不要**贴满 [plan-template.md](plan-template.md)。在对话中给出可读短稿，通常包含：

- 与手册表 2-1 对齐的 **课程类型**（年度 A / 部件 B）与第一门范围
- **含 / 不含**、与年度课或另课边界
- **模型细度**（总成 vs 分件/分层）与分层是否压缩
- **入口工况**（B 课从哪一状态开训）
- **交互倾向**：交互 A/B/C（B 课默认提议 C，见 [interaction-patterns.md](interaction-patterns.md)）
- **待你拍板**清单（仅列尚无答复的分叉）

结尾请用户确认或改口；改口只改想法、不写文件。

### 阶段 0b：总体方案（必做）

- 用户确认 **0a** 后，按 [plan-template.md](plan-template.md) 在**对话**中给出**全文**；把 0a 已确认项写入 §1～§4，**待决项**写入 §7。
- 结尾明确请用户确认；用户改口则**只改方案、不写文件**。
- **阻塞规则**：§7 待决仍有未答复项时，不进入阶段 2 写 JSON/Pack。

### 会话已确认、勿重复追问（P1）

- **本轮对话**用户已明确的选择（类型、范围、入口、分层、交互 A/B/C 等）→ 记入 0a/0b 的「已确认（会话）」；**未再开口的不重复 `AskQuestion`**。
- `course-archetypes.md` 中「已定口径示例」（如 CONCAVE）仅作**结构参照**；新课仍须走 0a→0b，但不得对示例表里**已写明且用户未否定**的项反复询问。
- **仍须追问**：手册歧义、缺页、与仓库不一致、用户改口、方案未写的步长/否决/交付路径。

### 方案前必问（缺信息则追问，勿猜）

**0a 阶段**：下列主题中**尚未在对话里定论**的才问；已确认的不问。

| 主题 | 要问清的 |
|---|---|
| **课程类型** | **年度检修** vs **易损件/部件拆分**（见 [course-archetypes.md](course-archetypes.md) 的 A/B 类课）；混合须说明切分 |
| 范围 | 覆盖手册哪几章/哪条检修线（B 课对齐表 2-1「部件更换检修」+ 第 5 章对应节）；**明确不含** |
| 课程 | 课程 ID（B 示例 `SOP-PXZ-CONCAVE`）、新建 vs 扩展 `pxz-annual` |
| **入口工况** | B 课从哪一状态开始（如「主轴已吊出」）；是否引用年度公共前置、是否做续训校验 |
| 模型细度 | 总成 / 子件 / 分层件（如 1#～4# 衬板）；**分层是否第一层完整、余层压缩重复** |
| **交互策略** | **交互 A 点选 / 交互 B 题+动画 / 交互 C 混合**（B 课默认提议 C；与「课程类型 A/B」不同，见 [interaction-patterns.md](interaction-patterns.md)） |
| 模式 | 考核是否出阶段卷、否决项是否一票否决 |
| 交付 | 一步交付还是分批 S 段；是否同步改 Web 种子 |
| 机位/动画 | JSON 是否预填 cameraId/clipId 还是表留空给 UE |

### 阶段 A～C：生成与对照

- **A**：仅 0b 确认后执行；内容不得超出方案「包含」；每条步骤建议 `manualRef`。写题即按规范；导出后 **立刻** 做手册对应 + 步骤划分（[self-check.md](self-check.md)「〇」）+ **考题质量与 A–D 打散（A4b，不等优化指令）**。未确认进三维/挂课前不要改路由或 seed。
- **B/C**：文档与场景不一致时 **先改 JSON/Pack**，再 `build_sop_docs`；禁止长期双真源。
- 命令见下；A/C 自查 [self-check.md](self-check.md)；B/C 对照 [reconcile-3d.md](reconcile-3d.md)。

## 完整脚本交付物

| 产物 | 说明 |
|---|---|
| `docs/sop-course-entity-*.json` | 真源 |
| `web/src/data/*Pack.ts` | how/条数对齐 |
| `web/src/data/*PipelineIds.ts` | JW/MD/GF/TG（命名见 [model-id-naming.md](model-id-naming.md)；台账 `docs/pipeline-id-registry.md`） |
| `docs/<课程名>/…-课程脚本/*.md` + `.xlsx` | 人读交付（课内子目录；**A4：`build_sop_docs`**；结构见 [deliverable-format.md](deliverable-format.md)、**05 约定 [model-catalog.md](model-catalog.md)**、`docs/_template-course/`） |
| `docs/<课程名>/intake/00-手册摘录.md` | 输入溯源（与课程文件夹同目录） |

**阶段 B+D（A 出口且你确认后，默认同步）**：[sop-course-web-publish](../sop-course-web-publish/SKILL.md) → 仿真路由 + `teachCourses` / seed。考试壳仍须另说。

操作类型与字段：[reference.md](reference.md)。

```powershell
cd d:\My\dsy\dzw-px
python docs\sync_entity_pack_fields.py
python docs\_audit_quiz_answers.py
python docs\validate_all.py
python docs\build_sop_docs.py
```

编号冻结（v2）：见 [model-id-naming.md](model-id-naming.md)「迁号流程」；各课 `entity-sync.md`（`renumber_*` + `_gen_*_pipeline_ids.py`）。**新课勿用** `scripts/sync-entity-pipeline.mjs`（遗留语义→JW001 映射）。

## 必须向你确认的情形（举例）

- 手册多版本/段落矛盾，不知以哪条为准  
- 工序可合并也可拆步，方案未写清粒度  
- 手册未写但是培训必需的点（是否补、谁签字）  
- 模型/工装是否要单独 MD、是否复用旋回年度编号  
- 考题无标准答案或选项需业务给定  
- 范围边界（是否含某章、是否与另课重叠）  
- 新课 ID、产出路径、是否改现有 `pxz-annual`  
- 任何「我觉得可以这样」但没有手册/方案依据的字段  

确认方式：对话逐条列出；多项用 `AskQuestion`；你明确回复后再继续。

## Agent 禁止事项

- 未读手册就填 JSON；未确认方案就 `Write` 脚本目录。  
- **对歧义或缺信息自行拍板**。  
- 用常识或旧稿填手册没有的操作、力矩、件号。  
- 校验失败仍称「已完成」；**生成后不输出手册对应表**就称阶段 A 完成。  
- 发现单操作步骤、混章、或「一步 ≥8 OP」后擅自合并/拆步（须先问你）。
- 把浮层/阶段卷「干扰项近真、长度相近、数值自含、A–D 打散」留到用户说「优化」再做；阶段 A **同一轮必须做完**（[workflow-pipeline.md](workflow-pipeline.md) A4b）。

## 易遗漏项（方案与自查都要想到）

见 [decision-checklist.md](decision-checklist.md) — 电气配合步骤、公共前置复用、runtime 硬编码、阶段随堂测 vs 步骤内浮层单选题、干扰项来源、免责表述、输入文件版本、新课校验脚本路径等。

**学员提示与拆装闭环**（[op-design.md](op-design.md)）：`guide`/`prompt` 不罗列零件名与方位、禁「本课/本步」；`guide` 与五种 how 一致（§4.2）；手册写了清洁/去毛刺/涂剂的，禁止拆完立刻点回装。B 课沉淀见 [b-course-patterns.md](b-course-patterns.md)（干扰项删除、intake 步表同步、检查件 `⟦⟧` sceneNote；**传动部 5.6+4.3 细化**见同文 §1；**浮层/阶段卷写题规范与 A–D 打散 = 阶段 A 默认**见同文 §5）。

## 两类实训课程

- **A · 年度检修 SOP**：手册 6.4 / 表 2-1 年度线；全流程、节拍粗、工位/功能点为主（现 `SOP-PXZ-ANNUAL`）。专件整换 **只诊断/引流**，整换在 B 课。
- **B · 易损件更换 / 部件拆分**：表 2-1 部件线 + 第 5 章；单任务闭环；模型可到 **分件/分层**；入口常从年度课后工位续训（不必重走 S02–S14）。

对比与方案差异：[course-archetypes.md](course-archetypes.md)。  
交互默认：[interaction-patterns.md](interaction-patterns.md)（**C · 混合** 为 B 课推荐）。

**B 课参照（已用户确认，新机修仍要单独问）**：定锥 / 横梁步表与共用模式 → [course-archetypes.md](course-archetypes.md)、[b-course-patterns.md](b-course-patterns.md)。

## 延伸阅读

- [course-archetypes.md](course-archetypes.md) — 两类课程口径
- [reference.md](reference.md) — 五种 how、扩展字段；**完整脚本范例** `docs/旋回破碎机定锥衬板更换/旋回破碎机定锥衬板更换-S01-S16-课程脚本/`
- [op-design.md](op-design.md) — 操作类型单列、clipNote、禁止完工确认点选
- [training-modes.md](training-modes.md) — 演示 / 练习 / 考核
- [interaction-patterns.md](interaction-patterns.md) — A/B/C 工序策略（≠五种 how）
- [plan-template.md](plan-template.md) — 总体方案正文模板
- [self-check.md](self-check.md) — 生成后自查
- [decision-checklist.md](decision-checklist.md) — 补充决策清单
- [workflow-pipeline.md](workflow-pipeline.md) — A→B→C→D 总线
- [reconcile-3d.md](reconcile-3d.md) — 文档 ↔ 三维对照
- [b-course-patterns.md](b-course-patterns.md) — B 课步长、04/05、共用三维、浮层答案位次（§5）、挂课索引
- [intake-scope.md](intake-scope.md) — 开始前资料范围闸门
- [intake-handbook.md](intake-handbook.md) — 读 docx/ppt
- [sop-course-web-publish](../sop-course-web-publish/SKILL.md) — 阶段 D 挂课