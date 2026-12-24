"""Assemble one PDF. The original PDF is never imported, modified or needed."""

from pathlib import Path

from calcform import add_forms
from pdfcore import (
    A,
    Box,
    D,
    F,
    H,
    I,
    N,
    S,
    Stream,
    W,
    annot,
    finish_defaults,
    pt_box,
    putlink,
    read,
    resize,
    stream,
)
from PIL import Image
from pypdf import PdfReader, PdfWriter
from pypdf.generic import BooleanObject as B
from pypdf.generic import Fit


def cover(w, folder, config, output):
    if not config.get("cover"):
        raw = PdfReader(output / "cover.pdf", strict=True)
        assert len(raw.pages) == 1
        return resize(w, raw.pages[0], W, H)
    with Image.open(folder / config["cover"]) as im:
        iw, ih = im.size
        assert im.mode == "RGB" and im.format == "PNG", "Ожидается непрозрачная RGB-обложка PNG"
        assert abs((W / H) / (iw / ih) - 1) < 0.001, "Обложка имеет другую пропорцию"
        raw = im.tobytes()
    page = w.add_blank_page(width=W, height=H)
    image = stream(
        w,
        raw,
        {
            N("/Type"): N("/XObject"),
            N("/Subtype"): N("/Image"),
            N("/Width"): I(iw),
            N("/Height"): I(ih),
            N("/ColorSpace"): N("/DeviceRGB"),
            N("/BitsPerComponent"): I(8),
        },
    )
    page[N("/Resources")] = D({N("/XObject"): D({N("/Cover"): image})})
    page[N("/Contents")] = stream(
        w, ("q\n%.8f 0 0 %.8f 0 0 cm\n/Cover Do\nQ\n" % (W, H)).encode("ascii")
    )
    return page


def outlines(w, book):
    w.add_outline_item("Обложка", 0, fit=Fit.fit())
    if book["first"] > 2:
        w.add_outline_item("Содержание", 1, fit=Fit.fit(), bold=True)
    if book["chunks"][0]["id"] == "preface":
        w.add_outline_item("Предисловие", book["first"] - 1, fit=Fit.fit())
    ids = book["starts"]
    for b in book["blocks"]:
        active = [t for t in b["topics"] if t["id"] in ids]
        if not active:
            continue
        parent = w.add_outline_item(
            "%02d  " % b["id"] + b["title"],
            ids[active[0]["id"]] - 1,
            fit=Fit.fit(),
            bold=True,
            is_open=False,
        )
        for topic in active:
            k = topic["id"]
            item = w.add_outline_item(
                k + "  " + topic["title"], ids[k] - 1, parent=parent, fit=Fit.fit(), is_open=False
            )
            ch = next(c for c in book["chunks"] if c["id"] == k)
            for row in book["report"]:
                if row["topic"] != k:
                    continue
                if row["calculators"]:
                    caption = "Калькулятор · " + row["calculators"][0]["doc"]
                elif row["n"] >= ch["quiz"]:
                    caption = row["title"]
                else:
                    continue
                w.add_outline_item(caption, row["page"] - 1, parent=item, fit=Fit.fit())


def quiz(w, acro, rows):
    button_appearances = {}

    def drawing(selected):
        if selected in button_appearances:
            return button_appearances[selected]
        if selected:
            content = "q .024 .262 .72 rg 0 0 15 15 re f 1 1 1 RG 1.88 w 1 J 1 j 3.1 7.15 m 6 4.2 l 12 11 l S Q"
        else:
            content = "q Q"
        obj = Stream()
        obj.set_data(content.encode("ascii"))
        obj.update(
            {
                N("/Type"): N("/XObject"),
                N("/Subtype"): N("/Form"),
                N("/FormType"): I(1),
                N("/BBox"): Box([0, 0, 15, 15]),
                N("/Resources"): D(),
            }
        )
        button_appearances[selected] = w._add_object(obj)
        return button_appearances[selected]

    gr = {}

    def addbuttons(pg, topic, items):
        for it in items:
            key = "topic_" + topic.replace(".", "_") + "_" + it["name"]
            if key not in gr:
                assert not it.get("mirror")
                parent = D(
                    {
                        N("/FT"): N("/Btn"),
                        N("/T"): S(key),
                        N("/TU"): S(
                            "Тема " + topic + " · " + it["title"] + " · Выберите один ответ"
                        ),
                        N("/Ff"): I(0),
                        N("/Kids"): A(),
                        N("/V"): N("/Off"),
                        N("/DV"): N("/Off"),
                    }
                )
                gr[key] = w._add_object(parent)
                acro["/Fields"].append(gr[key])
            rect = Box([F(z) for z in pt_box(it["rect"], W, H)])
            value = N("/" + it["answer"])
            ref = gr[key]
            normal = D({N("/Off"): drawing(False), value: drawing(True)})
            obj = D(
                {
                    N("/Type"): N("/Annot"),
                    N("/Subtype"): N("/Widget"),
                    N("/F"): I(4),
                    N("/H"): N("/N"),
                    N("/Rect"): rect,
                    N("/Parent"): ref,
                    N("/P"): pg.indirect_reference,
                    N("/AS"): N("/Off"),
                    N("/AP"): D({N("/N"): normal}),
                    N("/Border"): A([I(0), I(0), I(0)]),
                    N("/BS"): D({N("/W"): I(0)}),
                    N("/MK"): D({N("/CA"): S("4")}),
                    N("/Contents"): S(it["caption"]),
                }
            )
            rr = w._add_object(obj)
            ref.get_object()["/Kids"].append(rr)
            annot(pg).append(rr)

    for row in rows:
        if row["fields"]:
            addbuttons(w.pages[row["page"] - 1], row["topic"], row["fields"])
    for group in gr.values():
        assert len(group.get_object()["/Kids"]) == 8
    return len(gr)


def links(w, rows):
    for row in rows:
        page = w.pages[row["page"] - 1]
        for it in row["links"]:
            kind = it["kind"]
            pad = (0.1, 0)
            if kind == "entry":
                pad = (0, 0.25)
            elif kind in ("home", "test", "toc", "next test", "footer"):
                pad = (2.1, 2.8)
            elif isinstance(it["to"], int):
                pad = (1.1, 1.0)
            putlink(w, page, pt_box(it["rect"], W, H, *pad), it["to"], it["desc"])


def assemble(folder, output):
    folder, output = Path(folder), Path(output)
    cfg = read(folder / "project.json")
    book = read(output / "layout.json")
    toc = read(output / "contents.json")
    w = PdfWriter()
    w.pdf_header = "%PDF-1.7"
    cover(w, folder, cfg, output)
    front = [dict(file="contents.pdf", pages=len(toc["sheets"]), start=2)] if toc["sheets"] else []
    for part in front + book["chunks"]:
        raw = PdfReader(output / part["file"], strict=True)
        assert len(w.pages) + 1 == part["start"] and len(raw.pages) == part["pages"], part["file"]
        for p in raw.pages:
            resize(w, p, W, H)
    assert len(w.pages) == book["pages"]
    finish_defaults(w, cfg["title"], cfg["subtitle"], cfg["publisher"])
    outlines(w, book)
    acro = D({N("/Fields"): A(), N("/NeedAppearances"): B(False)})
    w.root_object[N("/AcroForm")] = w._add_object(acro)
    rows = book["report"]
    links(w, toc["sheets"] + rows)
    groups = quiz(w, acro, rows)
    assert groups == 3 * len(cfg["chapters"])
    controls = add_forms(w, acro, [w.pages[r["page"] - 1] for r in rows], rows)
    assert len(acro["/Fields"]) == groups + controls
    w.compress_identical_objects()
    w.write(output / "book.pdf")
    return output / "book.pdf"
