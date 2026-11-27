# 静态原型已迁入存档

纯 HTML 项目已移至 **[`archive/prototype-html/`](../archive/prototype-html/)**（只读对照，不再修改）。

请使用 React 工程：

```powershell
cd d:\My\dsy\dzw-px\web
npm install
npm run dev
```

打开 <http://127.0.0.1:5176/login>。说明见 [`web/README.md`](../web/README.md) 与 [`AGENTS.md`](../AGENTS.md)。

需要查看旧版静态页时：

```powershell
cd d:\My\dsy\dzw-px\archive\prototype-html
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

或 `python -m http.server 5175`，访问 <http://127.0.0.1:5175/index.html#/login>。