/* Small interface sounds, made on the spot. On by default, but browsers
   stay silent until the visitor's first click or key press. */
const Sound = (() => {
  let ctx = null, on = false;
  const wake = () => { if (!on) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch (e) {} };
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wake, true);
  const tone = (f, len, o = {}) => { const t = ctx.currentTime + (o.at || 0), a = ctx.createOscillator(), v = ctx.createGain(); a.type = o.type || 'sine'; a.frequency.setValueAtTime(f, t); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(o.vol || .08, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + len); a.connect(v).connect(ctx.destination); a.start(t); a.stop(t + len + .02); };
  const noise = (len, vol, f) => { const n = ctx.sampleRate * len, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; v.gain.value = vol; s.connect(q).connect(v).connect(ctx.destination); s.start(); };
  const SET = {
    open: () => { tone(440, .12, { to: 660 }); tone(880, .16, { at: .05, vol: .04 }); }, close: () => tone(520, .12, { to: 300 }), min: () => tone(600, .16, { to: 220, vol: .06 }), snap: () => tone(240, .07, { type: 'triangle', vol: .12 }), on: () => { tone(523, .12); tone(784, .2, { at: .09 }); },
    fly: () => noise(1.8, .16, 520), boom: () => noise(.7, .22, 900), key: () => tone(1200, .025, { type: 'square', vol: .012 }),
    brick: p => tone(420 * p, .09, { type: 'triangle', vol: .12 }), wall: () => tone(260, .05, { vol: .06 }), paddle: () => tone(330, .08, { type: 'triangle', vol: .12 }), launch: () => tone(330, .15, { to: 700 }), power: () => { tone(660, .1); tone(990, .16, { at: .07 }); }, lose: () => tone(300, .4, { to: 80, type: 'triangle', vol: .14 }), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, { at: i * .09 })),
  };
  return { play(k, p) { if (!on || document.body.classList.contains('saving') || !ctx || !SET[k]) return; try { SET[k](p); } catch (e) {} }, set(v) { on = v; }, get ready() { return !!ctx && ctx.state === 'running'; }, get on() { return on; } };
})();
