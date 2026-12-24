import json
from pathlib import Path

from pypdf import Transformation
from pypdf.generic import ArrayObject as A
from pypdf.generic import BooleanObject as B
from pypdf.generic import DecodedStreamObject as Stream
from pypdf.generic import DictionaryObject as D
from pypdf.generic import FloatObject as F
from pypdf.generic import NameObject as N
from pypdf.generic import NumberObject as I
from pypdf.generic import RectangleObject as Box
from pypdf.generic import TextStringObject as S

s = Path(__file__).parent


def read(path):
    return json.loads(Path(path).read_text("utf8"))


tokens = read(s.parent / "design" / "tokens.json")
paper = tokens["paper"]
W, H = paper["widthPt"], paper["heightPt"]


def finish_defaults(w, title, subject, publisher):
    w.metadata = None
    w.add_metadata({"/Title": title, "/Creator": publisher + " · " + title, "/Subject": subject})
    w.page_layout = "/SinglePage"
    w.page_mode = "/UseNone"
    w.root_object[N("/Lang")] = S("ru-RU")
    w.root_object[N("/OpenAction")] = A([w.pages[0].indirect_reference, N("/Fit")])
    w.root_object[N("/ViewerPreferences")] = D({N("/DisplayDocTitle"): B(True)})


def annot(pg):
    if "/Annots" not in pg:
        pg[N("/Annots")] = A()
    return pg["/Annots"]


def putlink(w, pg, area, destination, text):
    rect = Box([F(round(float(z), 4)) for z in area])
    assert (
        0 <= rect.left < rect.right <= float(pg.mediabox.width) + 0.01
        and 0 <= rect.bottom < rect.top <= float(pg.mediabox.height) + 0.01
    ), (text, rect)
    ob = D(
        {
            N("/Type"): N("/Annot"),
            N("/Subtype"): N("/Link"),
            N("/Rect"): rect,
            N("/Contents"): S(text),
            N("/Border"): A([I(0), I(0), I(0)]),
            N("/H"): N("/N"),
            N("/F"): I(4),
            N("/P"): pg.indirect_reference,
        }
    )
    if type(destination) == int:
        ob[N("/Dest")] = A([w.pages[destination - 1].indirect_reference, N("/Fit")])
    elif type(destination) == str:
        assert destination.startswith("https://"), destination
        ob[N("/A")] = D({N("/S"): N("/URI"), N("/URI"): S(destination)})
    else:
        ob[N("/Dest")] = destination
    annot(pg).append(w._add_object(ob))


def resize(w, page, W, H, cover=False):
    pg = w.add_page(page, excluded_keys=("/Annots", "/StructParents", "/Tabs", "/AA"))
    ow, oh = float(page.mediabox.width), float(page.mediabox.height)
    k = max(W / ow, H / oh) if cover else W / ow
    dx = (W - ow * k) / 2
    dy = (H - oh * k) / 2
    pg.add_transformation(Transformation().scale(k).translate(dx, dy))
    # Flate the transformed commands, leaving vector drawings and type unchanged.
    pg.compress_content_streams(level=8)
    pg.mediabox = Box([0, 0, W, H])
    for key in ["/ArtBox", "/CropBox", "/TrimBox", "/BleedBox"]:
        if key in pg:
            pg[N(key)] = Box([0, 0, W, H])
    return pg


def pt_box(rect, W, H, xpad=0, ypad=0):
    z = W / paper["canvasWidth"]
    lo = (H - z * paper["canvasHeight"]) / 2
    x, y, a, b = rect
    return (z * x - xpad, H - lo - z * (y + b) - ypad, z * (x + a) + xpad, H - lo - z * y + ypad)


def stream(w, content, params=None):
    obj = Stream()
    obj.set_data(content)
    if params:
        obj.update(params)
    return w._add_object(obj.flate_encode())
