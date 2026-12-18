# 主轴部 · 实体与人读文档同步

## 真源与 Web

| 内容 | 路径 |
|---|---|
| 课程实体 | `sop-course-entity-shaft.json` ↔ `web/src/data/pxzShaftPack.ts` |
| 阶段随堂测 | `pxz-shaft-phase-quiz-seeds.json` ↔ `web/src/data/pxzShaftPhaseQuizzes.ts` |
| 编号主数据 | `web/src/data/pxzShaftPipelineIds.ts` |
| 浮层题库 | `web/src/data/pxzShaftQuizBank.ts` |

```powershell
cd d:\My\dsy\dzw-px
python docs\旋回破碎机主轴部更换\build_shaft.py
python docs\validate_all.py
```

人读产出：`旋回破碎机主轴部更换-S01-S31-课程脚本/`。

**clipId / 操作 cameraId**：0b 约定操作链留空，由 UE 回填；步骤级建议机位可写。`export_shaft_docs.py` **不**回写 clipId。
