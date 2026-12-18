# 旋回破碎机年度检修（SOP-PXZ-ANNUAL）

本目录收纳 **年度主要机械检修** 全部课程资料：实体、阶段卷、导出脚本、策划参照与人读脚本表。

## 目录结构

```
旋回破碎机年度检修/
├── README.md、entity-sync.md
├── sop-course-entity-s01-s10.json
├── pxz-phase-quiz-seeds.json
├── export_entity_xlsx.py、ue_s01_s10_clips.py
├── sync_entity_pack_fields.py、sync_sop_xlsx_playable.py
├── sop-psz2000-annual-overhaul.md / .xlsx   # 全课策划参照
└── 旋回年度检修-S01-S10-课程脚本/          # build_sop_docs 产出 md/xlsx
```

## 常用命令（仓库根目录）

```powershell
cd d:\My\dsy\dzw-px
node scripts\sync-entity-pipeline.mjs
python docs\旋回破碎机年度检修\sync_entity_pack_fields.py
python docs\validate_all.py
python docs\build_sop_docs.py
```

课包：`web/src/data/pxzAnnualPack.ts`。定锥课见 [`../旋回破碎机定锥衬板更换/`](../旋回破碎机定锥衬板更换/)。新建课见 [`../_template-course/`](../_template-course/)。