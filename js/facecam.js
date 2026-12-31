/* The facecam. Jai is drawn here in the same flat shapes as the wallpaper.
   Each layer slides by a different amount, which is what turns the head. */
const Facecam = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), cam = $('#cam'), talk = $('#talk');
  const N = 420, C = { skin: '#dea27a', skin2: '#c08259', skin3: '#a0663f', beard: '#3a305020', lip: '#9a5a48', lip2: '#b87862', hair: '#0b1132', hair2: '#2c3f86', hair3: '#060a20', eye: '#0a0f28', iris: '#4a2c22', frame: '#ffffff', frame2: '#a9bde8', suit: '#e0313f', suit2: '#b3202f', web: '#7d1524', blue: '#1f55c8', spider: '#0b1132', strap: '#14205a', strap2: '#3a53b0' };
  const faces = $$('canvas.me').map(c => { c.width = c.height = N; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Jai, with messy black hair, clear glasses and a Spider-Man suit, looking at your pointer'); return c; }), pens = faces.map(c => c.getContext('2d'));
  const L = { x: 0, y: 0, ex: 0, ey: 0 }; let key = '', shut = 0, blink = 2500, px = null, py = 0, seen = performance.now(), asleep = false, other = null, tt, talking = 0, happy = 0;

  const HAIR = 'M142 178Q132 170 130 152L120 158Q118 146 120 136L102 140Q110 128 110 116L92 112Q106 104 108 92Q108 74 122 58L114 46Q130 48 142 36Q162 14 196 14L205 9Q212 13 224 13Q268 12 292 44L308 44Q302 54 306 64Q320 92 312 122L324 134Q312 138 308 150L314 162Q304 164 300 172Q294 186 280 196Q280 176 274 160Q270 166 264 168Q258 154 246 146Q246 154 242 158Q222 150 206 134Q208 144 204 150Q188 134 180 114Q172 128 176 146Q166 134 166 118Q152 132 150 150Q149 166 142 178Z';
  const LENS = x => `M${x - 27} 170Q${x - 27} 161 ${x - 17} 160Q${x} 157 ${x + 17} 160Q${x + 27} 161 ${x + 27} 170Q${x + 27} 206 ${x} 207Q${x - 27} 206 ${x - 27} 170Z`;
  function draw(g, o) {
    const fill = (c, d) => { g.fillStyle = c; g.fill(new Path2D(d)); }, line = (c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
    const at = (d, f) => { g.save(); g.translate(L.x * d, L.y * d * .6); f(); g.restore(); }, within = (d, f) => { g.save(); g.clip(new Path2D(d)); f(); g.restore(); };
    g.clearRect(0, 0, N, N);
    /* Web suit: red chest and shoulders, blue sides, black spider, backpack straps */
    at(2, () => {
      const body = 'M14 420C18 356 52 326 104 312L166 290H250L312 312C364 326 398 356 402 420Z';
      fill(C.suit, body); within(body, () => {
        fill(C.blue, 'M14 420V392Q40 372 66 380L84 420ZM402 420V392Q376 372 350 380L332 420Z');
        fill(C.suit2, 'M250 290L312 312C364 326 398 356 402 392Q376 372 350 380L332 420H270Q282 350 238 300Z');
        line(C.web, 2.5, 'M208 300V420M186 296Q172 350 164 420M230 296Q244 350 252 420M166 292Q138 330 122 420M250 292Q278 330 294 420M150 318Q208 346 266 318M136 346Q172 366 208 364Q244 366 280 346M126 380Q166 398 208 396Q250 398 290 380M70 326Q60 352 62 380M346 326Q356 352 354 380M34 360Q52 344 78 344M382 360Q364 344 338 344');
      });
      fill(C.spider, 'M208 338Q215 338 215 346Q222 360 208 382Q194 360 201 346Q201 338 208 338Z');
      line(C.spider, 4, 'M203 348Q190 344 188 326M213 348Q226 344 228 326M202 353Q184 352 176 340M214 353Q232 352 240 340M202 358Q186 362 182 380M214 358Q230 362 234 380M204 363Q194 372 194 390M212 363Q222 372 222 390');
      fill(C.strap, 'M78 321L118 307C108 340 106 380 108 420H62C60 384 64 350 78 321ZM338 321L298 307C308 340 310 380 308 420H354C356 384 352 350 338 321Z');
      line(C.strap2, 3, 'M85 324C73 354 70 386 71 420M331 324C343 354 346 386 345 420');
    });
    /* Neck and the suit's high collar */
    at(4, () => { fill(C.skin3, 'M170 230H246V296H170Z'); fill(C.suit, 'M164 280Q208 304 252 280L258 300Q208 330 158 300Z'); fill(C.suit2, 'M234 288Q244 285 252 280L258 300Q250 306 240 310Z'); line(C.web, 2.5, 'M164 280Q208 304 252 280M186 290L182 310M208 293V316M230 290L234 310'); });
    /* Ears, then the face */
    at(5, () => { fill(C.skin2, 'M148 168C134 160 130 178 135 194C138 206 146 212 152 206ZM268 168C282 160 286 178 281 194C278 206 270 212 264 206Z'); });
    const FACE = 'M142 108H274V182Q273 212 266 232Q258 252 240 265Q226 275 208 275Q190 275 176 265Q158 252 150 232Q143 212 142 182Z';
    at(9, () => {
      fill(C.skin, FACE); within(FACE, () => {
        fill(C.skin2, 'M276 108V280H208Q236 268 246 240Q258 200 254 108Z');
        fill(C.beard, 'M140 200Q150 226 174 232Q190 224 208 226Q226 224 242 232Q266 226 276 200V280H140ZM184 238Q196 256 208 254Q222 256 232 238Q208 232 184 238Z');
        fill(C.skin2, 'M140 106H278V170Q250 172 206 158Q184 146 176 154Q160 142 140 176Z');
      });
    });
    at(13, () => {
      /* Nose and mouth */
      fill(C.skin2, 'M210 172Q212 196 222 208Q222 217 208 218Q198 218 195 212Q206 212 209 204Z');
      line(C.skin3, 3, 'M196 213Q208 221 221 212');
      if (o.mouth) { fill('#6d2a34', 'M188 239Q208 234 228 239Q224 257 208 257Q192 257 188 239Z'); fill('#fff', 'M192 239Q208 236 224 239L222 244H194Z'); }
      else if (o.happy) { fill('#fff', 'M184 237Q208 243 232 237Q226 255 208 255Q190 255 184 237Z'); line(C.lip, 4, 'M184 232Q208 239 232 232Q226 250 208 250Q190 250 184 232'); }
      else { fill(C.lip, 'M184 241Q198 234 208 238Q218 233 233 238Q220 246 208 246Q196 246 184 241Z'); fill(C.lip2, 'M189 244Q208 247 228 242Q222 255 208 255Q194 255 189 244Z'); line('#6d3830', 2.5, o.asleep ? 'M190 243H226' : 'M183 241Q206 249 234 237'); }
      /* Eyes: heavy lids, thick straight brows */
      const up = o.happy ? -3 : o.closed ? 1 : L.ey * 1.5;
      for (const [x, s] of [[177, 1], [239, -1]]) {
        if (o.closed || o.happy) line(C.eye, 4, o.happy ? `M${x - 12} 184Q${x} 172 ${x + 12} 184` : `M${x - 12} 180Q${x} 187 ${x + 12} 180`);
        else {
          const E = `M${x - 12} 184Q${x - 6} 177 ${x + 1} 177Q${x + 8} 177 ${x + 12} 183Q${x + 6} 190 ${x} 190Q${x - 8} 190 ${x - 12} 184Z`;
          fill('#fbf7f4', E); within(E, () => { const ix = x + L.ex * 5, iy = 182 + L.ey * 2.5; g.fillStyle = C.iris; g.beginPath(); g.arc(ix, iy, 6.5, 0, 7); g.fill(); g.fillStyle = C.eye; g.beginPath(); g.arc(ix, iy, 3.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ix + 2, iy - 1.5, 1.7, 0, 7); g.fill(); });
          line(C.eye, 3.5, `M${x - 12} 183Q${x - 6} 176 ${x + 1} 176Q${x + 8} 176 ${x + 12} 182`); line(C.skin3, 2, `M${x - 11} 175Q${x} 169 ${x + 11} 174`);
        }
        g.save(); g.translate(x, up); g.scale(s * 1.02, 1); fill(C.hair, 'M-24 158Q-14 144 4 147L22 153Q23 158 20 160Q4 156 -6 156Q-15 156 -24 158Z'); g.restore();
      }
    });
    /* Clear acrylic glasses */
    at(16, () => {
      line(C.frame, 5, 'M150 168L138 172M266 168L280 173');
      for (const x of [177, 239]) { fill('#ffffff20', LENS(x)); line('#56709e66', 6.5, LENS(x)); line(C.frame, 4, LENS(x)); line('#ffffff66', 3, `M${x - 16} 188L${x - 5} 168`); }
      line(C.frame, 5, 'M204 172Q208 167 212 172');
    });
    /* Big messy hair, swept across the forehead */
    at(12, () => {
      fill(C.hair, HAIR); within(HAIR, () => {
        fill(C.hair3, 'M262 0Q312 84 274 200H340V0Z');
        fill(C.hair2, 'M186 24Q140 38 126 84Q148 48 186 24ZM121 94Q114 114 124 140Q126 114 121 94ZM218 24Q274 40 288 108Q262 54 218 24ZM184 40Q246 48 268 124Q234 66 184 40ZM166 58Q224 68 246 136Q212 82 166 58ZM150 78Q186 90 200 126Q178 98 150 78ZM144 96Q158 106 160 124Q150 112 144 96Z');
      });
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
