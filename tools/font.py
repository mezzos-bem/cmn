"""Builds fonts/cmn-musique.woff: the part of Bravura that the renderer draws, under another name.

Usage: python3 tools/font.py <Bravura.otf>        (Bravura 1.392, npm @vexflow-fonts/bravura 1.0.2)
Requires fontTools. "Bravura" is a Reserved Font Name (OFL, condition 3): a modified version must not use it.
"""
import sys
from pathlib import Path
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

NAME, PS = "Cmn Musique", "CmnMusique"
FONTS = Path(__file__).resolve().parent.parent/"fonts"
codes = [int(x, 16) for x in (FONTS/"codepoints.txt").read_text().split()]
f = TTFont(sys.argv[1], recalcTimestamp=False)
o = Options(); o.name_IDs = ["*"]; o.name_languages = ["*"]; o.notdef_outline = True
s = Subsetter(o); s.populate(unicodes=codes); s.subset(f)
for i, v in {1: NAME, 3: NAME+", from Bravura 1.392", 4: NAME, 6: PS}.items():
    for n in [n for n in f["name"].names if n.nameID == i]: f["name"].setName(v, i, n.platformID, n.platEncID, n.langID)
f["name"].names = [n for n in f["name"].names if n.nameID not in (16, 17, 18, 21, 22)]
c = f["CFF "].cff; c.fontNames = [PS]; c.topDictIndex[0].FullName = c.topDictIndex[0].FamilyName = NAME
f.flavor = "woff"; f.save(FONTS/"cmn-musique.woff")
print(len(codes), "code points,", len(f.getGlyphOrder()), "glyphs")
