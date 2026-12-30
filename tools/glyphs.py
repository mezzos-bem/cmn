"""Builds src/glyphs.js: outlines of Bravura (OFL), for note heads and for anything that must not depend on installed fonts.

Usage: python3 tools/glyphs.py <Bravura.otf>      (Bravura 1.392, npm @vexflow-fonts/bravura 1.0.2)
Requires fontTools."""
import json
import re
import sys
from pathlib import Path
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

SRC = Path(__file__).resolve().parent.parent/"src"
HEAD = '''/* Contours tirés de Bravura 1.392, Copyright © 2021 Steinberg Media Technologies GmbH (http://www.steinberg.net/), with Reserved Font Name "Bravura".
 * This file is a modified version of that font, under the SIL Open Font License 1.1: see fonts/OFL.txt. Produced by tools/glyphs.py. */
'''
f = TTFont(sys.argv[1]); cm = f.getBestCmap(); gs = f.getGlyphSet()
# Signs that the font only has in the private use area of SMuFL.
sup = {int(a, 16): int(b, 16) for a, b in re.findall(r"0x(1D[0-9A-F]{3}):0x(E[0-9A-F]{3})", (SRC/"render.js").read_text(encoding="utf-8").split("const SUP=")[1].split("}")[0])}
r = {}
for c in [*range(0x2669, 0x2670), *range(0x1D100, 0x1D280)]:
    g = cm.get(sup.get(c, c)) or cm.get(c)
    if not g or 0x1D173 <= c <= 0x1D17A: continue
    b = BoundsPen(gs); gs[g].draw(b)
    if not b.bounds: continue
    p = SVGPathPen(gs, ntos=lambda v: str(round(v))); gs[g].draw(p); r[format(c, "X")] = [p.getCommands(), *map(round, b.bounds)]
(SRC/"glyphs.js").write_text(HEAD+"const GLYPHES="+json.dumps(r, separators=(",", ":"))+";\n", encoding="utf-8")
print(len(r), "outlines")
