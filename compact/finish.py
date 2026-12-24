"""Assemble the B5 edition and check it against the verified print plan."""

from pathlib import Path
import sys, os, json, hashlib, subprocess
from collections import defaultdict

root = Path(__file__).resolve().parents[1]
tmp = Path(os.environ["SF_RUN"])
folder = Path(os.environ["SF_SOURCE"])
out = tmp / "b5"
original = Path(os.environ["SF_BASE"])
sys.path.insert(0, str(root / "engine"))
import pdfcore, calcform, assemble, verify
from pdfcore import A, B, D, N, finish_defaults, paper, read, resize
from pypdf import PdfWriter, PdfReader
from pypdf.generic import Fit

W, H = 176 * 72 / 25.4, 250 * 72 / 25.4
for mod in (pdfcore, calcform, assemble, verify):
    mod.W = W
    mod.H = H
paper.update(widthPt=W, heightPt=H, canvasWidth=808, canvasHeight=1147.84)


def save(name, x):
    (out / name).write_text(json.dumps(x, ensure_ascii=False), encoding="utf8")


def get(path):
    return read(path)


def hf(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def report():
    raw = get(out / "report.json")
    total_topics = len(raw["starts"])
    assert not raw["issues"], raw["issues"][:8]
    assert raw["spec"] == get(Path(__file__).with_name("recommended.json"))
    assert raw["n"] == get(tmp / "riverplan.json")["n"]
    ref = get(original / "layout.json")
    source = get(tmp / "catalog.json")
    first = ref["first"]
    assert len(raw["report"]) == raw["n"] - 1
    toc, rows = raw["report"][: first - 2], raw["report"][first - 2 :]

    def urls(rr):
        return set(l["to"] for r in rr for l in r["links"] if isinstance(l["to"], str))

    assert urls(rows) == urls(ref["report"])
    chunks = []
    start = raw["starts"]
    m = {int(k): v for k, v in raw["map"].items()}
    assert list(start) == list(ref["starts"]) and total_topics > 0
    x = defaultdict(list)
    for pg in rows:
        x[pg["topic"]].append(pg)
    for c in ref["chunks"]:
        k = c["id"]
        q = x[k]
        assert q and q[0]["page"] == m[c["start"]]
        assert list(range(q[0]["page"], q[-1]["page"] + 1)) == [z["page"] for z in q]
        for n, p in enumerate(q, 1):
            p["n"] = n
        z = {**c, "start": q[0]["page"], "pages": len(q)}
        if k != "preface":
            z["quiz"] = 1 + m[c["start"] + c["quiz"] - 1] - z["start"]
            assert q[z["quiz"] - 1]["kind"] == "test"
            assert all(s["kind"] == "text" for s in q[: z["quiz"] - 1])
            after = [g["kind"] for g in q[z["quiz"] :]]
            if after and after[-1] == "ref":
                after.pop()
            assert after in [["full"], ["a12", "a3"]], (k, after)
            assert len(q[z["quiz"] - 1]["fields"]) == 12
            assert sum(len(g["fields"]) for g in q[z["quiz"] :]) == 12
            assert all(it.get("mirror") for g in q[z["quiz"] :] for it in g["fields"])
            assert (
                len([h for h in q[z["quiz"] - 1]["links"] if h["to"] == q[z["quiz"]]["page"]]) == 1
            )
            assert m[c["toc"]] == c["toc"]
        chunks.append(z)
    meta = {
        **ref,
        "pages": len(rows) + first - 1,
        "starts": start,
        "report": rows,
        "chunks": chunks,
    }
    if raw["spec"].get("footnav"):
        meta["answerFooterThree"] = True
        meta["references"] = {t["id"]: m[int(t["end"])] for t in source["topics"]}
    for c in chunks:
        c.pop("file", None)
    pieces = defaultdict(list)
    for row in rows:
        for block in row["blocks"]:
            pieces[block["u"]].append(block)
    partials = 0
    split_tables = 0
    for n, p in source["pages"].items():
        if p["t"] != "text":
            continue
        for z in p["parts"]:
            key = str(z["n"]) + "_" + str(z["i"])
            assert key in pieces, key
            blocks = pieces[key]
            if len(blocks) == 1:
                assert "fragment" not in blocks[0]
            elif z["typ"] == "table.qtab":
                assert len(blocks) == 2
                ranges = [b["tableRows"] for b in blocks]
                total = z["body"].count("<tr>") - 1
                cut = ranges[0][1]
                assert (
                    ranges == [[0, cut, total], [cut, total, total]] and min(cut, total - cut) >= 2
                )
                split_tables += 1
            else:
                pos = 0
                for h in blocks:
                    lo, hi, amount = h["fragment"]
                    assert lo == pos and hi > lo
                    pos = hi
                assert pos == amount
                partials += len(blocks) - 1
    assert partials == raw["splits"]
    for key in ["calculators", "resets", "fields"]:
        assert sum(len(x[key]) for x in rows) == sum(len(x[key]) for x in ref["report"]), key
    all_figures = sum(x["fig"] for x in rows)
    plan = get(tmp / "riverplan.json")
    assert len(raw["merged"]) == len(plan["merged"])
    stats = raw["stats"]
    assert stats["test"] == total_topics and stats.get("a12", 0) == stats.get("a3", 0)
    assert stats.get("a3", 0) + stats.get("full", 0) == total_topics
    assert split_tables == sum(1 for e in plan["pages"] if e.get("a") and e["a"][0].get("tr1"))
    for sht in toc:
        assert len({round(v["pager"][0], 3) for v in sht["memo"].values()}) == 1
        assert len({round(v["index"][0], 3) for v in sht["memo"].values()}) == 1
    save("contents.json", {"sheets": toc, "size": 16.25})
    save("layout.json", meta)
    save(
        "production.json",
        dict(
            blocks=sum(len(x["parts"]) for x in source["pages"].values()),
            split=partials,
            merged=raw["merged"],
            minFooter=min(z["gap"] for z in raw["report"]),
            raster=source["version"],
            pages=raw["n"],
            row_splits=split_tables,
            illustrations=all_figures,
        ),
    )
    return raw, ref, meta, toc, rows


def bookmarks(w, raw, ref, meta):
    if meta["first"] == 2:
        w.add_outline_item(title="Обложка", page_number=0, fit=Fit.fit())
    if meta["first"] > 2:
        w.add_outline_item(title="Содержание", page_number=1, fit=Fit.fit())
        w.add_outline_item(title="Предисловие", page_number=meta["first"] - 1, fit=Fit.fit())
    cc = {c["id"]: c for c in ref["chunks"]}
    rr = {r["page"]: r for r in ref["report"]}
    matching = {int(k): v for k, v in raw["map"].items()}
    for sec in ref["blocks"]:
        ps = sec["topics"]
        top = w.add_outline_item(
            title="%02d  " % sec["id"] + sec["title"],
            page_number=raw["starts"][ps[0]["id"]] - 1,
            fit=Fit.fit(),
            bold=True,
            is_open=False,
        )
        for t in ps:
            k = t["id"]
            c = cc[k]
            start = raw["starts"][k]
            par = w.add_outline_item(
                title=k + "  " + c["name"],
                page_number=start - 1,
                parent=top,
                fit=Fit.fit(),
                is_open=False,
            )
            for a in range(c["start"], c["start"] + c["pages"]):
                g = rr[a]
                page = matching[a]
                if a != c["start"]:
                    title = g["title"]
                    same = matching[c["start"] + c["quiz"]] == matching[c["start"] + c["quiz"] + 1]
                    if a == c["start"] + c["quiz"]:
                        title = "Ответы и разборы" if same else "Разбор вопросов 1 и 2"
                    if same and a == c["start"] + c["quiz"] + 1:
                        continue
                    if a == c["start"] + c["quiz"] + 1:
                        title = "Разбор вопроса 3"
                    if a == c["start"] + c["pages"] - 1:
                        title = "Источники"
                    w.add_outline_item(
                        title=title, page_number=page - 1, parent=par, fit=Fit.fit(), is_open=False
                    )
                if g["calculators"]:
                    pp = next(
                        z["page"]
                        for z in raw["report"]
                        if any(i["tool"] == g["calculators"][0]["tool"] for i in z["calculators"])
                    )
                    w.add_outline_item(
                        title="Калькулятор · " + g["calculators"][0]["doc"],
                        page_number=pp - 1,
                        parent=par,
                        fit=Fit.fit(),
                    )


def build():
    raw, ref, meta, toc, rows = report()
    w = PdfWriter()
    w.pdf_header = "%PDF-1.7"
    cover = PdfReader(original / "book.pdf", strict=True)
    assert "/Annots" not in cover.pages[0]
    resize(w, cover.pages[0], W, H, cover=True)
    readers = []
    for group in raw["batches"]:
        file = out / group["file"]
        doc = PdfReader(file, strict=True)
        readers.append(doc)
        assert len(doc.pages) == len(group["nums"]), (file, len(doc.pages), len(group["nums"]))
        for pg, n in zip(doc.pages, group["nums"]):
            assert (
                abs(float(pg.mediabox.width) - 606) < 0.08
                and abs(float(pg.mediabox.height) - 860.88) < 0.08
            ), pg.mediabox
            current = resize(w, pg, W, H)
            assert len(w.pages) == n
            z = raw["report"][n - 2]
            if z["calculators"] or z["fields"]:
                current[N("/Tabs")] = N("/R")
    finish_defaults(w, meta["title"], meta["subtitle"] + " · B5", meta["publisher"])
    w.root_object["/ViewerPreferences"][N("/PrintScaling")] = N("/None")
    bookmarks(w, raw, ref, meta)
    acro = D({N("/Fields"): A(), N("/NeedAppearances"): B(False)})
    w.root_object[N("/AcroForm")] = w._add_object(acro)
    assemble.links(w, toc + rows)
    questions = assemble.quiz(w, acro, rows)
    assert questions == len(meta["starts"]) * 3
    cells = []
    pgs = []
    # A single B5 page can hold more than one independent calculator.
    for z in rows:
        for reset in z["resets"]:
            fields = [it for it in z["calculators"] if it["tool"] == reset["reset"]]
            assert fields
            cells.append(dict(calculators=fields, resets=[reset]))
            pgs.append(w.pages[z["page"] - 1])
    assert len(cells) == sum(len(x["resets"]) for x in ref["report"])
    controls = calcform.add_forms(w, acro, pgs, cells)
    assert controls == len(cells) + sum(len(c["calculators"]) for c in cells)
    assert len(acro["/Fields"]) == questions + controls
    w.compress_identical_objects()
    w.write(out / "book.pdf")
    print("Printed", (out / "book.pdf").stat().st_size, hf(out / "book.pdf"), flush=True)


def check():
    data = verify.verify(out)
    print(data, flush=True)
    args = ["--cases", str(folder / "cases.json")] if (folder / "cases.json").exists() else []
    subprocess.run(
        ["node", str(root / "tests/calculations.cjs"), str(out / "embedded-scripts.json"), *args],
        check=True,
        cwd=root,
    )


if __name__ == "__main__":
    if "--check-only" not in sys.argv:
        build()
    check()
