/* Hidden Easter egg: type "assemble" (or the Konami code), or tap the logo 5 times, to rally every hero badge. */
(function (global) {
  const M = global.MCU, U = global.U;
  const WORD = "assemble";
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let buf = "", kseq = [], taps = 0, tapT = 0, timers = [];
  function trigger() {
    const r = U.$("#rally"), stage = U.$("#rallyStage");
    if (!r.hidden) return;
    const heroes = M.characters.filter((c) => c.type === "hero");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    stage.innerHTML = heroes.map((c, i) => {
      const a = (i / heroes.length) * Math.PI * 2, from = Math.random() * Math.PI * 2;
      const ring = i % 2 ? 0.38 : 0.28;
      return `<div class="rb" style="--tx:${(Math.cos(a) * ring).toFixed(3)};--ty:${(Math.sin(a) * ring).toFixed(3)};--fx:${(Math.cos(from) * 140).toFixed(0)}vmax;--fy:${(Math.sin(from) * 140).toFixed(0)}vmax;--d:${reduce ? 0 : (i * 0.035).toFixed(2)}s">${U.badge(c, 44)}</div>`;
    }).join("");
    r.hidden = false; document.body.classList.add("modal-open");
    requestAnimationFrame(() => requestAnimationFrame(() => r.classList.add("go")));
    Sfx.play("rally");
    timers.push(setTimeout(() => r.classList.add("done"), reduce ? 0 : 1900));
    setTimeout(() => U.$("#rallyClose").focus(), 50);
  }
  function close() { const r = U.$("#rally"); r.classList.remove("go", "done"); r.hidden = true; document.body.classList.remove("modal-open"); timers.forEach(clearTimeout); timers = []; }
  function init() {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !U.$("#rally").hidden) { close(); return; }
      if (e.target.closest && e.target.closest("input, textarea, select")) return;
      kseq.push(e.key.length === 1 ? e.key.toLowerCase() : e.key); kseq = kseq.slice(-KONAMI.length);
      if (kseq.join() === KONAMI.join()) { kseq = []; trigger(); return; }
      if (e.key.length === 1) { buf = (buf + e.key.toLowerCase()).slice(-WORD.length); if (buf === WORD) { buf = ""; trigger(); } }
    });
    U.$("#brand").addEventListener("click", () => {
      const now = Date.now(); taps = now - tapT < 600 ? taps + 1 : 1; tapT = now;
      if (taps >= 5) { taps = 0; trigger(); }
    });
    U.$("#rallyClose").addEventListener("click", close);
  }
  global.Secret = { init, trigger, close };
})(window);
