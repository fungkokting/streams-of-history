{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const byId = Object.fromEntries(ERAS.map(e => [e.id, e]));
const pic = k => `img/${k}.webp`, face = k => `img/p-${k}.webp`;
const yr = y => y < 0 ? `${-y} BC` : `AD ${y}`;
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- the river ---------- */
// Time is stretched where a lot happens; these are the fixed points.
const KN = [[-5200, 24], [-2070, 330], [-1600, 450], [-1046, 630], [-770, 770], [-453, 900], [-221, 1090], [-206, 1160], [9, 1310], [25, 1370], [220, 1510], [280, 1630], [317, 1700], [420, 1800], [589, 1930], [618, 2010], [907, 2210], [960, 2330], [1127, 2520], [1279, 2700], [1368, 2820], [1644, 3010], [1912, 3210], [1949, 3320], [2026, 3450]];
const lerp = (v, i, o) => { let k = 1; while (k < KN.length - 1 && v > KN[k][i]) k++; const a = KN[k - 1], b = KN[k], t = Math.max(0, Math.min(1, (v - a[i]) / (b[i] - a[i]))); return a[o] + t * (b[o] - a[o]); };
const X = y => lerp(y, 0, 1), Y4 = x => Math.round(lerp(x, 1, 0));
const river = $('river'); let now = 1100, H = 0;
function drawRiver() {
  H = Math.max(330, Math.min(innerHeight * .56, 520)); const W = 3480, top = 46, bot = H - 34;
  const cy = (p, x) => top + 12 + (bot - top - 24) * p / 100 + Math.sin(x / 95) * 5 + Math.sin(x / 41 + p) * 1.6, sc = H / 420;
  let defs = '', flow = '', body = '', text = '';
  const S = STREAMS.map(s => { const a = X(s[2]), b = X(s[3]), t = Math.min(20, (b - a) * .3); return { n: s[0], z: s[1], a, b, t, p: s[4], w: s[5] * sc * 1.25, c: s[6] }; });
  const rib = (pts) => 'M' + pts.map(q => `${q[0].toFixed(1)} ${(q[1] - q[2] / 2).toFixed(1)}`).join('L') + 'L' + pts.reverse().map(q => `${q[0].toFixed(1)} ${(q[1] + q[2] / 2).toFixed(1)}`).join('L') + 'Z';
  const out = {}, into = {}; FLOWS.forEach(([i, j]) => { out[i] = (out[i] || 0) + 1; into[j] = (into[j] || 0) + 1; });
  FLOWS.forEach(([i, j], k) => {
    const A = S[i], B = S[j], x0 = A.b - A.t - 6, x1 = Math.max(x0 + 34, B.a + B.t + 6), pts = [];
    const w0 = out[i] > 1 ? Math.max(A.w * .4, B.w * .8) : A.w, w1 = into[j] > 1 ? Math.max(B.w * .4, Math.min(A.w, B.w)) : B.w;
    for (let n = 0; n <= 14; n++) { const t = n / 14, e = t * t * (3 - 2 * t), x = x0 + (x1 - x0) * t; pts.push([x, cy(A.p, x) * (1 - e) + cy(B.p, x) * e, w0 * (1 - e) + w1 * e]); }
    defs += `<linearGradient id="g${k}" gradientUnits="userSpaceOnUse" x1="${x0}" x2="${x1}" y1="0" y2="0"><stop stop-color="${A.c}"/><stop offset="1" stop-color="${B.c}"/></linearGradient>`;
    flow += `<path d="${rib(pts)}" fill="url(#g${k})"/>`;
  });
  S.forEach((s, i) => {
    const pts = [], one = n => n === 1, multi = n => n > 1, A0 = one(into[i]) ? s.a + s.t : s.a, B0 = one(out[i]) ? s.b - s.t : s.b;
    // Springs and dead ends taper to a point; forks and meetings narrow; simple joins are left to the flow between them.
    for (let x = A0; x < B0 + 6; x += 6) { const q = Math.min(x, B0), h = !into[i] ? Math.min(1, (q - s.a + 3) / 60) : multi(into[i]) ? Math.min(1, .3 + (q - s.a) / 30) : 1, l = s.b > 3440 ? 1 : !out[i] ? Math.min(1, (s.b - q + 2) / 50) : multi(out[i]) ? Math.min(1, .3 + (s.b - q) / 30) : 1; pts.push([q, cy(s.p, q), s.w * h * l]); }
    body += `<path d="${rib(pts)}" fill="${s.c}"/>`;
    const m = (s.a + s.b) / 2, y = cy(s.p, m), len = s.b - s.a;
    if (s.w > 25 && len > 60) {
      const lt = s.c === '#e0aa1b' ? '#231702' : '#fff6e2', zs = Math.min(30, s.w * .8);
      const zw = s.z.length * zs, wide = len > zw + s.n.length * 9 + 30;
      text += wide ? `<text x="${m - s.n.length * 4.2 - 4}" y="${y + zs * .34}" text-anchor="middle" class="zh" font-size="${zs}" fill="${lt}">${s.z}</text><text x="${m + zw / 2 + 4}" y="${y + 5.5}" text-anchor="middle" font-size="16" font-weight="700" fill="${lt}">${s.n}</text>`
        : `<text x="${m}" y="${y + zs * .34}" text-anchor="middle" class="zh" font-size="${Math.min(zs, len / s.z.length)}" fill="${lt}">${s.z}</text><text x="${m}" y="${y - s.w / 2 - 8}" text-anchor="middle" font-size="15" font-weight="700" fill="#1c1712">${s.n}</text>`;
    } else text += `<text x="${m}" y="${y - s.w / 2 - 6}" text-anchor="middle" font-size="14" font-weight="600" fill="#1c1712">${s.n}</text>`;
  });
  const ticks = [-5000, -3000, -2070, -1600, -1046, -770, -453, -221, 9, 220, 317, 420, 618, 907, 1127, 1279, 1368, 1644, 1912, 2026].map(y => `<text x="${Math.min(X(y), 3440)}" y="${H - 9}" text-anchor="middle" font-size="14" fill="#1c1712">${yr(y)}</text><path d="M${X(y)} ${H - 30}v6" stroke="#1c1712" stroke-width="2"/>`).join('');
  river.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="A river that divides and joins as Chinese states rise and fall, from 5200 BC to 2026"><defs>${defs}</defs>${flow}${body}${text}${ticks}<g id="boat"><path d="M0 30V${H - 34}" stroke="#a3201b" stroke-width="2" stroke-dasharray="3 5"/><g transform="translate(-24 -2)"><path d="M23 2v28" stroke="#1c1712" stroke-width="2.5"/><path d="M25 1c13 5 15 14 13 24H25z" fill="#a3201b"/><path d="M25 9l13 3M25 17l14 1" stroke="#6d120e" stroke-width="1.5"/><path d="M21 8c-9 4-11 10-11 17h11z" fill="#c9372c"/><path d="M1 27l5 11h33l9-14c-5 4-9 5-14 5H8z" fill="#1c1712"/></g></g></svg>`;
  setBoat();
}
function setBoat() { const b = $('boat'); if (b) b.style.transform = `translateX(${X(now)}px)`; }
const alive = y => STREAMS.filter(s => y >= s[2] && (y < s[3] || y === 2026 && s[3] === 2026));
function chapterOf(s, y) { if (s[7] !== 'mao') return s[7]; return y < 1977 ? 'mao' : y < 2002 ? 'reform' : y < 2012 ? 'rise' : 'now'; }
function show(y, move) {
  now = Math.max(-8000, Math.min(2026, y)); if (now === 0) now = 1; setBoat();
  const seen = {}, L = alive(now).map(s => { let c = chapterOf(s, now); if (c === 'qing' && now >= 1800) c = 'lateqing'; if (c === 'republic' && now >= 1937) c = 'war'; if (s[0] === 'Song' || s[0] === 'Southern Song') c = 'song'; return [s, c]; }).filter(([s]) => !seen[s[0]] && (seen[s[0]] = 1));
  $('answer').innerHTML = `<span><b>${yr(now)}</b> ${L.length > 1 ? 'was shared by' : now >= 2012 ? 'and today' : 'belonged to'}</span>` + (L.length ? L.map(([s, c]) => `<button data-go="${c}" style="background:${s[6]};${s[6] === '#e0aa1b' ? 'color:#231702' : ''}">${s[0]}, read more</button>`).join('') : `<span>small farming villages along both rivers.</span><button data-go="beginnings" style="background:#a4492a">Read more</button>`);
  if (move) river.scrollTo({ left: X(now) - river.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' });
}
const go = id => { const e = $(id); if (e) e.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };
$('answer').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
let dragX = null, moved = 0;
river.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { dragX = e.clientX; moved = 0; } });
addEventListener('pointermove', e => { if (dragX !== null) { river.scrollLeft -= e.clientX - dragX; moved += Math.abs(e.clientX - dragX); dragX = e.clientX; } });
addEventListener('pointerup', () => { dragX = null; });
river.addEventListener('click', e => { if (moved > 6) { moved = 0; return; } show(Y4(e.clientX - river.getBoundingClientRect().left + river.scrollLeft)); });
$('yearform').addEventListener('submit', e => {
  e.preventDefault(); let v = $('year').value.trim(); const bc = /b/i.test(v) || v[0] === '-'; v = parseInt(v.replace(/[^\d]/g, ''), 10);
  if (!v) { $('answer').textContent = 'Type a year, such as 755 or 221.'; return; }
  if (bc) $('eraBC').value = '-1'; show(v * $('eraBC').value, true);
});
drawRiver();
let rw = innerHeight; addEventListener('resize', () => { if (Math.abs(innerHeight - rw) > 120) { rw = innerHeight; drawRiver(); } });

/* ---------- chapters ---------- */
const GALLERY = [];
const WID = {
  oracle: () => `<div class="play" id="w-oracle"><div class="two"><svg id="shell" viewBox="0 0 200 250" aria-hidden="true"><path d="M100 6C150 6 178 40 184 86c6 48-4 96-30 130-18 24-32 28-54 28s-36-4-54-28C20 182 10 134 16 86 22 40 50 6 100 6z" fill="#e6cf9f"/><path d="M100 6v238M17 84q83 26 166 0M15 132q85 18 170 0M31 186q69 16 138 0M44 34q56 32 112 0" fill="none" stroke="#a98a52" stroke-width="2.5"/><g id="cracks" fill="none" stroke="#2a1a0c" stroke-width="3" stroke-linecap="round"></g></svg><div><h3>Ask the ancestors</h3><p>Pick a question, as a Shang diviner would. Then touch the shell with the hot rod and read the cracks. The character for divination, <span lang="zh">卜</span> (bǔ), is a drawing of one.</p><div class="opts" id="oq">${['Will it rain in the next ten days?', 'Will the harvest be good?', 'Is it the ancestors who make my tooth ache?', 'Should Fu Hao lead the army?'].map((q, i) => `<button aria-pressed="${!i}">${q}</button>`).join('')}</div><div class="row"><button class="btn" id="burn">Touch with the hot rod</button></div><div class="row" aria-live="polite" id="omen"></div></div></div></div>`,
  glyph: () => `<div class="play"><h3>Three thousand years of handwriting</h3><p>Choose a word and see it change from a Shang drawing to the character in use now.</p><div class="opts" id="gpick"></div><div id="gshow" aria-live="polite"></div></div>`,
  bells: () => `<div class="play"><h3>Ring the bells</h3><p>Like Marquis Yi’s, each bell has two notes: hit the middle for one and the side for the other. The sound is made by your device, not recorded.</p><div id="bells"></div><div class="row"><button class="btn" id="tune">Play “Jasmine Flower”</button><span id="note" aria-live="polite"></span></div></div>`,
  unify: () => `<div class="play" id="uni"><div class="two"><div><h3>Ten years, six kingdoms</h3><div id="utext" aria-live="polite" style="min-height:9em"></div><div class="row"><button class="btn" id="unext">Next campaign</button><button class="btn" id="uagain">Start again</button></div></div><svg viewBox="470 150 370 290" id="umap" role="img" aria-label="Map of the seven states’ capitals"></svg></div></div>`,
  scroll: () => `<div class="play"><h3>Walk through the Qingming scroll</h3><p>Zhang Zeduan painted this in the early 1100s: ink and colour on silk, 5.28 m long and only 25 cm high. Here are two parts of it, the river and the city gate. Read from right to left, as its owners did. Drag it, and tap the numbers.</p><div id="pan" class="scroll" tabindex="0" aria-label="The Qingming scroll, scrolls sideways"><div class="in"></div></div><p class="said" id="pansay" aria-live="polite">Start at the right-hand end with number 1.</p><div class="row"><button class="btn" id="panprev">Previous stop</button><button class="btn" id="pannext">Next stop</button></div></div>`
};
const light = { tang: 1, song: 1, qing: 1 };
$('eras').innerHTML = ERAS.map(e => {
  const figs = e.photos.map(([k, t, c]) => { GALLERY.push([k, t, c]); const r = CREDITS[k] || { w: 4, h: 3 }; return `<figure><button data-pic="${k}" aria-label="Enlarge: ${esc(t)}"><img src="${pic(k)}" width="${r.w}" height="${r.h}" style="aspect-ratio:${r.w}/${r.h}" loading="lazy" alt="${esc(t)}"></button><figcaption><b>${t}</b>${c}</figcaption></figure>`; }).join('');
  const folk = (e.people || []).map(([k, n, r]) => `<li>${k ? `<img src="${face(k)}" loading="lazy" alt="">` : `<i lang="zh">${(n.match(/[\u4e00-\u9fff]/) || [n[0]])[0]}</i>`}<span><b>${n}</b>${r}</span></li>`).join('');
  const ord = e.choice ? mix(e.choice.o.map((o, i) => [o, i])) : [];
  return `<section class="era ${e.id}" id="${e.id}" style="--b:${e.bg};--f:${e.fg};--h:${e.hi}"><div class="wrap"><div class="top"><div><div class="big" lang="zh">${e.zh}</div><h2>${e.name}</h2><div class="when">${e.dates}</div><div class="py">${e.zh} ${e.py}</div></div><div><p class="hook">${e.hook}</p>${e.story.map(p => `<p>${p}</p>`).join('')}<p class="seat"><b>Capital:</b> ${e.cap}</p></div></div></div>
  <div class="rail" tabindex="0" aria-label="Pictures: ${esc(e.name)}">${figs}</div>
  <div class="wrap"><div class="more">${folk ? `<div><h3>People</h3><ul class="folk">${folk}</ul></div>` : ''}<div><h3>Worth telling a friend</h3><ul class="facts">${e.facts.map(f => `<li>${f}</li>`).join('')}</ul></div></div>
  ${e.widget ? e.widget.split(' ').map(w => WID[w]()).join('') : ''}
  ${e.choice ? `<div class="play choice" data-e="${e.id}"><h3>What would you do?</h3><p>${e.choice.q}</p><div class="opts">${ord.map(([o, i]) => `<button data-i="${i}">${o}</button>`).join('')}</div><p class="said" aria-live="polite"></p></div>` : ''}
  ${e.end ? `<p class="fall">${e.end}</p>` : `<p class="fall">The river has not reached the sea. The next chapter is being written now.</p>`}</div></section>`;
}).join('');
document.querySelectorAll('.choice').forEach(d => d.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return; const c = byId[d.dataset.e].choice, ok = +b.dataset.i === c.a;
  d.querySelectorAll('button').forEach(x => { x.disabled = true; x.classList.toggle('yes', +x.dataset.i === c.a); x.setAttribute('aria-pressed', x === b); });
  d.querySelector('.said').textContent = (ok ? 'So history went. ' : 'History went another way. ') + c.r;
}));

/* chapter bar and clock */
$('chips').innerHTML = ERAS.map(e => `<a href="#${e.id}" title="${esc(e.name)}" aria-label="${esc(e.name)}" lang="zh" style="--c:${e.bg};--f:${e.fg}">${e.zh}</a>`).join('') + `<a href="#map" lang="zh" title="Map" aria-label="Map of capitals">图</a><a href="#exam" lang="zh" title="Exam" aria-label="Imperial exam">考</a>`;
const secs = [...document.querySelectorAll('.era')], chips = [...$('chips').children]; let cur = -1, tick = false;
function sail() {
  tick = false; const line = innerHeight * .4; let i = -1; secs.forEach((s, n) => { if (s.getBoundingClientRect().top < line) i = n; });
  const e = ERAS[i], past = secs[secs.length - 1].getBoundingClientRect().bottom < line;
  if (i < 0) $('clock').textContent = '5200 BC'; else { const r = secs[i].getBoundingClientRect(), t = Math.max(0, Math.min(1, (line - r.top) / r.height)); let y = Math.round(e.y0 + (e.y1 - e.y0) * t); if (y < -500) y = Math.round(y / 10) * 10; $('clock').textContent = yr(y || 1); }
  const want = past ? ($('exam').getBoundingClientRect().top < line ? ERAS.length + 1 : ERAS.length) : i;
  if (want !== cur) { cur = want; chips.forEach((c, n) => { c.classList.toggle('on', n === cur); if (n === cur) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); }); const c = chips[Math.max(0, cur)], w = $('chips'); w.scrollTo({ left: c.offsetLeft - w.offsetLeft - w.clientWidth / 2 + 22, behavior: calm ? 'auto' : 'smooth' }); }
}
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(sail); } }, { passive: true }); sail();

/* pictures */
const box = $('box'); let at = 0;
function credit(k) { const c = CREDITS[k]; return c ? `${esc(c.by || 'Unknown maker')}. ${c.lurl ? `<a href="${esc(c.lurl)}" target="_blank" rel="noopener">${esc(c.lic)}</a>` : esc(c.lic)}, <a href="${esc(c.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>. Resized.` : ''; }
function openPic(i) { at = (i + GALLERY.length) % GALLERY.length; const [k, t, c] = GALLERY[at]; $('bimg').src = pic(k); $('bimg').alt = t; $('bcap').innerHTML = `<b>${t}</b><br>${c}<small>${credit(k)}</small>`; if (!box.open) box.showModal(); box.scrollTop = 0; }
$('eras').addEventListener('click', e => { const b = e.target.closest('[data-pic]'); if (b) openPic(GALLERY.findIndex(g => g[0] === b.dataset.pic)); });
$('shut').onclick = () => box.close(); $('prev').onclick = () => openPic(at - 1); $('next').onclick = () => openPic(at + 1);
box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') openPic(at - 1); if (e.key === 'ArrowRight') openPic(at + 1); });
$('credits').innerHTML = Object.keys(CREDITS).map(k => `<li>${esc(CREDITS[k].t.replace(/\.\w+$/, ''))}: ${credit(k)}</li>`).join('');

/* ---------- Shang: oracle bone ---------- */
{
  const qs = [...$('oq').children]; let q = 0;
  $('oq').onclick = e => { const b = e.target.closest('button'); if (!b) return; q = qs.indexOf(b); qs.forEach(x => x.setAttribute('aria-pressed', x === b)); $('omen').textContent = ''; $('cracks').innerHTML = ''; };
  const OM = [['吉', 'Auspicious.', ['Rain will come.', 'The millet will be ripe and heavy.', 'No ancestor is angry. Try a sacrifice of one dog anyway.', 'She will win.']], ['大吉', 'Greatly auspicious!', ['Rain on the third day.', 'The best harvest in ten years.', 'It will be gone by morning.', 'Give her 13,000 men.']], ['不吉', 'Not auspicious.', ['The sky stays dry. Ask again in ten days.', 'Locusts.', 'It is Father Geng. He wants an ox.', 'Wait for another day.']], ['？', 'The cracks say nothing clear.', ['Ask again.', 'Ask again.', 'Ask again.', 'Ask again.']]];
  $('burn').onclick = () => {
    const s = $('shell'), o = OM[[0, 0, 1, 2, 2, 3][Math.random() * 6 | 0]]; let d = '';
    [[62, 60], [62, 108], [66, 160], [138, 60], [138, 108], [134, 160]].forEach(([x, y], i) => { const k = x < 100 ? 1 : -1, r = () => Math.random() * 8 - 4, a = Math.random() * 22 - 11; d += `<path class="ck" pathLength="1" style="--d:${i * .13}s" d="M${x} ${y - 15}l${r() / 2} 14 ${r() / 2} 17"/><path class="ck" pathLength="1" style="--d:${i * .13 + .2}s" d="M${x} ${y}l${k * 10} ${a / 2} ${k * 10} ${a / 2 + r() / 2}"/>`; });
    $('cracks').innerHTML = d; s.classList.remove('lit'); void s.getBoundingClientRect(); s.classList.add('lit');
    $('omen').innerHTML = ''; setTimeout(() => { $('omen').innerHTML = `<span class="omen" lang="zh">${o[0]}</span><span><b>${o[1]}</b><br>${o[2][q]}</span>`; }, calm ? 0 : 1300);
  };
}
/* characters */
{
  const G = [['日', 'sun'], ['月', 'moon'], ['山', 'mountain'], ['水', 'water'], ['人', 'person'], ['雨', 'rain'], ['馬', 'horse', '马'], ['車', 'cart', '车'], ['魚', 'fish', '鱼'], ['鳥', 'bird', '鸟'], ['虎', 'tiger'], ['龍', 'dragon', '龙']].filter(g => GLYPHS.includes(g[0]));
  if (!G.length) G.push(['馬', 'horse', '马']);
  const pick = i => { const [t, en, s] = G[i]; [...$('gpick').children].forEach((b, n) => b.setAttribute('aria-pressed', n === i)); $('gshow').innerHTML = [['oracle', 'Shang bone', '1200 BC'], ['bronze', 'Zhou bronze', '900 BC'], ['seal', 'Qin seal script', '220 BC']].map(([k, a, b]) => `<div><img src="img/g-${en}-${k}.webp" alt="${a} form">${a}<br>about ${b}</div>`).join('') + `<div><span lang="zh">${s || t}</span>Today<br>${en}</div>`; };
  $('gpick').innerHTML = G.map(g => `<button lang="zh" aria-label="${g[1]}">${g[2] || g[0]}</button>`).join(''); $('gpick').onclick = e => { const b = e.target.closest('button'); if (b) pick([...$('gpick').children].indexOf(b)); };
  pick(Math.max(0, G.findIndex(g => g[1] === 'horse')));
}
/* ---------- Zhou: bells ---------- */
{
  const F = { C: 261.63, D: 293.66, E: 329.63, G: 392, A: 440, B: 493.88, c: 523.25, d: 587.33, e: 659.25, f: 698.46, g: 783.99, a: 880, b: 987.77, F: 349.23 };
  const B = [['C', 'E'], ['D', 'F'], ['E', 'G'], ['G', 'B'], ['A', 'c'], ['c', 'e'], ['d', 'f'], ['e', 'g'], ['g', 'b']]; let ac, playing = 0;
  $('bells').innerHTML = B.map((b, i) => `<button aria-label="Bell ${i + 1}, notes ${b.join(' and ').toUpperCase()}" style="padding-top:0"><svg viewBox="0 0 100 ${190 - i * 8}"><g transform="translate(50 0) scale(${1 - i * .055}) translate(-50 0)"><path d="M44 0h12v34H44z" fill="#6d5423"/><path d="M27 34h46l19 132q-42-26-84 0z" fill="#8e7434"/><path d="M73 34l19 132q-10-7-22-11L62 34z" fill="#6d5423"/><path d="M27 34h46l3 20H24z" fill="#b59a50"/><path d="M22 72h56M20 88h60M18 104h64" stroke="#5c461b" stroke-width="3" stroke-dasharray="6 5"/><circle cx="50" cy="136" r="8" fill="#d8bd6c"/><circle cx="24" cy="142" r="5" fill="#d8bd6c"/><circle cx="76" cy="142" r="5" fill="#d8bd6c"/></g></svg></button>`).join('');
  const el = [...$('bells').children];
  function ring(i, side, when = 0) {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const f = F[B[i][side]], t = ac.currentTime + when;
    [[1, .3, 2.2], [2.01, .13, 1.3], [2.76, .09, .8], [4.1, .05, .45], [5.4, .03, .25]].forEach(([m, v, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .6, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .05); });
    setTimeout(() => { el[i].classList.remove('hit'); void el[i].offsetWidth; el[i].classList.add('hit'); $('note').textContent = `Bell ${i + 1}, ${side ? 'side' : 'middle'}: ${B[i][side].toUpperCase()}`; }, when * 1000);
  }
  el.forEach((b, i) => b.addEventListener('click', e => { const r = b.getBoundingClientRect(), p = (e.clientX - r.left) / r.width; ring(i, e.detail && (p < .3 || p > .7) ? 1 : 0); }));
  $('tune').onclick = () => { if (playing) return; playing = 1; $('tune').disabled = true; let t = .1; 'E2 E1 G1 A1 c1 c1 A1 G2 G1 A1 G4 E2 E1 G1 A1 c1 c1 A1 G2 G1 A1 G4'.split(' ').forEach(n => { const i = B.findIndex(b => b[0] === n[0]); ring(i, 0, t); t += n[1] * .27; }); setTimeout(() => { playing = 0; $('tune').disabled = false; }, t * 1000); };
}
/* ---------- maps ---------- */
const my = b => Math.log(Math.tan(Math.PI / 4 + b * Math.PI / 360)), SC = 1000 / (66 * Math.PI / 180), P = ([x, y]) => [(x - 70) * Math.PI / 180 * SC, (my(52) - my(y)) * SC];
const base = `<path d="${MAP.land}" fill="#ecca86"/><g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${MAP.yellow}" stroke="#b07a1e" stroke-width="3"/><path d="${MAP.yangtze}${MAP.xi}" stroke="#3f7f98" stroke-width="3"/></g>`;
{ // Qin
  let n = 0; const Q = P([108.7, 34.4]);
  const draw = () => {
    $('umap').innerHTML = base + CONQUEST.map((c, i) => { const [x, y] = P(c[3]), done = i < n; return `${done ? `<path d="M${Q}L${x} ${y}" stroke="#17181a" stroke-width="${i === n - 1 ? 4 : 1.5}"/>` : ''}<circle cx="${x}" cy="${y}" r="8" fill="${done ? '#17181a' : '#a3201b'}" stroke="#fff6e2" stroke-width="2"/><text x="${x + (c[1] === 'Han' ? -11 : 11)}" y="${y + (c[1] === 'Han' ? 13 : 4)}" text-anchor="${c[1] === 'Han' ? 'end' : 'start'}" fill="#1c1712">${c[1]}</text>`; }).join('') + `<circle cx="${Q[0]}" cy="${Q[1]}" r="11" fill="#17181a" stroke="#fff6e2" stroke-width="2"/><text x="${Q[0] - 14}" y="${Q[1] + 4}" text-anchor="end" fill="#1c1712">Qin</text>`;
    const c = CONQUEST[n - 1]; $('utext').innerHTML = c ? `<p class="hook">${-c[0]} BC: ${c[1]} ${c[2]}</p><p>${c[4]}${n === 6 ? ' The king of Qin calls himself the First Emperor.' : ''}</p>` : '<p>It is 231 BC. Red dots are the capitals of the six states still standing. Which one would you attack first?</p>';
    $('unext').disabled = n === 6;
  };
  $('unext').onclick = () => { n++; draw(); }; $('uagain').onclick = () => { n = 0; draw(); }; draw();
}
{ // capitals
  const seat = $('seat'), on = { silk: 1 }; seat.max = SEATS.length - 1; seat.value = 10;
  const draw = () => {
    const [id, cs, line] = SEATS[seat.value], e = byId[id]; seat.setAttribute('aria-valuetext', e.name);
    const rt = Object.keys(ROUTES).filter(k => on[k]).map(k => { const r = ROUTES[k]; return `<path d="M${r.pts.map(p => P([p[1], p[2]]).map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${r.color}" stroke-width="4" ${k === 'wall' ? 'stroke-dasharray="9 5"' : ''} stroke-linejoin="round"/>` + r.pts.map(p => { const [x, y] = P([p[1], p[2]]), c = cs.some(c => c === p[0]); return `<circle cx="${x}" cy="${y}" r="5" fill="${r.color}"/>` + (c || (k === 'wall' && on.silk && ['Wuwei', 'Jiayuguan'].includes(p[0])) || (k === 'wall' && ['Badaling'].includes(p[0])) ? '' : `<text x="${x + (k === 'canal' ? 10 : p[0] === 'Lanzhou' ? -8 : 0)}" y="${y + (k === 'canal' ? 5 : p[0] === 'Jiayuguan' ? -12 : 22)}" text-anchor="${k === 'canal' ? 'start' : p[0] === 'Lanzhou' ? 'end' : 'middle'}" fill="${r.color}">${p[0]}</text>`); }).join(''); }).join('');
    const ghosts = Object.keys(CITY).map(k => { const [x, y] = P(CITY[k]); return `<circle cx="${x}" cy="${y}" r="4" fill="#1c1712" opacity=".35"/>`; }).join('');
    const pins = cs.map(k => { const [x, y] = P(CITY[k]), L = k === 'Xi’an' || k === 'Chengdu' || k === 'Xianyang' || k === 'Yinchuan'; return `<circle cx="${x}" cy="${y}" r="15" fill="#a3201b" stroke="#fff6e2" stroke-width="4"/><text x="${x + (L ? -8 : 22)}" y="${y + (L ? 38 : -8)}" text-anchor="${L ? 'end' : 'start'}" style="font-size:22px" fill="#1c1712">${k}</text>`; }).join('');
    const [yx, yy] = P([110.2, 38.2]), [zx, zy] = P([110.6, 29.2]);
    $('mapsvg').innerHTML = `<svg viewBox="60 60 860 600" role="img" aria-label="${esc(e.name)}: ${esc(line)}">${base}<text x="${yx + 6}" y="${yy}" fill="#8a5c10" style="font-style:italic">Yellow River</text><text x="${zx}" y="${zy}" fill="#215e76" style="font-style:italic">Yangtze</text>${ghosts}${rt}${pins}</svg>`;
    $('seatname').innerHTML = `<b>${e.name}</b>${e.dates}<br>${line}`;
    $('routes').innerHTML = Object.keys(ROUTES).map(k => `<button data-r="${k}" style="--c:${ROUTES[k].color}" aria-pressed="${!!on[k]}">${ROUTES[k].name}</button>`).join('');
  };
  seat.oninput = draw; $('routes').onclick = e => { const b = e.target.closest('button'); if (b) { const k = b.dataset.r; on[k] = !on[k]; draw(); $('routes').querySelector(`[data-r=${k}]`).focus(); } }; draw();
  const mc = $('mapsvg'); mc.scrollLeft = 200;
}
/* ---------- Song: the scroll ---------- */
{
  const pan = $('pan'), inn = pan.firstElementChild; let k = -1;
  if (!QM.tiles.length) pan.closest('.play').hidden = true;
  inn.innerHTML = QM.tiles.map((t, i) => `<img src="img/${t.f}" width="${t.w}" height="${t.h}" style="aspect-ratio:${t.w}/${t.h}" loading="lazy" draggable="false" alt="${i ? '' : 'Along the River During the Qingming Festival'}">`).join('') + QM.stops.map((s, i) => `<button class="dot" style="left:${s[0]}%;top:${s[1]}%" aria-label="Stop ${i + 1}: ${esc(s[2])}">${i + 1}</button>`).join('');
  const dots = [...inn.querySelectorAll('.dot')];
  const stop = (i, move) => { k = Math.max(0, Math.min(dots.length - 1, i)); dots.forEach((d, n) => d.classList.toggle('on', n === k)); $('pansay').innerHTML = `<b>${k + 1}. ${QM.stops[k][2]}.</b> ${QM.stops[k][3]}`; if (move) pan.scrollTo({ left: inn.offsetWidth * QM.stops[k][0] / 100 - pan.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' }); };
  dots.forEach((d, i) => d.onclick = () => { if (pmoved < 6) stop(i); pmoved = 0; });
  $('pannext').onclick = () => stop(k + 1, true); $('panprev').onclick = () => stop(k - 1, true);
  let px = null, pmoved = 0, placed = 0;
  pan.addEventListener('pointerdown', e => { pmoved = 0; if (e.pointerType === 'mouse') px = e.clientX; });
  addEventListener('pointermove', e => { if (px !== null) { pan.scrollLeft -= e.clientX - px; pmoved += Math.abs(e.clientX - px); px = e.clientX; } }); addEventListener('pointerup', () => { px = null; });
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting && !placed) { placed = 1; pan.scrollLeft = inn.offsetWidth; io.disconnect(); } }, { rootMargin: '400px' }); io.observe(pan);
}
/* ---------- the exam ---------- */
{
  const paper = $('paper'), KEY = 'river-of-dynasties-best'; let qs, i, score;
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const RANK = s => s === 10 ? ['状元', 'zhuàngyuán', 'First in the whole empire. You ride through the capital on a red-saddled horse, wearing flowers, and may be offered a princess.'] : s >= 8 ? ['进士', 'jìnshì', 'A palace graduate. You will be a magistrate, and your name is carved in stone in Beijing.'] : s >= 6 ? ['举人', 'jǔrén', 'You passed the provincial exam. Neighbours who ignored you now bring gifts.'] : s >= 4 ? ['秀才', 'xiùcai', 'You passed the county exam. No taxes, no beatings, and a job teaching small boys.'] : ['再来', 'zài lái', 'Failed this time. Pu Songling, who wrote China’s best ghost stories, kept failing until he was past seventy.'];
  const start = () => { qs = mix(EXAM).slice(0, 10); i = 0; score = 0; ask(); };
  function ask(focus) {
    const q = qs[i], ord = mix(q.o.map((o, n) => [o, n]));
    paper.innerHTML = `<div class="${q.p ? 'two' : ''}">${q.p ? `<img src="${pic(q.p)}" alt="Exam picture">` : ''}<div><div>Question ${i + 1} of 10, ${score} right so far</div><h3 tabindex="-1">${q.q}</h3><div class="opts">${ord.map(([o, n]) => `<button data-n="${n}">${o}</button>`).join('')}</div><p class="said" aria-live="polite"></p><div id="qn"></div></div></div>`;
    if (focus) paper.querySelector('h3').focus({ preventScroll: true });
    paper.querySelector('.opts').onclick = e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; const ok = +b.dataset.n === q.a; if (ok) score++;
      paper.querySelectorAll('.opts button').forEach(x => { x.disabled = true; if (+x.dataset.n === q.a) x.classList.add('yes'); else if (x === b) x.classList.add('no'); });
      paper.querySelector('.said').textContent = (ok ? 'Right. ' : 'Not this time. ') + q.w;
      $('qn').innerHTML = `<button class="go">${i < 9 ? 'Next question' : 'See the results'}</button>`; $('qn').firstChild.onclick = () => { i++; i < 10 ? ask(true) : done(); }; $('qn').firstChild.focus({ preventScroll: true });
    };
  }
  function done() {
    const r = RANK(score), b = Math.max(best(), score); try { localStorage.setItem(KEY, b); } catch (e) {}
    paper.innerHTML = `<div class="two"><div class="rank" lang="zh">${r[0]}</div><div><h3 tabindex="-1">${score} out of 10: ${r[1]}</h3><p>${r[2]}</p><p>Your best so far is ${b}.</p><button class="go">Sit it again</button></div></div>`; paper.querySelector('.go').onclick = start; paper.querySelector('h3').focus({ preventScroll: true });
  }
  start();
}
show(1100); river.scrollLeft = Math.max(0, X(1100) - river.clientWidth * .6);
}
