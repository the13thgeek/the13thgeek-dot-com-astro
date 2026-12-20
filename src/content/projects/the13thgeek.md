---
title: the13thgeek.com
summary: "This site: my portfolio, Field Notes and Twitch home base. Version 2 is a ground-up rebuild in Astro, on a design system designed from the ground up."
type: wip
order: 4
stage: In beta
image: /assets/projects/the13thgeek.webp
imageAlt: "the13thgeek.com home page"
repo: https://github.com/the13thgeek/the13thgeek-dot-com-astro
tech: ["Astro", "TypeScript", "SCSS", "React islands", "Markdown", "GitHub Actions", "GitHub Pages"]
versions:
  - { codename: Kizuna, years: "2026", image: /assets/projects/site-2026.webp, note: "Rebuilt for Astro with a design-first approach, full WCAG accessibility and integration with multiple services." }
  - { codename: 'v1', years: "2024", image: /assets/projects/site-2024.webp, note: "Rebuilt as a React SPA, modern CSS and using a headless CMS (Sanity) as a backend for blog entries." }
  - { codename: Zero, years: "2016", image: /assets/projects/site-2016.webp, note: "First build with custom WordPress-based build, introduced section numbering and giant hero sections." }
  - { codename: Akio 3.1, years: "2014", image: /assets/projects/site-2014-akio31.webp, note: "Second- anniversary redesign with cleaner design, featured content and added support for responsive layout." }
  - { codename: Akio 3.0, years: "2013", image: /assets/projects/site-2013.webp, note: "Permanent rebrand to the13thgeek with a new name and logo, masonry-based layout and added tags support." }
  - { codename: Akio 2.0, years: "2013", image: /assets/projects/site-2013-akio2.webp, note: "First anniversary redesign, thin fonts, introduced translucent elements and per-section colour coding" }
  - { codename: Akio 1.0, years: "2011", image: /assets/projects/site-2012-akio1.webp, note: 'Back after a long break as "Captivate: Then and Now" with div-based design and updated custom PHP admin backend.' }
  - { codename: Hitori, years: "2006", image: /assets/projects/site-2006-hitori.webp, note: "First big front and backend revamp, adopting a database for content, Flash-based hero animations and seasonal logos." }
  - { codename: Megumi 2.0, years: "2005", image: /assets/projects/site-2005-megumi2.webp, note: "A slightly-improved iteration with an updated design with support for randomized and expanded content." }
  - { codename: Megumi 1.0, years: "2005", image: /assets/projects/site-2005-megumi1.webp, note: "My first personal site. Built with table layouts with PHP and blog entries were stored in single include files." }

home:
  blurb: This site, v2 in Astro

highlights:
  - { label: 10 versions, value: "online since 2005" }
  - { label: 'JavaScript', value: "None on most pages" }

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

### Where it all began
It started off as a small personal project when I was in university. I was learning PHP on the side to improve my web dev hobbies. Blogs were very trendy at the time and my friends were using existing services such as the Blogspot and Friendster Blogs. I wanted to join the bandwagon, but I wanted it to look my way - and given that I was learning PHP already, figured why not build my own?

So I did my research and looked up free hosting providers with PHP support and a free domain to go with it, and the first version was born. It was a simple PHP application - a few PHP pages, and each blog entry is simply an include file. I didn't know MySQL at the time, so comments were saved in text files!

It has undergone many evolutions throughout the years, but it reflected a snapshot my life and career trajectory at the time for every iteration.

### Why rebuild it

Version 1 is a React single-page app. It worked, but every page was built in the browser, links carried a `/#/` in them, and the styles had grown one page at a time: colours and corner sizes copied around instead of shared.

### Design first, then code

This time I designed before I coded. I built a design system with tokens, components, and a mockup for every page, and only then started rebuilding, one page at a time. Each section has its own colour, the layouts are bento grids, and the small details (the rotated section numbers, the code-style headings) follow the same rules everywhere.

### What stuck around

Throughout its multiple incarnations, many design elements and concepts formed from my personal habits have stuck around one way or another.

- **Codenames**
  It's always been a personal habit of mine to give codenames to projects. It personifies them and gives them their own unique identity and distinction.
- **Numbered sections**
  Most people think it's a sign of an LLM-inspired design - while that may be true, I've been doing it for a while! Maybe the LLMs did training using old websites that included my old work?
- **Per-section colours**
  Many sites used to do it back in the early 2000s that inspired me to adopt the same. It went from unique `<body>` tag IDs to dictate CSS to `data-theme` attributes.
- **Dynamic logos**
  I made the13thgeek's logo with the ability to mutate and adopt to seasons and styles, as inspired by the MTV logo iterations and Google's Doodles.
- **Content as files**
  In the old days before I learned MySQL, my blog entries were simply include files. Who could have thought adopting a newer stack means going back to the same, but this Markdowns this time?
- **Release notes/History**
  For every version of my site, I've always added historical info and showcasing how the layout evolved throughout the ages.

### What I left behind

Many of the elements that I used to have included link exchanges with friends, "today is" and calendars, and wishlists. As the site moved on from its personal-era to modern, I felt these no longer fit the tone. Some were left behind in favour of modern approaches such as table-based layouts and "best viewed in IE at 800x600" banners. The initial splatter-based the13thgeek logo has been retired as well but made way to the more modern and playful-but-disciplined design I'm using today.

There are a few, however, that have been temporarily shelved in the event they become trendy again - comments, shoutboxes and the small (casual) photography sections.

### Why Astro

Astro builds every page into plain HTML ahead of time, so most pages ship with no JavaScript at all. The few interactive bits, like the language tabs on my Profile, are small scripts that only load where they're used. Content lives in Markdown with a typed schema, so a typo in a project file stops the build instead of breaking a page. 

### Project Kizuna

This project bore the codename "Kizuna" 「きずな」 meaning *bond* in Japanese, as not only it closely integrates with other modern stacks I am working with, but it also bonds with its roots from the very beginning - its past, present and future.