"""Make the small WebP previews in public/art/ for every painting in src/artworks.ts.

Run from the project folder:  python3 scripts/make-previews.py
Needs Pillow (pip install pillow). Only paintings without a preview are downloaded,
using the full-size `image` URL, so after adding an entry to artworks.ts set its
`thumb` and `small` to "art/<id>.webp" and run this script.
"""
import json, os, urllib.request
from io import BytesIO
from PIL import Image

OUT = "public/art"
os.makedirs(OUT, exist_ok=True)
rows = [json.loads(l.strip().rstrip(",")) for l in open("src/artworks.ts") if l.strip().startswith('{"id"')]
for r in rows:
    out = f"{OUT}/{r['id']}.webp"
    if os.path.exists(out):
        continue
    req = urllib.request.Request(r["image"], headers={"User-Agent": "pieceful-previews/1.0"})
    im = Image.open(BytesIO(urllib.request.urlopen(req, timeout=120).read())).convert("RGB")
    im.thumbnail((720, 720), Image.LANCZOS)
    im.save(out, "WEBP", quality=72, method=6)
    print("made", out)
