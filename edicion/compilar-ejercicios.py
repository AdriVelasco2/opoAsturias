"""Compila los archivos edicion/ejercicios/<ID>.json en ejercicios.js para la web.

Uso:
    python3 edicion/compilar-ejercicios.py
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

D = Path(__file__).resolve().parent
ROOT = D.parent
SRC_DIR = D / "ejercicios"
OUT_JS = ROOT / "ejercicios.js"
BLOCK_ORDER = {"G": 0, "I": 1, "II": 2, "III": 3}


def topic_sort_key(tid: str) -> tuple[int, int]:
    prefix, num = tid.split("-")
    return (BLOCK_ORDER[prefix], int(num))


def valid_topics() -> set[str]:
    raw = (ROOT / "programa.js").read_text(encoding="utf-8")
    # Extraer claves "id": "..." sin depender de Node
    import re
    return set(re.findall(r"id:'([A-Z]+-\d+)'|\"id\":\s*\"([A-Z]+-\d+)\"", raw) and [
        a or b for a, b in re.findall(r"id:'([A-Z]+-\d+)'|\"id\":\s*\"([A-Z]+-\d+)\"", raw)
    ])


def load_and_validate() -> dict[str, dict]:
    known = {p.stem for p in D.glob("*.json") if "-" in p.stem and p.stem.split("-")[0] in BLOCK_ORDER}
    if not SRC_DIR.exists():
        return {}

    compiled: dict[str, dict] = {}
    seen_ids: set[str] = set()

    files = sorted(SRC_DIR.glob("*.json"), key=lambda p: topic_sort_key(p.stem))
    for path in files:
        tid = path.stem
        if tid not in known:
            raise ValueError(f"{path.name}: tema desconocido '{tid}'")

        data = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            raise ValueError(f"{path.name}: el JSON raíz debe ser un objeto")
        if data.get("topic") != tid:
            raise ValueError(f"{path.name}: 'topic' debe ser '{tid}', encontrado {data.get('topic')!r}")

        guide_title = data.get("guideTitle")
        if not isinstance(guide_title, str) or not guide_title.strip():
            raise ValueError(f"{path.name}: 'guideTitle' debe ser una cadena no vacía")

        guide = data.get("guide")
        if guide is not None:
            if not isinstance(guide, list) or not all(isinstance(g, str) and g.strip() for g in guide):
                raise ValueError(f"{path.name}: 'guide' debe ser una lista de cadenas no vacías")

        items = data.get("items")
        if not isinstance(items, list) or not items:
            raise ValueError(f"{path.name}: 'items' debe ser una lista no vacía")

        for idx, item in enumerate(items, 1):
            if not isinstance(item, dict):
                raise ValueError(f"{path.name}: item #{idx} debe ser un objeto")
            for req in ("id", "title", "level", "prompt", "solution"):
                val = item.get(req)
                if not isinstance(val, str) or not val.strip():
                    raise ValueError(f"{path.name}: item #{idx} carece de '{req}' válido")
            iid = item["id"].strip()
            if iid in seen_ids:
                raise ValueError(f"{path.name}: id duplicado '{iid}'")
            seen_ids.add(iid)

            if "options" in item and item["options"] is not None:
                opts = item["options"]
                if not isinstance(opts, list) or not opts or not all(isinstance(o, str) and o.strip() for o in opts):
                    raise ValueError(f"{path.name}: item '{iid}' tiene 'options' inválido")

        entry = {
            "topic": tid,
            "guideTitle": guide_title.strip(),
            "items": items,
        }
        if guide:
            entry["guide"] = [g.strip() for g in guide]
        compiled[tid] = entry

    return compiled


def main() -> None:
    try:
        data = load_and_validate()
    except Exception as exc:
        print(f"ERROR validando ejercicios: {exc}", file=sys.stderr)
        sys.exit(1)

    OUT_JS.write_text(
        "window.topicExercises = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    total_items = sum(len(v["items"]) for v in data.values())
    print(f"ejercicios.js actualizado: {len(data)} temas, {total_items} ejercicios.")


if __name__ == "__main__":
    main()
