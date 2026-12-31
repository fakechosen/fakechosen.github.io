/* Small interface sounds, made on the spot. On by default, but browsers
   stay silent until the visitor's first click or key press. */
const Sound = (() => {
  let ctx = null, on = false;
  const wake = () => { if (!on) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch (e) {} };
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wake, true);
  const tone = (f, len, o = {}) => { const t = ctx.currentTime + (o.at || 0), a = ctx.createOscillator(), v = ctx.createGain(); a.type = o.type || 'sine'; a.frequency.setValueAtTime(f, t); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(o.vol || .08, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + len); a.connect(v).connect(ctx.destination); a.start(t); a.stop(t + len + .02); };
  const noise = (len, vol, f) => { const n = ctx.sampleRate * len, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; v.gain.value = vol; s.connect(q).connect(v).connect(ctx.destination); s.start(); };
  /* Fireworks the way an old arcade board made them: everything changes in steps,
     60 times a second. A frame is [noise speed in Hz, volume 0 to 15, buzzy].
     x is where it is on the screen, 0 to 1, so each one comes from its own side. */
  const side = (x = .5) => { const p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); if (p.pan) p.pan.value = (x - .5) * 1.4; p.connect(ctx.destination); return p; };
  const chip = (frames, vol, out) => {
    const F = ctx.sampleRate / 60, b = ctx.createBuffer(1, Math.ceil(F * frames.length), ctx.sampleRate), d = b.getChannelData(0); let reg = 1 + (Math.random() * 32766 | 0), step = 0;
    for (let i = 0; i < d.length; i++) { const [hz, v, buzz] = frames[Math.min(frames.length - 1, i / F | 0)]; for (step += hz / ctx.sampleRate; step >= 1; step--) { const bit = (reg ^ (reg >> (buzz ? 6 : 1))) & 1; reg = (reg >> 1) | (bit << 14); } d[i] = (reg & 1 ? 1 : -1) * v / 15; }
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = 7500; g.gain.value = vol; s.connect(q).connect(g).connect(out); s.start();
  };
  const rise = x => { const t = ctx.currentTime, f = 260 + Math.random() * 90, a = ctx.createOscillator(), v = ctx.createGain(), n = 18; a.type = 'square'; for (let i = 0; i < n; i++) { a.frequency.setValueAtTime(f * 2 ** (i / 9 + (i % 2) / 4), t + i / 30); v.gain.setValueAtTime(.016 * (1 - i / n * .7), t + i / 30); } a.connect(v).connect(side(x)); a.start(t); a.stop(t + n / 30); };
  const burst = x => {
    const R = Math.random, frames = [], k = .8 + R() * .5;
    for (let i = 0; i < 16; i++) frames.push([9000 * k * .86 ** i, 15 - i * .75 | 0]);
    for (let i = 0; i < 58; i++) { const left = 1 - i / 58, on = R() < .2 + left * .4; frames.push([5000 + R() * 13000, on ? 2 + left * 9 * (.5 + R() * .5) | 0 : 0, R() < .3]); }
    chip(frames, .085, side(x));
  };
  const SET = {
    open: () => { tone(440, .12, { to: 660 }); tone(880, .16, { at: .05, vol: .04 }); }, close: () => tone(520, .12, { to: 300 }), min: () => tone(600, .16, { to: 220, vol: .06 }), snap: () => tone(240, .07, { type: 'triangle', vol: .12 }), on: () => { tone(523, .12); tone(784, .2, { at: .09 }); },
    fly: () => noise(1.8, .16, 520), whistle: rise, boom: burst, key: () => tone(1200, .025, { type: 'square', vol: .012 }),
    brick: p => tone(420 * p, .09, { type: 'triangle', vol: .12 }), wall: () => tone(260, .05, { vol: .06 }), paddle: () => tone(330, .08, { type: 'triangle', vol: .12 }), launch: () => tone(330, .15, { to: 700 }), power: () => { tone(660, .1); tone(990, .16, { at: .07 }); }, lose: () => tone(300, .4, { to: 80, type: 'triangle', vol: .14 }), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, { at: i * .09 })),
  };
  return { play(k, p) { if (!on || document.body.classList.contains('saving') || !ctx || !SET[k]) return; try { SET[k](p); } catch (e) {} }, set(v) { on = v; }, get ready() { return !!ctx && ctx.state === 'running'; }, get on() { return on; } };
})();
