/* Home: stats computed from data, quick nav, featured file. */
(function (global) {
  const M = global.MCU, U = global.U;
  function init() {
    const released = M.titles.filter((t) => t.status === "released");
    const films = released.filter((t) => t.type === "film").length;
    const shows = released.filter((t) => t.type !== "film").length;
    const stats = [
      [films, "Films released"], [shows, "Series & specials"], [M.characters.length, "Character files"],
      [M.eggs.length, "Easter eggs"], [M.links.length, "Connections"], [6, "Phases"]
    ];
    U.$("#homeStats").innerHTML = stats.map(([n, l]) => `<div class="stat"><b data-count="${n}">0</b><span>${l}</span></div>`).join("");
    U.$$("#homeStats b").forEach((b) => {
      const n = +b.dataset.count, t0 = performance.now();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { b.textContent = n; return; }
      (function step(t) { const k = Math.min(1, (t - t0) / 900); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    });
    const cards = [
      ["roster", "Heroes & Villains", `${M.characters.length} dossiers with powers, fates and first appearances`, "#c8102e"],
      ["phases", "Phases", "Phases 1 to 6 in release and in-universe order", "#e8b130"],
      ["connections", "Connections", "Map of the threads, Infinity Stones and post-credits scenes", "#4fa3ff"],
      ["eggs", "Easter Eggs", `${M.eggs.length} cameos, props and comic nods`, "#27d07b"],
      ["bts", "Behind the Scenes", "Costume design, previs, VFX studios and crew for every project", "#ff8a3d"],
      ["games", "Actor Match-Up", `Match films to lead actors and actors to characters, plus a ${M.trivia.length}-question trivia bank`, "#b48cff"]
    ];
    U.$("#homeCards").innerHTML = cards.map(([h, t, d, c]) => `<a class="nav-card" href="#${h}" style="--c:${c}"><span class="nc-title">${t}</span><span class="nc-desc">${d}</span><span class="nc-arrow" aria-hidden="true">→</span></a>`).join("");
    const orbit = U.$("#stoneOrbit");
    M.stones.forEach((s, i) => { const d = document.createElement("i"); d.style.setProperty("--c", s.colour); d.style.setProperty("--i", i); orbit.appendChild(d); });
    featured();
  }
  function featured() {
    const pool = M.characters;
    const c = pool[Math.floor(Math.random() * pool.length)];
    const t = U.title(c.first);
    U.$("#featured").innerHTML = `<button class="feat" data-char="${c.id}">${U.badge(c, 84)}<div><h3>${U.esc(c.name)}</h3><p class="muted">${U.esc(c.real)} · first seen in ${U.esc(t.title)} (${t.year})</p><p>${U.esc(c.bio)}</p><span class="link">Open file →</span></div></button>`;
  }
  global.Home = { init };
})(window);
