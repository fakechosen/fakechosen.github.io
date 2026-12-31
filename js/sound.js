/* Small interface sounds, made on the spot. On by default, but browsers
   stay silent until the visitor's first click or key press. */
const Sound = (() => {
  let ctx = null, on = false;
  const wake = () => { if (!on) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch (e) {} };
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wake, true);
  const tone = (f, len, o = {}) => { const t = ctx.currentTime + (o.at || 0), a = ctx.createOscillator(), v = ctx.createGain(); a.type = o.type || 'sine'; a.frequency.setValueAtTime(f, t); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(o.vol || .08, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + len); a.connect(v).connect(o.out || ctx.destination); a.start(t); a.stop(t + len + .02); };
  const noise = (len, vol, f) => { const n = ctx.sampleRate * len, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; v.gain.value = vol; s.connect(q).connect(v).connect(ctx.destination); s.start(); };
  /* Fireworks, half cartoon and half real: a wobbly whistle going up, a round
     "bloop" with a puff of air, then chimes and faint crackle falling away.
     x is where it is on the screen, 0 to 1, so each one comes from its own side. */
  const side = (x = .5) => { const p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); if (p.pan) p.pan.value = (x - .5) * 1.4; p.connect(ctx.destination); return p; };
  const whistle = x => { const t = ctx.currentTime, f = 620 + Math.random() * 260, a = ctx.createOscillator(), w = ctx.createOscillator(), d = ctx.createGain(), v = ctx.createGain(); a.type = 'sine'; a.frequency.setValueAtTime(f, t); a.frequency.exponentialRampToValueAtTime(f * 2.3, t + .56); w.frequency.value = 17; d.gain.value = 38; w.connect(d).connect(a.frequency); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.028, t + .12); v.gain.linearRampToValueAtTime(.018, t + .45); v.gain.linearRampToValueAtTime(0, t + .6); a.connect(v).connect(side(x)); for (const o of [a, w]) { o.start(t); o.stop(t + .62); } };
  const hiss = (out, at, len, vol, type, f) => { const n = Math.ceil(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2 * Math.min(1, i / 90); const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; q.type = type; q.frequency.value = f; v.gain.value = vol; s.connect(q).connect(v).connect(out); s.start(ctx.currentTime + at); };
  const burst = x => {
    const out = side(x), k = .85 + Math.random() * .35, R = Math.random;
    tone(330 * k, .24, { to: 82 * k, vol: .15, out }); tone(660 * k, .09, { to: 190 * k, type: 'triangle', vol: .035, out }); hiss(out, 0, .38, .11, 'lowpass', 480);
    const notes = [1047, 1175, 1319, 1568, 1760, 2093, 2349]; for (let i = 0; i < 7; i++) tone(notes[R() * 7 | 0], .3, { at: .1 + i * .085 + R() * .05, vol: .02 * (1 - i / 9), out });
    for (let i = 0; i < 14; i++) hiss(out, .16 + R() * .85, .014, .026 * R() + .008, 'bandpass', 2600 + R() * 2200);
  };
  const SET = {
    open: () => { tone(440, .12, { to: 660 }); tone(880, .16, { at: .05, vol: .04 }); }, close: () => tone(520, .12, { to: 300 }), min: () => tone(600, .16, { to: 220, vol: .06 }), snap: () => tone(240, .07, { type: 'triangle', vol: .12 }), on: () => { tone(523, .12); tone(784, .2, { at: .09 }); },
    fly: () => noise(1.8, .16, 520), whistle, boom: burst, key: () => tone(1200, .025, { type: 'square', vol: .012 }),
    brick: p => tone(420 * p, .09, { type: 'triangle', vol: .12 }), wall: () => tone(260, .05, { vol: .06 }), paddle: () => tone(330, .08, { type: 'triangle', vol: .12 }), launch: () => tone(330, .15, { to: 700 }), power: () => { tone(660, .1); tone(990, .16, { at: .07 }); }, lose: () => tone(300, .4, { to: 80, type: 'triangle', vol: .14 }), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, { at: i * .09 })),
  };
  return { play(k, p) { if (!on || document.body.classList.contains('saving') || !ctx || !SET[k]) return; try { SET[k](p); } catch (e) {} }, set(v) { on = v; }, get ready() { return !!ctx && ctx.state === 'running'; }, get on() { return on; } };
})();
