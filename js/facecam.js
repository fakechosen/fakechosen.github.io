/* The facecam. The face is the original pixel art: only the pupils are drawn,
   and the head bends a little toward whatever Jai is looking at. */
const Facecam = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), cam = $('#cam'), talk = $('#talk');
  const N = 420, OX = 130, OY = 5, INK = 0xff0f0305, SKIN = 0xff5f96f0, WHITE = 0xffffffff;
  const ease = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const faces = $$('canvas.me').map(c => { c.width = c.height = N; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Pixel art of Jai, looking at your pointer'); return c; }), pens = faces.map(c => c.getContext('2d'));
  const pull = new Float32Array(N * N); for (let j = 0, i = 0; j < N; j++) for (let q = 0; q < N; q++, i++) { const x = q + OX, y = j + OY; pull[i] = (.42 + .58 * (1 - ease(0, 1, Math.hypot((x - 325) / 175, (y - 290) / 215)))) * (1 - ease(362, 424, y)); }
  const L = { x: 0, y: 0, ex: 0, ey: 0 }; let src, tex, out, key = '', shut = 0, blink = 2500, px = null, py = 0, seen = performance.now(), asleep = false, other = null, tt;

  const box = (a, b, c, d, k) => { for (let y = b - OY; y < d - OY; y++) tex.fill(k, y * N + a - OX, y * N + c - OX); };
  function draw(closed) {
    tex = src.slice();
    if (closed) { box(278, 284, 303, 291, SKIN); box(278, 290, 303, 294, INK); box(346, 289, 381, 296, SKIN); box(346, 296, 381, 300, INK); }
    else { const e = (L.ex + 1) / 2, o = L.ey < -.35 ? 0 : L.ey > .35 ? 3 : 1, c = L.ey < -.35 ? 4 : 0, l = 278 + Math.round(e * 9), r = 346 + Math.round(e * 18); box(l, 284 + o, l + 16, 294 - c, INK); box(r, 289 + o, r + 17, 300 - c, INK); box(l + 3, 286 + o, l + 6, 288 + o, WHITE); box(r + 3, 291 + o, r + 6, 293 + o, WHITE); }
    const d = new Uint32Array(out.data.buffer);
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const u = Math.round(x - pull[i] * L.x * 13), v = Math.round(y - pull[i] * L.y * 8); d[i] = u < 0 || v < 0 || u >= N || v >= N ? 0 : tex[v * N + u]; }
    for (const p of pens) p.putImageData(out, 0, 0);
  }
  function tick(t) {
    requestAnimationFrame(tick); if (document.hidden) return;
    const r = faces.map(c => c.getBoundingClientRect()).find(r => r.width); if (!r) return;
    const o = (other && other()) || World.plane(), rest = !o && t - seen > 60000;
    if (rest !== asleep) { asleep = rest; cam.classList.toggle('asleep', rest); if (rest) say('Zzz', 1e9); else hush(); }
    let tx = -.2, ty = .05; const to = o || (px !== null && t - seen < 9000 ? { x: px, y: py } : null);
    if (to) { tx = clamp((to.x - r.x - r.width / 2) / (innerWidth * .34), -1, 1); ty = clamp((to.y - r.y - r.height * .62) / (innerHeight * .4), -1, 1); }
    if (asleep) { tx = .1; ty = .9; }
    const k = calm.matches ? 1 : 0; L.ex += (tx - L.ex) * (k || .3); L.ey += (ty - L.ey) * (k || .3); L.x += (tx - L.x) * (k || .1); L.y += (ty - L.y) * (k || .1);
    if (!calm.matches && t > blink) { shut = 8; blink = t + 2600 + Math.random() * 3500; } shut--;
    const n = [L.x * 26, L.y * 16, L.ex * 18, L.ey * 4, shut > 0 || asleep].map(v => Math.round(+v)).join(); if (n !== key) { key = n; draw(shut > 0 || asleep); }
  }
  for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, v => { if (v.clientX !== undefined) { px = v.clientX; py = v.clientY; } seen = performance.now(); }, { passive: true });
  const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = N; const k = c.getContext('2d'); k.drawImage(img, 0, 0); src = new Uint32Array(k.getImageData(0, 0, N, N).data.buffer); out = pens[0].createImageData(N, N); draw(false); requestAnimationFrame(tick); }; img.src = 'media/jai.png';

  /* ---------- Talking ---------- */
  function hush() { clearTimeout(tt); talk.classList.remove('on'); }
  function say(text, ms) { if (cam.hidden) return; clearTimeout(tt); talk.textContent = text; talk.classList.add('on'); tt = setTimeout(hush, ms || 1800 + text.length * 55); }
  const once = {}, REACT = { games: 'Start with UnboxedOS. It’s the new one.', play: 'Careful with courier fees. Some buyers are lying.', journey: 'Pick a stop and we’ll fly there.', follow: 'New games land on itch.io first.', bricks: 'I wrote the first one in a C++ console.', terminal: 'Type help. Or sudo, if you’re brave.', settings: 'Try the snow.' };
  Windows.on('*', 'open', id => { if (REACT[id] && !once[id] && !small()) { once[id] = 1; say(REACT[id]); } });
  const LINES = ['That’s me. Hi.', 'Drag a window to the edge of the screen.', 'Click the CN Tower. Trust me.', 'UnboxedOS needs playtesters. Just saying.', 'The light outside is real. Toronto time.', 'Press / to search for anything.', 'There’s a terminal in the dock. It bites.']; let n = 0;

  /* Pick the facecam up and put it somewhere else, or click to talk. */
  const face = $('#cam-face'); let s = null, at = [0, 0];
  face.onpointerdown = e => { if (e.button) return; s = { x: e.clientX, y: e.clientY, o: at, moved: false, r: cam.getBoundingClientRect() }; face.setPointerCapture(e.pointerId); };
  face.onpointermove = e => { if (!s || small()) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (!s.moved && Math.hypot(dx, dy) < 5) return; s.moved = true; at = [s.o[0] + clamp(dx, 8 - s.r.left, innerWidth - 8 - s.r.right), s.o[1] + clamp(dy, 46 - s.r.top, innerHeight - 8 - s.r.bottom)]; cam.style.transform = `translate(${at[0]}px,${at[1]}px)`; };
  let dragged = false; face.onpointerup = () => { dragged = !!(s && s.moved); s = null; }; face.onpointercancel = () => { s = null; };
  face.onclick = () => { if (dragged) { dragged = false; return; } say(LINES[n++ % LINES.length]); };
  addEventListener('resize', () => { at = [0, 0]; cam.style.transform = ''; });

  return { say, hush, watch(f) { other = f; }, show(v) { cam.hidden = !v; } };
})();
