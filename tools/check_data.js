#!/usr/bin/env node
/* Data sanity check: node tools/check_data.js */
global.window = {};
const path = require("path");
["titles", "characters", "connections", "eggs", "trivia"].forEach((f) => require(path.join(__dirname, "..", "js", "data", f + ".js")));
const M = window.MCU; let errors = 0;
const err = (m) => { errors++; console.log("ERROR:", m); };
const dupes = (arr, label) => { const s = new Set(); arr.forEach((x) => { if (s.has(x)) err(`duplicate ${label} id: ${x}`); s.add(x); }); return s; };
const T = dupes(M.titles.map((t) => t.id), "title");
const C = dupes(M.characters.map((c) => c.id), "character");
dupes(M.eggs.map((e) => e.id), "egg");
M.titles.forEach((t) => { if (![1, 2, 3, 4, 5, 6].includes(t.phase)) err(`bad phase ${t.id}`); if (!t.synopsis) err(`no synopsis ${t.id}`); });
const chrono = M.titles.filter((t) => t.chrono != null).map((t) => t.chrono); if (new Set(chrono).size !== chrono.length) err("duplicate chrono positions");
M.characters.forEach((c) => {
  if (!T.has(c.first)) err(`${c.id} first appearance '${c.first}' missing`);
  if (!["hero", "villain", "anti"].includes(c.type)) err(`${c.id} bad type`);
  c.apps.forEach((a) => { if (!T.has(a)) err(`${c.id} app '${a}' missing`); });
  if (!c.apps.includes(c.first)) err(`${c.id} apps should include first appearance`);
  ["name", "real", "powers", "affil", "bio", "fate"].forEach((k) => { if (!c[k]) err(`${c.id} missing ${k}`); });
});
M.links.forEach((l, i) => { if (!T.has(l.from)) err(`link ${i} from ${l.from}`); if (!T.has(l.to)) err(`link ${i} to ${l.to}`); if (!M.threads[l.thread]) err(`link ${i} thread ${l.thread}`); if (l.from === l.to) err(`self link ${i}`); });
const pairs = new Set(); M.links.forEach((l) => { const k = [l.from, l.to].sort().join("|"); if (pairs.has(k)) err("duplicate link " + k); pairs.add(k); });
M.stones.forEach((s) => s.seen.forEach((t) => { if (!T.has(t)) err(`stone ${s.id} title ${t}`); }));
M.postCredits.forEach((p) => { if (!T.has(p.title)) err(`postcredit ${p.title}`); if (p.setup && !T.has(p.setup)) err(`postcredit setup ${p.setup}`); });
M.eggs.forEach((e) => { if (!T.has(e.title)) err(`egg ${e.id} title ${e.title}`); if (!["cameo", "post-credit", "comic", "prop", "reference"].includes(e.type)) err(`egg ${e.id} type`); });
M.trivia.forEach((q, i) => { if (q.a.length !== 4 || q.c < 0 || q.c > 3) err(`trivia ${i}`); if (new Set(q.a).size !== 4) err(`trivia ${i} dup answers`); });
// actor fields
const actorStr = (a) => typeof a === "string" && a.trim().length > 2 && a === a.trim();
M.titles.forEach((t) => {
  if (t.actor != null) { if (!actorStr(t.actor)) err(`${t.id} bad actor`); if (!t.as) err(`${t.id} actor without 'as' role`); }
  if (t.cast) { if (!t.actor) err(`${t.id} cast without actor`); else if (!t.cast.includes(t.actor)) err(`${t.id} cast must include lead actor`); if (new Set(t.cast).size !== t.cast.length) err(`${t.id} duplicate cast`); }
  if (t.lead) { const c = M.characters.find((x) => x.id === t.lead); if (!c) err(`${t.id} lead '${t.lead}' missing`); else if (!t.status && !c.apps.includes(t.id)) err(`${t.id} lead ${t.lead} has no appearance in it`);
    if (c && c.actor && t.actor && c.actor !== t.actor && t.id !== "incredible-hulk") err(`${t.id} lead actor ${t.actor} != character actor ${c.actor}`); }
});
M.characters.forEach((c) => { if (c.actor != null && !actorStr(c.actor)) err(`${c.id} bad actor`); if (c.actorNote && !c.actor) err(`${c.id} note without actor`); });
const playable = M.titles.filter((t) => !t.status && t.actor);
console.log(`actor data: ${M.titles.filter((t) => t.actor).length} titles with a lead actor (${playable.length} released, ${new Set(playable.map((t) => t.actor)).size} distinct leads), ${M.characters.filter((c) => c.actor).length} characters with an actor (${new Set(M.characters.filter((c) => c.actor).map((c) => c.actor)).size} distinct)`);
const by = (k) => M.characters.reduce((o, c) => ((o[c[k]] = (o[c[k]] || 0) + 1), o), {});
console.log(`titles ${M.titles.length} (films ${M.titles.filter((t) => t.type === "film").length}, series/specials ${M.titles.filter((t) => t.type !== "film").length}; flagged ${M.titles.filter((t) => t.status).map((t) => t.id + ":" + t.status).join(", ")})`);
console.log(`characters ${M.characters.length}`, by("type"));
console.log(`links ${M.links.length}, stones ${M.stones.length}, post-credits ${M.postCredits.length}, eggs ${M.eggs.length} (spoiler ${M.eggs.filter((e) => e.spoiler).length}), trivia ${M.trivia.length}`);
const noLinks = M.titles.filter((t) => !M.links.some((l) => l.from === t.id || l.to === t.id)).map((t) => t.id);
console.log("titles with no links:", noLinks.join(", ") || "none");
console.log(errors ? `${errors} error(s)` : "ALL CHECKS PASSED");
process.exit(errors ? 1 : 0);
