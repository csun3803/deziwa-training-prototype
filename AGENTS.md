# dzw-px · 仿真培训平台原型

## 前端风格（必读）

**所有页面与组件对齐 `d:\My\dsy\dzw-aq` 原型：**

- Token：`dzw-aq/prototype/css/mineral.css`
- PC 壳：`dzw-aq/prototype/css/app.css`
- 说明：`docs/frontend-style.md`
- Cursor 规则：`.cursor/rules/frontend-style-dzw-aq.mdc`（`alwaysApply: true`）

## 产品结构

业务与信息架构见仓库外方案文档及 Cursor canvas  
`C:\Users\15706\.cursor\projects\d-My-dsy-dzw-px\canvases\sim-training-architecture.canvas.tsx`。

三维实训页：**Web 左树 + 中三维 + Web 右步骤/工具/风险/得分**。

相对 2026-12-04 旧原型的实现差（已挂课课目、人员任务状态、持工具、Skill 范本）：[`docs/原型对照_相对20261204快照.md`](docs/原型对照_相对20261204快照.md)。旧快照目录：`D:\My\dsy\dzw-px-source-20261204-1722`。

## Skills

`.cursor/skills/` 自 dzw-aq 完整复制，清单见 `docs/skills-from-dzw-aq.md`。

本仓库专有：

- **`sop-course-script`** — 手册 → 0a/0b → **阶段 A**（输入资料生成 md/xlsx/entity/Pack）→ 确认后 **B+D 默认同步**（三维 + 挂课）→ **C** 对照冻结；见 `.cursor/skills/sop-course-script/SKILL.md`
- **`sop-course-web-publish`** — **阶段 D** 与 B 一起在现有 `web/` 上挂课（文档与挂课对照以 **`pxz-concave` / 定锥 S01–S16** 为主；新课见 `add-course-playbook.md`）

## 启动

**默认预览 `web/`（Vite + React，端口 5176）：**

```powershell
cd d:\My\dsy\dzw-px\web
npm install
npm run dev
```

学员端 <http://127.0.0.1:5176/login>（`gang` / 1234），管理端 <http://127.0.0.1:5176/admin/login>（`admin` / 1234）。说明见 [`web/README.md`](web/README.md)。

**后续只改 `web/`。** 旧版纯 HTML 已只读存档于 [`archive/prototype-html/`](archive/prototype-html/)（端口 5175，仅供对照）；根目录 `prototype/` 仅为跳转说明。

## 原型交互

无成功 toast；配置类列表用弹窗编辑 — `docs/prototype-交互约定.md`。

## 课程实体与课包校验

**完整脚本范例（Skill 默认对照）**

| 课 | 实体真源 | 课包种子 | 人读 md/xlsx |
|---|---|---|---|
| 定锥 `pxz-concave` | `docs/旋回破碎机定锥衬板更换/sop-course-entity-concave.json` | `web/src/data/pxzConcavePack.ts` | `docs/旋回破碎机定锥衬板更换/旋回破碎机定锥衬板更换-S01-S16-课程脚本/` |
| 横梁 `pxz-beam` | `docs/旋回破碎机横梁部更换/sop-course-entity-beam.json` | `web/src/data/pxzBeamPack.ts` | `docs/旋回破碎机横梁部更换/旋回破碎机横梁部更换-S01-S26-课程脚本/` |
| 主轴 `pxz-shaft` | `docs/旋回破碎机主轴部更换/sop-course-entity-shaft.json` | `web/src/data/pxzShaftPack.ts` | `docs/旋回破碎机主轴部更换/旋回破碎机主轴部更换-S01-S31-课程脚本/`（学员 `/course/pxz-shaft`，三维 `/sim/pxz-shaft`） |
| 传动部 `pxz-drive` | `docs/旋回破碎机传动部与联轴部更换/sop-course-entity-drive.json` | `web/src/data/pxzDrivePack.ts` | `docs/旋回破碎机传动部与联轴部更换/旋回破碎机传动部更换-S01-S29-课程脚本/` |
| 年度 `pxz-annual` | `docs/旋回破碎机年度检修/sop-course-entity-s01-s10.json` | `web/src/data/pxzAnnualPack.ts` | `docs/旋回破碎机年度检修/旋回年度检修-S01-S10-课程脚本/` |

改操作链后建议在仓库根目录执行：

```powershell
cd d:\My\dsy\dzw-px
python docs\validate_all.py
```

或分别：`docs/validate_op_how.py`（how）、`docs/validate_pack_entity.py`（targets / 机位 / 工具字段）。改 JSON 后同步人读文档：`python docs\build_sop_docs.py`（产出在各课 `*-课程脚本/`，见 `docs/README.md`）。新建课目录见 `docs/_template-course/README.md`。

多设备多课程 **modelId / cameraId** 命名与占号：`docs/pipeline-id-registry.md`、Skill `model-id-naming.md`（v2：`PXZ`+数字课码；JW 单独流水、**MD/GF/TG 共用**连续流水）。迁号与挂课：`docs/旋回破碎机定锥衬板更换/entity-sync.md`（定锥）、`docs/旋回破碎机年度检修/` 内年度脚本（年度）。

`validate_all` 核对已注册课（年度 / 定锥 / 横梁 / 主轴 / 传动）的 `how` 与 OP 数量，以及 `targets` / `distractors` / `requireToolId` / `cameraId`，并核对 B 课浮层/阶段卷正确项 A–D 尽量均匀。校验通过不等于 Web 已挂课（主轴、传动部尚未进 `COURSE_PACKS` / `SimPage`）。原型未完全课包驱动的项见 `docs/runtime-config-gap.md`（年度回落多于定锥）。
