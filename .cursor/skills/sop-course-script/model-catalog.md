# 05-模型清单 · Web/UE 编号与出模分工

人读 **Excel 05-模型清单** 与 JSON `course.models` 共用本约定（**md 脚本文稿不写整表模型清单**，见 [deliverable-format.md](deliverable-format.md)）。导出逻辑见 `docs/旋回破碎机年度检修/export_entity_xlsx.py` 的 `build_model_catalog_rows`。

**编号怎么起名**：v2 格式 **`{族2}{设备3字母}{课码2}{流水3}`**（10 位，例 `MDPXZ02003`、`JWPXZ02001`）；族前缀 = MD/GF/TG/JW。**JW 单独**流水；**MD/GF/TG 共用**连续流水。台账 `docs/pipeline-id-registry.md`，说明 [model-id-naming.md](model-id-naming.md)。

## 目的

| 读者 | 用途 |
|---|---|
| **教研 / 脚本** | 核对课内**全部**场景与点选编号是否闭合 |
| **模型师** | 只交付「出模/场景绑定 = **模型师出模**」的行 |
| **UE** | 绑定类看 **sceneNote** + 场景说明，在壳体/腔体上挂碰撞、高亮或状态；**通信 id 与 Web 一致** |
| **Web / 程序** | 读 JSON / Pack `targets[].modelId`，不读 05 表 |

## 05 表列（六列）

| 列 | 内容 |
|---|---|
| 模型编号 | `MD*` / `GF*` / `TG*` / `JW*`（机位不在 05，在步骤 JSON `cameraId`） |
| 模型名称 | 与 `course.models[].label`、操作 `targets[].label` 一致 |
| **CAD物料编码** | 破碎站安装图纸 **G 号**（`docs/pxz-model-cad-rules.json` + `pxz_cad_material.py`）；名称已带 `G00612B` 等则直接提取。**手持 TG、脚手架/焊机/吊索等通用 GF、UE 热区** 填 `—`；可覆写 `course.models[].cadMaterialCode` |
| 作用或呈现效果 | `sceneNote`（或 `sceneDesc`）：须写清**三维要看到什么**（默认态 / 点后态）；磨损/脂层/油膜等为教学参考，落地由模型师与 UE 商定出模或场景效果。可选用 **`⟦…⟧`** 突出关键呈现词（导出见 `docs/pxz_effect_red.py`）；`clipNote` 不写 `⟦⟧` |
| 场景说明 | 导出时按操作链汇总步骤+操作名（点选 / 持工具 / 干扰 / 答对后出现）；可另写 `sceneExplain` 追加给模型师/UE 的出模范围、绑在哪件网格、与谁同模 |
| **出模/场景绑定** | `模型师出模` 或 `UE场景绑定（不单建网格）` |

**范围**：**学员操作过程**中出现在操作链或显露逻辑里的**全部 modelId**（正选、干扰、`requireToolId`、`onPass.revealModelIds` 等）。场景开发可另加**仅展示用**几何（腔体外壳、氛围等），通常无 pipeline 号、**不进 05**。人读 Excel 在 `00-说明` 与 **05 表首**有同样说明。

**三维显隐**：共用场景不得常显本课操作链未引用的点选件（其它课工装、隔离柜、腔内层等）。无编号的机身/地面可留。见 [reconcile-3d.md](reconcile-3d.md)。

04-操作、Pack、`PipelineIds` 与 05 使用**同一套 modelId**。

**04 与 05 对号**：见 [b-course-patterns.md](b-course-patterns.md) §2（勿从 04 正则抽 modelId）。

## JSON 真源

```json
{
  "modelId": "MDPXZ02044",
  "label": "腔内脚手架搭设位",
  "ueAsset": false,
  "sceneNote": "点选热区。UE 在腔底/壳体内表面绑碰撞与高亮（modelId=MDPXZ02044），点后 GFPXZ02050 脚手架出现；模型师不单独出该热区网格。"
}
```

| 字段 | 含义 |
|---|---|
| `course.models[]` | 课内模型目录；**出模件与绑定类均可列入** |
| `ueAsset: false` | 05 标 **UE场景绑定**；模型师**不**单独建该编号网格 |
| 省略 `ueAsset` 或为 `true` | 05 标 **模型师出模**（默认） |
| `sceneNote` | 写入 05「作用或呈现效果」；绑定类**必填** UE 绑定说明 |

操作里仅出现、未写入 `course.models` 的 id：导出时仍会进 05（`INCLUDE_USAGE_EXTRAS`），绑定列默认 UE 场景绑定，效果列可用导出默认话术；**应在阶段 A 补全 `course.models` 与 sceneNote**，避免清单缺说明。

`conventions.modelCatalog` 可写一句课级摘要，与本文一致。

## 模型师出模 vs UE 场景绑定

| 类型 | 示例 | 模型师 | UE |
|---|---|---|---|
| **模型师出模** | 衬板块、吊耳、TGPXZ02047 填料件、脚手架 GFPXZ02050 | 建网格交给 UE | 挂资产、播 clip |
| **UE 场景绑定** | 搭设位 MDPXZ02044、接缝区 MDPXZ02048、观察口 MDPXZ02051、环衬板下口 MDPXZ02044、内腔清洁 MDPXZ02048 | 不单独建该 id 的件 | 在已有几何上绑碰撞/高亮/空碰撞体；点击回传 **modelId** |
| **部件外层污垢/润滑脂** | 吊环螺栓、轴套、横梁钢套等清脂 OP | **不单建**「周围润滑脂」MD；`sceneNote` 用 **`⟦…⟧`** | 脂层做在父件外层；点选后 UE 隐藏脂层/调参 |
| **涂油 / 油膜** | 下轴颈 S29、铜套内孔等 | **不单建**润滑油膜 MD | 清洁后为金属面；涂油 OP 后在父件上 **显露⟦油膜⟧**（材质或薄层），与 `clipNote` 一致 |
| **工况/显露** | Q00 后横梁已吊离 MDPXZ02044、主轴已吊出 MDPXZ02044 | 通常不单建 | 场景状态/空位示意；可能非点选 |

绑定类**仍需 modelId**：Web `handlePick` / `applyPackPick` 与 UE 点选回调只对 **modelId** 判分。

## Agent 阶段 A 必做

1. 凡操作链出现的 modelId，在 `course.models` 有条目或确认由导出补行后立即补 JSON。
2. 热区/逻辑体：`ueAsset: false` + **sceneNote 写 UE 绑定方式**（绑在哪、点后播什么、与哪件出模件联动）。
3. 跑 `build_sop_docs.py`，检查 05 行数覆盖 `validate_pack_entity` 中的 targets。
4. 阶段 B/C 对照 [reconcile-3d.md](reconcile-3d.md)：绑定类在 UE 可点且回传 id 正确。

## 与旧口径的差异（勿混）

- **不再**把 05 仅定义为「模型师清单、热区只写在 04」。
- 04 仍写每步正选/干扰；05 是**全课 id 总表 + 出模分工**。
- `三大机零件确认表.xlsx` **仍不是**真源（见 [intake-handbook.md](intake-handbook.md)）。

## 相关

- 表结构：[deliverable-format.md](deliverable-format.md)
- 三维对照：[reconcile-3d.md](reconcile-3d.md)
- 点选设计：[op-design.md](op-design.md)