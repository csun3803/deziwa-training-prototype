# SOP 课程脚本 · 参考

## 输入 vs 仓库内文档

| 角色 | 路径 |
|---|---|
| **输入（手册）** | `D:\My\袋鼠云\迪兹瓦\迪兹瓦数字孪生工厂系列\场景4-孪生三维仿真培训平台\破碎站SOP相关\*.docx` 等 |
| 抽取缓存（建议） | `docs/intake/<课程>/00-手册摘录.md` |
| 实体真源 | `docs/sop-course-entity-s01-s10.json` |
| 课包 | `web/src/data/pxzAnnualPack.ts` |
| **产出（完整脚本）** | `docs/旋回年度检修-S01-S10-课程脚本/` |
| 策划长稿（衍生，非输入） | `docs/sop-psz2000-annual-overhaul.md` |

## 层次结构

```
course
└── phases[]
    └── steps[]
        └── operations[]
```

## 场景操作 · 五种 how（主口径）

与管理端新建下拉 `SIM_HOW`（`web/src/lib/course-editor.ts`）一致。**脚本设计以这五类组合工序为主**：

| 课包 how | JSON | 要点 |
|---|---|---|
| **场景点选** | `action` + `pick` + `single` | 单次点热点；可挂 `bindFlag`（如 `listGen`）、`diagnosisList` + `diagnosisDwellSec`（诊断清单，仍属场景点选） |
| **场景多选题** | `question` + `scene_select` + `all_any_order` | 乱序点齐；`targets` / `distractors`；常配步骤 `checkList` |
| **拿起工具** | `action` + `hold_tool` + `single` | 点场景工具台；右栏「当前持有」只读 |
| **持工具点选** | `action` + `use_tool` + `single` | `requireToolId` 未满足则拦截 |
| **浮层单选** | `question` + `choice`（或 `judge`） | 步骤内闸门题；可 `veto` / `quizId` |

**禁止**：`action` + `pick` + `all_any_order`（多点齐一律用 **场景多选题**）。

**存量**：课包 how「浮层确认」仅旧数据；管理端新建**不可用**。新步诊断清单用 **场景点选 + listGen/diagnosisList**（见 `pxz-annual` S10），不新建「浮层确认」步。

实现对照：`web/src/lib/op-how-map.ts`、`docs/sop-course-entity-*.json` → `conventions.howPackMapping`。

### 扩展字段（须先入总体方案、请你确认）

在五种 how 之上组合下列能力时，**须在 0b 方案中列出并等你确认**，不得悄悄新增：

| 字段 / 能力 | 典型用途 |
|---|---|
| `unlockQuizId` + `onPass.revealModelIds` | 浮层答对后再显露点选体（如 S02 Q16） |
| `sceneReveal` / `sceneProps` | 工装托盘、停机确认层等 |
| `checkList` | 演示 named / 练习·考核 progress |
| `distractors` | 场景多选题干扰项 |
| `diagnosisList` / `diagnosisDwellSec` / `bindFlag: listGen` | 生成诊断清单（S10） |
| `veto` / 课包 `examVeto` | 考核一票否决关联 |
| `clipId` / `animationId` | UE 动画绑定 |

**第六种 how** 或上表以外的 **新 JSON 字段 / 新 Web 交互类型**：必须先与你确认，再写入方案与实体。

## 常用操作字段

见仓库 `conventions`（`sop-course-entity-*.json`）与 `export_entity_xlsx.FIELD_MAP`。`onPass` 在人读表 **补充** 列，无独立三列。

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