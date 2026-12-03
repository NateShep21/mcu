/* Procedural WebAudio sound effects. No samples, no copyrighted audio. */
(function (global) {
  const KEY = "mcu-nexus-sound";
  let ctx = null, master = null, noise = null;
  let enabled = true;
  try { enabled = localStorage.getItem(KEY) !== "0"; } catch (e) { /* storage blocked */ }

  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  // iOS needs a gesture to unlock audio.
  ["pointerdown", "keydown", "touchstart"].forEach((ev) => global.addEventListener(ev, () => { if (enabled) ensure(); }, { once: true, passive: true }));

  function tone(freq, dur, opt) {
    opt = opt || {};
    const t = ctx.currentTime + (opt.delay || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = opt.type || "sine";
    o.frequency.setValueAtTime(freq, t);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t + dur);
    const v = opt.vol == null ? 0.3 : opt.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.02, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(dur, opt) {
    opt = opt || {};
    const t = ctx.currentTime + (opt.delay || 0);
    const s = ctx.createBufferSource(); s.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = opt.filter || "lowpass"; f.frequency.setValueAtTime(opt.freq || 1200, t);
    if (opt.to) f.frequency.exponentialRampToValueAtTime(opt.to, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(opt.vol || 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.05);
  }

  const CUES = {
    tick: () => tone(880, 0.05, { type: "square", vol: 0.06 }),
    open: () => { tone(420, 0.12, { type: "triangle", to: 760, vol: 0.12 }); tone(1200, 0.08, { delay: 0.06, vol: 0.05 }); },
    move: () => tone(520, 0.06, { type: "triangle", to: 640, vol: 0.1 }),
    stone: () => { tone(988, 0.12, { type: "sine", vol: 0.2 }); tone(1318, 0.18, { delay: 0.07, vol: 0.18 }); },
    hit: () => { burst(0.35, { freq: 900, to: 120, vol: 0.45 }); tone(160, 0.3, { type: "sawtooth", to: 50, vol: 0.2 }); },
    boom: () => burst(0.25, { freq: 2400, to: 300, vol: 0.25 }),
    ability: () => { tone(300, 0.3, { type: "sawtooth", to: 1200, vol: 0.12 }); burst(0.2, { filter: "highpass", freq: 3000, vol: 0.08 }); },
    surge: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, { type: "triangle", delay: i * 0.08, vol: 0.18 })); burst(0.6, { freq: 500, to: 4000, vol: 0.12 }); },
    over: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, { type: "square", delay: i * 0.14, vol: 0.08 })); },
    flip: () => { tone(700, 0.07, { type: "triangle", to: 1100, vol: 0.1 }); burst(0.06, { filter: "highpass", freq: 4000, vol: 0.05 }); },
    streak: () => { [784, 988, 1318].forEach((f, i) => tone(f, 0.14, { type: "triangle", delay: i * 0.06, vol: 0.14 })); },
    win: () => { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.28, { type: i % 2 ? "triangle" : "square", delay: i * 0.1, vol: 0.1 })); burst(0.8, { freq: 400, to: 5000, vol: 0.06, delay: 0.5 }); },
    right: () => { tone(660, 0.1, { type: "triangle", vol: 0.15 }); tone(990, 0.16, { delay: 0.08, type: "triangle", vol: 0.15 }); },
    wrong: () => tone(200, 0.3, { type: "sawtooth", to: 120, vol: 0.12 }),
    rally: () => { [262, 330, 392, 523, 392, 523, 659, 784].forEach((f, i) => tone(f, 0.32, { type: i % 2 ? "triangle" : "sawtooth", delay: i * 0.13, vol: 0.12 })); burst(1.2, { freq: 300, to: 5000, vol: 0.08, delay: 0.9 }); }
  };

  global.Sfx = {
    play(name) { if (!enabled) return; if (!ensure()) return; try { (CUES[name] || CUES.tick)(); } catch (e) { /* ignore */ } },
    get enabled() { return enabled; },
    set(on) { enabled = !!on; try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) { /* blocked */ } if (on) ensure(); }
  };
})(window);
