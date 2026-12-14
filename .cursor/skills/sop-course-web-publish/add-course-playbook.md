# 在现有项目上新增一门课程（以 `pxz-annual` 为范本）

阶段 **C** 冻结后再做本清单。**新课默认 = 在 `web/` 上再挂一门课**，不是从零搭平台。

## 0. 进入 D 前

- [ ] `python docs/validate_all.py` 通过（entity ↔ Pack ↔ how）
- [ ] 你已确认：**可挂课**（脚本 / OP 不再大改）
- [ ] 已定 **courseId**（kebab，如 `pxz-annual`、`sop-pxz-concave`），与路由 `/course/:id`、`/sim/:id` 一致
- [ ] 已定 **仿真壳层策略**（见 §4）：旋回同款 pack 引擎 vs 旧版 `SimPage` 简化三维

---

## 1. 内容真源（阶段 C 产出，D 只绑定）

| 产物 | 旋回范例 | 新课通常位置 |
|---|---|---|
| 步骤 / OP 实体 | `docs/sop-course-entity-s01-s10.json` | `docs/sop-course-entity-*.json` |
| 课包（sections、operations、scoring） | `web/src/data/pxzAnnualPack.ts` | `web/src/data/<slug>Pack.ts` |
| 浮层单选题兜底（可选） | `web/src/data/pxzQuizBank.ts` | 同课 `*QuizBank.ts` 或 pack 内嵌 stem |
| 步骤 overlay（无 pack 回落） | `web/src/data/pxzAnnual.ts` | 仅旋回类引擎需要；见 `docs/runtime-config-gap.md` |
| 机位 / 模型主数据 | `web/src/data/pxzPipelineIds.ts` | 新课三维编号表 |

Pack 与实体字段同步（旋回管线）：

```powershell
cd d:\My\dsy\dzw-px
node scripts\sync-entity-pipeline.mjs
python docs\sync_entity_pack_fields.py
python docs\validate_all.py
```

课包结构要点（对照 `PXZ_ANNUAL_PACK`）：

- `sections[].title` ↔ 管理端 / 学员端「章」
- `sections[].phaseId` ↔ 演示阶段分组（`phase-quiz.ts`）
- `sections[].quizId` ↔ 该章末阶段卷 id（无卷则不写）
- `lessons[].stepId`（如 `S01`）、`href`（通常 `/sim/<courseId>`）、`operations[]`（how / targets / quizId）
- `scoring`：`DEFAULT_COURSE_SCORING` + `practicePassLine` 等

---

## 2. Seed：管理端课程 + Pack 映射

**文件**：`web/src/data/seed.ts`

| 步骤 | 做什么 | 旋回范例 |
|---|---|---|
| 2.1 | `TEACH_COURSES` 增加一行：`id, title, type, ver, status, posts, hours, chapters[]` | `pxz-annual` · 三维实训 · 已发布 |
| 2.2 | `COURSE_PACKS` 注册：`"<courseId>": YOUR_PACK` | `"pxz-annual": PXZ_ANNUAL_PACK` |
| 2.3 | `chapters` 与 pack `sections[].title` **一致**（`migrateCourseContent` 也会从 pack 反写） | 技术准备 / 隔离验能 / 许可清料 |
| 2.4 | （可选）`COURSES` / `CHAPTERS`：学习中心卡片文案；**学员目录真源是 `teachCourses`** | `COURSES` 中 `pxz-annual` 一条 |
| 2.5 | （可选）`TEACH_COURSE_LIST_PRIORITY` 置顶 | `pxz-annual`, `crush-cogn` |
| 2.6 | **不要默认改** `personTasks` / `planInstances` / `papers` — 除非你明确要演示班次 | 见 §7 |

启动时：`createSeedData()` 克隆 `TEACH_COURSES`，`mergeTrainingDemo` → `migrateCourseContent` 为每门课 `ensureCoursePack`（无 pack 时从 `COURSE_PACKS[c.id]` 深拷贝）。

---

## 3. 阶段卷（仅演示；练习/考核不出卷）

旋回规则见 [`training-modes.md`](../sop-course-script/training-modes.md)。

| 步骤 | 位置 | 旋回范例 |
|---|---|---|
| 3.1 | Pack：`section.quizId` + `phaseId` | P02 → `pxz-annual-p02` |
| 3.2 | TypeScript 种子 | `web/src/data/pxzPhaseQuizzes.ts` → `PXZ_PHASE_QUIZ_SEEDS` |
| 3.3 | 人读 / 对账 JSON（可选） | `docs/pxz-phase-quiz-seeds.json` |
| 3.4 | 运行时合并 | `migratePxzAnnualQuizzes`（**仅 `c.id === "pxz-annual"`**） |

新课有阶段卷时：

1. 新建 `*PhaseQuizzes.ts`，导出 `*_PHASE_QUIZ_SEEDS`
2. 在 `course-editor.ts` 增加与 `migratePxzAnnualQuizzes` 同模式的 `migrate<Slug>Quizzes`，并在 `migrateCourseContent` 里调用  
   — 或暂时在 `teachCourses` 条目上预置 `quizzes` 数组（管理端会持久化到 localStorage）

`TeachQuiz` 字段：`id`, `title`, `phaseId`, `kind: "paper"`, `pass`, `minutes`, `questions`。

---

## 4. 仿真路由与页面（新课最容易漏）

| 类型 | 路由 | 实现 |
|---|---|---|
| 旋回类 pack 引擎（演示/练习/考核三模式） | `/sim/pxz-annual?mode=demo\|practice\|exam` | `SimPage` → `PxzAnnualPage` |
| 旧原型三维（衬板/认知） | `/sim/liner`, `/sim/cogn` | `SimPage` → `SagSimPage` |

**第二门「旋回同款」课当前不能仅靠 seed**：`PxzAnnualPage`、`session.pxzPractice` / `pxzDemo`、`phase-quiz` / `CoursePage` / `domain.courseProgress` 等多处写死 `pxz-annual`。

推荐路径（与用户确认后选一条）：

1. **通用化**（中长期）：`PxzAnnualPage` 收 `courseId`，session 改为 `session.simSop[courseId]`，phase-quiz 去掉 `pxz-annual` 字面量 — 一门实现多课共用。  
2. **复制改造**（短期）：新 `*SimPage.tsx`，复制 `PxzAnnualPage` 并替换 id / pack 常量 / 三维场景配置。  
3. **仅管理端可见**：只挂 `teachCourses` + pack，仿真页下一迭代再做（学员进 `/sim/new-id` 会落到 `SagSimPage`，不符合 SOP 剧本）。

`SimPage.tsx` 分叉示例：

```ts
if (id === "pxz-annual") return <PxzAnnualPage ... />;
// if (id === "your-course") return <YourCoursePage ... />;
return <SagSimPage id={id} />;
```

Pack 内课时链接：`courseLessonHref(courseId, "三维实训")` → `/sim/<courseId>`（`refreshLessonHrefs` 会刷 pack）。

---

## 5. 学员端显示

**路由**：`/course/<courseId>`（`CoursePage.tsx`，通用 `id` 参数）

| 能力 | 数据来源 | 旋回特殊逻辑 |
|---|---|---|
| 课头、章节目录 | `learnerCourse` + `teachPack` | — |
| 演示 / 练习入口 | `CoursePage` | `pxz-annual` 固定 `?mode=demo` 与无参练习 |
| 章末阶段卷节点 | `learnerChapterFlatUnits` + `sectionBoundQuiz` | 进度读 `session.pxzDemo` / `pxzPractice` |
| 阶段卷未做完入口 | 演示末步 deep link | `?mode=demo&step=S0x` |
| 练习及格线提示 | `pack.scoring.practicePassLine` | 读 `pxzPractice.score` |
| 是否在「我的课程」出现 | `learnerCourses` ← `personTasks[].objectId` | 须有已发布 `teachCourses` + 个人任务 |

**学员看不见新课**：检查 `teachCourses.status === "已发布"` 且该学员 `personTasks` 含 `type: "课程", objectId: <courseId>`（D 默认不自动加任务）。

进度：`learnerCourseProgressBreakdown`；旋回额外认 `session.sim.done.pxz`、演示/练习完结。

---

## 6. 管理端配置

**路由**：

- 列表：`/teach/courses`
- 单课：`/teach/courses/<id>?tab=info|chapters|quizzes`
- 信息子区：`section=base|cameras|models|scoring|history`
- 步骤 OP 编辑：`/teach/courses/<id>/steps/<stepId>`（`SopStepEditorPage`）

| Tab | 与 Pack 关系 |
|---|---|
| 基本信息 | 标题、岗位、版本、发布；升版 / 修订锁 |
| 章节目录 | 读 `course.pack.sections`；链到步骤编辑器 |
| 随堂测 | `course.quizzes`；阶段卷带 `phaseId` |
| 评分 | `pack.scoring`（及格线、扣分项等，`sim-scoring`） |
| 机位 / 模型 | `pack.cameras` / `pack.models`（`rebuildPackCatalog`） |

`migratePxzAnnualPack`：**仅旋回** — 从 `PXZ_ANNUAL_PACK` 合并 targets、phaseId、quizId、checkList 等。新课需对等函数或依赖完整 Pack 种子。

发布门禁：`coursePublishIssues`（章节非空、仿真课须有可玩步骤等）。

---

## 7. 考试 / 班次 / 待办（可选，须你点名才改 seed）

旋回范例：

- 试卷 `paper-pxz`，`simCourseId: "pxz-annual"`
- 场次 `tpl-pxz-exam`、`examRules`、`migratePxzCourse` 兜底写入
- 模板任务 `tt-mx-pxz` / `tt-pxz-e` 挂 `pxz-annual` 或 `paper-pxz`

新课若要「考完理论再考实训」：复制该模式，改 `paperId` / `simCourseId` / `courseId` 一致。

---

## 8. 发布后验证

```powershell
cd d:\My\dsy\dzw-px\web
npm run dev
```

| 角色 | URL | 检查 |
|---|---|---|
| 管理 | <http://127.0.0.1:5176/admin/login> `admin/1234` | 课程列表有新课；章/步骤/评分/随堂测可打开 |
| 学员 | <http://127.0.0.1:5176/login> `gang/1234` | 有任务时 `/learn` → `/course/<id>`；演示/练习链有效 |

脚本：`validate_all.py` 仍绿。

更新 **`docs/runtime-config-gap.md`**：列新课 id、专用 Page、session 字段、migrate 函数。

---

## 9. 旋回 `pxz-annual` 文件索引（对照用）

```
docs/sop-course-entity-s01-s10.json
docs/pxz-phase-quiz-seeds.json
web/src/data/pxzAnnualPack.ts      # COURSE_PACKS 真源
web/src/data/pxzPhaseQuizzes.ts
web/src/data/pxzAnnual.ts          # 回落 / 类型
web/src/data/pxzPipelineIds.ts
web/src/data/seed.ts               # TEACH_COURSES, COURSE_PACKS, COURSES
web/src/data/runtime.ts            # mergeTrainingDemo, migratePxzCourse
web/src/lib/course-editor.ts       # ensureCoursePack, migratePxzAnnualPack/Quizzes
web/src/lib/phase-quiz.ts          # 章 flat、阶段卷锁定（演示）
web/src/lib/domain.ts              # learnerCourses, courseProgress
web/src/pages/course/CoursePage.tsx
web/src/pages/sim/SimPage.tsx
web/src/pages/sim/PxzAnnualPage.tsx
web/src/pages/teach/TeachPages.tsx
web/src/pages/teach/SopStepEditorPage.tsx
```

---

## 10. 两课并存时的 id 约定

| 字段 | 约定 |
|---|---|
| `courseId` / `teachCourses.id` | 全站唯一 kebab |
| `pack.code` | 业务编码，如 `SOP-PXZ-ANNUAL` |
| `lessons[].stepId` | 课内唯一，如 `S01`（不同课可重复） |
| `operations[].id` | 建议 `S01.OP1` 带课前缀或课内唯一 |
| 阶段卷 `id` | 建议 `<courseId>-p02`，与 `section.quizId` 一致 |
| 试卷 `paper-*` | 与考试场次、`simCourseId` 同指一门仿真课 |