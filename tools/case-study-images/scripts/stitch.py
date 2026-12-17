#!/usr/bin/env python3
"""
Prepare browser captures before styling.

- Stitch: join a top capture with one or more scrolled captures of the same
  page into one tall image (overlap found automatically).
- Remove: cut out a block by its background colour (notices, banners, cookie
  bars) and close the gap, so the content below moves up.
- Cut: remove explicit horizontal bands, e.g. --cut 180:505.
- Trim: drop a scrollbar strip from the right edge.

  python stitch.py top.png scroll1.png -o page.png --trim-right 15 --remove-color d6ffdf
"""
import argparse

import numpy as np
from PIL import Image


def gray_small(img):
    """Grayscale, width reduced to 1/4: fast and stable to compare rows."""
    g = img.convert("L")
    return np.asarray(g.resize((max(1, g.width // 4), g.height)), dtype=np.int16)


def find_scroll(a, b, min_overlap=60):
    """Scroll offset s such that b[row] == a[row + s]. Returns None if no overlap."""
    A, B = gray_small(a), gray_small(b)
    H = min(A.shape[0], B.shape[0])
    best, best_s = None, None
    for s in range(1, H - min_overlap):
        d = np.abs(A[s:H] - B[: H - s]).mean()
        if best is None or d < best:
            best, best_s = d, s
    if best is None or best > 6:
        return None
    return best_s


def stitch(images):
    page = images[0].convert("RGB")
    for nxt in images[1:]:
        nxt = nxt.convert("RGB")
        tail = page.crop((0, page.height - nxt.height, page.width, page.height))
        s = find_scroll(tail, nxt)
        if s is None:
            raise SystemExit("No overlap found between captures: scroll less between them.")
        new_rows = nxt.crop((0, nxt.height - s, nxt.width, nxt.height))
        out = Image.new("RGB", (page.width, page.height + new_rows.height))
        out.paste(page, (0, 0))
        out.paste(new_rows, (0, page.height))
        page = out
    return page


def cut_bands(img, bands):
    a = np.asarray(img.convert("RGB"))
    keep = np.ones(a.shape[0], bool)
    for y0, y1 in bands:
        keep[max(0, y0):min(a.shape[0], y1)] = False
    return Image.fromarray(a[keep])


def colour_bands(img, hexcol, tol=14, frac=0.2, min_height=40):
    """Rows where >= frac of pixels match hexcol form a block; extend each block
    down through the plain gap that follows so the next content moves up."""
    c = np.array([int(hexcol.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)])
    a = np.asarray(img.convert("RGB")).astype(np.int16)
    hit = (np.abs(a - c).sum(2) <= tol * 3).mean(1) >= frac
    plain = a.std(1).mean(1) < 2.0
    bands, y, H = [], 0, a.shape[0]
    while y < H:
        if hit[y]:
            y0 = y
            while y < H and (hit[y] or plain[y] and y - y0 < 2):
                y += 1
            # include rounded-corner rows just above/below the detected run
            y0 = max(0, y0 - 2)
            while y < H and plain[y]:
                y += 1
            if y - y0 >= min_height:  # ignore small chips/badges in the same colour
                bands.append((y0, y))
        y += 1
    return bands


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("captures", nargs="+", help="top capture first, then scrolled captures in order")
    ap.add_argument("-o", "--out", required=True)
    ap.add_argument("--trim-right", type=int, default=0, help="px to drop from the right (scrollbar)")
    ap.add_argument("--remove-color", action="append", default=[], help="hex bg colour of a block to remove")
    ap.add_argument("--cut", action="append", default=[], help="y0:y1 band to remove (after stitching)")
    a = ap.parse_args()

    page = stitch([Image.open(p) for p in a.captures])
    if a.trim_right:
        page = page.crop((0, 0, page.width - a.trim_right, page.height))
    bands = [tuple(int(v) for v in c.split(":")) for c in a.cut]
    for col in a.remove_color:
        found = colour_bands(page, col)
        print(f"  {col}: removing rows {found}")
        bands += found
    if bands:
        page = cut_bands(page, bands)
    page.save(a.out)
    print(f"  wrote {a.out} {page.width}x{page.height}")


if __name__ == "__main__":
    main()
