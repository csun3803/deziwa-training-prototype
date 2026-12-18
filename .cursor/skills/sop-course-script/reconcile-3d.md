# 阶段 B/C · 脚本文档 ↔ 三维对照

阶段 **B** 做场景；阶段 **C** 在对照后冻结。核对时打开同批次的 **xlsx** 与 **仿真页**（范例：`/sim/pxz-concave`、`/sim/pxz-beam`；年度 A 课：`/sim/pxz-annual`）。

## 步骤级

| 检查 | 文档 | 场景 |
|---|---|---|
| 步标题、顺序 | `03-步骤` | 左树 |
| 操作条数、顺序 | `04-操作` | 右栏「已完成」推进节奏 |
| 操作类型 | `04-操作` 操作类型（五种 how） | 点选 / 多选题 / 拿工具 / 持工具 / 浮层 |
| 正选/干扰 | `04-操作` 正选对象/干扰项 | 中景点选、闪红 |
| 模型与点选 id | `05-模型清单` | **学员操作链** modelId；「出模/场景绑定」列；三维 pick 与 Pack 一致 |
| 无关模型 | 本课 05 / 操作链 | **不显示**其它课点选件、未引用工装/隔离柜/训练层（见下） |
| 浮层单选题 | `06-选择题` | 浮层 Q、否决标识（演示） |
| 机位 | `03-步骤` 默认机位 / JSON `cameraId` | 切步视角 |
| clip | `08-UE动画` | 操作反馈动画（有则） |
| 风险 | 步骤 `risk` | 练习右栏风险提示（考核无） |

## 共用场景：只显示本课用到的模型

三门旋回课共用 `CrusherModel`。进某一门课时：

- **显示**：本课 Pack 操作链里的 modelId（正选、干扰、持工具、`revealModelIds`）
- **隐藏**：其它课的点选体、本课未引用的工装/隔离柜/许可层/腔内或横梁训练层、课包从未出现的旧编号
- **可留**：无 pipeline 号的破碎机本体、基础、栏杆等厂区几何

Web：`collectCourseSceneModelIds(pack)` → `CrusherVisual.courseModelIds` → `CrusherCanvas` 过滤。

**B 课**机位对齐、拆装同件、手持右栏、学员端不高亮等 → **[b-course-patterns.md](b-course-patterns.md) §3**（对照时逐步跳步，确认可点几何在画面内）。

## 常见问题

- 文档有 MD、场景无点选体 → 补 PipelineIds + 模型或标 runtime-gap  
- Pack `targets` 与 JSON 不一致 → 先改 JSON，再 `sync_entity_pack_fields.py`  
- 仅改了 xlsx → 必须回写 entity，再 `build_sop_docs.py` / 各课 `build_*.py`  
- 机位对了但画面空 → [b-course-patterns.md](b-course-patterns.md) §3，再查 `concaveCue` / `beamCue`

## 冻结前

- [ ] `validate_all.py` 通过  
- [ ] md/xlsx 与 JSON 操作行数一致  
- [ ] 方案「不含」步骤未悄然加入可玩列表  