/* ============================================================
   EKSTRALAR: Ana Sayfa, Keşfet (eğlence merkezi), Kütüphane
   - Puan, seri, görevler, sıralama, günlük çark, sınav, 3 mini oyun.
   - Puanlar önce cihazda saklanır; eglence-kurulum.sql çalıştırılırsa
     Supabase'e de yazılır ve Sıralama herkes için çalışır.
   - app.html'de: <script type="module" src="extras.js"></script>
   ============================================================ */
import { supabase, escapeHtml as E } from './config.js';

const $ = (s, r = document) => r.querySelector(s);
const day = (o = 0) => new Date(Date.now() - o * 864e5).toISOString().slice(0, 10);
const rnd = n => Math.floor(Math.random() * n);
const reduceM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } })();
const shuf = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

let uid = null;
try { const s = await supabase.auth.getSession(); uid = s.data.session && s.data.session.user.id; } catch (_) {}
if (!uid) throw new Error('oturum yok');

const KEY = 'lefx1:' + uid, DAILY_CAP = 60;
let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) {}
S = Object.assign({ pts: 0, streak: 0, last: '', spun: '', best: 0, d: {}, cap: {}, lib: [] }, S);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
let synced = null, tm = 0;
const W = { on: false };   // sunucu cüzdanı (puan-kurulum.sql) çalışıyorsa true
const sync = () => { if (W.on) return; clearTimeout(tm); tm = setTimeout(async () => {
  try { const { error } = await supabase.from('lef_points').upsert({ user_id: uid, points: S.pts, streak: S.streak, updated_at: new Date().toISOString() }); synced = !error; } catch (_) { synced = false; }
}, 1500); };

/* ---------- sunucu cüzdanı ---------- */
function setPts(n) { S.pts = n; save(); paint(); window.dispatchEvent(new CustomEvent('lef-wallet', { detail: { balance: n } })); }
const walletReady = (async () => {
  try { const { data, error } = await supabase.rpc('wallet_get'); if (!error) { W.on = true; setPts(Number(data)); } } catch (_) {}
})();
async function earn(n, why) {
  await walletReady;
  try {
    const { data, error } = await supabase.rpc('wallet_earn', { p_amount: n, p_reason: why });
    if (!error) { W.on = true; setPts(Number(data)); return; }
    if (/limit/.test(error.message || '')) { toast('Bugünkü puan kazanma sınırına ulaştın'); return; }
  } catch (_) {}
  S.pts += n; save(); sync(); paint();   // sunucu cüzdanı kurulmamışsa eski cihaz yöntemi
}

/* ---------- puan / görev ---------- */
const TASKS = { checkin: 'Günlük giriş', spin: 'Çarkı çevir', quiz: 'Sınava gir', game: 'Bir oyun oyna', mesaj: 'Bir arkadaşına mesaj gönder' };
function toast(t) {
  let el = $('#xToast'); if (!el) { el = document.createElement('div'); el.id = 'xToast'; document.body.appendChild(el); }
  el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2200);
}
function give(n, why, game) {
  if (game) {
    if (S.cap.t !== day()) S.cap = { t: day(), n: 0 };
    n = Math.min(n, DAILY_CAP - S.cap.n);
    if (n <= 0) { toast('Bugünkü oyun puanı sınırına ulaştın'); return; }
    S.cap.n += n;
  }
  toast('+' + n + ' puan · ' + why); earn(n, why);
  window.dispatchEvent(new CustomEvent('lef-x', { detail: { n, why, game: !!game } }));
}
// Görev tamamlanınca işaretlenir; ödül Görevler ekranında "Al" ile alınır (gorevler.js).
const hafta = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toISOString().slice(0, 10); };
function sayac(k) { if (!S.w || S.w.t !== hafta()) S.w = { t: hafta(), n: {}, a: {} }; S.w.n[k] = (S.w.n[k] || 0) + 1; }
function mark(k) {
  if (S.d.t !== day()) S.d = { t: day(), k: {}, a: {}, c: {} };
  sayac(k);
  if (!S.d.k[k]) { S.d.k[k] = 1; toast('Görev tamamlandı · ' + TASKS[k]); }
  save(); try { paint(); } catch (_) {} window.dispatchEvent(new Event('lef-gorev'));
}
window.__lefGorev = { S: () => S, save, give, day, hafta, TASKS, mark, sayac, paint, toast };
if (S.last !== day()) {
  S.streak = S.last === day(1) ? S.streak + 1 : 1; S.last = day();
  give(20 + Math.min(S.streak, 7) * 5, 'Günlük giriş'); mark('checkin');
}

/* ---------- stil ---------- */
const css = document.createElement('style');
css.textContent = `
.x-bar{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}.x-chip{padding:7px 14px;border-radius:999px;background:color-mix(in srgb,var(--fildisi-1) 7%,transparent);border:1px solid color-mix(in srgb,var(--fildisi-1) 12%,transparent);font-size:13px}
.x-card{margin-top:12px;padding:14px;border-radius:16px;background:color-mix(in srgb,var(--fildisi-1) 4%,transparent);border:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent)}
.x-card h3{font-size:14px;color:var(--yazi-2);font-weight:600;margin-bottom:8px}.x-card p{line-height:1.6;color:var(--yazi-1);font-size:15px}
.x-hero small{color:var(--yazi-2);font-size:13px}.x-hero h2{font-size:26px;margin-top:2px}
.x-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.x-tile-hub{display:flex;flex-direction:column;gap:6px;padding:16px 14px;text-align:left;border-radius:16px;border:1px solid color-mix(in srgb,var(--fildisi-1) 10%,transparent);background:color-mix(in srgb,var(--fildisi-1) 5%,transparent);color:var(--yazi-1);font:inherit;cursor:pointer}
.x-tile-hub b{display:flex;font-size:26px;font-weight:400;color:var(--yazi-1)}.x-tile-hub span{font-weight:600;font-size:15px}.x-tile-hub small{color:var(--yazi-2);font-size:12px}
.x-btn{height:38px;padding:0 18px;border-radius:999px;border:1px solid color-mix(in srgb,var(--fildisi-1) 20%,transparent);background:transparent;color:var(--yazi-1);font:inherit;font-size:14px;cursor:pointer}
.x-btn.pri{background:var(--fildisi-1);color:var(--murekkep-1);border-color:var(--fildisi-1);font-weight:600}.x-btn:disabled{opacity:.45}
.x-task{display:flex;align-items:center;gap:10px;padding:7px 0;font-size:14px}.x-task i{width:20px;height:20px;border-radius:50%;border:2px solid color-mix(in srgb,var(--fildisi-1) 30%,transparent);display:grid;place-items:center;font-style:normal;font-size:12px}
.x-task.ok{color:var(--yazi-2);text-decoration:line-through}.x-task.ok i{background:var(--fildisi-1);color:var(--murekkep-1);border-color:var(--fildisi-1)}
.x-row{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid color-mix(in srgb,var(--fildisi-1) 7%,transparent);font-size:14px}.x-row img,.x-row u{width:32px;height:32px;border-radius:50%;object-fit:cover;background:var(--gece-3);flex:none}
.x-row em{width:22px;font-style:normal;color:var(--yazi-2);text-align:center}.x-row b{flex:1;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.x-row.me{color:var(--altin-1)}
.x-opt{display:block;width:100%;margin-top:8px;padding:12px;text-align:left;border-radius:12px;border:1px solid color-mix(in srgb,var(--fildisi-1) 14%,transparent);background:color-mix(in srgb,var(--fildisi-1) 5%,transparent);color:var(--yazi-1);font:inherit;cursor:pointer}
.x-opt.good{background:rgba(60,200,120,.3);border-color:#3cc878}.x-opt.bad{background:rgba(255,80,80,.28);border-color:#ff5050}
.x-g4{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}.x-t{aspect-ratio:1;border-radius:12px;border:1px solid color-mix(in srgb,var(--fildisi-1) 14%,transparent);background:color-mix(in srgb,var(--fildisi-1) 6%,transparent);color:var(--yazi-1);font-size:26px;cursor:pointer}.x-t.on{background:color-mix(in srgb,var(--fildisi-1) 16%,transparent)}.x-t.ok{background:rgba(60,200,120,.3)}
.x-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px auto;max-width:300px}.x-t3{aspect-ratio:1;border-radius:14px;border:1px solid color-mix(in srgb,var(--fildisi-1) 16%,transparent);background:color-mix(in srgb,var(--fildisi-1) 5%,transparent);color:var(--yazi-1);font-size:34px;font-weight:700;cursor:pointer}
.x-rx{display:grid;place-items:center;height:200px;margin-top:12px;border-radius:18px;background:#3a1620;font-size:18px;font-weight:600;cursor:pointer;user-select:none}.x-rx.go{background:#1f8f55}.x-rx.wait{background:#7a5a10}
.x-wheel{display:grid;place-items:center;height:130px;font-size:56px;margin:6px 0}
.x-in{width:100%;height:42px;padding:0 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--fildisi-1) 14%,transparent);background:color-mix(in srgb,var(--fildisi-1) 6%,transparent);color:var(--yazi-1);font:inherit;font-size:16px;outline:0}
.x-back{margin-bottom:6px}
/* oyun ekranları: sade premium görünüm */
.x-head{display:flex;align-items:center;gap:12px;margin:2px 0 4px}.x-head h2{margin:0;font-size:22px}
.x-back{width:40px;height:40px;padding:0;display:grid;place-items:center;border-radius:50%;margin:0;flex:none}.x-back svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.x-wbox{position:relative;width:min(300px,78vw);aspect-ratio:1;margin:8px auto 6px}
.x-wsv{width:100%;height:100%;display:block;transform:rotate(0deg);transition:transform 4.2s cubic-bezier(.12,.72,.14,1)}
.x-wpin{position:absolute;left:50%;top:-6px;width:22px;height:28px;transform:translateX(-50%);z-index:2;filter:drop-shadow(0 3px 4px color-mix(in srgb,var(--gece-0) 60%,transparent))}
.x-whub{position:absolute;inset:39%;border-radius:50%;background:var(--gece-1);border:2px solid var(--altin-2);display:grid;place-items:center;font:700 13px/1 inherit;color:var(--altin-2);letter-spacing:.06em;z-index:1}
.x-wres{font-size:15px;color:var(--yazi-1);margin-top:6px;min-height:22px}.x-wres b{color:var(--altin-2);font-size:20px}
.x-qbar{height:4px;border-radius:4px;background:color-mix(in srgb,var(--fildisi-1) 8%,transparent);overflow:hidden;margin:2px 0 12px}.x-qbar i{display:block;height:100%;background:var(--altin-2);transition:width .3s}
.x-opt{display:flex;align-items:center;gap:12px;border-radius:14px;padding:12px 14px;transition:background .15s,border-color .15s}.x-opt:hover{border-color:color-mix(in srgb,var(--fildisi-1) 30%,transparent)}
.x-opt u{flex:none;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;text-decoration:none;font-size:12px;font-weight:700;background:color-mix(in srgb,var(--fildisi-1) 8%,transparent);color:var(--yazi-1)}
.x-opt.good{background:rgba(46,160,107,.18);border-color:#2ea06b}.x-opt.good u{background:#2ea06b;color:var(--yazi-1)}.x-opt.bad{background:rgba(214,72,72,.16);border-color:#d64848}.x-opt.bad u{background:#d64848;color:var(--yazi-1)}
.x-g4{perspective:800px}.x-t{position:relative;padding:0;border:0;background:none;transform-style:preserve-3d;transition:transform .35s cubic-bezier(.3,.7,.3,1)}
.x-t .f,.x-t .k{position:absolute;inset:0;border-radius:12px;display:grid;place-items:center;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.x-t .k{background:var(--gece-2);border:1px solid var(--gece-3);background-image:linear-gradient(45deg,transparent 46%,color-mix(in srgb,var(--altin-2) 22%,transparent) 47% 53%,transparent 54%),linear-gradient(-45deg,transparent 46%,color-mix(in srgb,var(--altin-2) 22%,transparent) 47% 53%,transparent 54%);background-size:14px 14px}
.x-t .f{transform:rotateY(180deg);background:var(--gece-2);border:1px solid var(--gece-3);font-family:Cinzel,Georgia,serif;font-size:28px;color:var(--altin-1)}
.x-t.on,.x-t.ok{transform:rotateY(180deg);background:none}.x-t.ok .f{border-color:var(--altin-2);background:color-mix(in srgb,var(--altin-2) 12%,transparent)}
.x-t3{background:var(--gece-2);border-color:var(--gece-3);font-family:Cinzel,Georgia,serif}.x-t3.x{color:var(--altin-2)}.x-t3.o{color:var(--yazi-1)}.x-t3.w{background:color-mix(in srgb,var(--altin-2) 16%,transparent);border-color:var(--altin-2)}
.x-rx{background:var(--gece-2);border:1px solid var(--gece-3);transition:background .15s}.x-rx.wait{background:#3a2c0c;border-color:#6b5317}.x-rx.go{background:#14513a;border-color:#2ea06b}
#xToast{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));z-index:90;transform:translate(-50%,-90px);padding:10px 18px;border-radius:999px;background:rgba(20,20,20,.95);border:1px solid color-mix(in srgb,var(--fildisi-1) 20%,transparent);font-size:14px;transition:transform .35s cubic-bezier(.3,1.4,.5,1);pointer-events:none}#xToast.on{transform:translate(-50%,0)}
`;
document.head.appendChild(css);

/* ---------- ortak parçalar ---------- */
const bar = () => `<div class="x-bar"><span class="x-chip"><b class="xp">${S.pts}</b> puan</span><span class="x-chip">${S.streak} günlük seri</span></div>`;
const tasksHTML = () => { const k = S.d.t === day() ? S.d.k : {};
  return Object.keys(TASKS).map(t => `<div class="x-task ${k[t] ? 'ok' : ''}"><i>${k[t] ? '✓' : ''}</i>${TASKS[t]} <small style="margin-left:auto;color:var(--yazi-2)">+5</small></div>`).join('') +
    '<button class="x-btn pri" data-gorev style="margin-top:8px">Görevleri aç · ödülleri al</button>'; };
const QUOTES = ['Gerçek güç, sessizce çalışanın elindedir.', 'Bugün dünden bir adım ileride ol, yeter.', 'Sınıfın puanı, her üyenin küçük çabasından doğar.', 'Kazanmak için önce vazgeçmemeyi öğren.', 'Bir plan yoksa, kaybetmeyi planlıyorsundur.', 'Sadakat, birlikte yürümektir.', 'Zayıf görünen rakibi hafife alma, güçlü görüneni abartma.'];

/* ---------- ANA SAYFA ---------- */
let NAME = '';
function home() {
  const el = $('#v-ana-sayfa'); if (!el) return;
  const h = new Date().getHours(), g = h < 6 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
  el.innerHTML = `<div class="x-hero"><small>${g}</small><h2>${E(NAME) || 'Loyal Elite Force'}</h2></div>${bar()}
  <div class="x-card"><h3>Günün sözü</h3><p>${QUOTES[(new Date().getDate() + new Date().getMonth()) % QUOTES.length]}</p></div>
  <div class="x-card" id="xtasks"><h3>Günlük görevler</h3>${tasksHTML()}</div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; if (b.dataset.go === 'sohbet') { if (window.__lefChat) window.__lefChat.open(); } else location.hash = b.dataset.go; });
window.addEventListener('lef-profile', () => { if (window.__lefProfile && window.__lefProfile.mine) { const n = $('#pfNick'); if (n && n.textContent) { NAME = n.textContent; home(); } } });

/* ---------- KEŞFET: merkez ---------- */
const HUB = [
  ['rank', '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8.5 20h7M10 17h4"/></svg>', 'Sıralama', 'En çok puanlılar'], ['wheel', '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7"/></svg>', 'Günlük çark', 'Günde bir kez çevir'],
  ['quiz', '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 17h.01"/></svg>', 'Sınav', '5 soru, doğru başına +4'], ['mem', '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="7" width="11" height="14" rx="2"/><path d="M9 4h9a2 2 0 0 1 2 2v11"/></svg>', 'Hafıza', 'Eşleri bul'],
  ['xo', '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l7 7M11 4l-7 7"/><circle cx="16.5" cy="16.5" r="4"/></svg>', 'XO', 'Yapay zekaya karşı'], ['rx', '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 3 5 13h6l-1 8 8-10h-6l1-8Z"/></svg>', 'Refleks', 'Ne kadar hızlısın?']
];
const ex = $('#v-kesfet');
function hub() {
  ex.innerHTML = `<h2>Keşfet</h2>${bar()}<div class="x-grid">${HUB.map(h => `<button class="x-tile-hub" data-f="${h[0]}"><b>${h[1]}</b><span>${h[2]}</span><small>${h[3]}</small></button>`).join('')}</div>`;
}
const FEAT = { rank, wheel, quiz, mem, xo, rx };
ex && ex.addEventListener('click', e => {
  const b = e.target.closest('[data-f]'); if (b) { openF(b.dataset.f); return; }
  if (e.target.closest('.x-back')) hub();
});
function openF(k) {
  const t = HUB.find(h => h[0] === k);
  ex.innerHTML = `<div class="x-head"><button class="x-btn x-back" aria-label="Geri"><svg viewBox="0 0 18 18"><path d="M11 3.5 5.5 9l5.5 5.5"/></svg></button><h2>${t[2]}</h2></div>${bar()}<div id="xp"></div>`;
  FEAT[k]($('#xp'));
}
function paint() { document.querySelectorAll('.xp').forEach(n => n.textContent = S.pts); const t = $('#xtasks'); if (t) t.innerHTML = '<h3>Günlük görevler</h3>' + tasksHTML(); }

/* ---------- Sıralama ---------- */
async function rank(p) {
  p.innerHTML = '<div class="x-card"><p>Yükleniyor...</p></div>';
  try {
    let { data, error } = await supabase.from('wallets').select('user_id,balance').order('balance', { ascending: false }).limit(20);
    if (!error) data = data.map(r => ({ user_id: r.user_id, points: r.balance }));
    else ({ data, error } = await supabase.from('lef_points').select('user_id,points,streak').order('points', { ascending: false }).limit(20));
    if (error) throw error;
    const ids = data.map(r => r.user_id);
    const { data: pr } = await supabase.from('profiles').select('id,display_name,username,avatar_url').in('id', ids);
    const m = {}; (pr || []).forEach(x => m[x.id] = x);
    const base = supabase.supabaseUrl + '/storage/v1/object/public/';
    p.innerHTML = '<div class="x-card">' + (data.length ? data.map((r, i) => { const u = m[r.user_id] || {}, a = u.avatar_url && u.avatar_url.indexOf(base) === 0 ? u.avatar_url : '';
      return `<div class="x-row ${r.user_id === uid ? 'me' : ''}"><em>${i + 1}</em>${a ? `<img src="${E(a)}" alt="">` : '<u></u>'}<b>${E(u.display_name || u.username || 'Üye')}</b><span>${r.points} puan</span></div>`; }).join('') : '<p>Henüz kimse puan toplamadı. İlk sen ol!</p>') + '</div>';
  } catch (_) {
    p.innerHTML = '<div class="x-card"><p>Sıralama için sunucu tablosu henüz kurulmamış (<b>eglence-kurulum.sql</b>). O zamana kadar puanın bu cihazda: <b>' + S.pts + '</b> puan.</p></div>';
  }
}

/* ---------- Günlük çark ---------- */
function wheel(p) {
  const done = S.spun === day(), prizes = [10, 20, 10, 30, 20, 40, 50, 100], n = prizes.length, seg = 360 / n;
  const pt = (r, a) => [150 + r * Math.sin(a * Math.PI / 180), 150 - r * Math.cos(a * Math.PI / 180)].map(v => v.toFixed(2)).join(' ');
  const parts = prizes.map((v, i) => {
    const a0 = i * seg - seg / 2, a1 = a0 + seg, mid = i * seg;
    return `<path d="M150 150 L${pt(146, a0)} A146 146 0 0 1 ${pt(146, a1)}Z" fill="${i % 2 ? '#15151a' : '#1f1f26'}" stroke="#C9A43A" stroke-opacity=".35" stroke-width="1"/>` +
      `<text x="150" y="44" transform="rotate(${mid} 150 150)" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="${v >= 50 ? 30 : 26}" fill="${v >= 50 ? '#C9A43A' : '#e4e4e7'}">${v}</text>`;
  }).join('');
  p.innerHTML = `<div class="x-card" style="text-align:center"><div class="x-wbox"><svg class="x-wpin" viewBox="0 0 22 28"><path d="M11 27 2 6a9 9 0 0 1 18 0Z" fill="#C9A43A"/><circle cx="11" cy="8" r="3" fill="#0f0f13"/></svg>
    <svg class="x-wsv" id="xw" viewBox="0 0 300 300"><circle cx="150" cy="150" r="149" fill="#0f0f13" stroke="#C9A43A" stroke-width="2"/>${parts}</svg><div class="x-whub">LTF</div></div>
    <p class="x-wres" id="xwt">${done ? 'Bugünkü hakkını kullandın, yarın yine gel.' : 'Günde bir kez çevir, puanı kap.'}</p><br><button class="x-btn pri" id="xs" ${done ? 'disabled' : ''}>Çevir</button></div>`;
  $('#xs').onclick = () => {
    if (S.spun === day()) return; S.spun = day(); save(); $('#xs').disabled = true;
    const k = rnd(n), pr = prizes[k], dur = 4200, tur = 5 * 360 + (360 - k * seg) + (Math.random() - .5) * seg * .6;
    const w = $('#xw'); w.style.transitionDuration = (reduceM ? 0.01 : dur / 1000) + 's'; w.style.transform = `rotate(${tur}deg)`;
    if (!reduceM && window.__lefSes) { let t = 0; for (let i = 0; i < 22; i++) { t += 40 + i * i * .55; setTimeout(() => window.__lefSes.play('tik'), t); } }
    setTimeout(() => { $('#xwt').innerHTML = '<b>+' + pr + '</b> puan kazandın'; if (window.__lefSes) window.__lefSes.play('esya'); give(pr, 'Çark'); mark('spin'); }, reduceM ? 50 : dur + 100);
  };
}

/* ---------- Sınav ---------- */
const POOL = [
  ['Türkiye\'nin başkenti neresidir?', 'Ankara', ['İstanbul', 'İzmir', 'Bursa']], ['Japonya\'nın başkenti?', 'Tokyo', ['Kyoto', 'Osaka', 'Nagoya']],
  ['Japon mangası genellikle hangi yönde okunur?', 'Sağdan sola', ['Soldan sağa', 'Yukarıdan aşağı', 'Fark etmez']], ['"Shonen" türü kimlere yöneliktir?', 'Genç erkeklere', ['Çocuk kızlara', 'Yaşlılara', 'Bebeklere']],
  ['Hangisi bir gezegen değildir?', 'Ay', ['Mars', 'Venüs', 'Jüpiter']], ['Japoncada "senpai" ne demektir?', 'Kıdemli / üst sınıftaki', ['Öğretmen', 'Arkadaşın kardeşi', 'Komşu']],
  ['7 × 8 kaçtır?', '56', ['54', '48', '64']], ['En büyük okyanus hangisidir?', 'Pasifik', ['Atlas', 'Hint', 'Arktik']],
  ['Su deniz seviyesinde kaç derecede kaynar?', '100', ['90', '80', '120']], ['Bir satranç tahtasında kaç kare vardır?', '64', ['36', '49', '81']]
];
function quiz(p) {
  const qs = shuf(POOL).slice(0, 5); let i = 0, ok = 0;
  const show = () => {
    if (i >= qs.length) { p.innerHTML = `<div class="x-card" style="text-align:center"><p>${ok}/5 doğru</p><br><button class="x-btn pri" id="xr">Tekrar</button></div>`; give(ok * 6, 'Sınav', true); mark('quiz'); $('#xr').onclick = () => quiz(p); return; }
    const q = qs[i], o = shuf([[q[1], 1], ...q[2].map(x => [x, 0])]);
    p.innerHTML = `<div class="x-card"><h3>Soru ${i + 1}/5</h3><div class="x-qbar"><i style="width:${i * 20}%"></i></div><p>${E(q[0])}</p>${o.map((x, j) => `<button class="x-opt" data-j="${j}"><u>${'ABCD'[j]}</u><span>${E(x[0])}</span></button>`).join('')}</div>`;
    p.onclick = e => { const b = e.target.closest('.x-opt'); if (!b || p.dataset.l) return; p.dataset.l = 1;
      const good = o[b.dataset.j][1]; if (good) ok++; b.classList.add(good ? 'good' : 'bad');
      if (!good) p.querySelectorAll('.x-opt').forEach((n, j) => { if (o[j][1]) n.classList.add('good'); });
      setTimeout(() => { delete p.dataset.l; i++; show(); }, 900); };
  };
  show();
}

/* ---------- Hafıza ---------- */
function mem(p) {
  const em = ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ'], c = shuf([...em, ...em]);
  let open = [], found = 0, mv = 0, lock = false;
  p.innerHTML = `<div class="x-bar"><span class="x-chip">Hamle: <b id="xm">0</b></span></div><div class="x-g4">${c.map((v, i) => `<button class="x-t" data-i="${i}" aria-label="Kart ${i + 1}"><span class="k"></span><span class="f">${v}</span></button>`).join('')}</div>`;
  p.onclick = e => { const b = e.target.closest('.x-t'); if (!b || lock || b.classList.contains('on') || b.classList.contains('ok')) return;
    b.classList.add('on'); open.push(b);
    if (open.length < 2) return; mv++; $('#xm').textContent = mv; lock = true;
    const [a, d] = open; open = [];
    setTimeout(() => { lock = false;
      if (c[a.dataset.i] === c[d.dataset.i]) { a.className = d.className = 'x-t ok'; if (++found === 8) { give(mv <= 14 ? 15 : 10, 'Hafıza oyunu', true); mark('game'); } }
      else { a.classList.remove('on'); d.classList.remove('on'); } }, 750); };
}

/* ---------- XO ---------- */
function xo(p) {
  const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]; let b = Array(9).fill(''), end = false;
  const win = (s, m = b) => L.some(l => l.every(i => m[i] === s));
  const find = s => { for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = s; const w = win(s); b[i] = ''; if (w) return i; } return -1; };
  const wl = () => L.find(l => b[l[0]] && l.every(i => b[i] === b[l[0]])) || [];
  const draw = (msg) => { const w = wl(); p.innerHTML = `<div class="x-g3">${b.map((v, i) => `<button class="x-t3${v ? ' ' + v.toLowerCase() : ''}${w.includes(i) ? ' w' : ''}" data-i="${i}">${v}</button>`).join('')}</div><p style="text-align:center;min-height:24px">${msg || 'Sen X\'sin, sıra sende.'}</p>${end ? '<div style="text-align:center;margin-top:10px"><button class="x-btn pri" id="xr">Tekrar</button></div>' : ''}`; if (end) $('#xr').onclick = () => xo(p); };
  const fin = (m, pts) => { end = true; draw(m); if (pts) give(pts, 'XO', true); mark('game'); };
  p.onclick = e => { const t = e.target.closest('.x-t3'); if (!t || end || b[t.dataset.i]) return; b[t.dataset.i] = 'X';
    if (win('X')) return fin('Kazandın!', 5); if (b.every(Boolean)) return fin('Berabere.', 2);
    let m = find('O'); if (m < 0) m = find('X'); if (m < 0) m = !b[4] ? 4 : [0, 2, 6, 8, 1, 3, 5, 7].find(i => !b[i]);
    b[m] = 'O'; if (win('O')) { window.dispatchEvent(new CustomEvent('lef-x', { detail: { why: 'XO-kayıp' } })); return fin('Yapay zeka kazandı.', 0); } if (b.every(Boolean)) return fin('Berabere.', 2); draw(); };
  draw();
}

/* ---------- Refleks ---------- */
function rx(p) {
  let st = 'idle', t0 = 0, to = 0;
  p.innerHTML = `<div class="x-rx" id="xb">Başlamak için dokun</div><p style="margin-top:10px;color:var(--yazi-2)">En iyi süren: <b id="xbest">${S.best ? S.best + ' ms' : '-'}</b></p>`;
  const b = $('#xb');
  b.onclick = () => {
    if (st === 'idle') { st = 'wait'; b.className = 'x-rx wait'; b.textContent = 'Yeşili bekle...'; to = setTimeout(() => { st = 'go'; b.className = 'x-rx go'; b.textContent = 'ŞİMDİ!'; t0 = performance.now(); }, 1000 + rnd(2500)); }
    else if (st === 'wait') { clearTimeout(to); st = 'idle'; b.className = 'x-rx'; b.textContent = 'Çok erken! Tekrar dokun.'; }
    else if (st === 'go') { const ms = Math.round(performance.now() - t0); st = 'idle'; b.className = 'x-rx'; b.textContent = ms + ' ms · tekrar için dokun';
      if (!S.best || ms < S.best) { S.best = ms; save(); $('#xbest').textContent = ms + ' ms'; }
      give(ms < 300 ? 10 : ms < 450 ? 6 : 3, 'Refleks', true); mark('game'); }
  };
}

/* ---------- KÜTÜPHANE ---------- */
const ST = ['Okuyorum', 'Bitirdim', 'Sırada'];
function lib() {
  const el = $('#v-kutuphane'); if (!el) return;
  el.innerHTML = `<h2>Kütüphane</h2><div class="x-card"><input class="x-in" id="xl" maxlength="60" placeholder="Hikâye / seri adı"><div class="x-bar"><button class="x-btn pri" id="xla">Ekle</button></div></div>
  <div class="x-card" id="xll">${S.lib.length ? S.lib.map((x, i) => `<div class="x-row"><b>${E(x.n)}</b><button class="x-btn" data-s="${i}">${ST[x.s]}</button><button class="x-btn" data-d="${i}" aria-label="Sil">✕</button></div>`).join('') : '<p>Listen boş. Okuduğun veya okuyacağın serileri ekle.</p>'}</div>`;
  const add = () => { const v = $('#xl').value.trim(); if (!v) return; S.lib.unshift({ n: v, s: 0 }); save(); mark('lib'); lib(); };
  $('#xla').onclick = add; $('#xl').onkeydown = e => { if (e.key === 'Enter') add(); };
  $('#xll').onclick = e => { const s = e.target.closest('[data-s]'), d = e.target.closest('[data-d]');
    if (s) { const x = S.lib[s.dataset.s]; x.s = (x.s + 1) % 3; save(); lib(); } else if (d) { S.lib.splice(d.dataset.d, 1); save(); lib(); } };
}

/* ---------- Ardevyl için küçük API ---------- */
window.__lefx = {
  get pts() { return S.pts; }, get streak() { return S.streak; },
  left() { const k = S.d.t === day() ? S.d.k : {}; return Object.keys(TASKS).filter(t => !k[t]).map(t => TASKS[t]); },
  open(k) { location.hash = 'kesfet'; setTimeout(() => { if (FEAT[k]) openF(k); }, 80); }
};

/* ---------- başlat ---------- */
home(); hub(); lib();
