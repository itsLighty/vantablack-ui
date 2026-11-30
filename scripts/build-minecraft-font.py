"""
Builds the Minecraft GUI font as WOFF2 straight from the game's own bitmap
font (assets/minecraft/font/include/default.json + textures/font/*.png in the
client jar), so web text is glyph-for-glyph identical to in-game text.

Geometry: 1 font pixel = 125 units, unitsPerEm = 1000 = 8 font pixels.
At font-size 16px one font pixel is exactly 2 CSS px (GUI scale 2).
Advance = glyph width + 1, like the game. Bold = glyph drawn twice with a
1px x-offset and advance + 1, like the game.

Usage:
  python -I scripts/build-minecraft-font.py <minecraft-client.jar> <outDir>
Requires: Pillow, fontTools, brotli.
"""
import io
import json
import sys
import zipfile

from PIL import Image
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

U = 125
EM = 1000
ASCENT_PX = 7

jar = zipfile.ZipFile(sys.argv[1])
out_dir = sys.argv[2]


def read_json(path):
    return json.loads(jar.read(path).decode("utf8"))


def load_providers():
    providers = []
    for p in read_json("assets/minecraft/font/include/default.json")["providers"]:
        if p["type"] != "bitmap":
            continue
        ns, rel = p["file"].split(":")
        img = Image.open(io.BytesIO(jar.read(f"assets/{ns}/textures/{rel}"))).convert("RGBA")
        rows = p["chars"]
        cell_w = img.width // len(rows[0])
        cell_h = img.height // len(rows)
        height = p.get("height", 8)
        providers.append((img, rows, cell_w, cell_h, height, p["ascent"]))
    return providers


def glyph_pixels(img, cx, cy, cw, ch):
    """Opaque pixels of a glyph cell as (x, y) with y=0 at the cell top."""
    px = img.load()
    pts = []
    for y in range(ch):
        for x in range(cw):
            if px[cx * cw + x, cy * ch + y][3] > 0:
                pts.append((x, y))
    return pts


def draw(pen, pixels, ascent, scale, x_shift=0, italic=False):
    # Merge horizontal runs per row into rectangles.
    rows = {}
    for x, y in pixels:
        rows.setdefault(y, []).append(x)
    for y, xs in rows.items():
        xs.sort()
        start = prev = xs[0]
        runs = []
        for x in xs[1:]:
            if x == prev + 1:
                prev = x
                continue
            runs.append((start, prev))
            start = prev = x
        runs.append((start, prev))
        for a, b in runs:
            x0 = (a * scale + x_shift) * U
            x1 = ((b + 1) * scale + x_shift) * U
            y1 = round((ascent - y * scale) * U)
            y0 = round((ascent - (y + 1) * scale) * U)
            # Italic = the game's shear (BakedSheetGlyph): x += 1 - 0.25 * t,
            # t = font px below the line top (line top = ASCENT_PX above baseline).
            top_t = (ASCENT_PX - ascent) + y * scale
            st = (1 - 0.25 * top_t) * U if italic else 0
            sb = (1 - 0.25 * (top_t + scale)) * U if italic else 0
            # clockwise for TrueType outer contours
            pen.moveTo((round(x0 + sb), y0))
            pen.lineTo((round(x0 + st), y1))
            pen.lineTo((round(x1 + st), y1))
            pen.lineTo((round(x1 + sb), y0))
            pen.closePath()


def build(bold, italic=False):
    glyphs = {}  # char -> (pixels, ascent, scale, width_px)
    for img, rows, cw, ch, height, ascent in load_providers():
        scale = height / ch
        for cy, row in enumerate(rows):
            for cx, char in enumerate(row):
                if char in ("\u0000", " ") or char in glyphs:
                    continue
                pts = glyph_pixels(img, cx, cy, cw, ch)
                if not pts:
                    continue
                width = (max(x for x, _ in pts) + 1) * scale
                glyphs[char] = (pts, ascent, scale, width)

    order = [".notdef", "space"]
    cmap = {32: "space", 0xA0: "space"}
    pen = TTGlyphPen(None)
    pen.moveTo((0, 0)); pen.lineTo((0, 7 * U)); pen.lineTo((5 * U, 7 * U)); pen.lineTo((5 * U, 0)); pen.closePath()
    tt = {".notdef": pen.glyph(), "space": TTGlyphPen(None).glyph()}
    metrics = {".notdef": (6 * U, 0), "space": ((4 + (1 if bold else 0)) * U, 0)}

    for char, (pts, ascent, scale, width) in sorted(glyphs.items()):
        name = f"uni{ord(char):04X}"
        pen = TTGlyphPen(None)
        draw(pen, pts, ascent, scale, italic=italic)
        if bold:
            draw(pen, pts, ascent, scale, x_shift=1, italic=italic)
        tt[name] = pen.glyph()
        adv = width + 1 + (1 if bold else 0)
        metrics[name] = (round(adv * U), 0)
        order.append(name)
        cmap[ord(char)] = name

    family = "Minecraft"
    style = ("Bold" if bold else "Regular") + (" Italic" if italic else "")
    fb = FontBuilder(EM, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(tt)
    fb.setupHorizontalMetrics(metrics)
    # Line box = 8 font px (ascent 7 + descent 1). With line-height 9 font px
    # (18px at 16px) the glyph sits 1 font px below the line top, exactly
    # where the game draws it; buttons then centre text like the game does.
    fb.setupHorizontalHeader(ascent=ASCENT_PX * U, descent=-1 * U)
    fb.setupNameTable({"familyName": family, "styleName": style})
    fb.setupOS2(
        sTypoAscender=ASCENT_PX * U, sTypoDescender=-1 * U, sTypoLineGap=0,
        # win metrics = true glyph extremes (accented capitals reach 10 font px
        # up, descenders 2 down) so Windows never clips them; the line box
        # still comes from the typo metrics because USE_TYPO_METRICS is set.
        usWinAscent=10 * U, usWinDescent=2 * U,
        usWeightClass=700 if bold else 400,
        # bit 7 USE_TYPO_METRICS so every platform uses the same line box
        fsSelection=((0x20 if bold else 0) | (0x01 if italic else 0) or 0x40) | 0x80,
    )
    fb.setupPost(italicAngle=-14.0 if italic else 0)
    # Crisp 1-bit pixels on every platform: each glyph is also a COLRv0 colour
    # glyph whose single layer is itself in the foreground colour (palette
    # index 0xFFFF = currentColor). Browsers draw colour glyphs as plain Skia
    # paths instead of handing them to the platform rasteriser, so Windows
    # ClearType / DirectWrite smoothing never touches them, and the outlines
    # (whole 2px pixels at 16px) fill exactly two colours: text and background.
    # Webfonts cannot carry bitmap strikes (EBDT is stripped), and gasp/prep
    # flags are ignored for webfonts, so this is the reliable route.
    from fontTools.colorLib.builder import buildCOLR, buildCPAL
    fb.font["COLR"] = buildCOLR(
        {g: [(g, 0xFFFF)] for g in order if tt[g].numberOfContours}, version=0
    )
    fb.font["CPAL"] = buildCPAL([[(1.0, 1.0, 1.0, 1.0)]])
    if bold:
        fb.font["head"].macStyle |= 1
    if italic:
        fb.font["head"].macStyle |= 2
    fb.font.flavor = "woff2"
    path = f"{out_dir}/minecraft-{'700' if bold else '400'}{'-italic' if italic else ''}.woff2"
    fb.save(path)
    print(path, len(order), "glyphs")


build(False)
build(True)
build(False, italic=True)
build(True, italic=True)
