"""
Re-grids Minecraft Ten (the Ore UI title font from minecraft.net) so its pixels
land on whole CSS pixels, and makes it a COLRv0 font like the body font.

The original draws one font pixel as 70 units in a 1000-unit em, with a 52-unit
left bearing and half-pixel advances, so at any CSS size its pixels straddle
device pixels and blur. This script:
  - snaps every outline point, advance and kerning value to whole 70-unit pixels
    (bearing removed, half-pixel advances rounded up = 2px letter gap like the
    game's titles);
  - sets unitsPerEm = 1120, so one font pixel = 1/16 em: 2px at 32px, 3px at
    48px, 4px at 64px (the --text-2xl…6xl sizes in minecraft.css);
  - converts CFF to glyf and adds COLRv0 (each glyph = itself in currentColor),
    which browsers draw as plain paths: no ClearType fringes, two colours.

Usage: python -I scripts/build-minecraft-ten.py <minecraft-ten source .woff2/.otf> <out.woff2>
"""
import sys

from fontTools.colorLib.builder import buildCOLR, buildCPAL
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

PX = 70
BEARING = 52
UPEM = 16 * PX  # 1120

src = TTFont(sys.argv[1])
out = sys.argv[2]


def snap(v, offset=0):
    return round((v - offset) / PX) * PX


def snap_up(v):
    return -(-v // PX) * PX if v % PX else v


order = src.getGlyphOrder()
gs = src.getGlyphSet()
glyphs = {}
for name in order:
    rec = RecordingPen()
    gs[name].draw(rec)
    pen = TTGlyphPen(None)
    for op, pts in rec.value:
        pts = [(snap(x, BEARING), snap(y)) for x, y in pts]
        if op == "moveTo":
            pen.moveTo(pts[0])
        elif op == "lineTo":
            pen.lineTo(pts[0])
        elif op in ("closePath", "endPath"):
            pen.closePath()
        else:
            raise SystemExit(f"{name}: unexpected curve segment {op}")
    glyphs[name] = pen.glyph()

metrics = {}
for name, (adv, _lsb) in src["hmtx"].metrics.items():
    g = glyphs[name]
    g.recalcBounds(None)
    metrics[name] = (snap_up(adv), getattr(g, "xMin", 0) or 0)

fb = FontBuilder(UPEM, isTTF=True)
fb.setupGlyphOrder(order)
fb.setupCharacterMap(src.getBestCmap())
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics(metrics)
hhea = src["hhea"]
os2 = src["OS/2"]
fb.setupHorizontalHeader(ascent=snap_up(hhea.ascent), descent=-snap_up(-hhea.descent), lineGap=0)
name_tbl = src["name"]
fb.setupNameTable({
    "familyName": name_tbl.getDebugName(1) or "Minecraft Ten",
    "styleName": name_tbl.getDebugName(2) or "Regular",
})
fb.setupOS2(
    sTypoAscender=snap_up(os2.sTypoAscender), sTypoDescender=-snap_up(-os2.sTypoDescender), sTypoLineGap=0,
    usWinAscent=snap_up(os2.usWinAscent), usWinDescent=snap_up(os2.usWinDescent),
    usWeightClass=os2.usWeightClass, fsSelection=os2.fsSelection,
)
fb.setupPost()

# Keep kerning / substitutions, with kerning snapped to whole pixels.
for tag in ("GDEF", "GSUB", "GPOS"):
    if tag in src:
        fb.font[tag] = src[tag]


def snap_value(v):
    if v is not None and getattr(v, "XAdvance", None):
        v.XAdvance = snap(v.XAdvance)


if "GPOS" in src:
    for lookup in src["GPOS"].table.LookupList.Lookup:
        for st in lookup.SubTable:
            st = getattr(st, "ExtSubTable", st)
            if getattr(st, "Format", None) == 1 and hasattr(st, "PairSet"):
                for ps in st.PairSet:
                    for pvr in ps.PairValueRecord:
                        snap_value(pvr.Value1)
                        snap_value(pvr.Value2)
            elif getattr(st, "Format", None) == 2 and hasattr(st, "Class1Record"):
                for c1 in st.Class1Record:
                    for c2 in c1.Class2Record:
                        snap_value(c2.Value1)
                        snap_value(c2.Value2)

fb.font["COLR"] = buildCOLR({g: [(g, 0xFFFF)] for g in order if glyphs[g].numberOfContours}, version=0)
fb.font["CPAL"] = buildCPAL([[(1.0, 1.0, 1.0, 1.0)]])
fb.font.flavor = "woff2"
fb.save(out)
print(out, len(order), "glyphs")
