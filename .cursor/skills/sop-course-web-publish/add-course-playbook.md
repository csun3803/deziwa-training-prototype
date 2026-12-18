# 在现有项目上新增一门课程（以 `pxz-annual` 为范本）

阶段 **A** 导出且你确认进三维/挂课后做本清单（**与 B 默认同步**，不必等 C 冻结）。**新课默认 = 在 `web/` 上再挂一门课**，不是从零搭平台。

## 0. 进入 B+D 前

- [ ] `python docs/validate_all.py` 通过（entity ↔ Pack ↔ how）
- [ ] 手册对应已做过；你已确认：**可进三维** / **可挂课** / **一起做**
- [ ] 已定 **courseId**（kebab，如 `pxz-concave`、`pxz-beam`），与路由 `/course/:id`、`/sim/:id` 一致
- [ ] 已定 **仿真壳层策略**（见 §4）：旋回同款 pack 引擎 vs 旧版 `SimPage` 简化三维

---

## 1. 内容真源（阶段 A 产出，B+D 绑定；对照期回写走 C）

| 产物 | 定锥范例（推荐对照） | 新课通常位置 |
|---|---|---|
| 步骤 / OP 实体 | `docs/旋回破碎机定锥衬板更换/sop-course-entity-concave.json` | `docs/<课程名>/sop-course-entity-*.json` |
| 人读 md + xlsx | `docs/旋回破碎机定锥衬板更换/旋回破碎机定锥衬板更换-S01-S16-课程脚本/` | `docs/<课程名>/<批次>-课程脚本/` |
| 课包（sections、operations、scoring） | `web/src/data/pxzConcavePack.ts` | `web/src/data/<slug>Pack.ts` |
| 浮层单选题兜底（可选） | `web/src/data/pxzQuizBank.ts` | 同课 `*QuizBank.ts` 或 pack 内嵌 stem |
| 步骤 overlay（无 pack 回落） | `web/src/data/pxzAnnual.ts` | 仅旋回类引擎需要；见 `docs/runtime-config-gap.md` |
| 机位 / 模型主数据 | `web/src/data/pxzPipelineIds.ts` | 新课三维编号表 |

Pack 与实体字段同步（旋回管线）：

```powershell
cd d:\My\dsy\dzw-px
python docs\sync_entity_pack_fields.py
python docs\validate_all.py
```

同步说明见各课 `docs/<课程名>/entity-sync.md`（含 `_gen_*_pipeline_ids.py`）。`migrate*Pack` 会从种子重灌 Pack；改课后清浏览器培训 localStorage 或硬刷新管理端。

课包结构要点（对照 `PXZ_CONCAVE_PACK` 或 `PXZ_ANNUAL_PACK`）：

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
| Pack 引擎（演示/练习/考核） | `/sim/<courseId>?mode=…` | `SimPage` → `PxzAnnualPage`（`courseId` 驱动 pack） |
| 年度旋回 | `/sim/pxz-annual` | 同上（引擎内仍有年度回落，见 `runtime-config-gap.md`） |
| 已定锥 B 课 | `/sim/pxz-concave` | 同上 |
| 已定横梁 B 课 | `/sim/pxz-beam` | 同上 |
| 旧原型三维 | `/sim/liner`, `/sim/cogn` | `SagSimPage` |

### 第三门 SOP 课怎么挂（默认）

1. **`SimPage.tsx`**：为新 `courseId` 增加分支，仍渲染 **`PxzAnnualPage`**（与定锥/横梁相同），**不要**默认复制整页。  
2. **`seed.ts`**：`COURSE_PACKS`、`TEACH_COURSES`、`LEARNER_PROTOTYPE_COURSE_IDS`（学员目录白名单）。  
3. **阶段卷**：`migrate<Slug>Quizzes` 或 `teachCourses.quizzes`（年度特供 `migratePxzAnnualQuizzes` 仅 `pxz-annual`）。  
4. **三维**：训练层 / pick 坐标 → [b-course-patterns.md](../sop-course-script/b-course-patterns.md) §3。

未在 `SimPage` 挂上的 `courseId` 会落到 **`SagSimPage`**（非 SOP 剧本）。

### 何时才复制或拆页

- **复制 `PxzAnnualPage`**：仅当新设备/壳层与旋回完全不同（当前无此需求）。  
- **仅管理端、暂不做三维**：只挂 `teachCourses` + pack；学员 `/sim/new-id` 不可用，须明示。

`SimPage.tsx` 示例：

```ts
const PACK_ENGINE_IDS = new Set(["pxz-annual", "pxz-concave", "pxz-beam", "your-course"]);
if (id && PACK_ENGINE_IDS.has(id)) return <PxzAnnualPage courseId={id} ... />;
return <SagSimPage id={id} />;
```

（以仓库现行 `SimPage.tsx` 为准；新 ID 按上表集合扩展。）

Pack 课时链：`courseLessonHref(courseId, "三维实训")` → `/sim/<courseId>`。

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

**学员看不见新课**：检查 `teachCourses.status === "已发布"` 且该学员 `personTasks` 含 `type: "课程", objectId: <courseId>`（D 默认不自动加任务）。原型学员目录另有白名单 `LEARNER_PROTOTYPE_COURSE_IDS`（`pxz-annual` / `pxz-concave` / `pxz-beam`）：新课要进学员端须写入该数组。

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

## 9. 文件索引（对照用）

**定锥 `pxz-concave`（文档 + 挂课范例）**

```
docs/旋回破碎机定锥衬板更换/sop-course-entity-concave.json
docs/旋回破碎机定锥衬板更换/旋回破碎机定锥衬板更换-S01-S16-课程脚本/
docs/旋回破碎机定锥衬板更换/entity-sync.md
web/src/data/pxzConcavePack.ts
web/src/data/pxzConcavePhaseQuizzes.ts
web/src/data/pxzConcavePipelineIds.ts
```

**横梁 `pxz-beam`（B 课，挂课对标定锥）**

```
docs/旋回破碎机横梁部更换/sop-course-entity-beam.json
docs/旋回破碎机横梁部更换/旋回破碎机横梁部更换-S01-S26-课程脚本/
web/src/data/pxzBeamPack.ts
web/src/data/pxzBeamPhaseQuizzes.ts
web/src/data/pxzBeamPipelineIds.ts
```

**年度 `pxz-annual`（引擎回落较多，见 runtime-config-gap）**

```
docs/旋回破碎机年度检修/sop-course-entity-s01-s10.json
docs/旋回破碎机年度检修/旋回年度检修-S01-S10-课程脚本/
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