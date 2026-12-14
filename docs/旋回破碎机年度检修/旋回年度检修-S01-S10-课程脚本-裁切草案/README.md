# S01–S10 裁切草案（待确认）

本目录由 `build_slim_draft.py` 生成，**未写入**课包真源 `sop-course-entity-s01-s10.json` 与 `web/`。

## 删除范围

| 区间 | 内容概要 |
|:-----|:---------|
| 原 S03.OP1 – S06.OP3 | 电气隔离、液压泄压、润滑气源、试启动与 Q02/Q03/Q17 等 |
| 原 S08.OP1 – S10.OP5 | 上部/出料清料、油样与诊断清单、Q04 |

## 重组后结构（3 阶段 · 3 步）

| 阶段 | 步骤 | 说明 |
|:-----|:-----|:-----|
| P01 技术准备 | S01 | 核对工具备件（2 个操作） |
| P02 停机与现场标示 | S02 | Q16 + 三台已停确认 + 四角警示牌（3 个操作） |
| P03 许可与防护 | S03 | 许可箱 / 双许可 / PPE（3 个操作） |

阶段随堂测：P02 保留 1 题（停机覆盖范围）；P03 保留 1 题（双许可）。

## 文件

- `旋回年度检修-S01-S10-课程脚本文稿-裁切草案.md`
- `旋回年度检修-S01-S10-课程脚本表-裁切草案.xlsx`

真源草案 JSON（同级目录 `../`）：

- `sop-course-entity-s01-s10-slim-draft.json`
- `pxz-phase-quiz-seeds-slim-draft.json`

## 重新生成

```powershell
cd d:\My\dsy\dzw-px
python docs\旋回破碎机年度检修\build_slim_draft.py
```

确认后由开发将草案合并进真源并同步 `pxzAnnualPack.ts` / Web。