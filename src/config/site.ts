// Site-wide settings in one place, so header, footer and SEO never disagree.
// LAUNCH CHECKLIST: confirm ownerName and the version before going live.

// Split so the address isn't sitting in the HTML for scrapers; joined by a small script in BaseLayout.
// Exported on its own so that script bundles only these two strings, not the whole site object.
export const email = { user: 'hello', domain: 'the13thgeek.com' };

// The shape of the site settings. Writing it out lets TypeScript catch typos and missing values
// anywhere `site` is used. The `?` marks a property that may be left out.
interface SiteConfig {
  url: string;
  handle: string;
  ownerName: string;
  role: string;
  tagline: string;
  since: number;
  email: { user: string; domain: string };
  resume?: string; // a path in public/ ('/resume.pdf') or a full URL if it's hosted elsewhere
}

export const site: SiteConfig = {
  url: 'https://the13thgeek.com',
  handle: '@the13thgeek',
  ownerName: 'Aldreich Aguilar',
  role: 'Full-stack developer & designer',
  tagline: 'Full-stack developer & designer in Toronto. Streams on Twitch, writes Field Notes, still afraid of blue shells.',
  since: 2011,
  email,
  // Résumé link. Leave it commented out until the PDF exists: every Résumé button hides itself
  // while this is missing. Set it once and the header, Let's Connect, hero pill and Profile all follow.
  // resume: '/resume.pdf',
};

// Main navigation. `hue` is each section's colour dot; `theme` matches data-theme on <body>.
export const nav = [
  { label: 'Home',        href: '/',            hue: 'var(--gold)',   theme: 'home' },
  { label: 'Profile',     href: '/profile',     hue: 'var(--red)',    theme: 'profile' },
  { label: 'Projects',    href: '/projects',    hue: 'var(--cyan)',   theme: 'projects' },
  { label: 'Field Notes', href: '/field-notes', hue: 'var(--green)',  theme: 'field-notes' },
  { label: 'Twitch',      href: '/twitch',      hue: 'var(--violet)', theme: 'twitch' },
] as const;

export type Theme = (typeof nav)[number]['theme'];

// "Elsewhere" links in the footer. `icon` is a symbol id in public/assets/global/icons.svg.
export const socials = [
  { label: 'GitHub',    href: 'https://github.com/the13thgeek',                 icon: 'github' },
  { label: 'Twitch',    href: 'https://twitch.tv/the13thgeek',                  icon: 'twitch' },
  { label: 'X',         href: 'https://x.com/the13thgeek',                      icon: 'xtwitter' },
  { label: 'Instagram', href: 'https://instagram.com/the13thgeek',              icon: 'instagram' },
  { label: 'LinkedIn',  href: 'https://www.linkedin.com/in/aldreich-aguilar/',  icon: 'linkedin' },
  { label: 'RSS feed',  href: '/rss.xml',                                       icon: 'rss', internal: true },
];
