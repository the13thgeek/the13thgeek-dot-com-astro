---
title: PMC Planner
summary: "A searchable, phone-first schedule for Power Morphicon. It replaced a wall of JPEG timetables with panels, photo ops and guests you can actually search."
type: wip
layout: caseStudy
order: 2
stage: Live
image: /assets/projects/pmcplanner.webp
imageAlt: "PMC Planner home screen on a phone: Panels, Photo Ops and Guests modules"
url: https://pmc.the13thgeek.com
repo: https://github.com/the13thgeek/power-morphicon-planner
tech: ["React 18", "Vite", "SCSS", "React Router", "Sanity", "GA4", "GitHub Pages"]

home:
  tag: Case study
  blurb: Schedules for Power Morphicon

caseStudy:
  badge: "Case study · Live"
  tagline: A searchable convention schedule, built because the official one was a stack of JPEGs.
  ticket:
    - { label: Role, value: "Solo: design, front end, data entry, CMS" }
    - { label: Timeline, value: "Aug 2024 to now" }
    - { label: Used at, value: "PMC 2024 and PMC 2026" }
    - { label: Runs on, value: "GitHub Pages, Sanity" }

  glance:
    - title: to build the first version
      big: "4 hrs"
      image:
        src: /assets/projects/pmc-json.webp
        style: bleed-right
        height: 115
        alt: "A few lines of the hand-typed v1 JSON: room, time and panel for MMPR Once & Always"
      variant: light
      body: "The Monday before PMC 2024. Most of that time was typing the schedule into JSON by hand, straight off the official images."
    - title: Search it, filter it, on your phone.
      kicker: PMC 2026
      variant: deep
      span: 6
      rows: 8
      image:
        src: /assets/projects/pmc-trio.webp
        alt: "Three PMC Planner screens on phones: Panels with day tabs and guest chips, Photo Ops with type filters, times and prices, and a guest profile listing that guest's panels and photo ops"
      body: "Panels by day, photo ops by type with times and prices, and a page for every guest that pulls their panels and photo ops together."
    - title: Find on page works again
      icon: magnifying-glass
      variant: accent
      body: "The official schedule was images and a PDF viewer. Real text means search, zoom and screen readers all just work."
    - title: people during PMC 2026 week
      big: "440"
      icon: users
      variant: chrome
      body: "Up from 100 in 2024, with no ads: mostly direct visits and shares on X."
    - title: on phones
      big: "89%"
      icon: device-mobile
      variant: light
      body: "392 of 440. The convention floor is where people check it, so phones came first."
    - title: photo ops in one list
      big: "155"
      icon: camera
      rows: 3
      body: "Solo, in-costume and group sessions, each with its days, times and price."
    - title: Every guest, connected
      kicker: Sanity
      span: 6
      rows: 3
      body: "139 guests for 2026. Panels and photo ops point at the guest they feature, so a guest's page builds itself from the schedule."
    - title: Recommended by the con
      kicker: "@officialpowermorphicon"
      icon: trophy
      variant: light
      rows: 3
      body: "The official account told attendees to use it, in an Instagram Story."

  architecture:
    intro: "Version 1 was a quick fix: data typed into JSON, rebuilt and redeployed for every change. Version 2 moved the schedule into Sanity, so updates go live without touching the code."
    lanes:
      - label: "2024: v1"
        steps:
          - { name: Official schedule, note: "JPEGs per room and day, a PDF for photo ops" }
          - { name: Me, note: Typed into two JSON files }
          - { name: GitHub repo, note: "Commit, build, deploy" }
          - { name: GitHub Pages, note: One searchable table }
      - label: "Since Sep 2024: v2"
        steps:
          - { name: Schedule updates, note: "Official site, then a direct line from PMC" }
          - { name: Sanity Studio, note: "Guests, panels, photo ops, by year", hub: true }
          - { name: React app, note: "Fetches on load, no redeploy" }
          - { name: Attendees, note: "On their phones, on the floor" }
      - label: Every guest page pulls in
        ordered: false
        steps:
          - { name: Bio, note: Days attending }
          - { name: Panels, note: "Room, day and time" }
          - { name: Photo ops, note: "Type, times and price" }

  inspiredBy:
    - { name: Convention apps, note: "schedules, filters, notifications" }
    - { name: Power Rangers, note: "a Ranger colour for each module" }
    - { name: The official PMC site, note: "always the source of truth" }

  impact:
    asOf: "PMC Convention Week"
    intro: "2024 → 2026:"
    stats:
      - { from: "100", value: "440", label: "people used it (4.4×)" }
      - { from: "259", value: "4,876", label: "page views" }
      - { from: "1m 2s", value: "2m 45s", label: "average time per person" }
      - { from: "86%", value: "89%", label: "of visitors on phones" }

  releases:
    - { version: v0.1, date: Aug 2024, note: "Launch: searchable panels and photo ops, built in 4 hours" }
    - { version: v0.2, date: Sep 2024, note: "New layout, moved to pmc.the13thgeek.com" }
    - { version: v0.3, date: Sep 2024, note: "Badges module, PMC 2026 announcement" }
    - { version: v0.4, date: Sep 2024, note: "Data moved from JSON to Sanity, guest profiles" }
    - { version: v0.5, date: Jul 2026, note: "PMC 2026 guests and photo ops, new UI" }
    - { version: Live, date: Aug 2026, note: "Daily updates through the convention weekend" }

  upNext:
    title: PMC 2028, a planner that plans
    body: "Next is the part the name promises: save the panels and photo ops you want, get a warning when two overlap, and add your weekend to your calendar."
---

### A schedule you couldn't search

Power Morphicon is the big Power Rangers and [tokusatsu](term:tokusatsu) convention, every two years in Pasadena, and I've been attending since 2018. The official site was kept up to date, but the schedule itself was a column of JPEG images, one per room and day, and the photo ops lived in an embedded PDF viewer that didn't always load on phones.

That meant pinch, zoom and pan across a dozen images to answer "when is that panel?". Font sizes changed from table to table, find-on-page couldn't see any of it, and a screen reader got nothing at all. Everyone in my group chat had the same complaint.

<figure class="shot">
  <img src="/assets/field-notes/morphin-the-codebase-vol-1-01.webp" width="1280" height="720" loading="lazy" alt="The official PMC 2024 panels page on desktop and on a phone: stacked JPEG timetables, one per room and day, with tiny text on the phone">
  <figcaption><b>The starting point.</b> PMC 2024's panels page on desktop and on a phone. Every room and day is a separate image.</figcaption>
</figure>

### Four hours, the Monday before the con

I had just learned React, so I built the smallest thing that could help: a React and Vite app that reads two JSON files, one for panels and one for photo ops, and filters them as you type. The code took a fraction of the four hours. Most of it went into typing every row of the official images into JSON.

The whole launch was one post on X, on August 19, 2024. For a niche fandom and a small account, it travelled by word of mouth: 1.8K views, and friends told me they used it all weekend. People even started messaging me when the official schedule changed, so I could update mine.

<figure class="shot">
  <img src="/assets/field-notes/morphin-the-codebase-vol-1-03.webp" width="1280" height="720" loading="lazy" alt="Power Morphicon 2024 Planner, version 1: Panels and Photo Ops buttons, a search box for panel, room or guest, and a table grouped by day with room and time, panel and participants">
  <figcaption><b>Version 1.</b> Two buttons, one search box, one table. Plain, but you could finally type a name and find it.</figcaption>
</figure>

### What version 1 taught me

The table worked at a desk and got cramped on a phone. And because the data lived in the code, every room change meant an edit, a commit and a redeploy. I couldn't do that once I'd flown out without a laptop.

So right after the convention I rebuilt it. The schedule moved into Sanity, with guests, panels and photo ops as separate documents that point at each other. The site moved to its own address, and the single table became colour-coded modules: Panels, Photo Ops and Badges. The Guests module was a happy accident. Once panels and photo ops pointed at the people in them, every guest could have their own page listing everything they were part of.

### Rebuilt for PMC 2026

I relaunched in June 2026 with the confirmed guests and filled in panels and photo ops as they were announced. Panels sit under day tabs. Photo ops filter by type and show each day's time and price, with a link straight to the ticket shop. Every guest gets a page that gathers their days, panels and photo ops, because a schedule tells you when, but a guest page tells you everything you can do with the person you came to see.

<figure class="shot shot--side">
  <img src="/assets/projects/pmc-guest.webp" width="520" height="1125" loading="lazy" alt="PMC Planner guest page for Vernon Wells: days attending, a short bio, his two panels with room and time, and his solo photo op with price and times">
  <figcaption><b>One page per guest.</b> Panels and photo ops reference the guest in Sanity, so this page is a single query, and it stays right when the schedule changes.</figcaption>
</figure>

### Convention weekend

Schedules move a lot in the last week. Power Morphicon reached out and offered me a direct line for schedule info, and we coordinated so the Planner stayed accurate. I couldn't make it to PMC 2026 myself, so I ran the whole weekend from Toronto: updates every day from Day Zero to the wrap-up, and some schedule changes reached the Planner before the official site.

It mattered on the floor, too. One attendee told me the Planner was the only way they found out about a Lightspeed Rescue group photo op, because it wasn't listed on the official site.

<figure class="shot">
  <img src="/assets/projects/pmc-search-zoom.webp" width="1200" height="675" loading="lazy" alt="PMC Planner Panels page on a phone with “Lightspeed” typed in the search box, shown enlarged, and the matching panel, Continuing the Legacy, listed below">
  <figcaption><b>Type it, find it.</b> A search for “Lightspeed” on the Panels page. Every panel, room and guest is real text, so one word narrows the whole schedule.</figcaption>
</figure>

<figure class="shot shot--side">
  <img src="/assets/projects/pmc-ig-story.webp" width="440" height="660" loading="lazy" alt="Instagram Story from @officialpowermorphicon: “We heavily recommend people take advantage of this awesome fan project and support it’s creator @the13thgeek”, over my post announcing PMC Planner 2026">
  <figcaption><b>The official account noticed.</b> Power Morphicon shared the Planner in an Instagram Story: “We heavily recommend people take advantage of this awesome fan project.” For a fan project, that's the best review there is.</figcaption>
</figure>

### What's still manual

Every row is still typed in by me. Photo ops come from a separate vendor with their own schedule, so prices and times can change without anyone telling me. Before 2028 I want a faster way to bring in schedule changes, and I want the saved-plan features above.
