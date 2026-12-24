"""Make an A4 reading copy of an SF kit PDF, preserving the original pagination."""

from __future__ import annotations

import argparse
import re
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from pypdf.generic import (
    ArrayObject,
    DecodedStreamObject,
    FloatObject,
    NameObject,
    RectangleObject,
    TextStringObject,
)

A4 = 210 * 72 / 25.4, 297 * 72 / 25.4
DATA = NameObject("/DA")


def require(test, message):
    if not test:
        raise ValueError(message)


def stream(writer, value):
    obj = DecodedStreamObject()
    obj.set_data(value.encode("ascii"))
    return writer._add_object(obj)


def prefix(writer, matrix):
    values = " ".join(f"{v:.10f}" for v in matrix)
    return stream(writer, f"q\n{values} cm\n")


def export(source: Path, output: Path, project=None):
    require(
        output.suffix.lower() == ".pdf" and not output.exists(),
        "Укажите новое имя .pdf. Исходный документ и готовые файлы не заменяются.",
    )
    reader = PdfReader(source)
    require(not reader.is_encrypted and len(reader.pages), "Нужна открытая сборка комплекта SF.")
    writer = PdfWriter(reader, incremental=True)
    root = writer.root_object
    require(
        "/AcroForm" in root and "/Perms" not in root and "/Names" not in root,
        "Подходит только интерактивная сборка комплекта без подписей.",
    )
    fields = root["/AcroForm"]
    require("/XFA" not in fields and not fields.get("/SigFlags"), "Неподдерживаемая форма")
    if "/OpenAction" in root:
        action = root["/OpenAction"]
        require(isinstance(action, ArrayObject) and action[1] == "/Fit", "Проверьте OpenAction")
    sheet = writer.pages[0].mediabox
    old_w, old_h = float(sheet.width), float(sheet.height)
    require(
        abs(old_w - 420) < 0.01 and abs(old_h - 594.96) < 0.01,
        "Ожидается базовый A5, собранный на этапе базовой вёрстки.",
    )
    width, height = A4
    scale = min(width / old_w, height / old_h)
    x, y = (width - scale * old_w) / 2, (height - scale * old_h) / 2
    content = prefix(writer, [scale, 0, 0, scale, x, y])
    cover = prefix(writer, [width / old_w, 0, 0, height / old_h, 0, 0])
    suffix = stream(writer, "\nQ\n")
    scaled_fields = set()
    moved = set()

    def scale_da(obj):
        # A text field can also be its own widget. Change its typing size only once.
        if DATA not in obj or id(obj) in scaled_fields:
            return
        scaled_fields.add(id(obj))
        obj[DATA] = TextStringObject(
            re.sub(
                r"(\d+(?:\.\d+)?)\s+Tf\b",
                lambda m: f"{float(m[1]) * scale:.6f} Tf",
                str(obj[DATA]),
            )
        )

    def coords(values):
        return ArrayObject(
            [
                FloatObject(round(float(v) * scale + (x if j % 2 == 0 else y), 7))
                for j, v in enumerate(values)
            ]
        )

    for i, page in enumerate(writer.pages):
        box = page.mediabox
        require(
            abs(float(box.width) - old_w) < 0.01
            and abs(float(box.height) - old_h) < 0.01
            and not any(box.lower_left)
            and not page.rotation
            and page.user_unit == 1
            and not any(k in page for k in ("/CropBox", "/BleedBox", "/TrimBox", "/ArtBox")),
            f"Неподдерживаемый размер или поворот на странице {i + 1}",
        )
        require(i > 0 or not page.get("/Annots"), "Обложка должна быть без ссылок и полей.")
        page[NameObject("/MediaBox")] = RectangleObject([0, 0, width, height])
        parts = page["/Contents"]
        if not isinstance(parts, ArrayObject):
            parts = [page.raw_get("/Contents")]
        page[NameObject("/Contents")] = ArrayObject([content if i else cover, *parts, suffix])
        for ref in page.get("/Annots", []):
            obj = ref.get_object()
            require(
                id(obj) not in moved and obj["/Subtype"] in ("/Widget", "/Link"),
                f"Необычная аннотация на странице {i + 1}",
            )
            moved.add(id(obj))
            if "/A" in obj:
                require(obj["/A"]["/S"] in ("/URI", "/ResetForm"), "Неизвестное действие")
            if "/Dest" in obj:
                require(obj["/Dest"][1] == "/Fit", "Поддерживается переход на страницу целиком")
            for key in ("/Rect", "/QuadPoints"):
                if key in obj:
                    obj[NameObject(key)] = coords(obj[key])
            scale_da(obj)
    scale_da(fields)
    for ref in fields["/Fields"]:
        field = ref.get_object()
        require(field["/FT"] in ("/Btn", "/Tx"), "Неизвестное поле формы")
        scale_da(field)
    if project:
        count = f"{len(writer.pages):,}".replace(",", " ")
        label = (
            "Образец темы " + project["chapters"][0]["id"]
            if project.get("sample")
            else "Полная редакция для вычитки"
        )
        writer.add_metadata(
            {
                "/Title": f"{project['title']}. {project['subtitle']}",
                "/Subject": f"{label} · A4 · {count} страниц",
                "/Creator": project["publisher"],
            }
        )
    else:
        writer.add_metadata({"/Subject": f"Копия A4 · {len(writer.pages)} стр."})
    output.parent.mkdir(exist_ok=True, parents=True)
    with output.open("xb") as target:
        writer.write(target)
    return len(writer.pages), scale


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path)
    cli.add_argument("output", type=Path)
    options = cli.parse_args()
    pages, factor = export(options.source, options.output)
    print(f"A4 · {pages} стр. · масштаб {factor:.4f} · {options.output.name}")
