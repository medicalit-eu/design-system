"""Build NG-SOS Compact from the original OFL source. Run from the repository root.

Python 3.12, fonttools[woff]==4.69.1, brotli==1.2.1.
Use --check to compare a clean build with the installed source assets.
"""

from argparse import ArgumentParser
from hashlib import sha256
from io import BytesIO
import json
import math
from pathlib import Path
import unicodedata

from fontTools.misc.roundTools import otRound
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates
from fontTools.ttLib.tables.ttProgram import Program
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path("assets/type-lab")
SOURCE = Path("assets/type-lab-source/manrope/Manrope.ttf")
SOURCE_HASH = "3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6"
STYLES = {400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold"}
VERSION = "0.920"
DIGITS = "zero one two three four five six seven eight nine".split()
WIDTH = 0.842
CUT = 0.20346  # Angle of the phone in the NG-SOS mark.


def contours(glyph, glyf):
    points, ends, flags = glyph.getCoordinates(glyf)
    start = 0
    for end in ends:
        yield [(round(points[i][0]), round(points[i][1]), flags[i] & 1) for i in range(start, end + 1)]
        start = end + 1


def glyph_from(paths):
    glyph = Glyph()
    if not paths:
        return glyph
    glyph.numberOfContours = len(paths)
    glyph.coordinates = GlyphCoordinates()
    glyph.endPtsOfContours = []
    glyph.flags = bytearray()
    for path in paths:
        for x, y, on in path:
            glyph.coordinates.append((otRound(x), otRound(y)))
            glyph.flags.append(on)
        glyph.endPtsOfContours.append(len(glyph.flags) - 1)
    if len(paths) > 1:
        glyph.flags[0] |= 0x40  # OVERLAP_SIMPLE, e.g. the tail on Q.
    glyph.program = Program()
    glyph.program.fromBytecode([])
    glyph.recalcBounds(None)
    return glyph


def bounds(path):
    xs, ys, _ = zip(*path)
    return min(xs), min(ys), max(xs), max(ys)


def offset(paths, distance):
    return [[(x + distance, y, on) for x, y, on in path] for path in paths]


def dot(cx, cy, rx, ry):
    """Eight tangent quadratic arcs, tilted to match the brand punctuation."""
    path = []
    for i in range(16):
        angle = -math.pi * i / 8
        radius = 1 if i % 2 == 0 else 1 / math.cos(math.pi / 8)
        y = radius * ry * math.sin(angle)
        path.append((cx + radius * rx * math.cos(angle) + y * .1, cy + y, 1 - i % 2))
    return path


def zero(rings, targets):
    """Fit O's outer curve and counter independently to the figure's stroke widths."""
    for ring, target in zip(rings, targets, strict=True):
        x, y, r, t = bounds(target)
        left, low, right, high = bounds(ring)
        yield [
            (x + (px - left) * (r - x) / (right - left),
             y + (py - low) * (t - y) / (high - low), on)
            for px, py, on in ring
        ]


def angled_end(base, name, path):
    x, y, _, t = bounds(path)
    if base in ("L", "T", "E", "F") or name in ("Lslash", "Tbar"):
        return y == 0 and t >= 1430
    if base in ("t", "r", "f") or name == "fl":
        if y > 700 and t == 1080 and x < 120 and len(path) == 4:
            return True
        if base == "r":
            return y == 0
        return (base == "f" or name == "fl") and t == 1470 and x < 400
    return name in ("two", "five")


def clip_terminal(path):
    """Carry the short, angled endings of Sans through the narrow design."""
    result = []
    for i, (x, y, on) in enumerate(path):
        near = (path[i - 1], path[(i + 1) % len(path)])
        if on and x > 500 and all(p[0] <= x for p in near):
            for xx, yy, endpoint in near:
                if endpoint and abs(xx - x) <= 1 and y + 30 < yy < y + 355:
                    x -= CUT * (yy - y)
                    break
        result.append((x, y, on))
    return result


def draw(font, weight, angle):
    glyf = font["glyf"]
    metrics = font["hmtx"].metrics

    def put(name, paths, width):
        glyf[name] = glyph_from(paths)
        metrics[name] = otRound(width), getattr(glyf[name], "xMin", 0)

    bases = {}
    for cp, name in font.getBestCmap().items():
        text = unicodedata.normalize("NFD", chr(cp))
        if all(unicodedata.combining(ch) for ch in text[1:]):
            bases[name] = text[0]
    stem = round(glyf["I"].coordinates[2][0]) - round(glyf["I"].coordinates[0][0])
    bar = 1440 - round(glyf["E"].coordinates[3][1])
    rings = list(contours(glyf["O"], glyf))
    for name in font.getGlyphOrder():
        glyph = glyf[name]
        if glyph.isComposite() or not glyph.numberOfContours:
            continue
        paths = list(contours(glyph, glyf))
        base = bases.get(name, "")
        width = metrics[name][0]

        # O/o and their accented forms retain the smooth curves of the source,
        # as do Q and Ø. Keep 1's diagonal entry stroke and straight baseline.
        if name in ("zero", "zero.tf"):
            # Preserve the stroke widths of both figure sets. The counter is
            # empty, including when a layout engine enables proportional digits.
            paths = list(zero(rings, paths))
        if name in (
            "period", "i", "j", "question", "exclam", "questiondown",
            "exclamdown", "dotaccent", "periodcentered",
        ):
            for i, path in enumerate(paths):
                x, y, r, t = bounds(path)
                if (len(path) == 4 and t - y < 350) or name == "periodcentered":
                    paths[i] = dot((x + r) / 2, (y + t) / 2, (r - x) * .55, (t - y) * .5)
        if name == "hyphen":
            h = round(1.025 * bar)
            y = 630 - h / 2
            d = h * CUT / 2
            paths = [[(117 - d, y, 1), (117 + d, y + h, 1),
                      (width - 117 + d, y + h, 1), (width - 117 - d, y, 1)]]
        for i, path in enumerate(paths):
            if angled_end(base, name, path):
                paths[i] = clip_terminal(path)
            if base == "t" and bounds(path)[3] == 1380:
                shoulder = bounds(path)[2] * .42
                paths[i] = [
                    (x - (bar * .173 if j == 0 else 0),
                     y - (stem * .195 if y == 1380 and x < shoulder else 0), on)
                    for j, (x, y, on) in enumerate(path)
                ]
        # Keep the 0.910 advances for all glyphs, including diacritics. Centre
        # the plain stems inside the former cells without drawing crossbars.
        if base == "I" or name == "Iogonek":
            paths = offset(paths, 130)
            width += 260
        if base == "l" or name in ("lslash", "fl"):
            if any(bounds(p)[1] == 0 and bounds(p)[3] >= 1440 and len(p) == 4 for p in paths):
                if name != "fl":
                    paths = offset(paths, 64)
                width += 128
        put(name, paths, width)

    # Angular minutes and seconds for geographic coordinates.
    marker = round(stem * .78 + 20)
    prime = [(100, 956, 1), (191, 1440, 1), (191 + marker, 1440, 1), (100 + marker * .69, 956, 1)]
    for name, count in (("uni2032", 1), ("uni2033", 2)):
        gap = marker + 147
        paths = [offset([prime], i * gap)[0] for i in range(count)]
        put(name, paths, 291 + marker + (count - 1) * gap)
    allowance = {400: 12, 500: 24, 600: 48, 700: 88, 800: 142}[weight]
    for name, extra in {
        "lcaron": 120, "Iota": 260, "uni0406": 260, "Iotatonos": 260,
        "Lcaron": allowance, "tcaron": allowance,
    }.items():
        width, bearing = metrics[name]
        metrics[name] = width + extra, bearing

    # Resolve components before transforming them, so accents receive the
    # compact width and 9 degree italic angle exactly once.
    outlines = {n: list(contours(glyf[n], glyf)) for n in font.getGlyphOrder()}
    slant = math.tan(math.radians(angle))
    for name, paths in outlines.items():
        advance = metrics[name][0]
        pad = 14 if advance else 0
        paths = [[(WIDTH * x + pad / 2 + slant * (y - 640), y, on)
                  for x, y, on in path] for path in paths]
        put(name, paths, round(WIDTH * advance) + pad)
    for name, width in (("uni2007", metrics["zero.tf"][0]), ("uni2009", 335), ("uni202F", 335)):
        if name not in glyf:
            put(name, [], width)
    font.setGlyphOrder(list(glyf.glyphOrder))
    for cmap in font["cmap"].tables:
        if cmap.isUnicode():
            cmap.cmap.update({48 + i: name + ".tf" for i, name in enumerate(DIGITS)})
            for cp in (0x2032, 0x2033, 0x2007, 0x2009, 0x202F):
                cmap.cmap[cp] = "uni%04X" % cp
            cmap.cmap[0x2010] = "hyphen"
    for lookup in font["GPOS"].table.LookupList.Lookup:
        if lookup.LookupType != 2:
            continue
        for sub in lookup.SubTable:
            if sub.Format == 1:
                pairs = (p for group in sub.PairSet for p in group.PairValueRecord)
            else:
                pairs = (p for group in sub.Class1Record for p in group.Class2Record)
            for pair in pairs:
                for value in (pair.Value1, pair.Value2):
                    for key in ("XAdvance", "XPlacement"):
                        if hasattr(value, key):
                            setattr(value, key, otRound(getattr(value, key) * WIDTH))


def identify(font, weight, angle):
    family = "NG-SOS Compact"
    style = STYLES[weight]
    bold = weight == 700
    legacy = family if weight in (400, 700) else family + " " + style
    sub = ("Bold Italic" if bold else "Italic") if angle else ("Bold" if bold else "Regular")
    modern = "Italic" if weight == 400 and angle else style + (" Italic" if angle else "")
    ps = "NGSOSCompact-" + modern.replace(" ", "")
    names = font["name"]
    data = {
        0: names.getDebugName(0) + "\nCopyright 2026 NG-SOS. Modifications to the Manrope typeface.",
        1: legacy, 2: sub, 3: VERSION + ";NGSO;" + ps, 4: family + " " + modern,
        5: "Version " + VERSION, 6: ps, 8: "NG-SOS",
        9: "NG-SOS, based on Manrope by Mikhail Sharanda",
        10: "NG-SOS Compact. Narrow letterforms and tabular digits for labels and times.",
        11: "https://design.ng-sos.dev/",
        13: "This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://openfontlicense.org",
        14: "https://openfontlicense.org", 16: family, 17: modern,
    }
    names.names = []
    for key, value in data.items():
        names.setName(value, key, 3, 1, 0x409)
        names.setName(value, key, 1, 0, 0)
    os2 = font["OS/2"]
    os2.usWeightClass = weight
    os2.usWidthClass = 4
    os2.achVendID = "NGSO"
    os2.fsSelection = (1 << 7) | int(bool(angle)) | (32 if bold else 0) | (64 if not angle and not bold else 0)
    os2.usWinAscent, os2.usWinDescent = 2480, 640
    os2.recalcAvgCharWidth(font)
    font["head"].macStyle = int(bold) | (2 if angle else 0)
    font["head"].fontRevision = float(VERSION)
    font["head"].modified = 3880569600  # 2026-12-20 UTC, reproducible files.
    font["post"].italicAngle = -angle
    font["hhea"].caretSlopeRise = 1000 if angle else 1
    font["hhea"].caretSlopeRun = round(math.tan(math.radians(angle)) * 1000)
    font["hhea"].caretOffset = 0
    return modern.replace(" ", "").lower()


def build():
    if sha256(SOURCE.read_bytes()).hexdigest() != SOURCE_HASH:
        raise ValueError("Check Manrope source and license before changing the upstream font")
    for weight in STYLES:
        for angle in (0, 9):
            font = TTFont(SOURCE, recalcTimestamp=False)
            optical = weight + round((800 - weight) * .055)
            instantiateVariableFont(font, {"wght": optical}, inplace=True, overlap=0)
            for key in ("STAT", "DSIG", "prep", "fpgm", "cvt "):
                if key in font:
                    del font[key]
            draw(font, weight, angle)
            filename = identify(font, weight, angle)
            for ext in ("ttf", "woff2"):
                font.flavor = None if ext == "ttf" else ext
                data = BytesIO()
                font.save(data)
                yield f"compact/{filename}.{ext}", data.getvalue()


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify without writing files")
    check = parser.parse_args().check
    manifest = ROOT / "sha256.json"
    hashes = json.loads(manifest.read_text())
    for name, data in dict(build()).items():
        path = ROOT / name
        digest = sha256(data).hexdigest()
        if check:
            if path.read_bytes() != data or hashes[name] != digest:
                raise ValueError(f"{name} differs from a clean build")
        else:
            path.write_bytes(data)
            hashes[name] = digest
        print(name)
    if not check:
        manifest.write_text(json.dumps(hashes, indent=2) + "\n")
