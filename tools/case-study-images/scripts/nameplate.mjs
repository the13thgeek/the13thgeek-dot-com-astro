#!/usr/bin/env node
// Nameplate card: renders a theMainframe nameplate card exactly as the Twitch
// page's Top Operatives list draws it (src/pages/twitch.astro, .tw-op rules),
// then saves a flat, uncut WebP for a glance tile with `image.style: card`.
// The page adds the tilt, corners and shadow; this file never does.
//
//   node scripts/nameplate.mjs --plate ddr1 --level 13 --name the13thgeek
//   node scripts/nameplate.mjs --plate ddr1 --level 13 --name the13thgeek --title "Sky Marshal" --theme twitch
//
// Options:
//   --plate   nameplate file name in public/assets/twitch/nameplates/ (no .webp)
//   --level   number shown after LV
//   --name    display name
//   --title   equipped title (optional, right of the name)
//   --rank    leaderboard rank badge on the plate (optional; leave out outside leaderboards)
//   --theme   section theme from config/presets.json for the LV colour (default: projects)
//   --width   card width in CSS px (default 260 -> 520px file, the `card` preset)
//   --out     output file (default: out/nameplates/<plate>-<name>.webp)
//   --publish also copy to this site path, e.g. /assets/projects/mainframe-nameplate.webp
//
// Needs Playwright with Chromium (npx playwright install chromium) and the
// repo's npm dependencies (sharp, @fontsource/doto, @fontsource/raleway).
// The CSS below follows .tw-op in twitch.astro, with a slimmer LV/name bar
// (smaller type, less padding) so the plate design reads bigger in case-study art.

import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const tool = resolve(here, '..');
const repo = resolve(tool, '../..');
const require = createRequire(join(repo, 'package.json'));

const args = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith('--')) continue;
  args[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
}
for (const k of ['plate', 'level', 'name']) if (!args[k]) { console.error(`Missing --${k}. See the comment at the top of this file.`); process.exit(1); }
if (!/^[\w-]+$/.test(args.plate)) { console.error('--plate is a file name: letters, digits, - and _ only'); process.exit(1); }

const plate = join(repo, 'public/assets/twitch/nameplates', `${args.plate}.webp`);
if (!existsSync(plate)) { console.error(`No nameplate at ${plate}`); process.exit(1); }

const presets = JSON.parse(readFileSync(join(tool, 'config/presets.json'), 'utf8'));
const themeName = args.theme || 'projects';
const theme = presets.themes?.[themeName];
if (!theme) { console.error(`Unknown theme '${themeName}'. Known: ${Object.keys(presets.themes).join(', ')}`); process.exit(1); }
const width = Number(args.width || 260);

const font = (pkg, file) => pathToFileURL(join(repo, 'node_modules/@fontsource', pkg, 'files', file)).href;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const html = `<!doctype html><html><head><style>
@font-face { font-family: Doto; font-weight: 800; src: url(${font('doto', 'doto-latin-800-normal.woff2')}) format('woff2'); }
@font-face { font-family: Raleway; font-weight: 400; src: url(${font('raleway', 'raleway-latin-400-normal.woff2')}) format('woff2'); }
@font-face { font-family: Raleway; font-weight: 700; src: url(${font('raleway', 'raleway-latin-700-normal.woff2')}) format('woff2'); }
:root { --surface: #ffffff; --ink: #212121; --ink-muted: #555555; --accent: ${theme.accent}; --deep: ${theme.deep}; --font-dot: Doto, ui-monospace, monospace; }
html, body { margin: 0; background: transparent; font-family: Raleway, system-ui, sans-serif; color: var(--ink); }
.tw-op { width: ${width}px; background: var(--surface); overflow: hidden; }
.tw-op__np { position: relative; aspect-ratio: 4 / 1; background: var(--deep); }
.tw-op__np img { display: block; width: 100%; height: 100%; object-fit: cover; }
.tw-op__rank { position: absolute; left: 8px; top: 8px; background: rgba(0,0,0,.7); color: #fff; font: 800 .9rem/1 var(--font-dot); padding: 5px 7px; border-radius: 6px; }
.tw-op__info { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: baseline; gap: 10px; padding: 4px 10px; min-height: 26px; gap: 8px; box-sizing: border-box; }
.tw-op__lv { font: 800 .95rem/1 var(--font-dot); color: var(--accent); white-space: nowrap; }
.tw-op__lv small { font-size: .6rem; margin-right: 2px; color: var(--ink); }
.tw-op__name { font-size: .85rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tw-op__title { font-size: .8rem; color: var(--ink-muted); white-space: nowrap; }
</style></head><body>
<div class="tw-op" id="card">
  <div class="tw-op__np"><img src="${pathToFileURL(plate).href}" alt="">${args.rank ? `<span class="tw-op__rank">${String(args.rank).padStart(2, '0')}</span>` : ''}</div>
  <div class="tw-op__info"><span class="tw-op__lv"><small>LV</small>${esc(args.level)}</span><b class="tw-op__name">${esc(args.name)}</b><span class="tw-op__title">${esc(args.title || '')}</span></div>
</div></body></html>`;

let chromium;
try { ({ chromium } = require('playwright')); } catch {
  console.error('Playwright not found. Run: npm i -D playwright && npx playwright install chromium'); process.exit(1);
}
const sharp = require('sharp');

const out = resolve(args.out || join(tool, 'out/nameplates', `${args.plate}-${args.name.replace(/[^\w-]/g, '')}.webp`));
mkdirSync(dirname(out), { recursive: true });

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: width + 40, height: 400 }, deviceScaleFactor: 2 });
  // A file page (not setContent) so Chromium may load the local plate and fonts
  const tmp = join(dirname(out), `.nameplate-${process.pid}.html`);
  writeFileSync(tmp, html);
  try { await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' }); } finally { rmSync(tmp, { force: true }); }
  await page.evaluate(() => document.fonts.ready);
  const png = await page.locator('#card').screenshot({ omitBackground: true });
  await sharp(png).webp({ quality: 90 }).toFile(out);
  const { width: w, height: h } = await sharp(out).metadata();
  console.log(`nameplate -> ${w}x${h}: ${out}`);
  if (args.publish) {
    const dest = join(repo, 'public', String(args.publish).replace(/^\/+/, ''));
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(out, dest);
    console.log(`published -> ${dest}`);
  }
} finally {
  await browser.close();
}
