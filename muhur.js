/* ============================================================
   MÜHÜR KARTI (ücretsiz sezon kartı)
   - Sunucu: muhur-karti-kurulum.sql — muhur_durum / muhur_odul_al.
   - Mühür XP = sezon boyunca kazanılan macera XP'si (giriş, günlük görevler, hikâye ödülü).
   - 50 seviye, her seviyenin kesin ödülü (puan, bazılarında Yıldız Tozu). "Ödülleri al" hepsini birden verir.
   - Sekmeler: Ödüller (5 sütunlu ızgara) · XP kaynakları (Git düğmeleriyle).
   - Menüde "Mühür Kartı" kutusu; window.__lefMuhur.ac().
   ============================================================ */
import { supabase } from './config-temel.js';
import { ac as ekranAc } from './alt-ekran.js';
import { ikon } from './ikonlar.js';

const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
const TOZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4Z"/></svg>';
const TIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7"/></svg>';
const sayi = n => Number(n).toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'tr-TR');

const KAYNAK = [
  { ad: 'Giriş takviminden günün ödülü', xp: 50, git: () => import('./giris-takvim.js').then(m => m.ac()) },
  { ad: 'Her günlük görev', xp: 100, git: () => window.__lefGorevler && window.__lefGorevler.open() },
  { ad: 'Günlük görev bonusu', xp: 200, git: () => window.__lefGorevler && window.__lefGorevler.open() },
  { ad: 'Bir hikâyeyi baştan sona oku', xp: 150, git: () => { location.hash = 'manga'; } }
];

const css = document.createElement('style');
css.textContent = `
.mk{ display:flex; flex-direction:column; gap:20px; }
.mk svg{ width:14px; height:14px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round; }
.mk-ust small{ display:block; font-size:11px; letter-spacing:.18em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.mk-ust h3{ margin:6px 0 2px; font-family:var(--serif,'Cormorant Garamond',serif); font-size:28px; line-height:1.1; font-weight:600; }
.mk-ust p{ margin:0; font-size:13px; color:var(--yazi-2); }
.mk-sv{ display:grid; grid-template-columns:auto 1fr; gap:4px 16px; align-items:end; padding:16px 0; border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.mk-sv b{ grid-row:1 / span 2; font-family:var(--serif,'Cormorant Garamond',serif); font-size:56px; line-height:.9; font-weight:600; font-variant-numeric:lining-nums tabular-nums; }
.mk-sv > span{ font-size:12px; letter-spacing:.14em; text-transform:uppercase; color:var(--yazi-2); }
.mk-sv > span em{ font-style:normal; color:var(--yazi-1); letter-spacing:0; }
.mk-bar{ display:flex; align-items:center; gap:10px; font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.mk-bar i{ flex:1; height:4px; border-radius:2px; background:rgba(255,255,255,.1); overflow:hidden; }
.mk-bar i::after{ content:""; display:block; height:100%; width:var(--o,0%); background:var(--altin-1,#C9A43A); transition:width .5s ease; }
.mk-al{ height:44px; border-radius:10px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:transparent; color:var(--yazi-2); font:inherit; font-size:15px; font-weight:700; cursor:default; }
.mk-al.on{ border-color:transparent; background:var(--altin-1,#C9A43A); color:#16130a; cursor:pointer; }
.mk-msg{ min-height:18px; margin:-8px 0 0; font-size:13px; color:var(--yazi-2); }
.mk-tab{ display:flex; gap:4px; padding:4px; border-radius:12px; background:rgba(255,255,255,.04); }
.mk-tab button{ flex:1; height:38px; border:0; border-radius:9px; background:transparent; color:var(--yazi-2); font:inherit; font-size:14px; font-weight:600; cursor:pointer; }
.mk-tab button.on{ background:var(--gece-2,#141a2e); color:var(--yazi-1); box-shadow:inset 0 -2px 0 var(--altin-1,#C9A43A); }
.mk-iz{ display:grid; grid-template-columns:repeat(5,1fr); gap:8px; }
.mk-c{ position:relative; display:flex; flex-direction:column; align-items:center; gap:4px; padding:8px 2px 9px; border-radius:8px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:rgba(255,255,255,.02); font-variant-numeric:tabular-nums; }
.mk-c small{ font-size:10px; color:var(--yazi-2); }
.mk-c b{ display:flex; align-items:center; gap:3px; font-size:14px; font-weight:700; }
.mk-c b svg{ width:13px; height:13px; color:var(--altin-1,#C9A43A); }
.mk-c em{ display:flex; align-items:center; gap:2px; font-style:normal; font-size:11px; color:#b9c8ff; }
.mk-c em svg{ width:11px; height:11px; }
.mk-c.kilit{ opacity:.55; }
.mk-c.hazir{ border-color:var(--altin-1,#C9A43A); }
.mk-c.alindi b, .mk-c.alindi em{ opacity:.45; }
.mk-c.alindi .tk{ position:absolute; top:5px; right:5px; width:14px; height:14px; color:var(--altin-1,#C9A43A); }
.mk-c.buyuk{ background:rgba(201,164,58,.06); }
.mk-c.simdi{ box-shadow:inset 0 0 0 1px var(--yazi-1); }
.mk-ls{ border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.mk-s{ display:flex; align-items:center; gap:12px; padding:14px 2px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.mk-s p{ flex:1; margin:0; font-size:14px; line-height:1.35; }
.mk-s p small{ display:block; margin-top:3px; font-size:12px; color:var(--altin-1,#C9A43A); font-variant-numeric:tabular-nums; }
.mk-s button{ min-width:70px; height:34px; padding:0 14px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:transparent; color:var(--yazi-1); font:inherit; font-size:13px; font-weight:700; cursor:pointer; }
.mk-not{ margin:12px 0 0; font-size:12px; line-height:1.6; color:var(--yazi-2); }
.mk-bos{ font-size:14px; color:var(--yazi-2); }
`;
document.head.appendChild(css);

let D = null, acik = null, sekme = 'odul';

async function getir() {
  const { data, error } = await supabase.rpc('muhur_durum');
  if (error) throw error;
  D = data; return D;
}
const kalanGun = () => Math.max(0, Math.ceil((new Date(D.bitis) - Date.now()) / 864e5));
const bekleyen = () => D && D.sezon ? Math.max(0, D.seviye - D.son) : 0;

function ciz() {
  if (!acik || !D) return;
  const k = acik.kap;
  if (!D.sezon) { k.innerHTML = `<p class="mk-bos">${T('Şu an açık bir sezon yok.')}</p>`; return; }
  k.querySelector('.mk-ust h3').textContent = T(D.ad);
  k.querySelector('.mk-ust p').textContent = D.acik ? T('# gün kaldı').replace('#', kalanGun()) : T('Sezon bitti; ödüller 7 gün daha alınabilir.');
  k.querySelector('.mk-sv b').textContent = D.seviye;
  k.querySelector('.mk-sv span').innerHTML = `${T('Seviye')} <em>/ ${D.max}</em>`;
  const tam = D.seviye >= D.max;
  k.querySelector('.mk-bar i').style.setProperty('--o', (tam ? 100 : D.seviyede / D.seviye_xp * 100) + '%');
  k.querySelector('.mk-bar span').textContent = tam ? T('En yüksek seviye') : sayi(D.seviyede) + ' / ' + sayi(D.seviye_xp) + ' ' + T('Mühür XP');
  const al = k.querySelector('.mk-al'), n = bekleyen();
  al.className = 'mk-al' + (n ? ' on' : ''); al.disabled = !n;
  al.textContent = n ? T('Ödülleri al') + ' (' + n + ')' : T('Alınacak ödül yok');
  k.querySelectorAll('.mk-tab button').forEach(b => { b.classList.toggle('on', b.dataset.s === sekme); b.setAttribute('aria-selected', String(b.dataset.s === sekme)); });
  const ic = k.querySelector('.mk-ic');
  if (sekme === 'odul') {
    ic.innerHTML = '<div class="mk-iz"></div>';
    const iz = ic.firstChild;
    D.oduller.forEach(o => {
      const c = document.createElement('div');
      const durum = o.n <= D.son ? 'alindi' : o.n <= D.seviye ? 'hazir' : 'kilit';
      c.className = 'mk-c ' + durum + (o.toz ? ' buyuk' : '') + (o.n === D.seviye && durum !== 'alindi' ? ' simdi' : '');
      c.innerHTML = `<small>${o.n}</small><b>${ikon('para')}${o.puan}</b>${o.toz ? `<em>${TOZ}${o.toz}</em>` : ''}${durum === 'alindi' ? `<span class="tk">${TIK}</span>` : ''}`;
      c.setAttribute('aria-label', T('Seviye') + ' ' + o.n + ': ' + o.puan + ' ' + T('puan') + (o.toz ? ', ' + o.toz + ' ' + T('Yıldız Tozu') : ''));
      iz.appendChild(c);
    });
    const sim = iz.children[Math.max(0, D.seviye - 1)];
    if (sim && D.seviye > 10) requestAnimationFrame(() => { const g = k.closest('.ae-govde'); if (g && !k.dataset.kaydi) { k.dataset.kaydi = 1; g.scrollTop = Math.max(0, sim.offsetTop - g.clientHeight / 2); } });
  } else {
    ic.innerHTML = `<div class="mk-ls"></div><p class="mk-not">${T('Sezon boyunca kazandığın macera XP\'si Mühür XP olarak da sayılır. Her seviye 1.000 XP.')}</p>`;
    const ls = ic.firstChild;
    KAYNAK.forEach(x => {
      const s = document.createElement('div'); s.className = 'mk-s';
      s.innerHTML = `<p></p><button type="button">${T('Git')}</button>`;
      s.querySelector('p').textContent = T(x.ad);
      s.querySelector('p').insertAdjacentHTML('beforeend', `<small>+${x.xp} ${T('Mühür XP')}</small>`);
      s.querySelector('button').addEventListener('click', () => { ses('tik'); acik.ekran.kapat(); setTimeout(() => { try { x.git(); } catch (_) {} }, 80); });
      ls.appendChild(s);
    });
  }
}

async function odulAl(b) {
  if (!bekleyen()) return;
  b.disabled = true; b.textContent = '…';
  const msg = acik.kap.querySelector('.mk-msg');
  const { data, error } = await supabase.rpc('muhur_odul_al');
  if (error) { ses('hata'); msg.textContent = T('Bir sorun oldu. Tekrar dene.'); try { await getir(); } catch (_) {} ciz(); return; }
  D.son = data.son; ses('odul');
  msg.textContent = '+' + sayi(data.puan) + ' ' + T('puan') + (data.toz ? ' · +' + data.toz + ' ' + T('Yıldız Tozu') : '');
  try { window.__lefWallet && window.__lefWallet.refresh(); } catch (_) {}
  try { if (data.toz) window.dispatchEvent(new CustomEvent('lef-toz', { detail: { toz: data.toz_bakiye } })); } catch (_) {}
  ciz(); rozet();
}

export async function ac() {
  if (acik) return;
  const kap = document.createElement('div'); kap.className = 'mk';
  kap.innerHTML = `<div class="mk-ust"><small>${T('Ücretsiz sezon kartı')}</small><h3>${T('Mühür Kartı')}</h3><p>${T('Yükleniyor…')}</p></div>
    <div class="mk-sv"><b>—</b><span></span><div class="mk-bar"><i></i><span></span></div></div>
    <button type="button" class="mk-al" disabled>${T('Yükleniyor…')}</button><p class="mk-msg" role="status"></p>
    <div class="mk-tab" role="tablist"><button type="button" role="tab" data-s="odul">${T('Ödüller')}</button><button type="button" role="tab" data-s="xp">${T('XP kaynakları')}</button></div>
    <div class="mk-ic"></div>`;
  const ekran = ekranAc({ baslik: 'Mühür Kartı', icerik: kap, kapaninca: () => { acik = null; } });
  acik = { kap, ekran }; ses('ac');
  kap.querySelector('.mk-al').addEventListener('click', e => odulAl(e.currentTarget));
  kap.querySelectorAll('.mk-tab button').forEach(b => b.addEventListener('click', () => { if (sekme === b.dataset.s) return; sekme = b.dataset.s; ses('sekme'); ciz(); }));
  const s = await supabase.auth.getSession().catch(() => null);
  if (!(s && s.data && s.data.session)) { kap.innerHTML = `<p class="mk-bos">${T('Mühür Kartı için giriş yapmalısın.')}</p>`; return; }
  try { await getir(); } catch (_) { kap.innerHTML = `<p class="mk-bos">${T('Şu an yüklenemedi.')}</p>`; return; }
  ciz();
}

// menüdeki kırmızı nokta için
async function rozet() {
  try { if (!D) await getir(); } catch (_) { return; }
  window.__lefMuhurBekliyor = bekleyen() > 0;
}
supabase.auth.getSession().then(r => { if (r && r.data && r.data.session) rozet(); }).catch(() => {});
window.addEventListener('lef-gunluk', () => { D = null; rozet(); });
window.addEventListener('lef-gorev', () => { D = null; setTimeout(rozet, 1500); });
window.__lefMuhur = { ac, durum: () => D };
