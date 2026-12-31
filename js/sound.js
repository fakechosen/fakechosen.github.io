/* Small interface sounds, made on the spot, and real recordings
   of fireworks and a rocket. On by default, but browsers
   stay silent until the visitor's first click or key press. */
const Sound = (() => {
  let ctx = null, on = false;
  const wake = () => { if (!on) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); load(); } catch (e) {} };
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wake, true);
  const tone = (f, len, o = {}) => { const t = ctx.currentTime + (o.at || 0), a = ctx.createOscillator(), v = ctx.createGain(); a.type = o.type || 'sine'; a.frequency.setValueAtTime(f, t); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(o.vol || .08, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + len); a.connect(v).connect(ctx.destination); a.start(t); a.stop(t + len + .02); };
  const noise = (len, vol, f) => { const n = ctx.sampleRate * len, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; v.gain.value = vol; s.connect(q).connect(v).connect(ctx.destination); s.start(); };
  /* Fireworks are recordings of real ones (CC0, listed in the README): a hiss
     going up, a crack that rolls off into a low rumble, then often a crackle.
     Each is played a little faster or slower so no two sound the same.
     x is where it is on the screen, 0 to 1, so each one comes from its own side. */
  const side = x => { if (!ctx.createStereoPanner) return bus; const p = ctx.createStereoPanner(); p.pan.value = (x - .5) * 1.2; p.connect(bus); return p; };
  const clips = {}; let bus = null, fetched = null;
  const load = () => { if (bus) return; bus = ctx.createDynamicsCompressor(); bus.threshold.value = -16; bus.ratio.value = 8; bus.attack.value = .002; bus.connect(ctx.destination); const get = n => fetch(`media/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).catch(() => null); fetched = get('rocket-launch'); for (const n of ['launch', 'boom-1', 'boom-2', 'boom-3', 'crackle-1', 'crackle-2']) get('firework-' + n).then(b => { clips[n] = b; }); };
  const clip = (n, x = .5, vol, at = 0) => { if (!clips[n]) return; const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = clips[n]; s.playbackRate.value = .88 + Math.random() * .24; v.gain.value = vol * (.8 + Math.random() * .4); s.connect(v).connect(side(x)); s.start(ctx.currentTime + at); };
  /* The Florida rocket is NASA's own recording of Falcon 9 launches there. If it is
     the visitor's first click it may still be loading, so it waits a moment. */
  let roar = null;
  const rocket = x => { const t = performance.now(); land(.1); fetched.then(b => { if (!b || !on || performance.now() - t > 2500) return; const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = b; v.gain.value = .3; s.connect(v).connect(side(x)); s.start(); roar = { s, v }; }); };
  const land = (len = 1.2) => { if (!roar) return; const { s, v } = roar, t = ctx.currentTime; roar = null; v.gain.setValueAtTime(v.gain.value, t); v.gain.linearRampToValueAtTime(0, t + len); s.stop(t + len); };
  const rise = x => clip('launch', x, .07);
  const burst = x => { clip('boom-' + (1 + Math.random() * 3 | 0), x, .34); if (Math.random() < .65) clip('crackle-' + (1 + Math.random() * 2 | 0), x, .13, .22 + Math.random() * .2); };
  const SET = {
    open: () => { tone(440, .12, { to: 660 }); tone(880, .16, { at: .05, vol: .04 }); }, close: () => tone(520, .12, { to: 300 }), min: () => tone(600, .16, { to: 220, vol: .06 }), snap: () => tone(240, .07, { type: 'triangle', vol: .12 }), on: () => { tone(523, .12); tone(784, .2, { at: .09 }); },
    fly: () => noise(1.8, .16, 520), whistle: rise, boom: burst, rocket, land: () => land(), key: () => tone(1200, .025, { type: 'square', vol: .012 }),
    brick: p => tone(420 * p, .09, { type: 'triangle', vol: .12 }), wall: () => tone(260, .05, { vol: .06 }), paddle: () => tone(330, .08, { type: 'triangle', vol: .12 }), launch: () => tone(330, .15, { to: 700 }), power: () => { tone(660, .1); tone(990, .16, { at: .07 }); }, lose: () => tone(300, .4, { to: 80, type: 'triangle', vol: .14 }), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, { at: i * .09 })),
  };
  return { play(k, p) { if (!on || document.body.classList.contains('saving') || !ctx || !SET[k]) return; try { SET[k](p); } catch (e) {} }, set(v) { on = v; if (!v && roar) land(.1); }, get ready() { return !!ctx && ctx.state === 'running'; }, get on() { return on; } };
})();
