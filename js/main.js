(() => {
// Ganti sesuai keinginan. Contoh: NAMA_ANAK = 'Ressa'
const NAMA_ANAK = '';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (NAMA_ANAK) $$('.child').forEach(e => e.textContent = 'anakmu, ' + NAMA_ANAK);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

/* kelopak & cahaya melayang: satu canvas agar ringan */
const cv = $('#petals'), cx = cv.getContext('2d'); let W, H, parts = [];
const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); };
size(); addEventListener('resize', size);
const make = (burst, x, y) => ({ burst, life: 90 + Math.random() * 60, glow: !burst && Math.random() < .45,
  x: x ?? Math.random() * W, y: y ?? Math.random() * H, r: Math.random() * 5 + 4, a: Math.random() * 6,
  vx: burst ? (Math.random() - .5) * 5 : (Math.random() - .5) * .3, vy: burst ? -Math.random() * 6 - 1 : Math.random() * .45 + .2,
  c: ['#C78D9B', '#D8A7A0', '#E4C99D', '#a86576'][Math.random() * 4 | 0] });
if (!calm) {
  for (let i = 0; i < (innerWidth < 700 ? 12 : 22); i++) parts.push(make(false));
  const draw = () => {
    cx.clearRect(0, 0, W, H);
    parts = parts.filter(p => !p.burst || (p.y < H + 20 && --p.life > 0));
    for (const p of parts) {
      p.a += .012; p.x += p.vx + Math.sin(p.a) * .3; p.y += p.glow ? -p.vy * .4 : p.vy;
      if (p.burst) { p.vy = Math.min(p.vy + .07, 1.6); p.vx *= .98; }
      else { if (p.y > H + 12) p.y = -10; if (p.y < -12) p.y = H + 10; }
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c;
      if (p.glow) { cx.globalAlpha = .25 + Math.sin(p.a * 4) * .18; cx.shadowColor = '#E4C99D'; cx.shadowBlur = 10; cx.beginPath(); cx.arc(0, 0, 1.8, 0, 7); }
      else { cx.globalAlpha = p.burst ? Math.min(.75, p.life / 60) : .3; cx.beginPath(); cx.moveTo(0, -p.r); cx.bezierCurveTo(p.r, -p.r * .6, p.r * .7, p.r * .7, 0, p.r); cx.bezierCurveTo(-p.r * .7, p.r * .7, -p.r, -p.r * .6, 0, -p.r); }
      cx.fill(); cx.restore();
    }
    requestAnimationFrame(draw);
  }; draw();
}
const burst = (el, n = 45) => { if (calm) return; const b = el.getBoundingClientRect(); for (let i = 0; i < n * .6; i++) parts.push(make(true, b.x + b.width / 2, b.y + b.height / 2)); };

/* musik */
const audio = $('#audio'), mb = $('#music');
const sync = () => { const on = !audio.paused; mb.classList.toggle('on', on); mb.setAttribute('aria-pressed', on); mb.setAttribute('aria-label', on ? 'Matikan musik' : 'Nyalakan musik'); $('#musicText').textContent = on ? 'Musik' : 'Musik mati'; };
audio.onplay = audio.onpause = sync;
mb.onclick = () => audio.paused ? audio.play().catch(sync) : audio.pause();
let wasPlaying = false;
document.addEventListener('visibilitychange', () => { if (document.hidden) { wasPlaying = !audio.paused; audio.pause(); } else if (wasPlaying) audio.play().catch(sync); });

/* pembuka */
$('#openBtn').onclick = e => {
  e.target.disabled = true; audio.volume = .6; audio.play().catch(sync); mb.hidden = false; sync();
  $('#openEnv').classList.add('open'); burst($('#openEnv'), 60);
  setTimeout(() => { scrollTo(0, 0); $('#opening').classList.add('gone'); document.body.classList.remove('locked'); watch(); }, calm ? 100 : 2100);
};
function watch() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
  $$('.reveal').forEach(el => io.observe(el));
}

/* surat */
$('#letterEnv').onclick = () => {
  const env = $('#letterEnv'), l = $('#letter');
  const open = env.classList.toggle('open'); env.setAttribute('aria-expanded', open);
  if (!open) { l.hidden = true; return; }
  burst(env, 25);
  setTimeout(() => { if (!env.classList.contains('open')) return; l.hidden = false; l.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }, calm ? 0 : 1300);
};

/* buku diary */
const pages = [...$('#pages').content.children];
pages.forEach((p, i) => p.dataset.n = i + 1);
const book = $('#book'), L = $('#slotL'), R = $('#slotR'), wide = matchMedia('(min-width:900px)');
let at = 0, busy = false, opened = false;
const page = i => pages[i].cloneNode(true);
const step = () => wide.matches ? 2 : 1;
function render() {
  if (!opened) return;
  if (wide.matches) { at -= at % 2; L.hidden = false; L.replaceChildren(page(at)); R.replaceChildren(page(at + 1)); }
  else { L.hidden = true; R.replaceChildren(page(at)); }
  $('#pageNo').textContent = `Bab ${Math.floor(at / 2) + 1} dari 7`;
  $('#prev').disabled = false; $('#next').disabled = at + step() >= pages.length;
}
function close() { opened = false; at = 0; book.classList.add('closed'); $('#cover').hidden = false; $('#cover').classList.remove('opening'); $('#spread').hidden = true; $('#bookNav').hidden = true; }
$('#cover').onclick = () => {
  $('#cover').classList.add('opening');
  setTimeout(() => { opened = true; book.classList.remove('closed'); $('#cover').hidden = true; $('#spread').hidden = false; $('#bookNav').hidden = false; render(); }, calm ? 0 : 800);
};
function turn(dir) {
  if (!opened || busy) return;
  const n = at + dir * step();
  if (n < 0) return close();
  if (n >= pages.length) return;
  if (calm) { at = n; return render(); }
  busy = true;
  const two = wide.matches, f = document.createElement('div'), front = document.createElement('div'), back = document.createElement('div');
  f.className = 'flip'; front.className = 'face'; back.className = 'face back';
  const host = two && dir < 0 ? L : R;
  if (two) {
    front.append(page(dir > 0 ? at + 1 : at)); back.append(page(dir > 0 ? n : n + 1));
    f.append(front, back); f.style.cssText = `left:0;width:100%;transform-origin:${dir > 0 ? 'left' : 'right'} center;opacity:1`;
    host.append(f);
    (dir > 0 ? R : L).firstChild.replaceWith(page(dir > 0 ? n + 1 : n));
  } else {
    front.append(page(dir > 0 ? at : n)); f.append(front); f.style.cssText = 'left:0;width:100%;transform-origin:left center';
    if (dir > 0) R.replaceChildren(page(n), f);
    else { f.style.transform = 'rotateY(-105deg)'; f.style.opacity = 0; f.style.transitionDelay = '0s'; R.append(f); }
  }
  f.getBoundingClientRect();
  if (two) f.style.transform = `rotateY(${dir > 0 ? -180 : 180}deg)`;
  else if (dir > 0) { f.style.transform = 'rotateY(-105deg)'; f.style.opacity = 0; }
  else { f.style.transform = 'none'; f.style.opacity = 1; }
  setTimeout(() => { at = n; busy = false; render(); }, 920);
}
$('#next').onclick = () => turn(1); $('#prev').onclick = () => turn(-1);
wide.addEventListener('change', render);
book.addEventListener('keydown', e => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
let sx = 0, sy = 0, swiped = false;
book.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiped = false; }, { passive: true });
book.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { swiped = true; turn(dx < 0 ? 1 : -1); } }, { passive: true });
$('#spread').addEventListener('click', e => { if (swiped) return; const b = book.getBoundingClientRect(); turn(e.clientX > b.left + b.width / 2 ? 1 : -1); });

/* taman */
const petalsRing = (n, rx, ry, dist, fill) => Array.from({ length: n }, (_, i) => `<ellipse cx="50" cy="${50 - dist}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="#0003" transform="rotate(${i * 360 / n} 50 50)"/>`).join('');
const flowers = [
  ['Mawar', 'Terima kasih atas kasih sayang Ibu.', petalsRing(6, 19, 17, 18, '#a45a6d') + petalsRing(5, 13, 12, 10, '#C78D9B') + '<path d="M42 50q8-14 16 0q-4 12-14 5q-1-10 9-8" fill="#d9a4ae" stroke="#7d3f51" stroke-width="2"/>'],
  ['Melati', 'Terima kasih atas ketulusan Ibu.', petalsRing(7, 10, 22, 21, '#F7EDE2') + '<circle cx="50" cy="50" r="9" fill="#E4C99D"/>'],
  ['Tulip', 'Terima kasih karena selalu percaya padaku.', '<path d="M20 22q14 2 18 18q4-24 12-30q8 6 12 30q4-16 18-18q6 54-30 68q-36-14-30-68z" fill="#C78D9B"/><path d="M50 10q22 30 0 80q-22-50 0-80z" fill="#D8A7A0"/>'],
  ['Lavender', 'Semoga Ibu selalu memiliki ketenangan.', '<path d="M50 96V30" stroke="#7d8a5c" stroke-width="3"/>' + [0,1,2,3,4,5].map(i => `<ellipse cx="41" cy="${22 + i * 11}" rx="7" ry="10" fill="#9c7fa8" transform="rotate(-35 41 ${22 + i * 11})"/><ellipse cx="59" cy="${22 + i * 11}" rx="7" ry="10" fill="#b59ac0" transform="rotate(35 59 ${22 + i * 11})"/>`).join('') + '<ellipse cx="50" cy="12" rx="6" ry="10" fill="#b59ac0"/>'],
  ['Matahari', 'Terima kasih telah menjadi cahaya dalam hidupku.', petalsRing(16, 7, 22, 25, '#d9a95b') + '<circle cx="50" cy="50" r="18" fill="#5c3a22" stroke="#E4C99D" stroke-dasharray="2 3" stroke-width="3"/>']
];
const picked = new Set();
flowers.forEach(([name, msg, art], i) => {
  const b = document.createElement('button'); b.className = 'bloom';
  const svg = `<svg viewBox="0 0 100 100" aria-hidden="true">${art}</svg>`;
  b.innerHTML = svg + `<b>${name}</b>`;
  b.onclick = () => {
    $('#bloomMsg').textContent = msg; burst(b, 10);
    if (picked.has(i)) return;
    picked.add(i); b.classList.add('done');
    const s = document.createElement('span'); s.innerHTML = svg; s.style.rotate = [-36, -18, 0, 18, 36][picked.size % 5] + 'deg'; $('#stems').append(s);
    $('#bouquetCount').textContent = `Buket Ibu: ${picked.size} dari 5`;
    if (picked.size === 5) { $('#bouquetDone').hidden = false; burst($('#bouquet'), 60); }
  };
  $('#garden').append(b);
});

/* toples doa */
const doa = [
  'Ya Allah, sehatkan tubuh Ibu, kuatkan langkahnya, dan angkatlah setiap rasa sakitnya.',
  'Ya Allah, panjangkan umur Ibu dalam keberkahan dan ketaatan kepada-Mu.',
  'Semoga Ibu bahagia bukan hanya karena melihat kami bahagia, tapi juga untuk dirinya sendiri.',
  'Ya Allah, tenangkan hati Ibu. Ganti setiap cemasnya dengan rasa cukup dan damai.',
  'Ya Allah, lindungi Ibu di rumah maupun di perjalanan, saat terjaga maupun terlelap.',
  'Ya Allah, mampukan aku membahagiakan orang tuaku selagi mereka masih bisa kupeluk.',
  'Ya Allah, ampuni Ibu, sayangi Ibu, dan balas setiap lelahnya dengan pahala yang tak putus.',
  'Ya Allah, undanglah Ibu ke rumah-Mu, dan izinkan aku yang mendampinginya.',
  'Semoga Ibu selalu punya alasan untuk tersenyum, mulai dari bangun tidur sampai terlelap lagi.',
  'Ya Allah, jadikan aku anak yang doanya menjadi cahaya bagi kedua orang tuaku.'
];
for (let i = 0; i < 24; i++) { const n = document.createElement('i'); n.style.cssText = `left:${8 + (i % 4) * 34 + Math.random() * 14}px;bottom:${6 + (i / 4 | 0) * 22 + Math.random() * 8}px;rotate:${Math.random() * 70 - 35}deg`; $('#glass').append(n); }
let deck = [];
$('#jar').onclick = () => {
  if (!deck.length) deck = [...doa].sort(() => Math.random() - .5);
  const s = $('#slip'); s.textContent = deck.pop(); s.classList.remove('new'); void s.offsetWidth; s.classList.add('new');
  $('#jar').classList.add('pop'); setTimeout(() => $('#jar').classList.remove('pop'), 700); burst($('#jar'), 14);
};

/* kata, kado, pelukan */
$$('.word').forEach(w => { w.setAttribute('aria-expanded', 'false'); w.onclick = () => w.setAttribute('aria-expanded', w.classList.toggle('open')); });
$('#gift').onclick = () => {
  const g = $('#gift'); if (g.classList.contains('open')) return;
  g.classList.add('open'); g.setAttribute('aria-expanded', 'true'); burst(g, 80);
  setTimeout(() => { $('#secret').hidden = false; $('#secret').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }, calm ? 0 : 1100);
};
let timer;
$('#hugBtn').onclick = () => {
  $('#hug').hidden = false; document.body.classList.add('locked'); $('#hugClose').focus();
  if (!calm) { let n = 0; clearInterval(timer); timer = setInterval(() => { burst($('#hug'), 6); if (++n > 8) clearInterval(timer); }, 250);
    for (let i = 0; i < 14; i++) { const h = document.createElement('span'); h.textContent = '♥'; h.style.cssText = `position:fixed;left:${Math.random() * 92}vw;bottom:-30px;color:#D8A7A0;font-size:${14 + Math.random() * 20}px;pointer-events:none`; $('#hug').append(h); h.animate([{ transform: 'translateY(0)', opacity: .9 }, { transform: 'translateY(-105vh)', opacity: 0 }], { duration: 3500 + Math.random() * 2500, delay: Math.random() * 1200, fill: 'both' }).onfinish = () => h.remove(); } }
};
const unhug = () => { $('#hug').hidden = true; document.body.classList.remove('locked'); $('#hugBtn').focus(); };
$('#hugClose').onclick = unhug;
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#hug').hidden) unhug(); });
$('#again').onclick = () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });

/* langit bintang penutup */
const sc = $('#stars'), s2 = sc.getContext('2d'); let stars = [], seen = false;
const sizeStars = () => { sc.width = sc.offsetWidth; sc.height = sc.offsetHeight; stars = Array.from({ length: 110 }, () => [Math.random() * sc.width, Math.random() * sc.height, Math.random() * 1.4 + .3, Math.random() * 6]); paint(0); };
const paint = t => { s2.clearRect(0, 0, sc.width, sc.height); s2.fillStyle = '#F7EDE2'; for (const [x, y, r, p] of stars) { s2.globalAlpha = .35 + .35 * Math.sin(t / 900 + p); s2.beginPath(); s2.arc(x, y, r, 0, 7); s2.fill(); } };
new ResizeObserver(sizeStars).observe(sc);
new IntersectionObserver(e => seen = e[0].isIntersecting).observe(sc);
if (!calm) (function tw(t) { if (seen) paint(t); requestAnimationFrame(tw); })(0);
})();
