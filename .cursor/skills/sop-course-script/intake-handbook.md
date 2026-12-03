# 手册类输入 · 抽取要点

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

仓库内 `docs/sop-psz2000-annual-overhaul.md` 是**曾从手册整理出的策划长稿**，不是生成流程的输入起点；新课应**直接从手册重抽**，再写出 entity JSON 与人读稿。

## Agent 读二进制文档

1. 优先让用户提供已导出的 `.md` / `.txt` 放在输入目录或 `docs/intake/<课程>/`（可选，便于 diff）。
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

3. 抽取后先产出 **`docs/intake/<课程>/00-手册摘录.md`**（章节索引 + 关键表），再进入脚本生成；避免未读手册就写 JSON。

## 从手册段落到「完整脚本」交付物

| 交付 | 路径（破碎站年度示例） |
|---|---|
| 实体 JSON | `docs/sop-course-entity-s01-s10.json`（新课改文件名与 steps 范围） |
| Web 课包 | `web/src/data/pxzAnnualPack.ts` |
| 机位/模型主数据 | `web/src/data/pxzPipelineIds.ts` |
| 人读稿 + 表 | `docs/旋回年度检修-S01-S10-课程脚本/*.md`、`.xlsx` |
| 可选策划长稿 | `docs/sop-psz2000-annual-overhaul.md`（全课说明，**后写或同步摘要**） |

「完整脚本」= 上述 JSON + 课包 + **子目录 md/xlsx** 一次齐，且 `validate_all.py` 通过。

## 手册 → 课程结构（不依赖既有 S 编号）

1. **定课包范围**：例如「年度主要机械检修」对应手册哪些章（不含定锥衬板整换等需另课）。
2. **划阶段 Pxx**：按手册大块（准备 / 隔离清料 / 解体 / 检查 / 回装试车）映射，不必与手册章号 1:1。
3. **划步骤 Sxx**：一步 = 学员在三维里的一次「工序节拍」；手册连续小步可合并，但**安全闸门**（隔离、验能、清料、试车）须独立成步。
4. **每步 operations**：能点选/拿工具的 → 操作链；必须口答的 → 浮层单选 + `quizId`；多点核对 → 场景多选题。
5. **题库**：手册复习题、规程必答点 → 步骤内闸门 Q + 阶段随堂测（阶段末，不入操作链）。
6. **否决与安全**：手册红字/强制顺序 → `veto`、步骤 `risk`、课程总览否决表（策划长稿或 conventions 备注）。

## 完整度自检（生成结束时）

- [ ] 手册规定的关键工序在 steps 中均有对应，且无未解释的跳步
- [ ] 每步至少 1 条 `guide`；scene_select 有 `targets` 或等价浮层题
- [ ] 工装/零件表中的培训关键项进入 S01 或相关步 targets
- [ ] `build_sop_docs.py` 已跑；md 中操作表与 JSON 条数一致
- [ ] `validate_all.py` 通过