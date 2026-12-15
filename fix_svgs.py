"""
fix_svgs.py
Rewrites each SVG in the svg/ folder to use a clean square viewBox
so the embedded PNG renders at full size instead of 1/4 size.
"""
import os, re

SVG_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "svg")

# SVGs that are nav icons (pure paths, not embedded PNGs) — skip these
SKIP = {"home.svg", "guide.svg", "local.svg", "search.svg"}

fixed = 0
skipped = 0

for fname in os.listdir(SVG_DIR):
    if not fname.endswith(".svg") or fname in SKIP:
        skipped += 1
        continue

    path = os.path.join(SVG_DIR, fname)
    with open(path, "r", encoding="utf-8") as f:
        src = f.read()

    # Already has a simple square viewBox with no offset — skip
    if re.search(r'viewBox="0 0 \d+ \d+"', src) and '<image' not in src:
        skipped += 1
        continue

    # Find the embedded <image> width/height to determine the natural size
    img_match = re.search(r'<image\s[^>]*width="(\d+)"\s[^>]*height="(\d+)"', src)
    if not img_match:
        img_match = re.search(r'<image\s[^>]*height="(\d+)"\s[^>]*width="(\d+)"', src)
        if img_match:
            w, h = img_match.group(2), img_match.group(1)
        else:
            print(f"  SKIP (no image dims): {fname}")
            skipped += 1
            continue
    else:
        w, h = img_match.group(1), img_match.group(2)

    size = max(int(w), int(h))

    # Build a clean replacement SVG that renders the embedded PNG at full size
    # Extract the base64 data URI from the original
    b64_match = re.search(r'xlink:href="(data:image/[^"]+)"', src)
    if not b64_match:
        print(f"  SKIP (no base64): {fname}")
        skipped += 1
        continue

    data_uri = b64_match.group(1)

    new_svg = f'''<svg viewBox="0 0 {size} {size}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <image width="{size}" height="{size}" preserveAspectRatio="xMidYMid meet" xlink:href="{data_uri}"/>
</svg>'''

    with open(path, "w", encoding="utf-8") as f:
        f.write(new_svg)

    print(f"  Fixed: {fname}  ({w}x{h} -> {size}x{size})")
    fixed += 1

print(f"\nDone. Fixed: {fixed}  Skipped: {skipped}")
