"""Сборка учебника и отдельных обложек A4 и B5 из одного проекта."""

from __future__ import annotations

import argparse
import gc
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

from pypdf import PdfReader, PdfWriter

ROOT = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ROOT / "engine"), str(ROOT / "tools")]
from assemble import assemble
from export_a4 import export
from verify import verify

B5_STEPS = (
    "extract",
    "references",
    "extras",
    "combine",
    "bands",
    "air",
    "navfit",
    "augment",
    "press",
)


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def sha(path):
    with path.open("rb") as handle:
        return hashlib.file_digest(handle, "sha256").hexdigest()


def run(*argv, env=None):
    subprocess.run(argv, check=True, cwd=ROOT, env=env)


def cover_only(book, dst, title):
    with book.open("rb") as handle:
        reader = PdfReader(handle, strict=True)
        page = reader.pages[0]
        assert "/Annots" not in page and "/AA" not in page
        writer = PdfWriter()
        writer.pdf_header = "%PDF-1.7"
        writer.add_page(page)
        writer.add_metadata({"/Title": title})
        with dst.open("xb") as out:
            writer.write(out)


def check_fonts():
    folder = ROOT / "assets" / "fonts"
    for file, item in read(folder / "manifest.json").items():
        if sha(folder / file) != item["sha256"]:
            raise ValueError(f"Проверьте файл шрифта {file}")


def build(source, working):
    project = read(source / "project.json")
    cases = source / "cases.json"
    if not cases.is_file():
        raise ValueError("Нужен cases.json с наборами для проверки расчётов")
    check_fonts()
    baseline = working / "base"
    baseline.mkdir()
    compact = working / "comp"
    deliver = working / "result"
    deliver.mkdir()
    print("1/3 · Базовая вёрстка и проверка форм", flush=True)
    flags = [] if project.get("sample") else ["--release"]
    run("node", "engine/render.cjs", source, baseline, *flags)
    assemble(source, baseline)
    a = verify(baseline)
    run("node", "tests/calculations.cjs", baseline / "embedded-scripts.json", "--cases", cases)
    gc.collect()

    print("2/3 · A4 с исходной разбивкой", flush=True)
    n, _ = export(baseline / "book.pdf", deliver / "A4.pdf", project)
    assert n == a["pages"]
    gc.collect()

    print("3/3 · Перевёрстка B5 и повторная проверка", flush=True)
    env = dict(
        os.environ,
        SF_SOURCE=str(source),
        SF_BASE=str(baseline),
        SF_RUN=str(compact),
        PYTHONUTF8="1",
    )
    for step in B5_STEPS:
        print("B5 ·", step, flush=True)
        run("node", f"compact/{step}.cjs", env=env)
    # B5 uses a different page system. Keep the two engines in separate processes.
    run(sys.executable, "-u", "compact/finish.py", env=env)
    b = read(compact / "b5" / "verified.json")
    shutil.copyfile(compact / "b5" / "book.pdf", deliver / "B5.pdf")
    assert sha(deliver / "B5.pdf") == b["sha256"]
    for key in (
        "chapters",
        "fields",
        "widgets",
        "questions",
        "inputs",
        "outputs",
        "resets",
        "distinct_urls",
    ):
        assert a[key] == b[key], (key, a[key], b[key])
    assert (
        read(baseline / "embedded-scripts.json")["fields"]
        == read(compact / "b5" / "embedded-scripts.json")["fields"]
    )
    for size in ("A4", "B5"):
        cover_only(
            deliver / f"{size}.pdf",
            deliver / f"cover-{size}.pdf",
            f"{project['title']} · Обложка {size}",
        )
        gc.collect()
    # The final check uses the exported PDFs, not only the HTML measurements.
    run(
        sys.executable,
        "tests/check.py",
        deliver,
        *(["--sample"] if source == (ROOT / "sample/source").resolve() else []),
    )
    report = {
        "pages": {"A4": n, "B5": b["pages"]},
        "reference_layout": read(compact / "reference-layout.json"),
        "topics": b["chapters"],
        "questions": b["questions"],
        "calculators": b["resets"],
        "fields": b["fields"],
        "unique_urls": b["distinct_urls"],
        "sha256": {p.name: sha(p) for p in sorted(deliver.glob("*.pdf"))},
    }
    (deliver / "check.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return deliver


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument(
        "--source",
        type=Path,
        default=ROOT / "sample" / "source",
        help="Каталог проекта с project.json и cases.json",
    )
    cli.add_argument(
        "--out",
        type=Path,
        default=ROOT / "build" / "example",
        help="Новый каталог для двух изданий, двух обложек и check.json",
    )
    args = cli.parse_args()
    if not __debug__ or os.environ.get("PYTHONOPTIMIZE"):
        cli.error("Не отключайте проверки Python. Запустите без -O и PYTHONOPTIMIZE.")
    if sys.version_info < (3, 11):
        cli.error("Нужен Python 3.11 или новее")
    source, out = args.source.resolve(), args.out.resolve()
    if out.exists() or out.is_relative_to(source):
        cli.error("Укажите новый каталог --out вне исходников")
    if out.is_relative_to(ROOT) and not out.is_relative_to(ROOT / "build"):
        cli.error("Внутри репозитория складывайте результаты только в build/")
    if source.is_relative_to(ROOT) and source != (ROOT / "sample/source").resolve():
        cli.error("Храните собственную рукопись за пределами репозитория")
    if not (source / "project.json").is_file():
        cli.error("В папке --source нет project.json")
    os.environ["PYTHONUTF8"] = "1"
    os.environ["PYTHONDONTWRITEBYTECODE"] = "1"
    out.parent.mkdir(parents=True, exist_ok=True)
    # Do not publish partial builds. Use the destination filesystem for the rename.
    with TemporaryDirectory(dir=out.parent, prefix=".sf-") as tmp:
        result = build(source, Path(tmp))
        if out.exists():
            raise FileExistsError(out)
        result.rename(out)
    print("Готово ·", out)


if __name__ == "__main__":
    main()
