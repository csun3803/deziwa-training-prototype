# 横梁部 · 实体与人读文档同步

## 真源与 Web

| 内容 | 路径 |
|---|---|
| 课程实体 | `sop-course-entity-beam.json` ↔ `web/src/data/pxzBeamPack.ts` |
| 阶段随堂测 | `pxz-beam-phase-quiz-seeds.json` ↔ `web/src/data/pxzBeamPhaseQuizzes.ts` |
| 编号主数据 | `web/src/data/pxzBeamPipelineIds.ts` |
| 浮层题库 | `web/src/data/pxzBeamQuizBank.ts` |

```powershell
cd d:\My\dsy\dzw-px
python docs/旋回破碎机横梁部更换\build_beam.py
python docs\validate_all.py
```

人读产出：`旋回破碎机横梁部更换-S01-S26-课程脚本/`。

**clipId / cameraId**：0b 约定 JSON 操作链留空，由 UE 回填；`export_beam_docs.py` **不**回写这两类字段。
