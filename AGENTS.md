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

## Skills

`.cursor/skills/` 自 dzw-aq 完整复制，清单见 `docs/skills-from-dzw-aq.md`。

本仓库专有：

- **`sop-course-script`** — 手册 → 0a/0b → **阶段 A**（输入资料生成 md/xlsx/entity/Pack）→ **B/C** 三维对照与冻结；见 `.cursor/skills/sop-course-script/SKILL.md`
- **`sop-course-web-publish`** — **阶段 D** 在现有 `web/` 上挂课（以 `pxz-annual` 为范本，新课见同目录 `add-course-playbook.md`）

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

## 旋回年度 · 实体与课包校验

实体真源：`docs/旋回破碎机年度检修/sop-course-entity-s01-s10.json`。课包种子：`web/src/data/pxzAnnualPack.ts`。改操作链后建议在仓库根目录执行：

```powershell
cd d:\My\dsy\dzw-px
python docs\validate_all.py
```

或分别：`docs/validate_op_how.py`（how）、`docs/validate_pack_entity.py`（targets / 机位 / 工具字段）。改 JSON 后同步人读文档：`python docs\build_sop_docs.py`（产出在各课文件夹内 `*-课程脚本/`，见 `docs/README.md`）。新建课目录见 `docs/_template-course/README.md`。

多设备多课程 **modelId / cameraId** 命名与占号：`docs/pipeline-id-registry.md`、Skill `model-id-naming.md`（v2：`PXZ`+数字课码；JW 单独流水、**MD/GF/TG 共用**连续流水）。定锥改号见 `docs/定锥衬板更换/entity-sync.md`。

前者核对 `how` 与 OP 数量；后者核对 `targets` / `distractors` / `requireToolId` / `cameraId`（步骤与 OP）。运行时欠项见 `docs/runtime-config-gap.md`。
