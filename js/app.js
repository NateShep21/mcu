/* Router + boot. Hash routes: #home #roster #phases #connections #eggs[?title=id] #bts[?title=id] #games */
(function (global) {
  const U = global.U;
  const VIEWS = ["home", "roster", "phases", "connections", "eggs", "bts", "games"];
  const inited = {};
  const INIT = { home: () => Home.init(), roster: () => Roster.init(), phases: () => Phases.init(), connections: () => Connections.init(), eggs: () => Eggs.init(), bts: () => Backstage.init(),
    games: () => { MatchUp.init(); Trivia.init(); } };
  let gameTabs = null;

  function route() {
    const raw = (location.hash || "#home").slice(1);
    const [name, qs] = raw.split("?");
    const view = VIEWS.includes(name) ? name : "home";
    U.closeModal();
    if (!inited[view]) { inited[view] = true; INIT[view](); }
    VIEWS.forEach((v) => { const el = U.$("#view-" + v); el.hidden = v !== view; });
    U.$$("[data-nav]").forEach((a) => { if (a.dataset.nav === view) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    document.body.dataset.view = view;
    closeNav();
    if (view === "eggs" && qs) { const p = new URLSearchParams(qs); Eggs.setTitle(p.get("title")); }
    if (view === "bts" && qs) { const p = new URLSearchParams(qs); Backstage.setTitle(p.get("title")); }
    global.scrollTo(0, 0);
    const h = U.$("#view-" + view + " h1"); if (h && document.activeElement && document.activeElement !== document.body) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
  function closeNav() { document.body.classList.remove("nav-open"); U.$("#navToggle").setAttribute("aria-expanded", "false"); }

  function boot() {
    U.$("#navToggle").addEventListener("click", () => { const open = !document.body.classList.contains("nav-open"); document.body.classList.toggle("nav-open", open); U.$("#navToggle").setAttribute("aria-expanded", String(open)); });
    const sb = U.$("#soundBtn");
    const syncSound = () => { sb.setAttribute("aria-pressed", String(Sfx.enabled)); sb.setAttribute("aria-label", Sfx.enabled ? "Sound on" : "Sound off"); sb.classList.toggle("muted-snd", !Sfx.enabled); };
    sb.addEventListener("click", () => { Sfx.set(!Sfx.enabled); syncSound(); U.toast(Sfx.enabled ? "Sound on" : "Sound off"); Sfx.play("tick"); });
    syncSound();
    gameTabs = U.tabs(U.$("#gameTabs"), (tab) => {
      U.$("#gamePanelMatch").hidden = tab !== "match"; U.$("#gamePanelTrivia").hidden = tab !== "trivia";
    });
    Secret.init();
    global.addEventListener("hashchange", route);
    route();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})(window);
