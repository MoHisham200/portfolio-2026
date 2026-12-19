"""The static face behind the Home hero's outlined name: Bricolage Grotesque at
wght 700 / opsz 96, overlaps removed (so the outline filter shows no inner contours),
subset to the letters of the name.

    pip install fonttools brotli skia-pathops
    python scripts/hero-name-font.py
"""
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.varLib.instancer import instantiateVariableFont

SRC = "node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2"
OUT = "src/components/hero/bg-static-700.woff2"  # small enough for Vite to inline

font = instantiateVariableFont(TTFont(SRC), {"wght": 700, "opsz": 96})
options = Options()
options.layout_features = ["kern"]
options.name_IDs = []
subsetter = Subsetter(options)
subsetter.populate(text="MOHAMEDIS")
subsetter.subset(font)
removeOverlaps(font)
font.flavor = "woff2"
font.save(OUT)
print(OUT)
