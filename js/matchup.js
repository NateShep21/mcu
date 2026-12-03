/* Assemble Match-Up: memory card-flip pairs and tap-to-match columns.
   Pairs are generated from the site data each round, so answers always agree with the rest of the archive. */
(function (global) {
  const M = global.MCU, U = global.U;
  const BEST_KEY = "mcu-nexus-match-best";
  const NEMESES = [["iron-man", "obadiah-stane"], ["iron-man", "whiplash"], ["iron-man", "aldrich-killian"], ["captain-america", "red-skull"], ["captain-america", "alexander-pierce"],
    ["thor", "hela"], ["thor", "malekith"], ["thor", "gorr"], ["hulk", "abomination"], ["black-widow", "dreykov"], ["spider-man", "vulture"], ["spider-man", "mysterio"],
    ["black-panther", "killmonger"], ["doctor-strange", "kaecilius"], ["doctor-strange", "dormammu"], ["captain-marvel", "yon-rogg"], ["captain-marvel", "dar-benn"],
    ["ant-man", "yellowjacket"], ["ant-man", "kang"], ["star-lord", "ego"], ["star-lord", "ronan"], ["rocket", "high-evolutionary"], ["shang-chi", "wenwu"],
    ["moon-knight", "arthur-harrow"], ["daredevil", "kingpin"], ["sam-cap", "thaddeus-ross"], ["sylvie", "he-who-remains"], ["deadpool", "cassandra-nova"],
    ["mister-fantastic", "galactus"], ["nick-fury", "gravik"], ["shuri", "namor"], ["wasp", "ghost"], ["echo", "kingpin"], ["vision", "ultron"], ["yelena", "valentina"],
    ["ironheart", "the-hood"], ["spider-man", "jean-grey"], ["punisher", "ma-gnucci"]];
  const shortPower = (c) => c.powers.split(/;/)[0].replace(/^(.{0,46}).*$/, (m, a) => (m.length > 46 ? a.replace(/[\s,]+\S*$/, "") + "…" : m));

  // Each category returns candidate pairs {id, a:{...face}, b:{...face}} plus a uniqueness key for side B.
  const playable = (t) => t.status === "released" && t.actor;
  const CATS = {
    filmActor: { name: "Film → Lead actor", hint: "Match each film or series to the actor who leads it. The role is shown as a hint.", build() {
      return M.titles.filter(playable).map((t) => ({ id: "fa-" + t.id, a: titleFace(t), b: actorFace(t.actor, t.as), aKey: t.id, bKey: t.actor, cast: t.cast || [t.actor] }));
    } },
    actorChar: { name: "Actor → Character", hint: "Match each actor to the character they play.", build() {
      return M.characters.filter((c) => c.actor).map((c) => ({ id: "ac-" + c.id, a: actorFace(c.actor), b: charFace(c), aKey: c.actor, bKey: c.id }));
    } },
    filmChar: { name: "Film → Character", hint: "Match each film or series to its lead character.", build() {
      return M.titles.filter((t) => playable(t) && t.lead).map((t) => ({ id: "fc-" + t.id, a: titleFace(t), b: charFace(U.char(t.lead)), aKey: t.id, bKey: t.lead, title: t.id }));
    } },
    first: { name: "First appearance", hint: "Match each character to the title they debuted in.", build() {
      return M.characters.map((c) => ({ id: c.id, a: charFace(c), b: titleFace(U.title(c.first)), bKey: c.first }));
    } },
    power: { name: "Powers", hint: "Match each character to their powers.", build() {
      return M.characters.filter((c) => c.type !== "villain" || true).map((c) => ({ id: c.id, a: charFace(c), b: { kind: "text", text: shortPower(c), tag: "Power" }, bKey: shortPower(c) }));
    } },
    nemesis: { name: "Nemesis", hint: "Match each hero to the villain they faced.", build() {
      return NEMESES.map(([h, v]) => ({ id: h + ">" + v, a: charFace(U.char(h)), b: charFace(U.char(v)), aKey: h, bKey: v }));
    } },
    team: { name: "Teams", hint: "Match each character to a team they belong to.", build() {
      return M.characters.filter((c) => c.teams.length && c.teams[0] !== "Street-level").map((c) => ({ id: c.id, a: charFace(c), b: { kind: "text", text: c.teams[0], tag: "Team" }, bKey: c.teams[0], teams: c.teams }));
    } },
    credits: { name: "Post-credits", hint: "Match each post-credits tease to its film.", build() {
      return M.postCredits.map((p) => ({ id: "pc-" + p.title, a: { kind: "text", text: p.tease, tag: "Tease" }, b: titleFace(U.title(p.title)), bKey: p.title }));
    } },
    eggs: { name: "Easter eggs", hint: "Match each Easter egg to the title it's hidden in.", build() {
      return M.eggs.filter((e) => !e.spoiler).map((e) => ({ id: e.id, a: { kind: "text", text: e.head, tag: U.esc(e.type) }, b: titleFace(U.title(e.title)), bKey: e.title }));
    } }
  };
  const DIFF = {
    easy: { name: "Easy", pairs: { memory: 6, columns: 5 }, cols: 4, time: 90, par: 45 },
    normal: { name: "Normal", pairs: { memory: 8, columns: 6 }, cols: 4, time: 75, par: 60 },
    hard: { name: "Hard", pairs: { memory: 12, columns: 8 }, cols: 6, time: 60, par: 90 }
  };
  const MODES = { memory: { name: "Memory Flip", desc: "Flip two cards at a time and find each matching pair." },
    columns: { name: "Quick Match", desc: "Tap a card on the left, then its match on the right, before the timer runs out." } };
  const RANKS = [{ min: 0, name: "Recruit" }, { min: 0.5, name: "S.H.I.E.L.D. Agent" }, { min: 0.72, name: "Avenger" }, { min: 0.88, name: "Sorcerer Supreme" }];

  function actorFace(name, as) { return { kind: "actor", text: name, as }; }
  function charFace(c) { return { kind: "char", id: c.id, text: c.name }; }
  function titleFace(t) { return { kind: "title", id: t.id, text: t.title, phase: t.phase, year: t.year }; }

  const cfg = { mode: "memory", cat: "filmActor", diff: "normal" };
  let R = null, root = null, tick = 0;

  // ---------- round generation (unambiguous pairs) ----------
  function makePairs(catId, n) {
    const pool = U.shuffle(CATS[catId].build()), out = [], usedA = new Set(), usedB = new Set(), teamSet = new Set();
    for (const p of pool) {
      if (out.length >= n) break;
      const aKey = p.aKey || p.id;
      if (usedA.has(aKey) || usedB.has(p.bKey) || usedA.has(p.bKey) || usedB.has(aKey)) continue;
      if (p.cast) { // ensembles: no other actor on the board may also star in this title, and vice versa
        if (out.some((q) => p.cast.includes(q.bKey) || q.cast.includes(p.bKey))) continue;
      }
      if (p.title) { // film -> character: no other chosen lead may appear in this title, and this lead may not appear in a chosen title
        const inT = (charId, tid) => { const c = U.char(charId); return c.apps.includes(tid); };
        if (out.some((q) => inT(q.bKey, p.title) || inT(p.bKey, q.title))) continue;
      }
      if (catId === "team") { // no chosen character may also belong to another chosen team
        if (p.teams.some((t) => t !== p.bKey && teamSet.has(t))) continue;
        if (out.some((q) => q.teams.includes(p.bKey))) continue;
      }
      out.push(p); usedA.add(aKey); usedB.add(p.bKey); if (catId === "team") teamSet.add(p.bKey);
    }
    return out;
  }
  const capCache = {};
  function capacity(catId) { // smallest pair count reached over several random draws, so a difficulty is only offered if it can always be filled
    if (capCache[catId] == null) { let m = 99; for (let i = 0; i < 40; i++) m = Math.min(m, makePairs(catId, 12).length); capCache[catId] = m; }
    return capCache[catId];
  }
  global.MatchUpDebug = { makePairs, CATS, capacity };

  // ---------- rendering helpers ----------
  function face(f, side) {
    if (f.kind === "char") { const c = U.char(f.id); return `<span class="mf mf-char">${U.badge(c, 46)}<span class="mf-name">${U.esc(c.name)}</span></span>`; }
    if (f.kind === "actor") return `<span class="mf mf-actor"><span class="ac-ini" aria-hidden="true">${U.esc(f.text.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join(""))}</span><span class="ac-txt"><span class="mf-name">${U.esc(f.text)}</span>${f.as ? `<span class="mf-tag as">as ${U.esc(f.as)}</span>` : `<span class="mf-tag">Actor</span>`}</span></span>`;
    if (f.kind === "title") return `<span class="mf mf-title ph${f.phase}"><span class="mf-tag">Phase ${f.phase} · ${f.year}</span><span class="mf-name">${U.esc(f.text)}</span></span>`;
    return `<span class="mf mf-text ${side}"><span class="mf-tag">${U.esc(f.tag)}</span><span class="mf-name">${U.esc(f.text)}</span></span>`;
  }
  const bestKey = () => `${cfg.mode}:${cfg.cat}:${cfg.diff}`;
  const bests = () => U.store.get(BEST_KEY, {});

  // ---------- menu ----------
  function menu() {
    stopTimer(); R = null;
    const cap = capacity(cfg.cat);
    if (DIFF[cfg.diff].pairs[cfg.mode] > cap) cfg.diff = Object.keys(DIFF).filter((k) => DIFF[k].pairs[cfg.mode] <= cap).pop() || "easy";
    const b = bests()[bestKey()];
    root.innerHTML = `<div class="mu-menu">
      <p class="kicker">Recognition training</p><h2>Assemble Match-Up</h2>
      <p class="muted">Every pair is drawn at random from the archive, so no two rounds are the same.</p>
      <h3 class="mini-title">Mode</h3>
      <div class="mu-modes" role="radiogroup" aria-label="Mode">${Object.entries(MODES).map(([k, m]) => `<button role="radio" aria-checked="${cfg.mode === k}" class="mu-mode${cfg.mode === k ? " on" : ""}" data-mode="${k}"><b>${m.name}</b><span>${m.desc}</span></button>`).join("")}</div>
      <h3 class="mini-title">Category</h3>
      <div class="chips" role="radiogroup" aria-label="Category">${Object.entries(CATS).map(([k, c]) => `<button role="radio" aria-checked="${cfg.cat === k}" class="chip${cfg.cat === k ? " on" : ""}" data-cat="${k}">${c.name}</button>`).join("")}</div>
      <p class="muted small mu-hint">${CATS[cfg.cat].hint}</p>
      <h3 class="mini-title">Difficulty</h3>
      <div class="chips" role="radiogroup" aria-label="Difficulty">${Object.entries(DIFF).map(([k, d]) => `<button role="radio" aria-checked="${cfg.diff === k}" class="chip${cfg.diff === k ? " on" : ""}" data-diff="${k}"${d.pairs[cfg.mode] > cap ? ` disabled title="Not enough distinct pairs in this category"` : ""}>${d.name} <small>${cfg.mode === "memory" ? d.pairs.memory * 2 + " cards" : d.pairs.columns + " pairs · " + d.time + "s"}</small></button>`).join("")}</div>
      <div class="mu-start"><button class="btn btn-red big" id="muStart">Start round</button><p class="muted small">${b ? `Best for this setup: <b>${b.score.toLocaleString()}</b> (${b.rank})` : "No best score for this setup yet."}</p></div>
    </div>`;
    root.querySelectorAll("[data-mode]").forEach((x) => x.addEventListener("click", () => { cfg.mode = x.dataset.mode; Sfx.play("tick"); menu(); focusSel("[data-mode]"); }));
    root.querySelectorAll("[data-cat]").forEach((x) => x.addEventListener("click", () => { cfg.cat = x.dataset.cat; Sfx.play("tick"); menu(); focusSel("[data-cat]"); }));
    root.querySelectorAll("[data-diff]").forEach((x) => x.addEventListener("click", () => { cfg.diff = x.dataset.diff; Sfx.play("tick"); menu(); focusSel("[data-diff]"); }));
    U.$("#muStart").addEventListener("click", start);
  }
  function focusSel(sel) { const el = root.querySelector(sel + '[aria-checked="true"]'); if (el) el.focus(); }

  // ---------- round ----------
  function start() {
    const d = DIFF[cfg.diff], n = d.pairs[cfg.mode];
    const pairs = makePairs(cfg.cat, n);
    R = { pairs, n: pairs.length, matched: 0, score: 0, streak: 0, bestStreak: 0, attempts: 0, misses: 0, t0: performance.now(), elapsed: 0, sel: null, lock: false, over: false };
    Sfx.play("open");
    if (cfg.mode === "memory") memoryRound(d); else columnsRound(d);
    startTimer();
  }
  function hud() {
    const d = DIFF[cfg.diff];
    return `<div class="mu-hud" role="status">
      <div><small>${MODES[cfg.mode].name} · ${CATS[cfg.cat].name} · ${d.name}</small></div>
      <div class="mu-stats"><span><b id="muScore">0</b><small>score</small></span><span><b id="muStreak">0</b><small>streak</small></span>
      <span><b id="muPairs">0/${R.n}</b><small>pairs</small></span><span><b id="muTime">${cfg.mode === "columns" ? d.time : 0}</b><small>${cfg.mode === "columns" ? "secs left" : "secs"}</small></span></div>
      <button class="btn btn-ghost small" id="muQuit">Quit</button></div><p class="mu-msg" id="muMsg" aria-live="polite">${CATS[cfg.cat].hint}</p>`;
  }
  function bindHud() { U.$("#muQuit").addEventListener("click", menu); }
  function updHud() {
    U.$("#muScore").textContent = R.score.toLocaleString(); U.$("#muStreak").textContent = R.streak;
    U.$("#muPairs").textContent = `${R.matched}/${R.n}`;
    U.$("#muStreak").parentElement.classList.toggle("hot", R.streak >= 3);
  }
  function msg(t, cls) { const m = U.$("#muMsg"); if (m) { m.textContent = t; m.className = "mu-msg " + (cls || ""); } }
  function startTimer() {
    stopTimer();
    tick = setInterval(() => {
      if (!R || R.over) return;
      R.elapsed = (performance.now() - R.t0) / 1000;
      const el = U.$("#muTime"); if (!el) return;
      if (cfg.mode === "columns") {
        const left = Math.max(0, Math.ceil(DIFF[cfg.diff].time - R.elapsed)); el.textContent = left;
        el.parentElement.classList.toggle("hot", left <= 10);
        if (left <= 0) finish(false);
      } else el.textContent = Math.floor(R.elapsed);
    }, 200);
  }
  function stopTimer() { clearInterval(tick); tick = 0; }
  function good() {
    R.matched++; R.attempts++; R.streak++; R.bestStreak = Math.max(R.bestStreak, R.streak);
    const pts = 100 + (R.streak - 1) * 25; R.score += pts; Sfx.play(R.streak >= 3 ? "streak" : "right");
    msg(R.streak >= 3 ? `Match! ${R.streak} in a row: +${pts}` : `Match! +${pts}`, "ok"); updHud();
    if (R.matched >= R.n) setTimeout(() => finish(true), 650);
  }
  function bad() { R.attempts++; R.misses++; R.streak = 0; R.score = Math.max(0, R.score - (cfg.mode === "columns" ? 20 : 0)); Sfx.play("wrong"); msg("Not a match. Streak reset.", "bad"); updHud(); }

  // --- memory flip ---
  function memoryRound(d) {
    const cards = U.shuffle(R.pairs.flatMap((p) => [{ pid: p.id, f: p.a, side: "a" }, { pid: p.id, f: p.b, side: "b" }]));
    R.cards = cards;
    root.innerHTML = hud() + `<div class="mu-board mem cols${d.cols}" role="grid" aria-label="Memory cards">${cards.map((c, i) => `
      <button class="mcard" data-i="${i}" aria-label="Card ${i + 1}, face down">
        <span class="mcard-in"><span class="mcard-back" aria-hidden="true"><svg viewBox="0 0 40 40"><polygon points="20,2 37,11 37,29 20,38 3,29 3,11" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="20" cy="20" r="4" fill="currentColor"/></svg></span>
        <span class="mcard-front">${face(c.f, c.side)}</span></span></button>`).join("")}</div>`;
    bindHud();
    root.querySelectorAll(".mcard").forEach((b) => b.addEventListener("click", () => flip(+b.dataset.i)));
    boardKeys(root.querySelector(".mu-board"), d.cols);
  }
  function flip(i) {
    if (!R || R.lock || R.over) return;
    const c = R.cards[i], el = root.querySelector(`.mcard[data-i="${i}"]`);
    if (c.done || el.classList.contains("up")) return;
    el.classList.add("up"); el.setAttribute("aria-label", "Card " + (i + 1) + ": " + c.f.text); Sfx.play("flip");
    if (R.sel == null) { R.sel = i; return; }
    const j = R.sel, o = R.cards[j], oel = root.querySelector(`.mcard[data-i="${j}"]`); R.sel = null;
    if (o.pid === c.pid && o.side !== c.side) {
      c.done = o.done = true; [el, oel].forEach((x) => { x.classList.add("done"); x.setAttribute("aria-disabled", "true"); x.setAttribute("aria-label", x.getAttribute("aria-label") + " (matched)"); });
      good();
    } else {
      R.lock = true; bad(); [el, oel].forEach((x) => x.classList.add("miss"));
      setTimeout(() => { [el, oel].forEach((x) => { x.classList.remove("up", "miss"); x.setAttribute("aria-label", "Card " + (+x.dataset.i + 1) + ", face down"); }); R.lock = false; }, 950);
    }
  }
  // arrow-key movement across a grid of buttons
  function boardKeys(board, cols) {
    board.addEventListener("keydown", (e) => {
      const btns = Array.from(board.querySelectorAll("button")); const i = btns.indexOf(document.activeElement); if (i < 0) return;
      const real = getComputedStyle(board).gridTemplateColumns.split(" ").length || cols;
      const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: real, ArrowUp: -real }[e.key]; if (!step) return;
      e.preventDefault(); const n = btns[i + step]; if (n) n.focus();
    });
  }

  // --- quick match columns ---
  function columnsRound() {
    const left = R.pairs.map((p) => ({ pid: p.id, f: p.a })), right = U.shuffle(R.pairs.map((p) => ({ pid: p.id, f: p.b })));
    R.left = left; R.right = right;
    root.innerHTML = hud() + `<div class="mu-board colsmode">
      <div class="mu-col" role="group" aria-label="Left column">${left.map((c, i) => `<button class="qcard" data-side="L" data-i="${i}">${face(c.f, "a")}</button>`).join("")}</div>
      <div class="mu-col" role="group" aria-label="Right column">${right.map((c, i) => `<button class="qcard" data-side="R" data-i="${i}">${face(c.f, "b")}</button>`).join("")}</div></div>`;
    bindHud();
    root.querySelectorAll(".qcard").forEach((b) => b.addEventListener("click", () => pick(b)));
  }
  function pick(b) {
    if (!R || R.over || b.classList.contains("done")) return;
    if (!R.sel) { R.sel = b; b.classList.add("sel"); b.setAttribute("aria-pressed", "true"); Sfx.play("flip"); return; }
    if (R.sel === b) { b.classList.remove("sel"); b.removeAttribute("aria-pressed"); R.sel = null; return; }
    if (R.sel.dataset.side === b.dataset.side) { R.sel.classList.remove("sel"); R.sel.removeAttribute("aria-pressed"); R.sel = b; b.classList.add("sel"); b.setAttribute("aria-pressed", "true"); Sfx.play("flip"); return; }
    const a = R.sel; R.sel = null; a.classList.remove("sel"); a.removeAttribute("aria-pressed");
    const ca = (a.dataset.side === "L" ? R.left : R.right)[+a.dataset.i], cb = (b.dataset.side === "L" ? R.left : R.right)[+b.dataset.i];
    if (ca.pid === cb.pid) {
      const hue = (R.matched * 47) % 360;
      [a, b].forEach((x) => { x.classList.add("done"); x.disabled = true; x.style.setProperty("--mh", hue); });
      good();
    } else { [a, b].forEach((x) => { x.classList.add("miss"); setTimeout(() => x.classList.remove("miss"), 500); }); bad(); }
  }

  // ---------- results ----------
  function finish(cleared) {
    if (!R || R.over) return; R.over = true; stopTimer();
    const d = DIFF[cfg.diff]; R.elapsed = (performance.now() - R.t0) / 1000;
    const acc = R.attempts ? R.matched / R.attempts : 0;
    let timeBonus = 0;
    if (cleared) timeBonus = cfg.mode === "columns" ? Math.round((d.time - R.elapsed) * 10) : Math.max(0, Math.round((d.par - R.elapsed) * 8));
    R.score += Math.max(0, timeBonus);
    // memory needs at least one miss per pair on average by chance, so its accuracy is scaled.
    const accN = cfg.mode === "memory" ? Math.min(1, acc * 1.8) : acc;
    const speed = cfg.mode === "columns" ? Math.max(0, 1 - R.elapsed / d.time) : Math.max(0, Math.min(1, 1.6 - R.elapsed / d.par));
    const rating = cleared ? accN * 0.65 + speed * 0.35 : (R.matched / R.n) * 0.45;
    let rank = RANKS[0]; RANKS.forEach((r) => { if (rating >= r.min) rank = r; });
    const all = bests(), prev = all[bestKey()], isBest = !prev || R.score > prev.score;
    if (isBest) { all[bestKey()] = { score: R.score, rank: rank.name }; U.store.set(BEST_KEY, all); }
    Sfx.play(cleared ? "win" : "over");
    root.innerHTML = `<div class="mu-results">
      <p class="kicker">${cleared ? "Round cleared" : "Time's up"}</p>
      <p class="big-score">${R.score.toLocaleString()}</p>
      <h2 class="rank-name">${rank.name}</h2>
      ${isBest ? `<p class="ok"><b>New best</b> for ${MODES[cfg.mode].name} · ${CATS[cfg.cat].name} · ${d.name}</p>` : `<p class="muted">Best: ${prev.score.toLocaleString()} (${prev.rank})</p>`}
      <dl class="mu-res-stats"><div><dt>Pairs</dt><dd>${R.matched}/${R.n}</dd></div><div><dt>Time</dt><dd>${R.elapsed.toFixed(1)}s</dd></div>
      <div><dt>Accuracy</dt><dd>${Math.round(acc * 100)}%</dd></div><div><dt>Best streak</dt><dd>${R.bestStreak}</dd></div><div><dt>Time bonus</dt><dd>+${Math.max(0, timeBonus)}</dd></div></dl>
      <h3 class="mini-title">The answers</h3>
      <ul class="mu-answers">${R.pairs.map((p) => `<li><span>${U.esc(p.a.text)}</span><i aria-hidden="true">↔</i><span>${U.esc(p.b.text)}</span></li>`).join("")}</ul>
      <div class="mu-start"><button class="btn btn-red big" id="muAgain">Play again</button><button class="btn btn-ghost" id="muMenu">Change mode</button></div></div>`;
    U.$("#muAgain").addEventListener("click", start); U.$("#muMenu").addEventListener("click", menu);
    setTimeout(() => { U.$("#muAgain").focus({ preventScroll: true }); const top = root.getBoundingClientRect().top; if (top < 70 || top > innerHeight) root.scrollIntoView({ block: "start" }); }, 30);
  }

  function init() { root = U.$("#matchup"); menu(); }
  function pause() { /* rounds are short and timer-based; nothing to suspend */ }
  global.MatchUp = { init, pause, start, menu, cfg, get round() { return R; }, _flip: flip };
})(window);
