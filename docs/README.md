# docs 目录说明

仓库级约定与工具在 **`docs/` 根**；**每门 SOP 课一个子文件夹**，课内收纳实体、intake、导出脚本与人读 md/xlsx。

## 课程文件夹（真源 + 交付）

| 文件夹 | 说明 |
|---|---|
| [`旋回破碎机年度检修/`](旋回破碎机年度检修/) | 年度课 `SOP-PXZ-ANNUAL` / Web `pxz-annual` |
| [`旋回破碎机定锥衬板更换/`](旋回破碎机定锥衬板更换/) | 定锥课 `SOP-PXZ-CONCAVE` / Web `pxz-concave` |
| [`旋回破碎机横梁部更换/`](旋回破碎机横梁部更换/) | 横梁课 `SOP-PXZ-BEAM` / Web `pxz-beam` |
| [`旋回破碎机主轴部更换/`](旋回破碎机主轴部更换/) | 主轴课 `SOP-PXZ-SHAFT` / Web `pxz-shaft` |
| [`旋回破碎机传动部与联轴部更换/`](旋回破碎机传动部与联轴部更换/) | 旋回破碎机传动部更换 `SOP-PXZ-DRIVE` / Web `pxz-drive` |
| [`_template-course/`](_template-course/) | **新建课**复制用的目录结构与检查清单 |

每门课典型结构：`README.md`、`entity-sync.md`、`intake/`、`sop-course-entity-*.json`、`*-phase-quiz-seeds.json`、`ue_*_clips.py`、`export_*_docs.py`、`<批次>-课程脚本/*.md|xlsx`。

## 根目录工具（多课共用）

| 文件 | 说明 |
|---|---|
| `validate_all.py` | 跑 how + 课包对齐 + 浮层/阶段卷 A–D 位次 |
| `validate_op_how.py` / `validate_pack_entity.py` | 分课校验（在 `COURSES` 注册新课） |
| `build_sop_docs.py` | 导出各课人读 md/xlsx |
| `pxz_cad_material.py` + `pxz-model-cad-rules.json` | 05-模型清单 **CAD物料编码**（破碎站安装图纸 G 号；通用工装/手持填 `—`） |
| `frontend-style.md`、`prototype-交互约定.md` | 全仓库前端与交互约定 |
| `runtime-config-gap.md` | Web 运行时硬编码缺口 |
| [`原型对照_相对20261204快照.md`](原型对照_相对20261204快照.md) | 相对旧版原型（`dzw-px-source-20261204-1722`）的实现差；给开发与 Agent |
| [`外发开发交付清单.md`](外发开发交付清单.md) | 开发不在本仓库协作时的打包清单与 `scripts/pack-dev-handoff.ps1` |
| [`产品设计_仿真培训/`](产品设计_仿真培训/) | 平台 PRD / 逻辑模型 / 验收（现行产品设计流） |

## 常用命令

```powershell
cd d:\My\dsy\dzw-px
python docs\validate_all.py
python docs\build_sop_docs.py
```

课字段同步：年度 [`旋回破碎机年度检修/entity-sync.md`](旋回破碎机年度检修/entity-sync.md)；定锥 [`旋回破碎机定锥衬板更换/entity-sync.md`](旋回破碎机定锥衬板更换/entity-sync.md)；横梁/主轴见同目录 `entity-sync.md`。

**新建课**：先读 [`_template-course/README.md`](_template-course/README.md) 与 Skill [intake-scope.md](../.cursor/skills/sop-course-script/intake-scope.md)。