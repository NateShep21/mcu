/* MCU Trivia: 10 random questions per run, ranks, best score. */
(function (global) {
  const M = global.MCU, U = global.U;
  const KEY = "mcu-nexus-trivia-best";
  let run = null;
  function rankFor(score) { let r = M.ranks[0]; M.ranks.forEach((x) => { if (score >= x.min) r = x; }); return r; }
  function intro() {
    const best = U.store.get(KEY, null);
    U.$("#trivia").innerHTML = `<div class="tv-intro"><p class="kicker">Knowledge assessment</p><h2>MCU Trivia</h2>
      <p>Ten random questions from a bank of ${M.trivia.length}. Score well to climb the ranks:</p>
      <ol class="ranks">${M.ranks.map((r) => `<li><b>${r.name}</b> <span class="muted">${r.min}+ correct</span></li>`).join("")}</ol>
      ${best != null ? `<p class="muted">Best so far: ${best}/10 (${rankFor(best).name})</p>` : ""}
      <button class="btn btn-red big" id="tvStart">Begin assessment</button></div>`;
    U.$("#tvStart").addEventListener("click", start);
  }
  function start() {
    run = { qs: U.shuffle(M.trivia).slice(0, 10).map((q) => { const order = U.shuffle(q.a.map((_, i) => i)); return { q: q.q, a: order.map((i) => q.a[i]), c: order.indexOf(q.c), fact: q.fact }; }), i: 0, score: 0 };
    Sfx.play("open"); show();
  }
  function show() {
    const q = run.qs[run.i];
    U.$("#trivia").innerHTML = `<div class="tv-q"><div class="tv-progress" aria-hidden="true"><i style="width:${(run.i / 10) * 100}%"></i></div>
      <p class="kicker">Question ${run.i + 1} of 10 · Score ${run.score}</p><h2 id="tvQ">${U.esc(q.q)}</h2>
      <div class="tv-answers" role="group" aria-labelledby="tvQ">${q.a.map((a, i) => `<button class="tv-a" data-i="${i}"><span>${"ABCD"[i]}</span>${U.esc(a)}</button>`).join("")}</div>
      <div class="tv-feedback" id="tvFb" aria-live="polite"></div></div>`;
    U.$$(".tv-a").forEach((b) => b.addEventListener("click", () => answer(+b.dataset.i)));
    const first = U.$(".tv-a"); if (first && document.activeElement && document.activeElement.closest("#trivia")) first.focus();
  }
  function answer(i) {
    const q = run.qs[run.i]; const ok = i === q.c;
    if (ok) run.score++;
    U.$$(".tv-a").forEach((b, j) => { b.disabled = true; if (j === q.c) b.classList.add("right"); else if (j === i) b.classList.add("wrong"); });
    Sfx.play(ok ? "right" : "wrong");
    U.$("#tvFb").innerHTML = `<p class="${ok ? "ok" : "bad"}"><b>${ok ? "Correct!" : "Not quite."}</b> ${U.esc(q.fact)}</p><button class="btn btn-red" id="tvNext">${run.i === 9 ? "See my rank" : "Next question"}</button>`;
    U.$("#tvNext").addEventListener("click", () => { run.i++; if (run.i >= 10) end(); else show(); });
    U.$("#tvNext").focus();
  }
  function end() {
    const r = rankFor(run.score); const best = U.store.get(KEY, null);
    const isBest = best == null || run.score > best; if (isBest) U.store.set(KEY, run.score);
    Sfx.play(run.score >= 7 ? "surge" : "over");
    U.$("#trivia").innerHTML = `<div class="tv-end"><p class="kicker">Assessment complete</p><p class="big-score">${run.score}/10</p>
      <h2 class="rank-name">${r.name}</h2><p>${r.line}</p>${isBest ? `<p class="ok">New personal best!</p>` : `<p class="muted">Best: ${best}/10</p>`}
      <button class="btn btn-red big" id="tvAgain">New 10 questions</button></div>`;
    U.$("#tvAgain").addEventListener("click", start); U.$("#tvAgain").focus();
  }
  global.Trivia = { init: intro };
})(window);
