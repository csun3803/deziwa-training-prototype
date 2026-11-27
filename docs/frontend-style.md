# 前端页面风格与规范（对齐 dzw-aq）

**约定：本仓库所有 PC/H5 原型与后续前端实现，视觉与壳层以 `d:\My\dsy\dzw-aq` 安全可视化原型为准。**

同步时间：2026-11-11（skills 自 dzw-aq 复制至 `.cursor/skills/`）。

## 1. 设计体系名称

**Mineral v2.0** — 亮壳深核 · 工业 2B（与孪生运维 DEMO `frontend-visual-spec` / `design-spec` 同系）。

权威 CSS：

- [mineral.css](d:/My/dsy/dzw-aq/prototype/css/mineral.css) — 唯一 Token 定义（oklch + 画布深色变量）
- [app.css](d:/My/dsy/dzw-aq/prototype/css/app.css) — PC 壳、表格、表单、工作区
- [mobile.css](d:/My/dsy/dzw-aq/prototype/css/mobile.css) — H5

## 2. 壳层结构（PC）

与 dzw-aq `prototype/index.html` 一致：

```
.app
  .topbar          ← 深色顶栏，一级 Tab
  .body
    .sidenav      ← 约 200px 二级导航（有子菜单时出现）
    .workspace
      .main-head  ← 面包屑 / 页标题
      .main       ← 页面内容
```

培训平台可在 `.workspace` 内再套 **三维实训三栏**（左树 | 中 canvas | 右 dock），但 Token 与发丝线、字号阶梯仍用 Mineral。

## 3. 色彩与语义

| Token | 用途 |
|-------|------|
| `--primary` | 矿蓝，按钮、选中、链接 |
| `--destructive` | 告警、危险、角标 |
| `--success` / `--warning` / `--stopped` | 状态灯、胶囊 |
| `--canvas-*` | 仅三维区域：深底、玻璃卡、热点青 |

禁止：全局暗色驾驶舱、大面积霓虹渐变、卡片默认大阴影、裸写 hex（除 three.js 材质集中管理）。

## 4. 字体与数字

- 基准 **14px**，中文 Noto Sans SC / 系统 sans（见 app.css `@import`）
- 标题阶梯：页标题约 18–20px；区块 13–15px；辅助 12px
- 所有指标、得分、工号、时间：`.num` + tabular-nums

## 5. 组件习惯（dzw-aq 已落地）

- 顶栏 Tab + 未读角标（`.tab-badge`）
- 侧栏 `.sidenav a.is-active` 浅蓝底
- 表格：表头 muted 底、行 hover accent
- 配置列表：只读 + 弹窗编辑（见交互约定）
- 三维区：深色 `.canvas-bg`，玻璃卡半透明 + 细描边

## 6. 与本项目（仿真培训）特有布局

| 页面类型 | 布局 |
|----------|------|
| 学员主界面 | 顶栏不分功能 Tab；左侧学习统计 + 待办提醒；中间课程卡片墙 |
| 三维认知 / SOP 实训 / 实操考 | 左 200px 课程树 + 中三维 + 右 260px 步骤面板 |
| 管理看板 | workspace 内 KPI + 表格/图，Chart 配色对齐 `--primary` |

考试模式：可收起左树，右栏保留当前步与计时；训练模式：右侧展示工具选择与风险提示。

## 7. 大屏 / ECharts

独立投屏页用 `.cursor/skills/echarts-bigscreen-skill`；配色优先深海蓝或应急红金，标题含「迪兹瓦铜钴矿」。不要将整页 PC 壳默认换成 ECharts 全屏，除非用户明确要求。

## 8. 实施检查清单

- [ ] 已引入 `mineral.css` 或等价 Token
- [ ] 管理区浅色、画布区深色
- [ ] KPI/得分使用 `.num`
- [ ] 无成功 toast
- [ ] 配置列表弹窗编辑
- [ ] 与 dzw-aq 顶栏/侧栏高度变量一致（`--top-h` 56px、`--side-w` 200px）
