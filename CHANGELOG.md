# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and version numbers follow the [release rules in the README](README.md#releases).

Versions 1.0 to 1.6 were the React site, which kept its own changelog.

## [2.0.1] - 2026-12-25

### Fixed
- [Home] The resume link in the hero opens in a new tab
- [Projects] the13thgeek.com is marked as live, and its tech list no longer mentions React

## [2.0.0] - 2026-12-25
**Project Kizuna.** A full rebuild in Astro, on a new design system.

### Added
- [Global] New design system: bento layouts, a colour for every section and rotated section numbers
- [Global] Share cards for each section, post and project page
- [Global] Accessibility statement and sitemap
- [Projects] Case studies for theMainframe, Anniversary Events and PMC Planner
- [Projects] Write-ups for this site and the 300 Main kiosk
- [Projects] Retrospect: every version of the site since 2005
- [Projects] Chat replays, glossary footnotes and zoomed-in figures in the write-ups
- [Field Notes] RSS feed, topic pages, a random entry link and a reading progress bar
- [Field Notes] Image galleries, and videos that only load when you click them
- [Twitch] Top 3 viewers from theMainframe, with their equipped nameplates
- [Twitch] Weekly stream times shown in the visitor's own time zone

### Changed
- [Global] Moved from a React single-page app to static pages built with Astro
- [Global] Real URLs instead of `/#/` links. Old links still land on the right page.
- [Profile] Renamed from About and rebuilt on the new design
- [Projects] New layout, with current projects up front and older client work in an archive
- [Field Notes] Posts moved from Sanity to Markdown files in this repository, with images converted to WebP
- [Twitch] New On Air layout for when the stream is live
- [Twitch] Live status is remembered for 3 minutes, so moving between pages makes fewer requests

### Removed
- [Global] React and Sanity from the live pages. Nothing a visitor loads depends on them any more.
