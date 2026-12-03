/* Behind the Scenes: crew & studio directory built from js/data/bts.js, filterable by role, phase and project. */
(function (global) {
  const M = global.MCU, U = global.U;
  const ROLES = [["", "All roles"], ["costume", "Costume designers"], ["vfx", "VFX studios"], ["previs", "Previs studios"], ["vfxSup", "VFX supervisors"],
    ["production", "Production designers"], ["dp", "Cinematographers"], ["composer", "Composers"], ["director", "Directors"]];
  const ROLE_ONE = { costume: "Costume design", vfx: "VFX studio", previs: "Previs", vfxSup: "VFX supervisor", production: "Production design", dp: "Cinematography", composer: "Music", director: "Director" };
  // Same studio under different names across sources.
  const ALIAS = { "ILM": "Industrial Light & Magic", "Double Negative": "DNEG", "Weta Digital": "Wētā FX", "Wētā Digital": "Wētā FX", "RISE": "Rise FX", "Rise": "Rise FX",
    "Lola Visual Effects": "Lola VFX", "BUF Compagnie": "BUF", "MPC": "MPC (Moving Picture Company)", "MARZ": "MARZ (Monsters Aliens Robots Zombies)", "FOLKS": "Folks VFX" };
  const state = { q: "", role: "", phase: "", title: "" };
  let people = [];
  function build() {
    const map = {};
    M.titles.forEach((t) => {
      if (!t.crew) return;
      U.CREW.forEach(([k]) => {
        U.splitCrew(t.crew[k]).forEach((name) => {
          if (/^(and )?(\w+ )?others$/i.test(name)) return;
          const n = (k === "vfx" || k === "previs") ? (ALIAS[name] || name) : name;
          const key = k + "|" + n;
          (map[key] = map[key] || { name: n, role: k, titles: [] });
          if (!map[key].titles.includes(t.id)) map[key].titles.push(t.id);
        });
      });
    });
    people = Object.values(map).sort((a, b) => b.titles.length - a.titles.length || a.name.localeCompare(b.name));
  }
  function init() {
    build();
    const withCrew = M.titles.filter((t) => t.crew);
    U.$("#btsTitle").insertAdjacentHTML("beforeend", withCrew.map((t) => `<option value="${t.id}">${U.esc(t.title)} (${t.year})</option>`).join(""));
    U.$("#btsRole").innerHTML = ROLES.map(([v, l]) => `<button class="chip${v === "" ? " on" : ""}" data-v="${v}" aria-pressed="${v === ""}">${l}</button>`).join("");
    U.$("#btsRole").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      U.$$("#btsRole .chip").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      state.role = b.dataset.v; render(); if (global.Sfx) Sfx.play("tick");
    });
    U.$("#btsSearch").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });
    U.$("#btsPhase").addEventListener("change", (e) => { state.phase = e.target.value; render(); });
    U.$("#btsTitle").addEventListener("change", (e) => { state.title = e.target.value; render(); });
    const nT = M.titles.filter((t) => U.btsCount(t)).length, nC = M.characters.filter((c) => U.btsCount(c)).length;
    const facts = M.titles.reduce((a, t) => a + U.btsCount(t), 0) + M.characters.reduce((a, c) => a + U.btsCount(c), 0);
    U.$("#btsStats").innerHTML = [[facts, "production notes"], [nT, "titles"], [nC, "characters"], [people.filter((p) => p.role === "costume").length, "costume designers"],
      [people.filter((p) => p.role === "vfx" || p.role === "previs").length, "VFX & previs studios"]].map(([n, l]) => `<div class="bstat"><b>${n}</b><span>${l}</span></div>`).join("");
    render();
  }
  function setTitle(id) { state.title = U.title(id) ? id : ""; U.$("#btsTitle").value = state.title; render(); }
  function render() {
    const inPhase = (id) => !state.phase || String(U.title(id).phase) === state.phase;
    const list = people.filter((p) => (!state.role || p.role === state.role)
      && (!state.title || p.titles.includes(state.title))
      && p.titles.some(inPhase)
      && (!state.q || (p.name + " " + p.titles.map((id) => U.title(id).title).join(" ")).toLowerCase().includes(state.q)));
    const t = state.title && U.title(state.title);
    U.$("#btsProject").innerHTML = t ? `<article class="bts-file ph${t.phase}">
        <p class="kicker">Phase ${t.phase} · ${U.titleType[t.type]} · ${t.year}</p>
        <h2 class="section-title small"><button class="link" data-title="${t.id}">${U.esc(t.title)}</button></h2>
        ${U.btsBlock(t, { open: true })}
      </article>` : "";
    U.$("#btsCount").textContent = `${list.length} of ${people.length} crew & studio credits`;
    U.$("#btsGrid").innerHTML = list.length ? list.map((p) => {
      const ids = p.titles.filter(inPhase);
      return `<article class="crew-card r-${p.role}">
        <header><h3>${U.esc(p.name)}</h3><span class="crew-role">${ROLE_ONE[p.role]}</span></header>
        <p class="muted small">${p.titles.length} MCU project${p.titles.length > 1 ? "s" : ""}${ids.length < p.titles.length ? ` · ${ids.length} in Phase ${state.phase}` : ""}</p>
        <div class="chip-row">${ids.map(U.titleChip).join("")}</div>
      </article>`;
    }).join("") : `<p class="empty">No crew found. Try a different filter.</p>`;
  }
  global.Backstage = { init, setTitle };
})(window);
