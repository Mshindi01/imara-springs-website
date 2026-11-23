"""
Dev-time helper (not part of the build): trim the self-hosted fonts to what the
site uses. Needs Python + fonttools + brotli (pip install fonttools brotli).

  python tools/subset-fonts.py <folder with the ORIGINAL woff2 files>

The folder holds the original files from github.com/google/fonts:
  Montserrat[wght].ttf (ofl/montserrat), CoveredByYourGrace.ttf (ofl/coveredbyyourgrace)

Writes into src/assets/fonts/. Montserrat's weight axis is limited to the weights in
DESIGN_SYSTEM §2 (300-800: Light for labels, ExtraBold for headlines, as in the logo),
and every font is cut to the Latin range declared in src/assets/css/fonts.css
(unicode-range). Only the OpenType features the site uses are kept (kerning,
ligatures, figures, marks): small caps, fractions and stylistic sets would double the size.
"""
import io, os, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

SRC = sys.argv[1] if len(sys.argv) > 1 else '.'
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'fonts')
JOBS = {  # output name: (original file, variable axis limits)
    'montserrat.woff2': ('Montserrat[wght].ttf', {'wght': (300, 800)}),
    'covered-by-your-grace.woff2': ('CoveredByYourGrace.ttf', None),
}
FEATURES = ['kern', 'liga', 'calt', 'locl', 'mark', 'mkmk', 'ccmp', 'rvrn', 'tnum', 'lnum', 'pnum', 'case']
LATIN = (list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + list(range(0x2000, 0x2070))
         + [0x131, 0x152, 0x153, 0x2BB, 0x2BC, 0x2C6, 0x2DA, 0x2DC, 0x304, 0x308, 0x329,
            0x20AC, 0x2122, 0x2191, 0x2193, 0x2212, 0x2215, 0xFEFF, 0xFFFD])

for name, (original, limits) in JOBS.items():
    font = TTFont(os.path.join(SRC, original), lazy=False)
    if limits:
        font = instancer.instantiateVariableFont(font, limits)
        buf = io.BytesIO(); font.flavor = None; font.save(buf); buf.seek(0)
        font = TTFont(buf, lazy=False)
    opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = FEATURES; opts.name_IDs = ['*']; opts.notdef_outline = True
    sub = subset.Subsetter(opts); sub.populate(unicodes=LATIN); sub.subset(font)
    font.flavor = 'woff2'; font.save(os.path.join(OUT, name))
    print(name, os.path.getsize(os.path.join(OUT, name)), 'bytes')
