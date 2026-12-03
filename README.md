# MCU Nexus: Unofficial MCU Fan Hub

A static, offline-capable fan site about the Marvel Cinematic Universe: heroes and villains, Phases 1–6, how the films connect, Easter eggs, behind-the-scenes production files (costume design, previs, VFX studios and crew), the **Assemble Match-Up** game (match films to their lead actors, actors to characters) and an MCU trivia quiz.

> Unofficial fan site. Not affiliated with Marvel or Disney. All designs original.
> **Facts updated November 2026.** Release dates, phases, casting and post-credits scenes were checked against Wikipedia's MCU phase, film and series articles (which cite Marvel.com and the trade press). Titles not out by the end of November 2026 are marked unreleased with their official date. Behind-the-scenes notes come from each title's and character's Wikipedia article (production, design, costume and visual-effects sections), costume designers' Wikipedia pages and Wikidata crew credits. Every entry lists its sources.
> There are no official logos, posters, stills or audio. Character emblems are generated monogram badges, and all sound is synthesised with WebAudio.

## Run it
There's no build step. Serve the folder over HTTP so the service worker can register:
```
python3 -m http.server 8000   # then open http://localhost:8000/
```
To publish, push to GitHub Pages from the repo root (branch `main`). The site uses relative paths, so it also works from a `/repo-name/` subpath.

## Structure
```
index.html            single-page shell; hash routes #home #roster #phases #connections #eggs #bts #games
manifest.json, sw.js  PWA (cache-first, version constant CACHE_NAME = "mcu-v5")
css/  fonts.css base.css views.css matchup.css
js/data/  titles.js characters.js connections.js eggs.js trivia.js bts.js   <- all content lives here
js/  util.js (lookups, badges, modal)  audio.js (WebAudio)  home.js roster.js phases.js
     connections.js (SVG map, stones, post-credits, multiverse)  eggs.js  backstage.js (Behind the Scenes view)
     matchup.js  trivia.js
     secret.js (hidden Easter egg)  pwa.js  app.js (router)
fonts/  self-hosted Oswald, Barlow Condensed, Barlow (SIL OFL)
icons/  generated PNG icons (PIL), including maskable and apple-touch
tools/  gen_sw.py (rebuild sw.js precache)  check_data.js (data sanity check)
```

## Updating
1. Edit the data in `js/data/*.js`.
2. Run `node tools/check_data.js`. It checks for duplicate ids, that every connection, stone, post-credit and egg points to a title that exists, that each first appearance is a real title, and that trivia answers are valid. For `bts.js` it checks that every entry points to a real title or character, that `costume`, `vfx` and `prod` are arrays of non-empty strings with no duplicates, that crew roles are known and every entry has Wikipedia or Wikidata sources. It also checks the actor data: a lead actor needs an `as` role, `cast` must include the lead, `lead` must be a real character who appears in the title, and that character's actor must match the title's lead.
3. Bump the cache version with `python3 tools/gen_sw.py mcu-v6` (the site is on mcu-v5 now), then mcu-v7 and so on for later updates. Installed iPhone apps pick up the update after you close and reopen them.

## Features
- **Heroes & Villains:** 118 files, searchable and filterable by side, the phase of first appearance and team. Each dossier covers real name, first appearance, powers, affiliation, bio and key appearances, with the fate hidden behind a spoiler toggle.
- **Phases:** every film, series and special grouped by phase and saga, with tabs for release order and in-universe order. Unreleased titles carry an *unreleased · due <date>* chip with their official scheduled date.
- **Connections:** a fixed-layout SVG map with story lanes and phase bands. Tap a title to highlight its links and see the reason for each. You can filter by thread type, and there's a jump-to list for phones. Also included: an Infinity Stones tracker, a post-credits list showing what each scene set up, and a Multiverse explainer.
- **Easter eggs:** 111 entries you can filter by title, type and search, with spoiler-tagged entries hidden until you tap them.
- **Assemble Match-Up:** two modes.
  - *Memory Flip:* turn over cards to find pairs. Easy is 4×3, Normal is 4×4 and Hard is 6×4 (4 columns on phones).
  - *Quick Match:* tap an item on the left, then its match on the right, against a timer of 90, 75 or 60 seconds.
  - There are nine categories. **Film → Lead actor** comes first and is the default, followed by Actor → Character, Film → Character, First appearance, Powers, Nemesis, Teams, Post-credits and Easter eggs.
  - Actor cards are text-only, using an initials disc and the actor's name. In Film → Lead actor the card also shows the role ("as Tony Stark") as a hint.
  - Ensemble films (The Avengers, Age of Ultron, Civil War, Infinity War, Endgame, The Marvels, Thunderbolts*) use the single top-billed actor.
  - Only released titles that have a lead actor are used. Titles marked unreleased are left out.
  - Pairs are drawn at random from the data and checked so no answer is ambiguous:
    - Every actor appears at most once per round.
    - In Film → Lead actor, no actor on the board is also in the listed `cast` of another film on the board. This keeps Hemsworth from being a plausible answer for Endgame when Thor is on the board too.
    - In Film → Character, no lead character on the board appears in another title on the board.
    - In Teams, no chosen character belongs to a second team that's on the board.
  - Every category fills the 12 pairs Hard needs. The menu also checks this, and greys out any difficulty a category can't fill.
  - Scoring: 100 per match, plus 25 for each step of an unbroken streak, plus a time bonus. Quick Match takes 20 off for a miss.
  - Each mode, category and difficulty combination keeps its own best score in localStorage.
  - Ranks run Recruit → S.H.I.E.L.D. Agent → Avenger → Sorcerer Supreme.
  - Built for tap only, so no dragging is needed. Every card is a real button, so Tab, Enter and Space work, and arrow keys move around the memory grid.
- **Actor data:**
  - Titles have `actor` (the lead or top-billed actor), `as` (their role), `lead` (the roster id of a solo lead) and, where relevant, `cast`.
  - Characters have `actor`, plus `actorNote` for recasts and voice roles.
  - Dossiers and title cards show the actor, and the roster search matches actor names.
- **MCU Trivia:** 10 random questions from a bank of 60, with ranks. Ten of them are behind-the-scenes questions.
- **Behind the scenes:**
  - Every title and character panel has a collapsible *Behind the scenes* section. It has sub-sections for Crew (director, costume design, production design, cinematography, music, VFX supervisor, VFX vendors, previs), Costume design, Previs & VFX, and Production notes, plus source links. The section remembers whether you left it open.
  - All 68 titles and 118 characters have notes: 664 in total, written in our own words from the cited sources. Titles that aren't out yet and the animated series have fewer, because less has been published. Nothing is filled in by guesswork.
  - The **Behind the Scenes** page (`#bts`) is a directory of costume designers, VFX and previs studios, VFX supervisors, production designers, cinematographers, composers and directors, with every MCU project they worked on. You can filter it by role, phase and project and search it. Choosing a project shows its full production file. `#bts?title=<id>` links straight to one.
- **Hidden secret:** type `assemble` anywhere, enter the Konami code, or tap the logo 5 times.

## Testing
Headless Chrome (puppeteer-core outside the repo) was used to screenshot every view at 1280×800 and 390×844 into `screens/`, which is gitignored. The runs checked for console errors and horizontal overflow, played match-up rounds by tap and by keyboard, and tested the service worker offline reload.
