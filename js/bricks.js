/* Brick Breaker. Each level is a city, and the wallpaper travels with you. */
const Bricks = (() => {
  const cv = $('#brick-canvas'), g = cv.getContext('2d'), W = 960, H = 720, calm = matchMedia('(prefers-reduced-motion: reduce)');
  /* One letter per brick. a to d are shades, # needs two hits, + drops a power-up. */
  const LEVELS = [
    ['India', '#e6eeff', [
      '........#........', '.......###.......', '......##+##......', '#.....#####.....#', 'b...c..###..c...b', 'b..ccc.###.ccc..b', 'b.##+#######+##.b', 'b.##a##a+a##a##.b', 'b.##a##aaa##a##.b', 'aaaaaaaaaaaaaaaaa']],
    ['Dubai', '#c9dcff', [
      '........#........', '........#........', '........+........', '.......###.......', '..b....###....b..', '..bb...#+#...bb..', '..bbb..###...bbb.', 'a.bbb.#####.ab+.a', 'aa+bb.##+##.aabba', 'aaaaaa#####aaaaaa']],
    ['Florida', '#a9c8ff', [
      '.....#####.......', '...##.....##.....', '..#...bbb...#..c.', '..#..b.+.b..#.ccc', '.#...b.#.b...#cc.', '.#...b.+.b...#.c.', '..#...bbb...#..c.', 'a.#...#.#...#.ac.', 'aa.##.#.#.##.aaca', 'aa+aaaaaaaaaa+aaa']],
    ['Toronto', '#ffffff', [
      '........#........', '........#........', '......+###+......', '.....#######.....', '..c....###....d..', '.cc.b...#...ddd..', '.cc.bb..#..bddd.c', '.cc+bbb.#.bbd+d.c', 'accabbb.#.bbddacc', 'aaaaaaa###aaaaaaa']],
  ];
  const TONE = { a: '#2c62ea', b: '#5b8dff', c: '#8db3ff', d: '#a9c4ff', '+': '#ffffff' };
  const COLS = 17, BW = 50, BH = 24, GAP = 4, OX = (W - COLS * (BW + GAP) + GAP) / 2, OY = 74;
  let mode = 'title', level = 0, score = 0, lives = 3, best = 0, bricks = [], balls = [], drops = [], bits = [], pad = { x: W / 2, w: 150, t: 0 }, keys = {}, shake = 0, last = 0, raf = 0, wait = 0;
  try { best = +localStorage.getItem('jai-bricks') || 0; } catch (e) {}

  function load(i) {
    level = i; bricks = []; drops = []; pad.w = 150; pad.t = 0;
    LEVELS[i][2].forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') bricks.push({ x: OX + x * (BW + GAP), y: OY + y * (BH + GAP), c, hp: c === '#' ? 2 : 1, in: calm.matches ? 1 : -(x * .03 + y * .06) }); }));
    serve(); World.fly(i);
  }
  function serve() { balls = [{ x: pad.x, y: H - 62, vx: 0, vy: 0, held: true, trail: [] }]; }
  const speed = () => 470 + level * 45;
  function launch() { for (const b of balls) if (b.held) { b.held = false; const a = -Math.PI / 2 + (Math.random() - .5) * .7; b.vx = Math.cos(a) * speed(); b.vy = Math.sin(a) * speed(); Sound.play('launch'); } }
  function press() { if (mode === 'title' || mode === 'over' || mode === 'won') { score = 0; lives = 3; mode = 'play'; load(0); } else if (mode === 'pause') mode = 'play'; else launch(); start(); }
  function hit(b) {
    b.hp--; Sound.play('brick', 1 + (OY + 280 - b.y) / 400); if (b.hp > 0) { b.flash = 1; score += 5; return; }
    bricks.splice(bricks.indexOf(b), 1); score += b.c === '#' ? 25 : 10; const c = b.c === '#' ? LEVELS[level][1] : TONE[b.c];
    if (!calm.matches) for (let i = 0; i < 9; i++) bits.push({ x: b.x + Math.random() * BW, y: b.y + Math.random() * BH, vx: (Math.random() - .5) * 260, vy: (Math.random() - .7) * 260, l: 1, c });
    if (b.c === '+') drops.push({ x: b.x + BW / 2, y: b.y, k: drops.length + bricks.length & 1 ? 'balls' : 'wide' });
    if (score > best) { best = score; try { localStorage.setItem('jai-bricks', best); } catch (e) {} }
  }
  function step(d) {
    const v = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0); pad.x = clamp(pad.x + v * 820 * d, pad.w / 2 + 8, W - pad.w / 2 - 8);
    if (pad.t > 0 && (pad.t -= d) <= 0) pad.w = 150;
    for (const b of [...balls]) {
      if (b.held) { b.x = pad.x; b.y = H - 62; continue; }
      const n = Math.ceil(Math.hypot(b.vx, b.vy) * d / 7);
      for (let i = 0; i < n; i++) {
        b.x += b.vx * d / n; b.y += b.vy * d / n;
        if (b.x < 11 && b.vx < 0 || b.x > W - 11 && b.vx > 0) { b.vx *= -1; Sound.play('wall'); } if (b.y < 55 && b.vy < 0) { b.vy *= -1; Sound.play('wall'); }
        if (b.vy > 0 && b.y > H - 53 && b.y < H - 32 && Math.abs(b.x - pad.x) < pad.w / 2 + 9) { const a = clamp((b.x - pad.x) / (pad.w / 2), -1, 1) * 1.08, s = Math.min(760, Math.hypot(b.vx, b.vy) * 1.012); b.vx = Math.sin(a) * s; b.vy = -Math.cos(a) * s; b.y = H - 53; Sound.play('paddle'); }
        const k = bricks.find(q => b.x > q.x - 9 && b.x < q.x + BW + 9 && b.y > q.y - 9 && b.y < q.y + BH + 9);
        if (k) { const l = Math.min(Math.abs(b.x - k.x + 9), Math.abs(b.x - k.x - BW - 9)), t = Math.min(Math.abs(b.y - k.y + 9), Math.abs(b.y - k.y - BH - 9)); if (l < t) b.vx = Math.abs(b.vx) * (b.x < k.x + BW / 2 ? -1 : 1); else b.vy = Math.abs(b.vy) * (b.y < k.y + BH / 2 ? -1 : 1); hit(k); }
      }
      if (Math.abs(b.vy) < 60) b.vy = b.vy < 0 ? -60 : 60;
      b.trail.unshift([b.x, b.y]); b.trail.length = Math.min(b.trail.length, 9); if (b.y > H + 20) balls.splice(balls.indexOf(b), 1);
    }
    for (const p of [...drops]) { p.y += 170 * d; if (p.y > H - 56 && p.y < H - 30 && Math.abs(p.x - pad.x) < pad.w / 2 + 16) { drops.splice(drops.indexOf(p), 1); Sound.play('power'); score += 20; if (p.k === 'wide') { pad.w = 230; pad.t = 14; } else { const b = balls.find(b => !b.held); if (b) for (const s of [-.45, .45]) { const a = Math.atan2(b.vy, b.vx) + s, q = Math.hypot(b.vx, b.vy); balls.push({ x: b.x, y: b.y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, trail: [] }); } } } else if (p.y > H + 20) drops.splice(drops.indexOf(p), 1); }
    if (!balls.length) { lives--; shake = calm.matches ? 0 : 1; Sound.play('lose'); if (lives) serve(); else { mode = 'over'; Facecam.say('One more go?'); } }
    if (!bricks.length) { if (level < LEVELS.length - 1) { mode = 'next'; wait = 1.1; Sound.play('win'); } else { mode = 'won'; Sound.play('win'); World.fireworks(10); Facecam.say('You cleared the whole trip!'); } }
  }
  const text = (s, x, y, size, col = '#fff', al = 'center', wt = 600) => { g.font = `${wt} ${size}px Geist, sans-serif`; g.textAlign = al; g.fillStyle = col; g.fillText(s, x, y); };
  const tap = matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click', round = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  function draw(d) {
    const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#071340'); q.addColorStop(1, '#123093'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = q; g.fillRect(0, 0, W, H);
    if (shake > 0) { shake -= d * 3; g.translate((Math.random() - .5) * 14 * shake, (Math.random() - .5) * 14 * shake); }
    for (const b of bricks) { b.in = Math.min(1, b.in + d * 2.6); const k = clamp(b.in, 0, 1); if (!k) continue; g.globalAlpha = k; const y = b.y - (1 - k) ** 2 * 40; g.fillStyle = b.c === '#' ? (b.hp > 1 ? LEVELS[level][1] : '#7da5ff') : TONE[b.c]; round(b.x, y, BW, BH, 5); if (b.c === '+') { g.fillStyle = '#1f5bff'; g.fillRect(b.x + BW / 2 - 7, y + BH / 2 - 1.5, 14, 3); g.fillRect(b.x + BW / 2 - 1.5, y + BH / 2 - 7, 3, 14); } if (b.flash > 0) { b.flash -= d * 5; g.globalAlpha = clamp(b.flash, 0, 1); g.fillStyle = '#fff'; round(b.x, y, BW, BH, 5); } }
    g.globalAlpha = 1; for (let i = bits.length; i--;) { const b = bits[i]; b.l -= d * 1.8; if (b.l <= 0) { bits.splice(i, 1); continue; } b.vy += 700 * d; b.x += b.vx * d; b.y += b.vy * d; g.globalAlpha = b.l; g.fillStyle = b.c; g.fillRect(b.x, b.y, 7, 7); }
    g.globalAlpha = 1; for (const p of drops) { g.fillStyle = '#fff'; round(p.x - 27, p.y - 13, 54, 26, 13); text(p.k === 'wide' ? 'wide' : 'x3', p.x, p.y + 6, 17, '#1243c9'); }
    if (mode !== 'title') { g.fillStyle = '#fff'; round(pad.x - pad.w / 2, H - 44, pad.w, 15, 7.5); }
    for (const b of balls) { if (mode === 'title') break; b.trail.forEach(([x, y], i) => { g.globalAlpha = .25 * (1 - i / 9); g.fillStyle = '#8db3ff'; g.beginPath(); g.arc(x, y, 9 - i * .7, 0, 7); g.fill(); }); g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, 9, 0, 7); g.fill(); }
    if (mode !== 'title') { text(LEVELS[level][0], 24, 38, 24, '#fff', 'left'); text(String(score), W / 2, 38, 26); for (let i = 0; i < lives; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc(W - 30 - i * 28, 30, 9, 0, 7); g.fill(); } }
    if (mode === 'play' && balls[0] && balls[0].held) text(tap === 'Tap' ? 'Tap to launch' : 'Click or press space to launch', W / 2, H - 120, 24, '#c9dcff', 'center', 500);
    const card = { title: ['Brick Breaker', 'Four stops, from India to Toronto.', tap + ' to play'], over: ['Game over', `You scored ${score}. Your best is ${best}.`, tap + ' to try again'], won: ['You made it to Toronto', `You scored ${score}. Your best is ${best}.`, tap + ' to play again'], pause: ['Paused', '', tap + ' to keep going'] }[mode];
    if (card) { if (mode !== 'title') { g.fillStyle = '#071340cc'; g.fillRect(0, 0, W, H); } text(card[0], W / 2, H / 2 + (mode === 'title' ? 130 : -20), 64); text(card[1], W / 2, H / 2 + (mode === 'title' ? 176 : 28), 26, '#c9dcff', 'center', 400); const y = H / 2 + (mode === 'title' ? 212 : 66); g.fillStyle = '#fff'; round(W / 2 - 130, y, 260, 60, 15); text(card[2], W / 2, y + 39, 25, '#1243c9'); }
  }
  function loop(t) { raf = 0; if (!Windows.isOpen('bricks')) return; const d = Math.min(.033, (t - last) / 1000 || 0); last = t; if (mode === 'play') step(d); if (mode === 'next' && (wait -= d) <= 0) { mode = 'play'; load(level + 1); } draw(d); raf = requestAnimationFrame(loop); }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  const at = e => { const r = cv.getBoundingClientRect(), k = Math.min(r.width / W, r.height / H); return (e.clientX - r.x - (r.width - W * k) / 2) / k; };
  cv.addEventListener('pointermove', e => { pad.x = clamp(at(e), pad.w / 2 + 8, W - pad.w / 2 - 8); }); cv.addEventListener('pointerdown', e => { cv.focus(); if (e.pointerType !== 'mouse') cv.setPointerCapture(e.pointerId); pad.x = clamp(at(e), pad.w / 2 + 8, W - pad.w / 2 - 8); if (mode !== 'play' || e.pointerType === 'mouse') press(); }); cv.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && mode === 'play') launch(); });
  addEventListener('keydown', e => { if (Windows.front !== 'bricks' || e.target.tagName === 'INPUT') return; if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault(); if (e.key === ' ' && !e.repeat && !(e.target.tagName === 'BUTTON')) press(); if (e.key === 'p' && (mode === 'play' || mode === 'pause')) mode = mode === 'play' ? 'pause' : 'play'; keys[e.key] = true; }); addEventListener('keyup', e => { keys[e.key] = false; });
  const pause = () => { if (mode === 'play') mode = 'pause'; keys = {}; };
  /* The title screen shows the Toronto bricks behind the text. */
  function title() { bricks = []; LEVELS[3][2].forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') bricks.push({ x: OX + x * (BW + GAP), y: OY + 20 + y * (BH + GAP), c, hp: 2, in: calm.matches ? 1 : -(x * .02 + y * .04) }); })); level = 3; }
  Windows.on('bricks', 'open', () => { if (mode === 'title') title(); start(); setTimeout(() => cv.focus({ preventScroll: true }), 30); }); Windows.on('bricks', 'min', pause); Windows.on('bricks', 'close', () => { mode = 'title'; World.fly(World.HOME); }); Windows.on('*', 'focus', id => { if (id !== 'bricks') pause(); }); document.addEventListener('visibilitychange', () => document.hidden && pause());
  /* While you play, Jai watches the ball. */
  Facecam.watch(() => { const b = balls[0]; if (mode !== 'play' || !b || !Windows.isOpen('bricks')) return null; const r = cv.getBoundingClientRect(); return { x: r.x + b.x / W * r.width, y: r.y + b.y / H * r.height }; });
  return { get state() { return { mode, level, score, lives, left: bricks.length, ball: balls[0] && balls[0].x / W }; } };
})();
