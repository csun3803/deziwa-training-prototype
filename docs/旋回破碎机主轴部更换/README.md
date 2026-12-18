# 旋回破碎机主轴部（SOP-PXZ-SHAFT）

本目录收纳 **主轴部** 课程资料：intake、实体、导出脚本与人读脚本表（阶段 A 起逐步补齐）。

**范围**：检修手册 **5.3 全章**（现行步 **S01–S31**）。**不**演横梁回装 / 油缸·偏心 / 定锥整换 / 试车全线 / 4.1.1 移交浮层。

**资料**：主真源 `破碎站SOP相关` 检修手册；辅册见 [`intake/01-资料范围.md`](intake/01-资料范围.md)（含 `5 破碎站说明书` Annex 23、05 §5.3.3.8、09 §9.14）。

**编号**：课码 **CC=04**。跨课复用定锥/横梁已有号（G1022、吊索、焊机、开工件等）；G0061B 分件走 `…PXZ04xxx`。详见 intake §4。

课程 id **`pxz-shaft`**。阶段 A 已出实体与人读脚本；**未挂课 / 未进三维**（等你确认 B+D）。

## 目录结构

```
旋回破碎机主轴部更换/
├── README.md、entity-sync.md
├── intake/00-手册摘录.md、01-资料范围.md、02-总体方案.md
├── sop-course-entity-shaft.json
├── pxz-shaft-phase-quiz-seeds.json
├── _gen_shaft_*.py、build_shaft.py、export_shaft_docs.py
└── 旋回破碎机主轴部更换-S01-S31-课程脚本/
```

```powershell
cd d:\My\dsy\dzw-px
python docs\旋回破碎机主轴部更换\build_shaft.py
python docs\validate_all.py
```

课包：`web/src/data/pxzShaftPack.ts`。

邻课：[`../旋回破碎机横梁部更换/`](../旋回破碎机横梁部更换/)（5.2）、[`../旋回破碎机定锥衬板更换/`](../旋回破碎机定锥衬板更换/)（5.7，入口需主轴已拆）。