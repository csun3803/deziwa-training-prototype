# 工作流 A → B → C → D

与你在项目里的实际节奏对齐：**先由输入资料生成脚本文档 → 三维场景 → 文档与场景对照改脚本 → 再配 Web 学员/管理端**。  
完整说明见各阶段 Skill；本文是 **sop-course-script** 内的总线图。

```
阶段 0  资料范围确认（文件清单 + 手册章线 + 不含）→ 用户确认
    ↓
0a/0b 方案确认（在已确认资料内对话闸门）
    ↓
阶段 A  内容脚本（输入资料 → JSON/Pack → md/xlsx）
    ↓ 你确认「可进三维」或明示先改文档
阶段 B  Web 三维可玩（机位、MD/GF、操作链、动画字段）
    ↓ 文档 ↔ 场景对照迭代
阶段 C  冻结实体 + 刷新人读稿（validate + build_sop_docs）
    ↓ 你确认「可挂课」
阶段 D  平台发布 → [sop-course-web-publish](../sop-course-web-publish/SKILL.md)
```

---

## 阶段 A · 由输入资料生成脚本（本 Skill 主责）

**不是**从零手写空表；**是**读已确认方案所依据的 **手册 / ppt（+ 可选摘录缓存）**，生成可评审交付物。

| 步 | 动作 |
|---|---|
| A0 | 用户已确认 [intake-scope.md](intake-scope.md) 资料范围（未确认不得进入 A1） |
| A1 | 读**范围内**输入（见 [intake-handbook.md](intake-handbook.md)）；必要时写 `docs/<课程名>/intake/00-手册摘录.md` |
| A2 | 用户确认 **0b 总体方案** 且 §7 待决清零 |
| A3 | 写 `docs/sop-course-entity-*.json`、`web/src/data/*Pack.ts`、`*PipelineIds.ts`（与方案一致） |
| A4 | `validate_all.py` 通过后 `build_sop_docs.py` → **`docs/<课程>-课程脚本/*.md` + `.xlsx`** |

**阶段 A 出口**：人读 md/xlsx 与 JSON/Pack **同源**（xlsx 不得长期单独改而不回写实体）。  
教研可在 **md/xlsx 上批注**，但进入 B 前或对照期结束时须按 **阶段 C** 回写 JSON/Pack。

命令：

```powershell
cd d:\My\dsy\dzw-px
node scripts\sync-entity-pipeline.mjs
python docs\sync_entity_pack_fields.py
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
| Web 三维 | `CrusherCanvas` / 模型、步骤 overlay（如 `pxzAnnual.ts`） |
| 专用页 vs 通用 | 见 `docs/runtime-config-gap.md` |

**本阶段不做**：`seed.ts` 里培训计划/待办/demo 任务批量生成（属 **阶段 D**）。  
**Agent**：除非你明确「开始 B」，否则不扩可玩范围 beyond 方案步数。

对照清单：[reconcile-3d.md](reconcile-3d.md)。

---

## 阶段 C · 文档 ↔ 场景对照后冻结

迭代期常见顺序：改 md/xlsx 批注 → 改三维表现 → **回写 JSON + Pack** → 再导出文档。

| 规则 | 说明 |
|---|---|
| 程序真源 | `sop-course-entity-*.json` + `*Pack.ts` |
| 人读稿 | `build_sop_docs` **导出**，用于评审与留痕 |
| 禁止 | 仅改 xlsx/md 而不同步 JSON 就宣称「脚本已定稿」 |
| 出口 | `validate_all` 通过；你口头/对话 **「脚本冻结」** 或「可挂课」 |

策划长稿 `docs/sop-psz2000-annual-overhaul.md` 可在 C 末按需摘要同步，**非输入**。

---

## 阶段 D · 学员端 + 管理端课程

输入：**阶段 C 已冻结**的 entity/Pack（及阶段卷种子若已有）。

→ 专 Skill：[sop-course-web-publish](../sop-course-web-publish/SKILL.md)

---

## 与 0a / 0b 的关系

| 闸门 | 阻塞 |
|---|---|
| 未确认 0b | 不写 A3（JSON/Pack/脚本目录） |
| 未确认「进三维」 | Agent 默认不扩大 B（大范围改模型/路由） |
| 未确认「脚本冻结」 | 不启动 D（teachCourses/seed/考试壳） |

「根据输入资料生成」指 **阶段 A**：资料 = 手册路径 + 已确认方案，产出 = entity + Pack + **自动生成** md/xlsx。