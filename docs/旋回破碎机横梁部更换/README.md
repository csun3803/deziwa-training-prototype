# 旋回破碎机横梁部更换（SOP-PXZ-BEAM）

本目录收纳 **旋回破碎机横梁部更换** 课程资料：实体、intake、阶段卷、导出脚本与人读脚本表。

**实现范围**：**S01–S26**（P01 现场开工 S01–S02；5.2 全章 S03–S26；臂衬拆/装 S15+S16）。人读「操作类型」与原型五种 how 一致。

**编号**：课码 **CC=03**。与 **定锥课已用号** 复用（开工件、吊索 `GFPXZ02040`、焊机 `GFPXZ02039`）；定锥没有的件（含顶升 G00612B）走 `MDPXZ03xxx` / `GFPXZ03xxx` / `TGPXZ03xxx`。**不**新占年度专有号。JSON **不预填** 操作 `cameraId` / `clipId`。

课程 id **`pxz-beam`**。仿真 `/sim/pxz-beam`；管理端/学员端已挂课（与进三维同步）。年度课不作为本课依赖。

## 目录结构

```
旋回破碎机横梁部更换/
├── README.md、entity-sync.md
├── intake/00-手册摘录.md、01-资料范围.md
├── sop-course-entity-beam.json
├── pxz-beam-phase-quiz-seeds.json
├── _gen_beam_*.py、build_beam.py、export_beam_docs.py
└── 旋回破碎机横梁部更换-S01-S26-课程脚本/
```

## 常用命令（仓库根目录）

```powershell
cd d:\My\dsy\dzw-px
python docs/旋回破碎机横梁部更换\build_beam.py
python docs\validate_all.py
python docs\build_sop_docs.py
```

课包：`web/src/data/pxzBeamPack.ts`。定锥见 [`../旋回破碎机定锥衬板更换/`](../旋回破碎机定锥衬板更换/)。
