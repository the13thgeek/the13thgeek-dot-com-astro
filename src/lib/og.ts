// Share cards (Open Graph images, 1200x630), drawn at build time from the DS ShareCard templates.
//
// How it works:
//   1. satori turns a small tree of boxes (like HTML with inline styles, flexbox only) into an SVG.
//   2. resvg turns that SVG into a PNG.
//   3. src/pages/og/[...card].png.ts calls this for every card, and Astro writes the PNGs into dist/og/.
// No server: the cards are plain files, made once per build.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

// Same values as src/styles/ds/_tokens.scss. satori can't read CSS variables, so they're repeated here.
// `Record<K, V>` = an object whose keys are K and whose values are all V.
type CardTheme = 'home' | 'profile' | 'projects' | 'field-notes' | 'twitch';
const THEMES: Record<CardTheme, { accent: string; onAccent: string }> = {
  home:          { accent: '#ffc300', onAccent: '#212121' },
  profile:       { accent: '#d62839', onAccent: '#ffffff' },
  projects:      { accent: '#00bcd4', onAccent: '#212121' },
  'field-notes': { accent: '#2e7d32', onAccent: '#ffffff' },
  twitch:        { accent: '#9146ff', onAccent: '#ffffff' },
};

export interface CardData {
  theme: CardTheme;
  kicker: string;            // small uppercase line above the title
  title: string;
  highlight?: string;        // optional end of the title, drawn in the accent colour (default card only)
  url: string;               // shown under the title, without https://
  image?: string;            // path under public/ (jpg, png or webp)
  imagePosition?: string;    // CSS object-position, e.g. "24% 50%"
  variant?: 'section' | 'portrait'; // portrait = black card with the cut-out photo (the site default)
}

// ---- Assets, loaded once and reused for every card ----

const root = process.cwd();
const font = (file: string) => readFile(path.join(root, 'node_modules/@fontsource', file));

let fontsPromise: Promise<{ name: string; data: Buffer; weight: 700 | 800 }[]> | null = null;
function loadFonts() {
  // satori needs real font files (woff/ttf, not woff2). The ??= means "only if it's still null",
  // so the files are read on the first card and the same promise is reused after that.
  fontsPromise ??= Promise.all([
    font('raleway/files/raleway-latin-700-normal.woff').then((data) => ({ name: 'Raleway', data, weight: 700 as const })),
    font('raleway/files/raleway-latin-800-normal.woff').then((data) => ({ name: 'Raleway', data, weight: 800 as const })),
    font('doto/files/doto-latin-800-normal.woff').then((data) => ({ name: 'Doto', data, weight: 800 as const })),
  ]);
  return fontsPromise;
}

// The logo's three paths come straight from Logo.astro, so the card always matches the site logo.
let logoPaths: Promise<Record<'g1' | 'g2' | 'g3', string>> | null = null;
function loadLogo() {
  logoPaths ??= readFile(path.join(root, 'src/components/ds/Logo.astro'), 'utf8').then((src) => {
    const d = (g: string) => src.match(new RegExp(`class="${g}"[^>]*\\sd="([^"]+)"|\\sd="([^"]+)"[^>]*class="${g}"`))?.slice(1).find(Boolean) ?? '';
    return { g1: d('g1'), g2: d('g2'), g3: d('g3') };
  });
  return logoPaths;
}

async function logoDataUri(fills: { g1: string; g2: string; g3: string }) {
  const p = await loadLogo();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="95 210 1580 540">` +
    `<path fill="${fills.g3}" d="${p.g3}"/><path fill="${fills.g1}" d="${p.g1}"/><path fill="${fills.g2}" d="${p.g2}"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

// satori can't read WebP, so every photo goes through sharp: resized to the size it's drawn at
// (x1, the card is already 1200px) and re-encoded as JPEG to keep the cards small.
async function photoDataUri(publicPath: string, width: number, height: number, position = 'centre') {
  const buf = await sharp(path.join(root, 'public', publicPath))
    .resize(width, height, { fit: 'cover', position: position as any })
    .jpeg({ quality: 82 })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

// The Profile portrait with the DS chromatic-aberration edge (cyan left, red right).
// CSS drop-shadow doesn't exist in satori, so the effect is baked into one PNG with sharp:
// two flat-colour copies of the cut-out's silhouette, shifted 10px each way, under the photo.
let portraitPromise: Promise<string> | null = null;
function portraitDataUri() {
  portraitPromise ??= (async () => {
    const src = path.join(root, 'public/assets/about/profile-photo-bw.webp');
    const H = 600;
    const photo = await sharp(src).resize({ height: H }).png().toBuffer();
    const { width = H } = await sharp(photo).metadata();
    const alpha = await sharp(photo).extractChannel('alpha').toBuffer();
    const tint = (hex: string) => sharp({ create: { width, height: H, channels: 3, background: hex } })
      .joinChannel(alpha).png().toBuffer();
    const [cyan, red] = await Promise.all([tint('#00bcd4'), tint('#d62839')]);
    const out = await sharp({ create: { width: width + 20, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: cyan, left: 0, top: 0 }, { input: red, left: 20, top: 0 }, { input: photo, left: 10, top: 0 }])
      .png().toBuffer();
    return `data:image/png;base64,${out.toString('base64')}`;
  })();
  return portraitPromise;
}

// ---- The card ----

// A tiny stand-in for JSX: el('div', { style }, ...children) builds the object satori expects.
type Node = { type: string; props: Record<string, unknown> } | string | null | undefined;
const el = (type: string, props: Record<string, unknown>, ...children: Node[]): Node =>
  ({ type, props: { ...props, children: children.filter((c) => c != null && c !== '') } });

// Long titles get a smaller size so they stay within three lines.
function titleSize(text: string) {
  if (text.length <= 28) return 74;
  if (text.length <= 48) return 62;
  return 52;
}

// Returns a JPEG: photos make PNG cards ~400 KB each, JPEG keeps them around a quarter of that.
export async function renderCard(card: CardData): Promise<Buffer> {
  const portrait = card.variant === 'portrait';
  const t = THEMES[card.theme];
  const bg = portrait ? '#000000' : t.accent;
  const ink = portrait ? '#ffffff' : t.onAccent;
  const onDark = ink === '#ffffff';
  // Logo colours follow the DS: on a section colour the splat takes the text colour and "13th" the accent
  const logo = await logoDataUri(portrait
    ? { g1: '#ffffff', g2: t.onAccent, g3: t.accent }
    : { g1: onDark ? '#ffffff' : '#212121', g2: t.accent, g3: ink });

  const size = titleSize(card.title);

  const picture = portrait
    // Drawn first and pinned to the bottom-right, so the text column paints on top of it
    ? el('img', { src: await portraitDataUri(), style: { position: 'absolute', right: -30, bottom: 0, height: 580 } })
    : card.image
      ? el('div', { style: { display: 'flex', width: 430, height: 550, margin: '40px 40px 40px 0', borderRadius: 25, overflow: 'hidden' } },
          el('img', { src: await photoDataUri(card.image, 430, 550, card.imagePosition), width: 430, height: 550 }))
      : null;

  const tree = el('div', {
    style: { width: OG_WIDTH, height: OG_HEIGHT, display: 'flex', background: bg, color: ink, fontFamily: 'Raleway' },
  },
    portrait ? picture : null,
    el('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', padding: '64px 40px 56px 72px', maxWidth: portrait ? 700 : undefined } },
      el('img', { src: logo, width: 250, height: 85 }),
      el('div', { style: { marginTop: 'auto', marginBottom: 14, fontSize: 26, fontWeight: 700, letterSpacing: 5, textTransform: 'uppercase', opacity: 0.9 } }, card.kicker),
      el('div', { style: { display: 'block', fontSize: size, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1.5, lineClamp: 3 } }, card.title),
      // The highlight gets its own line, so "& Designer" never splits across two
      card.highlight ? el('div', { style: { fontSize: size, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1.5, color: t.accent } }, card.highlight) : null,
      el('div', { style: { marginTop: 26, fontFamily: 'Doto', fontSize: 30, fontWeight: 800, opacity: 0.9 } }, card.url)),
    portrait ? null : picture);

  const svg = await satori(tree as any, { width: OG_WIDTH, height: OG_HEIGHT, fonts: await loadFonts() });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH } }).render().asPng();
  return sharp(png).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}
