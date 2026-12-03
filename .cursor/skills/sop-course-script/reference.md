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

## JSON 操作类型 ↔ 课包 how

| 课包 how | JSON |
|---|---|
| 场景多选题 | `question` + `scene_select` + `all_any_order` |
| 浮层单选 | `question` + `choice` |
| 场景点选 | `action` + `pick` + `single` |
| 拿起工具 | `action` + `hold_tool` + `single` |
| 持工具点选 | `action` + `use_tool` + `single` |

实现对照：`web/src/lib/op-how-map.ts`。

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