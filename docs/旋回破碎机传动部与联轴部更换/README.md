# 旋回破碎机传动部更换 · SOP-PXZ-DRIVE

| 项 | 值 |
|---|---|
| **courseId** | `pxz-drive` |
| **JSON** | `sop-course-entity-drive.json` |
| **课码** | CC=05 |
| **步范围** | S01–S29 |
| **Pack** | `web/src/data/pxzDrivePack.ts` |

## 阶段 A 命令

```powershell
cd D:\My\dsy\dzw-px\docs\旋回破碎机传动部与联轴部更换
python build_drive.py
cd D:\My\dsy\dzw-px
python docs\validate_all.py
python docs\build_sop_docs.py
```

人读交付：`旋回破碎机传动部更换-S01-S29-课程脚本/`。

**另课**：`SOP-PXZ-SHEAR`（CC=06）安全联轴器剪管，未在本目录展开。

**挂课**：确认「可进三维/挂课」后见 `sop-course-web-publish`；当前未改 `seed.ts` 路由。