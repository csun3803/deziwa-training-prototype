"""按步骤顺序将定锥课 *PXZ02* 流水重排为 001 起，并写对照表。"""
from __future__ import annotations

from pathlib import Path

from concave_id_v2 import apply_id_mapping, renumber_entity_file, write_mapping_artifact

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
ENTITY = HERE / "sop-course-entity-concave.json"
MAP_OUT = HERE / "concave-id-step-order-map.json"

FILES = [
    HERE / "_gen_concave_entity.py",  # applied in __main__ after entity
    HERE / "_gen_concave_pack.py",
    HERE / "ue_concave_clips.py",
    ROOT / "web" / "src" / "data" / "pxzConcavePack.ts",
    ROOT / "web" / "src" / "data" / "pxzConcavePipelineIds.ts",
    ROOT / "web" / "src" / "lib" / "sim-camera-view.ts",
    ROOT / "web" / "src" / "lib" / "lesson-scene-layers.ts",
    ROOT / "web" / "src" / "components" / "sim" / "CrusherModel.ts",
    ROOT / "web" / "src" / "components" / "sim" / "CrusherCanvas.tsx",
    ROOT / "web" / "src" / "pages" / "sim" / "PxzAnnualPage.tsx",
    ROOT / ".cursor" / "skills" / "sop-course-script" / "model-catalog.md",
    HERE / "旋回破碎机定锥衬板更换-课程脚本" / "旋回破碎机定锥衬板更换-课程脚本文稿.md",
]


def main() -> None:
    mapping = build_from_current_entity()
    for path in FILES:
        if not path.is_file():
            print("skip missing", path)
            continue
        text = path.read_text(encoding="utf-8")
        new_text = apply_id_mapping(text, mapping)
        if new_text != text:
            path.write_text(new_text, encoding="utf-8", newline="\n")
            print("updated", path.relative_to(ROOT))
    write_mapping_artifact(mapping, ENTITY, MAP_OUT)
    print("wrote", MAP_OUT.relative_to(ROOT))


def build_from_current_entity() -> dict[str, str]:
    import json
    from concave_id_v2 import build_step_order_mapping

    entity = json.loads(ENTITY.read_text(encoding="utf-8"))
    return build_step_order_mapping(entity)


if __name__ == "__main__":
    # 先改 entity（真源），再改其余文件
    # 若曾链式替换污染 id，先跑 recover_and_renumber_concave.py
    mapping = renumber_entity_file(ENTITY)
    gen = HERE / "_gen_concave_entity.py"
    if gen.is_file():
        gen.write_text(
            apply_id_mapping(gen.read_text(encoding="utf-8"), mapping),
            encoding="utf-8",
            newline="\n",
        )
        print("updated", gen.relative_to(ROOT))
    for path in FILES:
        if path == gen or not path.is_file():
            continue
        text = path.read_text(encoding="utf-8")
        new_text = apply_id_mapping(text, mapping)
        if new_text != text:
            path.write_text(new_text, encoding="utf-8", newline="\n")
            print("updated", path.relative_to(ROOT))
    write_mapping_artifact(mapping, ENTITY, MAP_OUT)
    print("wrote", MAP_OUT.relative_to(ROOT))
    print("rows", len(mapping))