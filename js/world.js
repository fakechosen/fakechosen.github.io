/* The wallpaper.
   One endless panorama, India to Dubai to Florida to Toronto and round to India again, drawn on a canvas. The camera
   slides along it when you travel. Each city uses its own real local time for
   the light. Units: the screen is always 900 units tall, y goes up as negative
   numbers from the waterline, and x = 0 is the middle of a city. */
const World = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;

  const CITIES = [
    { id: 'india', name: 'India', zone: 'Asia/Kolkata', lat: 27.17, lon: 78.04 },
    { id: 'dubai', name: 'Dubai', zone: 'Asia/Dubai', lat: 25.2, lon: 55.27 },
    { id: 'florida', name: 'Florida', zone: 'America/New_York', lat: 28.6, lon: -81.34 },
    { id: 'toronto', name: 'Toronto', zone: 'America/Toronto', lat: 43.65, lon: -79.38 },
  ];
  const DUBAI = 1, FLORIDA = 2, TORONTO = 3, HOME = TORONTO, N = CITIES.length;
  /* The cities stand in a ring, so there is no first or last one. */
  const mod = (a, n) => ((a % n) + n) % n, off = (i, cam) => { const d = mod(i - cam, N); return d > N / 2 ? d - N : d; };
  const GAP = { far: 2400, mid: 3000, near: 3800 };
  const WATERLINE = .87;

  /* ---------- Colours for each time of day ---------- */
  const PAL = {
    night: { sky: ['#040a30', '#0a1a66', '#1636a6', '#3f72e8'], far: '#1c46b8', mid: '#113092', near: '#0a1f69', mark: '#9dbbff', mark2: '#4c78e6', shade: '#6f95f2', win: '#e4edff', warm: '#ffe6b3', orb: '#6f98f7', cloud: '#2c55c8', water: ['#12349c', '#050f42'], n: [1, 1, .95, .16] },
    dawn: { sky: ['#1a3cb4', '#4a76ea', '#a4b6ff', '#ffd9e0'], far: '#97aef6', mid: '#5b80ea', near: '#2850c2', mark: '#eef2ff', mark2: '#8aa4f6', shade: '#bccaff', win: '#fff3e2', warm: '#ffe2b0', orb: '#fff0ea', cloud: '#e9e4ff', water: ['#7f9df4', '#2347b4'], n: [.5, .12, .75, .5] },
    day: { sky: ['#0b46cf', '#1f68f5', '#6aa6ff', '#cfe4ff'], far: '#a3c8ff', mid: '#5f97fb', near: '#2461e0', mark: '#f7faff', mark2: '#8db8ff', shade: '#c3daff', win: '#e9f2ff', warm: '#ffffff', orb: '#ffffff', cloud: '#ffffff', water: ['#4384f4', '#0e44c4'], n: [.4, 0, .5, .6] },
    dusk: { sky: ['#0a2384', '#1a4ce0', '#5c93ff', '#b4cfff'], far: '#6f9dfb', mid: '#3a70ec', near: '#1a47c4', mark: '#c3d7ff', mark2: '#6b99fb', shade: '#8fb2ff', win: '#e6efff', warm: '#ffeccb', orb: '#a9c6ff', cloud: '#a9c6ff', water: ['#2a5fe0', '#0a2688'], n: [.8, .3, .55, .35] },
  }; /* n: window light, stars, orb strength, cloud strength */
  const KEYS = ['far', 'mid', 'near', 'mark', 'mark2', 'shade', 'win', 'warm', 'orb', 'cloud'];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const FLAT = {};
  for (const k in PAL) { const p = PAL[k]; FLAT[k] = [...p.sky, ...p.water, ...KEYS.map(q => p[q])].flatMap(rgb).concat(p.n); }
  const NC = 6 + KEYS.length;
  function paint(v) {
    const col = i => `rgb(${v[i * 3] | 0},${v[i * 3 + 1] | 0},${v[i * 3 + 2] | 0})`, o = { sky: [0, 1, 2, 3].map(col), water: [col(4), col(5)] };
    KEYS.forEach((k, i) => o[k] = col(6 + i));
    [o.light, o.stars, o.orbA, o.cloudA] = v.slice(NC * 3);
    return o;
  }

  /* ---------- Where the sun is, so each city has its real light ---------- */
  function sunHeight(lat, lon, ms) {
    const R = Math.PI / 180, d = ms / 864e5 - 10957.5, m = (357.528 + .9856003 * d) * R;
    const lam = (280.46 + .9856474 * d + 1.915 * Math.sin(m) + .02 * Math.sin(2 * m)) * R, e = 23.439 * R;
    const dec = Math.asin(Math.sin(e) * Math.sin(lam)), ra = Math.atan2(Math.cos(e) * Math.sin(lam), Math.cos(lam));
    const ha = (((18.697374558 + 24.06570982441908 * d) % 24) * 15 + lon) * R - ra;
    return Math.asin(Math.sin(lat * R) * Math.sin(dec) + Math.cos(lat * R) * Math.cos(dec) * Math.cos(ha)) / R;
  }
  let timeMode = 'auto', centre = .5;
  function phase(i) {
    if (timeMode !== 'auto') return timeMode;
    const c = CITIES[i], now = Date.now(), h = sunHeight(c.lat, c.lon, now);
    return h > 9 ? 'day' : h < -7 ? 'night' : sunHeight(c.lat, c.lon, now + 6e5) > h ? 'dawn' : 'dusk';
  }

  /* ---------- Drawing tools ---------- */
  /* Every shape winds the same way, so overlapping parts never cut holes in each other. */
  const poly = (p, ...a) => {
    let s = 0; for (let i = 0, n = a.length; i < n; i += 2) s += a[i] * a[(i + 3) % n] - a[(i + 2) % n] * a[i + 1];
    if (s < 0) { const q = []; for (let i = a.length - 2; i >= 0; i -= 2) q.push(a[i], a[i + 1]); a = q; }
    p.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) p.lineTo(a[i], a[i + 1]); p.closePath();
  };
  const oval = (p, x, y, rx, ry = rx) => { p.moveTo(x + rx, y); p.ellipse(x, y, rx, ry, 0, 0, 7); };
  const random = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  function city(build) {
    const ops = [], add = (depth, fill, o = {}) => { const p = new Path2D(); ops.push({ depth, fill, p, ...o }); return p; };
    build(add); return ops;
  }
  /* Rows of ordinary buildings with a few roof shapes and lit windows. */
  function blocks(add, depth, r, o) {
    const body = add(depth, depth), wins = [0, 1, 2].map(k => add(depth, k === 2 ? 'warm' : 'win', { a: depth === 'near' ? .8 : .62, group: k }));
    for (let x = o.from; x < o.to;) {
      const w = o.w * (.6 + r() * .85), near = Math.exp(-(((x + w / 2) / o.spread) ** 2));
      let h = o.low + (o.high - o.low) * (.25 + .75 * r()) * (.18 + .82 * near);
      const cap = (o.clear || []).find(c => x + w > c[0] && x < c[1]); if (cap) h = Math.min(h, cap[2] * (.7 + .3 * r()));
      const k = r(), t = -h;
      body.rect(x, t, w, h);
      if (h > 70) {
        if (k < .16) poly(body, x, t + 1, x + w, t + 1, x + w, t - w * .45);
        else if (k < .3) poly(body, x, t + 1, x + w, t + 1, x + w / 2, t - w * .7);
        else if (k < .5) { body.rect(x + w * .2, t - 14, w * .6, 15); body.rect(x + w * .48, t - 40, 2, 30); }
        else if (k < .66) body.rect(x + w * .3, t - 9, w * .4, 10);
      }
      if (o.windows && h > 26) {
        const style = r(), sx = style < .3 ? 7 : 11, sy = style > .75 ? 9 : 14, ww = style > .75 ? 6 : 4, wh = style > .75 ? 3 : 6;
        for (let a = x + 7; a < x + w - ww - 4; a += sx) for (let b = t + 10; b < -9; b += sy) {
          const q = r(); if (q < o.windows) wins[q < o.windows * .14 ? 2 : r() < .5 ? 0 : 1].rect(a, b, ww, wh);
        }
      }
      x += w + (r() < .3 ? r() * 12 : 0) + (o.space || 0) * r();
    }
  }
  function trees(p, r, from, to, low, high) {
    for (let x = from; x < to;) { const s = low + r() * (high - low); oval(p, x, -s * .7, s * .95, s); x += s * (.9 + r() * .7); }
    p.rect(from, -low * .8, to - from, low * .8);
  }
  function palm(trunk, leaves, x, h, lean, s = 1) {
    const tx = x + lean, w = 4.2 * s;
    trunk.moveTo(x - w, 0); trunk.quadraticCurveTo(x + lean * .15 - w * .5, -h * .55, tx - w * .45, -h); trunk.lineTo(tx + w * .45, -h); trunk.quadraticCurveTo(x + lean * .15 + w * .8, -h * .55, x + w, 0); trunk.closePath();
    for (const [a, z] of [[-186, 1], [-164, 1.06], [-140, .98], [-112, .8], [-80, .78], [-48, .92], [-22, 1.08], [4, 1], [150, .7], [28, .72]]) {
      const R = a * Math.PI / 180, L = 58 * s * z, cx = Math.cos(R), cy = Math.sin(R), ex = tx + cx * L * .92, ey = -h + cy * L * .5 + L * .36, mx = tx + cx * L * .6, my = -h + cy * L * .72 - L * .1;
      leaves.moveTo(tx, -h - 1.5 * s); leaves.quadraticCurveTo(mx, my - 4 * s, ex, ey); leaves.quadraticCurveTo(mx - cx * 5 * s, my + 7 * s, tx, -h + 2.5 * s); leaves.closePath();
    }
  }

  /* ---------- India ---------- */
  const TAJ = { w: 176, top: -372 };
  const onion = (p, x, y, r, h) => { p.moveTo(x - r * .8, y); p.bezierCurveTo(x - r * 1.45, y - h * .42, x - r * .5, y - h * .78, x, y - h); p.bezierCurveTo(x + r * .5, y - h * .78, x + r * 1.45, y - h * .42, x + r * .8, y); p.closePath(); };
  const arch = (p, x, y, w, h) => { p.moveTo(x - w / 2, y); p.lineTo(x - w / 2, y - h * .55); p.quadraticCurveTo(x - w / 2, y - h * .84, x, y - h); p.quadraticCurveTo(x + w / 2, y - h * .84, x + w / 2, y - h * .55); p.lineTo(x + w / 2, y); p.closePath(); };
  const india = city(add => {
    const r = random(29);
    /* The Himalayas, far behind everything */
    const hill = add('far', 'far', { a: .55 }), snow = add('far', 'cloud', { a: .3 });
    for (let x = -GAP.far / 2; x < GAP.far / 2; x += 118 + r() * 50) { const w = 150 + r() * 90, h = 130 + r() * 130; poly(hill, x - w, 0, x - w * .4, -h * .55, x, -h, x + w * .34, -h * .6, x + w, 0); poly(snow, x - w * .16, -h * .82, x, -h, x + w * .137, -h * .84, x + w * .05, -h * .78, x - w * .04, -h * .86); }
    /* Temple towers and the Qutub Minar */
    const temple = add('far', 'far');
    for (const [x, w, h] of [[-420, 70, 190], [-352, 50, 130], [330, 62, 170], [392, 84, 232], [462, 54, 140], [-760, 80, 200], [780, 76, 190]]) {
      temple.moveTo(x - w / 2, 0); temple.lineTo(x - w / 2, -h * .3); temple.quadraticCurveTo(x - w * .42, -h * .75, x - w * .1, -h * .92); temple.lineTo(x + w * .1, -h * .92); temple.quadraticCurveTo(x + w * .42, -h * .75, x + w / 2, -h * .3); temple.lineTo(x + w / 2, 0); temple.closePath();
      oval(temple, x, -h * .94, w * .15, h * .035); temple.rect(x - 1.2, -h - 14, 2.4, 26); poly(temple, x + 1, -h - 14, x + 15, -h - 9, x + 1, -h - 4);
    }
    const qutub = add('mid', 'mark2'), qs = add('mid', 'mid', { a: .5 });
    poly(qutub, 306, 0, 313, -262, 327, -262, 334, 0); onion(qutub, 320, -262, 7, 16); for (const y of [-72, -132, -184, -226]) { qutub.rect(305 + -y * .02, y, 30 + y * .04, 6); qs.rect(308 + -y * .02, y + 6, 24 + y * .04, 2); }
    /* A Mughal gate on the other side */
    const gate = add('mid', 'mark2', { rule: 'evenodd' }), tops = add('mid', 'mark2'); gate.rect(-392, -128, 108, 128); arch(gate, -338, 0, 44, 98); tops.rect(-398, -134, 120, 8);
    for (const x of [-386, -290]) { tops.rect(x - 7, -148, 14, 15); onion(tops, x, -148, 9, 22); } for (let x = -366; x <= -310; x += 14) onion(tops, x, -133, 5, 12);
    blocks(add, 'mid', r, { from: -GAP.mid / 2, to: GAP.mid / 2, w: 56, low: 20, high: 96, spread: 900, windows: .28, clear: [[-420, 350, 12]] });
    /* The Taj Mahal */
    const t = add('mid', 'mark'), s = add('mid', 'shade'), d = add('mid', 'mark2'), d2 = add('mid', 'mid', { a: .75 }), W = TAJ.w;
    t.rect(-W - 80, -30, W * 2 + 160, 30); s.rect(-W - 80, -9, W * 2 + 160, 9);
    for (const x of [-W - 58, W + 58]) { poly(t, x - 9, -30, x - 6.5, -236, x + 6.5, -236, x + 9, -30); poly(s, x + 1, -30, x + 1, -236, x + 6.5, -236, x + 9, -30); for (const y of [-96, -162, -232]) t.rect(x - 11, y, 22, 5); t.rect(x - 6, -250, 12, 18); onion(t, x, -250, 9, 22); t.rect(x - .8, -282, 1.6, 12); }
    poly(t, -W + 34, -30, -W + 34, -164, W - 34, -164, W - 34, -30); poly(s, 44, -30, 44, -164, W - 34, -164, W - 34, -30); t.rect(-46, -186, 92, 156); t.rect(-W + 30, -170, W * 2 - 60, 7);
    for (const x of [-88, 88]) { t.rect(x - 18, -196, 36, 34); onion(t, x, -194, 21, 48); t.rect(x - .9, -254, 1.8, 14); for (const q of [-9, 9]) arch(d, x + q, -168, 9, 20); }
    t.rect(-50, -214, 100, 40); onion(t, 0, -212, 58, 132); t.rect(-1.4, TAJ.top, 2.8, 34); oval(t, 0, -346, 4.5);
    s.moveTo(6, -212); s.lineTo(46.4, -212); s.bezierCurveTo(84, -267, 29, -315, 6, -338); s.bezierCurveTo(30, -290, 34, -250, 6, -212); s.closePath(); s.rect(-50, -216, 100, 5);
    arch(d, 0, -30, 62, 136); arch(d2, 0, -30, 34, 88);
    for (const x of [-118, -82, 82, 118]) for (const y of [-34, -98]) arch(d, x, y, 24, 52);
    /* Riverside steps, trees and small houses */
    const near = add('near', 'near'), lamp = add('near', 'warm', { a: .9, group: 2 }), lamp2 = add('near', 'win', { a: .8, group: 0 });
    trees(near, r, -GAP.near / 2, -262, 14, 32); trees(near, r, 262, GAP.near / 2, 14, 32); near.rect(-270, -11, 540, 11);
    for (let x = -250; x <= 250; x += 25) onion(near, x, -10, 7, 17);
    for (let q = -1840; q < 1840; q += 120 + r() * 170) { if (Math.abs(q + 30) < 330) continue; const w = 52 + r() * 34, h = 34 + r() * 26; near.rect(q, -h, w, h); near.rect(q - 4, -h - 4, w + 8, 5); if (r() < .5) { near.rect(q + w * .5 - 9, -h - 18, 18, 16); onion(near, q + w * .5, -h - 17, 11, 24); } for (let a = q + 9; a < q + w - 10; a += 15) arch(r() < .55 ? lamp : lamp2, a + 3, -h + 24, 7, 13); }
    const tr = add('near', 'near'), lf = add('near', 'near'); for (const [x, h, l, z] of [[-300, 128, -10, .85], [-440, 150, 12, .95], [292, 118, 10, .8], [430, 158, -12, 1], [-700, 130, 9, .9], [690, 140, -9, .9]]) palm(tr, lf, x, h, l, z);
  });

  /* ---------- Dubai ---------- */
  const dubai = city(add => {
    const r = random(77), half = GAP;
    const dune = add('far', 'far', { a: .75 }); dune.moveTo(-half.far / 2 - 2, 0);
    for (let x = -half.far / 2 - 2, i = 0; x < half.far / 2; x += 200, i++) dune.quadraticCurveTo(x + 90, -70 - 60 * ((i * 37) % 10) / 10, x + 202, -34);
    dune.lineTo(half.far / 2 + 2, 0);
    blocks(add, 'far', r, { from: -900, to: 900, w: 40, low: 50, high: 330, spread: 520, clear: [[-70, 70, 150]] });
    const m2 = add('mid', 'mark2');
    for (const [x, h] of [[158, 232], [214, 200]]) { poly(m2, x - 19, 0, x - 19, -h, x + 19, -h + 44, x + 19, 0); m2.rect(x - 17, -h - 34, 2.5, 36); }
    { const f = add('mid', 'mark2', { rule: 'evenodd' }); f.rect(-352, -150, 84, 150); f.rect(-338, -136, 56, 136); }
    { const t = add('mid', 'mark2'), n = 26, L = [], Rr = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * .62, w = 17 + 6 * Math.abs(Math.sin(a * 2)), o = Math.sin(a) * 5; L.push(-392 + o - w, -i / n * 235); Rr.unshift(-392 + o + w, -i / n * 235); } poly(t, ...L, ...Rr); }
    const burj = [[50, 44, 58], [44, 44, 92], [44, 35, 128], [35, 35, 164], [35, 27, 200], [27, 27, 236], [27, 20, 270], [20, 20, 302], [20, 13, 336], [13, 13, 366], [13, 8, 394], [8, 8, 420], [4.5, 4.5, 448], [2.4, 2.4, 478], [1, 1, 512]];
    const b = add('mid', 'mark'), bs = add('mid', 'shade'), bl = add('mid', 'mid', { a: .28 });
    for (const [l, q, h] of burj) { b.rect(-l, -h, l + 1, h); bs.rect(0, -h, q, h); }
    burj.forEach(([l, q, h], i) => { if (i < 11) bl.rect(-l, -h + 9, l + q, 2.2); });
    const sail = add('mid', 'mark'), ss = add('mid', 'shade');
    sail.moveTo(-246, 0); sail.lineTo(-246, -196); sail.quadraticCurveTo(-164, -124, -168, 0); sail.closePath(); sail.rect(-251, -222, 4, 222); sail.rect(-262, -9, 110, 9);
    ss.moveTo(-246, -8); ss.lineTo(-246, -196); ss.quadraticCurveTo(-206, -120, -208, -8); ss.closePath(); ss.rect(-262, -158, 18, 4);
    blocks(add, 'mid', r, { from: -half.mid / 2, to: half.mid / 2, w: 50, low: 26, high: 170, spread: 560, windows: .3, clear: [[-275, -140, 26], [-64, 66, 44], [130, 240, 70], [-360, -262, 30]] });
    const town = add('near', 'near'), slit = add('near', 'win', { a: .75, group: 0 }), slitB = add('near', 'warm', { a: .85, group: 2 });
    for (let x = -half.near / 2; x < half.near / 2;) {
      const w = 44 + r() * 60, h = 18 + r() * 26; town.rect(x, -h, w, h);
      if (r() < .3) { const q = x + w * .5, z = 24 + r() * 18; town.rect(q - 9, -h - z, 18, z + 1); for (let k = -5; k < 6; k += 4) slit.rect(q + k - .8, -h - z + 6, 2, 13); }
      else if (r() < .14) { const q = x + w * .5; oval(town, q, -h, 17, 19); town.rect(q - .8, -h - 28, 1.6, 12); town.rect(x + w - 6, -h - 52, 6, 54); poly(town, x + w - 8, -h - 51, x + w + 2, -h - 51, x + w - 3, -h - 66); }
      for (let a = x + 8; a < x + w - 8; a += 12) if (r() < .4) (r() < .4 ? slitB : slit).rect(a, -h + 8, 4, 6);
      x += w + r() * 5;
    }
    const tr = add('near', 'near'), lf = add('near', 'near');
    for (const [x, h, l] of [[-318, 74, 6], [-120, 66, -7], [-92, 88, 8], [104, 78, 9], [262, 90, -8], [300, 62, 5], [-520, 80, 7], [560, 86, -6]]) palm(tr, lf, x, h, l, .62);
  });

  /* ---------- Florida ---------- */
  const WHEEL = { x: -18, y: -172, r: 136 };
  const florida = city(add => {
    const r = random(41);
    const spire = add('far', 'far'), sp2 = add('far', 'cloud', { a: .16 });
    for (const [x, w, h] of [[-392, 58, 210], [-340, 70, 286], [-286, 52, 196], [-246, 60, 246], [-206, 40, 150], [248, 50, 170], [292, 66, 238], [340, 48, 180]]) {
      poly(spire, x - w / 2, 0, x - w * .42, -h * .4, x - w * .2, -h * .62, x - w * .16, -h * .93, x, -h, x + w * .16, -h * .82, x + w * .24, -h * .5, x + w * .46, -h * .3, x + w / 2, 0);
      poly(sp2, x - w * .16, -h * .93, x, -h, x - w * .02, -h * .5, x - w * .2, -h * .3);
    }
    trees(add('far', 'far'), r, -GAP.far / 2, GAP.far / 2, 20, 42);
    blocks(add, 'mid', r, { from: -GAP.mid / 2, to: GAP.mid / 2, w: 80, low: 14, high: 104, spread: 700, windows: .24, space: 60, clear: [[-170, 130, 14], [130, 640, 12]] });
    /* Observation wheel */
    const { x, y, r: R } = WHEEL, leg = add('mid', 'mark2'), rim = add('mid', 'mark', { line: 5 }), rim2 = add('mid', 'mark2', { line: 2 }), spoke = add('mid', 'mark2', { line: 1.3 }), cab = add('mid', 'mark');
    poly(leg, x - 4, y, x + 4, y, x + 62, 0, x + 50, 0); poly(leg, x - 4, y, x + 4, y, x - 50, 0, x - 62, 0);
    rim.arc(x, y, R, 0, 7); rim2.arc(x, y, R - 13, 0, 7);
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; spoke.moveTo(x, y); spoke.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); oval(cab, x + Math.cos(a) * (R + 7), y + Math.sin(a) * (R + 7), 5.5, 6.5); }
    oval(cab, x, y, 11);
    /* Roller coaster */
    const track = add('mid', 'mark', { line: 4.5 }), posts = add('mid', 'mark2', { line: 1.6 });
    const hill = t => t < 150 ? 206 * Math.sin(t / 150 * Math.PI / 2) ** 2 : t < 270 ? 26 + 180 * Math.cos((t - 150) / 120 * Math.PI / 2) ** 2 : t < 420 ? 26 + 104 * Math.sin((t - 270) / 150 * Math.PI) ** 2 : 26 + 44 * Math.sin((t - 420) / 110 * Math.PI) ** 2;
    for (let t = 0; t <= 640; t += 5) { const h = hill(t); t ? track.lineTo(150 + t, -h - 6) : track.moveTo(150 + t, -h - 6); if (t % 15 === 0) { posts.moveTo(150 + t, -h - 6); posts.lineTo(150 + t, 0); } if (t % 30 === 0 && h > 60) { posts.moveTo(150 + t, -h * .5); posts.lineTo(165 + t, -hill(t + 15) * .5); posts.moveTo(150 + t, -h - 4); posts.lineTo(165 + t, -hill(t + 15) * .5); } }
    { const L = add('mid', 'mark', { line: 4.5 }); L.arc(420, -76, 50, 0, 7); }
    const bush = add('near', 'near'); trees(bush, r, -GAP.near / 2, GAP.near / 2, 12, 26);
    const house = add('near', 'near'), hw = add('near', 'warm', { a: .9, group: 2 }), hw2 = add('near', 'win', { a: .8, group: 0 });
    for (let q = -1800; q < 1800; q += 190 + r() * 260) { if (Math.abs(q) < 60) continue; const w = 58 + r() * 30; house.rect(q, -30, w, 30); poly(house, q - 8, -29, q + w + 8, -29, q + w - 12, -54, q + 12, -54); (r() < .5 ? hw : hw2).rect(q + 11, -21, 9, 9); hw.rect(q + w - 22, -21, 9, 9); }
    const tr = add('near', 'near'), lf = add('near', 'near');
    for (const [q, h, l, s] of [[-296, 176, 16, 1.15], [-262, 126, -14, .95], [-226, 208, -10, 1.2], [-140, 92, 10, .75], [122, 118, -12, .85], [170, 196, 14, 1.15], [212, 142, -10, 1], [262, 226, 12, 1.25], [-420, 150, 12, 1], [-560, 190, -12, 1.1], [420, 170, -14, 1.1], [600, 140, 10, 1], [-820, 170, 14, 1.1], [860, 190, -12, 1.15], [1100, 150, 9, 1], [-1080, 140, -9, 1]]) palm(tr, lf, q, h, l, s);
  });

  /* ---------- Toronto ---------- */
  const TOWER = { x: 0, top: -500, pod: -338 };
  const toronto = city(add => {
    const r = random(11);
    blocks(add, 'far', r, { from: -GAP.far / 2, to: GAP.far / 2, w: 54, low: 34, high: 310, spread: 620, clear: [[-60, 60, 170]] });
    { const p = add('far', 'far', { line: 3 }); p.moveTo(-150, 0); p.lineTo(-150, -300); p.moveTo(-190, -286); p.lineTo(-70, -286); p.moveTo(-150, -300); p.lineTo(-86, -286); p.moveTo(-150, -300); p.lineTo(-184, -286); p.moveTo(-94, -286); p.lineTo(-94, -258); }
    /* The bank towers */
    const m2 = add('mid', 'mark2'), mw = add('mid', 'win', { a: .5, group: 0 }), mw2 = add('mid', 'win', { a: .5, group: 1 });
    for (const [x, w, h, k] of [[112, 46, 292, 0], [168, 42, 262, 1], [222, 50, 226, 2], [-226, 44, 214, 3], [284, 40, 252, 1], [-288, 48, 250, 0]]) {
      m2.rect(x, -h, w, h);
      if (k === 0) { m2.rect(x + 5, -h - 9, w - 10, 10); m2.rect(x + 12, -h - 48, 2.5, 40); m2.rect(x + w - 14, -h - 38, 2.5, 30); }
      if (k === 1) { poly(m2, x, -h + 1, x + w, -h + 1, x + w, -h - 26, x + w * .55, -h - 26, x + w * .55, -h - 14, x, -h - 14); }
      if (k === 2) poly(m2, x, -h + 1, x + w, -h + 1, x + w * .5, -h - 46);
      if (k === 3) { m2.moveTo(x, -h + 1); m2.quadraticCurveTo(x + 4, -h - 44, x + w, -h - 58); m2.lineTo(x + w, -h + 1); }
      for (let a = x + 6; a < x + w - 6; a += 8) for (let b = -h + 12; b < -12; b += 12) { const q = r(); if (q < .3) (q < .15 ? mw : mw2).rect(a, b, 4, 6); }
    }
    /* Rogers Centre */
    const d = add('mid', 'mark2'), ds = add('mid', 'mark', { a: .55 }), dl = add('mid', 'mid', { line: 2, a: .8 });
    d.moveTo(-196, 0); d.lineTo(-196, -34); d.bezierCurveTo(-184, -88, -52, -88, -40, -34); d.lineTo(-40, 0); d.closePath();
    ds.moveTo(-180, -45); ds.bezierCurveTo(-160, -84, -76, -84, -56, -45); ds.closePath();
    dl.moveTo(-196, -34); dl.lineTo(-40, -34); dl.moveTo(-150, -66); dl.quadraticCurveTo(-146, -50, -148, -34); dl.moveTo(-88, -66); dl.quadraticCurveTo(-91, -50, -90, -34);
    /* CN Tower */
    const t = add('mid', 'mark'), s = add('mid', 'shade'), k = add('mid', 'near', { a: .55 });
    t.moveTo(-23, 0); t.quadraticCurveTo(-8, -120, -6.5, TOWER.pod); t.lineTo(6.5, TOWER.pod); t.quadraticCurveTo(8, -120, 23, 0); t.closePath();
    s.moveTo(2, 0); s.lineTo(2, TOWER.pod); s.lineTo(6.5, TOWER.pod); s.quadraticCurveTo(8, -120, 23, 0); s.closePath();
    poly(t, -9, -326, 9, -326, 25, -338, 29, -345, 29, -352, 21, -358, 18, -368, -18, -368, -21, -358, -29, -352, -29, -345, -25, -338);
    poly(s, 4, -326, 9, -326, 25, -338, 29, -345, 29, -352, 21, -358, 18, -368, 4, -368);
    k.rect(-27, -350, 54, 3.4); k.rect(-19, -364, 38, 3);
    t.rect(-5.5, -414, 11, 48); poly(t, -5, -406, 5, -406, 9.5, -412, 9.5, -418, 5, -423, -5, -423, -9.5, -418, -9.5, -412);
    s.rect(1.5, -406, 4, 40); poly(t, -3.4, -422, 3.4, -422, 2, -462, 1, -500, -1, -500, -2, -462);
    blocks(add, 'mid', r, { from: -GAP.mid / 2, to: GAP.mid / 2, w: 58, low: 26, high: 190, spread: 640, windows: .26, clear: [[-206, -30, 24], [-32, 34, 20], [96, 330, 90], [-300, -206, 90]] });
    blocks(add, 'near', r, { from: -GAP.near / 2, to: GAP.near / 2, w: 74, low: 18, high: 116, spread: 760, windows: .3, space: 26, clear: [[-220, 90, 26]] });
    trees(add('near', 'near'), r, -GAP.near / 2, GAP.near / 2, 9, 19);
  });
  const SCENES = [india, dubai, florida, toronto];

  /* ---------- Rendering ---------- */
  function drawCity(c, v, cam, pal) {
    for (let i = 0; i < SCENES.length; i++) for (const o of SCENES[i]) {
      const x = off(i, cam) * GAP[o.depth]; if (Math.abs(x) > GAP[o.depth] / 2 + v.w / v.s + 20) continue;
      let a = o.a || 1; if (o.group !== undefined) { a *= clamp(pal.light * 1.15 - o.group * .12, 0, 1); if (a < .04) continue; }
      c.setTransform(v.s, 0, 0, v.s, v.cx + x * v.s, v.y); c.globalAlpha = a;
      if (o.line) { c.strokeStyle = pal[o.fill]; c.lineWidth = o.line; c.lineCap = c.lineJoin = 'round'; c.stroke(o.p); }
      else { c.fillStyle = pal[o.fill]; c.fill(o.p, o.rule || 'nonzero'); }
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    c.clearRect(0, v.y, v.w, v.h - v.y + 1);
  }
  const STARS = (r => Array.from({ length: 150 }, () => [r(), r() ** 1.4 * .62, .5 + r() * 1.3, r() * 6]))(random(5));
  const CLOUDS = (r => Array.from({ length: 6 }, (_, i) => { const p = new Path2D(), n = 3 + (r() * 3 | 0); let x = 0; for (let k = 0; k < n; k++) { const q = 16 + r() * 24; p.moveTo(x - q, 0); p.arc(x, 0, q, Math.PI, 0); p.closePath(); x += q * 1.1; } return { p, x: r(), y: .33 + i * .055, s: .7 + r() * .8, v: .4 + r() * .6 }; }))(random(64));

  function drawSky(c, v, pal, t, extraCloud) {
    const g = c.createLinearGradient(0, 0, 0, v.y); g.addColorStop(0, pal.sky[0]); g.addColorStop(.36, pal.sky[1]); g.addColorStop(.76, pal.sky[2]); g.addColorStop(1, pal.sky[3]);
    c.fillStyle = g; c.fillRect(0, 0, v.w, v.y + 1);
    if (pal.stars > .02) { c.fillStyle = '#fff'; for (const [x, y, z, o] of STARS) { c.globalAlpha = pal.stars * (.45 + .4 * Math.sin(t / 900 + o)); const q = z * v.s * 1.3; c.fillRect(x * v.w, y * v.y, q, q); } }
    /* A big flat sun or moon behind the landmark */
    c.fillStyle = pal.orb; c.globalAlpha = pal.orbA * .5; c.beginPath(); c.arc(v.cx + 96 * v.s, v.y - 300 * v.s, 132 * v.s, 0, 7); c.fill();
    c.fillStyle = pal.cloud; const more = extraCloud ? 1.7 : 1;
    for (const k of CLOUDS) { c.globalAlpha = clamp(pal.cloudA * .55 * more, 0, .8); const span = v.w + 760 * v.s, go = k.x * span + t / 1000 * k.v * 5 * v.s, x = go % span - 560 * v.s; c.setTransform(v.s * k.s, 0, 0, v.s * k.s, x, k.y * v.h); c.fill(k.p); if (extraCloud) { c.setTransform(v.s * k.s * 1.5, 0, 0, v.s * k.s * 1.2, (go + span * .45) % span - 560 * v.s, (k.y + .035) * v.h); c.fill(k.p); } }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  }
  function drawWater(c, v, pal, src, t) {
    const h = v.h - v.y, g = c.createLinearGradient(0, v.y, 0, v.h); g.addColorStop(0, pal.water[0]); g.addColorStop(1, pal.water[1]);
    c.fillStyle = g; c.fillRect(0, v.y, v.w, h);
    const st = Math.max(2, Math.round(v.s * 3.4));
    for (let y = 0; y < h; y += st) {
      const f = y / h, sy = v.y - (y + st) * 2.3; if (sy < 0) break;
      c.globalAlpha = .5 * (1 - f) ** 1.3; const dx = Math.sin(y / st * .85 + t / 620) * (1 + f * 7) * v.s;
      c.drawImage(src, 0, sy, v.w, st * 2.3, dx, v.y + y, v.w, st);
    }
    c.fillStyle = pal.mark; for (let i = 0; i < 16; i++) { const f = ((i * 137) % 100) / 100, y = v.y + (.12 + .8 * f) * h, x = ((i * 0.6180339) % 1 + Math.sin(t / 5000 + i) * .02) * v.w; c.globalAlpha = .1 + .12 * Math.sin(t / 800 + i * 2); if (c.globalAlpha > .02) c.fillRect(x, y, (26 + 60 * f) * v.s, Math.max(1, 1.6 * v.s)); }
    c.globalAlpha = 1;
  }
  /* On a phone the dock is taller, so the city stands higher. */
  const view = (w, h) => { const line = h > w * 1.15 ? .72 : WATERLINE; return { w, h, s: h / 900 * (line < .8 ? .86 : 1), y: Math.round(h * line), cx: w * centre }; };

  /* ---------- The live canvas ---------- */
  const cv = document.getElementById('world'), g = cv.getContext('2d', { alpha: false }), buf = document.createElement('canvas'), b = buf.getContext('2d');
  let v = view(2, 2), dpr = 1, cam = HOME, dirty = true, cur = FLAT[phase(HOME)].slice(), pal = paint(cur), flight = null, last = 0, paused = false, weather = 'clear', idle = 0;
  const sparks = [], flakes = [], shells = [], kites = []; let show = 0, rocket = null; const listeners = {};
  const emit = (k, a) => (listeners[k] || []).forEach(f => f(a));

  function resize() {
    const w = innerWidth, h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.6e6 / (w * h)));
    cv.width = buf.width = Math.round(w * dpr); cv.height = buf.height = Math.round(h * dpr); v = view(cv.width, cv.height); dirty = true; if (calm.matches) frame(performance.now(), true);
  }
  function target() {
    const l = Math.floor(cam), i = mod(l, N), f = cam - l, a = FLAT[phase(i)]; if (!f) return a;
    const z = FLAT[phase((i + 1) % N)], k = clamp((f - .3) / .4, 0, 1); return a.map((q, j) => mix(q, z[j], k));
  }
  const PLANE = (() => { const p = new Path2D(); p.moveTo(-44, 0); p.quadraticCurveTo(-42, -7, -30, -7); p.lineTo(30, -7); p.quadraticCurveTo(44, -6, 48, 0); p.quadraticCurveTo(44, 5, 30, 5); p.lineTo(-30, 5); p.quadraticCurveTo(-40, 4, -44, 0); p.closePath(); poly(p, -42, -4, -52, -24, -42, -24, -28, -6); poly(p, 6, 0, -16, 26, -7, 26, 18, 0); poly(p, 4, -6, -10, -18, -4, -18, 14, -6); return p; })();
  const FERRY = (() => { const p = new Path2D(); poly(p, -46, -10, 46, -10, 38, 2, -38, 2); p.rect(-34, -20, 68, 11); p.rect(-18, -29, 34, 10); p.rect(4, -38, 6, 10); return p; })();
  const DHOW = (() => { const p = new Path2D(); p.moveTo(-40, -12); p.quadraticCurveTo(0, 2, 44, -18); p.lineTo(30, 3); p.lineTo(-30, 3); p.closePath(); poly(p, -24, -14, 26, -66, 14, -10); p.rect(-2, -52, 2.4, 44); return p; })();
  const YACHT = (() => { const p = new Path2D(); poly(p, -26, -5, 28, -5, 20, 3, -20, 3); poly(p, 2, -8, 2, -62, 24, -8); poly(p, -2, -8, -2, -54, -20, -8); return p; })();
  const SHIKARA = (() => { const p = new Path2D(); p.moveTo(-50, -16); p.quadraticCurveTo(-30, 3, 0, 3); p.quadraticCurveTo(30, 3, 50, -16); p.quadraticCurveTo(26, -5, 0, -5); p.quadraticCurveTo(-26, -5, -50, -16); p.closePath(); poly(p, -20, -26, 20, -26, 25, -20, -25, -20); for (const x of [-18, 16]) p.rect(x, -21, 2, 17); return p; })();
  const BOATS = [SHIKARA, DHOW, YACHT, FERRY];

  function frame(now, once) {
    const t = calm.matches ? 4e5 : now, dt = Math.min(50, now - last); last = now;
    if (flight) {
      const k = clamp((now - flight.t0) / flight.ms, 0, 1), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      cam = mix(flight.from, flight.to, e); dirty = true; flight.k = k;
      if (k >= 1) { const f = flight; flight = null; cam = mod(f.to, N); f.done(); emit('arrive', cam); if (cam === FLORIDA) launch(); if (cam === 0) flyKites(7); }
    }
    const goal = target(); let gap = 0; for (let i = 0; i < cur.length; i++) { const q = goal[i] - cur[i]; gap = Math.max(gap, Math.abs(q)); cur[i] += once || calm.matches ? q : q * Math.min(1, dt / 160); }
    if (gap > .4) { pal = paint(cur); dirty = true; } else if (gap > .004) { cur = goal.slice(); pal = paint(cur); dirty = true; }
    if (dirty) { b.clearRect(0, 0, buf.width, buf.height); drawCity(b, v, cam, pal); dirty = false; }

    drawSky(g, v, pal, t, weather !== 'clear');
    drawFire(dt); if (rocket) drawRocket(dt); if (kites.length) drawKites(dt, now);
    g.drawImage(buf, 0, 0);
    if (Math.abs(off(TORONTO, cam)) < .4 && (show > 0 || pal.light > .7)) drawShow(now);
    drawWater(g, v, pal, buf, t);
    /* Each city's boat crosses the whole screen, then comes round again */
    const wide = v.w / v.s + 160, sail = (t / 90 + wide * .34) % wide - 80; g.fillStyle = pal.mark; g.globalAlpha = .92;
    for (let i = 0; i < N; i++) { const d = off(i, cam); if (Math.abs(d) < 1) { g.setTransform(v.s, 0, 0, v.s, (d * GAP.near + sail) * v.s, v.y + (18 + Math.sin(t / 900) * 1.2) * v.s); g.fill(BOATS[i]); } } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    if (flight && flight.plane) drawPlane();
    if (weather === 'snow' || weather === 'rain') drawWeather(dt);
    if (show > 0) show -= dt;
  }
  function planeAt() { const k = flight.k, d = Math.sign(flight.to - flight.from); return { d, x: v.w * (.5 + d * (k * 1.5 - .75)), y: v.y - (430 + Math.sin(k * Math.PI) * 40) * v.s, tilt: Math.cos(k * Math.PI) * -.1 }; }
  function drawPlane() {
    const p = planeAt(), z = Math.min(1.25, .8 + v.w / v.h * .28); g.save(); g.setTransform(v.s * z * p.d, 0, 0, v.s * z, p.x, p.y); g.rotate(p.tilt);
    const c = g.createLinearGradient(-60, 0, -520, 0); c.addColorStop(0, '#ffffffaa'); c.addColorStop(1, '#ffffff00'); g.fillStyle = c; g.fillRect(-520, -3, 460, 2.2); g.fillRect(-520, 3, 460, 1.6);
    g.fillStyle = '#fff'; g.fill(PLANE); g.fillStyle = '#1f5bff'; poly2(-42, -4, -52, -24, -42, -24, -28, -6); for (let i = -24; i < 32; i += 7) g.fillRect(i, -3.4, 3.2, 3.2); g.restore();
  }
  const poly2 = (...a) => { g.beginPath(); g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); g.fill(); };

  /* The tower's lights: a slow run upward at night, a fast one when clicked */
  function drawShow(now) {
    const fast = show > 0, n = 26, ox = v.cx + off(TORONTO, cam) * GAP.mid * v.s; g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const y = -20 - i * 12, w = ((now / (fast ? 420 : 2600) - i / n) % 1 + 1) % 1, a = w < .35 ? (1 - w / .35) : 0; if (a < .03) continue;
      g.fillStyle = fast ? `hsl(${210 + 70 * Math.sin(now / 500 + i / 5)} 100% 70%)` : '#7fb0ff'; g.globalAlpha = a * (fast ? .95 : .34 * pal.light);
      const hw = 5 + 16 * (1 + y / 338) ** 3; g.fillRect(ox - hw * v.s, v.y + y * v.s, hw * 2 * v.s, 7 * v.s);
    }
    g.globalAlpha = fast ? .9 : .55 * pal.light; g.fillStyle = fast ? `hsl(${220 + 60 * Math.sin(now / 300)} 100% 72%)` : '#8db8ff'; g.fillRect(ox - 28 * v.s, v.y - 351 * v.s, 56 * v.s, 4 * v.s);
    g.globalAlpha = .4 + .6 * (Math.sin(now / 500) > .2); g.fillStyle = '#ff7a8a'; g.fillRect(ox - 1.5 * v.s, v.y - 503 * v.s, 3 * v.s, 4 * v.s);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }

  /* Paper kites over India */
  function flyKites(n) { if (calm.matches || api.at !== 0) return; for (let i = 0; i < n && kites.length < 24; i++) kites.push({ x: -260 + Math.random() * 520, h: 330 + Math.random() * 210, t: -i * .35, o: Math.random() * 6, s: 11 + Math.random() * 9, c: ['#ffffff', '#cfe0ff', '#ff6b78', '#8fb2ff'][i % 4], life: 11 + Math.random() * 4 }); }
  function drawKites(dt, now) {
    for (let i = kites.length; i--;) {
      const k = kites[i]; k.t += dt / 1000; if (k.t < 0) continue; if (k.t > k.life) { kites.splice(i, 1); continue; }
      const up = 1 - (1 - Math.min(1, k.t / 3)) ** 3, w = now / 900 + k.o, x = k.x + Math.sin(w) * 26 + up * 40, y = -40 - k.h * up + Math.sin(w * 1.7) * 12, s = k.s;
      g.save(); g.setTransform(v.s, 0, 0, v.s, v.cx + off(0, cam) * GAP.mid * v.s, v.y); g.globalAlpha = Math.min(1, k.t * 2, (k.life - k.t) / 1.5);
      g.strokeStyle = '#ffffff70'; g.lineWidth = .9; g.beginPath(); g.moveTo(k.x * .8, -20); g.quadraticCurveTo(k.x, y * .4, x, y); g.stroke();
      g.translate(x, y); g.rotate(.35 + Math.sin(w * 1.3) * .22); g.fillStyle = k.c; poly2(0, -s * 1.2, s, 0, 0, s * 1.2, -s, 0); g.fillStyle = '#0a238433'; poly2(0, -s * 1.2, s, 0, 0, s * 1.2); g.fillStyle = k.c; poly2(0, s * 1.1, s * .35, s * 1.65, -s * .35, s * 1.65); g.restore();
    }
  }

  /* A rocket over Florida */
  function launch() { if (api.at === FLORIDA && !calm.matches) { rocket = { t: 0 }; emit('liftoff', clamp((v.cx + 182 * v.s) / v.w, 0, 1)); } }
  function drawRocket(dt) {
    rocket.t += dt / 1000; const T = rocket.t, k = Math.min(1, T / 5.2), at = q => [182 + 210 * q ** 2.6, -40 - 780 * q ** 1.7], ox = v.cx + off(FLORIDA, cam) * GAP.far * v.s; if (T > 9) { rocket = null; return; }
    g.save(); g.setTransform(v.s, 0, 0, v.s, ox, v.y); g.lineCap = 'round'; const fade = T > 6 ? 1 - (T - 6) / 3 : 1;
    for (let i = 0; i < 40; i++) { const a = k * i / 40, z = k * (i + 1) / 40, p = at(a), q = at(z); g.strokeStyle = '#fff'; g.globalAlpha = fade * (.12 + .7 * (i / 40) ** 2); g.lineWidth = 3 + (1 - i / 40) * 13; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
    if (k < 1) { const p = at(k), q = at(Math.max(0, k - .01)); g.translate(...p); g.rotate(Math.atan2(p[1] - q[1], p[0] - q[0]) + Math.PI / 2); g.globalAlpha = 1; g.fillStyle = '#ffe9b0'; poly2(-3, 14, 3, 14, 0, 34 + Math.random() * 10); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-4, 14); g.lineTo(-4, -10); g.quadraticCurveTo(-3, -20, 0, -24); g.quadraticCurveTo(3, -20, 4, -10); g.lineTo(4, 14); g.closePath(); g.fill(); }
    g.restore();
  }

  /* Fireworks */
  const TINTS = ['#ffffff', '#a9c8ff', '#6fa0ff', '#ffd9f0', '#cfe0ff'];
  function fireworks(n = 8) { if (calm.matches) return; for (let i = 0; i < n; i++) shells.push({ wait: i * 420 + Math.random() * 200, x: v.w * (.22 + Math.random() * .56), y: v.h * (.14 + Math.random() * .3), t: 0 }); }
  function drawFire(dt) {
    for (let i = shells.length; i--;) { const s = shells[i]; if ((s.wait -= dt) > 0) continue; if (!s.t) emit('rise', s.x / v.w); s.t += dt / 620; if (s.t < 1) { g.fillStyle = '#fff'; g.globalAlpha = .8; g.fillRect(s.x, mix(v.y, s.y, 1 - (1 - s.t) ** 2), 2.4 * v.s, 12 * v.s); continue; } shells.splice(i, 1); emit('boom', s.x / v.w); const c = TINTS[Math.random() * TINTS.length | 0], c2 = TINTS[Math.random() * TINTS.length | 0], n = 64; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 * 3, q = (k % 3 + 1) / 3 * (.8 + Math.random() * .3) * 210 * v.s; sparks.push({ x: s.x, y: s.y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, l: 1, c: k % 3 ? c : c2 }); } }
    for (let i = sparks.length; i--;) { const s = sparks[i]; s.l -= dt / 1500; if (s.l <= 0) { sparks.splice(i, 1); continue; } const d = dt / 1000; s.vx *= .97; s.vy = s.vy * .97 + 60 * v.s * d; s.x += s.vx * d; s.y += s.vy * d; g.globalAlpha = Math.min(1, s.l * 1.4); g.fillStyle = s.c; const z = 3.2 * v.s; g.fillRect(s.x, s.y, z, z); }
    g.globalAlpha = 1;
  }
  function drawWeather(dt) {
    const snow = weather === 'snow', want = Math.round((snow ? 150 : 190) * Math.min(1.3, v.w / v.h / 1.2 + .3)); while (flakes.length < want) flakes.push({ x: Math.random(), y: Math.random(), z: .4 + Math.random(), o: Math.random() * 6 }); flakes.length = want;
    g.fillStyle = '#fff'; const d = dt / 1000;
    for (const f of flakes) { f.y += d * (snow ? .055 : .95) * f.z; f.o += d; if (f.y > 1) { f.y -= 1.02; f.x = Math.random(); } const x = ((f.x + (snow ? Math.sin(f.o) * .008 : -f.y * .06) + 1) % 1) * v.w, y = f.y * v.h; g.globalAlpha = snow ? .35 + .4 * (f.z - .4) : .28; if (snow) { const q = 3.6 * f.z * v.s; g.beginPath(); g.arc(x, y, q * .7, 0, 7); g.fill(); } else g.fillRect(x, y, 1.3 * v.s, 16 * f.z * v.s); }
    g.globalAlpha = 1;
  }

  function loop(now) {
    requestAnimationFrame(loop); if (paused || document.hidden) { last = now; return; }
    const busy = flight || kites.length || sparks.length || shells.length || rocket || show > 0, rain = weather === 'rain' || weather === 'snow';
    if (calm.matches && !dirty && !busy && now - idle < 3e4) return;
    if (now - last < (busy ? 0 : rain ? 28 : 46)) return; idle = now; frame(now);
  }

  /* ---------- What the rest of the site uses ---------- */
  const api = {
    CITIES, HOME, calm,
    get at() { return mod(Math.round(flight ? flight.to : cam), N); }, get flying() { return !!flight; }, get heading() { return flight ? Math.sign(flight.to - flight.from) : 1; },
    on(k, f) { (listeners[k] = listeners[k] || []).push(f); },
    /* Takes the short way round, unless told which way to go: 1 is onward, -1 is back. */
    fly(i, ms, way) {
      i = mod(i, N); if (i === api.at && !flight) return Promise.resolve();
      if (flight) flight.done();
      return new Promise(done => {
        if (calm.matches) { cam = i; dirty = true; emit('leave', i); frame(performance.now(), true); emit('arrive', i); return done(); }
        let d = off(i, cam); if (way > 0 && d < 0) d += N; if (way < 0 && d > 0) d -= N;
        flight = { from: cam, to: cam + d, t0: performance.now(), ms: ms || 1500 + Math.abs(d) * 700, k: 0, plane: true, done }; emit('leave', i);
      });
    },
    jump(i) { flight = null; cam = i; dirty = true; cur = target().slice(); pal = paint(cur); },
    plane() { if (!flight) return null; const p = planeAt(); return { x: p.x / dpr, y: p.y / dpr }; },
    phase, setTime(m) { timeMode = PAL[m] ? m : 'auto'; dirty = true; if (calm.matches) frame(performance.now(), true); },
    setWeather(w) { weather = w; dirty = true; }, get weather() { return weather; },
    fireworks, launch, kites: () => flyKites(9), lights() { show = 5200; },
    /* What did a click on the wallpaper land on? */
    hit(x, y) { if (flight) return 'sky'; const q = (x * dpr - v.cx) / v.s, z = (y * dpr - v.y) / v.s, i = api.at; if (z > 0) return 'water'; if (i === TORONTO && Math.abs(q) < 34 && z > TOWER.top) return 'tower'; if (i === FLORIDA && Math.hypot(q - WHEEL.x, z - WHEEL.y) < WHEEL.r + 20) return 'wheel'; if (i === DUBAI && Math.abs(q) < 50 && z > -512) return 'burj'; if (i === 0 && (Math.abs(q) < TAJ.w - 30 && z > -190 || Math.abs(q) < 66 && z > TAJ.top)) return 'taj'; return 'sky'; },
    localTime(i) { return new Date().toLocaleTimeString([], { timeZone: CITIES[i].zone, hour: 'numeric', minute: '2-digit' }); },
    thumb(canvas, i, time) { const w = canvas.width, h = canvas.height, c = canvas.getContext('2d'), q = { ...view(w, h), cx: w / 2 }, P = paint(FLAT[time || phase(i)]), k = document.createElement('canvas'); k.width = w; k.height = h; drawCity(k.getContext('2d'), q, i, P); drawSky(c, q, P, 2e5); c.drawImage(k, 0, 0); drawWater(c, q, P, k, 0); },
    pause(p) { paused = p; }, resize, centre(f) { if (f !== centre) { centre = f; resize(); } },
  };
  addEventListener('resize', resize); resize(); requestAnimationFrame(loop);
  return api;
})();
