# 仿真培训平台 · 静态 HTML 存档（只读）

> **存档目录，不再修改。** 开发与演示请使用 [`web/`](../../web/)（React，5176）。

静态 HTML/JS，视觉对齐 **dzw-aq**（`mineral.css` Token + 顶栏/侧栏/workspace 壳）。

说明见仓库 [`AGENTS.md`](../../AGENTS.md)、[`archive/README.md`](../README.md)。

## 本地预览

**推荐（一键）：** 在资源管理器中右键 `start.ps1` → 使用 PowerShell 运行；或在终端：

```powershell
cd d:\My\dsy\dzw-px\archive\prototype-html
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

手动方式：

```powershell
cd d:\My\dsy\dzw-px\archive\prototype-html
python -m http.server 5175
```

浏览器打开：<http://127.0.0.1:5175/index.html#/login>

> 勿用 `file://` 双击 html。若 5175 被占用，把命令里的端口改成 8080 即可。

## 演示账号

| 账号 | 密码 | 角色 |
|------|------|------|
| gang | 1234 | 机修学员 |
| admin | 1234 | 培训管理员（刘管理员） |

管理端顶栏：课程管理、考试管理、培训计划、统计分析、系统管理。

系统管理含人员档案、部门、岗位、分组、角色权限（菜单勾选）、操作审计、字典参数；人员支持新建、编辑、批量导入。

## 学员闭环

学习中心 → 课程（安全随堂测 / 启动三维）→ 半自磨 SOP 实训（选工具 + 点选）→ 理论考试 → 我的档案。

三维页：左目录树、中 three.js 场景、右步骤/工具/风险/得分。
