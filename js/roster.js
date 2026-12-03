/* Heroes & Villains roster: search + filters + detail modal. */
(function (global) {
  const M = global.MCU, U = global.U;
  const state = { q: "", type: "", phase: "", team: "" };
  function init() {
    const types = [["", "All"], ["hero", "Heroes"], ["villain", "Villains"], ["anti", "Anti-heroes"]];
    U.$("#rosterType").innerHTML = types.map(([v, l]) => `<button class="chip${v === "" ? " on" : ""}" data-v="${v}" aria-pressed="${v === ""}">${l}</button>`).join("");
    U.$("#rosterPhase").insertAdjacentHTML("beforeend", M.phases.map((p) => `<option value="${p.n}">First seen: Phase ${p.n}</option>`).join(""));
    const teams = Array.from(new Set(M.characters.flatMap((c) => c.teams))).sort();
    U.$("#rosterTeam").insertAdjacentHTML("beforeend", teams.map((t) => `<option>${U.esc(t)}</option>`).join(""));
    U.$("#rosterType").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      U.$$("#rosterType .chip").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      state.type = b.dataset.v; render(); Sfx.play("tick");
    });
    U.$("#rosterSearch").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });
    U.$("#rosterPhase").addEventListener("change", (e) => { state.phase = e.target.value; render(); });
    U.$("#rosterTeam").addEventListener("change", (e) => { state.team = e.target.value; render(); });
    render();
  }
  function render() {
    const list = M.characters.filter((c) => {
      if (state.type && c.type !== state.type) return false;
      if (state.phase && String(U.phaseOf(c.first)) !== state.phase) return false;
      if (state.team && !c.teams.includes(state.team)) return false;
      if (state.q) { const hay = (c.name + " " + c.real + " " + c.powers + " " + c.affil + " " + (c.actor || "")).toLowerCase(); if (!hay.includes(state.q)) return false; }
      return true;
    });
    U.$("#rosterCount").textContent = `${list.length} of ${M.characters.length} files`;
    U.$("#rosterGrid").innerHTML = list.length ? list.map((c) => {
      const t = U.title(c.first);
      return `<button class="char-card t-${c.type}" data-char="${c.id}" aria-label="${U.esc(c.name)}, ${U.typeLabel[c.type]}">
        ${U.badge(c, 64)}
        <span class="cc-body"><span class="cc-name">${U.esc(c.name)}</span><span class="cc-real">${U.esc(c.real)}</span>
        <span class="cc-meta">${U.typePill(c.type)}<span class="cc-first">${U.esc(t.title)} · ${t.year}</span></span></span>
      </button>`;
    }).join("") : `<p class="empty">No files match. Try clearing a filter.</p>`;
  }
  global.Roster = { init };
})(window);
