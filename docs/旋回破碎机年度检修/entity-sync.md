# S01–S10 实体与人读文档同步

真源：`旋回破碎机年度检修/sop-course-entity-s01-s10.json`（须与 `web/src/data/pxzAnnualPack.ts` 一致）；阶段随堂测选项另见本目录 `pxz-phase-quiz-seeds.json`（须与 `web/src/data/pxzPhaseQuizzes.ts` 一致）。步骤可选字段 `manualRef`（手册章节）仅写入人读 md/xlsx，不参与课包校验。

**编号 v2（CC=01）**：`JW` 单独流水；`MD/GF/TG` 共用连续流水。重排见 `docs/pxz_course_id_v2.py`、`renumber_annual_ids.py`，对照 `annual-id-step-order-map.json`。

```powershell
cd d:\My\dsy\dzw-px\docs\旋回破碎机年度检修
python renumber_annual_ids.py
python _gen_annual_pipeline_ids.py
```

```powershell
cd d:\My\dsy\dzw-px
python docs\旋回破碎机年度检修\sync_entity_pack_fields.py
python docs\validate_all.py
python docs\build_sop_docs.py
```

产出目录（**本课程文件夹内**）：`旋回年度检修-S01-S10-课程脚本/旋回年度检修-S01-S10-课程脚本文稿.md`、`…/旋回年度检修-S01-S10-课程脚本表.xlsx`。机位：md **UE填写**；xlsx **00-说明**。`sop-psz2000-annual-overhaul.*` 为全课策划参照。