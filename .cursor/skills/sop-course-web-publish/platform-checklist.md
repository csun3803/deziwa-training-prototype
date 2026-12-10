# 阶段 D · 发布自查

对照 [add-course-playbook.md](add-course-playbook.md)。`pxz-annual` 可作为回归样本。

## 数据与校验

- [ ] `python docs\validate_all.py` 仍通过（D 未改坏 entity / Pack / how）
- [ ] `courseId` 在 `TEACH_COURSES` 与 `COURSE_PACKS` **同键**
- [ ] `chapters[]` 与 pack `sections[].title` 一致（或接受 migrate 后反写结果）
- [ ] Pack 每课时：`stepId`、`title`、`href`（`/sim/<courseId>`）、`operations` 非空（仿真课）

## 阶段卷（若有）

- [ ] 有卷的章：`section.phaseId` + `section.quizId`
- [ ] `teachCourses.quizzes` 含对应卷：`phaseId`、`pass`、`questions`
- [ ] 种子 TS/JSON 与 pack 一致；旋回外课程有 **migrate*Quizzes** 或预置 quizzes
- [ ] 演示：章末出现卷节点；练习/考核 **不出现** 阶段卷拦路（见 training-modes）
- [ ] 题面：复习本阶段已出现内容；正确项无新知识点；非浮层原题拷贝（见 training-modes 出题口径）

## 仿真与路由

- [ ] `SimPage`（或路由表）已指向正确页面，**非误用 `SagSimPage`**
- [ ] Pack `refreshLessonHrefs` / 课时 `href` 与路由一致
- [ ] `docs/runtime-config-gap.md` 已记录新课专用 Page、session 键、写死 id

## 学员端

- [ ] `teachCourses.status === "已发布"`
- [ ] 目标学员 `personTasks` 含 `objectId: <courseId>`（若需出现在「我的课程」）
- [ ] `/course/<courseId>`：章节目录、演示/练习入口可点
- [ ] 演示 `?mode=demo`；练习默认路由；考核入口（若配置）可达
- [ ] 阶段卷：未完成锁定、完成后可回看（旋回：`reviewQid` / demo deep link）
- [ ] `pack.scoring` 与课程页及格线展示一致

## 管理端

- [ ] `/teach/courses` 列表可见（可选置顶 priority）
- [ ] 单课：基本信息、章节目录、随堂测、评分（仿真课还有机位/模型）
- [ ] `/teach/courses/<id>/steps/<stepId>` 与 pack operations 一致
- [ ] 发布/升版流程无 `coursePublishIssues` 阻断

## 可选范围（默认不做）

- [ ] `papers` / `examRules` / `simCourseId` 与仿真课一致
- [ ] `tplTasks` / `personTasks` / `planInstances` 演示数据
- [ ] `COURSES` 学习中心卡片文案

## 回归命令

```powershell
cd d:\My\dsy\dzw-px\web
npm run dev
```

管理 <http://127.0.0.1:5176/admin/login> · 学员 <http://127.0.0.1:5176/login>