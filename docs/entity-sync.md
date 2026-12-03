# S01–S10 实体与人读文档同步

真源：`sop-course-entity-s01-s10.json`（须与 `web/src/data/pxzAnnualPack.ts` 一致）；阶段随堂测选项另见 `pxz-phase-quiz-seeds.json`（须与 `web/src/data/pxzPhaseQuizzes.ts` 一致）。步骤可选字段 `manualRef`（手册章节）仅写入人读 md/xlsx，不参与课包校验。

```powershell
cd d:\My\dsy\dzw-px
node scripts\sync-entity-pipeline.mjs
python docs\sync_entity_pack_fields.py
python docs\validate_pack_entity.py
python docs\build_sop_docs.py
```

产出（仅子目录，**不在 `docs/` 根目录存副本**）：`旋回年度检修-S01-S10-课程脚本/旋回年度检修-S01-S10-课程脚本文稿.md`、`…/旋回年度检修-S01-S10-课程脚本表.xlsx`（**默认机位 / 机位列留空**，由 UE 填写；Web 仍读 JSON `cameraId`）。