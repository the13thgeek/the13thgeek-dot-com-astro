---
title: "theMainframe™"
summary: "A Twitch-integrated site where viewers log in to track their stats, levels and leaderboards, with a gamified community on top."
type: wip
layout: caseStudy
order: 1
image: /assets/projects/themainframe.webp
imageAlt: "A tilted bento grid of theMainframe on navy: the song request panel, a stream info tile, my profile card with level and EXP and my equipped user card in the middle, with viewer nameplates filling the grid around them"
url: https://mainframe.the13thgeek.com
tech: ["React 18", "Vite", "SCSS", "Node.js", "Express", "MySQL on AWS", "WebSocket", "Twitch API", "Firebot", "OBS", "Docker", "Fly.io", "GitHub Actions"]

home:
  tag: Case study
  blurb: A loyalty and progression platform for my Twitch community.

caseStudy:
  badge: "Case study · Live"
  tagline: A gamified viewer engagement engine for Twitch.
  ticket:
    - { label: Role, value: "Solo: design, front end, API, database, DevOps" }
    - { label: Timeline, value: Jan 2025 to now }
    - { label: Release, value: "v1.4.5, 20+ releases" }
    - { label: Runs on, value: "GitHub Pages, Fly.io, AWS" }

  glance:
    - title: songs to request
      big: "3,653"
      image:
        src: /assets/projects/mainframe-covers.webp
        alt: "Covers of DDR 3rdMIX, 4thMIX and 5thMIX fanned out"
        style: bleed-right
      variant: light
      body: "Seven rhythm-game libraries, from DDR 3rdMIX to ITGmania. Type !req in chat, or search and tap on the site. 486 requested so far."
    - title: The whole community, on one screen.
      kicker: The dashboard
      variant: deep
      span: 6
      rows: 8
      image:
        #src: /assets/projects/mainframe-dashboard.webp
        src: /assets/projects/themainframe.webp
        alt: "theMainframe dashboard during a live stream: the live thumbnail, stream title, game and viewer count, plus my level, EXP bar and equipped nameplate"
      body: "Live status, this week’s schedule, community activity, leaderboards and user item inventory. Built mobile-first, for phones and tablets."
    - title: Log in with Twitch
      kicker: Sign-in
      icon: sign-in
      variant: violet
      body: "Twitch OAuth integration means no new account registration required. Viewers sign in with the Twitch account they already have."
    - title: levels to climb
      big: "50"
      icon: chart-line-up
      variant: chrome
      exp: 62
      body: "Chatting, checking in, redeeming and requesting all earn EXP, and subs and VIPs earn 15% more. EXP resets each season; collectibles are forever"
    - title: Check in, show up on stream
      variant: light
      live: Live on stream
      image:
        src: /assets/projects/mainframe-nameplate.webp
        alt: "My nameplate: a DDR-inspired design, showing level 13 and my username"
        style: card
      body: "Viewers check in on the stream and their nameplate, name and level pop up on the stream overlay, pushed via WebSocket."
    - title: Nameplates
      kicker: Collect
      icon: cards
      rows: 3
      body: "Pull them from the gacha with channel points, or earn them at events, as a Top Fan or through achievements. Some are limited, seasonal or game-specific: the DDR plate above only drops on DDR streams."
    - title: The anniversary faction war
      kicker: Compete
      span: 6
      rows: 3
      scores:
        - { name: Delta, score: 346, color: "#7b2cbf", image: /assets/projects/heist-delta.webp }
        - { name: Sigma, score: 681, color: "#0f7c80", image: /assets/projects/heist-sigma.webp }
        - { name: Zeta, score: 647, color: "#b8860b", image: /assets/projects/heist-zeta.webp }
      body: "Every stream anniversary, chat splits into factions. In 2026’s Heist, 27 players made 1,563 moves to grab, steal and pass points, and Sigma Collective won. The winning faction and the other factions’ MVPs each get a Steam gift card."
    - title: Achievements
      kicker: Unlock
      icon: trophy
      variant: accent
      rows: 3
      body: "33 to chase, earned on stream and at events. 88 unlocked so far, by 24 viewers."

  architecture:
    intro: "Every way a viewer can interact ends up in the same place: theCloud, the Node backend I run for all my stream projects. Firebot turns chat and redeems into API calls, the site talks to the same API, and theCloud writes it all to one database and pushes the results back on stream."
    lanes:
      - label: From chat
        steps:
          - { name: Twitch chat, note: "!request, redeems" }
          - { name: Firebot, note: "Chatbot, turns events into API calls" }
          - { name: theCloud, note: "Node · Express · Docker on Fly.io", hub: true }
          - { name: MySQL, note: Hosted on AWS }
      - label: From the site
        steps:
          - { name: Viewer, note: Logs in with Twitch }
          - { name: theMainframe, note: "React 18 · Vite · GitHub Pages" }
          - { name: theCloud, note: "Same API, same rules", hub: true }
          - { name: MySQL, note: "Profiles, EXP, collectibles" }
      - label: Back on stream
        steps:
          - { name: theCloud, note: Checks Twitch for live status, hub: true }
          - { name: WebSocket, note: "Check-ins, song requests" }
          - { name: OBS browser source, note: Overlay pages }
          - { name: Live overlay, note: What everyone sees }
      - label: theCloud also serves
        ordered: false
        steps:
          - { name: Twitch extension, note: Panel on the channel }
          - { name: the13thgeek.com, note: "On Air & Now playing" }
          - { name: Leaderboards, note: "Top 5, check-ins, achievements" }

  inspiredBy:
    - { name: MMORPGs, note: EXP and levelling }
    - { name: Marvel Rivals, note: "themed/seasonal items" }
    - { name: Splatoon, note: "nameplates, titles, Splatfest-style factions" }
    - { name: Konami e-amusement, note: "centralized profiles" }

  impact:
    asOf: Dec 2026
    intro: "On a channel that averages 5–15 live viewers:"
    stats:
      - { value: "164", label: "viewer profiles, 3 in 4 of them earning EXP" }
      - { value: "46%", label: "have checked in, 1,531 times in total" }
      - { value: "7,251", label: "channel-point redeems, 1.08M points spent" }
      - { value: "642", label: "nameplates collected, from 36 designs" }

  releases:
    - { version: v1.0, date: Jan 2025, note: "Launch: redesign, achievements, privacy page" }
    - { version: v1.1, date: Apr 2025, note: Premium tags for subs and VIPs }
    - { version: v1.2, date: May 2025, note: Team badges for the first event }
    - { version: v1.4, date: Oct 2025, note: Moved to theCloud 2.0 }
    - { version: v1.4.2, date: Dec 2025, note: "Flight Log prototype (shelved, groundwork for S4)" }
    - { version: v1.4.2b, date: Feb 2026, note: ITGmania support and song update }
    - { version: v1.4.3, date: May 2026, note: Team scoreboard returns for the anniversary }
    - { version: v1.4.5, date: Jul 2026, note: Cards become nameplates for Season 4 }

  upNext:
    title: Season 4, badges and titles
    body: "The stream’s next season moves from aviation to a futuristic Egyptian look, and theMainframe follows suit. Next on the list: titles join the gacha alongside nameplates (some regular, some limited, seasonal or awarded), and viewers will be able to equip up to three badges and one title, using the loadout system that’s already in place."
---

### It started with song requests

theMainframe didn’t begin as a game. It began as a fix for my rhythm-game streams. I was using StreamerSonglist, but I play several games with different song libraries, and the tools I tried were built for one game at a time, with little room to customize how requests looked in [OBS](term:obs).

I got the idea from other rhythm gamer friends who have their own song lists. What most of them are doing is providing a searchable list and giving the viewers a command snippet they can copy and paste back into chat to send the request. I figured I'd try to eliminate the extra copy/paste step and send it straight to the stream (emulating how StreamerSonglist works), which led me to using WebSockets.

So I built my own. For example, viewers can type `!req love shine` to request Love Shine in chat (`!request` works too, because people kept typing it anyway 😅), or open the site: when I'm streaming a rhythm game, a searchable song list for that game appears and they can request straight from it.

Either way, the request travels over WebSocket to an OBS browser source and lands on stream instantly.

The first version was a simple *literal* queue: songs slid in from the right, fell in line, and the one I played dropped out. Later I added avatars on the queue design, now-playing indicators and done-playing triggers that update the stream overlay and chat. The song that's playing now glows in the queue, so anyone tuning in mid-song can tell whether what I’m playing is the request at the front or not yet, as I occasionally pause and play something else before resuming the queue. The bot does the same in chat: it @mentions requesters when their song is up next and again when it starts, so they don’t have to keep an eye on the queue.

I love the final result: two convenient ways to request, and everyone's aware of what's playing. This is why I built my own.

<figure class="shot">
  <img src="/assets/projects/mainframe-request-flow.webp" width="1200" height="460" loading="lazy" alt="Three numbered panels. 1: theMainframe’s request panel with DDR EXTREME requests open, a search for “love shine” and a Request button next to LOVE♥SHINE. 2: Twitch chat, where a viewer types “!req love shine” and the bot replies that LOVE♥SHINE was added, with EXP. 3: the on-stream request queue, with LOVE♥SHINE marked Now Playing, followed by GOLD RUSH and OH NICK PLEASE NOT SO QUICK.">
  <figcaption><b>Two ways in, one queue.</b> (1) Search the live game’s library on theMainframe, or (2) type <code>!req</code> in chat. Either way the song lands (3) in the queue on stream, and the requester earns EXP.</figcaption>
</figure>

[Three requests, start to finish](replay:mainframe-requests)

### The turning point

> Every request already carried who sent it and when. The same pipes could reward everything else.

Each request came with a Twitch ID, a username, what they did and a timestamp. That’s everything I need to track viewer engagement over time, so the song tool grew into an engagement engine: EXP awarded for engagement, levels, check-ins, collectibles and leaderboards, all built on the plumbing I already had.

The feature that turned it into a game was the player card system. I was watching [@tyjiro](https://twitch.tv/tyjiro)'s stream when I noticed viewers "swiping their cards" in as a way of checking in. Viewers collect designs from a gacha, including event exclusives. I liked how unique the concept is and figured I could adapt it to mine, with the player cards doubling as the viewers' ID or nameplate. Theirs is a check-in visual; I tied mine to profiles, EXP and levels, similar to many online games' player profiles.

<figure class="shot shot--side">
  <img src="/assets/projects/tyjiro-swipe-cards.webp" width="540" height="302" loading="lazy" alt="A transit-style swipe card from tyjiro’s stream with a whale logo; the viewer’s name is blurred">
  <figcaption><b>The inspiration.</b> @tyjiro's swipe card designs inspired Season 3's Frequent Flier Collectible cards.</figcaption>
</figure>

### How it plays

Every active engagement in the stream earns EXP: chatting (every few messages), checking in via a redeem that costs a single channel point, redeeming [channel points](term:channel-points) and requesting songs. Some [redeems](term:redeem) count toward achievements too. [Subs and VIPs](term:sub-vip) earn 15% more, and there are 50 levels to climb each season. Some special stream events like friend collabs and seasonal activities come with EXP multipliers for everyone.

### Nameplates and checking in

<figure class="shot">
  <img src="/assets/projects/mainframe-nameplates.webp" width="1200" height="430" loading="lazy" alt="A slightly tilted wall of nameplate cards, each with a design, a level and a viewer name: standard and sub-only 13th plates, a Valentine limited edition, Pride and holiday designs, Team Stratos and Concorde, Delta and Zeta faction plates, a 2024 Top Fan plate and a DDR arrows design">
  <figcaption><b>Everyone showcases their unique profiles.</b> A few of the designs: common and sub-only plates, limited holiday runs, event factions and Top Fan exclusives. Viewer names are fictional.</figcaption>
</figure>

Nameplates are the collectible. Viewers pull them from a [gacha](term:gacha) with a channel-point redeem, and every design has a weight, so common ones turn up often and rare ones hardly at all. Subs and VIPs can also pull premium designs, some designs only drop while I’m playing a certain game (there’s a Splatoon one that only appears on Splatoon 3 streams), and occasionally viewers can pull a “try again”. Limited designs come and go with the calendar: Valentine’s, Pride, and the holidays. An upcoming series gives my frequent collaborators their own designs, and those drop more often while we’re co-streaming.

Some nameplates are awarded and can't be obtained the same way. Yearly Twitch Top Fans get their own designs, and during the anniversary event every player gets their faction’s design. Afterwards the faction designs join the gacha for a short window, so anyone can collect the set.

Checking in is where a nameplate gets seen. A viewer checks in via a channel point redeem when they arrive. A chime plays, and their equipped nameplate, name and level pop up on the stream overlay. In Season 3 (AirGeek) check-ins were themed after air travel: every check-in gets a random seat, subs and VIPs fly Business Class, and a window seat earns a little fanfare. Every check-in is counted, and achievements unlock as the count climbs.

[Season 3 check-ins: random seats, Business Class for subs and VIPs](replay:mainframe-checkins)

### Designing for what’s next

I'm levelling up the collection and customization factor. On top of nameplate designs, I'm planning on adding custom titles to the gacha pool. In the backend I've begun preparing for the upgrade where I split **what viewers own** from **what they're currently equipped with**. Their inventory is one table; their loadout (the active nameplate today, and up to three badges and one title later) is another. That split is what lets badges and titles slot in later without touching anything people have already collected, and this leaves headroom for further customizations in the future.

### Keeping it fair

Everything viewers can earn is purely cosmetic. Items they collected become a keepsake that proves they were there.

### theCloud, the backend behind it all

theCloud (formerly `song-request-backend`) started as a solution for a simple problem. This site already talked to the Twitch API, and theMainframe needed the same calls, but Twitch app tokens kept expiring. I automated the token refresh, then moved every Twitch call into a single, centralized Node service so all my projects share one client and one token. Today it makes every Twitch request, grabs live thumbnails while I’m streaming, and powers theMainframe, the stream overlays, the upcoming Twitch extension and this site’s On Air section.

### What changed along the way

theMainframe grew from a simple song-search helper into the community engine it is today, one feature at a time while I learned the stack, and the early backend ended up in a few monolithic JS files.

In late 2025 I rebuilt the backend as theCloud 2.0 with LLM assistance: services split by job (users, rankings, song requests, events, status), validation and request logging up front, and theMainframe moved to the new endpoints in v1.4.0. That made features easier to add and maintain.

Season 3’s collectibles were player cards styled like frequent-flyer cards, to match the aviation theme. For Season 4 I’m turning them into nameplates: a season-agnostic design that can carry additional customizations such as titles and badges. The backend and the designs are done; theMainframe 2.0 and the stream overlays switch over next.


### What I shelved

Not everything shipped. Flight Log was going to be a 2025 “Wrapped” for every viewer, but there wasn’t enough history yet to make it worth reading, and I ran out of time before the year did. I pulled it, but the work wasn’t wasted: the stats it needed are the groundwork for Season 4.