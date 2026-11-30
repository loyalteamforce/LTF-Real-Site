/* ============================================================
   KART ÇEKİLİŞİ: hikâye karakterlerinden toplanabilir kartlar (oyun tarzı çekiliş)
   - Mağaza'nın en üstünde "Yıldız Çekilişi": 1 çekiliş 160 puan, 10 çekiliş 1.600 puan.
   - Çekiliş sunucuda yapılır (kart-kurulum.sql -> kart_cek). Tarayıcı sonucu değiştiremez.
     5★ %0,6 (74'ten sonra artar, en geç 90. çekilişte kesin), 4★ %5,1 (en geç her 10 çekilişte bir).
   - Açılış: 3D kayan yıldız (rengi çıkan en nadir kartın rengi) -> kartlar tek tek 3D dönerek açılır
     -> 10'lu çekilişte hepsi bir arada özet. "Atla" ile doğrudan özete geçilir.
   - Kartlarım: 120 kartlık koleksiyon; sahip olunmayanlar gri. Herkesin profilinde "Kartlar" düğmesi var,
     başkasının koleksiyonu da görülebilir.
   - Kart resmi, karakterin hikâyesinin kapak sahnesidir (kapaklar.js -> window.__kapak).
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase } from './config.js';

const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const FIYAT = 160;
const TIER = { 3: { c: '#79b8ff', ad: 'Nadir' }, 4: { c: '#c28bff', ad: 'Destansı' }, 5: { c: '#ffd36b', ad: 'Efsanevi' } };
const fmt = n => Number(n || 0).toLocaleString('tr-TR');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const css = document.createElement('style');
css.textContent = `
/* ---------- kart ---------- */
.kc-card{ --c:#79b8ff; position:relative; display:block; border-radius:12px; overflow:hidden; background:#151a2a; color:#fff; isolation:isolate;
  box-shadow:0 0 0 1px color-mix(in srgb,var(--c) 70%,transparent),0 10px 30px -12px rgba(0,0,0,.8); font-family:inherit; }
.kc-card .kc-sp{ display:block; padding-top:150%; }
.kc-card[data-n="4"]{ --c:#c28bff } .kc-card[data-n="5"]{ --c:#ffd36b }
.kc-card .kc-art{ position:absolute; inset:0; background:linear-gradient(160deg,#2b3557,#10131f) center/cover no-repeat; transform:scale(1.04); }
.kc-card::before{ content:""; position:absolute; inset:0; z-index:1; background:linear-gradient(180deg,rgba(0,0,0,.25) 0%,transparent 28%,transparent 48%,rgba(5,7,14,.92) 82%); }
.kc-card::after{ content:""; position:absolute; inset:5px; z-index:3; border-radius:8px; border:1px solid color-mix(in srgb,var(--c) 55%,transparent); pointer-events:none;
  clip-path:polygon(0 0,22% 0,22% 3px,78% 3px,78% 0,100% 0,100% 100%,78% 100%,78% calc(100% - 3px),22% calc(100% - 3px),22% 100%,0 100%); }
.kc-card[data-n="5"] .kc-holo{ position:absolute; inset:0; z-index:2; mix-blend-mode:color-dodge; opacity:.55; pointer-events:none;
  background:linear-gradient(115deg,transparent 30%,rgba(255,225,150,.55) 45%,rgba(255,255,255,.7) 50%,rgba(255,200,120,.5) 55%,transparent 70%) 0 0/250% 100%; animation:kcHolo 3.2s linear infinite; }
.kc-card[data-n="4"] .kc-holo{ position:absolute; inset:0; z-index:2; mix-blend-mode:screen; opacity:.35; pointer-events:none;
  background:linear-gradient(115deg,transparent 35%,rgba(210,170,255,.45) 50%,transparent 65%) 0 0/250% 100%; animation:kcHolo 4.4s linear infinite; }
@keyframes kcHolo{ from{ background-position:120% 0 } to{ background-position:-120% 0 } }
.kc-card .kc-tg{ position:absolute; z-index:4; top:9px; left:9px; display:flex; align-items:center; gap:5px; font-size:9px; font-weight:700; letter-spacing:.2em; text-transform:uppercase; color:var(--c); }
.kc-card .kc-tg::before{ content:""; width:7px; height:7px; border:1px solid var(--c); transform:rotate(45deg); background:color-mix(in srgb,var(--c) 40%,transparent); }
.kc-card .kc-tx{ position:absolute; z-index:4; left:10px; right:10px; bottom:10px; }
.kc-card .kc-st{ color:var(--c); font-size:11px; letter-spacing:1px; text-shadow:0 0 8px var(--c); }
.kc-card b{ display:block; margin-top:3px; font-size:14px; font-weight:700; line-height:1.15; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.kc-card small{ display:block; margin-top:2px; font-size:10px; color:rgba(255,255,255,.7); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.kc-card em{ display:block; margin-top:5px; font-style:normal; font-size:9px; letter-spacing:.12em; text-transform:uppercase; color:rgba(255,255,255,.45); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.kc-card .kc-new{ position:absolute; z-index:5; top:8px; right:8px; padding:2px 7px; border-radius:999px; font-size:9px; font-weight:800; letter-spacing:.08em; color:#1a1300; background:linear-gradient(90deg,#ffe28a,#ffc24a); box-shadow:0 0 10px rgba(255,210,110,.8); }
.kc-card .kc-ad{ position:absolute; z-index:5; top:8px; right:8px; padding:2px 7px; border-radius:999px; font-size:10px; font-weight:700; background:rgba(0,0,0,.55); border:1px solid rgba(255,255,255,.2); }
.kc-card.kc-yok{ filter:grayscale(1) brightness(.45); }
.kc-card.kc-yok b{ color:#aaa; }

/* ---------- mağazadaki çekiliş alanı ---------- */
.kc-hub{ position:relative; margin:8px 0 22px; padding:16px; border-radius:20px; overflow:hidden; color:#fff;
  background:radial-gradient(ellipse at 75% 30%,#3b2d6e 0%,transparent 55%),radial-gradient(ellipse at 15% 90%,#14325e 0%,transparent 60%),linear-gradient(160deg,#0f1328,#070912);
  border:1px solid rgba(255,211,107,.35); box-shadow:0 20px 50px -25px rgba(120,90,255,.6); }
.kc-hub::before{ content:""; position:absolute; inset:0; pointer-events:none; opacity:.55;
  background-image:radial-gradient(1px 1px at 12% 20%,#fff,transparent),radial-gradient(1px 1px at 32% 70%,#cfe0ff,transparent),radial-gradient(1.5px 1.5px at 58% 18%,#fff,transparent),radial-gradient(1px 1px at 82% 62%,#fff,transparent),radial-gradient(1px 1px at 92% 12%,#ffe9b0,transparent),radial-gradient(1px 1px at 46% 46%,#fff,transparent); }
.kc-hub .kc-ttl{ position:relative; font-size:11px; font-weight:700; letter-spacing:.32em; text-transform:uppercase; color:#ffd36b; }
.kc-hub h3{ position:relative; margin:6px 0 2px; font-size:22px; font-weight:800; letter-spacing:.02em; }
.kc-hub p{ position:relative; margin:0; font-size:12px; color:rgba(255,255,255,.65); max-width:52%; }
.kc-hub .kc-msg,.kc-hub .kc-row{ max-width:none; }
.kc-fan{ position:absolute; right:6px; top:12px; width:40%; height:140px; perspective:700px; pointer-events:none; }
.kc-fan .kc-card{ position:absolute; width:64px; top:0; right:0; transform-origin:50% 120%; animation:kcFloat 4s ease-in-out infinite alternate; }
.kc-fan .kc-card:nth-child(1){ right:52px; transform:rotate(-14deg) translateY(10px); animation-delay:-1s }
.kc-fan .kc-card:nth-child(2){ right:26px; transform:rotate(-3deg); z-index:2; animation-delay:-2s }
.kc-fan .kc-card:nth-child(3){ right:0; transform:rotate(10deg) translateY(8px); animation-delay:-3s }
@keyframes kcFloat{ to{ translate:0 -6px } }
.kc-fan .kc-card small,.kc-fan .kc-card em,.kc-fan .kc-card .kc-tg{ display:none; } .kc-fan .kc-card b{ font-size:11px; } .kc-fan .kc-card .kc-st{ font-size:8px; }
.kc-btns{ position:relative; display:flex; gap:8px; margin-top:62px; }
.kc-b{ flex:1; min-height:48px; padding:6px 10px; border-radius:14px; border:1px solid rgba(255,255,255,.22); color:#fff; font:inherit; cursor:pointer; text-align:center;
  background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.04)); position:relative; overflow:hidden; }
.kc-b.gold{ border-color:rgba(255,211,107,.7); background:linear-gradient(180deg,#f7d27a,#c9962f); color:#1d1404; }
.kc-b span{ display:block; font-size:14px; font-weight:800; } .kc-b small{ display:block; font-size:11px; opacity:.8; }
.kc-b::after{ content:""; position:absolute; top:0; bottom:0; width:40%; left:-60%; transform:skewX(-20deg); background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent); }
.kc-b:hover::after,.kc-b:focus-visible::after{ animation:kcShine .7s ease-out; }
@keyframes kcShine{ to{ left:130%; } }
.kc-b:active{ transform:scale(.97); } .kc-b:disabled{ opacity:.5; cursor:not-allowed; }
.kc-b:focus-visible,.kc-link:focus-visible{ outline:2px solid #fff; outline-offset:2px; }
.kc-row{ position:relative; display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:10px; font-size:12px; color:rgba(255,255,255,.7); }
.kc-link{ padding:6px 10px; border-radius:999px; border:1px solid rgba(255,255,255,.2); background:rgba(0,0,0,.25); color:#fff; font:inherit; font-size:12px; cursor:pointer; }
.kc-msg{ position:relative; min-height:16px; margin-top:6px; font-size:12px; color:#ff9a9a; }

/* ---------- açılış sahnesi (dilek ekranının içinde) ---------- */
.kc-stage{ position:absolute; inset:0; z-index:5; display:grid; place-items:center; }
.kc-one{ width:min(64vw,300px); perspective:1000px; text-align:center; }
.kc-one .kc-card{ width:100%; animation:kcIn .9s cubic-bezier(.2,1.2,.3,1) both; box-shadow:0 0 0 1px var(--c),0 0 70px -6px var(--c),0 0 160px -30px var(--c); }
@keyframes kcIn{ 0%{ opacity:0; transform:rotateY(180deg) scale(.55); filter:brightness(4); } 55%{ opacity:1; filter:brightness(1.6); } 100%{ transform:none; filter:none; } }
.kc-one .kc-card b{ font-size:26px; } .kc-one .kc-card small{ font-size:13px; } .kc-one .kc-card em{ font-size:11px; } .kc-one .kc-card .kc-st{ font-size:18px; } .kc-one .kc-card .kc-tg{ font-size:11px; top:14px; left:14px; }
.kc-one .kc-card .kc-tx{ left:16px; right:16px; bottom:16px; } .kc-one .kc-card .kc-new{ font-size:11px; top:14px; right:14px; }
.kc-zoom .kc-card b{ font-size:26px; } .kc-zoom .kc-card small{ font-size:13px; } .kc-zoom .kc-card .kc-st{ font-size:18px; }
.kc-one .kc-rl{ margin-top:16px; font-size:12px; color:rgba(255,255,255,.6); animation:kcFade .5s .7s both; }
.kc-burst{ position:absolute; left:50%; top:50%; width:10px; height:10px; margin:-5px; border-radius:50%; border:2px solid var(--c); box-shadow:0 0 30px var(--c); pointer-events:none; animation:kcBurst .9s ease-out both; }
@keyframes kcBurst{ to{ transform:scale(60); opacity:0; } }
@keyframes kcFade{ from{ opacity:0; } }
.kc-skip{ position:absolute; z-index:7; top:calc(14px + env(safe-area-inset-top,0px)); right:14px; padding:8px 14px; border-radius:999px; border:1px solid rgba(255,255,255,.3); background:rgba(0,0,0,.35); color:#fff; font:inherit; font-size:13px; cursor:pointer; }
.kc-cnt{ position:absolute; z-index:7; top:calc(20px + env(safe-area-inset-top,0px)); left:16px; font-size:12px; letter-spacing:.2em; color:rgba(255,255,255,.6); }
.kc-sum{ width:min(94vw,760px); text-align:center; }
.kc-sum h4{ margin:0 0 14px; font-size:13px; letter-spacing:.32em; text-transform:uppercase; color:#ffd36b; animation:kcFade .5s both; }
.kc-grid{ display:grid; grid-template-columns:repeat(5,1fr); gap:8px; }
.kc-grid .kc-card{ animation:kcFlip .7s cubic-bezier(.2,1.1,.3,1) both; }
.kc-grid .kc-card b{ font-size:12px; } .kc-grid .kc-card small,.kc-grid .kc-card em{ display:none; } .kc-grid .kc-card .kc-tg{ display:none; }
@keyframes kcFlip{ from{ opacity:0; transform:perspective(700px) rotateY(-110deg) translateY(20px); } }
.kc-sum .kc-acts{ display:flex; gap:10px; justify-content:center; margin-top:18px; }
.kc-sum .kc-acts .kc-b{ flex:0 1 180px; }
@media (max-width:600px){ .kc-grid .kc-card b{ font-size:10px; } .kc-grid .kc-card .kc-st{ font-size:8px; } .kc-grid{ gap:5px; } }

/* ---------- koleksiyon ---------- */
.kc-col{ position:fixed; inset:0; z-index:80; display:flex; flex-direction:column; background:rgba(5,7,13,.96); color:#fff; animation:kcFade .25s both; }
.kc-col header{ display:flex; align-items:center; gap:10px; padding:calc(14px + env(safe-area-inset-top,0px)) 16px 10px; }
.kc-col header h3{ flex:1; margin:0; font-size:18px; } .kc-col header span{ font-size:12px; color:rgba(255,255,255,.6); }
.kc-x{ width:38px; height:38px; border-radius:50%; border:1px solid rgba(255,255,255,.2); background:rgba(255,255,255,.06); color:#fff; font-size:18px; cursor:pointer; }
.kc-chips{ display:flex; gap:6px; padding:0 16px 10px; }
.kc-chips button{ padding:6px 12px; border-radius:999px; border:1px solid rgba(255,255,255,.18); background:transparent; color:#fff; font:inherit; font-size:12px; cursor:pointer; }
.kc-chips button[aria-pressed="true"]{ background:#fff; color:#000; }
.kc-cg{ flex:1; overflow:auto; padding:4px 16px calc(24px + env(safe-area-inset-bottom,0px)); display:grid; grid-template-columns:repeat(auto-fill,minmax(104px,1fr)); grid-auto-rows:max-content; gap:10px; align-content:start; }
.kc-cg .kc-card{ cursor:pointer; } .kc-cg .kc-card em{ display:none; }
.kc-zoom{ position:fixed; inset:0; z-index:85; display:grid; place-items:center; background:rgba(0,0,0,.8); animation:kcFade .2s both; }
.kc-zoom .kc-card{ width:min(70vw,320px); animation:kcIn .6s cubic-bezier(.2,1.2,.3,1) both; }
.pf-kc{ display:inline-flex; align-items:center; gap:6px; }
@media (prefers-reduced-motion:reduce){ .kc-card .kc-holo,.kc-fan .kc-card,.kc-one .kc-card,.kc-grid .kc-card,.kc-zoom .kc-card,.kc-burst{ animation:none !important; } }
`;
document.head.appendChild(css);

/* ---------- veri ---------- */
let KARTLAR = null;
async function kartlar() {
  if (KARTLAR) return KARTLAR;
  const r = await supabase.from('kartlar').select('id,ad,rol,hikaye,nadirlik,sira').eq('aktif', true).order('sira');
  KARTLAR = r.error ? [] : (r.data || []);
  return KARTLAR;
}
async function uid() { try { const s = await supabase.auth.getSession(); return s.data.session ? s.data.session.user.id : null; } catch (_) { return null; } }

/* ---------- kart görseli ---------- */
function cardEl(k, o) {
  o = o || {};
  const n = Number(k.nadirlik) || 3, T = TIER[n];
  const el = document.createElement('div'); el.className = 'kc-card'; el.dataset.n = n;
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${k.ad}, ${n} yıldız, ${k.hikaye}`);
  el.insertAdjacentHTML('beforeend', '<i class="kc-sp" aria-hidden="true"></i>');   // 2:3 yüksekliği bu verir (içerik mutlak konumlu)
  const art = document.createElement('div'); art.className = 'kc-art';
  try { const u = window.__kapak && window.__kapak(k.hikaye); if (u) art.style.backgroundImage = `url("${u}")`; } catch (_) {}
  el.appendChild(art);
  el.insertAdjacentHTML('beforeend', `<div class="kc-holo"></div><span class="kc-tg">${T.ad}</span><div class="kc-tx"><div class="kc-st">${'★'.repeat(n)}</div><b>${esc(k.ad)}</b><small>${esc(k.rol)}</small><em>${esc(k.hikaye)}</em></div>`);
  if (o.yeni) el.insertAdjacentHTML('beforeend', '<span class="kc-new">YENİ</span>');
  else if (o.adet > 1) el.insertAdjacentHTML('beforeend', `<span class="kc-ad">×${o.adet}</span>`);
  if (o.yok) el.classList.add('kc-yok');
  return el;
}

/* ---------- açılış: kartlar tek tek, sonra özet ---------- */
function reveal(host, list, close, again) {
  const stage = document.createElement('div'); stage.className = 'kc-stage'; host.appendChild(stage);
  const cnt = document.createElement('div'); cnt.className = 'kc-cnt';
  const skip = document.createElement('button'); skip.type = 'button'; skip.className = 'kc-skip'; skip.textContent = 'Atla ›';
  let i = -1, ended = false;
  if (list.length > 1) host.append(cnt, skip);
  function one() {
    i++;
    if (i >= list.length) return summary();
    const k = list[i]; stage.replaceChildren();
    if (window.__lefSes) { window.__lefSes.play('kart'); if (k.nadirlik >= 4 || i === 0) window.__lefSes.play('yildiz' + k.nadirlik, .12); }
    host.style.setProperty('--c', TIER[k.nadirlik].c);
    const wrap = document.createElement('div'); wrap.className = 'kc-one';
    const b = document.createElement('div'); b.className = 'kc-burst'; b.style.setProperty('--c', TIER[k.nadirlik].c);
    wrap.appendChild(cardEl(k, { yeni: k.yeni }));
    wrap.insertAdjacentHTML('beforeend', `<div class="kc-rl">${list.length > 1 ? 'Devam etmek için dokun' : 'Kapatmak için dokun'}</div>`);
    stage.append(b, wrap);
    cnt.textContent = (i + 1) + ' / ' + list.length;
    if (navigator.vibrate && k.nadirlik >= 4) { try { navigator.vibrate(k.nadirlik === 5 ? [30, 40, 60] : 25); } catch (_) {} }
  }
  function summary() {
    if (window.__lefSes) window.__lefSes.play('ac');
    ended = true; skip.remove(); cnt.remove();
    if (list.length === 1) { finish(); return; }
    stage.replaceChildren();
    const s = document.createElement('div'); s.className = 'kc-sum';
    s.innerHTML = '<h4>Çekiliş sonucu</h4><div class="kc-grid"></div><div class="kc-acts"></div>';
    const g = s.querySelector('.kc-grid');
    [...list].sort((a, b) => b.nadirlik - a.nadirlik).forEach((k, j) => { const c = cardEl(k, { yeni: k.yeni }); c.style.animationDelay = (j * 0.07) + 's'; g.appendChild(c); });
    const acts = s.querySelector('.kc-acts');
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'kc-b'; ok.innerHTML = '<span>Tamam</span>';
    ok.addEventListener('click', e => { e.stopPropagation(); finish(); });
    acts.appendChild(ok);
    if (again) { const ag = document.createElement('button'); ag.type = 'button'; ag.className = 'kc-b gold'; ag.innerHTML = `<span>Tekrar 10 çek</span><small>${fmt(FIYAT * 10)} puan</small>`; ag.addEventListener('click', e => { e.stopPropagation(); finish(); setTimeout(() => again(10), 420); }); acts.appendChild(ag); }
    stage.appendChild(s);
  }
  function finish() { host.removeEventListener('click', tap); removeEventListener('keydown', key); close(); }
  const tap = e => { if (e.target.closest('.kc-skip,.kc-acts')) return; if (!ended) one(); else if (list.length === 1) finish(); };
  const key = e => { if (e.key === 'Escape') finish(); else if ((e.key === 'Enter' || e.key === ' ') && !ended) { e.preventDefault(); one(); } };
  skip.addEventListener('click', e => { e.stopPropagation(); summary(); });
  host.addEventListener('click', tap); addEventListener('keydown', key);
  one();
}
// 3D sahne yoksa (hareketi azalt vb.) kendi sade ekranında göster
function plainHost() {
  const w = document.createElement('div'); w.className = 'hy-w on show'; w.style.cssText = 'position:fixed;inset:0;z-index:90;background:#05070d;opacity:1';
  document.body.appendChild(w);
  return { w, close: () => w.remove() };
}

/* ---------- çekiliş ---------- */
let busy = false;
async function cek(adet, ui) {
  if (busy) return; busy = true;
  if (ui) { ui.msg.textContent = ''; ui.b1.disabled = ui.b10.disabled = true; }
  try {
    const r = await supabase.rpc('kart_cek', { p_adet: adet });
    if (r.error) throw r.error;
    const d = r.data || {};
    window.dispatchEvent(new CustomEvent('lef-wallet', { detail: { balance: Number(d.bakiye) } }));
    const list = (d.kartlar || []).map(k => Object.assign({}, k, { nadirlik: Number(k.nadirlik) }));
    if (ui) ui.pity(d.pity5);
    koleksiyonCache = {};
    const top = Math.max(...list.map(k => k.nadirlik));
    const again = n => cek(n, ui);
    if (window.__lefWish && !reduce) window.__lefWish({ ad: 'Yıldız Çekilişi', tier: top, onShow: (w, close) => reveal(w, list, close, adet === 10 ? again : null) });
    else { const p = plainHost(); reveal(p.w, list, p.close, adet === 10 ? again : null); }
  } catch (e) {
    const m = (e && e.message) || '';
    if (window.__lefSes) window.__lefSes.play('hata');
    if (ui) ui.msg.textContent = /insufficient/.test(m) ? 'Yeterli puanın yok.' : /auth/.test(m) ? 'Çekiliş için giriş yapmalısın.' : 'Çekiliş yapılamadı. Biraz sonra tekrar dene.';
  } finally {
    busy = false; if (ui) { ui.b1.disabled = ui.b10.disabled = false; }
  }
}

/* ---------- koleksiyon ---------- */
let koleksiyonCache = {};
async function koleksiyon(userId, ad) {
  const all = await kartlar();
  let own = koleksiyonCache[userId];
  if (!own) {
    const r = await supabase.from('kart_sahip').select('kart_id,adet').eq('user_id', userId);
    own = {}; (r.data || []).forEach(x => { own[x.kart_id] = x.adet; }); koleksiyonCache[userId] = own;
  }
  const have = all.filter(k => own[k.id]).length;
  const col = document.createElement('div'); col.className = 'kc-col'; col.setAttribute('role', 'dialog'); col.setAttribute('aria-modal', 'true'); col.setAttribute('aria-label', 'Kart koleksiyonu');
  col.innerHTML = `<header><h3>${esc(ad ? ad + ' · Kartlar' : 'Kartlarım')}</h3><span>${have} / ${all.length}</span><button type="button" class="kc-x" aria-label="Kapat">✕</button></header>
    <div class="kc-chips" role="group" aria-label="Süz"><button type="button" data-f="0" aria-pressed="true">Tümü</button><button type="button" data-f="5" aria-pressed="false">5★</button><button type="button" data-f="4" aria-pressed="false">4★</button><button type="button" data-f="3" aria-pressed="false">3★</button><button type="button" data-f="own" aria-pressed="false">Sahip olunan</button></div>
    <div class="kc-cg"></div>`;
  const grid = col.querySelector('.kc-cg');
  function draw(f) {
    grid.replaceChildren();
    all.filter(k => f === '0' || (f === 'own' ? own[k.id] : String(k.nadirlik) === f))
      .sort((a, b) => (own[b.id] ? 1 : 0) - (own[a.id] ? 1 : 0) || b.nadirlik - a.nadirlik || a.sira - b.sira)
      .forEach(k => { const c = cardEl(k, { adet: own[k.id], yok: !own[k.id] }); c.tabIndex = 0; c.dataset.id = k.id; grid.appendChild(c); });
  }
  draw('0');
  col.querySelector('.kc-chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; col.querySelectorAll('.kc-chips button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(b.dataset.f); });
  const zoom = id => { const k = all.find(x => x.id === id); if (!k) return; const z = document.createElement('div'); z.className = 'kc-zoom'; z.appendChild(cardEl(k, { adet: own[k.id], yok: !own[k.id] })); z.addEventListener('click', () => z.remove()); col.appendChild(z); };
  grid.addEventListener('click', e => { const c = e.target.closest('.kc-card'); if (c) zoom(c.dataset.id); });
  grid.addEventListener('keydown', e => { if (e.key === 'Enter') { const c = e.target.closest('.kc-card'); if (c) zoom(c.dataset.id); } });
  const close = () => { col.remove(); removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape') { const z = col.querySelector('.kc-zoom'); if (z) z.remove(); else close(); } };
  col.querySelector('.kc-x').addEventListener('click', close); addEventListener('keydown', key);
  document.body.appendChild(col); col.querySelector('.kc-x').focus();
}

/* ---------- mağazadaki çekiliş alanı ---------- */
async function hub() {
  const list = document.getElementById('mg2List'); if (!list || document.querySelector('.kc-hub')) return;
  const h = document.createElement('section'); h.className = 'kc-hub'; h.setAttribute('aria-label', 'Yıldız Çekilişi');
  h.innerHTML = `<div class="kc-ttl">Kart çekilişi</div><h3>Yıldız Çekilişi</h3><p>Hikâyelerin karakterlerini topla. 120 kart, 8 tanesi 5★.</p>
    <div class="kc-fan" aria-hidden="true"></div>
    <div class="kc-btns"><button type="button" class="kc-b" data-n="1"><span>1 Çek</span><small>${FIYAT} puan</small></button><button type="button" class="kc-b gold" data-n="10"><span>10 Çek</span><small>${fmt(FIYAT * 10)} puan</small></button></div>
    <p class="kc-msg" role="status"></p>
    <div class="kc-row"><span class="kc-pity">5★ en geç 90 çekilişte</span><span><button type="button" class="kc-link" data-a="rates">Olasılıklar</button> <button type="button" class="kc-link" data-a="col">Kartlarım</button></span></div>`;
  list.before(h);
  const ui = { b1: h.querySelector('[data-n="1"]'), b10: h.querySelector('[data-n="10"]'), msg: h.querySelector('.kc-msg'),
    pity: p5 => { h.querySelector('.kc-pity').textContent = '5★ en geç ' + Math.max(1, 90 - (Number(p5) || 0)) + ' çekilişte'; } };
  ui.b1.addEventListener('click', () => cek(1, ui)); ui.b10.addEventListener('click', () => cek(10, ui));
  h.querySelector('[data-a="col"]').addEventListener('click', async () => { const u = await uid(); if (u) koleksiyon(u); else ui.msg.textContent = 'Kartlarını görmek için giriş yapmalısın.'; });
  h.querySelector('[data-a="rates"]').addEventListener('click', () => {
    ui.msg.style.color = 'rgba(255,255,255,.75)';
    ui.msg.textContent = '5★ %0,6 (74. çekilişten sonra her çekilişte +%6, en geç 90. çekilişte kesin) · 4★ %5,1 (en geç her 10 çekilişte bir kesin) · 3★ geri kalanı. Aynı kart tekrar çıkarsa koleksiyonda adedi artar.';
  });
  const all = await kartlar();
  const fan = h.querySelector('.kc-fan');
  all.filter(k => k.nadirlik === 5).sort(() => Math.random() - .5).slice(0, 3).forEach(k => fan.appendChild(cardEl(k)));
  const u = await uid();
  if (u) { const r = await supabase.from('kart_sans').select('pity5').eq('user_id', u).maybeSingle(); if (r.data) ui.pity(r.data.pity5); }
}

/* ---------- profilde "Kartlar" düğmesi (herkesin profilinde) ---------- */
function profileBtn() {
  const info = document.querySelector('#v-profil .pf-info'); if (!info) return;
  let b = info.querySelector('.pf-kc');
  if (!b) {
    b = document.createElement('button'); b.type = 'button'; b.className = 'fx-open pf-kc';
    b.addEventListener('click', () => { const P = window.__lefProfile; if (!P) return; const nick = document.getElementById('pfNick'); koleksiyon(P.id, P.mine ? '' : (nick ? nick.textContent : '')); });
    info.appendChild(b);
  }
  b.textContent = '';
  b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="2.5" width="9" height="13" rx="1.5"/><path d="M14 5.5v9.5a1.5 1.5 0 0 1-1.5 1.5H6"/></svg>Kartlar');
}

window.__lefKart = { cardEl, koleksiyon, kartlar };
if (document.getElementById('v-magaza')) hub();
else new MutationObserver((m, o) => { if (document.getElementById('mg2List')) { o.disconnect(); hub(); } }).observe(document.body, { childList: true, subtree: true });
window.addEventListener('hashchange', () => { if (location.hash === '#magaza') { hub(); if (window.__lefWishPreload) window.__lefWishPreload(); } });
window.addEventListener('lef-profile', profileBtn); profileBtn();
