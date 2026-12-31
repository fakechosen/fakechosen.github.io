/* Everything that sits on the desktop: the apps, the menus, search and the opening flight. */
(() => {
  const root = document.documentElement, body = document.body, calm = World.calm, H = World.HOME, CITY = World.CITIES;
  const pad = d => icon(d);
  const ICON = {
    games: pad('<path d="M3 7.500A2.500 2.500 0 0 1 5.500 5h3.700a2 2 0 0 1 1.600.8L12.300 7.800h6.200A2.500 2.500 0 0 1 21 10.300v6.200a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 16.500z"/><path d="M3 11.300h18"/>'),
    journey: pad('<circle cx="6" cy="19" r="2.300"/><circle cx="18" cy="5" r="2.300"/><path d="M8.300 19H15a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h6.700"/>'),
    about: pad('<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>'),
    toolbox: pad('<rect x="3" y="8" width="18" height="11.500" rx="2.500"/><path d="M8.500 8V6.500A2 2 0 0 1 10.500 4.500h3a2 2 0 0 1 2 2V8M3 13.200h6.500M14.500 13.200H21M9.500 11.500h5v3.500h-5z"/>'),
    engines: pad('<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>'), code: pad('<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>'),
    art: pad('<path d="M4 20l1.200-4.800L16 4.400a2 2 0 0 1 2.800 0l.8.8a2 2 0 0 1 0 2.800L8.800 18.800zM13.500 7l3.500 3.500"/>'), hood: pad('<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3.500V7M14 3.500V7M10 17v3.500M14 17v3.500M3.500 10H7M3.500 14H7M17 10h3.500M17 14h3.500"/>'),
    follow: pad('<path d="M10 14a4.500 4.500 0 0 0 6.500.3l3-3a4.500 4.500 0 0 0-6.400-6.400l-1.500 1.500"/><path d="M14 10a4.500 4.500 0 0 0-6.500-.3l-3 3a4.500 4.500 0 0 0 6.400 6.400l1.500-1.500"/>'),
    bricks: pad('<path d="M3 5h5.300v3.500H3zM10.300 5h3.400v3.500h-3.400zM15.700 5H21v3.500h-5.300zM3 10.500h3.500M17.500 10.500H21M7 20h10"/><circle cx="12" cy="14.500" r="1.400"/>'),
    terminal: pad('<path d="M5 7l5 5-5 5M12.500 18H19"/>'),
    settings: pad('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.300"/><circle cx="9" cy="17" r="2.300"/>'),
    itch: pad('<path d="M4 4h16l1.500 4a2.500 2.500 0 0 1-4.800.6 2.500 2.500 0 0 1-4.700 0 2.500 2.500 0 0 1-4.700 0A2.500 2.500 0 0 1 2.500 8zM4 11v9h16v-9"/><path d="M12 13.500l-2.800 3h5.600z"/>'),
    github: pad('<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>'),
    linkedin: pad('<rect x="3" y="8" width="18" height="12" rx="2.500"/><path d="M9 8V6a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 6v2M3 13h18"/>'),
    search: pad('<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>'),
    sun: pad('<circle cx="12" cy="12" r="4"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M18.400 5.600l-1.100 1.100M6.700 17.300l-1.100 1.100"/>'), moon: pad('<path d="M20 14.300A8.300 8.300 0 0 1 9.700 4 8.300 8.300 0 1 0 20 14.300z"/>'),
    sound0: pad('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16.500 9.500l5 5M21.500 9.500l-5 5"/>'), sound1: pad('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.800 9a4.500 4.500 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>'),
  };
  for (const e of $$('[data-icon]')) e.innerHTML = ICON[e.dataset.icon];
  $('#search-button').innerHTML = ICON.search;

  /* ---------- Settings, remembered on this device ---------- */
  const DEFAULTS = { time: 'auto', weather: 'live', look: 'light', cam: 'on', sound: 'on' };
  let set = { ...DEFAULTS }; try { set = { ...set, ...JSON.parse(localStorage.getItem('jai-settings-2') || '{}') }; } catch (e) {}
  const OPTIONS = { time: { auto: 'Live', dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' }, weather: { live: 'Live', clear: 'Clear', cloud: 'Cloudy', rain: 'Rain', snow: 'Snow' }, look: { light: 'Light', dark: 'Dark' }, cam: { on: 'On', off: 'Off' }, sound: { on: 'On', off: 'Off' } };
  function apply(k) {
    if (k === 'time') { World.setTime(set.time); thumbs(); } if (k === 'weather') showWeather(); if (k === 'look') { const dark = set.look === 'dark'; root.classList.toggle('dark', dark); $('#look-button').innerHTML = ICON[dark ? 'sun' : 'moon']; $('#look-button').setAttribute('aria-pressed', dark); } if (k === 'cam') Facecam.show(set.cam === 'on');
    if (k === 'sound') { Sound.set(set.sound === 'on'); $('#sound-button').innerHTML = ICON['sound' + +(set.sound === 'on')]; $('#sound-button').setAttribute('aria-pressed', set.sound === 'on'); }
    for (const b of $$(`[data-set=${k}] .chip`)) b.setAttribute('aria-pressed', b.dataset.v === set[k]);
  }
  function change(k, v) { set[k] = v; try { localStorage.setItem('jai-settings-2', JSON.stringify(set)); } catch (e) {} apply(k); if (k === 'sound' && v === 'on') Sound.play('on'); }
  for (const k in OPTIONS) { const f = $(`[data-set=${k}]`); for (const v in OPTIONS[k]) f.insertAdjacentHTML('beforeend', `<button class="chip" data-v="${v}">${OPTIONS[k][v]}</button>`); f.onclick = e => { const b = e.target.closest('.chip'); if (b) change(k, b.dataset.v); }; }
  CITY.forEach((c, i) => $('.cities').insertAdjacentHTML('beforeend', `<button data-city="${i}"><canvas width="300" height="188"></canvas>${c.name}</button>`));
  $('.cities').onclick = e => { const b = e.target.closest('button'); if (b) World.fly(+b.dataset.city); };
  function thumbs() { if (Windows.isOpen('settings')) $$('.cities canvas').forEach((c, i) => World.thumb(c, i)); }
  Windows.on('settings', 'open', thumbs);
  $('#look-button').onclick = () => change('look', set.look === 'dark' ? 'light' : 'dark');
  $('#sound-button').onclick = () => change('sound', set.sound === 'on' ? 'off' : 'on');

  /* ---------- Real weather and time ---------- */
  const sky = CITY.map(() => null);
  const kind = c => c >= 71 && c <= 77 || c === 85 || c === 86 ? 'snow' : c >= 51 ? 'rain' : c >= 2 ? 'cloud' : 'clear';
  function showWeather() { const w = sky[World.at]; World.setWeather(set.weather === 'live' ? (w ? w.kind : 'clear') : set.weather); clock(); }
  function clock() { const i = World.at, w = sky[i]; $('#where').textContent = `${CITY[i].name} ${World.localTime(i)}${w ? `, ${w.t}°C` : ''}`; }
  fetch(`https://api.open-meteo.com/v1/forecast?latitude=${CITY.map(c => c.lat)}&longitude=${CITY.map(c => c.lon)}&current=temperature_2m,weather_code`).then(r => r.ok ? r.json() : null).then(a => { if (Array.isArray(a)) { a.forEach((d, i) => sky[i] = { t: Math.round(d.current.temperature_2m), kind: kind(d.current.weather_code) }); showWeather(); } }).catch(() => {});
  setInterval(clock, 15000);

  /* ---------- Travelling ---------- */
  const h1 = $('#hi h1'), hp = $('#hi p'), HELLO = [h1.textContent, hp.textContent], PLACES = [['India', 'Where I\'m from.'], ['Dubai', 'Creative director for an esports team, from 2020 to 2022.'], ['Florida', 'A game development degree, a few games, then a job at Walt Disney World.'], HELLO];
  function words(t, p) { for (const [e, v] of [[h1, t], [hp, p]]) if (e.textContent !== v) { e.textContent = v; e.classList.remove('swap'); void e.offsetWidth; e.classList.add('swap'); } }
  /* The wallpaper stays STAY ms in each place, then flies on to the next, round and round.
     It waits while someone is playing, reading the Journey window, or has paused it. */
  const STAY = 10000, STORY = ['I\'m from India.', 'I was the creative director of an esports team in Dubai.', 'I learned to make games in Florida.', HELLO[1]], hold = $('#trip-hold');
  let auto = !calm.matches, guided = false, due = performance.now() + STAY;
  function step(d, self) { guided = !!self; World.fly(World.at + d, self ? 2800 : 1900, d); }
  function travel(on) { auto = on; due = performance.now() + STAY; hold.innerHTML = icon(on ? '<path d="M8 5v14M16 5v14"/>' : '<path d="M7 4.500l12 7.500-12 7.500z" fill="currentColor"/>'); hold.setAttribute('aria-label', on ? 'Stay here' : 'Keep travelling'); hold.title = on ? 'Stay here' : 'Keep travelling'; }
  $('#trip-prev').innerHTML = icon('<path d="M15 5l-7 7 7 7"/>'); $('#trip-next').innerHTML = icon('<path d="M9 5l7 7-7 7"/>'); travel(auto);
  $('#trip-prev').onclick = () => step(-1); $('#trip-next').onclick = () => step(1); hold.onclick = () => travel(!auto);
  const busy = () => document.hidden || /in-app|has-max/.test(body.className) || !$('#search').hidden || ['play', 'trailer', 'bricks'].some(Windows.isOpen) || !!$('#journey:hover, #journey :focus-visible');
  setInterval(() => { const now = performance.now(); if (World.flying) due = now + STAY; else if (busy()) due = Math.max(due, now + 2500); else if (auto && !saving && now >= due) step(1, true); }, 200);
  World.on('leave', i => { if (guided) words(HELLO[0], STORY[i]); else { Sound.play('fly'); words(...PLACES[i]); } guided = false; $('#trip-name').textContent = CITY[i].name; mapFly(i); stop(i); clock(); });
  World.on('arrive', () => { showWeather(); $$('.cities button').forEach((b, i) => b.setAttribute('aria-pressed', i === World.at)); }); World.on('liftoff', x => Sound.play('rocket', x)); World.on('leave', () => Sound.play('land')); World.on('rise', x => Sound.play('whistle', x)); World.on('boom', x => Sound.play('boom', x));

  const tabs = document.createElement('div'); tabs.id = 'tabs'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Stops'); $('#stops').before(tabs);
  CITY.forEach((c, i) => tabs.insertAdjacentHTML('beforeend', `<button role="tab" data-stop="${i}" aria-controls="stop-${c.id}">${c.name}</button>`));
  const plane = $('#map-plane'), legs = $$('.route'); let hop = 0;
  function mapFly(to) {
    const n = CITY.length, from = +($('.pin.on') || { dataset: { stop: H } }).dataset.stop; cancelAnimationFrame(hop); if (calm.matches || from === to || !Windows.isOpen('journey')) return;
    const d = World.heading, run = []; for (let i = from; i !== to; i = (i + d + n) % n) run.push(d > 0 ? [legs[i], false] : [legs[(i + n - 1) % n], true]); const total = 1500 + run.length * 700, t0 = performance.now(); plane.style.visibility = 'visible';
    (function step(t) { const k = clamp((t - t0) / total, 0, 1), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, q = Math.min(run.length - 1, Math.floor(e * run.length)), [leg, back] = run[q], L = leg.getTotalLength(), f = e * run.length - q, a = leg.getPointAtLength(L * (back ? 1 - f : f)), b = leg.getPointAtLength(L * clamp((back ? 1 - f : f) + (back ? -.01 : .01), 0, 1)), z = leg.getPointAtLength(L * clamp((back ? 1 - f : f) - (back ? -.01 : .01), 0, 1)); plane.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - z.y, b.x - z.x) * 57.3})`); if (k < 1) hop = requestAnimationFrame(step); else plane.style.visibility = 'hidden'; })(t0);
  }
  function stop(i) { $$('.stop').forEach(s => s.classList.toggle('show', +s.dataset.stop === i)); $$('.pin').forEach(s => s.classList.toggle('on', +s.dataset.stop === i)); $$('button', tabs).forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); Windows.link('journey', i === H ? 'journey' : 'stop-' + CITY[i].id); $('#journey .body').scrollTop = 0; }
  const go = i => World.fly(i);
  tabs.onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.stop); }; $('#map').onclick = e => { const p = e.target.closest('.pin'); if (p) go(+p.dataset.stop); };
  tabs.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const i = (World.at + d + CITY.length) % CITY.length; go(i); tabs.children[i].focus(); } };
  stop(H); $('#trip-name').textContent = CITY[H].name;

  /* ---------- Games ---------- */
  const games = $$('.game'), shelf = document.createElement('div'); shelf.id = 'shelf'; $('#games .body').append(shelf);
  for (const g of games) {
    const s = $('.shots', g), pics = $$('img, video', s), box = document.createElement('div'); box.className = 'stage'; s.before(box); box.append(s); s.tabIndex = 0; s.setAttribute('aria-label', 'Screenshots');
    if (pics.length > 1) {
      box.insertAdjacentHTML('beforeend', `<button class="turn prev" aria-label="Previous picture">${icon('<path d="M15 5l-7 7 7 7"/>')}</button><button class="turn next" aria-label="Next picture">${icon('<path d="M9 5l7 7-7 7"/>')}</button><div class="pips" aria-hidden="true">${pics.map(() => '<i></i>').join('')}</div>`);
      const [prev, next] = $$('.turn', box), mark = () => { const i = Math.round(s.scrollLeft / (s.clientWidth || 1)); $$('.pips i', box).forEach((p, k) => p.classList.toggle('on', k === i)); prev.disabled = !i; next.disabled = i >= pics.length - 1; }, turn = d => s.scrollTo({ left: (Math.round(s.scrollLeft / s.clientWidth) + d) * s.clientWidth, behavior: calm.matches ? 'auto' : 'smooth' });
      prev.onclick = () => turn(-1); next.onclick = () => turn(1); s.addEventListener('scroll', mark, { passive: true }); mark();
    }
    shelf.insertAdjacentHTML('beforeend', `<button data-game="${g.id}"><img src="${pics[0].getAttribute('poster') || pics[0].getAttribute('src')}" alt="">${g.dataset.short}</button>`);
  }
  /* Clips play by themselves only while they are on screen. A click pauses them. */
  if (!calm.matches) for (const v of $$('.shots video')) { v.controls = false; let mine = false; new IntersectionObserver(([e]) => { if (e.isIntersecting && !mine) v.play().catch(() => {}); else v.pause(); }, { threshold: .5 }).observe(v); v.onclick = () => { mine = !v.paused; if (mine) v.pause(); else v.play().catch(() => {}); }; }
  function game(id) { for (const g of games) { const on = g.id === id; g.classList.toggle('show', on); if (on) $('.shots', g).scrollLeft = 0; } $$('button', shelf).forEach(b => b.setAttribute('aria-pressed', b.dataset.game === id)); $('#games .body').scrollTop = 0; Windows.link('games', id === games[0].id ? 'games' : id); }
  /* All games fit side by side. If more are added than fit, the mouse wheel moves the row. */
  shelf.addEventListener('wheel', e => { if (shelf.scrollWidth > shelf.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); shelf.scrollLeft += e.deltaY; } }, { passive: false });
  shelf.onclick = e => { const b = e.target.closest('button'); if (b) game(b.dataset.game); }; game(games[0].id);

  /* ---------- Toolbox: a tool that a project lists under "Made with" becomes a button ---------- */
  const made = $('#made');
  for (const t of $$('.tools span')) {
    const n = t.textContent, find = n === 'TCP/IP' ? 'TCP' : n, words = g => $$('dl div', g).filter(d => $('dt', d).textContent === 'Made with').map(d => $('dd', d).textContent).join(' ').split(/[\s,]+/);
    const used = games.filter(g => words(g).includes(find)); if (!used.length) continue;
    const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', 'false'); t.replaceWith(b);
    b.onclick = () => { $$('.tools button').forEach(x => x.setAttribute('aria-pressed', x === b)); made.innerHTML = `<p>Made with ${n}</p>` + used.map(g => `<a href="#${g.id}">${g.dataset.short}</a>`).join(''); };
  }
  $('.tools button').click();

  /* ---------- Windows that show another site ---------- */
  function load(id, src, link, title) {
    const s = $(`#${id} .screen`); s.dataset.link = link; s.innerHTML = ''; const f = document.createElement('iframe'); f.title = title || s.dataset.title; f.allow = 'autoplay; fullscreen; gamepad; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
    const no = () => { if (!f.isConnected) return; s.innerHTML = `<div class="blocked"><p>This can't open inside the window here.</p><a class="go" href="${link}">${s.dataset.label}</a></div>`; if (s.dataset.poster && id === 'play') $('.blocked', s).style.backgroundImage = `url(${s.dataset.poster})`; };
    const csp = e => { if (/frame|child|default/.test(e.effectiveDirective || e.violatedDirective)) no(); }; document.addEventListener('securitypolicyviolation', csp); setTimeout(() => document.removeEventListener('securitypolicyviolation', csp), 8000);
    f.src = src; s.append(f);
  }
  const unload = id => () => setTimeout(() => { if (!Windows.isOpen(id)) $(`#${id} .screen`).innerHTML = ''; }, 260);
  Windows.on('play', 'open', () => { const s = $('#play .screen'); if (!s.firstChild) load('play', s.dataset.src, s.dataset.link); }); Windows.on('play', 'close', unload('play'));
  Windows.on('trailer', 'close', unload('trailer')); Windows.on('trailer', 'min', unload('trailer')); Windows.on('trailer', 'open', () => { if (!$('#trailer .screen').firstChild && last) video(...last); });
  let last = null; function video(id, name) { last = [id, name]; Windows.title('trailer', name); load('trailer', `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, `https://www.youtube.com/watch?v=${id}`, name); }

  /* ---------- Links inside the page ---------- */
  function route(hash, o) {
    const id = decodeURIComponent((hash || '').replace('#', '')); if (!id) return false; const el = document.getElementById(id); if (!el) return false;
    if (el.classList.contains('game')) { game(id); Windows.open('games', o); return true; }
    if (el.classList.contains('stop')) { World.fly(+el.dataset.stop); Windows.open('journey', o); return true; }
    if (el.classList.contains('win')) { Windows.open(id, o); return true; } return false;
  }
  const modified = e => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button;
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || modified(e)) return; const d = a.dataset;
    if (d.app) { e.preventDefault(); Windows.toggle(d.app); } else if (d.open) { e.preventDefault(); Windows.open(d.open); }
    else if (d.trailer) { e.preventDefault(); video(d.trailer, $('h3', a.closest('.game')).textContent + (a.textContent.includes('trailer') ? ' trailer' : '')); Windows.open('trailer'); }
    else if (d.act === 'simple') { e.preventDefault(); simple(); } else if ((a.getAttribute('href') || '').startsWith('#') && route(a.getAttribute('href'))) e.preventDefault();
  });
  for (const a of $$('.win a[href^=http]')) { a.target = '_blank'; a.rel = 'noopener'; }
  function simple() { try { localStorage.setItem('jai-simple', '1'); } catch (e) {} location.href = location.pathname + '?simple'; }

  /* ---------- Sounds for windows ---------- */
  Windows.on('*', 'open', () => Sound.play('open')); Windows.on('*', 'close', () => Sound.play('close')); Windows.on('*', 'min', () => Sound.play('min')); Windows.on('*', 'snap', () => Sound.play('snap'));

  /* ---------- Actions, shared by the menus, search and the terminal ---------- */
  const ACT = {
    search: ['Search', () => search(true), '/'], settings: ['Wallpaper and settings', () => Windows.open('settings')], tidy: ['Tidy windows', () => Windows.tidy()], clear: ['Show the desktop', () => Windows.clear()],
    tour: ['Fly the whole journey', () => { Windows.clear(); travel(true); guided = true; if (World.at === 0) { guided = false; words(HELLO[0], STORY[0]); } else World.fly(0); }], next: ['Fly to the next city', () => step(1)], saver: ['Screensaver', () => saver(true)], simple: ['Simple page', simple],
    snow: ['Let it snow', () => change('weather', set.weather === 'snow' ? 'live' : 'snow')], fire: ['Set off fireworks', () => World.fireworks(9)], look: ['Light or dark mode', () => change('look', set.look === 'dark' ? 'light' : 'dark')], cam: ['Facecam on or off', () => change('cam', set.cam === 'on' ? 'off' : 'on')], sound: ['Sound on or off', () => $('#sound-button').click()],
    left: ['Snap this window left', () => Windows.snapTo('left')], right: ['Snap this window right', () => Windows.snapTo('right')], max: ['Maximize this window', () => Windows.front && Windows.maximise(Windows.front)],
  };

  /* ---------- Menus ---------- */
  const menu = $('#menu'), mb = $('#menu-button'); let opener = null;
  function showMenu(items, x, y, from) { opener = from; menu.innerHTML = items.map(k => k ? `<button role="menuitem" data-k="${k}">${ACT[k][0]}${ACT[k][2] ? `<kbd>${ACT[k][2]}</kbd>` : ''}</button>` : '<hr>').join(''); menu.hidden = false; const r = menu.getBoundingClientRect(); menu.style.left = clamp(x, 6, innerWidth - r.width - 6) + 'px'; menu.style.top = clamp(y, 6, innerHeight - r.height - 6) + 'px'; $('button', menu).focus(); mb.setAttribute('aria-expanded', from === mb); }
  function hideMenu(back) { if (menu.hidden) return; menu.hidden = true; mb.setAttribute('aria-expanded', 'false'); if (back && opener) opener.focus(); }
  mb.onclick = () => menu.hidden ? showMenu(['search', 'settings', '', 'tour', 'saver', '', 'tidy', 'clear', '', 'simple'], 8, 42, mb) : hideMenu();
  mb.onpointerdown = e => e.stopPropagation();
  menu.onclick = e => { const b = e.target.closest('button'); if (b) { hideMenu(); ACT[b.dataset.k][1](); } }; menu.onkeydown = e => { const a = $$('button', menu), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); a[(a.indexOf(document.activeElement) + d + a.length) % a.length].focus(); } if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); hideMenu(true); } };
  addEventListener('pointerdown', e => { if (!menu.contains(e.target)) hideMenu(); });
  const bare = e => e.target.id === 'desk' || e.target.closest('#hi');
  $('#desk').addEventListener('contextmenu', e => { if (!bare(e)) return; e.preventDefault(); showMenu(['settings', 'next', 'snow', 'fire', '', 'tidy', 'clear'], e.clientX, e.clientY, null); });

  /* ---------- The wallpaper answers clicks too ---------- */
  $('#cam-close').onclick = () => change('cam', 'off');
  $('#desk').addEventListener('click', e => { if (!bare(e) || !menu.hidden) return; const k = World.hit(e.clientX, e.clientY); if (k === 'tower') { World.lights(); Sound.play('on'); Facecam.say('Told you.'); } if (k === 'taj') { World.kites(); Facecam.say('Kite season.'); } if (k === 'wheel') { World.launch(); Facecam.say('We have liftoff.'); } if (k === 'burj') { World.fireworks(6); Facecam.say('They do this every New Year.'); } });
  $('#desk').addEventListener('pointermove', e => { $('#desk').style.cursor = bare(e) && ['tower', 'wheel', 'burj', 'taj'].includes(World.hit(e.clientX, e.clientY)) ? 'pointer' : ''; });

  /* ---------- Search ---------- */
  const box = $('#search'), q = $('#q'), hits = $('#hits'); let list = [], sel = 0, before = null;
  const INDEX = [
    ...Object.keys(Windows.names).filter(k => k !== 'trailer').map(k => ({ t: Windows.names[k], s: 'App', k: { play: 'game unboxedos', bricks: 'game play', toolbox: 'skills tools ' + $('.tools').textContent, follow: 'social links contact', settings: 'wallpaper theme dark weather' }[k] || '', f: () => Windows.open(k) })),
    ...games.map(g => ({ t: g.dataset.short.replace('\u200b', ''), s: $('.kind', g).textContent, k: 'project ' + $('dl', g).textContent, f: () => route('#' + g.id) })), ...CITY.map((c, i) => ({ t: 'Fly to ' + c.name, s: 'Place', k: $('#stop-' + c.id).textContent, f: () => route('#stop-' + c.id) })),
    ...$$('.links a').map(a => ({ t: $('b', a).textContent, s: 'Link', k: 'follow social', f: () => a.click() })), ...Object.entries(ACT).filter(([k]) => k !== 'search').map(([, a]) => ({ t: a[0], s: 'Action', k: '', f: a[1] })),
  ];
  function find() {
    const w = q.value.trim().toLowerCase(), score = i => { const t = i.t.toLowerCase(); return !w ? (i.s === 'App' ? 2 : i.s === 'Place' ? 1 : 0) : t.startsWith(w) ? 4 : t.split(' ').some(x => x.startsWith(w)) ? 3 : t.includes(w) ? 2 : w.length > 2 && i.k.toLowerCase().includes(w) ? 1 : 0; };
    list = INDEX.map(i => [score(i), i]).filter(a => a[0]).sort((a, b) => b[0] - a[0]).map(a => a[1]).slice(0, 12); sel = 0;
    hits.innerHTML = list.length ? list.map((i, n) => `<li role="option" id="hit-${n}" data-n="${n}">${i.t}<span>${i.s}</span></li>`).join('') : '<li class="none">Nothing called that. Try a game, a city or "snow".</li>'; mark();
  }
  function mark() { $$('[role=option]', hits).forEach((l, n) => { l.setAttribute('aria-selected', n === sel); if (n === sel) l.scrollIntoView({ block: 'nearest' }); }); q.setAttribute('aria-activedescendant', list.length ? 'hit-' + sel : ''); }
  function search(on) { if (on === !box.hidden) return; box.hidden = !on; if (on) { hideMenu(); before = document.activeElement; q.value = ''; find(); q.focus(); } else if (before) before.focus({ preventScroll: true }); }
  function pick(n) { const i = list[n]; if (!i) return; search(false); i.f(); }
  q.oninput = find; q.onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && list.length) { e.preventDefault(); sel = (sel + d + list.length) % list.length; mark(); } if (e.key === 'Enter') { e.preventDefault(); pick(sel); } if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); search(false); } };
  hits.onclick = e => { const l = e.target.closest('[data-n]'); if (l) pick(+l.dataset.n); }; hits.onpointermove = e => { const l = e.target.closest('[data-n]'); if (l && +l.dataset.n !== sel) { sel = +l.dataset.n; mark(); } }; box.onpointerdown = e => { if (e.target === box) search(false); }; $('#search-button').onclick = () => search(true);

  /* ---------- Terminal ---------- */
  const log = $('#log'), cmd = $('#cmd'), past = []; let back = 0;
  const print = (t, c) => { const d = document.createElement('div'); if (c) d.className = c; d.textContent = t; log.append(d); }, cities = CITY.map(c => c.id);
  const OPEN = { ...Object.fromEntries(Object.keys(Windows.names).filter(k => k !== 'trailer').map(k => [k, k])), projects: 'games', unboxedos: 'play', brickbreaker: 'bricks' };
  const CMD = {
    help: () => 'ls               what is on this computer\nopen <name>      open an app\nfly <place>      india, dubai, florida or toronto\nplay             open UnboxedOS\nwhoami           who is this\ntime <name>      live, dawn, day, dusk or night\nweather <name>   live, clear, cloud, rain or snow\nfireworks        go on\nclear            wipe the screen\n\nThere are a few more. They are not on this list.',
    ls: () => Object.keys(OPEN).filter(k => k !== 'games').join('  '), whoami: () => 'You are a visitor. The person you want is Jai Bhatia, who goes by Chosen, makes games and is currently pursuing AI development in Toronto.',
    open: a => { const k = OPEN[a.toLowerCase().replace(/\s/g, '')]; if (!k) return `There is no app called "${a}". Type ls to see them.`; Windows.open(k); return `Opening ${Windows.names[k]}.`; }, play: () => CMD.open('unboxedos'),
    fly: a => { const i = cities.indexOf(a.toLowerCase()); if (i < 0) return 'Fly where? india, dubai, florida or toronto.'; if (i === World.at) return `You are already in ${CITY[i].name}. It is ${World.localTime(i)}.`; World.fly(i); return `Boarding for ${CITY[i].name}. Local time there is ${World.localTime(i)}.`; },
    time: a => { const k = a === 'live' ? 'auto' : a; if (!OPTIONS.time[k]) return `It is ${World.localTime(World.at)} in ${CITY[World.at].name}. Try: time dusk`; change('time', k); return 'Done.'; }, weather: a => { if (!OPTIONS.weather[a]) { const w = sky[World.at]; return w ? `${w.t}°C and ${w.kind} in ${CITY[World.at].name}.` : 'Try: weather snow'; } change('weather', a); return 'Done.'; }, snow: () => CMD.weather('snow'), dark: () => { change('look', 'dark'); return 'Lights off.'; }, light: () => { change('look', 'light'); return 'Lights on.'; },
    fireworks: () => { World.fireworks(12); return 'Fire in the hole.'; }, clear: () => { log.innerHTML = ''; return ''; }, exit: () => { Windows.close('terminal'); return ''; }, echo: a => a, date: () => new Date().toString(), pwd: () => '/home/visitor', cd: () => 'You are fine where you are.',
    sudo: a => a.includes('sandwich') ? 'Okay.' : 'Nice try. This incident has been reported to Whiskey.', unbox: () => ['A broken toaster. Worth $4.', 'Forty identical left shoes.', 'A gaming PC with no GPU. Someone knew.', 'A strange finger with a black nail. Put it back.', 'Spare keycaps. Tomorrow is paid for.', 'Another, smaller box.'][Math.random() * 6 | 0], rm: () => 'No.', vim: () => 'You would never get out.', dog: () => '  / \\__\n (    @\\___\n /         O\n/   (_____/\n/_____/   U\n\nWhiskey. Asleep, as usual.', force: () => 'It is with you.', jai: () => 'That is me.', chosen: () => 'That is also me.', hello: () => 'Hey.', hi: () => 'Hey.',
  };
  CMD.man = CMD.help; CMD.cat = CMD.whoami; CMD['?'] = CMD.help; print('chosenOS terminal. Type help to see what it knows.\n ');
  $('#prompt').onsubmit = e => { e.preventDefault(); const t = cmd.value.trim(); cmd.value = ''; print('visitor@chosen ' + t, 'you'); if (t) { past.push(t); back = past.length; const [c, ...a] = t.split(/\s+/), f = Object.hasOwn(CMD, c.toLowerCase()) && CMD[c.toLowerCase()], out = f ? f(a.join(' ')) : `I don't know "${c}". Type help.`; if (out) print(out + '\n '); } const b = $('#terminal .body'); b.scrollTop = b.scrollHeight; };
  cmd.onkeydown = e => { Sound.play('key'); const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (d) { e.preventDefault(); back = clamp(back + d, 0, past.length); cmd.value = past[back] || ''; } if (e.key === 'Tab' && cmd.value) { const [c, ...a] = cmd.value.split(' '), pool = a.length ? (c === 'fly' ? cities : Object.keys(OPEN)) : Object.keys(CMD), m = pool.find(k => k.startsWith(a.length ? a.join(' ') : c)); if (m) { e.preventDefault(); cmd.value = a.length ? c + ' ' + m : m; } } };
  $('#terminal .body').onclick = () => { if (!String(getSelection())) cmd.focus(); }; Windows.on('terminal', 'open', () => setTimeout(() => { if (!small()) cmd.focus(); }, 40));

  /* ---------- Screensaver: the whole trip, over and over ---------- */
  let saving = false, still = performance.now(), sx = 0, sy = 0;
  async function saver(on) {
    if (on === saving) return; saving = on; $('#saver').hidden = !on; body.classList.toggle('saving', on); due = performance.now() + STAY; if (!on || calm.matches) return;
    while (saving) { guided = true; await World.fly(World.at + 1, 5200, 1); await new Promise(r => setTimeout(r, STAY)); }
  }
  for (const e of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(e, v => { if (e === 'pointermove' && Math.hypot(v.clientX - sx, v.clientY - sy) < 4) return; sx = v.clientX || sx; sy = v.clientY || sy; still = performance.now(); if (saving && performance.now() - woke > 700) saver(false); }, { passive: true });
  let woke = 0; const start = ACT.saver[1]; ACT.saver[1] = () => { woke = performance.now(); start(); };
  setInterval(() => { if (!saving && !document.hidden && performance.now() - still > 180000 && !['play', 'trailer', 'bricks'].some(Windows.isOpen) && document.activeElement.tagName !== 'IFRAME') ACT.saver[1](); }, 5000);

  /* ---------- Keyboard ---------- */
  addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA/.test(e.target.tagName); if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); search(box.hidden); return; }
    if (e.key === 'Escape' && !box.hidden) return search(false); if (e.key === 'Escape' && Windows.front) Windows.close(Windows.front);
  });

  /* ---------- Where the greeting and the landmark stand ----------
     With room for windows on both sides they stay in the middle. On a smaller
     screen they move left, clear of the Projects window. */
  function layout() { const one = innerWidth > 820 && innerWidth < 1360, free = one ? innerWidth - 480 : innerWidth, c = free / 2; root.style.setProperty('--cx', c + 'px'); root.style.setProperty('--free', (one ? free - 40 : innerWidth > 820 ? innerWidth - 2 * 440 : innerWidth * .92) + 'px'); World.centre(c / innerWidth); }
  addEventListener('resize', layout); layout();

  /* ---------- The opening: start in India, then the windows arrive ---------- */
  function settle() { if (small()) return; if (innerWidth >= 1360) Windows.open('journey', { silent: true }); Windows.open('games', { silent: true }); }

  for (const k in set) apply(k); clock(); $$('.cities button').forEach((b, i) => b.setAttribute('aria-pressed', i === World.at));
  let seen = false; try { seen = sessionStorage.getItem('jai-seen') === '1'; sessionStorage.setItem('jai-seen', '1'); } catch (e) {}
  const linked = location.hash.length > 1;
  if (linked) { if (!route(location.hash, { silent: true })) settle(); }
  else if (seen || calm.matches) settle();
  else { World.jump(0); stop(0); $('#trip-name').textContent = CITY[0].name; words(HELLO[0], STORY[0]); clock(); let touched = false; Windows.on('*', 'open', () => { touched = true; }); setTimeout(() => { if (!touched) settle(); }, 3200); }
  /* New Year's Eve gets fireworks over Toronto. */
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto', month: '2-digit', day: '2-digit' });
  if (day === '12-31' || day === '01-01') { World.on('arrive', i => i === H && World.fireworks(7)); if (World.at === H) setTimeout(() => World.at === H && World.fireworks(7), 1200); }
})();
