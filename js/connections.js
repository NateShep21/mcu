/* Connections: fixed-layout SVG map, Infinity Stones tracker, post-credits list, multiverse explainer. */
(function (global) {
  const M = global.MCU, U = global.U;
  const NS = "http://www.w3.org/2000/svg";
  const LANES = [
    { name: "Team-ups", ids: ["avengers", "age-of-ultron", "infinity-war", "endgame", "doomsday", "secret-wars", "thunderbolts", "the-marvels"] },
    { name: "Iron Man & Spider-Man", ids: ["iron-man", "iron-man-2", "iron-man-3", "homecoming", "far-from-home", "no-way-home", "brand-new-day", "ironheart", "yfnsm", "yfnsm-s2"] },
    { name: "Captain America", ids: ["first-avenger", "winter-soldier", "civil-war", "black-widow", "fatws", "brave-new-world", "hawkeye"] },
    { name: "Thor & cosmic", ids: ["thor", "dark-world", "gotg", "gotg2", "ragnarok", "captain-marvel", "eternals", "love-and-thunder", "i-am-groot", "holiday-special", "gotg3", "secret-invasion", "fantastic-four"] },
    { name: "Mystic & multiverse", ids: ["doctor-strange", "wandavision", "loki", "what-if", "multiverse-of-madness", "werewolf-by-night", "loki-s2", "what-if-s2", "agatha", "what-if-s3", "deadpool-wolverine", "marvel-zombies", "moon-knight", "visionquest"] },
    { name: "Street-level & Wakanda", ids: ["incredible-hulk", "ant-man", "black-panther", "ant-man-wasp", "shang-chi", "ms-marvel", "she-hulk", "wakanda-forever", "quantumania", "echo", "daredevil-ba", "eyes-of-wakanda", "wonder-man", "daredevil-ba-s2", "punisher-olk", "daredevil-ba-s3"] }
  ];
  const NW = 120, NH = 34, LANE_H = 92, TOP = 54, LEFT = 150;
  let layout = null, active = null, threadOn = {};

  function computeLayout() {
    const laneOf = {}; LANES.forEach((l, i) => l.ids.forEach((id) => { laneOf[id] = i; }));
    const pos = {}, laneX = LANES.map(() => LEFT);
    let x = LEFT, lastPhase = 1; const phaseSpan = {};
    M.titles.forEach((t) => {
      if (laneOf[t.id] == null) return;
      if (t.phase !== lastPhase) { x = Math.max(...laneX) + 34; lastPhase = t.phase; }
      const lane = laneOf[t.id];
      const nx = Math.max(x, laneX[lane]);
      pos[t.id] = { x: nx, y: TOP + lane * LANE_H + (t.order % 2 ? 10 : -10) };
      laneX[lane] = nx + NW + 12;
      x += 44;
      const ps = phaseSpan[t.phase] || (phaseSpan[t.phase] = { a: nx, b: nx + NW });
      ps.a = Math.min(ps.a, nx); ps.b = Math.max(ps.b, nx + NW);
    });
    return { pos, phaseSpan, width: Math.max(...laneX) + 40, height: TOP + LANES.length * LANE_H + 10 };
  }
  function short(t) {
    const s = t.title.replace("Captain America: ", "Cap: ").replace("Guardians of the Galaxy", "Guardians").replace("Doctor Strange in the Multiverse of Madness", "Multiverse of Madness")
      .replace("Shang-Chi and the Legend of the Ten Rings", "Shang-Chi").replace("Spider-Man: ", "Spidey: ").replace("Avengers: ", "Avengers: ").replace("The Falcon and the Winter Soldier", "Falcon & Winter Soldier")
      .replace("Ant-Man and the Wasp: Quantumania", "Quantumania").replace("Black Panther: Wakanda Forever", "Wakanda Forever").replace("The Guardians of the Galaxy Holiday Special", "Holiday Special")
      .replace("She-Hulk: Attorney at Law", "She-Hulk").replace("The Fantastic Four: First Steps", "Fantastic Four").replace("Daredevil: Born Again (Season 2)", "Daredevil BA S2").replace("Daredevil: Born Again (Season 3)", "Daredevil BA S3").replace("The Punisher: One Last Kill", "Punisher: Last Kill").replace("Your Friendly Neighborhood Spider-Man", "Friendly Spidey").replace("Daredevil: Born Again", "Daredevil: BA")
      .replace(" (Season 1)", "").replace(" (Season 2)", " S2").replace(" (Season 3)", " S3").replace("Thor: The Dark World", "The Dark World").replace("Captain America: Brave New World", "Brave New World");
    return s.length > 22 ? s.slice(0, 21) + "…" : s;
  }
  function svgEl(name, attrs, parent) { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  function mapView() {
    Object.keys(M.threads).forEach((k) => { if (threadOn[k] == null) threadOn[k] = true; });
    const opts = M.titles.filter((t) => layout.pos[t.id]).map((t) => `<option value="${t.id}">${U.esc(t.title)}</option>`).join("");
    return `<p class="intro">Each box is a film or series, laid out left to right in release order and grouped into story lanes. Each line is a link between two titles. Tap a title to light up its links and see why they connect.</p>
      <div class="map-tools">
        <div class="chips" id="threadChips" role="group" aria-label="Show threads">${Object.entries(M.threads).map(([k, th]) => `<button class="chip th ${threadOn[k] ? "on" : ""}" data-th="${k}" aria-pressed="${threadOn[k]}" style="--th:${th.colour}"><i></i>${th.label}</button>`).join("")}</div>
        <label class="field"><span class="lbl">Jump to</span><select id="mapJump"><option value="">Pick a title…</option>${opts}</select></label>
      </div>
      <div class="map-layout">
        <div class="map-scroll" id="mapScroll" tabindex="0" aria-label="Connection map, scroll horizontally"><div id="mapHost"></div></div>
        <aside class="map-panel panel" id="mapPanel" aria-live="polite"><p class="muted">Pick a title on the map to see how it connects. There are ${M.links.length} links in total.</p></aside>
      </div>`;
  }
  function drawMap() {
    const host = U.$("#mapHost"); if (!host) return;
    const { pos, phaseSpan, width, height } = layout;
    const svg = svgEl("svg", { class: "map-svg", width, height, viewBox: `0 0 ${width} ${height}`, role: "group", "aria-label": "Connection map" });
    M.phases.forEach((p) => { const s = phaseSpan[p.n]; if (!s) return;
      svgEl("rect", { x: s.a - 12, y: 8, width: s.b - s.a + 24, height: height - 14, rx: 14, fill: p.colour, opacity: 0.1 }, svg);
      const tx = svgEl("text", { x: s.a - 2, y: 30, class: "map-phase", fill: p.colour }, svg); tx.textContent = "PHASE " + p.n; });
    LANES.forEach((l, i) => { const tx = svgEl("text", { x: 14, y: TOP + i * LANE_H + NH / 2 + 4, class: "map-lane" }, svg); tx.textContent = l.name;
      svgEl("line", { x1: 14, x2: width - 10, y1: TOP + i * LANE_H + NH + 22, y2: TOP + i * LANE_H + NH + 22, class: "map-lane-line" }, svg); });
    const gE = svgEl("g", { class: "edges" }, svg), gN = svgEl("g", { class: "nodes" }, svg);
    M.links.forEach((l, i) => {
      const a = pos[l.from], b = pos[l.to]; if (!a || !b) return;
      let d;
      if (b.x >= a.x + NW + 10) {
        const x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2, dx = Math.max(40, (x2 - x1) * 0.4);
        d = `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
      } else if (Math.abs(b.y - a.y) > NH) { // overlapping columns: join top/bottom edges
        const down = b.y > a.y, x1 = a.x + NW / 2, y1 = down ? a.y + NH : a.y, x2 = b.x + NW / 2, y2 = down ? b.y : b.y + NH, dy = (y2 - y1) * 0.5;
        d = `M${x1},${y1} C${x1},${y1 + dy} ${x2},${y2 - dy} ${x2},${y2}`;
      } else { // same row, out of order: loop underneath
        d = `M${a.x + NW / 2},${a.y + NH} C${a.x + NW / 2},${a.y + NH + 50} ${b.x + NW / 2},${b.y + NH + 50} ${b.x + NW / 2},${b.y + NH}`;
      }
      svgEl("path", { d, class: "edge", stroke: M.threads[l.thread].colour, "data-i": i, "data-th": l.thread }, gE);
    });
    M.titles.forEach((t) => {
      const p = pos[t.id]; if (!p) return;
      const g = svgEl("g", { class: `node ph${t.phase} ${t.status !== "released" ? "soon" : ""}`, transform: `translate(${p.x},${p.y})`, tabindex: 0, role: "button", "data-node": t.id, "aria-label": t.title + ", " + t.year }, gN);
      svgEl("rect", { width: NW, height: NH, rx: 7 }, g);
      const tx = svgEl("text", { x: NW / 2, y: NH / 2 - 2, "text-anchor": "middle" }, g); tx.textContent = short(t);
      const yr = svgEl("text", { x: NW / 2, y: NH / 2 + 11, "text-anchor": "middle", class: "yr" }, g); yr.textContent = t.year + (t.status !== "released" ? " ·  soon" : "");
    });
    host.innerHTML = ""; host.appendChild(svg);
    svg.addEventListener("click", (e) => { const n = e.target.closest("[data-node]"); if (n) select(n.dataset.node); else select(null); });
    svg.addEventListener("keydown", (e) => { const n = e.target.closest("[data-node]"); if (n && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(n.dataset.node); } });
    U.$("#threadChips").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return; const k = b.dataset.th; threadOn[k] = !threadOn[k];
      b.classList.toggle("on", threadOn[k]); b.setAttribute("aria-pressed", String(threadOn[k])); applyThreads(); if (active) select(active);
    });
    U.$("#mapJump").addEventListener("change", (e) => { if (e.target.value) { select(e.target.value, true); } });
    applyThreads();
    if (active) select(active);
  }
  function applyThreads() { U.$$(".map-svg .edge").forEach((p) => p.classList.toggle("off", !threadOn[p.dataset.th])); }
  function select(id, scroll) {
    active = id;
    const svg = U.$(".map-svg"); if (!svg) return;
    svg.classList.toggle("focus", !!id);
    U.$$(".node", svg).forEach((n) => n.classList.remove("on", "near"));
    U.$$(".edge", svg).forEach((p) => p.classList.remove("on"));
    const panel = U.$("#mapPanel");
    if (!id) { panel.innerHTML = `<p class="muted">Pick a title on the map to see how it connects.</p>`; return; }
    Sfx.play("tick");
    const t = U.title(id);
    const rel = M.links.map((l, i) => ({ l, i })).filter(({ l }) => (l.from === id || l.to === id) && threadOn[l.thread]);
    U.$(`[data-node="${id}"]`, svg).classList.add("on");
    rel.forEach(({ l, i }) => { U.$(`.edge[data-i="${i}"]`, svg).classList.add("on"); const o = l.from === id ? l.to : l.from; const n = U.$(`[data-node="${o}"]`, svg); if (n) n.classList.add("near"); });
    if (scroll) { const sc = U.$("#mapScroll"), p = layout.pos[id]; sc.scrollTo({ left: Math.max(0, p.x - sc.clientWidth / 2 + NW / 2), behavior: "smooth" }); }
    U.$("#mapJump").value = id;
    panel.innerHTML = `<p class="kicker">Phase ${t.phase} · ${t.year}</p><h3>${U.esc(t.title)}</h3>
      ${rel.length ? `<ul class="why-list">${rel.map(({ l }) => { const o = U.title(l.from === id ? l.to : l.from), th = M.threads[l.thread];
        return `<li style="--th:${th.colour}"><span class="th-dot"></span><div><b>${l.from === id ? "Leads to" : "Follows"} <button class="link" data-jump="${o.id}">${U.esc(o.title)}</button></b> <small>${th.label}</small><br>${U.esc(l.why)}</div></li>`; }).join("")}</ul>`
        : `<p class="muted">No links shown for this title with the current thread filters.</p>`}
      <button class="btn btn-ghost small" data-title="${t.id}">Open title file</button>`;
    U.$$("[data-jump]", panel).forEach((b) => b.addEventListener("click", () => select(b.dataset.jump, true)));
  }

  function stonesView() {
    return `<p class="intro">Where each Infinity Stone shows up, in release order. ${U.esc(M.stonesExtra)}</p><div class="stones">${M.stones.map((s) => `
      <article class="stone-row" style="--sc:${s.colour}">
        <div class="gem" aria-hidden="true"></div>
        <div class="stone-info"><h3>${s.name}</h3><p class="muted">${U.esc(s.vessel)}</p><p>${U.esc(s.note)}</p>
        <div class="chip-row">${s.seen.slice().sort((a, b) => U.title(a).order - U.title(b).order).map(U.titleChip).join("")}</div></div>
      </article>`).join("")}</div>`;
  }
  function creditsView() {
    return `<p class="intro">What each post-credits or mid-credits scene teased, and the title that paid it off. The scenes are hidden as spoilers.</p><div class="credits">${M.postCredits.map((p) => {
      const t = U.title(p.title), s = p.setup && U.title(p.setup);
      return `<article class="credit ph${t.phase}"><header><button class="link" data-title="${t.id}">${U.esc(t.title)}</button><small>${t.year}</small></header>
        ${U.spoiler(p.tease)}
        <p class="setup">${s ? `Pays off in <button class="link" data-title="${s.id}">${U.esc(s.title)}</button>${s.status !== "released" ? " " + U.statusChip(s) : ""}` : `<span class="muted">Pay-off: not yet, or a stand-alone gag</span>`}</p></article>`;
    }).join("")}</div>`;
  }
  function multiverseView() {
    return `<p class="intro">A plain-English guide to how the Multiverse Saga works.</p><div class="mv-grid">${M.multiverse.map((m, i) => `<article class="mv panel"><span class="mv-n">${String(i + 1).padStart(2, "0")}</span><h3>${U.esc(m.h)}</h3><p>${U.esc(m.p)}</p></article>`).join("")}</div>`;
  }
  function init() {
    layout = computeLayout();
    const body = U.$("#connBody");
    const views = { map: mapView, stones: stonesView, credits: creditsView, multiverse: multiverseView };
    U.tabs(U.$("#connTabs"), (tab) => { body.innerHTML = views[tab](); if (tab === "map") drawMap(); });
    body.innerHTML = mapView(); drawMap();
  }
  global.Connections = { init, select };
})(window);
