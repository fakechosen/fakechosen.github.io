/* The facecam. Jai's portrait is media/jai.png; jai-talk.png is the open mouth and jai-smile.png the smile.
   The eyes are redrawn on top so they can look around, and the head bends a little toward whatever Jai is looking at. */
const Facecam = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), cam = $('#cam'), talk = $('#talk');
  const N = 420, S = N / 800, art = document.createElement('canvas'), a = art.getContext('2d', { willReadFrequently: true }); art.width = art.height = N;
  const faces = $$('canvas.me').map(c => { c.width = c.height = N; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Jai, with messy black hair, clear glasses and a Spider-Man suit, looking at your pointer'); return c; }), pens = faces.map(c => c.getContext('2d'));
  const L = { x: 0, y: 0, ex: 0, ey: 0 }; let key = '', shut = 0, blink = 2500, px = null, py = 0, seen = performance.now(), asleep = false, other = null, tt, talking = 0, happy = 0;

  const img = new Image(), open = new Image(), grin = new Image(); let out = null;
  /* How far each pixel follows the turn: most at the nose, none at the shoulders. */
  const pull = new Float32Array(N * N), ease = (p, q, v) => { v = clamp((v - p) / (q - p), 0, 1); return v * v * (3 - 2 * v); };
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) pull[i] = (.45 + .55 * (1 - ease(0, 1, Math.hypot((x - 212) / 160, (y - 195) / 190)))) * (1 - ease(265, 385, y));
  /* Eyes in the picture's own 800 px grid: opening, iris centre, closed lid and lash */
  const EYES = [
    { hole: 'M300 371Q314 354 331 353.500Q347 354 356 366L364.500 378Q345 377 331 380Q312 380 300 371Z', x: 331.2, lid: 'M286 369Q302 350 331 349Q354 350 366 379Q350 384 331 384Q302 384 286 369Z', lash: 'M288 369Q306 379 331 380Q352 380 366 377' },
    { hole: 'M448 378L452 366Q461 354 476 353.500Q493 353 507 370Q496 379 476 380Q462 380 448 378Z', x: 476.2, lid: 'M442 379Q452 350 476 349Q503 349 520 368Q506 384 476 384Q456 384 442 379Z', lash: 'M442 377Q456 381 476 380Q502 379 518 368' }
  ].map(e => ({ x: e.x, hole: new Path2D(e.hole), lid: new Path2D(e.lid), lash: new Path2D(e.lash) }));

  function draw(closed, mouth, smile) {
    a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, N, N); a.drawImage(img, 0, 0, N, N); a.setTransform(S, 0, 0, S, 0, 0);
    const dot = (x, y, r, c) => { a.fillStyle = c; a.beginPath(); a.arc(x, y, r, 0, 7); a.fill(); };
    if (smile) a.drawImage(grin, 248, 314, 312, 286);
    else for (const e of EYES) {
      if (closed) { a.fillStyle = '#df996c'; a.fill(e.lid); a.strokeStyle = '#1b1a20'; a.lineWidth = 5; a.lineCap = 'round'; a.stroke(e.lash); continue; }
      const x = e.x + L.ex * 9, y = 366.6 + L.ey * 4;
      a.save(); a.clip(e.hole); a.fillStyle = '#c4bfbf'; a.fillRect(e.x - 40, 340, 80, 50); a.translate(0, 5); a.fillStyle = '#f1eeec'; a.fill(e.hole); a.translate(0, -5);
      dot(x, y, 15.8, '#141319'); dot(x + 2, y + 3, 9, '#26242a'); dot(x, y, 6, '#0c0b10'); dot(x - 6.8, y - 2.9, 3.3, '#fff'); a.restore();
    }
    if (mouth && open.naturalWidth) a.drawImage(open, 316, 476, 180, 112);
    const s = a.getImageData(0, 0, N, N).data, d = out.data, mx = L.x * 12, my = L.y * 7;
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
      const u = x - pull[i] * mx, v = y - pull[i] * my, o = i * 4;
      if (u < 0 || v < 0 || u >= N - 1 || v >= N - 1) { const q = (Math.min(N - 1, Math.max(0, Math.round(v))) * N + Math.min(N - 1, Math.max(0, Math.round(u)))) * 4; for (let c = 0; c < 4; c++) d[o + c] = s[q + c]; continue; }
      const x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0, p = (y0 * N + x0) * 4, r = p + N * 4;
      const A = (1 - fx) * (1 - fy) * s[p + 3], B = fx * (1 - fy) * s[p + 7], C = (1 - fx) * fy * s[r + 3], D = fx * fy * s[r + 7], t = A + B + C + D;
      d[o + 3] = t; if (t) for (let c = 0; c < 3; c++) d[o + c] = (A * s[p + c] + B * s[p + 4 + c] + C * s[r + c] + D * s[r + 4 + c]) / t;
    }
    pens.forEach((p, i) => { if (faces[i].offsetWidth) p.putImageData(out, 0, 0); });
  }
  function tick(t) {
    requestAnimationFrame(tick); if (document.hidden) return;
    const r = faces.map(c => c.getBoundingClientRect()).find(r => r.width); if (!r) return;
    const o = (other && other()) || World.plane(), rest = !o && t - seen > 60000;
    if (rest !== asleep) { asleep = rest; cam.classList.toggle('asleep', rest); if (rest) say('Zzz', 1e9); else hush(); }
    let tx = -.2, ty = .05; const to = o || (px !== null && t - seen < 9000 ? { x: px, y: py } : null);
    if (to) { tx = clamp((to.x - r.x - r.width / 2) / (innerWidth * .34), -1, 1); ty = clamp((to.y - r.y - r.height * .55) / (innerHeight * .4), -1, 1); }
    if (asleep) { tx = .1; ty = .9; }
    const k = calm.matches ? 1 : 0; L.ex += (tx - L.ex) * (k || .3); L.ey += (ty - L.ey) * (k || .3); L.x += (tx - L.x) * (k || .1); L.y += (ty - L.y) * (k || .1);
    if (!calm.matches && t > blink) { shut = 8; blink = t + 2600 + Math.random() * 3500; } shut--;
    const nod = !calm.matches && !asleep && t < Math.max(talking, happy) ? Math.sin(t / 95) * .12 : 0, closed = shut > 0 || asleep;
    const smile = t < happy && grin.naturalWidth > 0, mouth = !smile && !calm.matches && !asleep && t < talking && Math.sin(t / 58) + Math.sin(t / 97) > -.25;
    const n = [L.x * 40, (L.y + nod) * 30, L.ex * 24, L.ey * 16].map(Math.round).join() + closed + mouth + smile; if (n !== key) { key = n; const y = L.y; L.y += nod; draw(closed, mouth, smile); L.y = y; }
  }
  for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, v => { if (v.clientX !== undefined) { px = v.clientX; py = v.clientY; } seen = performance.now(); }, { passive: true });
  Windows.on('about', 'open', () => { key = ''; });
  img.onload = () => { out = pens[0].createImageData(N, N); draw(false, false, false); requestAnimationFrame(tick); }; img.src = 'media/jai.png'; open.src = 'media/jai-talk.png'; grin.src = 'media/jai-smile.png';

  /* ---------- Talking ---------- */
  function hush() { clearTimeout(tt); talk.classList.remove('on'); }
  function say(text, ms) { if (cam.hidden) return; clearTimeout(tt); talk.textContent = text; talk.classList.add('on'); talking = text === 'Zzz' ? 0 : performance.now() + Math.min(2600, text.length * 45); tt = setTimeout(hush, ms || 1800 + text.length * 55); }
  const once = {}, REACT = { games: 'Start with UnboxedOS. It’s the new one.', play: 'Careful with courier fees. Some buyers are lying.', journey: 'Pick a stop and we’ll fly there.', toolbox: 'Pick one, see what I made.', follow: 'New games land on itch.io first.', bricks: 'I wrote the first one in a C++ console.', terminal: 'Type help. Or sudo, if you’re brave.', settings: 'Try the snow.' };
  Windows.on('*', 'open', id => { if (REACT[id] && !once[id] && !small()) { once[id] = 1; say(REACT[id]); } });
  const LINES = ['That’s me. Hi.', 'Drag a window to the edge of the screen.', 'Click the landmarks. Every city does something.', 'UnboxedOS needs playtesters. Just saying.', 'The light outside is real. Toronto time.', 'Press / to search for anything.', 'There’s a terminal in the dock. It bites.']; let n = 0;

  /* Pick the facecam up and put it somewhere else, or click to talk. */
  const face = $('#cam-face'); let s = null, at = [0, 0];
  face.onpointerdown = e => { if (e.button) return; s = { x: e.clientX, y: e.clientY, o: at, moved: false, r: cam.getBoundingClientRect() }; face.setPointerCapture(e.pointerId); };
  face.onpointermove = e => { if (!s || small()) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (!s.moved && Math.hypot(dx, dy) < 5) return; s.moved = true; at = [s.o[0] + clamp(dx, 8 - s.r.left, innerWidth - 8 - s.r.right), s.o[1] + clamp(dy, 46 - s.r.top, innerHeight - 8 - s.r.bottom)]; cam.style.transform = `translate(${at[0]}px,${at[1]}px)`; };
  let dragged = false; face.onpointerup = () => { dragged = !!(s && s.moved); s = null; }; face.onpointercancel = () => { s = null; };
  face.onclick = () => { if (dragged) { dragged = false; return; } say(LINES[n++ % LINES.length]); happy = performance.now() + 1400; talking += 1400; };
  addEventListener('resize', () => { at = [0, 0]; cam.style.transform = ''; });

  return { say, hush, watch(f) { other = f; }, show(v) { cam.hidden = !v; } };
})();
