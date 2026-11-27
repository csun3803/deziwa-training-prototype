# 迪兹瓦安全原型 (dzw-aq) / 仿真培训 (dzw-px) 与本 Skill 的协作

本文件在 **dzw-aq** 与 **dzw-px**（`d:\My\dsy\dzw-px`）共用：两仓库 PC 壳视觉均对齐 `dzw-aq/prototype/css/mineral.css` + `app.css`；dzw-px 另见 `docs/frontend-style.md`。

## 何时用 ECharts 大屏 Skill

| 场景 | 做法 |
|------|------|
| 用户要 **独立大屏 / LED / 展厅一张图 / 投屏演示** | 用本 Skill，产出 `prototype/bigscreen/*.html`（建议新建目录） |
| 用户在 **原型 PC 壳** 里点菜单（`prototype/index.html`） | 继续用现有 `app.js` + **Chart.js**（`renderEventStats` 等），不要默认整页替换 |
| 用户明确说「统计页改成 ECharts」 | 可改 `prototype/js/app.js` 内图表实现，并引用 `COCKPIT_CHART_COLORS` 或本 Skill 配色对齐 |

## 原型数据与页面映射

- 演示数据：`prototype/data/safety.json`（`analysis`、`events`、`alerts`、`zones`）
- 统计逻辑：`eventsForAnalysis`、`alertArchiveBaseRows`、`bindAlertsOneEventEach`（`prototype/js/app.js`）
- 安全分析 **t6**：
  - `stats` 安全事件统计（Chart.js 镶嵌在 workspace）
  - `heatmap` 安全告警热力分析（SVG 厂区 + 热力圆）
  - `events` 事件档案、`alert-archive` 告警档案
- 三维主场景：**t1 overview**（非本 Skill 的 1920 全屏布局）

大屏 mock 宜复用 `safety.json` 中的分厂名、区域、事件类型、告警等级口径；文件顶部集中 `const MOCK = { ... }`，并注释 `// TODO: 对接 API`。

## 视觉与产品约束

- PC 原型主界面：**浅色** workspace + 顶栏 `dark-nav`（见 `prototype/css/app.css`）
- 本 Skill 默认 **深色大屏**；若大屏要与迪兹瓦品牌同框，优先 **深海蓝** 或 **曜石红金**（应急安全），标题含「迪兹瓦铜钴矿 / 安全生产」
- 遵守仓库约定：配置类列表用弹窗编辑；**不要**在操作成功后加 toast（见 `docs/prototype-交互约定.md`）

## 交付路径建议

```
prototype/bigscreen/
  safety-cockpit.html    # 示例：安全专题驾驶舱投屏版
  assets/                # 可选：本地 echarts.min.js、geojson
```

本地预览：`python -m http.server 5173` 后打开 `http://localhost:5173/bigscreen/safety-cockpit.html`。

## 参考示例

- 本 Skill 自带：`examples/traffic-monitor.html`
- 配色/布局/配方：`references/color-themes.md`、`layout-patterns.md`、`echarts-recipes.md`
- 内网部署：`references/china-deploy.md`
