# 实训运行时：仍硬编码于 `pxzAnnual.ts` / 页面的部分

课包 `operations[].how` 与实体 JSON 已通过 `validate_op_how.py` 对齐。下列能力**尚未**全部由课包/实体驱动。

## 步骤目录与进度

| 项 | 位置 | 说明 |
|---|---|---|
| 左侧目录 / 阶段分组 / 顺序 | `sim-course-nav.ts` | 读 `pack.sections`；标题风险叠 pack |
| 仿真状态 | `PXZ_STEPS` | collect、sequence、view 仍硬编码 |
| 阶段边界 | `phase-quiz.ts` `coursePhases()` | 读 pack `phaseId`；无 pack 回落 `PXZ_PHASES` |

## 浮层单选题（已接课包）

| 项 | 位置 | 说明 |
|---|---|---|
| 打开浮层 | `resolveGateQuiz` | stem/options 来自 operation；`veto` 暂回落 `PXZ_QUIZZES` |
| 前置完成后弹出 | `pendingGateFloatQuiz` | 替代步骤 id 分支（S03 Q17、S10 Q04、S02 Q16 等） |

## 操作推进与完成判定（已大幅接 pack）

| 项 | 位置 | 说明 |
|---|---|---|
| 当前操作 id | `currentOpIdResolved()` | 有 pack 时按 `operations[]` + `isOpComplete` |
| 场景点选 / 点齐 | `sim-pack-pick` `applyPackPick` | 读 targets/bindFlag；S01/S02/S05/S06/S07 等 |
| S03 工具链 | `applyPackPick` | 拿起工具 / 持工具点选；有 pack 时不走 `sequence` |
| 单步 flag 映射 | `bindFlag` + `SINGLE_OP_FLAG` | pack 可配；未配时回落引擎表 |
| 整步完成 | `stepCompleteFromPack` | 有 operations 即用操作链 |
| 高亮 | `highlightFromPackOp` | 当前 OP 的 tool / 场景目标 |
| 干扰项 | `distractorsForStep` | 优先当前 OP `distractors` |
| 三维层 | `lessonSceneLayers` | 读 `sceneProps` + `sceneVisualCues` |
| 工序节拍 | `PxzStep.sequence` | S03 有 pack 已停用；S04–S10 单次点选已 pack，遗留仅回落 |
| 三维机位 | `viewForStep` / `viewFromPack` | `cameraId`、`onPass.cameraId`；无 pack 回落 `viewLegacy` |

## 试题与浮层

| 项 | 位置 | 说明 |
|---|---|---|
| 浮层单选题兜底 | `PXZ_QUIZZES` | 课包缺题干时回落；否决码合并 |
| S10 清单确认 | `diagnosisConfirmFromPack` | 读 pack `diagnosisList` / `confirmLabel` |

## 三维壳层

| 项 | 位置 | 说明 |
|---|---|---|
| 步骤级显隐 | `lesson.sceneProps` | S01–S03/S07–S10 种子已写 pack |
| S06 警示牌悬空 | `barrierHoistFromPack` | Q03 过关后读 OP4 `targets`；`onPass` 已写入种子 |

## 交互与扣分

| 项 | 位置 | 说明 |
|---|---|---|
| 无 pack 回落 | `handlePick` collect/sequence | `!packLesson.operations` 时仍读 `pxzAnnual` |
| 演示自动播放 | `demoPackAdvanceAction` | 有 pack 时优先操作链；无 pack 回落 legacy |

## 演示 / 练习持久化

| 项 | 位置 | 说明 |
|---|---|---|
| 练习存档字段 | `session.pxzPractice` / `session.simSop[courseId]` | 年度课兼容旧字段；定锥等新课走 `simSop` |
| 课 id `pxz-annual` / `pxz-concave` / `pxz-beam` / `pxz-shaft` | `SimPage` → `PxzAnnualPage(courseId)` | 进度 helper：`sop-sim-session.ts` |

## 旋回破碎机定锥衬板更换（`pxz-concave`）

| 项 | 位置 |
|---|---|
| 仿真页 | `PxzAnnualPage`（`courseId=pxz-concave`） |
| 课包 / 迁移 | `pxzConcavePack.ts`、`migratePxzConcavePack` / `migratePxzConcaveQuizzes` |
| 阶段卷 | `pxzConcavePhaseQuizzes.ts`（P01、P02、P04） |
| session | `session.simSop["pxz-concave"]` |

## 旋回破碎机横梁部更换（`pxz-beam`）

| 项 | 位置 |
|---|---|
| 仿真页 | `PxzAnnualPage`（`courseId=pxz-beam`） |
| 课包 / 迁移 | `pxzBeamPack.ts`、`migratePxzBeamPack` / `migratePxzBeamQuizzes` |
| 阶段卷 | `pxzBeamPhaseQuizzes.ts`（P01、P03、P05、P07） |
| session | `session.simSop["pxz-beam"]` |
| 三维资产 | `cameraId`/`clipId` 空，UE 回填；Web 画布暂用旋回壳，未做横梁专用层 |

## 旋回破碎机主轴部更换（`pxz-shaft`）

| 项 | 位置 |
|---|---|
| 仿真页 | `PxzAnnualPage`（`courseId=pxz-shaft`） |
| 课包 / 迁移 | `pxzShaftPack.ts`、`migratePxzShaftPack` / `migratePxzShaftQuizzes` |
| 阶段卷 | `pxzShaftPhaseQuizzes.ts`（P01、P03、P05、P07） |
| session | `session.simSop["pxz-shaft"]` |
| 三维资产 | S03 起复用定锥式腔体入口（`showConcaveLayer` + Q00 后 `MDPXZ02001`）；G1022 平台与轴套点选坐标等仍待训练层对照实体补全 |

## 课程与种子

| 项 | 位置 | 说明 |
|---|---|---|
| 默认 pack 种子 | `PXZ_ANNUAL_PACK` | 与 entity JSON how 对齐；`migratePxzAnnualPack` 合并 targets/bindFlag 等 |

**目标态**：`PXZ_STEPS` 仅作 view / 无 pack 回落；否决与 confirm 浮层读实体字段；演示播放读 operations 链。