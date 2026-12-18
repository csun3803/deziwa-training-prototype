# 旋回破碎机定锥衬板更换 · 逻辑模型落库导出

与 [`docs/产品设计_仿真培训/01_逻辑模型/逻辑模型_仿真培训_v0.01_20261207.md`](../../产品设计_仿真培训/01_逻辑模型/逻辑模型_仿真培训_v0.01_20261207.md) **§2** 表名、字段名对齐，供后端 **直接映射 INSERT**，无需再剥 Excel 冗余列。

| 文件 | 用途 |
|:---|:---|
| `pxz-concave-logical-model.json` | 落库主包：`tables.@课程` … `@课包资料` |
| `csv/*.csv` | 可选：按表拆开的 UTF-8 BOM，复杂列（正选对象、题目）为 JSON 字符串 |

JSON Schema：[`docs/schemas/sim-training-logical-model-1.0.schema.json`](../../schemas/sim-training-logical-model-1.0.schema.json)。

**真源**：`sop-course-entity-concave.json` + `pxz-concave-phase-quiz-seeds.json`（**不是**课程脚本 xlsx）。手册位置、onPass、步骤 sceneProps 等**不进**本 JSON；三维/演示侧继续用 entity 或 Web 课包。

## 重新生成

```powershell
cd d:\My\dsy\dzw-px
python docs/旋回破碎机定锥衬板更换\export_concave_logical_model.py
```

改 entity 后请先 `python docs\validate_all.py`，再导出（导出结束会自动校验落库包）。

```powershell
python docs\validate_logical_model_import.py --default-courses
```

## 与 Excel 的差异（刻意省略）

- 无 `00-说明`、`07-三种模式`、操作行的「动画说明」「补充」「考核否决」展示列。
- 无独立「选择题」重复表；浮层题只在 `@操作`（类型=浮层单选）。
- **机位清单**在 `@课程机位`（Excel 无此 sheet）。
- **手册位置、步骤演示动画、答对后显模型** 等不导出；逻辑模型 `@步骤` 仅保留业务字段。

## 开发落库顺序建议

1. `@课程` → `@课程机位`、`@课程模型`
2. `@课包`
3. `@阶段` → `@步骤` → `@操作`
4. `@随堂测`

首包默认：`课程ID=pxz-concave`，`课包ID=pxz-concave-v01`，`状态=草稿`；发布前由课程管理改版本与状态。