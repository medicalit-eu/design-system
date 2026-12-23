"""Refresh the static Regular outline samples with fontTools 4.69.1.
Only needed when a candidate changes. Run from the repository root.
"""
import json
from pathlib import Path
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

faces = {}
for family in ('sans','signal','compact'):
    with TTFont(f'assets/type-lab/{family}/regular.ttf') as font:
        glyphs = font.getGlyphSet()
        cmap = font.getBestCmap()
        face = {
            'units': font['head'].unitsPerEm,
            'cap': font['glyf'][cmap[ord('H')]].yMax,
            'xHeight': font['glyf'][cmap[ord('x')]].yMax,
            'glyphs': {},
        }
        for letter in 'agOoÓtIl01ŘěťžĽ':
            glyph = glyphs[cmap[ord(letter)]]
            pen = SVGPathPen(glyphs)
            glyph.draw(pen)
            face['glyphs'][letter] = {'width':glyph.width, 'path':pen.getCommands()}
        faces[family] = face
Path('src/data/letterforms.json').write_text(json.dumps(faces, ensure_ascii=False, indent=2)+'\n')
