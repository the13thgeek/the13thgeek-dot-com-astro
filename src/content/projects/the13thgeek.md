---
title: the13thgeek.com
summary: "This site: my portfolio, Field Notes and Twitch home base. Version 2 is a rebuild in Astro, on a design system built from the ground up."
type: wip
order: 4
stage: In beta
image: /assets/projects/the13thgeek.webp
imageAlt: "the13thgeek.com home page"
repo: https://github.com/the13thgeek/the13thgeek-dot-com-astro
tech: ["Astro", "TypeScript", "SCSS", "React islands", "Markdown", "GitHub Actions", "GitHub Pages"]
versions:
  - { codename: 'v2: Kizuna', years: "2026", image: /assets/projects/site-2026.webp, note: "Rebuilt in Astro with a design-first approach, accessibility built in and integration with multiple services." }
  - { codename: 'v1', years: "2024", image: /assets/projects/site-2024.webp, note: "Rebuilt as a React SPA, modern CSS and using a headless CMS (Sanity) as a backend for blog entries." }
  - { codename: Zero, years: "2016", image: /assets/projects/site-2016.webp, note: "First custom WordPress theme, introduced Bootstrap-based layout, section numbering and giant hero sections." }
  - { codename: Akio 3.1, years: "2014", image: /assets/projects/site-2014-akio31.webp, note: "Second-anniversary redesign with cleaner design, featured content and added support for responsive layout." }
  - { codename: Akio 3.0, years: "2013", image: /assets/projects/site-2013.webp, note: "Permanent rebrand to the13thgeek with a new name and logo, masonry-based layout and added tags support." }
  - { codename: Akio 2.0, years: "2013", image: /assets/projects/site-2013-akio2.webp, note: "First anniversary redesign, thin fonts, introduced translucent elements and per-section colour coding." }
  - { codename: Akio 1.0, years: "2011", image: /assets/projects/site-2012-akio1.webp, note: 'Back after a long break as "Captivate: Then and Now" with div-based design and updated custom PHP admin backend.' }
  - { codename: Hitori, years: "2006", image: /assets/projects/site-2006-hitori.webp, note: "First big front and backend revamp, adopting a database for content, Flash-based hero animations and seasonal logos." }
  - { codename: Megumi 2.0, years: "2005", image: /assets/projects/site-2005-megumi2.webp, note: "A slightly improved iteration with an updated design with support for randomized and expanded content." }
  - { codename: Megumi 1.0, years: "2005", image: /assets/projects/site-2005-megumi1.webp, note: "My first personal site. Built with table layouts with PHP and blog entries were stored in single include files." }

home:
  blurb: This site, v2 in Astro

highlights:
  - { label: Online since 2005, value: "10 versions" }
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

This website and its former iterations have been my corner of the internet since 2005: part portfolio, part blog, part home base for my Twitch channel.

### Where it all began
It started off as a small personal project when I was in university. I was learning PHP on the side to improve my web dev hobbies. Blogs were very trendy at the time and my friends were using existing services such as Blogspot and Friendster Blogs. I wanted to join the bandwagon, but I wanted it to look my way - and given that I was learning PHP already, figured why not build my own?

So I did my research and looked up free hosting providers with PHP support and a free domain to go with it, and the first version was born. It was a simple PHP application - a few PHP pages, and each blog entry was simply an include file. I didn't know MySQL at the time, so comments were saved in text files!

<figure class="shot">
  <img src="/assets/projects/the13thgeek-megumi.webp" width="1200" height="804" loading="lazy" alt="Konsento's Dimension in 2005: a grey paper layout with a blurry LRT train platform header and the katakana ダイメンション, a Blog Entry box showing the very first post, All About Konsento's Dimension, dated June 29, 2005, and a sidebar with the Konsento Tracker and My Pictures">
  <figcaption><b>Day one.</b> MEGUMI 1.0, the first version, showing its very first posts from June 29, 2005. Friends' photos and links are blurred.</figcaption>
</figure>

It has undergone many evolutions throughout the years, but it reflected a snapshot of my life and career trajectory at the time for every iteration.

### Why rebuild it

Version 1 is a React single-page app. It worked, but every page was built in the browser, links carried a `/#/` in them, and the styles had grown one page at a time: colours and corner sizes copied around instead of shared.

### Design first, then code

This time I designed before I coded. I built a design system with tokens, components, and a mockup for every page, and only then started rebuilding, one page at a time. Each section has its own colour, the layouts are bento grids, and the small details (the rotated section numbers, the code-style headings) follow the same rules everywhere.

### What stuck around

Throughout its multiple incarnations, many design elements and concepts formed from my personal habits have stuck around one way or another.

- **Codenames.**
  It's always been a personal habit of mine to give codenames to projects. It personifies them and gives them their own unique identity and distinction.

  <figure class="shot">
    <img src="/assets/projects/the13thgeek-codenames.webp" width="1200" height="720" loading="lazy" alt="Two old site footers and a wordmark: AKIO'S DIMENSION v3.82.00 :: INSPIRE ~codename HITORI~ from 2006, the13thgeek Project Zero 1.0 build 2016.0327 from 2016, and the hand-brushed hiragana きずな for Kizuna">
    <figcaption><b>Every version gets a name.</b> HITORI's footer (2006), Project Zero's build line (2016), and Kizuna's wordmark today.</figcaption>
  </figure>
- **Numbered sections.**
  Most people think it's a sign of an LLM-inspired design - while that may be true, I've been doing it since 2005, long before it was a look.

  <figure class="shot">
    <img src="/assets/projects/the13thgeek-numbers.webp" width="1200" height="820" loading="lazy" alt="Four generations of numbered sections: a plain list from 2005 reading 1> HOME, 2> MY.BLOG, 3> PROFILE, 4> (EYECANDY), 5> MEGUMI; Project Zero's green pixel-font 01 INSIGHT and 02 LOG FILE from 2016; v1's yellow 02 PROFILE above Nice to meet you. from 2024; and today's rotated dot-matrix 02 beside the Projects heading">
    <figcaption><b>1&gt;, 01, 02, 02.</b> MEGUMI's section list (2005), Project Zero's pixel-font headings (2016), v1's section labels (2024), and the rotated counter on this site today.</figcaption>
  </figure>
- **Per-section colours.**
  Many early-2000s sites did it, and that inspired me to adopt the same. It went from unique `<body>` tag IDs to dictate CSS to `data-theme` attributes.
- **Dynamic logos.**
  I made the13thgeek's logo with the ability to mutate and adapt to seasons and styles, as inspired by the MTV logo iterations and Google's Doodles.

  <figure class="shot">
    <img src="/assets/projects/the13thgeek-logos.webp" width="1200" height="480" loading="lazy" alt="Six versions of the INSPIRE logo from 2006 and 2007: the original blue third chapter, a rainbow first-anniversary edition, a rainbow 2007 edition, a red Valentine's version with hearts, a red-ribbon version, and a winter version with snowflakes">
    <figcaption><b>One logo, many moods.</b> HITORI's INSPIRE logo changed with the seasons and the site's milestones in 2006 and 2007.</figcaption>
  </figure>
- **Content as files.**
  In the old days before I learned MySQL, my blog entries were simply include files. Who could have thought adopting a newer stack means going back to the same, but in Markdown this time?

  <figure class="shot">
    <img src="/assets/projects/the13thgeek-content-files.webp" width="1200" height="675" loading="lazy" alt="Two code editor panels. Left, from 2005: library/entries.php, a PHP array listing each post's code, title, date and time, plus the start of entry/0629051.wcpx, a post written as an HTML paragraph. Right, today: whats-next.md with YAML frontmatter for title, reading time, date, author, category and featured image, then the post text">
    <figcaption><b>Same idea, 19 years apart.</b> In 2005, a PHP array indexed the posts and each one lived in its own include file. Today it's one Markdown file per post with typed frontmatter.</figcaption>
  </figure>
- **Release notes/History.**
  For every version of my site, I've always added historical info and showcased how the layout evolved throughout the ages.

### What I left behind

Many of the elements that I used to have included link exchanges with friends, "today is" and calendars, and wishlists. As the site moved on from its personal era to modern, I felt these no longer fit the tone. Some were left behind as they aged out - such as table-based layouts and "best viewed in IE at 800x600" banners. The initial splatter-based the13thgeek logo has been retired as well but made way for the more modern and playful-but-disciplined design I'm using today.

There are a few, however, that have been temporarily shelved in the event they become trendy again - comments, shoutboxes and the small (casual) photography sections.

### Why Astro

Astro builds every page into plain HTML ahead of time, so most pages ship with no JavaScript at all. The few interactive bits, like the language tabs on my Profile, are small scripts that only load where they're used. Content lives in Markdown with a typed schema, so a typo in a project file stops the build instead of breaking a page.

### Project Kizuna

This project bore the codename "Kizuna" 「きずな」 meaning *bond* in Japanese, not only because it closely integrates with the other stacks I'm working with, but also because it bonds with its roots: past, present and future.
