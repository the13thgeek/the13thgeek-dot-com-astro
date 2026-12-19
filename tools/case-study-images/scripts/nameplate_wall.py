#!/usr/bin/env python3
"""Nameplate wall: rows of nameplate cards in a brick pattern, tilted, on a
theme colour, cards clipped at the edges. Each card is drawn by
nameplate.mjs, so it matches the site's Top Operatives card.

    python scripts/nameplate_wall.py recipes/mainframe-nameplates.json [--publish]

The spec (JSON):
    rows       list of rows; each row a list of [plate, name, level]
    size       [w, h] output pixels (default [1200, 600])
    tilt       degrees, CSS sense: negative = counter-clockwise (default -6)
    card_width card width in CSS px passed to nameplate.mjs (default 180)
    scale      card size in the wall relative to its 2x render (default 0.85)
    gap        pixels between cards (default 24)
    offset_y   move the crop down (+) or up (-) in pixels, to choose which row edge gets clipped (default 0)
    background theme key from presets.json themes (accent | deep | light; default deep)
    theme      section theme (default projects)
    out        output file, relative to the spec (default ../out/<spec name>.webp)
    publish    site path, e.g. /assets/projects/mainframe-nameplates.webp

Keep names to about 11 characters with a two-digit level: longer names get
an ellipsis at card_width 180, just like on the site.
"""
import json, os, shutil, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
TOOL = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(TOOL))


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit(__doc__)
    spec_path = os.path.abspath(args[0])
    spec = json.load(open(spec_path))
    presets = json.load(open(os.path.join(TOOL, 'config', 'presets.json')))
    theme = presets['themes'][spec.get('theme', 'projects')]
    bg = hex_rgb(theme[spec.get('background', 'deep')])
    W, H = spec.get('size', [1200, 600])
    tilt = spec.get('tilt', -6)
    scale = spec.get('scale', 0.85)
    gap = spec.get('gap', 24)
    width = spec.get('card_width', 180)
    radius = round(14 * scale / 0.85)

    tmp = tempfile.mkdtemp()
    cards = {}
    try:
        for row in spec['rows']:
            for plate, name, level in row:
                out = os.path.join(tmp, f'{plate}-{name}.webp')
                subprocess.run(['node', os.path.join(HERE, 'nameplate.mjs'), '--plate', plate, '--name', name,
                                '--level', str(level), '--width', str(width), '--theme', spec.get('theme', 'projects'),
                                '--out', out], check=True, stdout=subprocess.DEVNULL)
                im = Image.open(out).convert('RGBA')
                mask = Image.new('L', im.size, 0)
                ImageDraw.Draw(mask).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], round(radius / scale), fill=255)
                im.putalpha(mask)
                cards[(plate, name)] = im.resize((round(im.size[0] * scale), round(im.size[1] * scale)), Image.LANCZOS)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    cw, ch = next(iter(cards.values())).size
    BW, BH = W * 2, H * 2
    canvas = Image.new('RGBA', (BW, BH), bg + (255,))
    shadow = Image.new('RGBA', (BW, BH), (0, 0, 0, 0))
    layer = Image.new('RGBA', (BW, BH), (0, 0, 0, 0))
    rows = spec['rows']
    y0 = (BH - (len(rows) * ch + (len(rows) - 1) * gap)) // 2
    for ri, row in enumerate(rows):
        y = y0 + ri * (ch + gap)
        total = len(row) * (cw + gap) - gap
        x0 = (BW - total) // 2 + (cw + gap) // 4 - ((cw + gap) // 2 if ri % 2 else 0)  # brick offset
        for ci, (plate, name, _) in enumerate(row):
            c = cards[(plate, name)]
            x = x0 + ci * (cw + gap)
            sh = Image.new('RGBA', c.size, (0, 0, 0, 0))
            sh.putalpha(c.getchannel('A').point(lambda a: int(a * 0.45)))
            shadow.alpha_composite(sh, (x, y + 14))
            layer.alpha_composite(c, (x, y))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(16)))
    canvas.alpha_composite(layer)
    canvas = canvas.rotate(-tilt, resample=Image.BICUBIC, fillcolor=bg + (255,))  # PIL turns counter-clockwise
    L, T = (BW - W) // 2, (BH - H) // 2 + spec.get('offset_y', 0)
    result = canvas.crop((L, T, L + W, T + H)).convert('RGB')

    name = os.path.splitext(os.path.basename(spec_path))[0]
    out = os.path.normpath(os.path.join(os.path.dirname(spec_path), spec.get('out', f'../out/{name}.webp')))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    result.save(out, quality=88)
    print(f'nameplate wall -> {W}x{H}: {out}')
    if '--publish' in sys.argv and spec.get('publish'):
        dest = os.path.join(REPO, 'public', spec['publish'].lstrip('/'))
        shutil.copyfile(out, dest)
        print(f'published -> {dest}')


if __name__ == '__main__':
    main()
