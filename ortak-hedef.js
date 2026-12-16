/* ============================================================
   ORTAK HEDEF
   - Sunucu: ortak-hedef-kurulum.sql — ortak_hedef_durum / ortak_hedef_al / ortak_hedef_hepsini_al.
     Katkıyı sunucu mevcut kayıtlardan sayar; ödülü yalnız sunucu verir.
   - Ekran: üstte topluluk toplamı ve kalan süre, 4 kademeli ilerleme çizgisi,
     kademe ödülleri (Al / Alındı / Kilitli), altta kendi katkın.
   - Menü > Ortak hedef; window.__lefOrtak.open(). Alınacak ödül varsa window.__lefOrtakBekliyor.
   ============================================================ */
import { supabase } from './config-temel.js';

const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
const sayi = n => Number(n).toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'tr-TR');
const KART = 'ltf--kagari';

const css = document.createElement('style');
css.textContent = `
.oh{ display:flex; flex-direction:column; gap:18px; padding-bottom:28px; }
.oh h4{ margin:0; font-size:11px; letter-spacing:.18em; text-transform:uppercase; color:var(--yazi-2); font-weight:600; }
.oh-ban{ position:relative; overflow:hidden; aspect-ratio:2.1/1; border-radius:14px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:var(--gece-1,#0e1324); }
.oh-ban img{ position:absolute; top:-8%; right:-6%; width:58%; height:116%; object-fit:cover; object-position:center 14%; opacity:0; transition:opacity .3s ease; }
.oh-ban img.on{ opacity:1; }
.oh-ban::after{ content:""; position:absolute; inset:0; background:linear-gradient(90deg,var(--gece-1,#0e1324) 46%,color-mix(in srgb,var(--gece-1,#0e1324) 55%,transparent) 64%,transparent 86%); }
.oh-ban > div{ position:absolute; z-index:1; left:18px; top:16px; bottom:14px; width:62%; display:flex; flex-direction:column; }
.oh-ban small{ font-size:10px; letter-spacing:.2em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.oh-ban h3{ margin:6px 0 0; font-family:var(--serif,'Cormorant Garamond',serif); font-size:24px; line-height:1.05; font-weight:600; }
.oh-ban b{ margin-top:auto; font-size:30px; line-height:1; font-weight:600; font-variant-numeric:tabular-nums; }
.oh-ban b span{ font-size:14px; font-weight:500; color:var(--yazi-2); }
.oh-ban p{ margin:6px 0 0; font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.oh-yol{ position:relative; height:44px; margin:0 12px; }
.oh-yol .ray{ position:absolute; left:0; right:0; top:9px; height:3px; border-radius:2px; background:rgba(255,255,255,.1); overflow:hidden; }
.oh-yol .ray i{ display:block; height:100%; width:var(--o,0%); background:var(--altin-1,#C9A43A); transition:width .5s cubic-bezier(.2,.7,.2,1); }
.oh-yol .ta{ position:absolute; top:3px; transform:translateX(-50%); display:flex; flex-direction:column; align-items:center; gap:6px; }
.oh-yol .ta i{ width:15px; height:15px; border-radius:50%; border:2px solid rgba(255,255,255,.22); background:var(--gece-0,#0a0f1e); box-sizing:border-box; }
.oh-yol .ta.on i{ border-color:var(--altin-1,#C9A43A); background:var(--altin-1,#C9A43A); }
.oh-yol .ta span{ font-size:11px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.oh-yol .ta.on span{ color:var(--yazi-1); }
.oh-kd{ border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.oh-r{ display:grid; grid-template-columns:minmax(0,1fr) auto; gap:12px; align-items:center; padding:12px 2px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.oh-r div{ min-width:0; display:flex; flex-direction:column; gap:3px; }
.oh-r b{ font-size:14px; font-weight:600; }
.oh-r small{ font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.oh-r small em{ font-style:normal; color:var(--altin-1,#C9A43A); }
.oh-b{ min-width:72px; height:34px; padding:0 14px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:transparent; color:var(--yazi-2); font:inherit; font-size:13px; font-weight:600; }
.oh-b.al{ border-color:transparent; background:var(--altin-1,#C9A43A); color:#16130a; font-weight:700; cursor:pointer; }
.oh-b:disabled:not(.al){ cursor:default; }
.oh-b.al:disabled{ opacity:.5; cursor:default; }
.oh-hep{ align-self:stretch; height:44px; border-radius:999px; border:0; background:var(--altin-1,#C9A43A); color:#16130a; font:inherit; font-size:15px; font-weight:700; cursor:pointer; }
.oh-hep[hidden]{ display:none; }
.oh-hep:disabled{ opacity:.5; cursor:default; }
.oh-msg{ margin:-8px 0 -6px; font-size:13px; color:var(--yazi-2); }
.oh-msg:empty{ display:none; }
.oh-ben{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
.oh-ben div{ display:flex; flex-direction:column; gap:3px; padding:11px 12px; border-radius:12px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:color-mix(in srgb,var(--fildisi-1,#fff) 3%,transparent); }
.oh-ben small{ font-size:11.5px; color:var(--yazi-2); }
.oh-ben b{ font-size:18px; font-weight:600; font-variant-numeric:tabular-nums; }
.oh-ben b span{ font-size:12px; font-weight:500; color:var(--yazi-2); }
.oh-ust{ display:flex; align-items:baseline; justify-content:space-between; gap:10px; }
.oh-ust b{ font-size:13px; font-weight:600; font-variant-numeric:tabular-nums; }
.oh-not{ margin:0; font-size:12.5px; line-height:1.5; color:var(--yazi-2); }
.oh-not.uy{ color:var(--altin-1,#C9A43A); }
`;
document.head.appendChild(css);

let D = null, acik = null, fark = 0, saat = null;

function kalan() {
  if (!D) return '';
  const ms = Date.parse(D.bitis) - (Date.now() + fark);
  if (ms <= 0) return T('Hafta yenileniyor');
  const g = Math.floor(ms / 864e5), s = Math.floor(ms / 36e5) % 24, d = Math.floor(ms / 6e4) % 60;
  return g > 0 ? T('# gün # sa kaldı').replace('#', g).replace('#', s) : T('# sa # dk kaldı').replace('#', s).replace('#', d);
}
const alinabilir = () => D ? D.kademe.filter(k => !k.alindi && D.toplam >= k.hedef && D.ben.toplam >= D.esik) : [];

async function getir() {
  const r = await supabase.rpc('ortak_hedef_durum');
  if (r.error || !r.data) throw r.error || new Error('veri');
  D = r.data;
  if (D.simdi) fark = Date.parse(D.simdi) - Date.now();
  window.__lefOrtakBekliyor = alinabilir().length > 0;
  return D;
}

function mesaj(t) { if (acik) acik.govde.querySelector('.oh-msg').textContent = t || ''; }
const cuzdan = b => { if (b != null && !isNaN(b)) window.dispatchEvent(new CustomEvent('lef-wallet', { detail: { balance: Number(b) } })); };

function ciz() {
  if (!acik || !D) return;
  const g = acik.govde, enUst = D.kademe[D.kademe.length - 1].hedef;
  g.querySelector('.oh-ban b').innerHTML = `${sayi(D.toplam)} <span>/ ${sayi(enUst)}</span>`;
  g.querySelector('.oh-ban p').textContent = T('# kişi katkı verdi').replace('#', sayi(D.kisi)) + ' · ' + kalan();
  const yol = g.querySelector('.oh-yol');
  yol.querySelector('.ray i').style.setProperty('--o', Math.min(100, D.toplam / enUst * 100) + '%');
  yol.querySelectorAll('.ta').forEach(x => x.remove());
  D.kademe.forEach(k => {
    const t = document.createElement('div'); t.className = 'ta' + (D.toplam >= k.hedef ? ' on' : '');
    t.style.left = (k.hedef / enUst * 100) + '%';
    t.innerHTML = `<i></i><span>${sayi(k.hedef)}</span>`;
    yol.appendChild(t);
  });
  const kd = g.querySelector('.oh-kd'); kd.replaceChildren();
  D.kademe.forEach(k => {
    const r = document.createElement('div'); r.className = 'oh-r';
    const acildi = D.toplam >= k.hedef;
    let b;
    if (k.alindi) b = `<button class="oh-b" disabled>${T('Alındı')}</button>`;
    else if (!acildi) b = `<button class="oh-b" disabled>${T('Kilitli')}</button>`;
    else b = `<button class="oh-b al" data-al="${k.k}"${D.ben.toplam < D.esik ? ' disabled' : ''}>${T('Al')}</button>`;
    const ilerleme = acildi ? T('Hedefe ulaşıldı') : T('# katkı kaldı').replace('#', sayi(k.hedef - D.toplam));
    r.innerHTML = `<div><b>${T('# katkı').replace('#', sayi(k.hedef))}</b><small><em>+${sayi(k.puan)} ${T('puan')}</em> · ${ilerleme}</small></div>${b}`;
    kd.appendChild(r);
  });
  const hep = g.querySelector('.oh-hep'); hep.hidden = alinabilir().length < 2;
  g.querySelector('.oh-ust b').textContent = sayi(D.ben.toplam);
  const ben = g.querySelector('.oh-ben');
  ben.innerHTML = [
    ['Giriş günü', D.ben.giris, 1], ['Günlük görev', D.ben.gorev, 1], ['Keşif', D.ben.kesif, 2], ['Çekiliş', D.ben.cekilis, 1]
  ].map(([a, n, c]) => `<div><small>${T(a)} · ×${c}</small><b>${sayi(n * c)}${a === 'Çekiliş' ? ` <span>/ 10</span>` : ''}</b></div>`).join('');
  const not = g.querySelector('.oh-not');
  if (D.ben.toplam < D.esik) { not.className = 'oh-not uy'; not.textContent = T('Ödül almak için bu hafta en az # katkın olmalı.').replace('#', D.esik); }
  else { not.className = 'oh-not'; not.textContent = T('Katkın yeterli. Topluluk bir kademeyi geçtikçe ödülünü alabilirsin.'); }
}

async function al(k, btn) {
  if (btn) btn.disabled = true;
  const r = await supabase.rpc('ortak_hedef_al', { p_kademe: Number(k) }).catch(e => ({ error: e }));
  const d = r && r.data;
  if (r.error || !d || !d.ok) {
    ses('hata');
    const h = d && d.hata;
    mesaj(T(h === 'katki' ? 'Önce bu hafta biraz katkı ver.' : h === 'hedef' ? 'Topluluk bu kademeye henüz ulaşmadı.' : h === 'zaten' ? 'Bu ödülü zaten aldın.' : 'Ödül alınamadı. Tekrar dene.'));
  } else {
    ses('odul'); cuzdan(d.bakiye);
    mesaj(T('+# puan aldın.').replace('#', sayi(d.puan)));
  }
  try { await getir(); } catch (_) {}
  ciz();
}

async function hepsi(btn) {
  btn.disabled = true;
  const r = await supabase.rpc('ortak_hedef_hepsini_al').catch(e => ({ error: e }));
  const d = r && r.data;
  if (r.error || !d || !d.ok) { ses('hata'); mesaj(T('Ödül alınamadı. Tekrar dene.')); }
  else { ses('odul'); cuzdan(d.bakiye); mesaj(T('# ödül, toplam +# puan.').replace('#', sayi(d.adet)).replace('#', sayi(d.puan))); }
  try { await getir(); } catch (_) {}
  btn.disabled = false; ciz();
}

export async function open() {
  if (acik) return;
  const { ac } = await import('./alt-ekran.js');
  const kap = document.createElement('div'); kap.className = 'oh';
  kap.innerHTML = `
    <div class="oh-ban"><img alt=""><div><small>${T('Bu hafta')}</small><h3>${T('Ortak hedef')}</h3><b>…</b><p></p></div></div>
    <div class="oh-yol"><div class="ray"><i></i></div></div>
    <p class="oh-msg" role="status"></p>
    <h4>${T('Kademe ödülleri')}</h4>
    <div class="oh-kd"><p class="oh-not">${T('Yükleniyor…')}</p></div>
    <button class="oh-hep" hidden>${T('Hepsini al')}</button>
    <div class="oh-ust"><h4>${T('Senin katkın')}</h4><b></b></div>
    <div class="oh-ben"></div>
    <p class="oh-not"></p>
    <p class="oh-not">${T('Katkı sitede yaptıklarından sayılır; ayrıca bir şey yapman gerekmez. Hafta pazartesi 04:00\'te yenilenir.')}</p>`;
  const e = ac({ baslik: 'Ortak hedef', icerik: kap, kapaninca: () => { acik = null; clearInterval(saat); } });
  acik = e;
  if (window.__kartResim) Promise.resolve(window.__kartResim({ id: KART })).then(u => { if (!u) return; const i = kap.querySelector('.oh-ban img'); i.onload = () => i.classList.add('on'); i.src = u; }).catch(() => {});
  kap.addEventListener('click', ev => {
    const a = ev.target.closest('[data-al]'); if (a) { al(a.dataset.al, a); return; }
    const h = ev.target.closest('.oh-hep'); if (h) hepsi(h);
  });
  try { await getir(); } catch (_) {
    if (acik === e) kap.querySelector('.oh-kd').innerHTML = `<p class="oh-not">${T('Ortak hedef yüklenemedi.')}</p>`;
    return;
  }
  ciz();
  saat = setInterval(() => { if (acik && D) acik.govde.querySelector('.oh-ban p').textContent = T('# kişi katkı verdi').replace('#', sayi(D.kisi)) + ' · ' + kalan(); }, 30000);
}

window.__lefOrtak = { open, durum: () => D };
setTimeout(() => {
  const f = async () => { try { const s = await supabase.auth.getSession(); if (s.data.session) await getir(); } catch (_) {} };
  window.requestIdleCallback ? requestIdleCallback(f, { timeout: 5000 }) : f();
}, 6000);
