(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = n => n.toLocaleString('en-US'), rand = (a, b) => a + Math.random() * (b - a);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

/* real names and prices from the game's shop */
const HEROES = [
  ['andrew', 'Andrew', 0, 'The original kung fu kid. Q: Spin Dash', '#ff7a59', '#c22a3c', '#6e1020'],
  ['ninja', 'Ninja Andrew', 4000, 'Hood, mask and red scarf. Q: Smoke Bomb', '#6f7fb8', '#39447a', '#1b2247'],
  ['monk', 'Monk Andrew', 10000, 'Orange robe and prayer beads. Q: Cloud Float', '#ffd65c', '#e39412', '#7c4a00'],
  ['samurai', 'Samurai Andrew', 24000, 'Red armor and a horned helmet. Q: Iai Slash', '#f7b2a0', '#c95a63', '#6b2030'],
  ['robot', 'Robo Andrew', 48000, 'Metal body and laser visor. Q: Laser Visor', '#45d5e8', '#13739c', '#083c57'],
  ['dragon', 'Dragon Andrew', 80000, 'Scales, horns and a tail. Q: Wing Flap', '#ffe07a', '#7fae35', '#365312'],
  ['shadow', 'Shadow Andrew', 135000, 'Glowing eyes and a dark aura. Q: Shadow Step', '#cf9bff', '#6f3ac4', '#351668'],
  ['golden', 'Golden Andrew', 200000, 'Solid gold, shining bright. Q: Gold Rush', '#ff8a6b', '#a3283f', '#560f20'],
  ['galaxy', 'Galaxy Andrew', 1000000, 'Made of stars. Smashes oni stones. Q: Black Hole', '#ff8fdc', '#5b3fd6', '#25146e']];
const BLADES = [['katana', 'Classic Katana', 0], ['bamboo', 'Bamboo Sword', 3000], ['staff', 'Bo Staff', 7500], ['gold', 'Golden Katana', 15000], ['fire', 'Fire Blade', 24000], ['ice', 'Frost Blade', 36000], ['shadow', 'Shadow Katana', 54000], ['thunder', 'Thunder Blade', 75000], ['dragon', 'Dragon Glaive', 105000], ['cosmic', 'Cosmic Dragon Katana', 150000]];
const SETS = {
  k: ['Sunset Temple', 'Bamboo Forest', 'Snowy Peaks', 'Desert Canyon', 'Ocean Harbor', 'Moonlit Night', 'Volcano Island', 'Blossom Garden', 'Thunder Peaks', 'Galaxy Dojo'].map((n, i) => [n, `world${i + 1}`]),
  b: [['Bonk Yard', 'map-park'], ['Domino Town', 'map-domino'], ['Snowy Peak', 'map-snow'], ['Moon Base', 'map-moon'], ['Pirate Beach', 'map-beach']],
  r: [['Sunny Side', 'track-sunny'], ['Palm Bay', 'track-beach'], ['Canyon Run', 'track-canyon'], ['Frosty Pass', 'track-frost'], ['Neon City', 'track-neon'], ['Lava Loop', 'track-lava']] };

/* ---- sound (off until asked for) ---- */
let ac, sound = store.get('ag-sound') === '1';
const snd = $('#snd'), paintSnd = () => snd.setAttribute('aria-pressed', sound);
paintSnd();
function beep(f0, f1, d = .09, type = 'triangle', v = .09) {
  if (!sound) return;
  try {
    ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
  } catch {}
}
snd.onclick = () => { sound = !sound; store.set('ag-sound', sound ? '1' : '0'); paintSnd(); beep(600, 1200, .15); };
$$('.btn').forEach(b => b.addEventListener('pointerenter', () => beep(420, 520, .05)));

/* ---- build the lists ---- */
$$('h1>span').forEach((l, k) => { l.innerHTML = [...l.textContent].map((c, i) => `<span class="ch" style="--i:${i + k * 6}">${c}</span>`).join(''); });
$('#reel').innerHTML = HEROES.map(([id, n, p, t, a, b, d], i) => `<button class="hc" data-h="${i}" style="--a:${a};--b:${b};--d:${d}"><img src="assets/chars-${id}.webp" alt="" loading="lazy" width="640" height="720"><b>${n}</b><span>${t}</span><i><span class="coin" style="margin:0;min-height:0"></span>${p ? fmt(p) : 'Free'}</i></button>`).join('');
const belt = BLADES.map(([id, n, p]) => `<div class="bl"><img src="assets/weapons-${id}.webp" alt="" width="640" height="190"><b>${n}</b><span>${p ? fmt(p) + ' coins' : 'Yours from the start'}</span></div>`).join('');
$('#belt').innerHTML = belt + `<div aria-hidden="true" style="display:contents">${belt}</div>`;
const words = ['Kung fu flips', 'Rocket launchers', 'Oni stones', 'Tornado makers', 'Dragon Storms', 'Falling anvils', 'Cosmic katanas', 'Bubble guns', 'Hot dog cars', 'Huge drifts'].map(w => `<span>${w}</span>`).join('');
$('#tape').innerHTML = words.repeat(4);

/* ---- hero scenes ---- */
const SCENES = [[1, 0], [10, 8], [5, 3], [7, 5], [8, 1], [6, 7]];
const sky = $('#sky'), fighter = $('#fighter'), dots = $('#dots'), hero = $('#hero');
sky.innerHTML = SCENES.map(() => '<div></div>').join('');
dots.innerHTML = SCENES.map(([w]) => `<button aria-label="${SETS.k[w - 1][0]}"></button>`).join('');
let scene = -1, timer;
function show(n, h) {
  scene = (n + SCENES.length) % SCENES.length;
  const [w, hh] = SCENES[scene], el = sky.children[scene];
  el.style.backgroundImage = `url(assets/world${w}.webp)`;
  [...sky.children].forEach((d, i) => d.classList.toggle('on', i === scene));
  [...dots.children].forEach((d, i) => { d.classList.toggle('on', i === scene); d.setAttribute('aria-pressed', i === scene); });
  const img = new Image(); img.src = `assets/chars-${HEROES[h ?? hh][0]}.webp`;
  img.decode().catch(() => {}).then(() => { $('img', fighter).src = img.src; fighter.classList.remove('in'); void fighter.offsetWidth; fighter.classList.add('in'); });
  clearTimeout(timer); if (!calm) timer = setTimeout(() => heroSeen && !document.hidden ? show(scene + 1) : wait(), 8000);
}
function wait() { timer = setTimeout(() => heroSeen && !document.hidden ? show(scene + 1) : wait(), 1500); }
let heroSeen = true;
[...dots.children].forEach((d, i) => d.onclick = () => { show(i); beep(500, 800); });
show(0);
$('#reel').addEventListener('click', e => { const c = e.target.closest('.hc'); if (!c) return; beep(300, 900, .2); scrollTo({ top: 0 }); setTimeout(() => show(scene + 1, +c.dataset.h), calm ? 0 : 450); });

/* ---- slice the flying stuff ---- */
const cv = $('#fx'), g = cv.getContext('2d'), purse = $('#purse');
let W = 0, H = 0, coins = +store.get('ag-coins') || 0, things = [], bits = [], trail = [], petals = [], pops = [], last = 0, next = .9, raf = 0;
$('#purseN').textContent = fmt(coins);
const KIND = {
  melon(c, r) { disc(c, r, '#2f9e44'); c.strokeStyle = '#176b2c'; c.lineWidth = r * .16; for (const k of [-.55, 0, .55]) { c.beginPath(); c.ellipse(0, 0, Math.abs(k) * r + .1, r * .93, 0, k < 0 ? Math.PI / 2 : -Math.PI / 2, k < 0 ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); } gloss(c, r); },
  orange(c, r) { disc(c, r, '#ff922b'); gloss(c, r); c.fillStyle = '#2f9e44'; c.beginPath(); c.ellipse(r * .2, -r * .95, r * .32, r * .15, -.5, 0, 7); c.fill(); },
  lantern(c, r) { c.fillStyle = '#e03131'; c.beginPath(); c.ellipse(0, 0, r * .86, r, 0, 0, 7); c.fill(); c.strokeStyle = '#ff8787'; c.lineWidth = 2; for (const k of [.3, .62]) { c.beginPath(); c.ellipse(0, 0, r * k, r, 0, 0, 7); c.stroke(); } c.fillStyle = '#ffc93c'; c.fillRect(-r * .42, -r * 1.12, r * .84, r * .24); c.fillRect(-r * .42, r * .88, r * .84, r * .24); },
  crate(c, r) { const s = r * .88; c.fillStyle = '#c9803f'; c.fillRect(-s, -s, s * 2, s * 2); c.strokeStyle = '#7a4419'; c.lineWidth = r * .2; c.strokeRect(-s, -s, s * 2, s * 2); c.beginPath(); c.moveTo(-s, -s); c.lineTo(s, s); c.stroke(); } };
const JUICE = { melon: '#ff4d5e', orange: '#ffc078', lantern: '#ffe066', crate: '#e0a46c' };
function disc(c, r, f) { c.fillStyle = f; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); }
function gloss(c, r) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-r * .38, -r * .42, r * .26, r * .15, -.7, 0, 7); c.fill(); }
function size() { const d = Math.min(devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
new ResizeObserver(size).observe(hero); size();
for (let i = 0; i < 34; i++) petals.push({ x: rand(0, 1), y: rand(0, 1), s: rand(3, 7), v: rand(.03, .08), p: rand(0, 7) });
function toss() {
  const small = W < 760, k = Object.keys(KIND)[Math.random() * 4 | 0], x = rand(small ? .12 : .38, .9) * W, up = Math.sqrt(2 * 620 * H * rand(.55, .8));
  things.push({ k, x, y: H + 50, vx: (W * .62 - x) * rand(.1, .3), vy: -up, r: small ? rand(23, 30) : rand(30, 44), a: rand(0, 6), w: rand(-3, 3) });
}
function slice(t, ang) {
  t.dead = 1;
  for (const s of [-1, 1]) bits.push({ half: s, k: t.k, r: t.r, x: t.x, y: t.y, a: t.a, cut: ang, w: s * rand(2, 5), vx: t.vx - Math.sin(ang) * s * 130, vy: t.vy * .4 + Math.cos(ang) * s * 130, life: 2 });
  for (let i = 0; i < 16; i++) bits.push({ c: JUICE[t.k], r: rand(2, 7), x: t.x, y: t.y, vx: rand(-280, 280), vy: rand(-380, 120), life: rand(.4, .9) });
  pops.push({ x: t.x, y: t.y, t: 0 });
  coins += 5; $('#purseN').textContent = fmt(coins); store.set('ag-coins', coins);
  purse.classList.remove('hit'); void purse.offsetWidth; purse.classList.add('hit');
  beep(1500, 300, .1, 'sawtooth', .05); setTimeout(() => beep(900, 1400, .1), 60);
}
function near(ax, ay, bx, by, t) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((t.x - ax) * dx + (t.y - ay) * dy) / l)); return Math.hypot(ax + u * dx - t.x, ay + u * dy - t.y) < t.r + 6; }
function blade(e) {
  const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, p = trail.at(-1);
  if (p && p.t > .02) for (const t of things) if (!t.dead && near(p.x, p.y, x, y, t)) slice(t, Math.atan2(y - p.y, x - p.x));
  trail.push({ x, y, t: .22 });
}
hero.addEventListener('pointermove', blade);
hero.addEventListener('pointerdown', e => { const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const t = things.find(t => !t.dead && Math.hypot(t.x - x, t.y - y) < t.r + 16); if (t) { trail = [{ x: x - 70, y: y + 30, t: .22 }, { x: x + 70, y: y - 30, t: .22 }]; slice(t, -.4); } });
if (matchMedia('(pointer:coarse)').matches) $('#hint').textContent = 'Tap the flying stuff to slice it';
function frame(ts) {
  const dt = Math.min(.034, (ts - last) / 1000 || 0); last = ts; g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,214,224,.8)';
  for (const p of petals) { p.y += p.v * dt * 1.6; p.x -= p.v * dt; p.p += dt * 2; if (p.y > 1.02 || p.x < -.02) { p.y = -.02; p.x = rand(.1, 1.3); } g.save(); g.translate(p.x * W + Math.sin(p.p) * 12, p.y * H); g.rotate(p.p); g.beginPath(); g.ellipse(0, 0, p.s, p.s * .5, 0, 0, 7); g.fill(); g.restore(); }
  if ((next -= dt) < 0) { toss(); if (Math.random() < .35) toss(); next = rand(.7, 1.5); }
  for (const t of things) { t.vy += 620 * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.a += t.w * dt; g.save(); g.translate(t.x, t.y); g.rotate(t.a); KIND[t.k](g, t.r); g.restore(); }
  things = things.filter(t => !t.dead && t.y < H + 90);
  for (const b of bits) {
    b.life -= dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.save(); g.translate(b.x, b.y);
    if (b.half) { b.sp = (b.sp || 0) + b.w * dt; g.rotate(b.cut + b.sp); g.beginPath(); g.rect(-b.r * 2, b.half > 0 ? 0 : -b.r * 2, b.r * 4, b.r * 2); g.clip(); g.save(); g.rotate(b.a - b.cut); KIND[b.k](g, b.r); g.restore(); g.fillStyle = JUICE[b.k]; g.beginPath(); g.ellipse(0, 0, b.r * .92, b.r * .2, 0, 0, 7); g.fill(); }
    else { g.globalAlpha = Math.min(1, b.life * 3); disc(g, b.r, b.c); }
    g.restore();
  }
  bits = bits.filter(b => b.life > 0 && b.y < H + 90);
  g.font = '400 24px "Bowlby One",sans-serif'; g.textAlign = 'center';
  for (const p of pops) { p.t += dt; g.globalAlpha = Math.max(0, 1 - p.t * 1.3); g.lineWidth = 6; g.strokeStyle = '#0b1024'; g.fillStyle = '#ffc93c'; g.strokeText('+5', p.x, p.y - p.t * 80); g.fillText('+5', p.x, p.y - p.t * 80); } g.globalAlpha = 1;
  pops = pops.filter(p => p.t < .8);
  for (const p of trail) p.t -= dt; trail = trail.filter(p => p.t > 0);
  g.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i]; for (const [c, w] of [['rgba(255,201,60,.55)', 15], ['#fff', 5]]) { g.strokeStyle = c; g.lineWidth = w * b.t / .22; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } }
  raf = heroSeen ? requestAnimationFrame(frame) : 0;
}
if (!calm) raf = requestAnimationFrame(frame);
new IntersectionObserver(([e]) => { heroSeen = e.isIntersecting; if (heroSeen && !raf && !calm) { last = 0; raf = requestAnimationFrame(frame); } }).observe(hero);

/* ---- fighter leans toward the pointer, cabinets turn with it ---- */
if (!calm && matchMedia('(hover:hover)').matches) {
  hero.addEventListener('pointermove', e => { fighter.style.translate = `${(e.clientX / innerWidth - .5) * -34}px ${(e.clientY / innerHeight - .5) * -16}px`; });
  $$('.slot').forEach(s => {
    const cab = $('.cab', s);
    s.addEventListener('pointermove', e => { const r = s.getBoundingClientRect(); cab.style.setProperty('--ry', `${-20 + ((e.clientX - r.left) / r.width - .5) * 34}deg`); cab.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - .5) * -7}deg`); });
    s.addEventListener('pointerleave', () => { cab.style.removeProperty('--ry'); cab.style.removeProperty('--rx'); });
  });
}

/* ---- reveal, count up, play videos only while visible ---- */
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; seen.unobserve(e.target); e.target.classList.add('in');
  if (!calm) $$('[data-n]', e.target).forEach(b => { const n = +b.dataset.n, t0 = performance.now(); (function f(t) { const k = Math.max(0, Math.min(1, (t - t0) / 1300)); b.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); })(t0); });
}), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(e => seen.observe(e));
const vids = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (calm) return; if (on) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '120px' });
$$('video').forEach(v => vids.observe(v));

/* ---- heroes reel ---- */
$$('[data-go]').forEach(b => b.onclick = () => { $('#reel').scrollBy({ left: b.dataset.go * Math.max(246, $('#reel').clientWidth * .7), behavior: calm ? 'auto' : 'smooth' }); beep(400, 600, .06); });

/* ---- worlds ---- */
const fan = $('#fan'); let auto;
function open(b) { [...fan.children].forEach(c => { c.classList.toggle('on', c === b); c.setAttribute('aria-pressed', c === b); }); }
function deal(k) { fan.innerHTML = SETS[k].map(([n, f], i) => `<button style="--i:${i};--bx:${k === 'k' ? 68 : 50}%;background-image:url(assets/${f}.webp)" aria-label="${n}"><b>${n}</b><span>${n}</span></button>`).join(''); open(fan.children[0]); }
deal('k');
fan.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { open(b); beep(300, 500, .07); } });
fan.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') open(b); });
$$('[data-set]').forEach(t => t.onclick = () => { $$('[data-set]').forEach(o => o.setAttribute('aria-selected', o === t)); deal(t.dataset.set); });
if (!calm) setInterval(() => { if (document.hidden || fan.matches(':hover,:focus-within')) return; const r = fan.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) open($('.on', fan)?.nextElementSibling || fan.children[0]); }, 3200);

/* ---- navigation ---- */
const links = $$('.rail a'), secs = links.map(a => $(a.getAttribute('href') === '#top' ? '#hero' : a.getAttribute('href')));
function track() { $('.top').classList.toggle('stuck', scrollY > 40); let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) k = i; }); links.forEach((a, i) => a.classList.toggle('on', i === k)); }
addEventListener('scroll', track, { passive: true }); track();
const wipe = $('#wipe');
$$('a.play').forEach(a => a.addEventListener('click', e => { if (calm || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); wipe.classList.add('go'); beep(988, 990, .08, 'square', .05); setTimeout(() => beep(1319, 1320, .3, 'square', .05), 80); setTimeout(() => { location.href = a.href; }, 780); }));
addEventListener('pageshow', () => wipe.classList.remove('go'));
})();
