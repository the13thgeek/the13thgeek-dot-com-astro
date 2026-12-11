// Site-wide settings in one place, so header, footer and SEO never disagree.
// LAUNCH CHECKLIST: confirm ownerName and the version before going live.

// Split so the address isn't sitting in the HTML for scrapers; joined by a small script in BaseLayout.
// Exported on its own so that script bundles only these two strings, not the whole site object.
export const email = { user: 'hello', domain: 'the13thgeek.com' };

export const site = {
  url: 'https://the13thgeek.com',
  handle: '@the13thgeek',
  ownerName: 'Aldreich Aguilar',
  role: 'Full-stack developer & designer',
  tagline: 'Full-stack developer & designer in Toronto. Streams on Twitch, writes Field Notes, still afraid of blue shells.',
  since: 2011,
  email,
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
