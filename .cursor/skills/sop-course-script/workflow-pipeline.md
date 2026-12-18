# 工作流 A → B → C → D

与你在项目里的实际节奏对齐：**先由输入资料生成脚本文档 → 三维场景 → 文档与场景对照改脚本 → 再配 Web 学员/管理端**。  
完整说明见各阶段 Skill；本文是 **sop-course-script** 内的总线图。

```
阶段 0  资料范围确认（文件清单 + 手册章线 + 不含）→ 用户确认
    ↓
0a/0b 方案确认（在已确认资料内对话闸门）
    ↓
阶段 A  内容脚本（输入资料 → JSON/Pack → md/xlsx）
    ↓ 你确认「可进三维」/「可挂课」/「进三维和挂课一起做」
阶段 B+D  默认同步：Web 三维可玩 + 学员/管理端挂课
    ↓ 文档 ↔ 场景对照迭代
阶段 C  冻结实体 + 刷新人读稿（validate + build_sop_docs）
```

---

## 阶段 A · 由输入资料生成脚本（本 Skill 主责）

**不是**从零手写空表；**是**读已确认方案所依据的 **手册 / ppt（+ 可选摘录缓存）**，生成可评审交付物。

| 步 | 动作 |
|---|---|
| A0 | 用户已确认 [intake-scope.md](intake-scope.md) 资料范围（未确认不得进入 A1） |
| A1 | 读**范围内**输入（见 [intake-handbook.md](intake-handbook.md)）；写齐本课步表涉及的 `docs/<课程名>/intake/00-手册摘录.md`（装/拆 **子条顺序**、涂剂/力矩 **对象与时机**） |
| A2 | 用户确认 **0b 总体方案** 且 §7 待决清零 |
| A3 | 按摘录 **逐步子条 → OP** 写 entity/Pack（禁止先凑 OP 再补摘录）；见 [op-design.md](op-design.md) §9。**浮层单选 / 阶段卷写题即按规范**：干扰项近真、长度相近、数值自含、阶段卷无新知识点、题面无编审口径（[training-modes.md](training-modes.md)、[op-design.md](op-design.md) §4）；`choice` 按本课浮层出现顺序设 `answer = i % 4`（0,1,2,3,0,…），不要默认全 B |
| A4 | 课目录 `build_*.py` 或 `build_sop_docs.py` → **`docs/<课程>-课程脚本/*.md` + `.xlsx`**；xlsx 占用时处理 `-新.xlsx` 替换（[deliverable-format.md](deliverable-format.md)） |
| A4b | **同一轮完善考题（默认，不等用户说「优化」）**：① 过一遍选项质量，不达标当场改 `_gen` / 阶段卷种子；② `python docs/_audit_quiz_answers.py`，A–D 不是 `floor(n/4)～ceil(n/4)` 则立刻 `python docs/_rebalance_quiz_opts.py --course <课>` 再 `build_*`；③ `python docs/validate_all.py`（含 `validate_quiz_answers.py` 位次门禁）。定锥合并 entity 注意 [b-course-patterns.md](b-course-patterns.md) §5 |
| A5 | **手册对应 + 全课 OP 反查 + 步骤划分**（[self-check.md](self-check.md)「〇」「三」）：正反向表、逻辑错位列出；**`intake/01` §3、`02` §6 步表与 entity 一致**；无 ✗ 且划分问题拍板后，才可宣称 A 完成、才可进 B |

**阶段 A 出口**：人读 md/xlsx 与 JSON/Pack **同源**；**手册对应表已在对话给出且划分问题已拍板**；**浮层/阶段卷已按选项规范写完且 A–D 位次通过 `validate_all`**（xlsx 不得长期单独改而不回写实体）。  
考题质量与位次打散是 **A 默认交付**，不是用户点名后的优化专项。  
教研可在 **md/xlsx 上批注**，但进入 B 前或对照期结束时须按 **阶段 C** 回写 JSON/Pack。

命令：

```powershell
cd d:\My\dsy\dzw-px
# v2 编号：见 model-id-naming「迁号流程」与各课 renumber_* / _gen_*_pipeline_ids.py
python docs\sync_entity_pack_fields.py
python docs\_audit_quiz_answers.py
# 偏了再：python docs\_rebalance_quiz_opts.py --course beam|shaft|drive|concave 后重跑课内 build_*
python docs\validate_all.py
python docs\build_sop_docs.py
```

---

## 阶段 B · Web 三维场景（对照脚本，非平台种子）

**目标**：学员仿真页能按脚本 **点选 / 答题 / 切步**；与文档 **04-操作、05-模型清单**（全课 modelId + 出模/绑定，见 [model-catalog.md](model-catalog.md)）、**09-UE动画** 对照；模式差异见 xlsx **07-三种模式对比**（表结构见 **00-说明**）。

| 项 | 典型位置 |
|---|---|
| 可玩课包 | `*Pack.ts`（与 entity 同步） |
| 模型 ID | `pxzPipelineIds.ts`、课包 `targets[].modelId` |
| Web 三维 | `CrusherCanvas` / 模型、步骤 overlay（如 `pxzAnnual.ts`）；**只显示本课操作链模型** |
| 专用页 vs 通用 | 见 `docs/runtime-config-gap.md` |

与 **阶段 D 默认同步**：确认进三维或挂课后，同时挂 `teachCourses` / `COURSE_PACKS` / 仿真路由（见 [sop-course-web-publish](../sop-course-web-publish/SKILL.md)）。**仍不做**（除非你点名）：试卷、考试场次、全员 `personTasks` 批量。给演示学员加一条任务可以随挂课一起做（对标定锥 `刚工`）。  
**Agent**：未确认进三维/挂课，不扩可玩范围、不改 seed。

对照清单：[reconcile-3d.md](reconcile-3d.md)。

---

## 阶段 C · 文档 ↔ 场景对照后冻结

迭代期常见顺序：改 md/xlsx 批注 → 改三维表现 → **回写 JSON + Pack** → 再导出文档。

| 规则 | 说明 |
|---|---|
| 程序真源 | `sop-course-entity-*.json` + `*Pack.ts` |
| 人读稿 | `build_sop_docs` **导出**，用于评审与留痕 |
| 禁止 | 仅改 xlsx/md 而不同步 JSON 就宣称「脚本已定稿」 |
| 出口 | `validate_all` 通过；你口头/对话 **「脚本冻结」**（挂课已在 B+D，不挡对照） |

策划长稿 `docs/sop-psz2000-annual-overhaul.md` 可在 C 末按需摘要同步，**非输入**。

---

## 阶段 D · 学员端 + 管理端课程（与 B 默认同步）

输入：阶段 **A 已导出**的 entity/Pack（及阶段卷种子），加上你确认进三维/挂课。

→ 专 Skill：[sop-course-web-publish](../sop-course-web-publish/SKILL.md)

---

## 与 0a / 0b 的关系

| 闸门 | 阻塞 |
|---|---|
| 未确认 0b | 不写 A3（JSON/Pack/脚本目录） |
| 未确认「进三维 / 挂课」 | 不扩 B、不挂 D |
| 确认「可进三维」或「可挂课」或「一起做」 | **B+D 默认同步**；只要其中一项须明示 |
| 考试/班次 seed | 仍须你点名，不随挂课默认做 |

「根据输入资料生成」指 **阶段 A**：资料 = 手册路径 + 已确认方案，产出 = entity + Pack + **自动生成** md/xlsx。