---
title: the13thgeek.com
summary: "This site: my portfolio, Field Notes and Twitch home base. Version 2 is a ground-up rebuild in Astro, on a design system I made for it first."
type: wip
order: 4
stage: In beta
image: /assets/projects/the13thgeek.webp
imageAlt: "the13thgeek.com home page"
repo: https://github.com/the13thgeek/the13thgeek-dot-com-astro
tech: ["Astro", "TypeScript", "SCSS", "React islands", "Markdown", "GitHub Actions", "GitHub Pages"]
versions:
  - { codename: Kizuna, years: "2025–now", image: /assets/projects/site-2026.webp, note: "..." }
  - { years: "2024", image: /assets/projects/site-2024.webp, note: "..." }
  - { codename: Zero, years: "2016", image: /assets/projects/site-2016.webp, note: "..." }
  - { codename: Akio 3.1, years: "2013–2014", image: /assets/projects/site-2014-akio31.webp, note: "..." }
  - { codename: Akio 3.0, years: "2013", image: /assets/projects/site-2013.webp, note: "..." }
  - { codename: Akio 2.0, years: "2013", image: /assets/projects/site-2013-akio2.webp, note: "..." }
  - { codename: Akio 1.0, years: "2011–2012", image: /assets/projects/site-2012-akio1.webp, note: "..." }
  - { codename: HITORI, years: "2006–2007", image: /assets/projects/site-2006-hitori.webp, note: "..." }
  - { codename: MEGUMI 2.0, years: "2005", image: /assets/projects/site-2005-megumi2.webp, note: "..." }
  - { codename: MEGUMI 1.0, years: "2005", image: /assets/projects/site-2005-megumi1.webp, note: "..." }

home:
  blurb: This site, v2 in Astro

highlights:
  - { label: Field Notes, value: "63 entries since 2019" }
  - { label: JavaScript, value: "None on most pages" }

features:
  - { title: A colour for every section, body: "one set of design tokens, switched per page with a single attribute." }
  - { title: Bento layouts, body: "on a 12-column grid that folds down to one column on phones." }
  - { title: Accessible by default, body: "AA contrast, keyboard-friendly tabs, reduced-motion support and screen reader text." }
  - { title: Real URLs, body: "instead of /#/ links, with old links redirected so nothing breaks." }
  - { title: Field Notes in Markdown, body: "moved over from WordPress, with an RSS feed on the way." }
  - { title: Light on bandwidth, body: "static HTML, and images served as WebP at about twice their display size." }

role: Design, content, front end
status: "v2 in beta, launching soon"
---

**the13thgeek.com** has been my corner of the internet since 2011: part portfolio, part blog, part home base for my Twitch channel.

### Why rebuild it

Version 1 is a React single-page app. It worked, but every page was built in the browser, links carried a `/#/` in them, and the styles had grown one page at a time: colours and corner sizes copied around instead of shared.

### Design first, then code

This time I designed before I coded. I built a design system with tokens, components, and a mockup for every page, and only then started rebuilding, one page at a time. Each section has its own colour, the layouts are bento grids, and the small details (the rotated section numbers, the code-style headings) follow the same rules everywhere.

### Why Astro

Astro builds every page into plain HTML ahead of time, so most pages ship with no JavaScript at all. The few interactive bits, like the language tabs on my Profile, are small scripts that only load where they're used. Content lives in Markdown with a typed schema, so a typo in a project file stops the build instead of breaking a page.
