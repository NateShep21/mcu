/* Phases view: by phase, release order, in-universe order. */
(function (global) {
  const M = global.MCU, U = global.U;
  function card(t, idx) {
    return `<button class="title-card ph${t.phase}${t.status !== "released" ? " is-" + t.status : ""}" data-title="${t.id}">
      <span class="tc-top">${idx != null ? `<span class="tc-idx">${idx}</span>` : ""}<span class="pill type-${t.type}">${U.titleType[t.type]}</span><span class="tc-year">${U.esc(t.released)}</span></span>
      <span class="tc-title">${U.esc(t.title)}</span>
      ${U.statusChip(t)}
      <span class="tc-syn">${U.esc(t.synopsis)}</span>
      ${t.note ? `<span class="tc-note">${U.esc(t.note)}</span>` : ""}
    </button>`;
  }
  function byPhase() {
    let html = "", saga = "";
    M.phases.forEach((p) => {
      if (p.saga !== saga) { saga = p.saga; html += `<h2 class="saga-title">${saga} <small>${saga === "Infinity Saga" ? "Phases 1–3" : "Phases 4–6"}</small></h2>`; }
      const ts = M.titles.filter((t) => t.phase === p.n);
      const films = ts.filter((t) => t.type === "film").length;
      html += `<section class="phase-block" style="--pc:${p.colour}" aria-labelledby="ph${p.n}">
        <header class="phase-head"><span class="phase-num">${p.n}</span><div><h3 id="ph${p.n}">${p.name}</h3><p>${p.tag} · ${p.years} · ${films} films, ${ts.length - films} series/specials</p></div></header>
        <div class="title-grid">${ts.map((t) => card(t)).join("")}</div></section>`;
    });
    return html;
  }
  function release() {
    return `<p class="intro">Every title in the order it came out. Films and Disney+ series are mixed together.</p><div class="title-grid list">${M.titles.map((t, i) => card(t, i + 1)).join("")}</div>`;
  }
  function chrono() {
    const placed = M.titles.filter((t) => t.chrono != null).sort((a, b) => a.chrono - b.chrono);
    const rest = M.titles.filter((t) => t.chrono == null);
    return `<p class="intro">The story in the order events happen in-universe. This is the best-known order, based on Marvel's own timeline guidance, and fans still argue over a few spots. Loki and the TVA exist outside time. What If...? and Earth-828 are alternate universes, so they're not ranked.</p>
      <div class="title-grid list">${placed.map((t, i) => card(t, i + 1)).join("")}</div>
      <h3 class="mini-title">Not placed (alternate universes, anthologies or upcoming)</h3><div class="title-grid list">${rest.map((t) => card(t)).join("")}</div>`;
  }
  function init() {
    const body = U.$("#phasesBody");
    const views = { phase: byPhase, release, chrono };
    U.tabs(U.$("#phaseTabs"), (tab) => { body.innerHTML = views[tab](); });
    body.innerHTML = byPhase();
  }
  global.Phases = { init };
})(window);
