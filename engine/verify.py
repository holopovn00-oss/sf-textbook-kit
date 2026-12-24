"""Check the *written* PDF against the approved layout and the page plan."""

import hashlib
import json
from collections import Counter
from pathlib import Path

from pdfcore import H, W, pt_box, read
from pypdf import PdfReader


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def save(path, obj):
    Path(path).write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf8")


def same(a, b):
    return len(a) == len(b) and all(abs(float(x) - float(y)) < 0.05 for x, y in zip(a, b))


def overlaps(a, b):
    return min(a[2], b[2]) - max(a[0], b[0]) > 0.05 and min(a[3], b[3]) - max(a[1], b[1]) > 0.05


def verify(out):
    out = Path(out)
    doc = PdfReader(out / "book.pdf", strict=True)
    cat = doc.root_object
    m = read(out / "layout.json")
    toc = read(out / "contents.json")
    assert len(doc.pages) == m["pages"]
    assert doc.metadata.title == m["title"]
    assert cat["/Lang"] == "ru-RU"
    assert "/AA" not in cat and "/JavaScript" not in cat.get("/Names", {})
    assert "/Annots" not in doc.pages[0] and "/AA" not in doc.pages[0] and "/A" not in doc.pages[0]
    assert cat["/OpenAction"][0].idnum == doc.pages[0].indirect_reference.idnum
    assert not doc.is_encrypted
    positions = {p.indirect_reference.idnum: i for i, p in enumerate(doc.pages, 1)}
    topics = {c["id"]: c for c in m["chunks"]}
    rows = toc["sheets"] + m["report"]
    announced = [t["id"] for b in m["blocks"] for t in b["topics"]]
    entries = {k: v for sheet in toc["sheets"] for k, v in sheet["memo"].items()}
    if toc["sheets"]:
        assert announced == list(entries), "Различаются программа и содержание"
    else:
        assert len(announced) == 1 and m["first"] == 2 and m["starts"][announced[0]] == 2
    assert len(rows) == len(doc.pages) - 1
    assert len(m["starts"]) == len(m["chunks"]) - int("preface" in topics)
    for k, v in entries.items():
        assert m["starts"].get(k) == v["page"] and (not v["missing"] or not v["page"]), k
        if v["page"]:
            assert (
                sum(
                    x["kind"] == "entry" and x["to"] == v["page"]
                    for sh in toc["sheets"]
                    for x in sh["links"]
                )
                == 1
            )
    urls = set()
    stats = Counter()
    widgets = {}
    assert not doc.pages[0].rotation
    for i, p in enumerate(doc.pages, 1):
        assert same(p.mediabox, [0, 0, W, H]) and not p.rotation, ("Габариты", i)
        assert "/AA" not in p and p.get_contents() is not None
        if i == 1:
            continue
        row = rows[i - 2]
        assert row["page"] == i
        assert not row.get("errors") and row["gap"] >= 14, ("Переполнение", i)
        assert len(p.extract_text().strip()) > 20, ("Нет доступного текста", i)
        ann = [o.get_object() for o in p.get("/Annots", [])]
        links = [o for o in ann if o["/Subtype"] == "/Link"]
        assert len(links) == len(row["links"]), (i, len(links), len(row["links"]))
        protected = []
        if "memo" in row:
            protected.extend(
                pt_box(v[field], W, H) for v in row["memo"].values() for field in ["index", "pager"]
            )
            assert len(ann) == len(links)
            for k, v in row["memo"].items():
                if v["page"] is None:
                    protected.append(pt_box(v["row"], W, H))
        else:
            protected.extend(pt_box(box, W, H) for box in row["geo"]["footer b"])
            ch = topics[row["topic"]]
            has = lambda kind, to: sum(a["kind"] == kind and a["to"] == to for a in row["links"])
            if m.get("answerFooterThree") and row["kind"] in ("a12", "a3", "full"):
                nav = [it for it in row["links"] if it["rect"][1] >= row["geo"]["footer"][0][1] - 1]
                target = "nextsolution" if row["kind"] == "a12" else "tosources"
                expected_next = i + 1 if target == "nextsolution" else m["references"][row["topic"]]
                assert [s["kind"] for s in nav] == ["toquestions", "home", target], (i, nav)
                assert [s["to"] for s in nav] == [
                    ch["start"] + ch["quiz"] - 1,
                    ch["start"],
                    expected_next,
                ], (i, nav)
                assert not has("toc", ch["toc"]) and not row.get("off"), (i, row["off"])
            else:
                assert has("toc", ch["toc"]) == 1
            assert has("home", ch["start"]) == int(row["n"] > 1)
            if ch.get("quiz") and row["n"] < ch["quiz"]:
                assert has("test", ch["start"] + ch["quiz"] - 1) == 1
            assert len(row["geo"]["a.home"]) == int(row["n"] > 1)
        for annotation in ann:
            assert annotation["/Subtype"] in ["/Link", "/Widget"]
            rect = annotation["/Rect"]
            assert 0 <= rect[0] < rect[2] <= W + 0.01 and 0 <= rect[1] < rect[3] <= H + 0.01, (
                i,
                rect,
            )
            assert not any(overlaps(rect, q) for q in protected), (
                "Активный номер или пустая строка",
                i,
                rect,
            )
            assert annotation["/P"].indirect_reference.idnum == p.indirect_reference.idnum
            if annotation["/Subtype"] == "/Widget":
                widgets[annotation.indirect_reference.idnum] = i
        for item, link in zip(row["links"], links):
            dest = item["to"]
            assert link["/H"] == "/N" and list(link["/Border"]) == [0, 0, 0]
            assert link["/Contents"] == item["desc"]
            padding = {
                "entry": (0, 0.25),
                "home": (2.1, 2.8),
                "test": (2.1, 2.8),
                "next test": (2.1, 2.8),
                "toc": (2.1, 2.8),
                "footer": (2.1, 2.8),
            }
            pad = padding.get(item["kind"], (1.1, 1.0) if isinstance(dest, int) else (0.1, 0))
            assert same(link["/Rect"], pt_box(item["rect"], W, H, *pad)), ("Границы", i, item)
            if isinstance(dest, int):
                assert (
                    positions[link["/Dest"][0].idnum] == dest
                    and dest != i
                    and 1 <= dest <= len(doc.pages)
                )
                stats["internal"] += 1
            else:
                assert (
                    link["/A"]["/S"] == "/URI"
                    and link["/A"]["/URI"] == dest
                    and dest.startswith("https://")
                )
                stats["external_rectangles"] += 1
                urls.add(dest)
    assert len(widgets) == sum(
        len(r["fields"]) + len(r["calculators"]) + len(r["resets"]) for r in m["report"]
    )
    outline = {}

    def walk(items):
        for item in items:
            if isinstance(item, list):
                walk(item)
            else:
                n = doc.get_destination_page_number(item)
                assert n is not None and 0 <= n < len(doc.pages)
                outline.setdefault(item.title, []).append(n + 1)

    walk(doc.outline)
    for k, c in topics.items():
        if k != "preface":
            assert outline[k + "  " + c["name"]] == [c["start"]]
    acro = cat["/AcroForm"]
    fields = {o.get_object()["/T"]: o.get_object() for o in acro["/Fields"]}
    assert len(fields) == len(acro["/Fields"])
    assert "/CO" not in acro
    config = {}
    groups = {}
    for row in m["report"]:
        for c in row["calculators"]:
            name = "calc_" + c["tool"] + "_" + c["id"]
            assert name not in config
            config[name] = c
            if c["result"] == "1":
                groups.setdefault(c["tool"], []).append(c["id"])
    tests = {}
    checked = set()
    for name, obj in fields.items():
        if name.startswith("topic_"):
            assert obj["/FT"] == "/Btn" and obj["/V"] == obj["/DV"] == "/Off"
            assert len(obj["/Kids"]) == 8
            options = Counter()
            for child in obj["/Kids"]:
                kid = child.get_object()
                assert (
                    kid["/AS"] == "/Off"
                    and kid["/Parent"].indirect_reference.idnum == obj.indirect_reference.idnum
                )
                assert child.idnum in widgets and child.idnum not in checked
                checked.add(child.idnum)
                options.update(z for z in kid["/AP"]["/N"] if z != "/Off")
            assert options == Counter({"/A": 2, "/B": 2, "/C": 2, "/D": 2})
            stats["questions"] += 1
        else:
            ref = obj.indirect_reference.idnum
            assert ref in widgets
            checked.add(ref)
            assert obj["/AP"]["/N"].get_data()
            if name.startswith("calc_"):
                assert obj["/FT"] == "/Tx"
                assert obj["/V"] == obj["/DV"]
                tests[name] = {"v": str(obj["/V"])}
                meta = config[name]
                assert "/A" not in obj
                if meta["result"] == "1":
                    assert obj["/Ff"] & 1 and "/AA" not in obj
                    tests[name]["kind"] = "output"
                    stats["outputs"] += 1
                else:
                    assert not obj["/Ff"] & 1
                    assert set(obj["/AA"]) == {"/V"}
                    handler = obj["/AA"]["/V"]
                    assert handler["/S"] == "/JavaScript" and set(handler) == {"/S", "/JS"}
                    script = str(handler["/JS"])
                    from calcform import pdf_script

                    group, key = name.split("_")[1:]
                    assert script == pdf_script(group, key, meta["model"], groups[group])
                    tests[name].update(kind="input", code=script)
                    stats["inputs"] += 1
            else:
                assert name.startswith("reset_") and obj["/A"]["/S"] == "/ResetForm"
                expected = {n for n in fields if n.startswith("calc_" + name[6:] + "_")}
                assert (
                    expected and set(obj["/A"]["/Fields"]) == expected and obj["/A"]["/Flags"] == 0
                )
                stats["resets"] += 1
    assert set(config) == set(tests)
    assert set(widgets) == checked
    assert stats["questions"] == len(m["starts"]) * 3
    for r in m["report"]:
        for c in r["calculators"]:
            key = "calc_" + c["tool"] + "_" + c["id"]
            field = fields[key]
            assert same(field["/Rect"], pt_box(c["rect"], W, H)) and c["start"] == field["/V"]
            assert widgets[field.indirect_reference.idnum] == r["page"]
        for it in r["fields"]:
            key = "topic_" + r["topic"].replace(".", "_") + "_" + it["name"]
            matches = [
                c.get_object()
                for c in fields[key]["/Kids"]
                if widgets[c.idnum] == r["page"]
                and "/" + it["answer"] in c.get_object()["/AP"]["/N"]
            ]
            assert len(matches) == 1 and same(matches[0]["/Rect"], pt_box(it["rect"], W, H))
    digest = sha(out / "book.pdf")
    save(out / "embedded-scripts.json", {"sha": digest, "fields": tests})
    result = {
        "sha256": digest,
        "pages": len(doc.pages),
        "toc_rows": len(entries),
        "chapters": len(m["starts"]),
        "distinct_urls": len(urls),
        "fields": len(fields),
        "widgets": len(widgets),
        **stats,
    }
    save(out / "verified.json", result)
    return result
