/* Windows: open, close, minimise, drag, resize, snap, and the browser's back button. */
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const small = () => innerWidth <= 820;

const Windows = (() => {
  const BAR = 38, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wins = {}, hooks = {}, body = document.body, snap = $('#snap'); let z = 10, front = null, quiet = false;
  /* Where each window first appears. x and y are 0 to 1 across the free space. h = 0 fits the content. */
  const PLACE = {
    games: { w: 448, h: 720, x: 1, y: 0 }, journey: { w: 392, h: 0, x: 0, y: 0 }, about: { w: 440, h: 0, x: .22, y: .3 }, toolbox: { w: 430, h: 0, x: .5, y: .3 }, follow: { w: 380, h: 0, x: .74, y: .3 },
    play: { w: 1120, h: 740, x: 1, y: 0 }, trailer: { w: 900, h: 550, x: .4, y: .4 }, bricks: { w: 680, h: 554, x: .42, y: .35 }, terminal: { w: 620, h: 400, x: .3, y: .6 }, settings: { w: 480, h: 0, x: .62, y: .25 },
  };
  const emit = (id, k) => { (hooks[id + ':' + k] || []).forEach(f => f()); (hooks['*:' + k] || []).forEach(f => f(id)); };
  const on = (id, k, f) => (hooks[id + ':' + k] = hooks[id + ':' + k] || []).push(f);
  const tile = id => $(`#dock [data-app="${id}"]`);

  for (const el of $$('.win')) {
    const id = el.id, w = wins[id] = { id, el, open: false, min: false, x: 0, y: 0, w: 0, h: 0, placed: false, back: null, name: el.dataset.name };
    const h = document.createElement('header'), title = $('h2', el);
    h.innerHTML = `<button class="back" aria-label="Back to the home screen">${icon('<path d="M15 5l-7 7 7 7"/>')}</button>`; h.append(title);
    h.insertAdjacentHTML('beforeend', `<button class="min" aria-label="Minimize ${w.name}">${icon('<path d="M5 12h14"/>')}</button><button class="big" aria-label="Maximize ${w.name}">${icon('<rect x="5" y="5" width="14" height="14" rx="2.500"/>')}</button><button class="close" aria-label="Close ${w.name}">${icon('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`);
    el.prepend(h); el.tabIndex = -1; for (const g of ['e', 'w', 's', 'se', 'sw']) el.insertAdjacentHTML('beforeend', `<div class="grip ${g}" data-g="${g}"></div>`);
    $('.min', h).onclick = () => minimise(id); $('.close', h).onclick = () => close(id); $('.back', h).onclick = () => close(id); $('.big', h).onclick = () => maximise(id);
    h.ondblclick = e => { if (!small() && !e.target.closest('button')) maximise(id); };
    el.addEventListener('pointerdown', () => focus(id), true);
    drag(w, h); $$('.grip', el).forEach(g => resize(w, g));
  }
  /* A click inside an iframe never reaches the page, but it does take the focus away from it. */
  addEventListener('blur', () => setTimeout(() => { const f = document.activeElement; if (f && f.tagName === 'IFRAME') focus(f.closest('.win').id); }));

  function put(w) { const s = w.el.style; s.left = Math.round(w.x) + 'px'; s.top = Math.round(w.y) + 'px'; s.width = Math.round(w.w) + 'px'; s.height = w.h ? Math.round(w.h) + 'px' : 'auto'; w.el.classList.toggle('auto', !w.h); s.maxHeight = w.h ? '' : (w.floor || innerHeight - 16) - w.y + 'px'; }
  function place(w) {
    const p = PLACE[w.id], gap = 24, top = BAR + 22;
    w.w = Math.min(p.w, innerWidth - gap * 2); w.x = gap + (innerWidth - gap * 2 - w.w) * p.x; w.y = top;
    const d = $('#dock').getBoundingClientRect(), under = w.x < d.right + 8 && w.x + w.w > d.left - 8; /* stay above the dock */
    const cam = $('#cam').getBoundingClientRect(), over = !p.h && !p.y && cam.width && w.x < cam.right; /* and above the facecam */
    const floor = over ? cam.top - 14 : innerHeight - (under ? 100 : gap); w.floor = floor; w.h = p.h && Math.min(p.h, floor - top); w.back = null; w.el.classList.remove('max'); put(w);
    if (p.y) { const tall = w.h || w.el.offsetHeight; w.y = top + Math.max(0, floor - top - tall) * p.y; put(w); } w.placed = true;
  }
  function fly(w, out) {
    if (calm.matches || quiet || small() || document.hidden) return null;
    const t = tile(w.id), a = t ? t.getBoundingClientRect() : { x: innerWidth / 2 - 28, y: innerHeight, width: 56, height: 56 }, r = w.el.getBoundingClientRect();
    const far = { transform: `translate(${a.x + a.width / 2 - r.x - r.width / 2}px,${a.y + a.height / 2 - r.y - r.height / 2}px) scale(${Math.max(.06, a.width / r.width)})`, opacity: .1 }, here = { transform: 'none', opacity: 1 };
    return w.el.animate(out ? [here, far] : [far, here], { duration: out ? 230 : 300, easing: out ? 'cubic-bezier(.5,0,.8,.4)' : 'cubic-bezier(.16,.84,.3,1)' });
  }

  function focus(id) {
    if (front === id) return; front = id; for (const k in wins) wins[k].el.classList.toggle('front', k === id);
    if (id) { wins[id].el.style.zIndex = ++z; emit(id, 'focus'); } sync(); save();
  }
  const top = () => Object.values(wins).filter(w => w.open && !w.min).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
  function open(id, o = {}) {
    const w = wins[id]; if (!w) return; const was = w.open && !w.min;
    if (!was) { w.el.classList.add('on'); w.open = true; w.min = false; if (!small()) w.placed ? put(w) : place(w); }
    if (!was && !o.silent) push(id); focus(id); sync();
    if (!was) { fly(w); emit(id, 'open'); }
    if (!o.silent && !o.keepFocus) w.el.focus({ preventScroll: true });
  }
  function hide(w, how) {
    const id = w.id, done = () => { if (w.open && !w.min) return; w.el.classList.remove('on'); };
    if (how === 'min') w.min = true; else { w.open = false; w.min = false; }
    const a = how === 'min' ? fly(w, true) : calm.matches || quiet || small() ? null : w.el.animate([{ scale: 1, opacity: 1 }, { scale: .96, opacity: 0 }], { duration: 120 });
    a ? a.onfinish = a.oncancel = done : done();
    if (front === id) { front = null; w.el.classList.remove('front'); const n = top(); if (n) focus(n.id); }
    emit(id, how === 'min' ? 'min' : 'close'); sync(); save();
    if (!quiet) { const t = tile(id); if (t) t.focus({ preventScroll: true }); }
  }
  const close = id => { if (wins[id].open) hide(wins[id], 'close'); }, minimise = id => { if (wins[id].open && !wins[id].min) hide(wins[id], 'min'); };
  function toggle(id) { const w = wins[id]; w.open && !w.min && front === id ? minimise(id) : open(id); }

  const area = k => { const H = innerHeight - BAR, g = 10; return k === 'max' ? [0, BAR, innerWidth, H] : [k === 'left' ? g : innerWidth / 2 + g / 2, BAR + g, innerWidth / 2 - g * 1.5, H - g * 2]; };
  function snapTo(id, k) { const w = wins[id]; if (small()) return; if (!w.back) w.back = [w.x, w.y, w.w, w.h]; [w.x, w.y, w.w, w.h] = area(k); w.el.classList.toggle('max', k === 'max'); w.k = k; put(w); sync(); emit(id, 'size'); }
  function restore(w) { if (!w.back) return; [w.x, w.y, w.w, w.h] = w.back; w.back = null; w.k = null; w.el.classList.remove('max'); put(w); sync(); emit(w.id, 'size'); }
  function maximise(id) { const w = wins[id]; w.k === 'max' ? restore(w) : snapTo(id, 'max'); }

  function drag(w, h) {
    let s = null, k = null, raf = 0, e2;
    h.addEventListener('pointerdown', e => { if (small() || e.button || e.target.closest('button')) return; s = { x: e.clientX, y: e.clientY, ox: w.x, oy: w.y, moved: false }; h.setPointerCapture(e.pointerId); });
    h.addEventListener('pointermove', e => { if (!s) return; e2 = e; if (!raf) raf = requestAnimationFrame(step); });
    function step() {
      raf = 0; if (!s) return; let dx = e2.clientX - s.x, dy = e2.clientY - s.y; if (!s.moved && Math.hypot(dx, dy) < 4) return;
      if (!s.moved) { s.moved = true; body.classList.add('dragging'); if (w.back) { const f = (s.x - w.x) / w.w; const [, , bw, bh] = w.back; w.back = null; w.k = null; w.el.classList.remove('max'); w.w = bw; w.h = bh; w.x = s.ox = s.x - bw * f; put(w); sync(); emit(w.id, 'size'); } }
      s.nx = clamp(s.ox + dx, 90 - w.w, innerWidth - 90); s.ny = clamp(s.oy + dy, BAR, innerHeight - 50); w.el.style.transform = `translate3d(${s.nx - w.x}px,${s.ny - w.y}px,0)`;
      const n = e2.clientY <= BAR + 4 ? 'max' : e2.clientX < 14 ? 'left' : e2.clientX > innerWidth - 14 ? 'right' : null;
      if (n !== k) { k = n; snap.classList.toggle('on', !!k); if (k) { const [x, y, a, b] = area(k); Object.assign(snap.style, { left: x + 'px', top: y + 'px', width: a + 'px', height: b + 'px' }); } }
    }
    const end = () => { if (!s) return; if (raf) { cancelAnimationFrame(raf); step(); } const m = s; s = null; body.classList.remove('dragging'); snap.classList.remove('on'); w.el.style.transform = ''; if (m.moved) { w.x = m.nx; w.y = m.ny; w.floor = 0; put(w); if (k) { snapTo(w.id, k); emit(w.id, 'snap'); } } k = null; };
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  }
  function resize(w, g) {
    let s = null; const d = g.dataset.g;
    g.addEventListener('pointerdown', e => { if (e.button) return; if (!w.h) { w.h = w.el.offsetHeight; put(w); } s = { x: e.clientX, y: e.clientY, a: [w.x, w.w, w.h] }; w.back = null; w.k = null; w.el.classList.remove('max'); g.setPointerCapture(e.pointerId); body.classList.add('dragging'); sync(); });
    g.addEventListener('pointermove', e => { if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y, [x, a, b] = s.a; if (d.includes('e')) w.w = clamp(a + dx, 320, innerWidth - x); if (d.includes('w')) { w.w = clamp(a - dx, 320, x + a); w.x = x + a - w.w; } if (d.includes('s')) w.h = clamp(b + dy, 200, innerHeight - w.y); put(w); emit(w.id, 'size'); });
    const end = () => { s = null; body.classList.remove('dragging'); }; g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  }

  function sync() {
    for (const k in wins) { const t = tile(k); if (t) t.classList.toggle('open', wins[k].open); }
    body.classList.toggle('has-max', !small() && !!front && wins[front].k === 'max'); body.classList.toggle('in-app', small() && !!front);
    document.title = front ? wins[front].name + ', Jai Bhatia' : 'Jai Bhatia, game developer';
  }
  /* The dock hides behind a maximised window and comes back when the pointer reaches the bottom. */
  addEventListener('pointermove', e => { if (body.classList.contains('has-max')) $('#dock').classList.toggle('peek', e.clientY > innerHeight - ($('#dock').classList.contains('peek') ? 110 : 8)); });

  /* ---------- Links and the back button ----------
     Opening a window adds one step to the history. Going back puts the desktop
     exactly as it was before that step. */
  const hash = {}; const shape = () => ({ open: Object.values(wins).filter(w => w.open && !w.min).sort((a, b) => a.el.style.zIndex - b.el.style.zIndex).map(w => w.id) });
  const url = () => front ? '#' + (hash[front] || front) : location.pathname + location.search;
  function push() { if (!quiet) try { history.replaceState(shapeBefore, ''); history.pushState({}, ''); } catch (e) {} }
  let shapeBefore = { open: [] };
  function save() { shapeBefore = shape(); if (!quiet) try { history.replaceState(shapeBefore, '', url()); } catch (e) {} }
  addEventListener('popstate', e => { const want = e.state && e.state.open; if (!want) return; quiet = true; for (const k in wins) if (wins[k].open && !wins[k].min && !want.includes(k)) hide(wins[k], 'close'); for (const id of want) { open(id, { silent: true }); } quiet = false; shapeBefore = shape(); emit('', 'back'); });

  addEventListener('resize', () => { for (const k in wins) { const w = wins[k]; if (small()) { w.placed = false; continue; } if (!w.open) { w.placed = false; continue; } if (!w.placed) place(w); else if (w.k) { [w.x, w.y, w.w, w.h] = area(w.k); put(w); } else { w.w = Math.min(w.w, innerWidth - 24); if (w.h) w.h = Math.min(w.h, innerHeight - BAR - 24); w.x = clamp(w.x, 12, innerWidth - w.w - 12); w.y = clamp(w.y, BAR + 8, Math.max(BAR + 8, innerHeight - (w.h || w.el.offsetHeight) - 12)); put(w); } } sync(); });

  return {
    open, close, minimise, toggle, focus, maximise, on, place: id => place(wins[id]),
    snapTo: k => front && (snapTo(front, k)), get front() { return front; }, isOpen: id => wins[id].open && !wins[id].min, names: Object.fromEntries(Object.entries(wins).map(([k, w]) => [k, w.name])),
    title(id, name) { wins[id].name = name; $('h2', wins[id].el).textContent = name; sync(); },
    link(id, h) { hash[id] = h; if (front === id) save(); },
    tidy() { for (const k in wins) { wins[k].back = null; wins[k].k = null; if (wins[k].open && !small()) place(wins[k]); } sync(); },
    clear() { for (const k in wins) if (wins[k].open && !wins[k].min) minimise(k); },
  };
})();
