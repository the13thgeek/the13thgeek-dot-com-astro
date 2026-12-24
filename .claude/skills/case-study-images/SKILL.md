---
name: case-study-images
description: Style the13thgeek.com v2 case-study imagery (project key art, case-study figures, story screenshots, zoom callouts, overlap pairs, bento bleed tiles, website-evolution sets) from screenshots Aldreich supplies, using the recipes and presets in tools/case-study-images.
---

# Case-study images for the13thgeek.com v2

A helper, not a source: Aldreich supplies the screenshots and captures; this
skill makes every image follow the same design rules. Never go looking for
imagery on your own, and never invent screens.

Everything lives in `tools/case-study-images/`:

| Path | What it is |
| --- | --- |
| `scripts/process.py` | Renders a recipe: crops, frames, tints, composites, exports WebP (AVIF/PNG on request) |
| `scripts/stitch.py` | Cleans captures first: stitches scrolled captures, removes notices by colour, trims scrollbars |
| `scripts/nameplate.mjs` | Renders a theMainframe nameplate card (plate, level, name) with the site's own CSS, via Playwright |
| `config/presets.json` | The look in numbers: palette, section themes, grid, shadows, output sizes. Change style here, not in code |
| `recipes/<slug>.json` | One manifest per project. The source of truth for every image of that project |
| `sources/<slug>/` | Cleaned captures the recipes read |
| `out/` | Render output (gitignored). `--publish` copies approved files into `public/` |

Visual reference, signed off by Aldreich: the recipe board
https://claude.ai/artifact/PSkQ1xhPPdyJXyj39KCNmX

Needs Python 3 with `pip install -r tools/case-study-images/requirements.txt`
(Pillow 11.2+ if a recipe asks for AVIF, numpy for stitching).

## Workflow

1. **Clean the captures.** Phone captures first: most visitors are on phones.
   Use the full-resolution originals (390px @2x = 780 wide), not shrunk copies.
   Remove notices, banners and scrollbars, and stitch scrolled captures so a
   phone screen is full:
   `python scripts/stitch.py top.png scrolled.png -o sources/<slug>/page.png --trim-right 15 --remove-color d6ffdf`
2. **Write or extend the recipe** in `recipes/<slug>.json`, copying the
   closest existing recipe (`pmc-planner.json` for apps, `site-history.json`
   for website evolution). Set `theme` to the project's section.
3. **Give each image the site uses a `publish` path**: the path the page
   already uses (frontmatter `image:`, a glance `image.src`, or an img tag in
   the Markdown story). One string for a single output, or `{output: path}`.
   Images without one stay in `out/`.
4. **Render with a preview:**
   `python scripts/process.py --manifest recipes/<slug>.json --preview`
5. **Look at `out/<slug>/_preview.png`** (and any image you're unsure of)
   before showing anything. Check for cut-off devices, covered content and
   empty space at the sides, and that key art passes the safe zone below.
6. **Hand over.** Once Aldreich approves:
   `python scripts/process.py --manifest recipes/<slug>.json --publish`
   copies each published WebP into `public/`. Everything in `public/`
   deploys; nothing in `tools/` does.

## Where images live on the site

`public/assets/projects/` is **flat**: no per-project folders. Files keep the
names the content already uses, which are not always the slug: the featured
image is whatever frontmatter `image:` says (`pmcplanner.webp`,
`themainframe.webp`, `anniversary-events.webp`). New images get a short
`<project>-<what>.webp` name (`pmc-trio.webp`, `mainframe-dashboard.webp`).
The tool's own output names (`<slug>-<name>-<output>.webp`) never go into
`public/` as they are; `publish` renames them.

The site serves **WebP only**: plain img tags and CSS `background-image`, no
picture element. Don't publish AVIF or PNG.

| Where | Size on the page (1400px desktop) | Output |
| --- | --- | --- |
| Frontmatter `image:` (key art) | cover-cropped, up to ~900px wide | `project` 1600 × 900 |
| Glance tile `image.style: figure` (`.cs-figure`) | span 6: ~569px wide | `figure-wide` 1200 × 675 |
| Glance tile `image.style: card` (`.cs-timg--card`, tilt `--rot`) | span 3: ~234px wide, tilted by the page | `card` 520 wide, flat |
| Glance tile `image.style: bleed-right` (`.cs-timg--bleed-right`, `image.height` -> `--img-h`) | tile width + right padding | `right<cols>[x<h>]`, or a wider fixed-height strip for text |
| Story `figure.shot` | ~791px wide, CSS rounds 8px | `shot` 1200 wide |
| Story `figure.shot--side` | fixed 260px column on a deep panel | `shot-side` 520 wide |
| Plain site photo (Home hero, Home Twitch tile, Profile) | CSS `background-image`, cover | `site-photo`: up to 1600 wide, 200 KB budget |

`.cs-figure` hard-codes `width="1200" height="675"` on its img, so a glance
figure must be 16:9. Story img tags carry their own width and height: keep
them equal to the published file's size.

## House rules

- **The theme sets the colour.** Backgrounds, outlines and tints come from the
  theme's `accent`, `deep` and `light`. No other hues. The repo's
  `src/styles/ds/_tokens.scss` is the source of truth for token values; if it
  changes, update `themes` in `presets.json` to match (tints read from there,
  so there is one place to edit).
- **The site's CSS owns the corners.** Figures and tile images ship
  square-cornered with no outer shadow: `.cs-figure` adds radius-md and its
  shadow, `.shot` rounds 8px, `.tg-tile` clips at radius-lg. Only composites
  have shadows inside them.
- **Shadows follow the ground** (automatic): card shadow on accent, deep or
  transparent grounds; soft polaroid shadow on light grounds.
- **Plain, consistent devices.** Browser frames have neutral #ddd dots. Phones
  always use the dark bezel with its lighter rim, plus a status strip so the
  camera never covers content. Story side shots are the plain screen, no frame.
- **Focus outlines stay** in captures: they show the work is accessible.
- **No baked-in words.** Years, labels and captions stay as HTML next to the
  image. Images carry only the UI. Alt text is written in the page, not here.
- **Crop from the bottom**, never the sides or the status strip, when a layout
  needs to fill the frame.

## Recipes

Values below are the defaults in `recipes/pmc-planner.json`; adjust per
project only when the result needs it.

### Featured key art (`project`, 1600 × 900)
The project's cover: frontmatter `image:`. Three phones on the theme
`accent`: centre 35% of width at y 7%, sides 30% at y 15%, tilted ±6°.
Bottom runs off the edge. Desktop-first projects: a browser window in the
centre instead.

The site always cover-crops it: the Home side cards show about a square from
the centre, the project hero tile about the middle 73%, and the bottom of the
Next project tile sits under a dark scrim. **Safe zone:** the image must still
read with only the centre ~50% of its width visible. (The OG card currently
crops from the left; see Site ideas.)

### Glance figure (`figure-wide`, 1200 × 675)
Three phones on the theme `light`, big enough to read at tile size: 30% of
width each, centres at 17.5 / 50 / 82.5%, tops at y 7%, bottoms running off
the edge. No tilt. Order follows the user's path: landing, task, result.
Whole small phones (try 1) read too small in a span-6 tile.

### App showcase (`showcase`, 2400 × 1350)
Whole phones side by side, nothing cropped, no tilt: 23% of width each,
centres at 26.5 / 50 / 73.5%, vertically centred. Transparent (WebP, AVIF and
PNG) for use outside the site.

### Card (`card`, 520 wide)
A flat, uncut image that sits in a glance tile at full text width
(`image.style: card`). **Export it flat**: the page tilts it, rounds it and adds
the shadow. The tilt is data, not pixels: `image.rotate` in the glance tile
(degrees, -8 to 8; leave it out for the default -3°, `0` for flat). Past about
8° the corners reach the tile edge and get clipped.

### Nameplate card (`scripts/nameplate.mjs`, 520 wide)
A theMainframe nameplate card drawn exactly like the Twitch page's Top
Operatives list (`.tw-op` in `src/pages/twitch.astro`): nameplate on top, then
LV, name and optional title on a white bar. The bar is slimmer than the Twitch
page's (smaller type, 26px instead of 36px) so the plate design reads bigger. It is rendered in a headless
browser with the site's fonts, so it never drifts from the real card. Use it
as a `card` image.

```sh
node tools/case-study-images/scripts/nameplate.mjs --plate ddr1 --level 13 --name the13thgeek \
  --publish /assets/projects/mainframe-nameplate.webp
```

`--plate` is a file in `public/assets/twitch/nameplates/` (no extension).
Optional: `--title`, `--rank` (leaderboards only), `--theme` (LV colour, default
`projects`; `twitch` on the Twitch page), `--width` (CSS px, default 260 = the
`card` preset). Needs Playwright with Chromium (`npm i -D playwright`,
`npx playwright install chromium`) plus the repo's npm packages. If `.tw-op`
changes in `twitch.astro`, update the CSS in the script to match.

### Site photo (`site-photo`, up to 1600 wide, 200 KB)
A photo the site shows as it is: the Home hero portrait, the Home Twitch tile, Profile
photos. Asset `type: "photo"`: no frame, tint, corners or shadow. The colour profile is
converted to sRGB (phone and camera JPEGs often carry one), EXIF rotation is applied, an
optional `crop` is honoured, and the photo is scaled down to the preset width, never up.
The WebP quality starts at the usual 82 and steps down (not below 60) until the file fits
`max_kb`; the tool warns if it still doesn't, which means: crop it or use a smaller width.
Keep the original JPEG in `sources/<slug>/`, not in `public/`. Recipe: `recipes/home.json`.

### Story side shot (`shot-side`, 520 wide)
One phone screen beside its caption in the story (`figure.shot--side`). Type
`viewport` with no frame, cropped from the bottom to the height the img tag
declares (`guest-side` in `pmc-planner.json`).

### Zoom callout (`hero` 1600 × 900, `thumb` 800 × 600)
One detail of a screen, enlarged and laid exactly over its original
(`zoom_from` with the element's crop box; placement is automatic). Phone large
and bottom-cropped (56% of width on hero, 62% on thumb); callout 80% / 88%,
outlined in the theme accent. No wedge (`style: "wedge"` exists but is off).
One callout per image, always a real crop. On the site as a story
`figure.shot` at `figure-wide` (phone 36% at y 6%, callout 66%, so the
results show under the search box): `pmc-search-zoom.webp`. `hero` could also
go in a span-6 glance figure; `thumb` has no 4:3 slot.

### Overlap pair (`figure-wide` 1200 × 675, or `shot` 1200 wide)
Two related screens shown together, one overlapping the other: two ways
to do the same thing (theMainframe's site search vs `!req` in chat), before
and after, or input and result. The zoom callout is the special case where
the second layer is a crop of the first. The other cases need no new code: it
is a composite with two `layers`, placed diagonally.

- Back layer top-left: `anchor: "tl"`, `x: 0.08`, `y: 0.07`, `w` about 0.36,
  `h: 0.86` (a tall screen cropped from the bottom).
- Front layer bottom-right: `anchor: "br"`, `x: 0.92`, `y: 0.86`, `w` about
  0.56. It should cover a corner of the back layer, never what the back layer
  is there to show (keep its search box and result clear).
- Keep both **flat**. A small `rotate` on a text layer (chat, code) softens
  the text when it is rasterised; tilt it in CSS if it needs a tilt.
- Background `light` (or `deep` for dark UIs); automatic shadows separate
  the two layers.
- If the caption has to refer to each layer, add numbered badges (1, 2) as
  pointers. Numbers are allowed in the image; words are not.

Use it for two items. With three or more steps in order, a numbered vertical
stack reads better (theMainframe's `mainframe-request-flow.webp`).

### Bleed tiles (`tiles`, or any span such as `s6r3`)
Bento tile images where the device leaves by the right or bottom edge.
Transparent; exported at the span's size at 2× from the grid in
`presets.json`. Rows are 88px (case study and project pages); add `@home` for
Home's 96px rows (`s4r3@home`). Rows are minimums: a tile grows when its text
needs room, so the page crops the image. Sized from tile height (`w_h`) and
placed from the right edge (`x: 1`, `dx`, `min_x`) so one setting works for
every span. Variants: phone (tilted −8°), browser, pair. In the page:
`position: absolute; right: 0; bottom: 0; width: 100%; height: 100%;
object-fit: cover; object-position: right bottom` and `alt=""`, so extra
height crops the top-left empty space, never the device. No floating crop
cards. Not on the site yet (see Site ideas).

Use this corner bleed only where the text can sit clear of the device (text
at the top, device low and right). When a tile has text below the image, use
the right-edge bleed instead: a bottom cut-off above text looks like a
mistake.

### Right-edge bleed (`right<cols>`, e.g. `right3`)
For a glance tile with text below or beside the image. The device or card
runs off the right edge only and is whole at the top and bottom, so nothing
under it is covered. The image is as wide as the tile minus its left padding
(`grid.tile_pad`, space-3) at 2×. Height is width × `grid.right_aspect`
(0.62), or set it in CSS px: `right3x180`. Transparent, square-cornered, with
the automatic card shadow. Place the layer from the left (`anchor: "l"`,
`x: 0`) with `w` over 1 so it runs past the right edge, for example
`w: 1.12, rotate: -3` for a card. In the page: `display: block; width:
calc(100% + var(--space-3)); margin-right: calc(-1 * var(--space-3));
height: auto`, so it fills through the right padding to the tile edge. The
tile's own `overflow: hidden` and radius-lg do the clipping. On the site as
`image.style: bleed-right`.

**Text strips** (code, JSON, chat): a stretchy image would scale the text with
the tile, too small on desktop and blurry on tablets. Export a wide, short
strip instead and give the tile a fixed `image.height` (CSS px): the page
crops it from the right (`object-fit: cover; object-position: left center`),
so the text keeps one size and wider tiles show more of each line. Example:
PMC's "4 hrs" tile, `pmc-json.webp` at 940 × 230 with `height: 115`, the code
card at `w: 1.115` so it still runs off the right edge at 470px. Use a
zoomed-in capture (Ctrl+= in the editor) so the text needs no more than
~1.4× upscaling.

### Website evolution (`recipes/site-history.json`)
Each version cropped to its first screen at 16:10 in an identical browser
frame, with the URL of its era. Outputs: aligned frames (`figure`) for a
slider or timeline, a stack (oldest at the back), a four-up strip, and a
then-vs-now pair. Years go in HTML captions. Small old captures: shrink the
frame, never upscale past ~1.25×. Not on the site yet (see Site ideas); a
single 16:10 frame can go in a story `figure.shot` today.

## Recipe fields (quick reference)

Asset: `src`, `type` (`full` | `viewport` | `mobile` | `logo` | `detail`),
`name`, `outputs` (preset names, `s<cols>r<rows>[@home]`, `right<cols>[x<h>]`,
`WxH`, or `tiles`),
`crop` `[x, y, w, h]` (pixels, or fractions ≤ 1), `url`, `tint` (theme name
or `mono`), `background` (`accent` | `deep` | `light` | `background` | hex |
`transparent`), `layout` (`center` | `bleed` | `fill`), `frame`, `focus_y`,
`formats`, `publish` (site path, or `{output: path}`). Keys starting with `_`
are notes and are ignored.

Composite: `layers` instead of `src`. Each layer takes the asset fields plus
`x`, `y` (fractions of the canvas), `anchor` (`tl` `t` `tr` `l` `c` `r` `bl`
`b` `br`), `w` (fraction of width) or `w_h` (fraction of height), `h`, `dx`,
`dy` (multiples of the layer's own size), `min_x`, `rotate`, `border`,
`shadow` (`card` | `soft` | `figure` | false; default automatic),
`zoom_from` `{layer, rect}` (zoom callouts only; leave it out for an overlap pair), and `at` `{output: {…overrides}}` per output size.

## Site ideas (recipes the site can't show yet)

These recipes work, but no page has a place for them. They are for Aldreich to
examine later; each needs site code, so don't add them to a page unasked.

- **Corner bleed in glance.** `bleed-right` (with optional `height`) and the
  card `rotate` field are Aldreich's glance changes (Dec 2026). A
  `bleed-corner` value would still need adding: the tile's text needs
  `position: relative; z-index: 1` above the image, and the tile shouldn't use
  `cs-f--end`.
- **Zoom callouts in glance.** A zoom already works as a story figure; a
  glance tile needs span 6 to be readable, and `thumb` (4:3) would need a new
  tile style.
- **Website evolution.** A slider or timeline for the aligned frames, and a
  block for the strip, stack or then-vs-now pair (the13thgeek.com page).
- **AVIF.** A picture element with an AVIF source would save bytes; the tool
  can export it per recipe (`formats`).
- **OG card crop.** `og/[...card].jpg.ts` crops key art 430 × 550 from the
  left, which cuts the centre phone in half on three-phone art. `centre` would
  match the safe zone.
- **Glance figure size.** `.cs-figure` could take width and height from the
  data instead of a fixed 1200 × 675.

## Not covered yet

Anniversary-event recipes (stream frames, filmstrip, a plain 16:9 screen
frame) are planned. The simulated chat is built in the page with JS, not
here.
