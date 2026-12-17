---
name: case-study-images
description: Style the13thgeek.com v2 case-study imagery (project key art, case-study figures, zoom callouts, bento bleed tiles, website-evolution sets) from screenshots Aldreich supplies, using the recipes and presets in tools/case-study-images.
---

# Case-study images for the13thgeek.com v2

A helper, not a source: Aldreich supplies the screenshots and captures; this
skill makes every image follow the same design rules. Never go looking for
imagery on your own, and never invent screens.

Everything lives in `tools/case-study-images/`:

| Path | What it is |
| --- | --- |
| `scripts/process.py` | Renders a recipe: crops, frames, tints, composites, exports WebP + AVIF |
| `scripts/stitch.py` | Cleans captures first: stitches scrolled captures, removes notices by colour, trims scrollbars |
| `config/presets.json` | The look in numbers: palette, section themes, grid, shadows, output sizes. Change style here, not in code |
| `recipes/<slug>.json` | One manifest per project. The source of truth for every image of that project |
| `sources/<slug>/` | Cleaned captures the recipes read |
| `out/` | Render output (gitignored). Copy approved files into `public/` |

Visual reference, signed off by Aldreich: the recipe board
https://claude.ai/artifact/PSkQ1xhPPdyJXyj39KCNmX

Needs Python 3 with `pip install -r tools/case-study-images/requirements.txt`
(Pillow 11.2+ for AVIF, numpy for stitching).

## Workflow

1. **Clean the captures.** Phone captures first: most visitors are on phones.
   Remove notices, banners and scrollbars, and stitch scrolled captures so a
   phone screen is full:
   `python scripts/stitch.py top.png scrolled.png -o sources/<slug>/page.png --trim-right 15 --remove-color d6ffdf`
2. **Write or extend the recipe** in `recipes/<slug>.json`, copying the
   closest existing recipe (`pmc-planner.json` for apps, `site-history.json`
   for website evolution). Set `theme` to the project's section.
3. **Render with a preview:**
   `python scripts/process.py --manifest recipes/<slug>.json --preview`
4. **Look at `out/<slug>/_preview.png`** (and any image you're unsure of)
   before showing anything. Check for cut-off devices, covered content and
   empty space at the sides.
5. **Hand over.** Approved images go to `public/assets/projects/<slug>/`
   (the featured image to `/assets/projects/<slug>.webp`, as frontmatter
   expects). Everything in `public/` deploys; nothing in `tools/` does.

## House rules

- **The theme sets the colour.** Backgrounds, outlines and tints come from the
  theme's `accent`, `deep` and `light`. No other hues. The repo's
  `src/styles/ds/_tokens.scss` is the source of truth for token values; if it
  changes, update `presets.json` to match.
- **The site's CSS owns the corners.** Figures and tile images ship
  square-cornered with no outer shadow: `.cs-figure` adds radius-md and its
  shadow, `.tg-tile` clips at radius-lg. Only composites have shadows inside them.
- **Shadows follow the ground** (automatic): card shadow on accent, deep or
  transparent grounds; soft polaroid shadow on light grounds.
- **Plain, consistent devices.** Browser frames have neutral #ddd dots. Phones
  always use the dark bezel with its lighter rim, plus a status strip so the
  camera never covers content.
- **Focus outlines stay** in captures: they show the work is accessible.
- **No baked-in words.** Years, labels and captions stay as HTML next to the
  image. Images carry only the UI. Alt text is written in the page, not here.
- **Crop from the bottom**, never the sides or the status strip, when a layout
  needs to fill the frame.

## Recipes

Values below are the defaults in `recipes/pmc-planner.json`; adjust per
project only when the result needs it.

### Featured key art (`project`, 1200 × 675)
The project's cover: frontmatter `image:`. Three phones on the theme
`accent`: centre 35% of width at y 7%, sides 30% at y 15%, tilted ±6°.
Bottom runs off the edge. Desktop-first projects: a browser window in the
centre instead.

### App showcase (`figure-wide`, 1200 × 675, and `showcase`, 2400 × 1350)
Whole phones side by side, nothing cropped, no tilt: 23% of width each,
centres at 26.5 / 50 / 73.5%, vertically centred. `figure-wide` sits on the
theme `light`; `showcase` is transparent (WebP, AVIF and PNG) for use outside
the site. Order follows the user's path: landing, task, result.

### Zoom callout (`hero` 1600 × 900, `thumb` 800 × 600)
One detail of a screen, enlarged and laid exactly over its original
(`zoom_from` with the element's crop box; placement is automatic). Phone large
and bottom-cropped (56% of width on hero, 62% on thumb); callout 80% / 88%,
outlined in the theme accent. No wedge (`style: "wedge"` exists but is off).
One callout per image, always a real crop.

### Bleed tiles (`tiles`, or any span such as `s6r3`)
Bento tile images where the device leaves by the right or bottom edge.
Transparent; exported at the span's exact size at 2× from the grid in
`presets.json`. Sized from tile height (`w_h`) and placed from the right edge
(`x: 1`, `dx`, `min_x`) so one setting works for every span. Variants: phone
(tilted −8°), browser, pair. In the page: `position: absolute; right: 0;
bottom: 0; width: 100%; height: 100%; object-fit: cover` and `alt=""`. No
floating crop cards.

### Website evolution (`recipes/site-history.json`)
Each version cropped to its first screen at 16:10 in an identical browser
frame, with the URL of its era. Outputs: aligned frames (`figure`) for a
slider or timeline, a stack (oldest at the back), a four-up strip, and a
then-vs-now pair. Years go in HTML captions. Small old captures: shrink the
frame, never upscale past ~1.25×.

## Recipe fields (quick reference)

Asset: `src`, `type` (`full` | `viewport` | `mobile` | `logo` | `detail`),
`name`, `outputs` (preset names, `s<cols>r<rows>`, `WxH`, or `tiles`),
`crop` `[x, y, w, h]` (pixels, or fractions ≤ 1), `url`, `tint` (theme name),
`background` (`accent` | `deep` | `light` | `background` | hex | `transparent`),
`layout` (`center` | `bleed` | `fill`), `focus_y`, `formats`.

Composite: `layers` instead of `src`. Each layer takes the asset fields plus
`x`, `y` (fractions of the canvas), `anchor` (`tl` `t` `tr` `l` `c` `r` `bl`
`b` `br`), `w` (fraction of width) or `w_h` (fraction of height), `h`, `dx`,
`dy` (multiples of the layer's own size), `min_x`, `rotate`, `border`,
`shadow` (`card` | `soft` | `figure` | false; default automatic),
`zoom_from` `{layer, rect}`, and `at` `{output: {…overrides}}` per output size.

## Not covered yet

Anniversary-event recipes (stream frames, filmstrip, a plain 16:9 screen
frame) are planned. The simulated chat is built in the page with JS, not
here.
