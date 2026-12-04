---
name: sop-course-script
description: >-
  Handbook docx/ppt to course scripts via 想法→总体方案→md/excel; user must confirm
  each gate. A=年度检修, B=易损件/部件拆分 (default interaction C hybrid). Strict
  handbook sourcing only—NOT 三大机零件确认表. Use for 手册, 破碎站SOP, 课程脚本,
  定锥衬板, SOP-PXZ-CONCAVE, 总体方案, entity JSON, 易损件.
---

# SOP 课程脚本：手册 → 确认方案 → 完整脚本

## 铁律

1. **先对话、后写盘**：未完成 **总体方案** 且用户**未确认**前，不生成脚本实体文件（JSON/课包/课程脚本目录）。
2. **三轮确认 + 交付**：默认对话节奏为 **① 阶段 0a「想法」→ 你确认 → ② 阶段 0b「总体方案」全文 → 你确认 → ③ 写 md/xlsx/JSON/Pack**。跳过某轮须你明示。
3. **有疑问必问你**：凡 **不确定、缺资料、手册歧义、方案分叉、与现仓库不一致** 之处，一律列出并等你确认；**不得默认假设、不得悄悄选一种做法**。
4. **严格基于输入**：步骤、风险、点选对象、考题选项须可追溯到已读 **手册**（及方案批准的 ppt 辅助）；无依据不得定稿，只能标「待确认」。
5. **不用零件确认表建模**：`场景4-…/三大机零件确认表.xlsx` **不是**脚本真源，不用于步骤范围、MD 拆分或「后置建模」决策；模型细度只跟 **手册章节 + 已确认总体方案** 走。
6. **场景操作以五种 how 为主**：场景点选 / 场景多选题 / 拿起工具 / 持工具点选 / 浮层单选（见 [reference.md](reference.md)）。**第六种 how** 或在五种之上 **新增 JSON/Web 交互字段能力**，须先在总体方案写明并**等你确认**，不得擅自发明。
7. **三模式**：演示 / 练习 / 考核共用同一实体，差别见 [training-modes.md](training-modes.md)；写入或改 Skill 中模式表前须与你确认口径。
8. **生成后自查**：跑 `validate_all` + `build_sop_docs`，并在对话输出 [self-check.md](self-check.md) 式自查报告。

## 输入目录（破碎站默认）

`D:\My\袋鼠云\迪兹瓦\迪兹瓦数字孪生工厂系列\场景4-孪生三维仿真培训平台\破碎站SOP相关`

主：`PSZ2000-B破碎站检修流程与检修零件手册.docx`（表 2-1 区分 **年度主要机械检修** 与 **部件更换检修**）。辅：部件 ppt、安装介绍 ppt。详见 [intake-handbook.md](intake-handbook.md)。

**不是输入**：`docs/sop-psz2000-annual-overhaul.md`、从既有 S01–S33 拆段、`三大机零件确认表.xlsx`。

## 阶段 0～3 流程

```
阶段 0a  读输入 → 对话输出「想法」（轻量）→ 用户确认
阶段 0b  对话输出「总体方案」全文（plan-template）→ 用户确认
阶段 1   写 docs/intake/<课程>/00-手册摘录.md（可含映射表）
阶段 2   写 entity JSON、Pack、PipelineIds（与方案一致）
阶段 3   validate + build_sop_docs + 对话「自查报告」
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

### 阶段 1～3：文件生成与自查

- 仅用户确认方案后执行；生成内容不得超出方案「包含」、不得违背「细度」。
- 每条步骤建议带 `manualRef`（手册章节/表号）。
- 命令见下；自查清单见 [self-check.md](self-check.md)。

## 完整脚本交付物

| 产物 | 说明 |
|---|---|
| `docs/sop-course-entity-*.json` | 真源 |
| `web/src/data/*Pack.ts` | how/条数对齐 |
| `web/src/data/*PipelineIds.ts` | JW/MD/GF/TG |
| `docs/<课程>-课程脚本/*.md` + `.xlsx` | 人读交付 |
| `docs/intake/<课程>/00-手册摘录.md` | 输入溯源 |

操作类型与字段：[reference.md](reference.md)。

```powershell
cd d:\My\dsy\dzw-px
node scripts\sync-entity-pipeline.mjs
python docs\sync_entity_pack_fields.py
python docs\validate_all.py
python docs\build_sop_docs.py
```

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
- 校验失败仍称「已完成」；不做手册溯源自查。

## 易遗漏项（方案与自查都要想到）

见 [decision-checklist.md](decision-checklist.md) — 电气配合步骤、公共前置复用、runtime 硬编码、阶段测 vs 闸门题、干扰项来源、免责表述、输入文件版本、新课校验脚本路径等。

## 两类实训课程

- **A · 年度检修 SOP**：手册 6.4 / 表 2-1 年度线；全流程、节拍粗、工位/功能点为主（现 `SOP-PXZ-ANNUAL`）。专件整换 **只诊断/引流**，整换在 B 课。
- **B · 易损件更换 / 部件拆分**：表 2-1 部件线 + 第 5 章；单任务闭环；模型可到 **分件/分层**；入口常从年度课后工位续训（不必重走 S02–S14）。

对比与方案差异：[course-archetypes.md](course-archetypes.md)。  
交互默认：[interaction-patterns.md](interaction-patterns.md)（**C · 混合** 为 B 课推荐）。

**首个 B 课参照（已用户确认，新机修仍要单独问）**：定锥衬板 `SOP-PXZ-CONCAVE` — 仅 5.7 定锥 1#～4#；入口主轴已吊出；首层完整、2～4 层重复压缩；交互 C。

## 延伸阅读

- [course-archetypes.md](course-archetypes.md) — 两类课程口径
- [reference.md](reference.md) — 五种 how 与扩展字段确认规则
- [training-modes.md](training-modes.md) — 演示 / 练习 / 考核
- [interaction-patterns.md](interaction-patterns.md) — A/B/C 工序策略（≠五种 how）
- [plan-template.md](plan-template.md) — 总体方案正文模板
- [self-check.md](self-check.md) — 生成后自查
- [decision-checklist.md](decision-checklist.md) — 补充决策清单
- [intake-handbook.md](intake-handbook.md) — 读 docx/ppt