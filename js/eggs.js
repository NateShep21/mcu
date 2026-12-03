/* Easter egg database. */
(function (global) {
  const M = global.MCU, U = global.U;
  const state = { q: "", title: "", type: "", spoil: false };
  const TYPES = { cameo: "Cameo", "post-credit": "Post-credit", comic: "Comic reference", prop: "Prop", reference: "Reference" };
  function init() {
    const ids = Array.from(new Set(M.eggs.map((e) => e.title))).sort((a, b) => U.title(a).order - U.title(b).order);
    U.$("#eggTitle").insertAdjacentHTML("beforeend", ids.map((id) => `<option value="${id}">${U.esc(U.title(id).title)}</option>`).join(""));
    U.$("#eggType").innerHTML = [["", "All"]].concat(Object.entries(TYPES)).map(([v, l]) => `<button class="chip${v === "" ? " on" : ""}" data-v="${v}" aria-pressed="${v === ""}">${l}</button>`).join("");
    U.$("#eggType").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      U.$$("#eggType .chip").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      state.type = b.dataset.v; render(); Sfx.play("tick");
    });
    U.$("#eggSearch").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });
    U.$("#eggTitle").addEventListener("change", (e) => { state.title = e.target.value; render(); });
    U.$("#eggSpoilers").addEventListener("change", (e) => { state.spoil = e.target.checked; render(); });
    render();
  }
  function setTitle(id) { state.title = id || ""; U.$("#eggTitle").value = state.title; render(); }
  function render() {
    const list = M.eggs.filter((e) => (!state.title || e.title === state.title) && (!state.type || e.type === state.type)
      && (!state.q || (e.head + " " + e.text + " " + U.title(e.title).title).toLowerCase().includes(state.q)));
    U.$("#eggCount").textContent = `${list.length} of ${M.eggs.length} Easter eggs`;
    U.$("#eggGrid").innerHTML = list.length ? list.map((e) => {
      const t = U.title(e.title);
      return `<article class="egg ph${t.phase}">
        <header><button class="link egg-film" data-title="${t.id}">${U.esc(t.title)}</button><span class="egg-type t-${e.type}">${TYPES[e.type]}</span></header>
        <h3>${e.spoiler && !state.spoil ? "Spoiler-tagged egg" : U.esc(e.head)}</h3>
        ${e.spoiler && !state.spoil ? U.spoiler(e.head + ": " + e.text) : `<p>${U.esc(e.text)}</p>`}
      </article>`;
    }).join("") : `<p class="empty">No eggs found. Try a different filter.</p>`;
  }
  global.Eggs = { init, setTitle };
})(window);
