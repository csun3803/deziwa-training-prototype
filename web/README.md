# 迪兹瓦孪生三维仿真培训 · web

Vite 7 + React 19 + TypeScript 重写的仿真培训原型。视觉与交互对齐 Mineral / dzw-aq（类名沿用 `.app` / `.topbar` / `.sidenav` / `.workspace` / `.sim-page`），数据为 mock + `localStorage`（`dzw-px-web-v1`）。

旧版静态原型只读存档于 `archive/prototype-html/`（端口 5175），不再维护；根目录 `prototype/README.md` 为跳转说明。

## 启动

```powershell
cd d:\My\dsy\dzw-px\web
npm install
npm run dev
```

学员端：<http://127.0.0.1:5176/login> · 管理端：<http://127.0.0.1:5176/admin/login>（端口 **5176**）。

## GitHub Pages

根目录 [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) 在推送 `main` 时用 `APP_BASE=/<仓库名>/` 构建本目录，并设 `VITE_ENABLE_STEP_JUMP=true`（旋回实训 **练习/考核/演示** 顶栏「开发阶段工具·跳步」下拉，跳转后前置步骤标为已完成，便于线上演示）。线上路径与仓库名一致，例如 `…/deziwa-training-prototype/login`。本地 `npm run build` 不加 `APP_BASE` 时仍输出根路径 `/` 站点；本地默认 `npm run dev` 自带跳步，无需该变量。

| 入口 | 账号 | 密码 | 角色 |
|------|------|------|------|
| `/login` | gang | 1234 | 机修学员 |
| `/admin/login` | admin | 1234 | 培训管理员 |

旧 hash 书签会一次性改写成路径：`#/learn?tab=exam` → `/learn?tab=exam`。

## 脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 开发服务，5176 |
| `npm run typecheck` | `tsc -b` |
| `npm run build` | 类型检查 + 生产构建 |
| `npm run preview` | 预览构建产物，5176 |

## 约定

- 无成功 toast；配置列表弹窗编辑。见仓库 `docs/prototype-交互约定.md`。
- 样式在 `public/css/`（自存档 `archive/prototype-html/css` 复制的 `mineral.css` + `app.css`），不引入 Tailwind / shadcn。
- 页面只通过 `useTrainingData()` 读写演示数据；`commit()` 预留以后换成接口。
