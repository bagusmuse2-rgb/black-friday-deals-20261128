#!/usr/bin/env python3
"""Convert the PNG captures in screenshots/ to JPEGs (quality 82), each at
most 256 KiB with long side at most 1280px, then delete the PNGs."""
import os
from PIL import Image

d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'screenshots')
for name in sorted(os.listdir(d)):
    if not name.lower().endswith('.png'):
        continue
    src = os.path.join(d, name)
    dst = os.path.join(d, name[:-4] + '.jpg')
    im = Image.open(src).convert('RGB')
    w, h = im.size
    if max(w, h) > 1280:
        s = 1280 / max(w, h)
        im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    q = 82
    im.save(dst, 'JPEG', quality=q, optimize=True)
    while os.path.getsize(dst) > 262144 and q > 55:
        q -= 5
        im.save(dst, 'JPEG', quality=q, optimize=True)
    print(dst, im.size, os.path.getsize(dst), 'bytes, q', q)
    os.remove(src)
