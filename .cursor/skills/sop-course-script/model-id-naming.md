# 模型编号命名规范（多设备 · 多课程）v2

适用：约 **20 套设备**、每套 **5～10+ 门** 课。与 [model-catalog.md](model-catalog.md)、`targets[].modelId`、UE 点选、05 模型清单 **同一 id**。

---

## 「族前缀」是什么？

**族前缀** = 编号最前面 **2 个字母**，表示这东西在实训里 **扮演什么角色**（四类，固定四种）：

| 族前缀 | 英文含义 | 中文说法 | 典型内容 |
|---|---|---|---|
| **MD** | **M**odel / scene object | **场景模型** | 零件、衬板、积料、热区、干扰体、工况示意（含 `ueAsset:false` 绑定体） |
| **GF** | **G**eneral **F**ixture | **场景工装** | 脚手架、焊机、吊车、工具台（放在场景里、非拿在手上） |
| **TG** | **T**ool in hand | **手持工具** | 扳手、喷枪、撬杠（点工具台后「当前持有」） |
| **JW** | 机位（平台沿用 **J**iew / 视点名缩写） | **机位** | 相机预设，切步用 `cameraId` |

**不是**设备号，**不是**课名；设备与课写在后面几段。  
例：`MDPXZ02003` → **场景模型** · 设备 PXZ · **第 02 门课** · 本课 MD 流水 **003**（001 起）。

---

## 编号格式（新课推荐 · v2）

**全程大写字母+数字，无横杠**（方便 UE / JSON / Excel）：

```text
{族2}{设备3}{课码2}{流水3}
 │    │     │      └── 课内流水 001–999（JW 单独；MD/GF/TG **共用**连续号）
 │    │     └───────── 课程码 CC：数字 01–99（台账登记）
 │    └─────────────── 设备码 DEV：3 位英文字母（如 PXZ）
 └──────────────────── MD | GF | TG | JW
```

**总长 10 字符**。

### 示例（读懂一串号）

| 编号 | 读法 |
|---|---|
| `MDPXZ01001` | 场景模型 · PXZ · **01 号课**（年度）· 本课 MD 流水 001 |
| `MDPXZ02003` | 场景模型 · PXZ · **02 号课**（定锥）· 本课 MD 流水 003 |
| `JWPXZ02002` | 机位 · PXZ · 02 号课 · JW 池流水 002 |
| `GFPXZ02005` | 场景工装 · 与 MD 共用流水（上一件若为 `MDPXZ02004`） |
| `GFPXZ99001` | 场景工装 · PXZ · **99 共用池**（可选）· 第 1 号 |
| `TGPXZ01012` | 手持工具 · PXZ · 01 号课 · 流水 012 |

### 设备码 DEV（3 位英文）

- 在 **`docs/pipeline-id-registry.md`** 登记：**全大写**，建议用手册/现场已有缩写（`PXZ` 旋回、`BEL` 皮带、`SCR` 筛分…）。
- **20 台设备 = 20 个独立三字码**，不与别厂设备混用。
- 不用纯数字设备号（旧版 `01` 仅作台账排序，**不写入 modelId**）。

### 课程码 CC（2 位数字 · 冗余 99 门/设备）

**本项目统一纯数字课码 `01`–`99`**（在 `docs/pipeline-id-registry.md` 登记）：

| CC | 示例课 | 说明 |
|---|---|---|
| `01` | `pxz-annual` | 设备上第 1 门课；S01–S10 已用 `MDPXZ01xxx` / `JWPXZ01xxx` |
| `02` | `pxz-concave` | 第 2 门课；已定锥全量 v2 `MDPXZ02xxx` |
| `03`… | 部件专课 | 按台账顺序递增 |
| `99` | 共用池（可选） | 设备级 GF/TG 复用，如 `GFPXZ99001` |

`MDPXZ01001` = PXZ · **01 号课** · 本族流水 001。课名、手册章节不进编号，只进台账与 `courseId`。

### 课内流水（3 位）

- **JW（机位）**：单独从 **001** 起，按步骤首次出现递增（`JWPXZ02001`…）。
- **MD + GF + TG**：**共用一套**连续流水 **001…N**，按步骤首次出现依次编号（不出现两个不同 id 同三位流水）；族前缀仍随角色（例：`MDPXZ02001` → `GFPXZ02002` → `TGPXZ02003`）。
- `JWPXZ02001` 与 `MDPXZ02001` 可并存（JW 池与模型池独立）。
- 分配顺序：阶段 → 步骤 → 操作；定锥见 `docs/旋回破碎机定锥衬板更换/concave_id_v2.py`。
- 可选分段（写在课 `PipelineIds.ts` 顶注释即可）：

| 流水段 | 建议 |
|---|---|
| 001–099 | 热区、`ueAsset:false`、工况显露 |
| 100–699 | 模型师出模件、分层代表块 |
| 700–899 | 干扰项（也可与正选混排，不强制） |
| 900–999 | 一次性态、积料、演示专用 |

---

## 容量（是否够用）

单设备、单门课：**999** 个课内码（含 MD+GF+TG+JW 合计）。  
典型专课几十个 id，仍远小于 999。  
单设备 **99 门课**（CC 两位）× 999 ≈ 空间充足。

---

## 全局台账（必建）

`docs/pipeline-id-registry.md`：

1. **设备表**：`DEV` 三字码、中文名、场景备注  
2. **课程表**：`DEV` + `CC` + `courseId` + 课名  
3. **共用表**（可选）：`DEV` + `CC=99` + 共用工装 id  

**新开课**：先占 `DEV+CC` → 再分配 `001…` → 再写 entity / Pack / 05 表。

模板：`docs/_template-course/pipeline-id-registry.template.md`。

---

## 与 clipId、courseId

| 字段 | 作用 | 示例 |
|---|---|---|
| `modelId` / `cameraId` | 本规范 | `MDPXZ02003` |
| `course.id` / Web `courseId` | 课标识（slug） | `SOP-PXZ-CONCAVE`、`pxz-concave` |
| `clipId` | 动画资源 | `clip.pxz-concave.s12.op2` |

Web 判分在**当前课包**内用 `modelId`；平台仍要求 **全局不撞号**（UE 资产标签、日志、共用场景）。

---

## 迁号流程（阶段 A/C，与 Excel 05 一致）

1. 在 `docs/pipeline-id-registry.md` 占 **DEV + CC**。  
2. 写满 `sop-course-entity-*.json` 后，按步骤顺序重排（**JW 单独**；**MD/GF/TG 共用**流水）：  
   - 共用逻辑：`docs/pxz_course_id_v2.py`  
   - 定锥：`docs/旋回破碎机定锥衬板更换/renumber_concave_ids.py`  
   - 年度 S01–S10：`docs/旋回破碎机年度检修/renumber_annual_ids.py`  
3. 生成 `*PipelineIds.ts`（**勿手改**）：`_gen_concave_pipeline_ids.py` / `_gen_annual_pipeline_ids.py`。  
4. `validate_all` + `build_sop_docs`（05 模型清单与 JSON 同步）。  
5. 对照表：各课目录下 `*-id-step-order-map.json`。

**勿用** `scripts/sync-entity-pipeline.mjs` 给**新课**编号：那是早期把语义名（如 `cam.tools`）映射到遗留 `JW001` 的脚本，与 v2 规则无关；年度已迁 v2 后仅作历史参考。

---

## 现网遗留（可不迁）

| 课 | 旧编号 | v2（数字课码） |
|---|---|---|
| `pxz-annual` | `MD001`… / `JW001`… | **S01–S10 已迁** `MDPXZ01xxx`、`JWPXZ01xxx`（对照 `annual-id-step-order-map.json`） |
| `pxz-concave` | `MD101`… | **已迁**：`JWPXZ02001`–`004`；`MD/GF/TG` **共用**流水 `001…`（对照 `docs/旋回破碎机定锥衬板更换/concave-id-step-order-map.json`） |

新课、新设备 **只用 v2**。迁移时整课替换并更新 UE 资产标签。

旧草案 `MD01103`（数字设备+单数字课槽）**作废**，以 **v2** 为准。

---

## 校验与实现

- `modelId` 目前无严格正则，**10 位大写字母数字**可直接用。
- 机位提取若仍写 `JW\d{3}`，扩展为兼容 v2：`^(MD|GF|TG|JW)PXZ\d{5}$`（与遗留三位号并存）。
- 新课在 PipelineIds / JSON **只写 v2 十位全码**。

---

## 检查清单

- [ ] `DEV` 三字码、`CC` 已在 registry 登记  
- [ ] 全平台 grep `modelId`，**10 位全码**无与他课重复  
- [ ] JW 机位池 001…N 连续；MD/GF/TG 共用流水 001…N、全课三位数不重复  
- [ ] 05 表齐全；绑定类 `ueAsset:false` + sceneNote  
- [ ] 多课共用只通过 `GFPXZ99xxx` / `TGPXZ99xxx`（CC=99）或台账约定  

---

## 相关

- [model-catalog.md](model-catalog.md) — 05 表、出模/绑定  
- [course-archetypes.md](course-archetypes.md) — A/B 课与专课粒度  