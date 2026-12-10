# Cursor Skills（自 dzw-aq 同步）

来源：`d:\My\dsy\dzw-aq\.cursor\skills\`  
目标：`d:\My\dsy\dzw-px\.cursor\skills\`  
方式：完整目录复制（`robocopy /E`），2026-11-11。

## 已同步的 Skill（9 个）

| 目录 | 用途 |
|------|------|
| `brand/` | 品牌与话术框架 |
| `banner-design/` | 横幅设计 |
| `design/` | 综合设计（logo/slides/cip 等） |
| `design-system/` | Token、组件规格、校验脚本 |
| `echarts-bigscreen-skill/` | 独立大屏 / ECharts（含 dzw-aq 协作说明） |
| `frontend-design/` | 非常规 UI 美学方向（仍受 Mineral 项目规则约束） |
| `slides/` | 幻灯片 HTML |
| `ui-styling/` | Tailwind / shadcn 样式 |
| `ui-ux-pro-max/` | 设计系统检索与 UI 决策辅助 |

## 本项目额外 Skill

| 目录 | 用途 |
|------|------|
| `sop-course-script/` | 手册 → 0a/0b → **A** 输入资料生成 md/xlsx/entity → **B/C** 三维对照（非 dzw-aq 同步） |
| `sop-course-web-publish/` | **D** 脚本冻结后在现有 `web/` 上挂课；新课对照 `pxz-annual`，见 skill 内 `add-course-playbook.md` |

## 与本项目的关系

- **页面风格**：以 dzw-aq 的 Mineral + `app.css` 为准，见 `docs/frontend-style.md` 与 `.cursor/rules/frontend-style-dzw-aq.mdc`。
- **更新方式**：dzw-aq 侧 skill 变更后，在本目录重新执行：

```powershell
robocopy "d:\My\dsy\dzw-aq\.cursor\skills" "d:\My\dsy\dzw-px\.cursor\skills" /E /MIR
```

（`/MIR` 会删除目标侧多余文件，执行前请确认无本仓库独有修改。）

## 规则文件

| 文件 | 说明 |
|------|------|
| `.cursor/rules/frontend-style-dzw-aq.mdc` | 全局：前端对齐 dzw-aq |
| `.cursor/rules/prototype-ui.mdc` | `web/**`：交互约定（与 dzw-aq 原型习惯一致） |
