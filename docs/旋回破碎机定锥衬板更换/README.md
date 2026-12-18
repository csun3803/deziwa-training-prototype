# 旋回破碎机定锥衬板更换（SOP-PXZ-CONCAVE）

本目录收纳 **旋回破碎机定锥衬板更换** 全部课程资料：实体、intake、阶段卷、导出脚本与人读脚本表。

**实现范围**：**S01–S16**（P01 现场开工 S01–S02；换板 S03–S16，对应原 5.7 S01–S14）。人读「操作类型」与原型五种 how 一致。

**过时目录**：`旋回破碎机定锥衬板更换-S01-S17-课程脚本/` 为合并初版 17 步快照，**不再导出更新**；对照与交付请用 `旋回破碎机定锥衬板更换-S01-S16-课程脚本/`。

合并脚本（仅需一次）：`python docs/旋回破碎机定锥衬板更换/build_concave_with_prep.py`（已合并后勿重复跑 entity，除非你已从 git 恢复旧 JSON）。

**模型/机位编号**：v2 `PXZ`+课码 `02`；**JW 单独**流水；**MD/GF/TG 共用**连续流水。改号、导出、Pack 同步见 [`entity-sync.md`](entity-sync.md)。

## 目录结构

```
旋回破碎机定锥衬板更换/
├── README.md、entity-sync.md
├── intake/00-手册摘录.md、01-资料范围.md
├── sop-course-entity-concave.json
├── pxz-concave-phase-quiz-seeds.json
├── export_concave_docs.py、ue_concave_clips.py
├── 旋回破碎机定锥衬板更换-课程脚本/                  # S14 版人读稿（归档，export 不再写入）
├── 旋回破碎机定锥衬板更换-S01-S16-课程脚本/        # 当前合订 md/xlsx（export_concave_docs.py）
├── 旋回破碎机定锥衬板更换-逻辑模型导入/            # 后端落库 JSON（export_concave_logical_model.py）
└── 旋回破碎机定锥衬板更换-S01-S17-课程脚本/        # 已过时（17 步初版快照，勿作真源）
```

## 常用命令（仓库根目录）

```powershell
cd d:\My\dsy\dzw-px
python docs\validate_all.py
python docs\build_sop_docs.py
```

课包：`web/src/data/pxzConcavePack.ts`。年度课见 [`../旋回破碎机年度检修/`](../旋回破碎机年度检修/)。新建课见 [`../_template-course/`](../_template-course/)。