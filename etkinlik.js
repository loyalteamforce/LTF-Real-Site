/* ============================================================
   ETKİNLİK PANELİ: "Kış Masalları" (sınırlı etkinlik)
   - Solda etkinlik kartı (koleksiyondaki gerçek kart) ve "Al" düğmesi; sağda etkinlik adımları:
     kartı al, kartı güçlendir, 3 etkinlik görevi (ilerleme çubuğunda, her biri puan verir).
   - 3 görev bitince "Al" açılır: kart sunucuda verilir (etkinlik_kart_al, etkinlik-kurulum.sql),
     ödül animasyonu oynar (odul.js), panel "Alındı" olarak döner.
   - Görev durumu Görevler'deki "Sınırlı görevler" ile ortaktır (gorevler.js).
   - Keşfet'teki "Etkinlik" kutusundan ve Görevler > Sınırlı görevler'den açılır; window.__lefEtkinlik.open().
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase } from './config.js';

// Lucide ikonları (ISC): kar tanesi, mücevher, elmas
const ETIK = ["<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"2\" x2=\"22\" y1=\"12\" y2=\"12\" /> <line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"22\" /> <path d=\"m20 16-4-4 4-4\" /> <path d=\"m4 8 4 4-4 4\" /> <path d=\"m16 4-4 4-4-4\" /> <path d=\"m8 20 4-4 4 4\" /></svg>", "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 3h12l4 6-10 13L2 9Z\" /> <path d=\"M11 3 8 9l4 13 4-13-3-6\" /> <path d=\"M2 9h20\" /></svg>", "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41l-7.59-7.59a2.41 2.41 0 0 0-3.41 0Z\" /></svg>"];
const ETK = { anahtar: 'kis-2026', ad: 'Kış Masalları', kart: 'ay-isiginda-soz--ela', bitis: new Date('2027-01-01T00:00:00+03:00') };
const ses = n => { try { if (window.__lefSes) window.__lefSes.play(n); } catch (_) {} };
const GV = () => window.__lefGorevler, G = () => window.__lefGorev;

const css = document.createElement('style');
css.textContent = `
.et{ position:fixed; inset:0; z-index:74; overflow:hidden auto; color:var(--yazi-1); font-family:inherit; animation:etIn .35s ease both;
  background:radial-gradient(90% 60% at 30% 40%,#16314a 0%,var(--gece-0) 55%,var(--gece-1) 100%); }
@keyframes etIn{ from{ opacity:0; } }
.et canvas{ position:fixed; inset:0; width:100%; height:100%; pointer-events:none; }
.et-ust{ position:relative; z-index:2; display:flex; align-items:center; gap:10px; padding:calc(12px + env(safe-area-inset-top,0px)) 18px 0; }
.et-ust svg{ width:26px; height:26px; }
.et-ust b{ display:block; font-size:14px; } .et-ust small{ display:block; font-size:11px; color:var(--altin-1); }
.et-geri{ margin-left:auto; width:40px; height:40px; display:grid; place-items:center; border:0; background:transparent; color:var(--yazi-1); cursor:pointer; }
.et-geri svg{ width:22px; height:22px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
.et-ic{ position:relative; z-index:2; display:grid; grid-template-columns:minmax(200px,300px) 1fr; gap:34px; align-items:start; width:min(1000px,100%); margin:0 auto; padding:24px 24px calc(30px + env(safe-area-inset-bottom,0px)); }
.et-sol{ display:flex; flex-direction:column; align-items:center; gap:16px; }
.et-kw{ position:relative; width:100%; max-width:240px; transform:rotate(-4deg); animation:etSuz 5s ease-in-out infinite; }
@keyframes etSuz{ 50%{ transform:rotate(-3deg) translateY(-6px); } }
.et-kw::before,.et-kw::after{ content:""; position:absolute; inset:0; border-radius:6px; background:rgba(200,220,255,.08); border:1px solid rgba(220,235,255,.35); transform:translate(10px,8px) rotate(3deg); z-index:-1; }
.et-kw::after{ transform:translate(20px,16px) rotate(6deg); opacity:.5; }
.et-kw .kc-card{ box-shadow:0 18px 40px -12px color-mix(in srgb,var(--gece-0) 80%,transparent),0 0 0 2px color-mix(in srgb,var(--fildisi-1) 70%,transparent); }
.et-ad{ position:absolute; right:-14px; bottom:18px; padding:4px 10px; background:rgba(10,18,30,.85); border:1px solid color-mix(in srgb,var(--fildisi-1) 30%,transparent); font-size:12px; }
.et-al{ min-width:150px; height:38px; padding:0 22px; border:0; border-radius:999px; font:inherit; font-size:14px; font-weight:700; cursor:pointer; color:var(--gece-1);
  background:linear-gradient(180deg,var(--altin-1),var(--altin-1)); box-shadow:inset 0 1px 0 color-mix(in srgb,var(--fildisi-1) 70%,transparent),0 6px 18px -6px color-mix(in srgb,var(--altin-1) 80%,transparent); display:flex; align-items:center; justify-content:center; gap:8px; }
.et-al.hazir{ animation:etAl 1.6s ease-in-out infinite; }
@keyframes etAl{ 50%{ box-shadow:inset 0 1px 0 color-mix(in srgb,var(--fildisi-1) 70%,transparent),0 0 26px color-mix(in srgb,var(--altin-1) 95%,transparent); } }
.et-al:disabled{ cursor:default; color:var(--yazi-2); background:color-mix(in srgb,var(--fildisi-1) 12%,transparent); box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fildisi-1) 25%,transparent); animation:none; }
.et-al.alindi:disabled{ color:var(--murekkep-2); background:var(--fildisi-1); box-shadow:0 4px 14px -6px color-mix(in srgb,var(--gece-0) 60%,transparent); }
.et-inc{ align-self:flex-end; margin:-6px 6px 0 0; display:flex; align-items:center; gap:6px; border:0; background:transparent; color:var(--yazi-1); font:inherit; font-size:12px; cursor:pointer; }
.et-inc i{ width:20px; height:20px; display:grid; place-items:center; border-radius:50%; background:var(--fildisi-1); color:var(--gece-2); font-style:normal; font-size:11px; }
.et-al:focus-visible,.et-inc:focus-visible,.et-gt:focus-visible,.et-tl:focus-visible,.et-geri:focus-visible{ outline:2px solid var(--fildisi-1); outline-offset:2px; }
.et-sag{ display:flex; flex-direction:column; border-radius:4px; background:rgba(8,16,28,.62); -webkit-backdrop-filter:blur(8px); backdrop-filter:blur(8px); box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fildisi-1) 8%,transparent); }
.et-sat{ display:flex; align-items:center; gap:12px; padding:16px 18px; border-bottom:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent); }
.et-sat p{ flex:1; margin:0; font-size:14px; line-height:1.4; } .et-sat p small{ display:block; margin-top:3px; font-size:12px; color:var(--tehlike); }
.et-ok{ flex:none; width:26px; height:26px; border-radius:50%; display:grid; place-items:center; border:1.5px solid color-mix(in srgb,var(--fildisi-1) 35%,transparent); color:transparent; font-size:14px; }
.et-ok.on{ border-color:var(--basari); color:var(--basari); }
.et-gt{ flex:none; height:28px; padding:0 14px; border:0; border-radius:999px; background:var(--fildisi-1); color:var(--gece-2); font:inherit; font-size:12px; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:5px; }
.et-yol{ padding:16px 18px 20px; } .et-yol h4{ margin:0 0 16px; font-size:14px; font-weight:500; }
.et-tr{ position:relative; display:grid; grid-template-columns:repeat(3,1fr); }
.et-tr::before{ content:""; position:absolute; left:16%; right:16%; top:74px; height:2px; background:color-mix(in srgb,var(--fildisi-1) 18%,transparent); }
.et-tr i.dol{ position:absolute; left:16%; top:74px; height:2px; background:var(--altin-1); box-shadow:0 0 6px color-mix(in srgb,var(--altin-1) 70%,transparent); transition:width .5s; }
.et-tl{ position:relative; display:flex; flex-direction:column; align-items:center; gap:8px; border:0; background:transparent; color:var(--yazi-1); font:inherit; cursor:pointer; padding:0; }
.et-tl .kt{ position:relative; width:52px; height:52px; display:grid; place-items:center; border-radius:4px; font-size:22px;
  background:linear-gradient(160deg,var(--gece-3),var(--gece-1)); color:var(--altin-1); box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--altin-1) 55%,transparent),0 0 12px color-mix(in srgb,var(--altin-1) 18%,transparent); }
.et-tl .kt b{ position:absolute; right:-6px; bottom:-6px; padding:0 5px; border-radius:3px; background:var(--gece-2); font-size:11px; }
.et-tl .nk{ position:relative; z-index:1; width:16px; height:16px; margin-top:4px; border-radius:50%; background:var(--gece-0); border:2px solid color-mix(in srgb,var(--fildisi-1) 40%,transparent); }
.et-tl.bitti .nk{ border-color:var(--altin-1); background:var(--altin-1); box-shadow:0 0 8px var(--altin-1); }
.et-tl.hazir .kt{ animation:etAl 1.4s ease-in-out infinite; box-shadow:inset 0 0 0 1px var(--fildisi-1),0 0 18px color-mix(in srgb,var(--altin-1) 90%,transparent); }
.et-tl.alindi .kt{ filter:saturate(.3) brightness(.7); } .et-tl.alindi .kt::after{ content:"✓"; position:absolute; font-size:22px; color:var(--basari); }
.et-tl small{ max-width:110px; text-align:center; font-size:11px; color:var(--yazi-2); line-height:1.3; }
@media (max-width:700px){
  .et-ic{ grid-template-columns:1fr; gap:22px; padding:18px 14px calc(24px + env(safe-area-inset-bottom,0px)); }
  .et-kw{ max-width:200px; }
  .et-sat{ padding:14px; } .et-sat p{ font-size:13px; } .et-yol{ padding:14px; }
}
@media (prefers-reduced-motion:reduce){ .et,.et-kw,.et-al.hazir,.et-tl.hazir .kt{ animation:none; } }
`;
document.head.appendChild(css);

function arka(cv) {   // alttan yükselen ışık sisi ve süzülen ışık kürecikleri
  const x = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2); let W = 0, H = 0, raf = 0;
  const boy = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }; boy(); addEventListener('resize', boy);
  const kur = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 2.2, v: .004 + Math.random() * .01, p: Math.random() * 6 }));
  function k(ts) { raf = requestAnimationFrame(k); const t = ts / 1000; x.clearRect(0, 0, W, H);
    for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(0, H);
      for (let px = 0; px <= W; px += 20) x.lineTo(px, H * (.86 - i * .04) + Math.sin(px / (140 + i * 40) + t * (.5 + i * .2)) * 18);
      x.lineTo(W, H); x.closePath(); const g = x.createLinearGradient(0, H * .75, 0, H); g.addColorStop(0, `rgba(90,220,230,${.12 - i * .03})`); g.addColorStop(1, `rgba(40,140,180,${.35 - i * .08})`); x.fillStyle = g; x.fill(); }
    x.globalCompositeOperation = 'lighter';
    for (const p of kur) { p.y -= p.v / 60; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
      const g = x.createRadialGradient(p.x * W, p.y * H, 0, p.x * W, p.y * H, p.r * 4); g.addColorStop(0, `rgba(180,240,255,${.5 + .4 * Math.sin(t * 2 + p.p)})`); g.addColorStop(1, 'rgba(180,240,255,0)');
      x.fillStyle = g; x.beginPath(); x.arc(p.x * W, p.y * H, p.r * 4, 0, 6.283); x.fill(); }
    x.globalCompositeOperation = 'source-over'; }
  raf = requestAnimationFrame(k);
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', boy); };
}

const kalan = () => { const ms = ETK.bitis - Date.now(); if (ms <= 0) return 'Etkinlik bitti'; const g = Math.floor(ms / 864e5), s = Math.floor(ms % 864e5 / 36e5); return `${g} gün ${s} saat kaldı`; };
let acik = null, kartV = null, alindiMi = null;

async function veriler() {
  if (!kartV) { try { const r = await supabase.from('kartlar').select('id,ad,rol,hikaye,nadirlik,donem').eq('id', ETK.kart).maybeSingle(); if (r.data) kartV = r.data; } catch (_) {} }
  if (alindiMi == null) { try { const r = await supabase.from('etkinlik_alim').select('etkinlik').eq('etkinlik', ETK.anahtar).maybeSingle(); if (!r.error) alindiMi = !!r.data; } catch (_) {} }
}

function ciz() {
  if (!acik || !GV() || !G()) return;
  const S = GV().durum(), list = GV().GOREV.sinirli, bitenler = list.filter(g => g.n(S) >= g.h).length, hepsi = bitenler === list.length;
  const al = acik.querySelector('.et-al');
  if (alindiMi) { al.disabled = true; al.className = 'et-al alindi'; al.textContent = 'Alındı'; }
  else if (!hepsi) { al.disabled = true; al.className = 'et-al'; al.textContent = `Görevleri tamamla (${bitenler}/${list.length})`; }
  else { al.disabled = false; al.className = 'et-al hazir'; al.innerHTML = '<span aria-hidden="true">✦</span> Al'; }
  acik.querySelector('.et-ok').classList.toggle('on', !!alindiMi);
  const tr = acik.querySelector('.et-tr'); tr.querySelectorAll('.et-tl').forEach(e => e.remove());
  list.forEach((g, i) => {
    const bitti = g.n(S) >= g.h, a = GV().alindi(S, 'sinirli', g);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'et-tl' + (a ? ' alindi bitti' : bitti ? ' hazir bitti' : '');
    b.innerHTML = `<span class="kt" aria-hidden="true">${ETIK[i] || ''}<b>+${g.p}</b></span><span class="nk"></span><small></small>`;
    b.querySelector('small').textContent = g.ac; b.setAttribute('aria-label', g.ac + (a ? ', ödül alındı' : bitti ? ', ödül alınabilir' : ', git'));
    b.addEventListener('click', () => {
      const S2 = GV().durum();
      if (GV().alindi(S2, 'sinirli', g)) return;
      if (g.n(S2) >= g.h) { GV().isaretle(S2, 'sinirli', g); G().save(); G().give(g.p, g.ad); ciz(); if (window.__lefOdul) window.__lefOdul.show({ ad: g.ad, alt: '+' + g.p + ' puan', puan: g.p, yildiz: 4 }); }
      else if (g.git) { ses('tik'); kapat(); setTimeout(g.git, 60); }
    });
    tr.appendChild(b);
  });
  tr.querySelector('i.dol').style.width = (bitenler <= 1 ? 0 : (bitenler - 1) / (list.length - 1) * 68) + '%';
}

async function open() {
  if (acik) return;
  const e = document.createElement('div'); e.className = 'et'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'Etkinlik: ' + ETK.ad);
  e.innerHTML = `<canvas aria-hidden="true"></canvas>
    <div class="et-ust"><svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="none" stroke="#f6d98a"/><path d="M13 4v18M5 9l16 8M5 17l16-8" stroke="#f6d98a" stroke-width="1.5"/></svg>
      <div><b>${ETK.ad}</b><small class="et-kl">${kalan()}</small></div>
      <button type="button" class="et-geri" aria-label="Geri"><svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button></div>
    <div class="et-ic"><div class="et-sol"><div class="et-kw"></div><button type="button" class="et-inc">Kartı incele <i aria-hidden="true">⌕</i></button><button type="button" class="et-al" disabled>…</button></div>
      <div class="et-sag">
        <div class="et-sat"><p></p><span class="et-ok" aria-hidden="true">✓</span></div>
        <div class="et-sat"><p>Etkinlik kartını güçlendirerek yeteneklerini aç</p><button type="button" class="et-gt et-guc">▶ Git</button></div>
        <div class="et-yol"><h4>Kış görevlerini tamamla, puanları topla</h4><div class="et-tr"><i class="dol"></i></div></div>
      </div></div>`;
  document.body.appendChild(e); document.body.style.overflow = 'hidden'; acik = e;
  const dur = arka(e.querySelector('canvas'));
  e._dur = dur;
  e.querySelector('.et-geri').addEventListener('click', kapat);
  e.querySelector('.et-guc').addEventListener('click', async () => { kapat(); try { const s = await supabase.auth.getSession(); const u = s.data.session && s.data.session.user.id; if (u && window.__lefKart) window.__lefKart.koleksiyon(u); } catch (_) {} });
  e.querySelector('.et-al').addEventListener('click', al);
  e.querySelector('.et-inc').addEventListener('click', () => e.querySelector('.et-guc').click());
  addEventListener('keydown', tus); ses('ac');
  await veriler(); if (acik !== e) return;
  const k = kartV || { id: ETK.kart, ad: 'Nefertari', rol: "II. Ramses'in kraliçesi", hikaye: 'Ay Işığında Söz', nadirlik: 4, donem: 'Eski Mısır · MÖ 13. yy' };
  const kw = e.querySelector('.et-kw'); if (window.__lefKart) kw.appendChild(window.__lefKart.cardEl(k, {}));
  kw.insertAdjacentHTML('beforeend', '<span class="et-ad"></span>'); kw.querySelector('.et-ad').textContent = k.ad;
  e.querySelector('.et-sat p').innerHTML = `Etkinliği tamamla ve «<b></b>» kartını al`; e.querySelector('.et-sat p b').textContent = k.ad;
  ciz();
}
async function al() {
  const b = acik && acik.querySelector('.et-al'); if (!b || b.disabled) return;
  b.disabled = true; b.textContent = '…';
  try {
    const r = await supabase.rpc('etkinlik_kart_al', { p_etkinlik: ETK.anahtar });
    if (r.error) { alindiMi = /zaten/.test(r.error.message || '') ? true : alindiMi; ses('hata'); ciz(); return; }
    alindiMi = true; ciz();
    const k = r.data || kartV;
    if (window.__lefOdul) await window.__lefOdul.show({ ad: k.ad, alt: k.ad, kart: k, yildiz: Number(k.nadirlik) || 4 });
  } catch (_) { ses('hata'); ciz(); }
}
const tus = ev => { if (ev.key === 'Escape' && !document.querySelector('.od')) kapat(); };
function kapat() { if (!acik) return; acik._dur(); acik.remove(); acik = null; document.body.style.overflow = ''; removeEventListener('keydown', tus); }
window.addEventListener('lef-gorev', () => ciz());
window.__lefEtkinlik = { open };

// Keşfet kutusu
function kutu() {
  const g = document.querySelector('#v-kesfet .x-grid'); if (!g || g.querySelector('[data-f="etkinlik"]')) return;
  const b = document.createElement('button'); b.className = 'x-tile-hub'; b.dataset.f = 'etkinlik';
  b.innerHTML = '<b>' + ETIK[0] + '</b><span>Etkinlik: ' + ETK.ad + '</span><small>Görevleri bitir, Nefertari kartını al</small>';
  b.addEventListener('click', ev => { ev.stopPropagation(); open(); }, true);
  g.prepend(b);
}
const ex = document.getElementById('v-kesfet');
if (ex && Date.now() < ETK.bitis) { kutu(); new MutationObserver(kutu).observe(ex, { childList: true, subtree: true }); }
