# SOP 课程脚本 · 参考

## 输入 vs 仓库内文档

| 角色 | 路径 |
|---|---|
| **输入（手册）** | `D:\My\袋鼠云\迪兹瓦\迪兹瓦数字孪生工厂系列\场景4-孪生三维仿真培训平台\破碎站SOP相关\*.docx` 等 |
| 抽取缓存（建议） | `docs/<课程目录>/intake/00-手册摘录.md`（例：`docs/定锥衬板更换/intake/`） |
| 实体真源 | `docs/旋回破碎机年度检修/sop-course-entity-s01-s10.json` |
| 课包 | `web/src/data/pxzAnnualPack.ts` |
| **产出（完整脚本）** | `docs/<课程名>/<批次>-课程脚本/`（年度：`docs/旋回破碎机年度检修/旋回年度检修-S01-S10-课程脚本/`） |
| 策划长稿（衍生，非输入） | `docs/旋回破碎机年度检修/sop-psz2000-annual-overhaul.md` |

## 层次结构

```
course
└── phases[]
    └── steps[]
        └── operations[]
```

## 场景操作 · 五种 how（主口径）

与管理端新建下拉 `SIM_HOW`（`web/src/lib/course-editor.ts`）一致。**脚本设计以这五类组合工序为主**：

| 课包 how（= 人读「操作类型」= 原型下拉） | JSON | 要点 |
|---|---|---|
| **场景点选** | `action` + `pick` | 单次点热点；可挂 `bindFlag`（如 `listGen`）、`diagnosisList` + `diagnosisDwellSec`（诊断清单，仍属场景点选） |
| **场景多选题** | `question` + `scene_select` | 乱序点齐全部 `targets`；`distractors` 可选；常配**本操作** `checkList`。有顺序要求拆操作链多步。**新写用此名**；存量 how「场景点选题」为别名 |
| **拿起工具** | `action` + `hold_tool` | 点场景工具台；右栏「当前持有」只读 |
| **持工具点选** | `action` + `use_tool` | `requireToolId` 未满足则拦截 |
| **浮层单选** | `question` + `choice`（或 `judge`） | 步骤内浮层单选题；可 `examVeto` / `quizId` |

人读 md/xlsx **禁止**再列「类型」「做法」两栏（勿把 `kind` 与 how 拆开）。详见 [op-design.md](op-design.md)、[deliverable-format.md](deliverable-format.md)。

**禁止**：`action` + `pick` 且多 `targets`（多点齐一律用 **场景多选题** / `scene_select`）。

诊断清单：**场景点选** + `bindFlag=listGen` / `diagnosisList`（见 `pxz-annual` S10），不设「浮层确认」操作类型。

实现对照：`web/src/lib/op-how-map.ts`、`docs/sop-course-entity-*.json` → `conventions.howPackMapping`。

### `checkList`（点选清单）

仅用于 **场景多选题** **操作**（`CourseSimOp.checkList`）：右栏展示须点齐的正选 `targets`。`demo: named` 预列逐项名称；`practice`（练习与考核共用）多为 `progress`，点一项清单出现一项。标题用全课 `checkListTitleDefault`。详见 [training-modes.md](training-modes.md)。

### 扩展字段（须先入总体方案、请你确认）

在五种 how 之上组合下列能力时，**须在 0b 方案中列出并等你确认**，不得悄悄新增：

| 字段 / 能力 | 典型用途 |
|---|---|
| `unlockQuizId` + `onPass.revealModelIds` | 浮层答对后再显露点选体（如 S02 Q16） |
| `sceneReveal` / `sceneProps` | 工装托盘、停机确认层等 |
| `checkList` | 场景多选题操作：演示 named / 练习·考核 progress |
| `distractors` | 场景多选题干扰项 |
| `diagnosisList` / `diagnosisDwellSec` / `bindFlag: listGen` | 生成诊断清单（S10） |
| `veto`（布尔）/ 课包 `examVeto` | 是否否决题；无编码 |
| `clipId` / `animationId` | UE 动画绑定 |

**第六种 how** 或上表以外的 **新 JSON 字段 / 新 Web 交互类型**：必须先与你确认，再写入方案与实体。

## 05-模型清单与 modelId

课内 **Web ↔ UE** 点选、干扰、持工具、答对后显露，统一用 **`modelId`**（MD/GF/TG）。机位用 **`cameraId`**（JW 单独流水，与 MD/GF/TG 共用池无关）。**平台级不撞号**：新课 `{MD|GF|TG|JW}{DEV3}{CC2}{NNN3}`（10 位，例 `MDPXZ02003`），见 [model-id-naming.md](model-id-naming.md) 与 `docs/pipeline-id-registry.md`。人读 05 表列**全部** modelId，并用 **出模/场景绑定** 区分模型师网格 vs UE 热区绑定。JSON：`course.models[]`，绑定类设 `ueAsset: false`，`sceneNote` 写明 UE 如何在场景中体现。完整口径 [model-catalog.md](model-catalog.md)。

## 常用操作字段

见仓库 `conventions`（`sop-course-entity-*.json`）。程序字段以 JSON 为准；人读 xlsx 无中英对照表。`onPass` 在人读表 **补充** 列，无独立三列。

**`clipNote`（动画说明）**：写「点什么 → 场景发生什么」；禁止「××完成确认」概括。`guide` 给学员点哪里。完整口径 [op-design.md](op-design.md) §4。

## 脚本索引

| 脚本 | 作用 |
|---|---|
| `scripts/sync-entity-pipeline.mjs` | 语义 ID → JW/MD/GF/TG |
| `docs/sync_entity_pack_fields.py` | 课包 → 回填 JSON |
| `docs/validate_all.py` | how + 模型/机位 |
| `docs/build_sop_docs.py` | md + xlsx |

## 校验失败速查

| 报错 | 处理 |
|---|---|
| how 不一致 | 对齐 JSON 与 Pack 逐步 |
| OP 条数不等 | 同一 step 操作数量对齐 |
| modelId 不匹配 | 改 Pack 后 sync 或手改 JSON |

## 新课替换常量

`validate_op_how.py`、`validate_pack_entity.py`、`export_entity_xlsx.py` 中 JSON/Pack/产出目录名。