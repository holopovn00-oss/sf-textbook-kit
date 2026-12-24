"""Сверить готовые экземпляры A4 и B5, отдельные обложки, поля и ссылки."""

from __future__ import annotations

import argparse
import hashlib
from pathlib import Path

from pypdf import PdfReader
import pypdfium2 as pdfium

ROOT = Path(__file__).resolve().parents[1]
FORMATS = {"A4": (210, 297), "B5": (176, 250)}


def first_page(path):
    with pdfium.PdfDocument(path) as doc:
        page = doc[0]
        bitmap = page.render(scale=1.25)
        result = (page.get_size(), hashlib.sha256(bitmap.buffer).hexdigest())
        bitmap.close()
        page.close()
        return result


def check(book, cover, size, sample):
    width, height = FORMATS[size]
    assert first_page(book) == first_page(cover), "Внешний вид обложки отличается"
    with cover.open("rb") as f:
        solo = PdfReader(f, strict=True)
        assert len(solo.pages) == 1
        for key in ("/AcroForm", "/OpenAction", "/AA", "/Names", "/Outlines"):
            assert key not in solo.root_object
        assert "/Annots" not in solo.pages[0] and "/AA" not in solo.pages[0]
    with book.open("rb") as f:
        reader = PdfReader(f, strict=True)
        pages = list(reader.pages)
        assert "/Annots" not in pages[0] and "/AA" not in pages[0]
        assert not reader.attachments
        ids = {p.indirect_reference.idnum for p in pages}
        uris, goto, count = set(), 0, 0
        for num, page in enumerate(pages, 1):
            w, h = (float(s) for s in (page.mediabox.width, page.mediabox.height))
            assert abs(w * 25.4 / 72 - width) < 0.015, num
            assert abs(h * 25.4 / 72 - height) < 0.015, num
            for item in page.get("/Annots", []):
                annot = item.get_object()
                left, bottom, right, top = map(float, annot["/Rect"])
                assert -0.1 <= left < right <= w + 0.1, num
                assert -0.1 <= bottom < top <= h + 0.1, num
                if annot["/Subtype"] == "/Widget":
                    count += 1
                    continue
                assert annot["/Subtype"] == "/Link", num
                if "/Dest" in annot:
                    assert annot["/Dest"][0].idnum in ids, num
                    goto += 1
                else:
                    act = annot["/A"]
                    assert act["/S"] == "/URI", num
                    uri = str(act["/URI"])
                    assert uri.startswith(("https://", "http://")), num
                    uris.add(uri)
        fields = reader.get_fields()
        values, programs = {}, {}
        quizzes = controls = 0
        for key, field in fields.items():
            values[key] = (str(field["/FT"]), str(field.get("/V")), str(field.get("/DV")))
            if key.startswith("topic_"):
                quizzes += 1
                assert len(field["/Kids"]) == 8, key
                locations = [
                    obj.get_object()["/P"].indirect_reference.idnum for obj in field["/Kids"]
                ]
                assert len(set(locations)) == 2 and locations.count(locations[0]) == 4
            if key.startswith("reset_"):
                controls += 1
            if "/AA" in field:
                programs[key] = str(field["/AA"]["/V"]["/JS"])
        if sample:
            assert len(pages) == {"A4": 27, "B5": 20}[size]
            assert quizzes == 3 and controls == 6 and len(uris) == 53
            assert len(programs) == 25 and len(fields) == 55 and count == 76
            assert goto == {"A4": 81, "B5": 58}[size]
            assert all(k.startswith("topic_1_1_") for k in fields if k.startswith("topic_"))
            assert "Акция — ценная бумага" in pages[1].extract_text()
        print(
            f"{size} · {len(pages)} стр. · {len(uris)} URL · {goto} переходов · "
            f"вопросов {quizzes} · калькуляторов {controls} · полей {len(values)}"
        )
        return values, programs, count, uris


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("folder", type=Path, nargs="?", default=ROOT / "sample")
    cli.add_argument("--sample", action="store_true", help="Проверить нормативы темы 1.1")
    opt = cli.parse_args()
    if not __debug__:
        cli.error("Нельзя отключать проверки через -O")
    folder = opt.folder.resolve()
    sample = opt.sample or folder == (ROOT / "sample").resolve()
    a, b = [check(folder / f"{s}.pdf", folder / f"cover-{s}.pdf", s, sample) for s in FORMATS]
    assert a == b, "Формы, начальные значения, сценарии или набор URL не совпадают"
    print("Обложки, поля, сценарии и ссылки проверены.")


if __name__ == "__main__":
    main()
