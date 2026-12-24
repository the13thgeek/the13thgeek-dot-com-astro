#!/usr/bin/env python3
"""
Case-study image processor.

Turns base assets (screenshots, mobile captures, logos) into styled,
site-ready images: cropped, framed, tinted, shadowed, placed on a brand
background, exported as WebP + AVIF at preset sizes.

Single asset:
  python process.py --src home.png --type full --outputs shot,hero \
      --slug pmc-planner --name home --url pmc.the13thgeek.com --out ./out

Whole case study from a manifest:
  python process.py --manifest recipes/pmc-planner.json --preview
  python process.py --manifest recipes/pmc-planner.json --publish   # copy into public/

Only dependency: Pillow >= 11 (AVIF support built in from 11.2+; older
Pillow needs `pip install pillow-avif-plugin`).
"""
import argparse
import json
import os
import re
import shutil
import sys

import io

from PIL import Image, ImageCms, ImageDraw, ImageFilter, ImageFont, ImageOps, features

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_CONFIG = os.path.join(HERE, "..", "config", "presets.json")
PUBLIC_DIR = os.path.normpath(os.path.join(HERE, "..", "..", "..", "public"))
SS = 3  # supersample factor for antialiased masks

ASSET_TYPES = ("full", "viewport", "mobile", "logo", "detail", "photo")


def apply_crop(img, crop):
    """crop = [x, y, w, h] in source pixels, or all values <= 1 as fractions."""
    if not crop:
        return img
    x, y, w, h = crop
    if max(crop) <= 1:
        x, y, w, h = x * img.width, y * img.height, w * img.width, h * img.height
    box = tuple(round(v) for v in (x, y, x + w, y + h))
    box = (max(0, box[0]), max(0, box[1]), min(img.width, box[2]), min(img.height, box[3]))
    return img.crop(box)


def crop_box(img, crop):
    if not crop:
        return (0, 0, img.width, img.height)
    x, y, w, h = crop
    if max(crop) <= 1:
        x, y, w, h = x * img.width, y * img.height, w * img.width, h * img.height
    return (x, y, w, h)


def crop_to_aspect(img, crop, W, H, pad=0.0):
    """Grow the crop box (never shrink) so it matches W:H, keeping the chosen
    region fully visible and pulling in surrounding context from the source.
    pad adds breathing room as a fraction of the region size."""
    x, y, w, h = crop_box(img, crop)
    cx, cy = x + w / 2, y + h / 2
    w, h = w * (1 + 2 * pad), h * (1 + 2 * pad)
    target = W / H
    if w / h < target:
        w = h * target
    else:
        h = w / target
    if w > img.width or h > img.height:  # source too small: fit what we can
        k = min(img.width / w, img.height / h)
        w, h = w * k, h * k
    x0 = min(max(0, cx - w / 2), img.width - w)
    y0 = min(max(0, cy - h / 2), img.height - h)
    return img.crop(tuple(round(v) for v in (x0, y0, x0 + w, y0 + h))).resize((W, H), Image.LANCZOS)


def span_size(key, cfg):
    """'s6r3' -> pixel size of a .tg-bento tile spanning 6 cols x 3 rows (at grid scale).
    Rows use grid.row (case study / project pages); 's6r3@home' uses grid.rows["home"].
    Row heights are minimums: a tile grows when its text needs more room."""
    m = re.fullmatch(r"s(\d+)r(\d+)(?:@([\w-]+))?", key)
    if not m:
        return None
    g = cfg["grid"]
    cols, rows = int(m[1]), int(m[2])
    if m[3] and m[3] not in g.get("rows", {}):
        raise SystemExit(f"Unknown grid page '{m[3]}'. Known: {', '.join(g.get('rows', {}))}")
    row = g["rows"][m[3]] if m[3] else g["row"]
    colw = (g["content_width"] - (g["columns"] - 1) * g["gap"]) / g["columns"]
    w = cols * colw + (cols - 1) * g["gap"]
    h = rows * row + (rows - 1) * g["gap"]
    return round(w * g["scale"]), round(h * g["scale"])


def right_size(key, cfg):
    """'right3' -> a bleed-right image for a glance tile spanning 3 columns: the tile width minus
    its left padding (the image runs through the right padding to the tile edge), at grid scale.
    Height = width x grid.right_aspect, or give it: 'right3x180' (CSS px)."""
    m = re.fullmatch(r"right(\d+)(?:x(\d+))?", key)
    if not m:
        return None
    g = cfg["grid"]
    cols = int(m[1])
    colw = (g["content_width"] - (g["columns"] - 1) * g["gap"]) / g["columns"]
    w = cols * colw + (cols - 1) * g["gap"] - g["tile_pad"]
    h = int(m[2]) if m[2] else w * g.get("right_aspect", 0.62)
    return round(w * g["scale"]), round(h * g["scale"])


def expand_outputs(outputs, cfg):
    out = []
    for o in outputs:
        out += cfg.get("tile_sets", {}).get(o, [o])
    return out


def resolve_color(name, cfg, theme=None):
    """Palette name, theme role (accent/deep/light), or hex."""
    if theme and name in cfg.get("themes", {}).get(theme, {}):
        return cfg["themes"][theme][name]
    return cfg["palette"].get(name, name)


def output_spec(key, cfg):
    """Named preset, bento span ('s6r3'), or ad-hoc 'WxH' / 'Wx' (auto height)."""
    if key in cfg["outputs"]:
        return cfg["outputs"][key]
    sz = right_size(key, cfg)
    if sz:
        return {"width": sz[0], "height": sz[1], "padding": 0, "layout": "fill", "rounded": False, "shadow": False}
    sz = span_size(key, cfg)
    if sz:
        return {"width": sz[0], "height": sz[1], "padding": round(min(sz) * 0.06),
                "layout": "fill", "rounded": False, "shadow": False}
    if "x" in key:
        w, _, h = key.partition("x")
        if w.isdigit() and (h.isdigit() or h == ""):
            W = int(w)
            H = int(h) if h else None
            return {"width": W, "height": H, "padding": round(min(W, H or W) * 0.06), "layout": "center"}
    raise SystemExit(f"Unknown output '{key}'. Use a preset ({', '.join(cfg['outputs'])}) or WxH")


# ---------------------------------------------------------------- helpers
def rgb(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def load_config(path):
    with open(path) as f:
        cfg = json.load(f)
    # Section themes double as tints (deep -> dark, light -> light), so each
    # colour lives in one place: "themes", which mirrors _tokens.scss.
    tints = {k: {"dark": t["deep"], "light": t["light"]} for k, t in cfg.get("themes", {}).items()}
    tints.update(cfg.get("tints", {}))
    cfg["tints"] = tints
    return cfg


def cover(img, w, h, focus_y=0.0, focus_x=0.5):
    """Scale to cover w x h, then crop. focus_y 0=top, 0.5=middle, 1=bottom."""
    w, h = max(1, round(w)), max(1, round(h))
    s = max(w / img.width, h / img.height)
    rw, rh = max(w, round(img.width * s)), max(h, round(img.height * s))
    r = img.resize((rw, rh), Image.LANCZOS)
    x = round((rw - w) * focus_x)
    y = round((rh - h) * focus_y)
    return r.crop((x, y, x + w, y + h))


def fit_width(img, w, h, focus_y=0.0):
    """Scale to width w (never crop the sides). If too short for h, extend
    with the page's bottom-edge colour; if too tall, crop by focus_y."""
    w, h = round(w), round(h)
    rh = round(img.height * w / img.width)
    r = img.resize((w, rh), Image.LANCZOS)
    if rh >= h:
        y = round((rh - h) * focus_y)
        return r.crop((0, y, w, y + h))
    edge = r.crop((0, rh - 2, w, rh)).convert("RGB").resize((1, 1), Image.BOX).getpixel((0, 0))
    out = Image.new("RGBA", (w, h), edge + (255,))
    out.paste(r, (0, 0))
    return out


def with_status_bar(img, ratio=0.11):
    """Prepend a strip in the page's top-edge colour so the phone's camera
    notch sits in the header, not over content."""
    h = round(img.width * ratio)
    edge = img.convert("RGB").crop((0, 0, img.width, 2)).resize((1, 1), Image.BOX).getpixel((0, 0))
    out = Image.new("RGBA", (img.width, img.height + h), edge + (255,))
    out.paste(img.convert("RGBA"), (0, h))
    return out


def contain(img, w, h):
    s = min(w / img.width, h / img.height)
    return img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)


def rounded_mask(size, radius, corners=(True, True, True, True)):
    w, h = size
    m = Image.new("L", (w * SS, h * SS), 0)
    ImageDraw.Draw(m).rounded_rectangle(
        (0, 0, w * SS - 1, h * SS - 1), radius=radius * SS, fill=255, corners=corners
    )
    return m.resize((w, h), Image.LANCZOS)


def round_corners(img, radius):
    if radius <= 0:
        return img
    img = img.convert("RGBA")
    a = img.getchannel("A")
    m = rounded_mask(img.size, radius)
    img.putalpha(Image.composite(a, Image.new("L", img.size, 0), m))
    return img


def duotone(img, dark, light, strength=1.0):
    alpha = img.getchannel("A") if img.mode == "RGBA" else None
    g = ImageOps.autocontrast(ImageOps.grayscale(img.convert("RGB")), cutoff=1)
    t = ImageOps.colorize(g, black=rgb(dark), white=rgb(light)).convert("RGB")
    out = Image.blend(img.convert("RGB"), t, max(0.0, min(1.0, strength)))
    if alpha is not None:
        out = out.convert("RGBA")
        out.putalpha(alpha)
    return out.convert("RGBA")


def font(size):
    for name in ("Raleway-Regular.ttf", "Raleway-VariableFont_wght.ttf", "Inter-Regular.ttf", "DejaVuSans.ttf", "Arial.ttf", "Helvetica.ttc"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    try:
        return ImageFont.load_default(size)
    except TypeError:
        return ImageFont.load_default()


# ---------------------------------------------------------------- frames
def browser_bar_height(width, cfg):
    return max(22, round(width * cfg["style"]["browser_bar_ratio"]))


def browser_frame(content, url, cfg):
    """Generic browser window: bar with three dots + URL pill above content."""
    pal = cfg["palette"]
    w = content.width
    bar = browser_bar_height(w, cfg)
    win = Image.new("RGBA", (w, content.height + bar), rgb(pal["chrome_bar"]) + (255,))
    d = ImageDraw.Draw(win)
    r = max(4, round(bar * 0.14))
    cy = bar // 2
    x0 = round(bar * 0.55)
    for i, col in enumerate(pal.get("chrome_dots", ["#dddddd"] * 3)):
        cx = x0 + i * round(r * 3.2)
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=rgb(col))
    if url:
        pw = round(w * 0.42)
        ph = round(bar * 0.58)
        px = (w - pw) // 2
        py = (bar - ph) // 2
        d.rounded_rectangle((px, py, px + pw, py + ph), radius=ph // 2, fill=rgb(pal["chrome_url"]))
        f = font(max(10, round(ph * 0.55)))
        tw = d.textlength(url, font=f)
        d.text((px + (pw - tw) / 2, py + ph / 2), url, font=f, fill=rgb(pal["text"]) + (200,), anchor="lm")
    win.paste(content.convert("RGBA"), (0, bar))
    return win


def phone_frame(screen, cfg):
    """Generic phone bezel around a screen image."""
    pal = cfg["palette"]
    b = max(6, round(screen.height * cfg["style"]["phone_bezel_ratio"]))
    w, h = screen.width + 2 * b, screen.height + 2 * b
    outer_r = round(w * 0.13)
    inner_r = max(0, outer_r - b)
    body = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    body.paste(Image.new("RGBA", (w, h), rgb(pal["phone_bezel"]) + (255,)), (0, 0), rounded_mask((w, h), outer_r))
    # thin lighter rim so the dark bezel still reads on dark backgrounds
    rim_w = max(1, round(w / 220))
    rim = Image.new("L", (w * SS, h * SS), 0)
    ImageDraw.Draw(rim).rounded_rectangle((0, 0, w * SS - 1, h * SS - 1), radius=outer_r * SS,
                                          outline=255, width=rim_w * SS)
    rim = rim.resize((w, h), Image.LANCZOS)
    rim_layer = Image.new("RGBA", (w, h), rgb(pal.get("phone_rim", "#4a4a4a")) + (255,))
    rim_layer.putalpha(rim)
    body.alpha_composite(rim_layer)
    body.alpha_composite(round_corners(screen, inner_r), (b, b))
    # camera pill
    d = ImageDraw.Draw(body)
    pw, ph = round(screen.width * 0.28), max(6, round(b * 0.9))
    px, py = (w - pw) // 2, b + round(b * 0.6)
    d.rounded_rectangle((px, py, px + pw, py + ph), radius=ph // 2, fill=rgb(pal["phone_bezel"]))
    return body


# ---------------------------------------------------------------- shadow + canvas
def drop_shadow(canvas, layer, pos, cfg):
    s = cfg["style"]["shadow"]
    if isinstance(shadow_name := getattr(layer, "_shadow", None), str):
        s = cfg["style"]["shadows"].get(shadow_name, s)
    blur, oy, op = s["blur"], s["offset_y"], s["opacity"]
    # scale shadow with layer size so thumbs and heroes look consistent
    k = max(0.4, min(1.6, layer.width / 1000))
    blur, oy = max(1, round(blur * k)), round(oy * k)
    pad = blur * 3
    # do the blur at half size: same look, much cheaper
    sm = 2
    a = layer.getchannel("A").point(lambda v: round(v * op))
    sh = Image.new("L", ((layer.width + 2 * pad) // sm, (layer.height + 2 * pad) // sm), 0)
    sh.paste(a.resize((max(1, layer.width // sm), max(1, layer.height // sm))), (pad // sm, pad // sm))
    sh = sh.filter(ImageFilter.GaussianBlur(blur / sm)).resize(
        (layer.width + 2 * pad, layer.height + 2 * pad), Image.BILINEAR
    )
    black = Image.new("RGBA", sh.size, (0, 0, 0, 255))
    black.putalpha(sh)
    _safe_composite(canvas, black, (pos[0] - pad, pos[1] - pad + oy))


def _safe_composite(canvas, layer, pos):
    """alpha_composite that tolerates negative / overflowing positions."""
    x, y = pos
    sx, sy = max(0, -x), max(0, -y)
    dx, dy = max(0, x), max(0, y)
    w = min(layer.width - sx, canvas.width - dx)
    h = min(layer.height - sy, canvas.height - dy)
    if w > 0 and h > 0:
        canvas.alpha_composite(layer.crop((sx, sy, sx + w, sy + h)), (dx, dy))


def auto_shadow(canvas, cfg):
    px = canvas.getpixel((0, 0))
    rule = cfg["style"].get("auto_shadow", {})
    if px[3] == 0:
        return rule.get("transparent", "card")
    lum = 0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]
    return rule.get("dark" if lum < 140 else "light", True)


def place(canvas, layer, pos, cfg, shadow=True):
    if shadow is True:
        shadow = auto_shadow(canvas, cfg)
    if isinstance(shadow, str):  # named preset: figure / card / soft
        layer._shadow = shadow
    if shadow:
        drop_shadow(canvas, layer, pos, cfg)
    _safe_composite(canvas, layer, pos)


# ---------------------------------------------------------------- build one output
def tinted(img, asset, cfg):
    tint = asset.get("tint")
    if not tint:
        return img
    if tint not in cfg["tints"]:
        raise SystemExit(f"Unknown tint '{tint}'. Known: {', '.join(cfg['tints'])}")
    t = cfg["tints"][tint]
    return duotone(img, t["dark"], t["light"], asset.get("tint_strength", cfg["style"]["default_tint_strength"]))


def outline(layer, radius, color, width):
    """Draw a stroke just inside the layer's rounded edge (callout highlight)."""
    w, h = layer.size
    m = Image.new("L", (w * SS, h * SS), 0)
    ImageDraw.Draw(m).rounded_rectangle(
        (0, 0, w * SS - 1, h * SS - 1), radius=max(0, radius) * SS, outline=255, width=width * SS
    )
    m = m.resize((w, h), Image.LANCZOS)
    ring = Image.new("RGBA", (w, h), rgb(color) + (255,))
    ring.putalpha(m)
    out = layer.copy()
    out.alpha_composite(ring)
    return out


def render_layer(src, layer, W, H, cfg):
    """One composite layer -> (RGBA image, mapper).
    mapper(sx, sy) turns a pixel position in the ORIGINAL source image into a
    position inside the returned layer image (None if the layer is rotated)."""
    st, pal = cfg["style"], cfg["palette"]
    crop = layer.get("crop")
    cx, cy = (crop_box(src, crop)[:2]) if crop else (0, 0)
    img = tinted(apply_crop(src.convert("RGBA"), crop), layer, cfg)
    ltype = layer.get("type", "detail")
    frame = layer.get("frame", ltype in ("full", "viewport", "mobile"))
    # w: fraction of canvas width; w_h: fraction of canvas HEIGHT (keeps a
    # recipe's look stable across tile shapes)
    lw = round(layer["w_h"] * H) if "w_h" in layer else round(layer.get("w", 0.5) * W)
    lh = round(layer["h"] * H) if layer.get("h") else None
    r = round(st["corner_radius"] * max(0.6, min(1.4, W / 1200))) if layer.get("rounded", True) else 0
    focus_y = layer.get("focus_y", 0.0)
    ox = oy = pre_y = 0
    k = 1.0

    if ltype == "logo":
        out = contain(img, lw, lh or lw)
        k = out.width / img.width
    elif ltype == "mobile":
        bz = st["phone_bezel_ratio"] if frame else 0
        sw_ = round(lw / (1 + 2 * bz / st["phone_aspect"]))
        sh_ = round(sw_ / st["phone_aspect"])
        if frame and layer.get("status_bar", True):
            before = img.height
            img = with_status_bar(img)
            pre_y = img.height - before
        screen = fit_width(img, sw_, sh_, focus_y)
        k = sw_ / img.width
        if frame:
            out = phone_frame(screen, cfg)
            ox = oy = (out.width - screen.width) // 2
        else:
            out = round_corners(screen, round(sw_ * 0.08))
    else:
        browser = frame and ltype in ("full", "viewport")
        bar = browser_bar_height(lw, cfg) if browser else 0
        if lh:
            content = cover(img, lw, lh - bar, focus_y=focus_y)
        else:
            aspect = img.height / img.width
            if ltype == "full":
                aspect = min(aspect, layer.get("max_aspect", 0.625))
            content = cover(img, lw, round(lw * aspect), focus_y=focus_y)
        k = max(lw / img.width, content.height / img.height)
        oy = bar
        out = browser_frame(content, layer.get("url"), cfg) if browser else content.convert("RGBA")
        out = round_corners(out, r)

    if layer.get("border"):
        col = resolve_color(layer["border"], cfg, layer.get("theme"))
        out = outline(out, r, col, layer.get("border_width", max(2, round(W / 400))))
    if layer.get("rotate"):
        out = out.rotate(layer["rotate"], resample=Image.BICUBIC, expand=True)
        return out, None
    return out, (lambda sx, sy: (ox + (sx - cx) * k, oy + (sy - cy + pre_y) * k))


def _hull(pts):
    pts = sorted(set(pts))
    if len(pts) < 3:
        return pts
    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, hi = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(hi) >= 2 and cross(hi[-2], hi[-1], p) <= 0:
            hi.pop()
        hi.append(p)
    return lo[:-1] + hi[:-1]


def draw_zoom(canvas, src_rect, dst_rect, color, cfg, fill_alpha=0.16, line_alpha=0.55, width=2):
    """Magnifier wedge: translucent hull joining a small source rect to the
    enlarged callout rect, plus an outline on the source rect."""
    c = rgb(cfg["palette"].get(color, color))
    def corners(r):
        x0, y0, x1, y1 = r
        return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    hull = _hull([(round(x * SS), round(y * SS)) for x, y in corners(src_rect) + corners(dst_rect)])
    over = Image.new("RGBA", (canvas.width * SS, canvas.height * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    d.polygon(hull, fill=c + (round(255 * fill_alpha),))
    d.line(hull + [hull[0]], fill=c + (round(255 * line_alpha),), width=width * SS)
    sx0, sy0, sx1, sy1 = (v * SS for v in src_rect)
    d.rounded_rectangle((sx0, sy0, sx1, sy1), radius=4 * SS, outline=c + (255,), width=width * SS)
    canvas.alpha_composite(over.resize(canvas.size, Image.LANCZOS))


ANCHORS = {"tl": (0, 0), "tr": (1, 0), "bl": (0, 1), "br": (1, 1), "c": (0.5, 0.5),
           "t": (0.5, 0), "b": (0.5, 1), "l": (0, 0.5), "r": (1, 0.5)}


def build_composite(asset, out_key, cfg, base_dir):
    spec = output_spec(out_key, cfg)
    W, H = spec["width"], spec["height"] or round(spec["width"] * 0.5625)
    canvas = new_canvas(W, H, asset, cfg)
    placed = []  # (x, y, mapper) per layer, for zoom_from
    for layer in asset["layers"]:
        layer = {**{k: v for k, v in asset.items() if k in ("tint", "url", "theme")}, **layer}
        layer = {**layer, **layer.get("at", {}).get(out_key, {})}
        path = layer["src"] if os.path.isabs(layer["src"]) else os.path.join(base_dir, layer["src"])
        img, mapper = render_layer(ImageOps.exif_transpose(Image.open(path)), layer, W, H, cfg)
        ax, ay = ANCHORS[layer.get("anchor", "tl")]
        # dx / dy: extra offset in multiples of the layer's own size
        x = round(layer.get("x", 0) * W - ax * img.width + layer.get("dx", 0) * img.width)
        y = round(layer.get("y", 0) * H - ay * img.height + layer.get("dy", 0) * img.height)
        if "min_x" in layer:  # keep at least this much of the canvas left of the layer clear-or-filled
            x = max(x, round(layer["min_x"] * W))
        z = layer.get("zoom_from")
        if z:
            px, py, pmap = placed[z.get("layer", 0)]
            if pmap is None:
                raise SystemExit("zoom_from needs an unrotated source layer")
            rx, ry, rw, rh = z["rect"]
            (a0, b0), (a1, b1) = pmap(rx, ry), pmap(rx + rw, ry + rh)
            src_rect = (px + a0, py + b0, px + a1, py + b1)
            if z.get("style", "over") == "over":
                # enlarged copy centred on its original, kept inside the canvas
                cxm, cym = (src_rect[0] + src_rect[2]) / 2, (src_rect[1] + src_rect[3]) / 2
                m = round(min(W, H) * z.get("margin", 0.03))
                x = round(min(max(cxm - img.width / 2, m), W - img.width - m))
                y = round(min(max(cym - img.height / 2, m), H - img.height - m))
            else:  # "wedge": magnifier hull joining source and callout
                draw_zoom(canvas, src_rect, (x, y, x + img.width, y + img.height),
                          resolve_color(z.get("color", layer.get("border", "accent")), cfg, layer.get("theme")), cfg)
        place(canvas, img, (x, y), cfg, layer.get("shadow", True))
        placed.append((x, y, mapper))
    return canvas


def build(src, asset, out_key, cfg):
    spec = output_spec(out_key, cfg)
    st = cfg["style"]
    W, H, P = spec["width"], spec["height"], spec["padding"]
    layout = asset.get("layout") or spec.get("layout", "center")
    if layout == "fill":
        layout = "bleed"
    atype = asset["type"]
    if atype == "photo":
        return site_photo(src, asset, W, H)
    original = src
    src = apply_crop(src, asset.get("crop"))
    frame = asset.get("frame", spec.get("frame", True))
    shadow = asset.get("shadow", spec.get("shadow", True))
    radius = st["corner_radius"] if asset.get("rounded", spec.get("rounded", True)) else 0
    focus_y = asset.get("focus_y", 0.0 if atype in ("full", "mobile") else 0.5)
    tint = asset.get("tint")
    strength = asset.get("tint_strength", st["default_tint_strength"])

    img = src.convert("RGBA")
    if atype != "logo":
        img = tinted(img, asset, cfg)

    # scale radius to output size so thumbs don't look over-rounded
    r = round(radius * max(0.6, min(1.4, W / 1200)))

    # ---------- detail crop (bento tiles)
    if atype == "detail":
        if H is None:
            H = round(W * img.height / img.width)
        dl = asset.get("layout") or ("fill" if spec.get("layout") in ("fill", "bleed") else "card")
        if dl == "fill":
            # edge to edge; the tile's own CSS border-radius does the rounding
            canvas = new_canvas(W, H, asset, cfg)
            full = tinted(original.convert("RGBA"), asset, cfg)
            canvas.alpha_composite(crop_to_aspect(full, asset.get("crop"), W, H, asset.get("context", 0.0)).convert("RGBA"))
            return canvas
        canvas = new_canvas(W, H, asset, cfg)
        card = round_corners(contain(img, W - 2 * P, H - 2 * P), r)
        place(canvas, card, ((W - card.width) // 2, (H - card.height) // 2), cfg, shadow)
        return canvas

    # ---------- logo
    if atype == "logo":
        if H is None:
            H = round(W * 0.5)
        canvas = new_canvas(W, H, asset, cfg)
        k = st["logo_scale"]
        lg = contain(img, (W - 2 * P) * k, (H - 2 * P) * k)
        place(canvas, lg, ((W - lg.width) // 2, (H - lg.height) // 2), cfg, shadow=False)
        return canvas

    # ---------- mobile
    if atype == "mobile":
        if H is None:
            H = round(W * 0.8)
        canvas = new_canvas(W, H, asset, cfg)
        aspect = st["phone_aspect"]  # screen w / h
        bz = st["phone_bezel_ratio"] if frame else 0
        if layout == "bleed":
            # phone rises from the bottom edge, top third cropped off nothing; bottom runs off canvas
            ph_total = round((H - P) * 1.15)
        else:
            ph_total = H - 2 * P
        sh_ = round(ph_total / (1 + 2 * bz))
        sw_ = round(sh_ * aspect)
        max_sw = round((W - 2 * P) / (1 + 2 * bz / aspect))
        if sw_ > max_sw:  # width-limited (tall tiles)
            sw_ = max_sw
            sh_ = round(sw_ / aspect)
            if layout == "bleed":
                sh_ = max(sh_, round((H - P) * 1.15 / (1 + 2 * bz)))
        if frame and asset.get("status_bar", True):
            img = with_status_bar(img)
        screen = fit_width(img, sw_, sh_, focus_y)
        layer = phone_frame(screen, cfg) if frame else round_corners(screen, round(sw_ * 0.08))
        x = (W - layer.width) // 2
        y = P if layout == "bleed" else (H - layer.height) // 2
        place(canvas, layer, (x, y), cfg, shadow)
        return canvas

    # ---------- full / viewport (browser)
    src_aspect = img.height / img.width  # h/w
    if atype == "full":
        content_aspect = min(src_aspect, asset.get("max_aspect", 0.625))  # 16:10 crop of the top by default
    else:
        content_aspect = src_aspect

    ww = W - 2 * P
    bar = browser_bar_height(ww, cfg) if frame else 0

    if layout == "bleed" and H is not None:
        canvas = new_canvas(W, H, asset, cfg)
        ch = H - P - bar + r * 2  # runs past bottom edge so bottom corners are hidden
        content = fit_width(img, ww, ch, focus_y)
        win = browser_frame(content, asset.get("url"), cfg) if frame else content
        win = round_corners(win, r)
        place(canvas, win, (P, P), cfg, shadow)
        return canvas

    # center layout
    if H is None:
        ch = round(ww * content_aspect)
        H = ch + bar + 2 * P
        cw = ww
    else:
        box_w, box_h = ww, H - 2 * P
        # fit window (content + bar) inside the box, keeping content aspect
        cw = box_w
        ch = round(cw * content_aspect)
        if ch + browser_bar_height(cw, cfg) * frame > box_h:
            # height-limited: solve for width
            cw = box_w
            while cw > 50:
                b2 = browser_bar_height(cw, cfg) if frame else 0
                ch = round(cw * content_aspect)
                if ch + b2 <= box_h:
                    break
                cw -= 4
        bar = browser_bar_height(cw, cfg) if frame else 0
    canvas = new_canvas(W, H, asset, cfg)
    content = cover(img, cw, ch, focus_y=focus_y)
    win = browser_frame(content, asset.get("url"), cfg) if frame else content
    win = round_corners(win, r)
    place(canvas, win, ((W - win.width) // 2, (H - win.height) // 2), cfg, shadow)
    return canvas


def new_canvas(W, H, asset, cfg):
    bg = asset.get("background", "background")
    if bg == "transparent":
        return Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bg = resolve_color(bg, cfg, asset.get("theme"))
    return Image.new("RGBA", (W, H), rgb(bg) + (255,))


def site_photo(src, asset, W, H):
    """A plain photo for the site (Home tiles, Profile): no frame, tint or shadow. Colour profile
    converted to sRGB, cropped if the asset has "crop", then scaled to the output width. Never upscaled."""
    icc = src.info.get("icc_profile")
    img = src.convert("RGB")
    if icc:
        img = ImageCms.profileToProfile(img, ImageCms.ImageCmsProfile(io.BytesIO(icc)),
                                        ImageCms.createProfile("sRGB"), outputMode="RGB")
    img = apply_crop(img, asset.get("crop"))
    if H:  # fixed size: cover-crop, centred vertically unless focus_y says otherwise
        return ImageOps.fit(img, (W, H), Image.LANCZOS, centering=(0.5, asset.get("focus_y", 0.5))).convert("RGBA")
    if img.width > W:
        img = img.resize((W, round(img.height * W / img.width)), Image.LANCZOS)
    return img.convert("RGBA")


# ---------------------------------------------------------------- export
def export(img, base, cfg, formats=None, max_kb=None):
    ex = cfg["export"]
    formats = formats or ex["formats"]
    transparent = img.getextrema()[3][0] < 255
    im = img if transparent else img.convert("RGB")
    written = []
    for fmt in formats:
        path = f"{base}.{fmt}"
        if fmt == "webp":
            q = ex["webp_quality"]
            im.save(path, "WEBP", quality=q, method=6)
            # Size budget (e.g. site-photo): step the quality down until the file fits, but not below 60
            while max_kb and os.path.getsize(path) > max_kb * 1024 and q > 60:
                q -= 6
                im.save(path, "WEBP", quality=q, method=6)
            if max_kb and os.path.getsize(path) > max_kb * 1024:
                print(f"  ! {os.path.basename(path)} is {os.path.getsize(path) // 1024} KB, over the {max_kb} KB budget even at q{q}: "
                      "crop it or use a smaller width", file=sys.stderr)
        elif fmt == "avif":
            if not features.check("avif"):
                print("  ! AVIF not supported by this Pillow build; skipping (pip install -U pillow)", file=sys.stderr)
                continue
            im.save(path, "AVIF", quality=ex["avif_quality"])
        elif fmt == "png":
            im.save(path, "PNG")
        elif fmt in ("jpg", "jpeg"):
            img.convert("RGB").save(path, "JPEG", quality=85, progressive=True)
        else:
            raise SystemExit(f"Unknown format {fmt}")
        written.append(path)
    return written


def contact_sheet(paths, out_path, thumb_w=420):
    ims = []
    for p in paths:
        im = Image.open(p).convert("RGBA")
        bg = Image.new("RGBA", im.size, (214, 229, 255, 255))  # show transparency against a tile colour
        bg.alpha_composite(im)
        im = bg.convert("RGB")
        im.thumbnail((thumb_w, thumb_w * 2))
        ims.append((os.path.basename(p), im))
    if not ims:
        return
    cols = 3
    gap, label = 16, 22
    rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
    row_h = [max(im.height for _, im in row) + label for row in rows]
    sheet = Image.new("RGB", (cols * thumb_w + (cols + 1) * gap, sum(row_h) + (len(rows) + 1) * gap), (255, 255, 255))
    d = ImageDraw.Draw(sheet)
    f = font(13)
    y = gap
    for row, rh in zip(rows, row_h):
        x = gap
        for name, im in row:
            sheet.paste(im, (x, y))
            d.text((x, y + im.height + 4), name, font=f, fill=(60, 60, 60))
            x += thumb_w + gap
        y += rh + gap
    sheet.save(out_path)


# ---------------------------------------------------------------- driver
def process_asset(asset, out_dir, cfg, base_dir=".", publish=False):
    slug = asset.get("slug", "case")
    if asset.get("layers"):
        name = asset.get("name", "composite")
        src = None
    else:
        src_path = asset["src"]
        if not os.path.isabs(src_path):
            src_path = os.path.join(base_dir, src_path)
        if asset["type"] not in ASSET_TYPES:
            raise SystemExit(f"type must be one of {ASSET_TYPES}")
        src = ImageOps.exif_transpose(Image.open(src_path))
        name = asset.get("name") or os.path.splitext(os.path.basename(src_path))[0]
    written = []
    for out_key in expand_outputs(asset["outputs"], cfg):
        if src is None:
            img = build_composite(asset, out_key, cfg, base_dir)
        else:
            img = build(src, asset, out_key, cfg)
        base = os.path.join(out_dir, f"{slug}-{name}-{out_key}")
        files = export(img, base, cfg, asset.get("formats"), output_spec(out_key, cfg).get("max_kb"))
        print(f"  {name} -> {out_key} {img.width}x{img.height}: " + ", ".join(os.path.basename(f) for f in files))
        target = publish_path(asset, out_key)
        if target:
            webp = f"{base}.webp"
            dest = os.path.join(PUBLIC_DIR, target.lstrip("/"))
            if publish and os.path.exists(webp):
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                shutil.copyfile(webp, dest)
                print(f"     published: public{target}")
            else:
                print(f"     site path: public{target}")
        written += files
    return written


def publish_path(asset, out_key):
    """The asset's "publish" field: one site path (for a single output) or
    {output: path}. Paths are as the site uses them, e.g. /assets/projects/pmcplanner.webp."""
    p = asset.get("publish")
    if isinstance(p, dict):
        return p.get(out_key)
    return p


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--manifest", help="JSON manifest describing a whole case study")
    ap.add_argument("--src")
    ap.add_argument("--type", choices=ASSET_TYPES)
    ap.add_argument("--outputs", help="comma list, e.g. shot,figure-wide,s6r3, or WxH")
    ap.add_argument("--slug", default="case")
    ap.add_argument("--name")
    ap.add_argument("--url", help="text for the browser URL pill")
    ap.add_argument("--tint", help="tint name: a section theme (home, profile, projects, field-notes, twitch) or mono")
    ap.add_argument("--tint-strength", type=float)
    ap.add_argument("--background", help="palette name, hex, or 'transparent'")
    ap.add_argument("--layout", choices=("center", "bleed"))
    ap.add_argument("--focus-y", type=float, help="0=top 0.5=middle 1=bottom")
    ap.add_argument("--no-frame", action="store_true")
    ap.add_argument("--no-shadow", action="store_true")
    ap.add_argument("--square", action="store_true", help="no rounded corners")
    ap.add_argument("--formats", help="override export formats, e.g. webp,avif,png")
    ap.add_argument("--config", default=DEFAULT_CONFIG)
    ap.add_argument("--out", help="output folder (default: the manifest's \"out\", else ../out/<slug> next to the recipes)")
    ap.add_argument("--preview", action="store_true", help="also write _preview.png contact sheet")
    ap.add_argument("--publish", action="store_true",
                    help="copy each WebP that has a \"publish\" path into the repo's public/ folder")
    a = ap.parse_args()

    cfg = load_config(a.config)
    written = []
    m = None
    if a.manifest:
        with open(a.manifest) as f:
            m = json.load(f)
        base_dir = os.path.dirname(os.path.abspath(a.manifest))
        if not a.out:
            a.out = os.path.join(base_dir, m.get("out") or f"../out/{m.get('slug', 'case')}")
    a.out = a.out or "./out"
    os.makedirs(a.out, exist_ok=True)

    if m:
        defaults = {k: v for k, v in m.items() if k != "assets"}
        for asset in m["assets"]:
            merged = {**defaults, **asset}
            written += process_asset(merged, a.out, cfg, base_dir, a.publish)
    else:
        if not (a.src and a.type and a.outputs):
            ap.error("--src, --type and --outputs are required without --manifest")
        asset = {
            "src": a.src, "type": a.type, "outputs": a.outputs.split(","),
            "slug": a.slug, "name": a.name, "url": a.url, "tint": a.tint,
        }
        # Only override the output preset when a flag asks for it: site images
        # ship square and shadowless because the page's CSS adds both.
        if a.no_frame: asset["frame"] = False
        if a.no_shadow: asset["shadow"] = False
        if a.square: asset["rounded"] = False
        if a.tint_strength is not None: asset["tint_strength"] = a.tint_strength
        if a.background: asset["background"] = a.background
        if a.layout: asset["layout"] = a.layout
        if a.focus_y is not None: asset["focus_y"] = a.focus_y
        if a.formats: asset["formats"] = a.formats.split(",")
        written += process_asset(asset, a.out, cfg)

    if a.preview:
        webps = [p for p in written if p.endswith(".webp")] or written
        sheet = os.path.join(a.out, "_preview.png")
        contact_sheet(webps, sheet)
        print(f"  preview: {sheet}")


if __name__ == "__main__":
    main()
