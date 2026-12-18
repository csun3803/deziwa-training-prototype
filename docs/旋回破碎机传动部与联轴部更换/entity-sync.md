# entity ↔ Pack 同步（pxz-drive）

- 真源：`sop-course-entity-drive.json`
- 生成：`python build_drive.py`
- 校验：`python docs/validate_all.py`
- Pipeline：`web/src/data/pxzDrivePipelineIds.ts`（`_gen_drive_pipeline_ids.py`）

复用号：年度开工停机/标牌/许可/PPE（S01 仅 `MDPXZ01011`/`MDPXZ01012` 停确认，不含给料点选）、`GFPXZ02040` 吊索、`GFPXZ03002` 扭矩、`GFPXZ04003` 远红外毯、`MDPXZ03021` 垫木等。  
新课专用：`MD/GF/TG` **共用** `…PXZ05xxx` 连续流水（按步骤首次出现）；JW `JWPXZ05001`… 单独池。