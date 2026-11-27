# 迪兹瓦孪生三维仿真培训（dzw-px）

| 目录 | 状态 | 说明 |
|------|------|------|
| `web/` | **活跃** | React + Vite 培训平台原型（学员端 / 管理端 / 三维实训 S01+） |
| `docs/` | 文档 | 课程实体、SOP、交互约定 |
| `archive/` | 快照 | 旧版纯 HTML 原型（只读） |

## 在线演示（GitHub Pages）

推送 `main` 后由 [`.github/workflows/pages.yml`](.github/workflows/pages.yml) 构建 `web/` 并发布。

- 学员登录：`https://<你的用户名>.github.io/<仓库名>/login`（`gang` / `1234`）
- 管理登录：`https://<你的用户名>.github.io/<仓库名>/admin/login`（`admin` / `1234`）

**首次**：仓库 **Settings → Pages → Build and deployment → Source** 选 **GitHub Actions**，再推送 `main` 或手动运行 workflow。

构建使用 `APP_BASE=/<仓库名>/`（与 GitHub 仓库名一致）。子路径刷新依赖构建生成的 `404.html`（与 `index.html` 相同）。

若对标安全平台，仓库可命名为 `deziwa-training-prototype`，则入口为：

- <https://csun3803.github.io/deziwa-training-prototype/login>

## 日常开发

```powershell
cd web
npm install
npm run dev
```

本地：<http://127.0.0.1:5176/login>（无子路径前缀）。

更多见 [`web/README.md`](web/README.md)、[`AGENTS.md`](AGENTS.md)。