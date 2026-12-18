# 新课程 · `docs/` 文件夹模板

在 **`docs/` 下新建一门课 = 新建一个课程文件夹**，**真源、intake、导出脚本、人读 md/xlsx 均放在该文件夹内**（不在 `docs/` 根目录再摊平一份）。

参照现网两门课：

| 课程 | 文件夹 | courseId（Web） |
|---|---|---|
| 旋回年度主要机械检修 | [`../旋回破碎机年度检修/`](../旋回破碎机年度检修/) | `pxz-annual` |
| 旋回破碎机定锥衬板更换 | [`../旋回破碎机定锥衬板更换/`](../旋回破碎机定锥衬板更换/) | `pxz-concave` |

阶段 0 资料范围确认后，复制本目录结构改名为 `docs/<课程中文名>/`，再按清单填空。

---

## 推荐目录树

```
docs/<课程中文名>/
├── README.md                          # 课名、courseId、命令、指向 web Pack
├── entity-sync.md                     # 本课 validate / build_sop_docs 说明
├── intake/
│   ├── 00-手册摘录.md                 # 可选
│   └── 01-资料范围.md                 # 阶段 0 确认后可落盘
├── sop-course-entity-<slug>.json      # 实体真源
│   # 开课先在 docs/pipeline-id-registry.md 占 DD+S；编号见 skill model-id-naming.md
├── <slug>-phase-quiz-seeds.json       # 有阶段卷时
├── ue_<slug>_clips.py                 # clipId / animationId 命名
├── export_<slug>_docs.py              # 调年度 export_entity_xlsx 或同源逻辑
├── <交付批次>-课程脚本/               # 人读交付（子目录名可含步号范围）
│   ├── <同名>-课程脚本文稿.md
│   └── <同名>-课程脚本表.xlsx
└── （可选）sync_entity_pack_fields.py、策划长稿 .md/.xlsx
```

定锥课 **不** 必须把 `课程脚本` 放到 `docs/` 根下；应在 **`docs/<课程中文名>/<…>-课程脚本/`** 内（与年度课 `旋回年度检修-S01-S10-课程脚本` 同级概念）。

---

## 新建课检查清单

- [ ] 阶段 0 [资料范围](../../.cursor/skills/sop-course-script/intake-scope.md) 已确认
- [ ] 0b 总体方案已确认
- [ ] 已建 `docs/<课程中文名>/` 及上树
- [ ] `validate_pack_entity.py` 的 `COURSES` 增加 `(json, pack.ts, 课程编号)` 一行
- [ ] `validate_op_how.py` 同上（若用 how 校验）
- [ ] `docs/build_sop_docs.py` 增加对本课 `export_*_docs.main()` 调用
- [ ] `web/src/data/*Pack.ts`、`*PipelineIds.ts`、阶段 D 挂课见 [sop-course-web-publish](../../.cursor/skills/sop-course-web-publish/add-course-playbook.md)

---

## 导出脚本两种写法

**A. 与年度课同引擎**（推荐）：`export_<slug>_docs.py` 像 [`export_concave_docs.py`](../旋回破碎机定锥衬板更换/export_concave_docs.py) 一样 patch `export_entity_xlsx` 的路径与 `ue_*_clips`。

**B. 独立脚本**：复制 [`旋回破碎机年度检修/export_entity_xlsx.py`](../旋回破碎机年度检修/export_entity_xlsx.py) 到本课目录并改 `JSON_PATH`、`S01_S10_DIR` 等常量。

---

## 命名建议

| 项 | 建议 |
|---|---|
| 文件夹名 | 业务中文名，如 `定锥衬板更换` |
| JSON | `sop-course-entity-<英文slug>.json` |
| 课程脚本子目录 | `<批次简述>-课程脚本`，如 `旋回年度检修-S01-S10-课程脚本` |
| Web courseId | kebab，如 `pxz-concave` |