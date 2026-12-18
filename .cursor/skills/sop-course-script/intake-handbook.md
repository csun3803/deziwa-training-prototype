# 手册类输入 · 抽取要点

**先于本文**：任何读手册、写摘录或 0a 之前，须完成 [intake-scope.md](intake-scope.md) **资料范围**对话确认。

**输入目录（破碎站，默认）**

`D:\My\袋鼠云\迪兹瓦\迪兹瓦数字孪生工厂系列\场景4-孪生三维仿真培训平台\破碎站SOP相关`

其他设备：在同级的 `场景4-…` 下建类似 `＜设备＞SOP相关` 夹，Skill 中把「输入根路径」换掉即可。

## 文件角色

| 文件 | 抽取用于 |
|---|---|
| `PSZ2000-B破碎站检修流程与检修零件手册.docx` | **主真源**：检修工序顺序、章节编号、零件/工装表、力矩与注意事项 → 阶段/步骤/风险/操作指引、`manualRef` |
| `破碎站部件详细内容(1).pptx` | 部件名称、部位关系、可点选对象中文名 → `targets[].label`、步骤标题、风险提示用词 |
| `半固定式旋回破碎站安装介绍.ppt` | 安装/空间关系、机位视角语境 → 默认机位、`sceneProps`、整步 `animationId` 命名语境 |
| `~$*.docx` | Office 锁文件，**跳过** |

**明确不用作脚本输入**

| 文件 | 原因 |
|---|---|
| `场景4-…/三大机零件确认表.xlsx` | CAD 建模协同表；与培训工序真源无关。模型细度由 **手册 + 已确认方案** 定，不得引用表中「年度SOP影响」「后置建模」列 |
| `docs/旋回破碎机年度检修/sop-psz2000-annual-overhaul.md` | 年度策划长稿，非手册替代品；B 课从手册 5.x 重抽 |
| 从既有 S01–S33 **拆段充数** | 步序与范围须手册本章自洽 |

B 课拆解粒度对照：手册 **表 2-1**（部件更换检修）、**表 8-1**（判废）、**5.x 节** 拆卸/安装条文；年度课仅作 **入口/引流** 参照（如 S10→定锥专课）。

## Agent 读二进制文档

1. 优先让用户提供已导出的 `.md` / `.txt` 放在输入目录或 `docs/<课程中文名>/intake/`（可选，便于 diff）。
2. 否则在 Shell 抽取正文（示例，需本机有 `python-docx` / `python-pptx`）：

```powershell
pip install python-docx python-pptx
python -c "
from docx import Document
p = r'D:\My\袋鼠云\迪兹瓦\迪兹瓦数字孪生工厂系列\场景4-孪生三维仿真培训平台\破碎站SOP相关\PSZ2000-B破碎站检修流程与检修零件手册.docx'
for para in Document(p).paragraphs[:80]:
    if para.text.strip(): print(para.text)
"
```

3. 读完足够篇幅后：**0a 想法 → 0b [plan-template.md](plan-template.md) 总体方案**，用户确认后再进入 **阶段 A**（摘录 → entity/Pack → `build_sop_docs` 生成 md/xlsx）。流程见 [workflow-pipeline.md](workflow-pipeline.md)。

## 从手册段落到「完整脚本」交付物

| 交付 | 路径（定锥 S01–S16 范例） |
|---|---|
| 课程文件夹 | `docs/旋回破碎机定锥衬板更换/`（新课见 `docs/_template-course/README.md`） |
| 实体 JSON | `…/sop-course-entity-concave.json` |
| Web 课包 | `web/src/data/pxzConcavePack.ts` |
| intake | `…/intake/` |
| 人读稿 + 表 | `…/旋回破碎机定锥衬板更换-S01-S16-课程脚本/*.md`、`.xlsx` |
| 迁号 / 挂课 | `…/entity-sync.md` |

「完整脚本」= 上述 JSON + 课包 + **子目录 md/xlsx** 一次齐，且 `validate_all.py` 通过。

## 手册 → 课程结构（不依赖既有 S 编号）

1. **定课包范围**：例如「年度主要机械检修」对应手册哪些章（不含定锥衬板整换等需另课）。
2. **划阶段 Pxx**：按手册大块（准备 / 隔离清料 / 解体 / 检查 / 回装试车）映射，不必与手册章号 1:1。
3. **划步骤 Sxx**：一步 = 学员在三维里的一次「工序节拍」；手册连续小步可合并，但**安全闸门**（隔离、验能、清料、试车）须独立成步。
4. **每步 operations**：能点选/拿工具的 → 操作链；必须口答的 → 浮层单选 + `quizId`；多点核对 → 场景多选题。写 OP **前**，`00-手册摘录.md` 须已按 **子条（1）（2）…** 写出该步装/拆顺序；涂剂、预紧、测量等注明 **对象 + 小节号**（见 [op-design.md](op-design.md) §9）。
5. **题库**：规程必答点 → 步骤内浮层单选题 Q；阶段随堂测在阶段末另写复习题（不入操作链，口径见 [training-modes.md](training-modes.md)）。写题即按「选项写法」+ `answer = i % 4`；导出后同一轮审计/打散（[b-course-patterns.md](b-course-patterns.md) §5），不等用户点优化。
6. **否决与安全**：手册红字/强制顺序 → `veto`、步骤 `risk`、课程总览否决表（策划长稿或 conventions 备注）。

## 完整度自检（生成结束时）

统一用 [self-check.md](self-check.md)；要点：

- [ ] 与已确认总体方案一致
- [ ] 手册关键工序有映射；无未解释跳步
- [ ] **全课 OP 反查**无逻辑 ✗（[self-check.md](self-check.md)「〇」1b）；无手册子条支撑的 OP = 0（或全部标待确认）
- [ ] `validate_all.py` 通过（含浮层/阶段卷 A–D 位次）；`build_sop_docs.py` 已跑