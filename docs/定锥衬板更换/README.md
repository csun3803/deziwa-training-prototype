# 定锥衬板更换（SOP-PXZ-CONCAVE）

本目录收纳 **定锥衬板更换** 全部课程资料：实体、intake、阶段卷、导出脚本与人读脚本表。

**实现范围**：S01–S14 全部可玩（无 catalog 占位）。人读「操作类型」与原型五种 how 一致。

**模型/机位编号**：v2 `PXZ`+课码 `02`；**JW 单独**流水；**MD/GF/TG 共用**连续流水。改号、导出、Pack 同步见 [`entity-sync.md`](entity-sync.md)。

## 目录结构

```
定锥衬板更换/
├── README.md、entity-sync.md
├── intake/00-手册摘录.md、01-资料范围.md
├── sop-course-entity-concave.json
├── pxz-concave-phase-quiz-seeds.json
├── export_concave_docs.py、ue_concave_clips.py
└── 定锥衬板更换-课程脚本/                  # build_sop_docs 产出 md/xlsx
```

## 常用命令（仓库根目录）

```powershell
cd d:\My\dsy\dzw-px
python docs\validate_all.py
python docs\build_sop_docs.py
```

课包：`web/src/data/pxzConcavePack.ts`。年度课见 [`../旋回破碎机年度检修/`](../旋回破碎机年度检修/)。新建课见 [`../_template-course/`](../_template-course/)。