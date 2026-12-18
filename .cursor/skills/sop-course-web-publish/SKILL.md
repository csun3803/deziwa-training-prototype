---
name: sop-course-web-publish
description: >-
  After stage A export, wire Web learner and admin with 3D sim (B+D together by
  default): teachCourses, COURSE_PACKS, phase quizzes, sim routes. New course =
  add one course on existing dzw-px web project (pxz-concave pattern). Not handbook
  authoring. Use when 挂课, 发布, 进三维, 学员端课程, 管理端课程, 新增课程, teachCourses,
  COURSE_PACKS, 阶段 D.
---

# 平台发布 · 学员端 + 管理端课程（阶段 D）

## 何时用本 Skill

- **前置**：[`sop-course-script` 阶段 A](../sop-course-script/SKILL.md) 已导出（`validate_all` 通过、手册对照已做），且你确认「可进三维」「可挂课」或「进三维和挂课一起做」。**默认与阶段 B 同步**，不必等 C 冻结。
- **输入**：`docs/sop-course-entity-*.json`、`web/src/data/*Pack.ts`、阶段卷 `*PhaseQuizzes.ts` / `docs/*-phase-quiz-seeds.json`。
- **目标**：在 **现有 `web/` 项目** 上再挂一门课。**挂课对照**定锥 `pxz-concave`、横梁 `pxz-beam`（步表与三维模式见 [b-course-patterns.md](../sop-course-script/b-course-patterns.md)）；年度 `pxz-annual` 引擎回落见 `runtime-config-gap.md`。
- **不做**：手册摘录、改 S 步业务文案、新建 OP（回到 **sop-course-script** 阶段 A/C）。

## 铁律

1. **未确认「进三维 / 挂课」不写盘**：确认后 B+D 一起改仿真路由与 `teachCourses`/`COURSE_PACKS`。默认不改试卷、考试场次、全员计划；给演示学员（如刚工）加一条课程任务可以对标定锥。
2. **课 id 先确认**：扩展 `pxz-annual` vs 新课 `sop-*`；全站统一用于 `teachCourses`、`COURSE_PACKS`、路由 `/course/:id`、`/sim/:id`。
3. **Pack 已存在**：D 做 **绑定与壳层**，不替代 `validate_all` / entity 对齐。
4. **第三门起**：扩展 `SimPage` + `PxzAnnualPage` 的 `courseId`（定锥/横梁已如此）；另查 session、阶段卷 migrate、训练层（见 [add-course-playbook.md](add-course-playbook.md) §4、[b-course-patterns.md](../sop-course-script/b-course-patterns.md) §3）。
5. **发布完自查**：[platform-checklist.md](platform-checklist.md)。

## 架构一图（旋回已实现）

```
entity JSON ──► *Pack.ts ──► COURSE_PACKS[courseId]
                    │
TEACH_COURSES ──────┼──► migrateCourseContent() ──► teachCourses[].pack / quizzes
                    │
学员 personTasks.objectId ──► learnerCourses ──► /course/:id (CoursePage)
                    │
pack.lessons.href ──► /sim/:id ──► SimPage ──► PxzAnnualPage (pxz-annual / pxz-concave / pxz-beam …)
                    │
管理 /teach/courses/:id ──► 章节目录 / 评分 / 随堂测 / steps/:stepId
```

运行时入口：`web/src/data/runtime.ts` → `mergeTrainingDemo` → `migrateCourseContent`。  
Pack 默认来源：`web/src/lib/course-editor.ts` → `ensureCoursePack` → `COURSE_PACKS`（`seed.ts`）。

## 新增一门课：执行顺序

**逐步清单** → [add-course-playbook.md](add-course-playbook.md)（文件路径、旋回对照表、验证 URL）。

摘要：

| 序 | 动作 |
|---|---|
| 1 | 定 `courseId`、仿真策略（pack 引擎 / 旧 SimPage） |
| 2 | A 产物：`*Pack.ts` +（可选）`*PhaseQuizzes.ts`、validate_all |
| 3 | `seed.ts`：`TEACH_COURSES` + `COURSE_PACKS`；可选 `COURSES` 文案 |
| 4 | 阶段卷：`section.quizId` ↔ quiz 种子；新课需 migrate 或预置 `quizzes` |
| 5 | 路由：`SimPage` 分叉 +（旋回类）专用 Page；Pack `href` 指向 `/sim/<id>` |
| 6 | 去掉或扩展 `pxz-annual` 硬编码：`CoursePage`、`phase-quiz.ts`、`domain.ts`、`runtime-config-gap.md` |
| 7 | 可选：试卷 / 场次 / 模板任务（仅你确认后改 seed） |
| 8 | 管理端 + 学员端走查 |

## 学员端 vs 管理端（旋回行为）

| 端 | 关键路径 | 配置来源 |
|---|---|---|
| **学员** | `/learn` → `/course/pxz-annual` | `teachCourses`（发布状态）、`personTasks`；目录白名单 `LEARNER_PROTOTYPE_COURSE_IDS`（年度/定锥/横梁） |
| | 演示 `/sim/pxz-annual?mode=demo` | `CoursePage` 对 pxz 的链接 |
| | 练习 `/sim/pxz-annual` | 无 `mode` 或 practice |
| | 章目录 + 阶段卷节点 | `learnerChapterFlatUnits`、`section.quizId` |
| | 练习得分 / 及格线 | `pack.scoring`、`session.pxzPractice` |
| **管理** | `/teach/courses` | `TEACH_COURSES` + localStorage 持久化 |
| | 章节 / 步骤 OP | `pack.sections`、`SopStepEditorPage` |
| | 随堂测 / 阶段卷 | `course.quizzes`、`phaseId` |
| | 评分 | `pack.scoring`（信息 tab → scoring） |

三模式、阶段卷仅演示、否决题等：**不以 D Skill 为准**，以 [`training-modes.md`](../sop-course-script/training-modes.md) 为准。

## 产出物表

| 层级 | 位置 | 作用 |
|---|---|---|
| 课包真源 | `web/src/data/*Pack.ts` | sections、operations、scoring、`href` |
| Pack 注册 | `seed.ts` → `COURSE_PACKS` | 新 id → 默认 pack 深拷贝 |
| 管理端课程 | `seed.ts` → `TEACH_COURSES` | 元数据、章节名、版本、发布状态 |
| 学员卡片（可选） | `seed.ts` → `COURSES` / `CHAPTERS` | 文案；目录以 teach 为准 |
| 阶段卷 | `*PhaseQuizzes.ts`、JSON 种子 | `phaseId`、`section.quizId` |
| 仿真 | `SimPage.tsx`、`*Page.tsx` | 三模式壳层 |
| 迁移 | `course-editor.ts` `migrate*Pack/Quizzes` | 本地数据与种子合并（旋回专用 `migratePxzAnnual*`） |
| 缺口登记 | `docs/runtime-config-gap.md` | 仍写死在代码里的能力 |

## 推荐对话节奏

1. 复述 **courseId**、是否旋回同款三模式、是否要考试/班次 seed、是否给某学员加 `personTasks`。  
2. 你确认后改 **最小文件集**（先 playbook §2–§5，再 §7）。  
3. 本地验证：管理端课程可见、pack 章节与步骤编辑器一致、学员能进课且仿真链不落到 `SagSimPage`（除非刻意用旧 Sim）。

## 命令（C 尾声 / D 开头）

```powershell
cd d:\My\dsy\dzw-px
python docs\validate_all.py
# 实体字段进 pack 时：
python docs\sync_entity_pack_fields.py
node scripts\sync-entity-pipeline.mjs
```

预览：

```powershell
cd d:\My\dsy\dzw-px\web
npm run dev
```

## 延伸阅读

- [add-course-playbook.md](add-course-playbook.md) — **新增课程逐步清单 + pxz 文件索引**
- [b-course-patterns.md](../sop-course-script/b-course-patterns.md) — B 课步表、04/05、三维挂课索引  
- [platform-checklist.md](platform-checklist.md) — 发布自查  
- [workflow-pipeline.md](../sop-course-script/workflow-pipeline.md) — A→D  
- 各课 `docs/<课程名>/entity-sync.md` — 实体、Pack、PipelineIds、导出  
- [runtime-config-gap.md](../../../docs/runtime-config-gap.md) — 硬编码与目标态  