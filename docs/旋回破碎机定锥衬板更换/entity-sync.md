# 定锥衬板 · 实体与人读文档同步

## 真源与 Web

| 内容 | 路径 |
|---|---|
| 课程实体 | `sop-course-entity-concave.json` ↔ `web/src/data/pxzConcavePack.ts` |
| 阶段随堂测 | `pxz-concave-phase-quiz-seeds.json` ↔ `web/src/data/pxzConcavePhaseQuizzes.ts` |
| 编号主数据 | `web/src/data/pxzConcavePipelineIds.ts`（须与 entity `models` / `cameras` 一致） |

生成脚本：`build_concave_with_prep.py`（裁切三步 + 原课合并，仅一次）、`_gen_concave_entity.py`（改结构后跑写 JSON）、`_gen_concave_pack.py`（由 JSON 写 Pack）、`_gen_concave_phase_quizzes.py`（阶段卷 → `pxzConcavePhaseQuizzes.ts`）。

## 模型 / 机位编号 v2（定锥 CC=02）

格式：`{JW\|MD\|GF\|TG}PXZ02{流水3}`。规范见 `.cursor/skills/sop-course-script/model-id-naming.md`。

- **JW**：机位单独流水 `001` 起（按步骤首次出现）。
- **MD / GF / TG**：**共用一套**连续流水 `001…N`（按步骤混排，全课三位流水不重复）。
- 改号后对照：`concave-id-step-order-map.json`；逻辑真源 `concave_id_v2.py`。

```powershell
cd d:\My\dsy\dzw-px\docs/旋回破碎机定锥衬板更换
python renumber_concave_ids.py
python _gen_concave_pipeline_ids.py
```

```powershell
cd d:\My\dsy\dzw-px
python docs\validate_all.py
python docs/旋回破碎机定锥衬板更换\_gen_concave_pack.py
python docs/旋回破碎机定锥衬板更换\export_concave_docs.py
```

人读产出（**S01–S16**，不写回 S14 目录）：`旋回破碎机定锥衬板更换-S01-S16-课程脚本/旋回破碎机定锥衬板更换-课程脚本文稿-S01-S16.md`、`…/旋回破碎机定锥衬板更换-课程脚本表-S01-S16.xlsx`。原 S14 版归档见 `旋回破碎机定锥衬板更换-课程脚本/`。`旋回破碎机定锥衬板更换-S01-S17-课程脚本/` 为过时 17 步快照，不再更新。

**后端落库（P0）**：`旋回破碎机定锥衬板更换-逻辑模型导入/pxz-concave-logical-model.json`（仅此一份 JSON）。由 entity 导出，字段与《逻辑模型》§2 对齐；勿从 xlsx 转。命令：`python docs/旋回破碎机定锥衬板更换\export_concave_logical_model.py`；Schema 见 `docs/schemas/sim-training-logical-model-1.0.schema.json`。

全球台账：`docs/pipeline-id-registry.md`。