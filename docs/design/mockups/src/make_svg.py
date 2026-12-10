#!/usr/bin/env python3
"""Wraps each avatar-*.png in an .svg that holds the same picture (base64 inside).
Why: GitHub's text tools cannot upload binary PNG files. SVG is text, so it can be committed.
Run after gen_avatar_mockups.py:  python3 make_svg.py <mockups dir>
"""
import base64, glob, io, os, sys
from PIL import Image
d = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), ".."))
for f in sorted(glob.glob(os.path.join(d, "avatar-*.png"))):
    im = Image.open(f).convert("RGB")
    w, h = im.size
    q = im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    buf = io.BytesIO(); q.save(buf, "PNG", optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode()
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w//2}" height="{h//2}" viewBox="0 0 {w} {h}">'
           f'<title>{os.path.basename(f)[:-4]}</title><image width="{w}" height="{h}" xlink:href="data:image/png;base64,{b64}"/></svg>')
    out = f[:-4] + ".svg"
    open(out, "w").write(svg)
    print(out, len(svg) // 1024, "KB")
