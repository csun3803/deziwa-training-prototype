# 方案与实现 · 补充决策清单

生成总体方案时逐条过一遍；无关项写 N/A。

**凡勾选不了或手册无依据的项**：不得默认，转入 `plan-template`「待你确认」表，等你答复后再定稿。

**会话已确认**：用户在当前对话已明确写死的项，记入方案「已确认（会话）」；checklist 里对应条目标为 N/A，不重复追问。

## 课程类型（最先确认）

- [ ] 已选定 **A 年度检修** 或 **B 易损件/部件拆分**（见 [course-archetypes.md](course-archetypes.md)）
- [ ] B 课：手册 **表 2-1 部件更换** 与第 5 章对应节已对齐
- [ ] B 课：入口工况（如主轴已吊出）与年度课续训/校验已写明
- [ ] B 课：交互 **A/B/C** 已选（默认提议 C）；高危工序点选/动画分工已列表
- [ ] B 课：同型多层是否「首层完整 + 余层压缩」已写明
- [ ] A 课：专件整换是否只做引流、整换是否在 B 课
- [ ] **未使用** `三大机零件确认表.xlsx` 作为建模或步骤依据

## 业务与合规

- [ ] 培训脚本免责声明：不替代厂家说明书与书面确认
- [ ] 输入手册版本/日期记入方案（便于以后 diff）
- [ ] 考核否决是否与手册「强制顺序/禁止行为」一一对应

## 课程结构

- [ ] 公共前置步（隔离、验能、清料）是否与本课打包还是多课复用同一脚本 ID
- [ ] 阶段边界与解锁：演示阶段卷不及格是否卡阶段（练习/考核不出阶段卷）；**P01 默认不挂阶段卷**（开工 QH01），例外写 0b
- [ ] 步骤内浮层单选题 Q vs 阶段随堂测：不混进同一条 operation 链；阶段卷出题口径见 [training-modes.md](training-modes.md)
- [ ] 操作链仅用五种 how（见 [reference.md](reference.md)）；人读 **操作类型** 与原型下拉一致；诊断清单 = **场景点选** + `listGen` / `diagnosisList`，不用「浮层确认」新建
- [ ] 无完工确认类场景点选；`clipNote` 可分镜（[op-design.md](op-design.md)）
- [ ] 方案已列出拟用的扩展字段（unlock、checkList、veto…），且你已确认；无第六种 how / 未确认字段
- [ ] 三模式差异（阶段卷、否决、checkList）与 [training-modes.md](training-modes.md) 一致

## 三维与模型

- [ ] **细度**：一次点选代表的对象粒度（工位 / 设备 / 子部件）
- [ ] **05 清单**：全部 modelId 进 05；模型师只做出模行；热区 `ueAsset:false` + sceneNote（[model-catalog.md](model-catalog.md)）
- [ ] 手册有但三维未建的对象：文案步、浮层题、或标「UE 待建模」
- [ ] 干扰项是否仅来自手册明确误操作（避免发明危险行为）
- [ ] `sceneReveal` / `onPass`：是否在方案中批准使用
- [ ] 工装托盘、隔离台等 `sceneProps` 与哪几步绑定
- [ ] **无关模型不显示**：共用场景只显本课操作链 modelId（[reconcile-3d.md](reconcile-3d.md)；B 课机位/拆装同件 [b-course-patterns.md](b-course-patterns.md) §3）

## 机位与动画

- [ ] 步骤 `animationId`、操作 `clipId` 命名空间（新课 course slug）
- [ ] 人读 xlsx 机位列空给 UE vs JSON 预填 `JW***`（与现旋回年度惯例一致则注明）
- [ ] `clipNote` 与学员 `guide` 分工

## 文案与阅卷

- [ ] `learnerCopy`：现场说法，无元叙述；`guide`/`prompt` 不点名零件与方位（见 [op-design.md](op-design.md)）
- [ ] 拆装闭环：清洁 / 去毛刺 / 涂剂 / 压环回装均有独立 OP
- [ ] 浮层题选项可辨析、答案唯一；解析来源于手册；正确项不要明显长于干扰项（[training-modes.md](training-modes.md)「选项写法」）——**A 首次生成即按此写，导出后同一轮改完**
- [ ] 阶段随堂测：正确项知识点须在该卷**之前**出现过（与浮层题相近不论）；禁止新知识点
- [ ] 浮层 + 阶段卷正确项 A–D 尽量均匀（`i % 4` / `_rebalance_quiz_opts`）；`validate_all` 含 `validate_quiz_answers`
- [ ] 管理端可编辑字段与导出表列一致（如无单独 onPass 三列）

## 工程与仓库

- [ ] 新课文件名：`sop-course-entity-*.json`、Pack 名、`export_entity_xlsx` 产出目录
- [ ] `validate_op_how` / `validate_pack_entity` 路径是否仍写死 pxz-annual
- [ ] `runtime-config-gap.md`：本课步骤是否仍靠 `pxzAnnual.ts` 回落
- [ ] 是否需同步 `pxzPhaseQuizzes.ts` / 浮层单选题种子
- [ ] 管理端课程种子 `TeachCourse` 是否新建

## 协同角色

- [ ] UE：资产、动画、部分浮层（`uiOwner`）
- [ ] 电气：培训中为「学员点选确认」还是省略
- [ ] 策划/安全：否决表与风险文案谁签字（流程上，非 JSON 字段）

## 分批交付（与「一步全课」二选一，0b 写明）

- [ ] 本批范围：全 S 段一步交付，还是 S01–Sn 可玩 + 后续 catalog/占位
- [ ] 若分批：后续步在 entity 占位还是暂不写入；Web 是否 `demoThroughStep` 等由 plan 定，不默认禁止或强制 catalog
- [ ] 每批仍须 `validate_all` + 手册映射表更新；entity `notes` / 课 README 写清「当前可玩到哪一步」
- [ ] **生成后**：手册章节↔S.OP 对应表已输出；步骤划分（单操作并入、是否混章、手册编号调序）已评审，见 [self-check.md](self-check.md)「〇」