/* ============================================================
   LEFİ MENÜSÜ — oyunun ana menüsü (lobide sol üstteki profile dokununca açılır).
   Üstte oyuncu özeti, altında bütün bölümler dört sütunlu ızgarada.
   Lefi resmi yalnız dosyadan gelir (assets/manifest.json 'ui/lefi'); dosya yoksa yer boş kalır.
   Her kutu mevcut modülün kendi açılışını çağırır; burada yeni sunucu işi yok.
   ============================================================ */
import { ikon } from './ikonlar.js';
const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = a => { try { window.__lefSes && window.__lefSes.play(a); } catch (_) {} };
const fmt = n => Number(n || 0).toLocaleString(window.__lefDil === 'en' ? 'en-US' : 'tr-TR');
const home = () => document.getElementById('v-ana-sayfa');
const git = h => { location.hash = h; };
const tikla = sec => { const b = document.querySelector(sec); if (b) b.click(); return !!b; };
const ekran = () => import('./alt-ekran.js');

/* Ana sayfadaki gizli bir bölümün kopyasını alt ekranda gösterir (asıl öğe yerinde kalır; başka modüller onu yerine geri taşıyor).
   Kopyadaki düğmeye dokunuş asıl düğmeye iletilir, sonra kopya asılla eşitlenir. */
async function bolumGoster(sec, baslik) {
  const h = home(), asil = h && h.querySelector(sec); if (!asil) return;
  const kopya = asil.cloneNode(true);
  [kopya, ...kopya.querySelectorAll('.r3')].forEach(x => x.classList.remove('r3', 'r3-in'));   // belirme efekti gizli bölümde hiç tetiklenmedi
  kopya.classList.add('lb-tasindi');
  kopya.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const kb = [...kopya.querySelectorAll('button')], ab = [...asil.querySelectorAll('button')], i = kb.indexOf(b);
    if (i < 0 || !ab[i]) return; ab[i].click();
    const ki = b.parentElement, ai = ab[i].parentElement;
    ki.className = ai.className.replace(/\br3(-in)?\b/g, ''); b.setAttribute('aria-expanded', ab[i].getAttribute('aria-expanded') || 'false');
    if (!ab[i].querySelector('.dy-new')) { const n = b.querySelector('.dy-new'); if (n) n.remove(); }
  });
  const { ac } = await ekran();
  ac({ baslik, icerik: kopya });
}
async function koleksiyon() {   // Karakterler ekranı (karakter.js); yüklenemezse eski kart ızgarası
  try { const m = await import('./karakter.js'); m.ac(); }
  catch (_) {
    try {
      const { supabase } = await import('./config-temel.js');
      const { data } = await supabase.auth.getUser(); const u = data && data.user;
      if (u && window.__lefKart) window.__lefKart.koleksiyon(u.id); else git('magaza');
    } catch (_) { git('magaza'); }
  }
}
function arkadaslar() {
  git('profil');
  setTimeout(() => { const b = document.querySelector('.fr-acts button') || [...document.querySelectorAll('#v-profil button')].find(x => x.textContent.trim().startsWith(T('Arkadaşlar'))); if (b) b.click(); }, 350);
}
function magaza() {
  git('magaza');
  setTimeout(() => { const h = [...document.querySelectorAll('#v-magaza h2, #v-magaza h3, #v-magaza .lbl')].find(x => /Rozet|Badge/i.test(x.textContent)); if (h) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 350);
}
function puanKarti() {
  if (window.__lefPuanKart && window.__lefPuanKart.ac) return window.__lefPuanKart.ac();
  if (window.__lefWalletOpen) window.__lefWalletOpen();
}
const bildirim = () => (window.__lefUnread || 0) > 0;

const KUTU = [
  { ad: 'Puan kartı', ik: 'para', f: puanKarti },
  { ad: 'Hikâyeler', ik: 'kitap', f: () => git('manga') },
  { ad: 'Koleksiyon', ik: 'katman', f: koleksiyon },
  { ad: 'Çekiliş', ik: 'yildiz', f: () => { git('magaza'); scrollTo(0, 0); } },
  { ad: 'Mağaza', ik: 'canta', f: () => (window.__lefMagazaMerkez ? window.__lefMagazaMerkez.open() : import('./magaza-merkez.js').then(m => m.open()).catch(magaza)) },
  { ad: 'Görevler', ik: 'parsomen', f: () => window.__lefGorevler && window.__lefGorevler.open() },
  { ad: 'Mühür Kartı', ik: 'nisan', f: () => import('./muhur.js').then(m => m.ac()), nokta: () => !!window.__lefMuhurBekliyor },
  { ad: 'Lefi rehberi', ik: 'soru', f: () => (window.__lefRehber ? window.__lefRehber.open() : import('./lefi-rehber.js').then(m => m.open())) },
  { ad: 'Keşif', ik: 'harita', f: () => (window.__lefKesif ? window.__lefKesif.open() : import('./kesif.js').then(m => m.open())), nokta: () => !!window.__lefKesifBekliyor },
  { ad: 'Ortak hedef', ik: 'kisiler', f: () => (window.__lefOrtak ? window.__lefOrtak.open() : import('./ortak-hedef.js').then(m => m.open())), nokta: () => !!window.__lefOrtakBekliyor },
  { ad: 'Başarımlar', ik: 'madalya', f: () => (window.__lefBasarim ? window.__lefBasarim.open() : import('./basarim.js').then(m => m.open())), nokta: () => !!window.__lefBasBekliyor },
  { ad: 'Etkinlikler', ik: 'bayrak', f: () => window.__lefEtkMerkez && window.__lefEtkMerkez.open(), nokta: () => !!window.__lefEtkBekliyor },
  { ad: 'Sıralama', ik: 'kupa', f: () => window.__lefLeaderboard && window.__lefLeaderboard.open() },
  { ad: 'Arkadaşlar', ik: 'kisiler', f: arkadaslar },
  { ad: 'Sohbet', ik: 'sohbet', f: () => window.__lefChat && window.__lefChat.open(), nokta: bildirim },
  { ad: 'Posta', ik: 'zarf', f: () => window.__lefPosta && window.__lefPosta.open() },
  { ad: 'Duyurular', ik: 'duyuru', f: () => bolumGoster('.dy-card', 'Duyurular'), nokta: () => !!document.querySelector('#v-ana-sayfa .dy-card .dy-new') },
  { ad: 'Giriş takvimi', ik: 'takvim', f: () => import('./giris-takvim.js').then(m => m.ac()), nokta: () => !!window.__lefGirisBekliyor },
  { ad: 'Eğitim Salonu', ik: 'kep', f: () => window.__lefEgitim && window.__lefEgitim.open() },
  { ad: 'Üye kartı', ik: 'kart', f: () => tikla('#v-ana-sayfa [data-kart]') },
  { ad: 'Ardevyl', ik: 'kalkan', f: () => tikla('#v-ana-sayfa .ks-b') },
  { ad: 'Keşfet', ik: 'pusula', f: () => git('kesfet') }
];

const css = document.createElement('style');
css.textContent = `
.lm{ position:fixed; inset:0; z-index:65; display:flex; flex-direction:column; background:var(--gece-0,#0A0F22); color:var(--yazi-1);
  animation:lmGir 220ms cubic-bezier(.2,.8,.2,1) both; }
.lm.cik{ animation:lmCik 160ms ease-in both; }
@keyframes lmGir{ from{ opacity:0; } to{ opacity:1; } }
@keyframes lmCik{ to{ opacity:0; } }
html.ltf-azalt .lm, html.ltf-azalt .lm.cik, html.ltf-azalt .lm-k{ animation:none; }
.lm-ic{ flex:1; overflow-y:auto; overscroll-behavior:contain; width:100%; max-width:720px; margin:0 auto; padding:calc(14px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom)); }
.lm-bas{ position:relative; display:flex; align-items:center; gap:14px; padding:6px 0 18px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); }
.lm-av{ flex:none; width:64px; height:64px; border-radius:50%; overflow:hidden; display:grid; place-items:center; background:var(--gece-2); border:1.5px solid var(--altin-1,#C9A43A); color:var(--altin-1); font:700 24px var(--serif); }
.lm-av img{ width:100%; height:100%; object-fit:cover; }
.lm-kim{ flex:1; min-width:0; display:flex; flex-direction:column; gap:4px; }
.lm-kim b{ font:700 22px/1.15 var(--serif); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.lm-kim em{ font-style:normal; }
.lm-kim small{ display:flex; align-items:center; gap:6px; font-size:13px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.lm-kim small svg{ width:14px; height:14px; fill:none; stroke:var(--altin-1,#C9A43A); stroke-width:1.8; }
.lm-pr{ align-self:flex-start; margin-top:4px; padding:6px 12px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:none; color:var(--yazi-1); font:inherit; font-size:12px; cursor:pointer; }
.lm-x{ flex:none; align-self:flex-start; width:44px; height:44px; display:grid; place-items:center; border-radius:50%; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:none; color:var(--yazi-1); cursor:pointer; }
.lm-x svg{ width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; }
.lm-lefi{ position:absolute; right:52px; bottom:8px; height:96px; width:auto; pointer-events:none; }
.lm-iz{ display:grid; grid-template-columns:repeat(4,1fr); gap:18px 8px; padding:22px 0 8px; }
.lm-k{ position:relative; display:flex; flex-direction:column; align-items:center; gap:8px; padding:0; border:0; background:none; color:var(--yazi-1); font:inherit; cursor:pointer;
  animation:lmK 260ms cubic-bezier(.2,.8,.2,1) both; animation-delay:calc(var(--i) * 14ms); }
@keyframes lmK{ from{ opacity:0; transform:translateY(6px); } to{ opacity:1; transform:none; } }
.lm-k i{ width:58px; height:58px; display:grid; place-items:center; border-radius:16px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:var(--gece-1,#10162B); transition:border-color .2s, transform 100ms ease-out; }
.lm-k:hover i{ border-color:var(--altin-2); } .lm-k:active i{ transform:scale(.96); }
.lm-k svg{ width:24px; height:24px; fill:none; stroke:var(--altin-1,#C9A43A); stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
.lm-k span{ font-size:12px; line-height:1.25; text-align:center; color:var(--yazi-1); }
.lm-k u{ position:absolute; top:-2px; left:calc(50% + 22px); width:9px; height:9px; border-radius:50%; background:var(--tehlike,#D9534F); box-shadow:0 0 0 2px var(--gece-0,#0A0F22); }
.lm-alt{ display:flex; gap:10px; padding-top:22px; margin-top:14px; border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); }
.lm-alt button{ flex:1; display:flex; align-items:center; justify-content:center; gap:8px; height:46px; border-radius:12px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:none; color:var(--yazi-1); font:inherit; font-size:14px; cursor:pointer; }
.lm-alt svg{ width:18px; height:18px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round; }
@media (min-width:700px){ .lm-iz{ grid-template-columns:repeat(6,1fr); } }
.lb-tasindi{ margin:0 !important; }`;
document.head.appendChild(css);

let kapatFn = null;
export function ac() {
  if (kapatFn) return;
  const h = home();
  const avKaynak = h && h.querySelector('.am-av'), adKaynak = h && h.querySelector('.am-ad b');
  const el = document.createElement('div');
  el.className = 'lm'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', T('Menü'));
  el.innerHTML = `<div class="lm-ic"><div class="lm-bas"><span class="lm-av"></span><div class="lm-kim"><b></b><small>${ikon('para')}<em></em></small>
    <button type="button" class="lm-pr">${T('Profili gör')}</button></div><button type="button" class="lm-x" aria-label="${T('Kapat')}">${ikon('kapat')}</button></div>
    <div class="lm-iz"></div><div class="lm-alt"><button type="button" data-a="ayar">${ikon('ayar')}${T('Ayarlar')}</button><button type="button" data-a="profil">${ikon('kisi')}${T('Profil')}</button></div></div>`;
  el.querySelector('.lm-av').innerHTML = avKaynak ? avKaynak.innerHTML : '';
  el.querySelectorAll('.lm-av .lb-mi').forEach(x => x.remove());
  el.querySelector('.lm-kim b').textContent = adKaynak ? adKaynak.textContent : '';
  if (window.__lefRutbe) el.querySelector('.lm-kim b').after(window.__lefRutbe.satir());
  const bal = window.__lefWallet ? window.__lefWallet.balance : null;
  el.querySelector('.lm-kim small em').textContent = bal != null ? fmt(bal) + ' ' + T('puan') : '';
  if (bal == null) el.querySelector('.lm-kim small').remove();
  const iz = el.querySelector('.lm-iz');
  KUTU.forEach((k, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lm-k'; b.style.setProperty('--i', i);
    b.innerHTML = `<i>${ikon(k.ik)}</i><span></span>` + (k.nokta && k.nokta() ? '<u aria-hidden="true"></u>' : '');
    b.querySelector('span').textContent = T(k.ad);
    b.addEventListener('click', () => { kapat(true); setTimeout(() => { try { k.f(); } catch (_) {} }, 60); });
    iz.appendChild(b);
  });
  if (window.__varlik) window.__varlik('ui/lefi').then(u => { if (!u || !el.isConnected) return; const im = new Image(); im.className = 'lm-lefi'; im.alt = ''; im.decoding = 'async'; im.src = u; el.querySelector('.lm-bas').appendChild(im); });
  const once = document.activeElement;
  function kapat(sessiz) {
    if (!kapatFn) return; kapatFn = null; if (!sessiz) ses('kapat');
    removeEventListener('keydown', esc, true);
    const son = () => { el.remove(); if (once && once.focus && !sessiz) once.focus(); };
    if (document.documentElement.classList.contains('ltf-azalt')) son(); else { el.classList.add('cik'); setTimeout(son, 160); }
  }
  const esc = e => { if (e.key === 'Escape' && !document.querySelector('.ae')) { e.stopPropagation(); kapat(); } };
  addEventListener('keydown', esc, true);
  el.querySelector('.lm-x').addEventListener('click', () => kapat());
  el.querySelector('.lm-pr').addEventListener('click', () => { kapat(true); git('profil'); });
  el.querySelector('[data-a="profil"]').addEventListener('click', () => { kapat(true); git('profil'); });
  el.querySelector('[data-a="ayar"]').addEventListener('click', () => { kapat(true); setTimeout(() => tikla('#v-ana-sayfa .am-ayar'), 60); });
  kapatFn = kapat;
  document.body.appendChild(el); ses('ac');
  el.querySelector('.lm-x').focus({ preventScroll: true });
}
window.__lefMenu = { ac, kapat: () => kapatFn && kapatFn() };
