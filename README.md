# the13thgeek.com

My corner of the internet since 2005: part portfolio, part blog, part home base for [my Twitch channel](https://twitch.tv/the13thgeek).

This is the source for version 2, codename **Kizuna** (きずな, "bond" in Japanese). It's a full rebuild of my React site in Astro, on a design system I made for it from the ground up.

![Two versions of the site side by side: Konsento's Dimension from 2005, with a blurry train platform header, and the v2 home page, with its black and gold bento tiles](public/assets/projects/the13thgeek.webp)

- **Visit:** [the13thgeek.com](https://the13thgeek.com)
- **What's new:** [CHANGELOG.md](CHANGELOG.md)
- **The full story:** the site has its own project page, under Projects, with every version going back to 2005

## What's inside

- **A colour for every section.** Gold for Home, red for Profile, azure for Projects, green for Field Notes, violet for Twitch. One set of design tokens, switched per page with a single `data-theme` attribute.
- **Bento layouts** on a 12-column grid that folds down to one column on phones.
- **Case studies** written in Markdown, with a typed schema. A typo in a project file stops the build instead of breaking a page.
- **Field Notes**, my blog, also in Markdown, with topics, an RSS feed and share cards drawn at build time.
- **A Twitch page that knows when I'm live.** It shows the stream, past broadcasts, clips and the top viewers from [theMainframe](https://github.com/the13thgeek/the-mainframe).
- **Accessibility from the start.** The target is WCAG 2.2 AA, and the site has a statement that lists the known gaps too.

## Built with

- [Astro](https://astro.build) and TypeScript. Every page is static HTML, with small scripts only where something moves or updates.
- SCSS for the design system, with no CSS framework
- [Swiper](https://swiperjs.com) for the Twitch slideshow
- [Satori](https://github.com/vercel/satori), resvg and sharp for the share cards
- [theCloud](https://github.com/the13thgeek/thecloud-infra), my own Node.js API, for live Twitch and theMainframe data
- GitHub Actions and GitHub Pages for deploys

## Run it locally

You need Node 22.23.4 or newer.

```sh
npm ci
cp .env.example .env
npm run dev
```

The site opens at `http://localhost:4321`. It works without theCloud: the Twitch sections just show their offline or empty states. To see them with sample data, add `?twitch=live` or `?twitch=offline` to the URL.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the local dev server |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm run reading-time` | Adds a reading time to Field Notes that don't have one |

The other scripts in `package.json` are one-time tools from the WordPress and Sanity migrations.

## Where things live

| Folder | What's in it |
| --- | --- |
| `src/content/` | Field Notes and projects, one Markdown file each |
| `src/content.config.ts` | The schema those files have to follow |
| `src/components/ds/` | Design system components: tiles, rails, buttons, header, footer |
| `src/styles/ds/` | Design tokens and shared styles |
| `src/pages/` | One file per route |
| `src/lib/` | Twitch data, share cards, Markdown plugins and other helpers |
| `src/data/` | Profile details, stream line-up, chat replays |
| `tools/case-study-images/` | Turns screenshots into the case study images. Not deployed. |

## Releases

Every merge to `main` deploys the site. The version number only moves when a batch of updates earns it:

| Bump | When | Example |
| --- | --- | --- |
| Major (`3.0.0`) | A rebuild or full redesign, with a new codename | v1 to Kizuna |
| Minor (`2.1.0`) | Something new to see or use | A page, a section, a feature, a case study |
| Patch (`2.0.1`) | Something existing got better | Fixes, copy edits, layout tweaks |
| None | Nothing about the site itself changed | A new Field Note, tooling |

Numbers only, no letter suffixes: after `2.0.1` comes `2.0.2`, not `2.0.1b`.

To cut a release:

1. In `CHANGELOG.md`, rename `[Unreleased]` to the new version and date, then add a fresh `[Unreleased]` above it.
2. Run `npm version 2.1.0 --no-git-tag-version` with the new number. This updates `package.json` and the lock file.
3. Update the number in `src/components/ds/SiteFooter.astro`, so the footer matches.

## Artwork credits

I commissioned these illustrations from artist friends:

- **Twitch mascot emotes** by [@SSSolfege](https://sssolfege.com), in `public/assets/global/emotes/`
- **Heist mascots** by [@orangesupergiant](https://vgen.co/orangesupergiant/), in `public/assets/projects/` (`heist-*.webp`) and `tools/case-study-images/sources/anniversary-events/` (`mascot-*.jpg`)

This artwork is **not covered by the license below** and isn't free to reuse. That includes images on the site that feature it, such as the Anniversary Events key art.

## License

[Apache License 2.0](LICENSE), except for the artwork credited above.
