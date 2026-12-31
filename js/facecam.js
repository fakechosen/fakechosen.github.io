/* The facecam. Jai is drawn here in the same flat shapes as the wallpaper.
   Each layer slides by a different amount, which is what turns the head. */
const Facecam = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), cam = $('#cam'), talk = $('#talk');
  const N = 420, C = { skin: '#e9a77f', skin2: '#cf8662', lip: '#a85648', hair: '#0a1a5c', hair2: '#2c55cc', hair3: '#16308c', frame: '#ffffff', eye: '#0a1440', suit: '#e2414f', suit2: '#b92b43', web: '#8d1d38', strap: '#173aa8', strap2: '#3f74f5' };
  const faces = $$('canvas.me').map(c => { c.width = c.height = N; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Jai, with messy dark hair and white glasses, looking at your pointer'); return c; }), pens = faces.map(c => c.getContext('2d'));
  const L = { x: 0, y: 0, ex: 0, ey: 0 }; let key = '', shut = 0, blink = 2500, px = null, py = 0, seen = performance.now(), asleep = false, other = null, tt, talking = 0, happy = 0;

  function draw(g, o) {
    const fill = (c, d) => { g.fillStyle = c; g.fill(new Path2D(d)); }, line = (c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
    const at = (d, f) => { g.save(); g.translate(L.x * d, L.y * d * .6); f(); g.restore(); };
    g.clearRect(0, 0, N, N);
    /* Shoulders, suit and backpack straps */
    at(2, () => {
      fill(C.suit, 'M34 420C38 366 78 348 138 336L176 318H244L282 336C342 348 382 366 386 420Z'); fill(C.suit2, 'M210 330L244 318L282 336C342 348 382 366 386 420H210Z');
      line(C.web, 3, 'M210 344V420M176 338L150 420M244 338L270 420M148 358Q210 388 272 358M136 388Q210 420 284 388M84 372L66 420M336 372L354 420');
      fill(C.strap, 'M96 346L132 336C124 362 120 390 120 420H78C80 390 86 366 96 346Z'); fill(C.strap, 'M324 346L288 336C296 362 300 390 300 420H342C340 390 334 366 324 346Z'); fill(C.strap2, 'M96 346L108 342C98 368 92 392 92 420H78C80 390 86 366 96 346Z');
    });
    at(4, () => { fill(C.skin2, 'M176 280H244V322Q210 352 176 322Z'); });
    /* Head */
    at(6, () => fill(C.hair, 'M112 226C84 176 90 96 146 66C196 38 274 44 308 88C338 128 332 190 308 230Z'));
    at(5, () => { fill(C.skin2, 'M112 214C98 208 92 226 98 242C102 256 112 262 122 256ZM308 214C322 208 328 226 322 242C318 256 308 262 298 256Z'); });
    at(9, () => {
      fill(C.skin, 'M118 150H302V222C302 274 262 314 210 322C158 314 118 274 118 222Z');
      fill(C.skin2, 'M302 150V222C302 274 262 314 210 322C254 300 276 262 278 206V150Z');
    });
    at(14, () => {
      fill(C.skin2, 'M210 226L224 262Q212 270 199 262Z');
      const eyes = [172, 248];
      if (o.closed || o.happy) for (const x of eyes) line(C.eye, 5, o.happy ? `M${x - 13} 230Q${x} 213 ${x + 13} 230` : `M${x - 13} 224Q${x} 234 ${x + 13} 224`);
      else for (const x of eyes) {
        const ix = x + L.ex * 7, iy = 224 + L.ey * 4.5;
        g.save(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 224, 15, 12.5, 0, 0, 7); g.fill(); g.clip();
        g.fillStyle = C.eye; g.beginPath(); g.arc(ix, iy, 9, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ix + 3, iy - 3.5, 2.8, 0, 7); g.fill(); g.restore();
        line(C.eye, 4, `M${x - 15} 219Q${x} 206 ${x + 15} 219`);
      }
      const up = o.happy ? -5 : o.closed ? 2 : L.ey * 2; line(C.hair, 8, `M152 ${197 + up}Q170 ${187 + up} 190 ${196 + up}M230 ${196 + up}Q250 ${187 + up} 268 ${197 + up}`);
      if (o.mouth) { fill('#7d2c3a', 'M188 283Q210 279 232 283Q228 304 210 304Q192 304 188 283Z'); fill('#fff', 'M192 283Q210 280 228 283L226 288H194Z'); }
      else line(C.lip, 5, o.happy ? 'M184 282Q210 306 236 282' : o.asleep ? 'M199 290Q210 293 221 290' : 'M190 289Q212 299 232 284');
    });
    /* Glasses */
    at(17, () => {
      for (const x of [172, 248]) { g.beginPath(); g.roundRect(x - 32, 199, 64, 50, 15); g.fillStyle = '#ffffff24'; g.fill(); g.strokeStyle = C.frame; g.lineWidth = 6; g.stroke(); }
      line(C.frame, 6, 'M204 218Q210 212 216 218M140 216L118 210M280 216L302 210');
    });
    /* Fringe, swept to one side */
    at(12, () => {
      fill(C.hair, 'M106 204C84 158 78 118 104 94L88 90C108 74 120 72 132 70C142 46 178 32 200 36L194 24C216 26 228 32 238 38C284 40 318 66 322 104L338 108C332 116 330 120 328 126C338 156 328 186 314 212C310 194 304 180 294 168C296 180 294 188 288 196C274 184 262 174 248 164C250 176 246 186 238 194C222 186 208 174 196 158C194 172 186 184 174 192C170 182 168 174 168 164C150 172 134 182 126 200C122 194 120 188 120 182C112 188 108 196 106 204Z');
      fill(C.hair3, 'M238 38C284 40 318 66 322 104L338 108C332 116 330 120 328 126C338 156 328 186 314 212C310 194 304 180 294 168C300 120 280 70 238 38Z');
      fill(C.hair2, 'M132 92C156 64 196 56 226 66C190 68 160 82 142 112C136 108 132 100 132 92ZM152 128C176 92 222 84 262 104C222 102 190 116 174 144C164 142 156 136 152 128ZM112 138C110 126 114 114 122 106C122 124 126 138 134 150C124 150 116 146 112 138Z');
    });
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
    const f = { asleep, closed: shut > 0 || asleep, happy: t < happy, mouth: !asleep && !calm.matches && t < talking && Math.sin(t / 62) > -.1 };
    const n = [L.x * 40, L.y * 30, L.ex * 24, L.ey * 16].map(Math.round).join() + f.closed + f.happy + f.mouth; if (n !== key) { key = n; pens.forEach((p, i) => { if (faces[i].offsetWidth) draw(p, f); }); }
  }
  for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, v => { if (v.clientX !== undefined) { px = v.clientX; py = v.clientY; } seen = performance.now(); }, { passive: true });
  pens.forEach(p => draw(p, {})); Windows.on('about', 'open', () => { key = ''; }); requestAnimationFrame(tick);

  /* ---------- Talking ---------- */
  function hush() { clearTimeout(tt); talk.classList.remove('on'); }
  function say(text, ms) { if (cam.hidden) return; clearTimeout(tt); talk.textContent = text; talk.classList.add('on'); talking = text === 'Zzz' ? 0 : performance.now() + Math.min(2600, text.length * 45); tt = setTimeout(hush, ms || 1800 + text.length * 55); }
  const once = {}, REACT = { games: 'Start with UnboxedOS. It’s the new one.', play: 'Careful with courier fees. Some buyers are lying.', journey: 'Pick a stop and we’ll fly there.', follow: 'New games land on itch.io first.', bricks: 'I wrote the first one in a C++ console.', terminal: 'Type help. Or sudo, if you’re brave.', settings: 'Try the snow.' };
  Windows.on('*', 'open', id => { if (REACT[id] && !once[id] && !small()) { once[id] = 1; say(REACT[id]); } });
  const LINES = ['That’s me. Hi.', 'Drag a window to the edge of the screen.', 'Click the landmarks. Every city does something.', 'UnboxedOS needs playtesters. Just saying.', 'The light outside is real. Toronto time.', 'Press / to search for anything.', 'There’s a terminal in the dock. It bites.']; let n = 0;

  /* Pick the facecam up and put it somewhere else, or click to talk. */
  const face = $('#cam-face'); let s = null, at = [0, 0];
  face.onpointerdown = e => { if (e.button) return; s = { x: e.clientX, y: e.clientY, o: at, moved: false, r: cam.getBoundingClientRect() }; face.setPointerCapture(e.pointerId); };
  face.onpointermove = e => { if (!s || small()) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (!s.moved && Math.hypot(dx, dy) < 5) return; s.moved = true; at = [s.o[0] + clamp(dx, 8 - s.r.left, innerWidth - 8 - s.r.right), s.o[1] + clamp(dy, 46 - s.r.top, innerHeight - 8 - s.r.bottom)]; cam.style.transform = `translate(${at[0]}px,${at[1]}px)`; };
  let dragged = false; face.onpointerup = () => { dragged = !!(s && s.moved); s = null; }; face.onpointercancel = () => { s = null; };
  face.onclick = () => { if (dragged) { dragged = false; return; } happy = performance.now() + 1500; say(LINES[n++ % LINES.length]); };
  addEventListener('resize', () => { at = [0, 0]; cam.style.transform = ''; });

  return { say, hush, watch(f) { other = f; }, show(v) { cam.hidden = !v; } };
})();
