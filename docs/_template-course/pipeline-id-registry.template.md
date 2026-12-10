# 流水线编号台账（模板）

复制条目到 `docs/pipeline-id-registry.md`。命名 v2：`MDPXZ02001` = 族·设备·**数字课码**·流水；**JW 单独** `001…`；**MD/GF/TG 共用**一套连续 `001…`。  
详见 `.cursor/skills/sop-course-script/model-id-naming.md`。

## 1. 设备 DEV（3 位英文）

| DEV | 设备名称 | 场景/手册 |
|---|---|---|
| XXX | | |

## 2. 课程（DEV + CC · 数字 01–99）

| DEV | CC | courseId | JSON id | 课程名称 | 状态 |
|---|---|---|---|---|---|
| XXX | 01 | | | 第 1 门课（年度/主线） | |
| XXX | 02 | | | 第 2 门课（部件专课） | |
| XXX | 99 | — | — | 共用工装池（GF/TG，可选） | |

## 3. 共用件（CC = 99 时）

| modelId | 族 | label | 引用本 id 的课 |
|---|---|---|---|
| GFPXZ99001 | GF | | 01, 02, … |

## 4. 弃用

| modelId | 原因 | 日期 |
|---|---|---|
| | | |