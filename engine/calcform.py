from pdfcore import A, Box, D, F, H, I, N, S, W, annot, pt_box, s, stream, tokens


def pdf_script(group, incoming, model, outputs):
    """Run a local calculation when the user commits a value in this form.

    The active input is still being validated. Its new value comes from the
    event, while other values come from fields in the same calculation only.
    """
    import json

    for key in (group, incoming, model, *outputs):
        assert key.isascii() and key.isalpha() and key.islower()
    assert outputs and incoming not in outputs and len(set(outputs)) == len(outputs)
    js = (s / "calculator.js").read_text("utf-8").strip()
    body = (s / "models" / (model + ".js")).read_text("utf-8").strip()
    return (
        "(function(doc) {\n"
        + js.replace("/* MODEL */", body)
        + "\nvar prefix="
        + json.dumps("calc_" + group + "_")
        + ";\n"
        + "var edited="
        + json.dumps(incoming)
        + ";\n"
        + "var outputs="
        + json.dumps(outputs)
        + ";\n"
        + r"""
var typed=event.value, values={}, answer=[], fields=[];
function field(key) {
  if (key===edited) return typed;
  if (typeof values[key]!=="undefined") return values[key];
  var f=doc.getField(prefix+key);
  if (!f) return "";
  var v=f.valueAsString;
  values[key]=(v===null || typeof v==="undefined") ? f.value : v;
  return values[key];
}
try {
  for (var i=0;i<outputs.length;i++) {
    fields[i]=doc.getField(prefix+outputs[i]);
    if (!fields[i]) {event.rc=false;return;}
    answer[i]=compute(outputs[i],field);
  }
  for (var j=0;j<outputs.length;j++) fields[j].value=answer[j];
} catch (failure) {
  event.rc=false;
}
})(this);"""
    )


def add_forms(w, acro, pgs, layouts):
    def font(name):
        return w._add_object(
            D(
                {
                    N("/Type"): N("/Font"),
                    N("/Subtype"): N("/Type1"),
                    N("/BaseFont"): N("/" + name),
                    N("/Encoding"): N("/WinAnsiEncoding"),
                }
            )
        )

    fonts = D({N("/Helv"): font("Helvetica"), N("/HeBo"): font("Helvetica-Bold")})
    resources = D({N("/Font"): fonts})
    acro[N("/DR")] = resources
    acro[N("/DA")] = S("/Helv 11 Tf 0.06 0.13 0.24 rg")
    output_count = 0
    groups = {}
    controls = 0

    def render(x, y, words, bold):
        # Initial vector appearance. The reader renders changes using /DA.
        widths = {" ": 278, ",": 278, "-": 333, ".": 278}
        tw = sum(widths.get(ch, 556) for ch in words) / 1000
        size = min(
            tokens["form"]["outputPt"] if bold else tokens["form"]["inputPt"],
            (x - 5) / max(0.1, tw),
        )
        tx = (x - size * tw) / 2
        ty = (y - size * 0.718) / 2 if bold else (y - size * 0.7) / 2 + 0.38
        color = "0.023 0.243 0.667" if bold else "0.06 0.13 0.24"
        fname = "/HeBo" if bold else "/Helv"
        assert all(ch in "0123456789 ,-." for ch in words)
        content = (
            "q /Tx BMC q 0 0 %.3f %.3f re W n BT %s %.3f Tf %s rg 1 0 0 1 %.3f %.3f Tm (%s) Tj ET Q EMC Q"
            % (x, y, fname, size, color, tx, ty, words)
        )
        return stream(
            w,
            content.encode("ascii"),
            {
                N("/Type"): N("/XObject"),
                N("/Subtype"): N("/Form"),
                N("/Resources"): resources,
                N("/BBox"): Box([0, 0, x, y]),
                N("/FormType"): I(1),
            },
        )

    for pg, row in zip(pgs, layouts):
        if not row["calculators"]:
            continue
        assert len(row["resets"]) == 1
        output_ids = [it["id"] for it in row["calculators"] if it["result"] == "1"]
        assert len({it["tool"] for it in row["calculators"]}) == 1
        for it in row["calculators"]:
            gr = it["tool"]
            key = "calc_" + gr + "_" + it["id"]
            groups.setdefault(gr, []).append(key)
            val = it["start"]
            out = it["result"] == "1"
            rect = Box([F(z) for z in pt_box(it["rect"], W, H, 0, 0)])
            x, y = float(rect.width), float(rect.height)
            tip = (
                it["doc"]
                + " · "
                + it["caption"]
                + (" · результат" if out else " · введите число и нажмите Enter")
            )
            da = (
                ("/HeBo %g Tf 0.023 0.243 0.667 rg" % tokens["form"]["outputPt"])
                if out
                else ("/Helv %g Tf 0.06 0.13 0.24 rg" % tokens["form"]["inputPt"])
            )
            obj = D(
                {
                    N("/Type"): N("/Annot"),
                    N("/Subtype"): N("/Widget"),
                    N("/FT"): N("/Tx"),
                    N("/T"): S(key),
                    N("/TU"): S(tip),
                    N("/Contents"): S(tip),
                    N("/V"): S(val),
                    N("/DV"): S(val),
                    N("/Q"): I(1),
                    N("/DA"): S(da),
                    N("/Ff"): I((1 if out else 0) + 4194304),
                    N("/F"): I(4),
                    N("/Rect"): rect,
                    N("/P"): pg.indirect_reference,
                    N("/H"): N("/N"),
                    N("/AP"): D({N("/N"): render(x, y, val, out)}),
                    N("/Border"): A([I(0), I(0), I(0)]),
                    N("/BS"): D({N("/W"): I(0)}),
                }
            )
            if out:
                output_count += 1
            else:
                # Commit one edit. No book-wide calculation pass on edits or quiz answers.
                obj[N("/MaxLen")] = I(14)
                script = pdf_script(gr, it["id"], it["model"], output_ids)
                js = w._add_object(D({N("/S"): N("/JavaScript"), N("/JS"): S(script)}))
                obj[N("/AA")] = D({N("/V"): js})
            ref = w._add_object(obj)
            acro["/Fields"].append(ref)
            annot(pg).append(ref)
            controls += 1
        for it in row["resets"]:
            gr = it["reset"]
            rect = Box([F(z) for z in pt_box(it["rect"], W, H, 2.4, 2.3)])
            empty = stream(
                w,
                b"q Q",
                {
                    N("/Type"): N("/XObject"),
                    N("/Subtype"): N("/Form"),
                    N("/Resources"): D(),
                    N("/BBox"): Box([0, 0, float(rect.width), float(rect.height)]),
                },
            )
            act = D(
                {
                    N("/S"): N("/ResetForm"),
                    N("/Fields"): A([S(k) for k in groups[gr]]),
                    N("/Flags"): I(0),
                }
            )
            title = "Вернуть исходные значения этого расчёта"
            obj = D(
                {
                    N("/Type"): N("/Annot"),
                    N("/Subtype"): N("/Widget"),
                    N("/FT"): N("/Btn"),
                    N("/Ff"): I(65536),
                    N("/T"): S("reset_" + gr),
                    N("/TU"): S(title),
                    N("/Contents"): S(title),
                    N("/Rect"): rect,
                    N("/F"): I(0),
                    N("/P"): pg.indirect_reference,
                    N("/H"): N("/N"),
                    N("/A"): act,
                    N("/AP"): D({N("/N"): empty}),
                    N("/Border"): A([I(0), I(0), I(0)]),
                    N("/BS"): D({N("/W"): I(0)}),
                }
            )
            ref = w._add_object(obj)
            acro["/Fields"].append(ref)
            annot(pg).append(ref)
            controls += 1
    assert len(set(groups)) == sum(len(row["resets"]) for row in layouts)
    assert controls == sum(len(row["calculators"]) + len(row["resets"]) for row in layouts)
    print(
        "Input fields",
        controls - output_count - len(groups),
        "outputs",
        output_count,
        "local resets",
        len(groups),
    )
    return controls
