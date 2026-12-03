---
name: sop-course-script
description: >-
  Builds full simulation course scripts from factory handbook inputs (docx/ppt
  under 破碎站SOP相关 or similar), outputting entity JSON, web pack, md/xlsx.
  Use for 手册, 检修流程, PSZ2000, 破碎站, 袋鼠云 场景4, course script generation
  from manuals—not from splitting an existing in-repo step master doc.
---

# SOP 课程脚本：手册输入 → 完整脚本

## 输入是什么（不是仓库总步骤稿）

- **输入起点**：厂内手册/资料目录下的 **Word / PPT**，不是把 `docs/sop-psz2000-annual-overhaul.md` 或已有 S01–S33 再拆一截。
- **破碎站默认目录**：

  `D:\My\袋鼠云\迪兹瓦\迪兹瓦数字孪生工厂系列\场景4-孪生三维仿真培训平台\破碎站SOP相关`

  主文件：`PSZ2000-B破碎站检修流程与检修零件手册.docx`；辅助：`破碎站部件详细内容(1).pptx`、`半固定式旋回破碎站安装介绍.ppt`。

- 其他设备：同级 `场景4-…` 下自建 `＜设备＞SOP相关`，流程相同。

如何读 docx/ppt、各文件抽什么，见 [intake-handbook.md](intake-handbook.md)。

## 输出是什么（完整脚本）

一次交付应齐：

| 产物 | 说明 |
|---|---|
| `docs/sop-course-entity-*.json` | 程序真源：阶段、步骤、操作链、conventions |
| `web/src/data/*Pack.ts` | 与 JSON 逐步 `how`、条数一致 |
| `web/src/data/*PipelineIds.ts` | 机位 JW、模型 MD/GF/TG |
| `docs/<课程名>-课程脚本/*.md` + `.xlsx` | 策划 / UE 人读表（`build_sop_docs.py`） |
| 可选 `docs/intake/<课程>/00-手册摘录.md` | 手册抽取索引，便于评审 |

旋回年度示例路径见 [reference.md](reference.md)。`sop-psz2000-annual-overhaul.md` 仅作**已整理策划参考**，新生成课**以手册为准重写**。

## 推荐流程（手册 → 完整脚本）

```
进展：
- [ ] A. 读手册：摘录章节目录、工序表、工装表、安全强制顺序（见 intake-handbook）
- [ ] B. 定范围：课程名、包含/排除的检修范围、目标步数 Sxx、阶段 Pxx
- [ ] C. 列步骤骨架：每步 title、risk、manualRef、默认机位/场景层
- [ ] D. 逐步写 operations：类型、指引、点选对象、浮层题、clipNote/clipId
- [ ] E. 写 entity JSON（含 cameras/models 清单）
- [ ] F. 写课包 ts，与 JSON 逐步序对齐
- [ ] G. validate_all → build_sop_docs
- [ ] H. 对照手册走查：有无漏工序、否决项是否在题/风险中体现
```

### 操作类型（与现平台一致）

- 多点齐 → 场景多选题 ↔ `scene_select`
- 单次点选 → 场景点选 ↔ `action`+`pick`+`single`
- 拿工具 / 持工具点选 ↔ `hold_tool` / `use_tool`
- 闸门四选一 ↔ 浮层单选 + `quizId`
- 诊断清单：场景点选 + `bindFlag`（如 `listGen`）+ `diagnosisList`（勿新建「浮层确认」类型）

字段与 `how` 映射：[reference.md](reference.md)。

## 改完实体/课包后的命令

```powershell
cd d:\My\dsy\dzw-px
node scripts\sync-entity-pipeline.mjs
python docs\sync_entity_pack_fields.py
python docs\validate_all.py
python docs\build_sop_docs.py
```

## 新设备注意

- 复制 JSON/Pack 骨架，改课程 ID 与 `export_entity_xlsx.py` / `validate_*.py` 内路径常量（或参数化）。
- 手册零件名先落 `label`，再在 `PipelineIds` 分配 `modelId`。

## Agent 约定

- **未读手册（或 00-摘录）不写 JSON。**
- 用户给的是「某手册目录」时，先列文件清单并抽取目录，再生成完整脚本。
- 不把「从总 S01–S33 拆一段」当作默认流程；除非用户明确只要子范围，且仍以手册工序为校验真源。
- 大改后必跑 `validate_all.py`；交付表必跑 `build_sop_docs.py`。

## 延伸阅读

- [intake-handbook.md](intake-handbook.md) — 输入文件与手册→步骤映射
- [reference.md](reference.md) — JSON 字段、脚本索引、排错
- `docs/entity-sync.md`