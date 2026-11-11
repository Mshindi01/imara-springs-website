"""
Dev-time helper (not part of the build): trim the self-hosted fonts to what the
site uses. Needs Python + fonttools + brotli (pip install fonttools brotli).

  python tools/subset-fonts.py <folder with the ORIGINAL woff2 files>

Writes into src/assets/fonts/. Variable axes are limited to the weights in
DESIGN_SYSTEM §2 (Source Serif 4 600-800, opsz 16-60; Montserrat 400-700;
the italic's opsz 16-32), and every font is cut to the Latin range declared in
src/assets/css/fonts.css (unicode-range). OpenType features are kept.
"""
import io, os, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

SRC = sys.argv[1] if len(sys.argv) > 1 else '.'
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'fonts')
JOBS = {
    'source-serif-4-roman.woff2': {'wght': (600, 800), 'opsz': (16, 60)},
    'montserrat.woff2': {'wght': (400, 700)},
    'source-serif-4-italic-500.woff2': {'opsz': (16, 32)},
    'pinyon-script.woff2': None,
}
LATIN = (list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + list(range(0x2000, 0x2070))
         + [0x131, 0x152, 0x153, 0x2BB, 0x2BC, 0x2C6, 0x2DA, 0x2DC, 0x304, 0x308, 0x329,
            0x20AC, 0x2122, 0x2191, 0x2193, 0x2212, 0x2215, 0xFEFF, 0xFFFD])

for name, limits in JOBS.items():
    font = TTFont(os.path.join(SRC, name), lazy=False)
    if limits:
        font = instancer.instantiateVariableFont(font, limits)
        buf = io.BytesIO(); font.flavor = None; font.save(buf); buf.seek(0)
        font = TTFont(buf, lazy=False)
    opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = ['*']; opts.name_IDs = ['*']; opts.notdef_outline = True
    sub = subset.Subsetter(opts); sub.populate(unicodes=LATIN); sub.subset(font)
    font.flavor = 'woff2'; font.save(os.path.join(OUT, name))
    print(name, os.path.getsize(os.path.join(OUT, name)), 'bytes')
