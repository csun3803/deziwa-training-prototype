# 生成后自查

生成脚本文件后，Agent 必须在同一轮对话输出 **《自查报告》**（简要即可），并执行能自动跑的项目。

## 一、自动校验（必跑）

```powershell
cd d:\My\dsy\dzw-px
python docs\validate_all.py
python docs\build_sop_docs.py
```

- `validate_all` 非 0：**不得**声称交付完成；先修再报。
- `build_sop_docs` 失败：修 `export_entity_xlsx.py` / JSON 后再跑。

## 二、与总体方案对照

| 检查项 | 通过标准 |
|---|---|
| 范围 | 方案「包含」的工序在 steps 中均有映射；「不含」无对应步骤 |
| 步数 | S 数量与方案一致或说明偏差原因 |
| 阶段测 | 方案写的阶段卷已挂 `phases[].quizzes`；题面符合 [training-modes.md](training-modes.md) 出题口径（复习已出现内容、正确项无新知识点、非浮层原题拷贝） |
| 模型细度 | 未在方案中承诺的对象未擅自增加 MD；承诺的对象已建 label/modelId |
| 05-模型清单 | 操作链出现的 modelId 均在 **xlsx 05**；出模/绑定列正确；`ueAsset:false` 热区有 sceneNote；见 [model-catalog.md](model-catalog.md) |
| md 脚本文稿 | **无** `## 模型清单` 整表（模型台账只在 05；操作块内 modelId 列保留） |
| 编号台账 | 新课已在 registry 占 **DEV + 数字课码**；全局无撞号；JW 单独流水、MD/GF/TG **共用**连续 001…N；见 [model-id-naming.md](model-id-naming.md) |
| 课程 ID | 与方案一致 |
| 交互策略 | 方案选的 A/B/C 与 op 分工一致（B 课）；五种 how + 已确认的扩展字段均已落地 |
| 三模式 | 与 [training-modes.md](training-modes.md) 一致（机位跟步、阶段卷仅 demo、否决题、checkList、顶栏/右栏） |
| B 课入口 | 第一步工况与方案「入口」一致（如主轴已吊出） |
| 分层压缩 | 若方案写首层完整+余层合并，JSON 未擅自每层复制满 OP |

## 三、与输入手册对照（严格基于输入）

对 **每一步** 抽样或全表：

| 检查项 | 通过标准 |
|---|---|
| 出处 | `manualRef` 或自查表能指向手册章节/表号；无出处的内容标为违规 |
| 顺序 | 强制顺序与手册一致；合并步在方案中已说明 |
| 风险 | `risk` 来自手册警示或规程，非臆造 |
| 工装/零件 | targets 名称与手册表一致（允许简称但不可换物） |
| 浮层题 | 题干/选项/正确答案可追溯到手册条文；无依据则标「待确认」不得标为已定稿 |
| 否决 | `veto` 与方案中的关键安全一致 |

**禁止**：用通用维修常识填补手册空白；空白须在方案「待决」中出现过。

## 四、双真源一致

- JSON 与 Pack：逐步 `how`、OP 条数、`id` 一致（`validate_op_how` 已覆盖大部分）
- targets/modelId：Pack 与 JSON 一致（`validate_pack_entity`）
- 人读 md 操作表行数 = JSON operations 条数

## 五、文案与平台约定

- [ ] `guide` / `prompt` / `stem` 符合 `learnerCopy`（无「本课」「本步」）
- [ ] `clipNote` 写「点什么 → 场景发生什么」，无「××完成确认」概括（[op-design.md](op-design.md)）
- [ ] 人读操作表只有「操作类型」五选一，无「类型+做法」
- [ ] 无「完工确认 / 拆清确认 / 假标牌」场景点选；同物体未连点两次
- [ ] 操作链仅五种 how；诊断清单走场景点选 listGen，无 question/confirm

## 六、运行时欠项提醒

读 `docs/runtime-config-gap.md`，在本次交付范围涉及的步骤注明：

- 仍依赖 `pxzAnnual.ts` 硬编码的部分
- 需 UE 先做的动画/资产

## 自查报告格式（对话输出）

```markdown
## 自查报告 · [课程名]

**校验**：validate_all [通过/失败：…]；build_sop_docs [通过/失败]

**方案对照**：[通过项 / 偏差 N 条列举]

**手册溯源**：抽检 Sxx…；无出处字段：[无 / 列表]

**待确认遗留**：[列表]

**建议下一步**：[评审点 / UE 对表 / 用户试玩]
```