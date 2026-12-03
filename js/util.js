/* Shared helpers: DOM, lookups, generated monogram badges, modal, toast. */
(function (global) {
  const M = global.MCU;
  const U = {};

  U.$ = (sel, root) => (root || document).querySelector(sel);
  U.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  U.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---- lookups ----
  U.titleById = {}; M.titles.forEach((t, i) => { t.order = i; t.status = t.status || "released"; U.titleById[t.id] = t; });
  U.charById = {}; M.characters.forEach((c) => { U.charById[c.id] = c; });
  U.title = (id) => U.titleById[id];
  U.char = (id) => U.charById[id];
  U.phaseOf = (id) => (U.titleById[id] ? U.titleById[id].phase : null);
  U.typeLabel = { hero: "Hero", villain: "Villain", anti: "Anti-hero" };
  U.titleType = { film: "Film", series: "Series", special: "Special" };

  // ---- behind-the-scenes (js/data/bts.js) merged onto titles and characters ----
  const BT = M.btsTitles || {}, BC = M.btsChars || {};
  const btsOf = (b) => ({ costume: b.costume || [], vfx: b.vfx || [], prod: b.prod || [] });
  M.titles.forEach((t) => { const b = BT[t.id]; if (b) { t.crew = b.crew || {}; t.bts = btsOf(b); t.btsSrc = b.src || []; } });
  M.characters.forEach((c) => { const b = BC[c.id]; if (b) { c.bts = btsOf(b); c.btsSrc = b.src || []; } });
  U.CREW = [["director", "Director"], ["costume", "Costume design"], ["production", "Production design"], ["dp", "Cinematography"],
    ["composer", "Music"], ["vfxSup", "VFX supervisor"], ["vfx", "VFX vendors"], ["previs", "Previs"]];
  U.btsCount = (x) => (x && x.bts ? x.bts.costume.length + x.bts.vfx.length + x.bts.prod.length : 0);
  // "A, B and others" -> ["A","B"]; keeps duos like "Anthony and Joe Russo" or "Bert & Bertie" together.
  U.splitCrew = function (s) {
    const out = [];
    String(s || "").replace(/CGCG, Inc\./g, "CGCG Inc.").replace(/\s*and (?:\w+ )?others$/i, "").split(/,\s*|;\s*(?:songs by\s*)?/).forEach((part) => {
      part = part.replace(/\s*\([^)]*\)/g, "").trim(); if (!part) return;
      const m = part.match(/^(.+?) and (.+)$/);
      if (m && /\s/.test(m[1])) { out.push(m[1].trim(), m[2].trim()); } else out.push(part);
    });
    return out;
  };
  const srcLabel = (u) => {
    const wd = u.match(/wikidata\.org\/wiki\/(Q\d+)/); if (wd) return "Wikidata " + wd[1];
    try { return decodeURIComponent(u.split("/wiki/")[1] || u).replace(/_/g, " "); } catch (e) { return u; }
  };
  let btsOpen = false; try { btsOpen = localStorage.getItem("mcu-bts-open") === "1"; } catch (e) { /* private mode */ }
  document.addEventListener("toggle", (e) => {
    if (!e.target.classList || !e.target.classList.contains("bts") || e.target.dataset.sticky === "0") return;
    btsOpen = e.target.open; try { localStorage.setItem("mcu-bts-open", btsOpen ? "1" : "0"); } catch (err) { /* ignore */ }
  }, true);
  U.btsBlock = function (x, opts) {
    opts = opts || {};
    if (!x || !x.bts) return "";
    const n = U.btsCount(x);
    const list = (arr) => `<ul class="bts-list">${arr.map((f) => `<li>${U.esc(f)}</li>`).join("")}</ul>`;
    const crew = x.crew ? U.CREW.filter(([k]) => x.crew[k]).map(([k, l]) => `<dt>${l}</dt><dd>${U.esc(x.crew[k])}</dd>`).join("") : "";
    const sec = (cls, label, arr) => arr.length ? `<h4 class="bts-h ${cls}">${label}</h4>${list(arr)}` : "";
    const open = opts.open != null ? opts.open : btsOpen;
    return `<details class="bts"${open ? " open" : ""}${opts.open != null ? ' data-sticky="0"' : ""}>
      <summary><span class="bts-sum">Behind the scenes</span><small>${n ? n + " production note" + (n > 1 ? "s" : "") : "crew file"}</small></summary>
      <div class="bts-body">
        ${crew ? `<h4 class="bts-h crew">Crew</h4><dl class="facts bts-crew">${crew}</dl>` : ""}
        ${sec("cos", "Costume design", x.bts.costume)}
        ${sec("vfx", "Previs &amp; VFX", x.bts.vfx)}
        ${sec("prod", "Production notes", x.bts.prod)}
        ${n ? "" : `<p class="muted small">No verified production notes yet.</p>`}
        ${x.btsSrc && x.btsSrc.length ? `<p class="bts-src">Sources: ${x.btsSrc.map((u) => `<a href="${U.esc(u)}" target="_blank" rel="noopener">${U.esc(srcLabel(u))}</a>`).join(" · ")}</p>` : ""}
      </div>
    </details>`;
  };
  U.statusLabel = { check: "check release status", upcoming: "unreleased" };

  // ---- deterministic colour per id ----
  U.hash = function (s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  U.colourFor = function (id) {
    const h = U.hash(id);
    return { h: h % 360, s: 55 + (h >> 9) % 30, l: 38 + (h >> 15) % 14 };
  };
  U.hsl = (c, dl) => `hsl(${c.h} ${c.s}% ${Math.max(5, Math.min(92, c.l + (dl || 0)))}%)`;
  U.initials = function (c) {
    const words = c.name.replace(/\(.*?\)/g, "").replace(/^The\s+/i, "").split(/[\s\-\/]+/).filter(Boolean);
    let ini = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
    return ini.toUpperCase();
  };

  // Generated emblem: hero = hexagon shield, villain = spiked star, anti = split chevron shield.
  let badgeSeq = 0; // unique gradient ids: a url(#id) pointing into a hidden view would not paint
  U.badge = function (c, size) {
    size = size || 64;
    const col = U.colourFor(c.id), id = "g" + U.hash(c.id).toString(36) + "_" + (++badgeSeq);
    const rim = c.type === "hero" ? "#e8b130" : c.type === "villain" ? "#ff3b4e" : "#b48cff";
    let shape;
    if (c.type === "hero") shape = '<polygon points="50,4 91,27 91,73 50,96 9,73 9,27"/>';
    else if (c.type === "villain") {
      let p = []; for (let i = 0; i < 16; i++) { const a = (Math.PI * 2 * i) / 16 - Math.PI / 2, r = i % 2 ? 36 : 47; p.push((50 + Math.cos(a) * r).toFixed(1) + "," + (50 + Math.sin(a) * r).toFixed(1)); }
      shape = `<polygon points="${p.join(" ")}"/>`;
    } else shape = '<path d="M50 4 L90 18 L86 62 Q80 84 50 96 Q20 84 14 62 L10 18 Z"/>';
    const stripe = c.type === "anti" ? `<path d="M50 4 L90 18 L86 62 Q80 84 50 96 Z" fill="rgba(0,0,0,.28)"/>` : "";
    const n = U.hash(c.id + "x") % 3;
    const deco = n === 0 ? '<circle cx="50" cy="50" r="27" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2"/>'
      : n === 1 ? '<path d="M22 64 L78 64" stroke="rgba(255,255,255,.22)" stroke-width="3"/>'
      : '<path d="M50 20 L50 30 M50 70 L50 80" stroke="rgba(255,255,255,.25)" stroke-width="3"/>';
    return `<svg class="badge" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${U.esc(c.name)} emblem">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${U.hsl(col, 14)}"/><stop offset="1" stop-color="${U.hsl(col, -16)}"/></linearGradient></defs>
      <g fill="url(#${id})" stroke="${rim}" stroke-width="4" stroke-linejoin="round">${shape}</g>${stripe}${deco}
      <text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-family="Oswald, Impact, sans-serif" font-weight="700" font-size="34" fill="#fff" letter-spacing="1">${U.esc(U.initials(c))}</text>
    </svg>`;
  };

  U.typePill = (t) => `<span class="pill pill-${t}">${U.typeLabel[t]}</span>`;
  U.statusChip = (t) => (t.status && t.status !== "released") ? `<span class="status-chip ${t.status}">${U.statusLabel[t.status]}${t.due ? " · due " + U.esc(t.due) : ""}</span>` : "";
  U.titleChip = (id) => { const t = U.title(id); return t ? `<button class="title-chip ph${t.phase}" data-title="${t.id}">${U.esc(t.title)} <small>${t.year}</small></button>` : ""; };

  // ---- spoilers ----
  U.spoiler = (text) => `<div class="spoiler" data-spoiler><button class="spoiler-btn" aria-expanded="false">Spoiler: tap to reveal</button><div class="spoiler-text" hidden>${U.esc(text)}</div></div>`;
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".spoiler-btn");
    if (!b) return;
    const box = b.parentElement, txt = box.querySelector(".spoiler-text");
    const open = txt.hidden;
    txt.hidden = !open; b.setAttribute("aria-expanded", String(open));
    b.textContent = open ? "Hide spoiler" : "Spoiler: tap to reveal";
    box.classList.toggle("open", open);
  });

  // ---- modal ----
  let lastFocus = null;
  U.openModal = function (html) {
    const m = U.$("#modal");
    lastFocus = document.activeElement;
    U.$("#modalBody").innerHTML = html;
    m.hidden = false;
    document.body.classList.add("modal-open");
    const card = U.$(".modal-card", m); card.scrollTop = 0;
    setTimeout(() => (U.$(".modal-close", m) || card).focus(), 10);
    global.Sfx && Sfx.play("open");
  };
  U.closeModal = function () {
    const m = U.$("#modal");
    if (m.hidden) return;
    m.hidden = true; document.body.classList.remove("modal-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) U.closeModal();
    const tc = e.target.closest("[data-title]");
    if (tc && !tc.closest(".map-svg")) { e.preventDefault(); U.showTitle(tc.dataset.title); }
    const cc = e.target.closest("[data-char]");
    if (cc) { e.preventDefault(); U.showChar(cc.dataset.char); }
  });
  document.addEventListener("keydown", (e) => {
    const m = U.$("#modal");
    if (m.hidden) return;
    if (e.key === "Escape") { U.closeModal(); return; }
    if (e.key === "Tab") { // focus trap
      const f = U.$$('button, [href], input, select, [tabindex]:not([tabindex="-1"])', m).filter((x) => !x.hidden && x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  U.showChar = function (id) {
    const c = U.char(id); if (!c) return;
    const t = U.title(c.first);
    const col = U.colourFor(c.id);
    U.openModal(`
      <div class="dossier" style="--accent:${U.hsl(col, 10)}">
        <div class="dossier-head">
          ${U.badge(c, 104)}
          <div>
            <p class="kicker">File #${String(M.characters.indexOf(c) + 1).padStart(3, "0")} · ${U.typeLabel[c.type]}</p>
            <h2 id="modalTitle">${U.esc(c.name)}</h2>
            <p class="real">Real name: <b>${U.esc(c.real)}</b>${c.actor ? `<br>Played by: <b>${U.esc(c.actor)}</b>` : ""}</p>
            <div class="pills">${U.typePill(c.type)}${c.teams.map((x) => `<span class="pill">${U.esc(x)}</span>`).join("")}</div>
          </div>
        </div>
        <dl class="facts">
          <dt>First appearance</dt><dd>${t ? `<button class="link" data-title="${t.id}">${U.esc(t.title)}</button> (${t.year}, Phase ${t.phase})` : "—"}</dd>
          <dt>Powers &amp; abilities</dt><dd>${U.esc(c.powers)}</dd>
          <dt>Affiliation</dt><dd>${U.esc(c.affil)}</dd>
        </dl>
        <p class="bio">${U.esc(c.bio)}</p>
        ${c.actorNote ? `<p class="note">${U.esc(c.actorNote)}</p>` : ""}
        <h3 class="mini-title">Key appearances</h3>
        <div class="chip-row">${c.apps.map(U.titleChip).join("")}</div>
        <h3 class="mini-title">Notable fate</h3>
        ${U.spoiler(c.fate)}
        ${U.btsBlock(c)}
      </div>`);
  };

  U.showTitle = function (id) {
    const t = U.title(id); if (!t) return;
    const debuts = M.characters.filter((c) => c.first === id);
    const appear = M.characters.filter((c) => c.apps.includes(id) && c.first !== id);
    const links = M.links.filter((l) => l.from === id || l.to === id);
    const eggs = M.eggs.filter((e) => e.title === id);
    const pc = M.postCredits.find((p) => p.title === id);
    const charBtn = (c) => `<button class="char-mini" data-char="${c.id}">${U.badge(c, 30)}<span>${U.esc(c.name)}</span></button>`;
    U.openModal(`
      <div class="title-file ph${t.phase}">
        <p class="kicker">Phase ${t.phase} · ${U.titleType[t.type]} · ${U.esc(t.released)}</p>
        <h2 id="modalTitle">${U.esc(t.title)}</h2>
        ${U.statusChip(t)}
        ${t.actor ? `<p class="real">${t.lead ? "Lead" : "Top-billed"}: <b>${U.esc(t.actor)}</b> as ${U.esc(t.as)}</p>` : ""}
        <p class="bio">${U.esc(t.synopsis)}</p>
        ${t.note ? `<p class="note">${U.esc(t.note)}</p>` : ""}
        ${t.universe ? `<p class="note">Set in ${U.esc(t.universe)}, an alternate universe.</p>` : ""}
        ${debuts.length ? `<h3 class="mini-title">Debuts</h3><div class="char-row">${debuts.map(charBtn).join("")}</div>` : ""}
        ${appear.length ? `<h3 class="mini-title">Also featuring</h3><div class="char-row">${appear.map(charBtn).join("")}</div>` : ""}
        ${links.length ? `<h3 class="mini-title">Connections</h3><ul class="why-list">${links.map((l) => {
          const other = U.title(l.from === id ? l.to : l.from); const th = M.threads[l.thread];
          return `<li style="--th:${th.colour}"><span class="th-dot"></span><div><b>${l.from === id ? "→" : "←"} <button class="link" data-title="${other.id}">${U.esc(other.title)}</button></b> <small>${th.label}</small><br>${U.esc(l.why)}</div></li>`;
        }).join("")}</ul>` : ""}
        ${pc ? `<h3 class="mini-title">Post-credits</h3>${U.spoiler(pc.tease)}` : ""}
        ${U.btsBlock(t)}
        <p class="modal-links">${eggs.length ? `<a class="btn btn-ghost small" href="#eggs?title=${t.id}" data-close>${eggs.length} Easter egg${eggs.length > 1 ? "s" : ""} in this title →</a> ` : ""}${t.crew ? `<a class="btn btn-ghost small" href="#bts?title=${t.id}" data-close>Crew directory →</a>` : ""}</p>
      </div>`);
  };

  // ---- toast ----
  let toastT = 0;
  U.toast = function (msg) {
    const t = U.$("#toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600);
  };

  U.shuffle = function (a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  U.store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* blocked */ } }
  };

  U.tabs = function (root, onChange) {
    const btns = U.$$('[role="tab"]', root);
    function select(b, focus) {
      btns.forEach((x) => { x.setAttribute("aria-selected", String(x === b)); x.tabIndex = x === b ? 0 : -1; });
      if (focus) b.focus();
      onChange(b.dataset.tab);
    }
    btns.forEach((b, i) => {
      b.tabIndex = b.getAttribute("aria-selected") === "true" ? 0 : -1;
      b.addEventListener("click", () => { select(b); global.Sfx && Sfx.play("tick"); });
      b.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault(); const n = btns[(i + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length]; select(n, true);
        }
      });
    });
    return { select: (name) => { const b = btns.find((x) => x.dataset.tab === name); if (b) select(b); } };
  };

  global.U = U;
})(window);
