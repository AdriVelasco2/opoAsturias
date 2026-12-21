"""Compila temas HTML del nuevo estándar editorial a PDF y sincroniza revision.js.

Uso:
    python3 edicion/maquetar.py I-1 G-8
    python3 edicion/maquetar.py            # compila todos los HTML en edicion/temas/
"""
from __future__ import annotations

import datetime
import json
import re
import sys
from pathlib import Path
from weasyprint import HTML

D = Path(__file__).resolve().parent
ROOT = D.parent
TEMAS_HTML = D / "temas"


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8-sig")


def expected_question_ids(topic: str) -> set[str]:
    """Recopila todos los IDs de pregunta de revision.js que pertenecen al tema."""
    ids: set[str] = set()
    links = json.loads(read_text(D / "enlaces.json"))
    for qid, loc in links.items():
        if loc.startswith(topic + "/"):
            ids.add(qid)

    rt = json.loads(read_text(D / "refuerzo-tai.json"))["temas"]
    for sub in rt.get(topic, []):
        for nota in sub["notas"]:
            ids.update(nota["ids"])

    if topic != "III-5":
        for g in range(5):
            for i in range(5):
                ids.add(f"repaso1-{topic}-{g}-{i}")
    return ids


def extract_page_map(doc) -> tuple[list[list], dict[str, int]]:
    """Extrae índice (h2[data-toc]) y mapa anchor -> página 1-indexada del layout real."""
    toc: list[list] = []
    seen_toc: set[str] = set()
    anchors: dict[str, int] = {}

    for page_num, page in enumerate(doc.pages, 1):
        for box in page._page_box.descendants():
            el = getattr(box, "element", None)
            if el is None:
                continue
            attrib = getattr(el, "attrib", None)
            if not attrib:
                continue

            toc_title = attrib.get("data-toc")
            if toc_title and toc_title not in seen_toc:
                seen_toc.add(toc_title)
                toc.append([toc_title, page_num])

            el_id = attrib.get("id")
            if el_id and el_id not in anchors:
                anchors[el_id] = page_num

            raw_anchors = attrib.get("data-anchors")
            if raw_anchors:
                for token in raw_anchors.split():
                    if token not in anchors:
                        anchors[token] = page_num

    return toc, anchors


def compile_topic(topic: str) -> tuple[Path, int, list[list], dict[str, int]]:
    src = TEMAS_HTML / f"{topic}.html"
    if not src.exists():
        raise FileNotFoundError(f"No existe la fuente HTML: {src}")

    doc = HTML(filename=str(src)).render()
    toc, anchors = extract_page_map(doc)

    expected = expected_question_ids(topic)
    missing = sorted(expected - set(anchors))
    if missing:
        raise ValueError(
            f"{topic}: faltan {len(missing)} anclajes en data-anchors: "
            + ", ".join(missing[:15])
            + (" ..." if len(missing) > 15 else "")
        )

    out_pdf = ROOT / ("III-5-identidades.pdf" if topic == "III-5" else f"temas/{topic}.pdf")
    doc.write_pdf(str(out_pdf))

    qpages = {qid: anchors[qid] for qid in sorted(expected)}
    return out_pdf, len(doc.pages), toc, qpages


def update_revision_js(
    updated_contents: dict[str, list[list]],
    updated_pages: dict[str, int],
    review_date: str | None = None,
) -> None:
    rev_path = ROOT / "revision.js"
    raw = read_text(rev_path)

    m_contents = re.search(r"  contents: (\{.*?\}),\n  pages: ", raw, re.S)
    m_pages = re.search(r"  pages: (\{.*?\})\n\};", raw, re.S)
    if not m_contents or not m_pages:
        raise RuntimeError("No se pudo analizar la estructura de revision.js")

    contents = json.loads(m_contents.group(1))
    pages = json.loads(m_pages.group(1))

    for topic, toc in updated_contents.items():
        contents[topic] = toc
    pages.update(updated_pages)

    prefix = raw[: m_contents.start()]
    if review_date:
        prefix = re.sub(r"date: '\d{4}-\d{2}-\d{2}'", f"date: '{review_date}'", prefix, count=1)

    suffix = raw[m_pages.end() :]
    new_text = (
        prefix
        + "  contents: "
        + json.dumps(contents, ensure_ascii=False, indent=2)
        + ",\n  pages: "
        + json.dumps(pages, ensure_ascii=False, indent=2)
        + "\n};"
        + suffix
    )
    rev_path.write_text(new_text, encoding="utf-8")


def main() -> None:
    topics = sys.argv[1:] or sorted(p.stem for p in TEMAS_HTML.glob("*.html"))
    if not topics:
        print("No hay temas HTML en edicion/temas/", file=sys.stderr)
        sys.exit(1)

    all_contents: dict[str, list[list]] = {}
    all_pages: dict[str, int] = {}

    for topic in topics:
        out_pdf, n_pages, toc, qpages = compile_topic(topic)
        all_contents[topic] = toc
        all_pages.update(qpages)
        print(f"{topic}: {n_pages} págs -> {out_pdf.relative_to(ROOT)} ({len(toc)} secciones, {len(qpages)} enlaces)")
        for title, pg in toc:
            print(f"    p.{pg:2d}  {title}")

    today = datetime.date.today().isoformat()
    update_revision_js(all_contents, all_pages, review_date=today)
    print(f"revision.js actualizado ({today}, {len(all_pages)} enlaces revisados).")


if __name__ == "__main__":
    main()
