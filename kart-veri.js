/* ============================================================
   KART VERİSİ + KART GÖRÜNÜMÜ (yeni kart sistemi ortak modülü)
   - Katalog: kartlar + kart_seri (sunucu, salt okuma). Her şey sunucuda verilir; burası yalnız gösterir.
   - kartEl(k, o): 3 boy — 'k' küçük (ızgara), 'o' orta (vitrin / çekiliş), 'b' büyük (ayrıntı).
     Tam kaplayan resim + nadirlik çerçevesi (3★ mavi / 4★ mor / 5★ altın, 5★'ta folyo),
     ad, unvan, seri rozeti, yakınlık, yıldızlar, seviye ve rütbe noktaları.
   - Resim YALNIZ assets/manifest.json'dan (varlik.js). Yoksa düz yer tutucu + karakter adı (çizim yok).
   - arkaEl(seri): seri başına kart arkası (manifest 'arka/<seri>'; yoksa düz yüzey + seri adı).
   - kaynakCubugu(ids): tek kaynak çubuğu (puan, toz, biletler, malzemeler).
   window.__lefKartVeri = { ... } — diğer dosyalar bunu kullanır.
   ============================================================ */
import { supabase } from './config-temel.js';

export const en = () => window.__lefDil === 'en';
export const T = s => (window.__lefT ? window.__lefT(s) : s);
export const Tn = (s, ...n) => { let i = 0; return T(s).replace(/#/g, () => n[i++]); };
// İngilizce alanı olmayan kayıtlarda (Kronik / LTF lakapları) Türkçe metin dil sözlüğünden çevrilir.
const sozluk = s => (s && window.__lefT ? window.__lefT(s) : s);
export const L = (o, a) => (o ? (en() ? o[a + '_en'] || sozluk(o[a + '_tr'] || o[a]) : o[a + '_tr'] || o[a]) : '') || '';
export const fmt = n => Number(n || 0).toLocaleString(en() ? 'en-US' : 'tr-TR');
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ses = (a, g) => { try { window.__lefSes && window.__lefSes.play(a, g); } catch (_) {} };
export const azalt = () => document.documentElement.classList.contains('ltf-azalt') || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

export const TRIBUTE_TR = 'Hayran yapımı saygı içeriği. Asıl yaratıcılar ya da yayıncılarla bağlantılı değildir, onlarca onaylanmamıştır. Bütün karakterler sahiplerine aittir.';
export const TRIBUTE_EN = 'Fan-made tribute. Not affiliated with or endorsed by the original creators/publishers. All characters belong to their respective owners.';
export const tribute = () => (en() ? TRIBUTE_EN : TRIBUTE_TR);

export const YAKINLIK = { alev: ['Alev', 'Flame'], dalga: ['Dalga', 'Tide'], ruzgar: ['Rüzgâr', 'Gale'], toprak: ['Toprak', 'Stone'],
  isik: ['Işık', 'Radiance'], golge: ['Gölge', 'Umbra'], zaman: ['Zaman', 'Chrono'] };
export const yakinlikAd = y => (YAKINLIK[y] ? YAKINLIK[y][en() ? 1 : 0] : '');
export const SERI_KISA = { kronik: 'KRN', ltf: 'LTF', dal: 'DAL', lotm: 'LotM' };
export const sinir = y => [20, 40, 50, 60, 70, 80, 80][Math.max(0, Math.min(6, y || 0))];
// rütbe adı: LotM'de Sekans (9 − rütbe), DAL'da Mühür Seviyesi, diğerlerinde R0–R6
export const rutbeAd = (k, r) => (k.seri === 'lotm' ? Tn('Sekans #', 9 - (r || 0)) : k.seri === 'dal' ? Tn('Mühür #', r || 0) : 'R' + (r || 0));

const HATA = {
  insufficient: 'Yetersiz bakiye.', sinir: 'Bu dönem için sınıra ulaştın.', kapali: 'Bu şu an kapalı.', owned: 'Buna zaten sahipsin.',
  invalid: 'Geçersiz istek.', yavas: 'Çok hızlı. Biraz bekle.', auth: 'Önce giriş yapmalısın.', cap: 'Seviye sınırında. Önce yükselt.',
  not_cap: 'Önce seviye sınırına ulaş.', max: 'En yüksek seviyede.', not_found: 'Bu karta sahip değilsin.', secim: 'Bir kart seç.',
  arkadas: 'Yalnız arkadaşlarına hediye edebilirsin.', hediye_sinir: 'Bugün en çok 3 hediye gönderebilirsin.', yanlis_yol: 'Bu öz bu yolun iksirine girmez.',
  formul: 'Önce bu yolun formülünü edinmelisin.', kopya: 'Kullanılmamış kopya yok. Yıldız Tozu ile dene.', sira: 'Önce önceki randevuyu tamamla.',
  zaten_alindi: 'Zaten alındı.', hazir_degil: 'Henüz tamamlanmadı.', hedef: 'Topluluk hedefi henüz dolmadı.', katki: 'Önce bu haftanın bir görevini al.',
  owned_required: 'Buna sahip değilsin.'
};
export function hataMetni(e) {
  const m = String((e && (e.message || e.details)) || e || '');
  const K = Object.keys(HATA), k = K.find(x => m === x) || K.find(x => m.startsWith(x + ':')) || K.find(x => m.includes(x));
  return T(k ? HATA[k] : 'Bir sorun oldu. Tekrar dene.');
}
export async function rpc(ad, arg) {
  const r = await supabase.rpc(ad, arg || {});
  if (r.error) throw r.error;
  return r.data;
}
export async function uid() { try { const s = await supabase.auth.getSession(); return s.data.session ? s.data.session.user.id : null; } catch (_) { return null; } }
export const istekId = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16)));

/* ---------- katalog ---------- */
let KAT = null, SERI = null, KAP = null, ESYA = null;
export async function katalog() {
  if (KAT) return KAT;
  const [k, s] = await Promise.all([
    supabase.from('kartlar').select('id,ad,rol,hikaye,donem,nadirlik,sira,seri,unvan_tr,unvan_en,faksiyon,yakinlik,atk,def,hp,spd,bio_tr,bio_en,soz_tr,soz_en,satirlar,gorsel,yol').eq('aktif', true).order('sira'),
    supabase.from('kart_seri').select('*').order('sira')]);
  if (k.error) {   // yeni sütunlar henüz yoksa (migrasyon öncesi) eski alanlarla çalış
    const e = await supabase.from('kartlar').select('id,ad,rol,hikaye,donem,nadirlik,sira').eq('aktif', true).order('sira');
    KAT = (e.data || []).map(x => Object.assign({ seri: /^ltf--/.test(x.id) ? 'ltf' : 'kronik', unvan_tr: x.rol }, x));
  } else KAT = k.data || [];
  SERI = s.error ? [{ id: 'kronik', ad_tr: 'Kronik', ad_en: 'Chronicle' }, { id: 'ltf', ad_tr: 'LTF Sınırlı', ad_en: 'LTF Limited' }] : s.data;
  SERI = SERI.filter(x => KAT.some(k => k.seri === x.id));   // kartı kalmayan seri (kapatılan ortak yapımlar) gösterilmez
  return KAT;
}
export const seriler = async () => { await katalog(); return SERI; };
export const kartBul = async id => (await katalog()).find(k => k.id === id);
export async function kaplamalar() {
  if (KAP) return KAP;
  const r = await supabase.from('kart_kaplama').select('*').order('sira');
  return (KAP = r.error ? [] : r.data || []);
}
export async function esyalar() {
  if (ESYA) return ESYA;
  const r = await supabase.from('esya_tanim').select('id,ad_tr,ad_en,acik_tr,acik_en,tur,yol,bitis,puan_karsilik,sira').order('sira');
  ESYA = {}; (r.error ? [] : r.data || []).forEach(e => ESYA[e.id] = e);
  return ESYA;
}
export const esyaAd = (id, E) => (id === 'puan' ? T('Puan') : id === 'toz' ? T('Yıldız Tozu') : (E && E[id] ? L(E[id], 'ad') : id));

/* ---------- değerler (yalnız gösterim) ---------- */
export function degerler(k, s, setYuzde) {
  const lv = (s && s.seviye) || 1, yk = (s && s.yukselis) || 0, r = (s && s.rutbe) || 0, b = 1 + (setYuzde || 0) / 100;
  const f = (1 + 0.035 * (lv - 1)) * (1 + 0.05 * yk) * (1 + 0.03 * r) * b;
  return { HP: Math.round((k.hp || 9000) * f), ATK: Math.round((k.atk || 520) * f), DEF: Math.round((k.def || 300) * f), SPD: (k.spd || 100) + yk };
}

/* ---------- görünüm ---------- */
const css = document.createElement('style');
css.textContent = `
.kv{ --c:var(--nadir-3,#79B8FF); position:relative; display:block; aspect-ratio:2/3; border-radius:8px; overflow:hidden; isolation:isolate;
  background:var(--gece-1,#10162B); color:var(--yazi-1,#EEF3FA); font-family:inherit; text-align:left; container-type:inline-size; }
.kv[data-n="4"]{ --c:var(--nadir-4,#B48CE0); } .kv[data-n="5"]{ --c:var(--nadir-5,#C9A43A); }
.kv-r{ position:absolute; inset:0; background:center 18% / cover no-repeat; transition:opacity .3s; }
.kv-y{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.5em; padding:18% 10% 34%; text-align:center;
  color:var(--yazi-2,#9AA6BF); background:#111628; }
.kv-y small{ font-size:max(7px,4.6cqw); font-weight:600; letter-spacing:.22em; text-transform:uppercase; color:color-mix(in srgb,var(--c) 70%,#9AA6BF); }
.kv-y strong{ font-style:normal; font-family:var(--serif,Georgia,serif); font-size:max(28px,38cqw); font-weight:500; line-height:.9; color:color-mix(in srgb,var(--c) 34%,#1d2440); }
.kv-y em{ font-style:normal; font-size:max(7px,4.6cqw); letter-spacing:.08em; color:rgba(238,243,250,.5); font-variant-numeric:tabular-nums; }
.kv[data-b="k"] .kv-y small, .kv[data-b="k"] .kv-y em{ display:none; }
.kv.has-r .kv-y{ display:none; }
.kv::before{ content:""; position:absolute; inset:0; z-index:1; pointer-events:none; background:linear-gradient(180deg,rgba(5,7,14,.55) 0,transparent 22%,transparent 50%,rgba(5,7,14,.94) 86%); }
.kv::after{ content:""; position:absolute; inset:0; z-index:4; border-radius:inherit; pointer-events:none;
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 85%,transparent),inset 0 0 0 3px rgba(5,7,14,.65),inset 0 -3px 0 var(--c); }
.kv[data-n="5"] .kv-f{ position:absolute; inset:0; z-index:2; pointer-events:none; mix-blend-mode:soft-light; opacity:.55;
  background:linear-gradient(115deg,transparent 35%,rgba(255,240,200,.55) 48%,transparent 60%) 0 0/260% 100%; animation:kvFolyo 5s linear infinite; }
@keyframes kvFolyo{ from{ background-position:130% 0; } to{ background-position:-130% 0; } }
html.ltf-azalt .kv[data-n="5"] .kv-f{ animation:none; }
.kv-ust{ position:absolute; z-index:3; top:6%; left:7%; right:7%; display:flex; justify-content:space-between; align-items:center; gap:4px;
  font-size:max(8px,5.4cqw); font-weight:700; letter-spacing:.12em; text-transform:uppercase; }
.kv-ust b{ padding:.15em .45em; border:1px solid rgba(255,255,255,.28); border-radius:3px; color:var(--yazi-1); background:rgba(5,7,14,.45); font-weight:700; }
.kv-ust i{ font-style:normal; color:var(--c); }
.kv-alt{ position:absolute; z-index:3; left:7%; right:7%; bottom:6%; }
.kv-st{ color:var(--c); font-size:max(9px,6.2cqw); letter-spacing:.08em; line-height:1; }
.kv-ad{ display:block; margin-top:.25em; font-size:max(11px,8.4cqw); font-weight:700; line-height:1.15; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.kv-un{ display:block; margin-top:.15em; font-size:max(9px,5.6cqw); color:rgba(238,243,250,.68); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.kv-sv{ display:flex; align-items:center; justify-content:space-between; gap:6px; margin-top:.5em; font-size:max(9px,5.6cqw); color:rgba(238,243,250,.8); font-variant-numeric:tabular-nums; }
.kv-rp{ display:flex; gap:2px; } .kv-rp i{ width:max(4px,3cqw); height:max(4px,3cqw); border:1px solid rgba(255,255,255,.4); transform:rotate(45deg); }
.kv-rp i.on{ background:var(--c); border-color:var(--c); }
.kv.yok{ filter:grayscale(1) brightness(.42); }
.kv.yok .kv-r{ opacity:.55; }
.kv[data-b="k"] .kv-un, .kv[data-b="k"] .kv-ust i{ display:none; }
.kv[data-b="b"]{ border-radius:12px; }
.kv-yeni{ position:absolute; z-index:5; top:5%; right:6%; padding:2px 7px; border-radius:3px; font-size:10px; font-weight:800; letter-spacing:.08em; background:var(--altin-1,#C9A43A); color:#14110A; }
.kva{ position:relative; display:flex; align-items:center; justify-content:center; aspect-ratio:2/3; border-radius:8px; overflow:hidden;
  background:#0F1426 center/cover no-repeat; box-shadow:inset 0 0 0 1px rgba(201,164,58,.55),inset 0 0 0 4px #0F1426,inset 0 0 0 5px rgba(201,164,58,.25); }
.kva span{ font-size:12px; font-weight:700; letter-spacing:.18em; text-transform:uppercase; color:rgba(201,164,58,.85); }
.kva.has-r span{ display:none; }
/* kaynak çubuğu */
.kc2{ display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; padding:2px 0; }
.kc2::-webkit-scrollbar{ display:none; }
.kc2 span{ flex:none; display:inline-flex; align-items:center; gap:6px; height:30px; padding:0 11px; border-radius:15px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1));
  background:var(--gece-1,#10162B); font-size:12.5px; font-weight:600; font-variant-numeric:tabular-nums; white-space:nowrap; }
.kc2 span i{ width:8px; height:8px; transform:rotate(45deg); background:var(--r,var(--altin-1,#C9A43A)); }
.kc2 span small{ font-weight:500; color:var(--yazi-2); }
.tri{ margin:10px 0 0; padding:9px 12px; border-left:2px solid var(--altin-1,#C9A43A); background:rgba(201,164,58,.06); font-size:11.5px; line-height:1.5; color:var(--yazi-2,#9AA6BF); }
`;
document.head.appendChild(css);

const resim = (el, ids) => {
  if (!window.__varlik) return;
  (async () => { for (const id of ids) { const u = await window.__varlik(id).catch(() => null); if (u) { el.querySelector('.kv-r').style.backgroundImage = `url("${u}")`; el.classList.add('has-r'); return; } } })();
};
const IO = window.IntersectionObserver ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; IO.unobserve(e.target); const f = e.target.__yukle; delete e.target.__yukle; if (f) f(); }), { rootMargin: '200px' }) : null;

// Resmi olmayan kart için yazı yüzü: faksiyon · baş harf · dönem (çizim yok)
const BAS = s => { const w = String(s || '?').replace(/^[IVXLC]+\.\s*/, '').trim(); return (w.charAt(0) || '?').toLocaleUpperCase('tr'); };
function donemYaz(k) {
  const p = String(k.donem || '').split(' · '), d = (p.length > 1 ? p[p.length - 1] : '').trim();
  if (!en()) return d;
  return d.replace(/^MÖ\s*(\d+)\.\s*yy$/, (_, n) => n + sira(n) + ' c. BC').replace(/^MS\s*(\d+)\.\s*yy$/, (_, n) => n + sira(n) + ' c. AD')
    .replace(/^(\d+)\.\s*yy$/, (_, n) => n + sira(n) + ' c.');
}
const sira = n => { n = Number(n); const s = n % 100 > 10 && n % 100 < 14 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'); return s; };
function yaziYuz(y, k) {
  y.innerHTML = '<small></small><strong aria-hidden="true"></strong><em></em>';
  y.querySelector('small').textContent = sozluk(k.faksiyon || '') || '';
  y.querySelector('strong').textContent = BAS(k.ad);
  y.querySelector('em').textContent = donemYaz(k);
}
export function kartEl(k, o) {
  o = o || {};
  const n = Number(k.nadirlik) || 3, s = o.sahip || null;
  const el = document.createElement(o.dugme ? 'button' : 'div');
  if (o.dugme) el.type = 'button';
  el.className = 'kv' + (o.yok ? ' yok' : ''); el.dataset.n = n; el.dataset.b = o.boyut || 'o';
  el.setAttribute(o.dugme ? 'aria-label' : 'role', o.dugme ? `${k.ad}, ${n}★` : 'img');
  if (!o.dugme) el.setAttribute('aria-label', `${k.ad}, ${n}★`);
  el.innerHTML = `<div class="kv-r"></div><div class="kv-y"></div><div class="kv-f"></div>
    <div class="kv-ust"><b>${SERI_KISA[k.seri] || 'KRN'}</b><i>${esc(yakinlikAd(k.yakinlik))}</i></div>
    <div class="kv-alt"><div class="kv-st">${'★'.repeat(n)}</div><b class="kv-ad"></b><span class="kv-un"></span>
      ${s && !o.yok ? `<div class="kv-sv"><span>${T('Sv.')} ${s.seviye || 1}</span><span class="kv-rp">${Array.from({ length: 6 }, (_, i) => `<i class="${i < (s.rutbe || 0) ? 'on' : ''}"></i>`).join('')}</span></div>` : ''}</div>
    ${o.yeni ? `<span class="kv-yeni">${T('YENİ')}</span>` : ''}`;
  yaziYuz(el.querySelector('.kv-y'), k);
  el.querySelector('.kv-ad').textContent = k.ad;
  el.querySelector('.kv-un').textContent = L(k, 'unvan') || k.rol || '';
  const ids = []; if (o.kaplama || (s && s.kaplama)) ids.push('kaplama/' + (o.kaplama || s.kaplama)); if (k.gorsel) ids.push(k.gorsel); ids.push('kart/' + k.id);
  if (o.hemen || !IO) resim(el, ids); else { el.__yukle = () => resim(el, ids); IO.observe(el); }
  return el;
}
export function arkaEl(seri, ad) {
  const el = document.createElement('div'); el.className = 'kva'; el.dataset.seri = seri;
  el.innerHTML = '<span></span>'; el.querySelector('span').textContent = ad || SERI_KISA[seri] || 'LTF';
  if (window.__varlik) window.__varlik('arka/' + seri).then(u => { if (u) { el.style.backgroundImage = `url("${u}")`; el.classList.add('has-r'); } }).catch(() => {});
  return el;
}

/* ---------- kaynak çubuğu ---------- */
let SON = null;
export async function envanter(tazele) {
  if (SON && !tazele) return SON;
  try { SON = await rpc('envanter_durum'); } catch (_) { SON = SON || { puan: 0, toz: 0, esya: {} }; }
  try { dispatchEvent(new CustomEvent('lef-envanter', { detail: SON })); } catch (_) {}
  if (SON && SON.puan != null) try { dispatchEvent(new CustomEvent('lef-wallet', { detail: { balance: Number(SON.puan) } })); } catch (_) {}
  return SON;
}
export function envanterGuncelle(b) {   // satın alma / çekiliş sonucundaki bakiyeyi yay
  if (!b) return;
  SON = Object.assign({}, SON || {}, b, { esya: Object.assign({}, (SON && SON.esya) || {}, b.esya || {}) });
  if (b.esya) Object.keys(SON.esya).forEach(k => { if (!(k in b.esya)) SON.esya[k] = 0; });
  try { dispatchEvent(new CustomEvent('lef-envanter', { detail: SON })); } catch (_) {}
  if (b.puan != null) try { dispatchEvent(new CustomEvent('lef-wallet', { detail: { balance: Number(b.puan) } })); } catch (_) {}
}
const RENK = { puan: 'var(--altin-1,#C9A43A)', toz: '#9CC6FF', 'bilet-seyir': '#79B8FF', 'bilet-isik': '#E7C9FF', ani: '#9FE0C6', randevu: '#F2A7C3', 'jeton-deprem': '#B48CE0', 'jeton-sis': '#AEB6C4' };
export function kaynakCubugu(ids) {
  const el = document.createElement('div'); el.className = 'kc2'; el.setAttribute('aria-label', T('Kaynaklar'));
  let E = null;
  const ciz = d => {
    if (!d) return;
    el.innerHTML = ids.map(id => `<span style="--r:${RENK[id] || '#C9A43A'}"><i></i><b>${fmt(id === 'puan' ? d.puan : id === 'toz' ? d.toz : (d.esya || {})[id] || 0)}</b><small>${esc(esyaAd(id, E))}</small></span>`).join('');
  };
  esyalar().then(x => { E = x; ciz(SON); });
  const f = e => { if (!el.isConnected && el.__bagli) { removeEventListener('lef-envanter', f); return; } el.__bagli = true; ciz(e.detail); };
  addEventListener('lef-envanter', f);
  envanter().then(ciz);
  return el;
}

/* ---------- eski adlarla uyum (odul.js, etkinlik.js, kart-warp.js ...) ---------- */
export function cardEl(k, o) {
  o = o || {};
  return kartEl(Object.assign({ seri: /^ltf--/.test(k.id || '') ? 'ltf' : (k.seri || 'kronik') }, k), { yok: o.yok, yeni: o.yeni, boyut: 'o', hemen: true });
}
window.__lefKartVeri = { katalog, kartBul, kartEl, arkaEl, kaynakCubugu, envanter, envanterGuncelle, rpc, hataMetni, tribute, esyalar, esyaAd, degerler, rutbeAd, sinir, L, T, Tn, fmt, esc, uid, istekId };
