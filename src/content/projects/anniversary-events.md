---
title: Anniversary Events
summary: "Every year my Twitch channel turns a year older, and chat plays a game I build for it. In four years it grew from a raffle into a 22-round faction heist."
type: wip
layout: caseStudy
order: 3
stage: Yearly
image: /assets/projects/anniversary-events.webp
imageAlt: "The three Black Diamond Heist faction mascots, Sigma Collective in front with Zeta Enclave and Delta Syndicate behind, each holding the diamond, surrounded by five snippets of heist chat: commands like !steal, !pass and !grab, and the bot's replies"
tech: ["Firebot", "Node.js", "Express", "MySQL on AWS", "WebSocket", "OBS", "Twitch API"]

caseStudy:
  badge: "Case study · Yearly"
  tagline: A live game for my stream’s anniversary event, rebuilt every year to beat the last one.
  ticket:
    - { label: Role, value: "Solo: game design, backend, overlays, hosting" }
    - { label: Timeline, value: "Every July, since 2023" }
    - { label: Editions, value: "4, from a raffle to a heist" }
    - { label: Runs on, value: "Firebot, theCloud, OBS" }

  glance:
    - title: anniversaries, each one bigger
      big: "4"
      icon: clock
      variant: light
      tabletSpan: 12
      rows: 3
      body: "2023 was a raffle. 2024 added a month of spotting a giant emote for tickets. 2025 split chat into teams. 2026 became the full heist game below."
    - title: The Black Diamond Heist
      kicker: "2026 · Strategy"
      span: 6
      rows: 3
      scores:
        - { name: Delta, score: 346, color: "#7b2cbf", image: /assets/projects/heist-delta.webp }
        - { name: Sigma, score: 681, color: "#0f7c80", image: /assets/projects/heist-sigma.webp }
        - { name: Zeta, score: 647, color: "#b8860b", image: /assets/projects/heist-zeta.webp }
      body: "One Diamond, three syndicates. Grab it, steal it, pass it to a teammate. The overlay shows the scores but never who’s holding it."
    - title: chance a steal works
      big: "50%"
      icon: chart-line-up
      variant: deep
      rows: 3
      body: "45% it fails and 5% the Diamond hits the floor. Steal from someone who isn’t holding it, and they get a point for the trouble."
    - title: hold limit
      big: "30 min"
      icon: clock
      variant: accent
      span: 4
      rows: 3
      body: "No hoarding. Pass to a teammate before the clock runs out, or the Diamond crashes and everyone scrambles."
    - title: Contraband
      kicker: Black market
      icon: cards
      variant: light
      span: 4
      rows: 3
      body: "A channel-point redeem delivers a random item via a whisper: a steal-boost item, a shield, insurance, intel, a firewall, or a Flashpoint that drops the Diamond wherever it is."
    - title: moves in 22 rounds
      big: "1,563"
      icon: users
      variant: chrome
      span: 4
      rows: 3
      body: "By 27 players across three syndicates. After round 19, Zeta led Sigma by a single point."
    - title: Four commands, the whole game
      kicker: "!grab · !steal · !pass · !use"
      span: 6
      rows: 2
      body: "Grab a loose Diamond, steal it from a rival, pass it to a teammate, use your contraband. Simple enough that anyone could join mid-round."
    - title: A storyteller, not an AI
      kicker: the13throBOT
      span: 6
      rows: 2
      body: "Over 600 scripted lines turn every move into heist commentary, and roast bad commands: “That’s a rollback. We don’t do rollback heists.”"

  architecture:
    intro: "2026 ran on the same backend as theMainframe. Firebot handles the chat commands, cooldowns and timers, theCloud runs the game rules and keeps score in MySQL, and every change goes straight to the stream overlay."
    lanes:
      - label: From chat
        steps:
          - { name: Twitch chat, note: "!grab, !steal, !pass, !use" }
          - { name: Firebot, note: "Cooldowns, hold timer, redeems" }
          - { name: theCloud, note: "Heist engine: rolls, items, points", hub: true }
          - { name: MySQL, note: "Factions, items, every move" }
      - label: Back on stream
        steps:
          - { name: theCloud, note: "Score and state changes", hub: true }
          - { name: WebSocket, note: "Pushed the moment they happen" }
          - { name: OBS browser source, note: "Faction scoreboard" }
          - { name: Live overlay, note: "Scores, but never the holder" }
      - label: Also from theCloud
        ordered: false
        steps:
          - { name: the13throBOT, note: "Scripted heist commentary" }
          - { name: Contraband, note: "Random item drops, by whisper" }
          - { name: theMainframe, note: "Faction nameplates for every player" }

  inspiredBy:
    - { name: Splatoon, note: "Splatfest-style factions" }
    - { name: Lupin III, note: "the Lupin Protocol" }
    - { name: Whac-A-Mole, note: "Whack-A-Geek" }
    - { name: Live-service games, note: "patch notes mid-season" }

  impact:
    asOf: Jul 2026
    intro: "On a channel that averages 5–15 live viewers, the 2026 Heist had:"
    stats:
      - { value: "27", label: "players across three syndicates" }
      - { value: "22", label: "rounds, one per stream" }
      - { value: "1,563", label: "moves: grabs, steals and passes" }
      - { value: "34", label: "points between first and second place" }

  releases:
    - { version: 1st, date: "2023", note: "A raffle" }
    - { version: 2nd, date: "2024", note: "A month of spotting a giant emote for raffle tickets" }
    - { version: 3rd, date: "2025", note: "Supersonic Showdown: three teams and Whack-A-Geek" }
    - { version: 4th, date: "2026", note: "The Black Diamond Heist: 22 rounds, one Diamond" }

  upNext:
    title: The 5th anniversary
    body: "2027 has to beat a heist. Season 4’s futuristic Egyptian look is the obvious setting, and theConsole, the Twitch extension I’m building, could become the faction control panel the Heist never had."
---

### From a raffle to a game

My Twitch channel's anniversary also takes place on my birthday, and I've made it a point to host a small celebratory event annually. The first anniversary was a simple roulette raffle. For the second year, I stretched it into a month: a giant emote popped up on screen at random, and reacting to it earned viewers raffle tickets for the main event. People started watching more closely, and that gave me an idea.

### 2025: Supersonic Showdown

For the third anniversary I swapped the raffle for teams. Typing `!tourney` sorts viewers on one of three aviation-themed factions (Afterburner, Concorde or Stratos), picked to keep them balanced, they get automatically awarded that team’s nameplate design for their profile. It showed up on stream every time they check in.

It ran in phases from May to a 12-hour stream in July:

- **Check-ins:** every stream that a viewer checks into scores a point for their team.
- **Mile Hype Club:** visiting friends’ streams and using their "secret" command scores 2 points for the viewer, and a point cut for the streamer's team too.
- **Whack-A-Geek:** the 2024 reaction game with a twist. A little [lurking](term:lurking) emote pops up on screen at random times during the stream, and the first viewer who types `!whack` scores.
- **Decoys:** some pop-ups had a tongue-out face. Whack one and a buzzer goes off, and the player's whole team was grounded for the next real pop-up. This mechanic discouraged people from spamming the command, in addition to the cooldowns in place.
- **High-Altitude Inversion:** occasionally, a red CAUTION sign pops up and flips the rules, so the decoys became the targets. Everyone had to slow down and look closely before typing!

Stratos won with 1,177 points, ahead of Afterburner (864) and Concorde (674). Every Stratos player with at least 20 points, plus the top player on each of the other teams, won a $25 Steam gift card.

### 2026: The Black Diamond Heist

The Supersonic Showdown event rewarded whoever was watching closest. For the fourth anniversary I wanted a game where teams had to plan together, so I built a heist.

There’s only one resource - the Black Diamond. When the game starts, it’s on the floor. The first player to type `!grab` takes it. Rivals try `!steal`, and the holder has 30 minutes to `!pass` it to a teammate before it crashes back to the floor. Returning a pass to the previous holder is blocked. The overlay shows every faction score but never who’s holding the Diamond, so half the game is working that out from deducing chat activity. The chat is the game board.

[A steal-back in a round’s final minute](replay:heist-steal-back)

Players joined with `!tourney` and are sorted on whichever faction had the fewest members. The Black Market added chaos. A [channel-point](term:channel-points) [redeem](term:redeem) delivers a random item to the player via a whisper: a Lupin Protocol for boosted steal odds, a Smokescreen that blocks one steal attempt, Insurance that saves a fumble, Intel that reveals the holder’s syndicate, a Firewall that fakes it, or a Flashpoint that drops the Diamond on the spot.

[The Lupin Protocol, one second ahead of a wrong guess](replay:heist-lupin)

[A Smokescreen, and the review that followed](replay:heist-smokescreen)

### Patch notes, mid-event

By the later phases, defensive items were stacking up and the smallest syndicate was falling behind, so I rebalanced, the same way a live-service game ships patch notes:

- Contraband dropped price from 500 to 200 channel points.
- The Lupin Protocol boost went from 70% to 85%.
- Holding the Diamond earned a point every 3 minutes, so a smaller team could score on a quiet stream.
- Players can now pass to an enemy, and the receiver gets 2 points for it.
- The holder at the end of a stream gets a 10-point bonus instead of 5.

### A storyteller, not an AI

The heist’s narrator, the13throBOT, runs on scripted lines, not generative AI. Every outcome has its own set: a clean steal, a fumble, passing to someone who isn’t registered, grabbing a Diamond the players already hold. That keeps it instant and always right about the game state, and it lets me write the jokes. “Bold of @username to pass something they’re not holding. The crew is concerned...”

Put together, the Heist plays like an old-school text adventure: no graphics, just a verb, a target and a narrator. Except this narrator is an over-eager dungeon master with an attitude, who breaks character whenever it feels like it.

[A Flashpoint, then six grabs in three seconds](replay:heist-flashpoint)

### The finish

After round 19 it was Zeta 444, Sigma 443. In the final round, three Flashpoints went off in under two minutes. With less than a minute left, a Sigma player grabbed the Diamond off the floor and two quick passes kept it in Sigma’s hands as the stream ended, taking the 10-point bonus. Sigma Collective won 681 to 647, with Delta Syndicate on 346. Everyone on Sigma, plus Zeta’s and Delta’s top players, won a $25 Steam gift card.

### What I took from it

A real competition doesn't need a big audience. I only needed teams people care about, rules that make them talk to each other, and the willingness to continuously balance and patch the game while it’s running.
