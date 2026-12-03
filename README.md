# MCU Nexus: Unofficial MCU Fan Hub

A static, offline-capable fan site about the Marvel Cinematic Universe: heroes and villains, Phases 1–6, how the films connect, Easter eggs, the **Assemble Match-Up** game and an MCU trivia quiz.

> Unofficial fan site. Not affiliated with Marvel or Disney. All designs original.
> There are no official logos, posters, stills or audio. Character emblems are generated monogram badges, and all sound is synthesised with WebAudio.

## Run it
There's no build step. Serve the folder over HTTP so the service worker can register:
```
python3 -m http.server 8000   # then open http://localhost:8000/
```
To publish, push to GitHub Pages from the repo root (branch `main`). The site uses relative paths, so it also works from a `/repo-name/` subpath.

## Structure
```
index.html            single-page shell; hash routes #home #roster #phases #connections #eggs #games
manifest.json, sw.js  PWA (cache-first, version constant CACHE_NAME = "mcu-v1")
css/  fonts.css base.css views.css matchup.css
js/data/  titles.js characters.js connections.js eggs.js trivia.js   <- all content lives here
js/  util.js (lookups, badges, modal)  audio.js (WebAudio)  home.js roster.js phases.js
     connections.js (SVG map, stones, post-credits, multiverse)  eggs.js  matchup.js  trivia.js
     secret.js (hidden Easter egg)  pwa.js  app.js (router)
fonts/  self-hosted Oswald, Barlow Condensed, Barlow (SIL OFL)
icons/  generated PNG icons (PIL), including maskable and apple-touch
tools/  gen_sw.py (rebuild sw.js precache)  check_data.js (data sanity check)
```

## Updating
1. Edit the data in `js/data/*.js`.
2. Run `node tools/check_data.js`. It checks for duplicate ids, that every connection, stone, post-credit and egg points to a title that exists, that each first appearance is a real title, and that trivia answers are valid.
3. Bump the cache version with `python3 tools/gen_sw.py mcu-v2`, then use mcu-v3 and so on for later updates. Installed iPhone apps pick up the update after you close and reopen them.

## Features
- **Heroes & Villains:** 106 files, searchable and filterable by side, the phase of first appearance and team. Each dossier covers real name, first appearance, powers, affiliation, bio and key appearances, with the fate hidden behind a spoiler toggle.
- **Phases:** every film, series and special grouped by phase and saga, with tabs for release order and in-universe order. Unreleased titles are labelled *coming soon* or *check release status*.
- **Connections:** a fixed-layout SVG map with story lanes and phase bands. Tap a title to highlight its links and see the reason for each. You can filter by thread type, and there's a jump-to list for phones. Also included: an Infinity Stones tracker, a post-credits list showing what each scene set up, and a Multiverse explainer.
- **Easter eggs:** 82 entries you can filter by title, type and search, with spoiler-tagged entries hidden until you tap them.
- **Assemble Match-Up:** two modes.
  - *Memory Flip:* turn over cards to find pairs. Easy is 4×3, Normal is 4×4 and Hard is 6×4 (4 columns on phones).
  - *Quick Match:* tap an item on the left, then its match on the right, against a timer of 90, 75 or 60 seconds.
  - There are six categories: First appearance, Powers, Nemesis, Teams, Post-credits and Easter eggs.
  - Pairs are drawn at random from the data and checked so no answer is ambiguous. For example, in Teams no chosen character belongs to a second team that's on the board.
  - Scoring: 100 per match, plus 25 for each step of an unbroken streak, plus a time bonus. Quick Match takes 20 off for a miss.
  - Each mode, category and difficulty combination keeps its own best score in localStorage.
  - Ranks run Recruit → S.H.I.E.L.D. Agent → Avenger → Sorcerer Supreme.
  - Built for tap only, so no dragging is needed. Every card is a real button, so Tab, Enter and Space work, and arrow keys move around the memory grid.
- **MCU Trivia:** 10 random questions from a bank of 40, with ranks.
- **Hidden secret:** type `assemble` anywhere, enter the Konami code, or tap the logo 5 times.

## Testing
Headless Chrome (puppeteer-core outside the repo) was used to screenshot every view at 1280×800 and 390×844 into `screens/`, which is gitignored. The runs checked for console errors and horizontal overflow, played match-up rounds by tap and by keyboard, and tested the service worker offline reload.
