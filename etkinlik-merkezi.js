/* ============================================================
   ETKİNLİK MERKEZİ: oyun tarzı etkinlik ekranı (ekip renkleri: siyah ve altın)
   - Solda simge şeridi (Yıldönümü / Yeni / Etkinlik / Öneri), yanında etkinlik listesi, sağda etkinliğin sayfası.
   - Sayfalar:
     Yıldönümü   : ortada dönen altın küp ve yörünge halkası, çevresinde etkinlik bağlantıları, dikey başlık
     Uzun Yol    : 7 asılı parşömen; her gün giriş yaptıkça biri açılır, ödül alınır; altta uçan turna
     Sekiz Gün   : ortada kart resmi, çevresinde 8 günlük ödül yayı
     Işık Şöleni : günlük şölen görevleri (giriş, mağaza, görevler); her biri kesin ödül verir
     Takım Ödülü : haftalık takım puanıyla açılan kesin ödüller (şans / kura yok)
     Puan Dönüşümü: toplam kazanılan puan ilerlemesi, kademe ödülleri, kurallar penceresi
     Kart Vitrini: büyük 5★ kart, dikey başlık, alınabilir ödüller
   - Şansa dayalı (kumar benzeri) hiçbir şey yok: her ödül görevle ya da girişle kesin kazanılır.
   - Ödüller extras.js'teki puan sistemiyle verilir (window.__lefGorev.give), ödül penceresi (odul.js) açılır; durum localStorage 'lefEtkM'.
   - Keşfet'te "Etkinlik Merkezi" kutusu; window.__lefEtkMerkez.open(sayfa) ile de açılır.
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase } from './config.js';

const BITIS = new Date('2027-01-15T00:00:00+03:00');
const KEY = 'lefEtkM';
const ses = (n, d) => { try { window.__lefSes && window.__lefSes.play(n, d); } catch (_) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const gun = (o = 0) => { const d = new Date(); d.setDate(d.getDate() + o); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const hafta = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return gun(Math.round((d - new Date().setHours(0, 0, 0, 0)) / 864e5)); };
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const tarih = s => { const [y, m, d] = s.split('-').map(Number); return d + ' ' + AYLAR[m - 1]; };
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) {}
S = Object.assign({ gunler: [], g7: [], g8: [], kazi: {}, sole: {}, takim: {}, donus: [], vitrin: [], bag: {} }, S);
const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
if (!S.gunler.includes(gun())) { S.gunler.push(gun()); S.gunler = S.gunler.slice(-60); kaydet(); }
const girisSay = () => S.gunler.length;

function ver(p, ad, ik, kaynak) {
  let once = 0; try { once = Number(window.__lefGorev.S().pts) || 0; } catch (_) {}
  try { window.__lefGorev && window.__lefGorev.give(p, ad); } catch (_) {}
  const sonra = once + p;   // cüzdan sunucuda güncellenir (beklemeden göster)
  ik = ik && IK[ik] ? ik : (p >= 50 ? 'sandik' : p >= 20 ? 'yildiz' : p >= 10 ? 'kristal' : 'para');
  if (window.__lefOdul) return window.__lefOdul.show({ ad, alt: '+' + p + ' puan', puan: p, yildiz: p >= 50 ? 5 : p >= 20 ? 4 : 3, ik, once, sonra });
  ses('yildiz4'); return Promise.resolve();
}

/* ---------- kart resimleri ---------- */
let KART = null;
async function kartlar() {
  if (KART) return KART;
  try { const r = await supabase.from('kartlar').select('id,ad,rol,hikaye,donem,nadirlik,sira').eq('aktif', true).order('sira'); KART = r.data || []; } catch (_) { KART = []; }
  return KART;
}
function resim(el, k, pos) {
  if (!k) return;
  const koy = u => { if (u) el.style.backgroundImage = `url("${u}")`; };
  try { koy(window.__kapak && window.__kapak(k.hikaye)); } catch (_) {}
  try { window.__kartResim && window.__kartResim(k).then(koy); } catch (_) {}
  if (pos) el.style.backgroundPosition = pos;
}

/* ---------- simgeler (özgün çizim) ---------- */
const IK = {
  yil: '<svg viewBox="0 0 40 40"><path d="M8 6h24v28H8Z" fill="#2a2113" stroke="#e9c46a" stroke-width="1.4"/><path d="M14 30V12l-3 3M22 12h7l-5 18" fill="none" stroke="#ffe3a0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  yeni: '<svg viewBox="0 0 40 40"><path d="M20 4 34 12v16L20 36 6 28V12Z" fill="#2a2113" stroke="#e9c46a" stroke-width="1.4"/><path d="M14 25V15l12 10V15" fill="none" stroke="#ffe3a0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  etk: '<svg viewBox="0 0 40 40"><rect x="6" y="14" width="28" height="20" rx="2" fill="#2a2113" stroke="#e9c46a" stroke-width="1.4"/><path d="M6 20h28M20 14v20M20 14c-3-7-11-7-9-2 1 2 6 2 9 2 3 0 8 0 9-2 2-5-6-5-9 2" fill="none" stroke="#ffe3a0" stroke-width="2"/></svg>',
  oner: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#2a2113" stroke="#e9c46a" stroke-width="1.4"/><path d="M20 9l3.2 7 7.6.8-5.7 5 1.7 7.4L20 25.4l-6.6 3.8 1.7-7.4-5.7-5 7.6-.8Z" fill="#ffe3a0"/></svg>',
  kup: '<svg viewBox="0 0 24 24"><path d="M12 2 21 7v10l-9 5-9-5V7Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 7l9 5 9-5M12 12v10" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  kart: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 9h6M9 13h6M9 17h3" stroke="currentColor" stroke-width="1.6"/></svg>',
  yol: '<svg viewBox="0 0 24 24"><path d="M6 3v18M6 4h11l-2 4 2 4H6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  ay: '<svg viewBox="0 0 24 24"><path d="M17 15A7 7 0 0 1 9 5a7 7 0 1 0 8 10Z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  isik: '<svg viewBox="0 0 24 24"><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  takim: '<svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="9" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M2 20c0-3 3-5 6-5s6 2 6 5M12 20c0-3 2-5 4-5 3 0 6 2 6 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  donus: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5l2-2v6h-6l2-2a5 5 0 0 0-9 3M20 12a8 8 0 0 1-14 5l-2 2v-6h6l-2 2a5 5 0 0 0 9-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  ok: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  kilit: '<svg viewBox="0 0 24 24"><rect x="6" y="11" width="12" height="9" rx="2" fill="currentColor"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  ara: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  sandik: '<svg viewBox="0 0 40 40"><path d="M6 16h28v16H6Z" fill="#6b4a1a" stroke="#ffd36b" stroke-width="1.4"/><path d="M6 16c0-6 4-9 14-9s14 3 14 9" fill="#8a5f22" stroke="#ffd36b" stroke-width="1.4"/><rect x="17" y="18" width="6" height="7" fill="#ffd36b"/></svg>',
  kristal: '<svg viewBox="0 0 40 40"><path d="M20 4 31 15 20 36 9 15Z" fill="#3b7fd6" stroke="#cfe6ff" stroke-width="1.2"/><path d="M9 15h22M20 4v32M14 15l6-11 6 11-6 21Z" fill="none" stroke="#cfe6ff" stroke-width=".8" opacity=".8"/></svg>',
  para: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#c8932f" stroke="#ffe7a8" stroke-width="1.6"/><circle cx="20" cy="20" r="9" fill="none" stroke="#ffe7a8" stroke-width="1.2"/><path d="M20 13v14M16 17h8M16 23h8" stroke="#fff4cf" stroke-width="1.6"/></svg>',
  yildiz: '<svg viewBox="0 0 40 40"><path d="M20 4l4.6 10.2 11 1.1-8.3 7.4 2.4 10.9L20 27.9l-9.7 5.7 2.4-10.9-8.3-7.4 11-1.1Z" fill="#a874ff" stroke="#efe2ff" stroke-width="1.2"/></svg>',
  parsomen: '<svg viewBox="0 0 40 40"><rect x="9" y="7" width="22" height="26" rx="2" fill="#efe1bd" stroke="#8a6a2e" stroke-width="1.4"/><path d="M13 14h14M13 19h14M13 24h9" stroke="#8a6a2e" stroke-width="1.4"/></svg>'
};
const ESYA = ['para', 'kristal', 'sandik', 'yildiz', 'parsomen'];

/* ---------- stil ---------- */
const css = document.createElement('style');
css.textContent = `
.em{ --a:var(--altin-1); --a2:var(--altin-0); --kz:var(--gece-0); position:fixed; inset:0; z-index:73; display:flex; flex-direction:column; color:var(--altin-0); font-family:inherit; overflow:hidden;
  background:radial-gradient(120% 70% at 70% 30%,var(--alaca) 0%,var(--gece-1) 45%,var(--gece-0) 100%); animation:emIn .3s ease both; -webkit-tap-highlight-color:transparent; }
@keyframes emIn{ from{ opacity:0 } }
.em::before{ content:""; position:absolute; inset:0; pointer-events:none; opacity:.16; background:
  url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cg fill='none' stroke='%23e9c46a' stroke-width='2'%3E%3Ccircle cx='100' cy='100' r='58'/%3E%3Ccircle cx='100' cy='100' r='24'/%3E%3Cpath d='M100 30v-14M100 184v-14M30 100h-14M184 100h-14M51 51l-10-10M149 149l10 10M149 51l10-10M51 149l-10 10'  stroke-width='12'/%3E%3C/g%3E%3C/svg%3E") -60px calc(100% + 60px)/260px no-repeat,
  url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cg fill='none' stroke='%23e9c46a' stroke-width='2'%3E%3Ccircle cx='100' cy='100' r='58'/%3E%3Ccircle cx='100' cy='100' r='24'/%3E%3Cpath d='M100 30v-14M100 184v-14M30 100h-14M184 100h-14M51 51l-10-10M149 149l10 10M149 51l10-10M51 149l-10 10'  stroke-width='12'/%3E%3C/g%3E%3C/svg%3E") calc(100% + 50px) calc(100% + 30px)/180px no-repeat; animation:emDisli 60s linear infinite; }
.em::after{ content:""; position:absolute; inset:auto 0 0; height:40%; pointer-events:none; background:radial-gradient(60% 80% at 50% 100%,color-mix(in srgb,var(--altin-1) 18%,transparent),transparent 70%); }
.em-ust{ position:relative; z-index:3; display:flex; align-items:center; gap:10px; padding:calc(10px + env(safe-area-inset-top,0px)) 12px 8px; }
.em-geri{ width:44px; height:44px; display:grid; place-items:center; border:0; padding:0; background:none; cursor:pointer; }
.em-geri i{ width:26px; height:26px; transform:rotate(45deg); border:1.5px solid var(--a); background:linear-gradient(135deg,var(--gece-3),var(--gece-1)); display:grid; place-items:center; box-shadow:0 0 10px color-mix(in srgb,var(--altin-1) 35%,transparent); }
.em-geri i::after{ content:""; width:7px; height:7px; border-left:2px solid var(--a2); border-bottom:2px solid var(--a2); transform:translate(1px,-1px); }
.em-ust h2{ margin:0; font:700 20px/1 var(--serif); letter-spacing:.04em; color:var(--a2); }
.em-kay{ margin-left:auto; display:flex; align-items:center; gap:6px; padding:6px 12px; border-radius:999px; border:1px solid color-mix(in srgb,var(--altin-1) 45%,transparent); background:color-mix(in srgb,var(--gece-0) 45%,transparent); color:var(--altin-0); font:inherit; font-size:12px; cursor:pointer; }
.em-kay svg{ width:15px; height:15px; color:var(--a2); }
.em-gov{ position:relative; z-index:2; flex:1; min-height:0; display:flex; }
.em-ray{ flex:none; width:54px; display:flex; flex-direction:column; gap:8px; padding:4px 0 0 6px; }
.em-ray button{ position:relative; display:flex; flex-direction:column; align-items:center; gap:2px; width:48px; padding:6px 0 5px; border:0; border-radius:4px; background:none; color:var(--altin-1); font:inherit; font-size:10px; cursor:pointer; }
.em-ray button svg{ width:30px; height:30px; }
.em-ray button[aria-pressed="true"]{ background:linear-gradient(180deg,var(--altin-0),var(--altin-2)); color:#2b1d05; font-weight:700; box-shadow:0 0 14px color-mix(in srgb,var(--altin-1) 50%,transparent); }
.em-ray .nk{ position:absolute; top:4px; right:5px; width:8px; height:8px; border-radius:50%; background:var(--tehlike); box-shadow:0 0 0 2px var(--gece-0); }
.em-lis{ flex:none; width:96px; position:relative; overflow:auto; scrollbar-width:none; padding:2px 0 40px; border-right:1px solid color-mix(in srgb,var(--altin-1) 18%,transparent);
  -webkit-mask:linear-gradient(180deg,#000 85%,transparent); mask:linear-gradient(180deg,#000 85%,transparent); }
.em-lis button{ position:relative; display:block; width:100%; padding:12px 6px 12px 16px; border:0; background:none; color:var(--altin-0); font:inherit; font-size:12.5px; line-height:1.25; text-align:left; cursor:pointer; }
.em-lis button[aria-current="true"]{ color:var(--yazi-1); font-weight:700; text-shadow:0 0 8px color-mix(in srgb,var(--altin-1) 70%,transparent); }
.em-lis button[aria-current="true"]::before{ content:""; position:absolute; left:4px; top:50%; width:7px; height:7px; margin-top:-3.5px; transform:rotate(45deg); background:var(--a2); box-shadow:0 0 8px 2px var(--a); }
.em-lis button .nk{ display:inline-block; width:6px; height:6px; margin-left:4px; border-radius:50%; background:var(--tehlike); vertical-align:middle; }
.em-sy{ position:relative; flex:1; min-width:0; overflow:auto; scrollbar-width:none; padding:0 12px calc(20px + env(safe-area-inset-bottom,0px)); }
.em-sy > section{ animation:emSy .35s cubic-bezier(.2,.9,.25,1) both; }
@keyframes emSy{ from{ opacity:0; transform:translateX(18px) } }
.em-bas{ margin:4px 0 2px; font:italic 900 30px/1.05 var(--serif); letter-spacing:.01em; background:linear-gradient(180deg,var(--fildisi-1) 0%,var(--altin-0) 35%,var(--altin-2) 70%,#8a5d17 100%); -webkit-background-clip:text; background-clip:text; color:transparent;
  filter:drop-shadow(0 2px 0 color-mix(in srgb,var(--gece-0) 60%,transparent)) drop-shadow(0 0 10px color-mix(in srgb,var(--altin-1) 35%,transparent)); }
.em-kal{ font-size:11.5px; color:#cdbf9c; } .em-kal b{ color:var(--a2); font-weight:600; }
.em-dik{ writing-mode:vertical-rl; font:italic 900 34px/1 var(--serif); background:linear-gradient(90deg,var(--fildisi-1),var(--altin-0) 40%,var(--altin-2)); -webkit-background-clip:text; background-clip:text; color:transparent; filter:drop-shadow(0 2px 0 color-mix(in srgb,var(--gece-0) 70%,transparent)); }
.em-btn{ display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:38px; padding:0 22px; border:1px solid var(--altin-0); border-radius:3px; font:inherit; font-size:14px; font-weight:700; letter-spacing:.06em; color:#2a1b03; cursor:pointer;
  background:linear-gradient(180deg,var(--altin-0),var(--altin-1) 55%,var(--altin-2)); box-shadow:0 0 0 1px #5a3d0e,0 6px 16px -6px color-mix(in srgb,var(--altin-1) 70%,transparent); clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 50%,calc(100% - 8px) 100%,8px 100%,0 50%); }
.em-btn:disabled{ cursor:default; color:var(--yazi-3); background:var(--gece-2); border-color:var(--cizgi-koyu); }
.em-btn.sm{ min-height:28px; padding:0 14px; font-size:12px; }
.em-btn:focus-visible,.em-lis button:focus-visible,.em-ray button:focus-visible{ outline:2px solid var(--fildisi-1); outline-offset:2px; }
.em-es{ position:relative; display:inline-grid; place-items:center; width:46px; height:46px; }
.em-es::before{ content:""; position:absolute; inset:0; background:radial-gradient(circle,#4a3517,var(--gece-1)); border:1px solid color-mix(in srgb,var(--altin-1) 60%,transparent);
  clip-path:polygon(50% 0,64% 14%,86% 14%,86% 36%,100% 50%,86% 64%,86% 86%,64% 86%,50% 100%,36% 86%,14% 86%,14% 64%,0 50%,14% 36%,14% 14%,36% 14%); }
.em-es svg{ position:relative; width:62%; height:62%; }
.em-es small{ position:absolute; right:-2px; bottom:-2px; font-size:10px; font-weight:700; color:var(--yazi-1); text-shadow:0 1px 2px var(--gece-0),0 0 3px var(--gece-0); }
.em-es.al::after{ content:"Alındı"; position:absolute; inset:30% -6px auto; padding:1px 0; text-align:center; font-size:9px; color:var(--yazi-1); background:color-mix(in srgb,var(--gece-0) 72%,transparent); }
/* yıldönümü: küp */
.em-yd{ position:relative; min-height:560px; }
.em-yd .em-dik{ position:absolute; right:0; top:6px; font-size:36px; }
.em-yd .em-kal{ position:absolute; right:44px; top:12px; writing-mode:vertical-rl; font-size:11px; }
.em-kw{ position:absolute; left:50%; top:205px; width:0; height:0; perspective:700px; }
.em-hal{ position:absolute; left:-125px; top:-125px; width:250px; height:250px; border-radius:50%; transform:rotateX(70deg); transform-style:preserve-3d; }
.em-hal::before,.em-hal::after{ content:""; position:absolute; inset:0; border-radius:50%; border:3px solid transparent; border-top-color:var(--altin-0); border-left-color:color-mix(in srgb,var(--altin-1) 60%,transparent); filter:drop-shadow(0 0 6px var(--altin-1)); animation:emSpin 3.5s linear infinite; }
.em-hal::after{ inset:16px; border-width:1.5px; animation-duration:5.5s; animation-direction:reverse; }
@keyframes emSpin{ to{ transform:rotate(360deg) } }
.em-kup{ position:absolute; left:-52px; top:-52px; width:104px; height:104px; transform-style:preserve-3d; animation:emKup 16s linear infinite; }
@keyframes emKup{ from{ transform:rotateX(-24deg) rotateY(0) } to{ transform:rotateX(-24deg) rotateY(360deg) } }
.em-kup i{ position:absolute; inset:0; border:2px solid var(--altin-2); box-shadow:inset 0 0 0 6px #2a1f0e,inset 0 0 0 8px var(--altin-1),inset 0 0 30px color-mix(in srgb,var(--gece-0) 80%,transparent);
  background:radial-gradient(circle at 50% 50%,var(--altin-0) 0 7%,transparent 8%),repeating-linear-gradient(90deg,transparent 0 12px,color-mix(in srgb,var(--altin-1) 35%,transparent) 12px 14px),repeating-linear-gradient(0deg,transparent 0 12px,color-mix(in srgb,var(--altin-1) 35%,transparent) 12px 14px),linear-gradient(135deg,#6a4a1c,#2a1d0b); }
.em-kup i:nth-child(1){ transform:translateZ(52px) } .em-kup i:nth-child(2){ transform:rotateY(180deg) translateZ(52px) } .em-kup i:nth-child(3){ transform:rotateY(90deg) translateZ(52px) }
.em-kup i:nth-child(4){ transform:rotateY(-90deg) translateZ(52px) } .em-kup i:nth-child(5){ transform:rotateX(90deg) translateZ(52px) } .em-kup i:nth-child(6){ transform:rotateX(-90deg) translateZ(52px) }
.em-kup i:nth-child(1)::after{ content:""; position:absolute; left:38%; top:38%; width:24%; height:24%; background:var(--altin-1); box-shadow:0 0 18px 6px color-mix(in srgb,var(--altin-1) 80%,transparent); }
.em-pr{ position:absolute; left:-90px; top:-90px; width:180px; height:180px; border-radius:50%; background:radial-gradient(circle,color-mix(in srgb,var(--altin-1) 25%,transparent),transparent 65%); }
.em-bl{ position:absolute; display:flex; align-items:center; gap:6px; padding:0; border:0; background:none; color:var(--altin-0); font:inherit; text-align:left; cursor:pointer; }
.em-bl em{ display:block; font-style:normal; font-size:9.5px; color:var(--a); } .em-bl b{ display:block; font-size:13px; font-weight:700; white-space:nowrap; }
.em-bl .rz{ flex:none; display:grid; place-items:center; width:30px; height:30px; border-radius:50%; border:1px solid color-mix(in srgb,var(--altin-1) 70%,transparent); background:radial-gradient(circle,#3a2b12,var(--gece-1)); color:var(--a2); }
.em-bl .rz svg{ width:16px; height:16px; }
.em-bl .ok{ width:18px; height:18px; color:var(--altin-0); }
.em-bl.bitti .rz{ background:var(--altin-1); color:#2a1b03; }
.em-rozet{ position:absolute; right:4px; bottom:0; display:flex; flex-direction:column; align-items:center; gap:4px; font-size:12px; color:var(--a2); }
.em-rozet i{ width:62px; height:62px; border-radius:50%; background:radial-gradient(circle at 40% 35%,var(--altin-0),var(--altin-1) 40%,#7a5316); box-shadow:0 0 20px color-mix(in srgb,var(--altin-1) 60%,transparent); display:grid; place-items:center; font:italic 900 26px var(--serif); color:#3a2604; font-style:italic; }
@media (max-width:560px){ .em-kw{ top:230px } }
/* uzun yol: asılı parşömenler */
.em-uy{ position:relative; padding-bottom:110px; background:radial-gradient(80% 50% at 60% 30%,color-mix(in srgb,var(--altin-1) 12%,transparent),transparent 70%); }
.em-par{ display:flex; gap:7px; margin-top:16px; overflow-x:auto; scrollbar-width:none; padding:6px 2px 10px; scroll-snap-type:x mandatory; }
.em-pa{ position:relative; flex:none; width:74px; scroll-snap-align:start; display:flex; flex-direction:column; align-items:center; gap:8px; padding:8px 0 12px; border:0; font:inherit; color:#3b2a10; cursor:pointer;
  background:linear-gradient(180deg,#f9f0d6,var(--altin-1)); box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--altin-2) 50%,transparent),0 8px 18px -8px color-mix(in srgb,var(--gece-0) 80%,transparent); animation:emPa .6s cubic-bezier(.2,1.2,.3,1) var(--d) both; }
@keyframes emPa{ from{ opacity:0; transform:translateY(-30px) } }
.em-pa::before,.em-pa::after{ content:""; position:absolute; left:-4px; right:-4px; height:6px; border-radius:3px; background:linear-gradient(180deg,var(--altin-2),#5a3d0e); }
.em-pa::before{ top:-4px } .em-pa::after{ bottom:-4px }
.em-pa .n{ font:italic 700 24px/1 var(--serif); color:#2b5a2b; } .em-pa:nth-child(3n+2) .n{ color:#7a2b16 } .em-pa:nth-child(3n) .n{ color:#2b3f6b }
.em-pa .t{ font-size:9.5px; color:#7a6338; text-align:center; line-height:1.2; }
.em-pa .em-es{ width:44px; height:44px; } .em-pa .em-es::before{ background:radial-gradient(circle,#c7714b,#7a3a20); border-color:#5a2a14; clip-path:polygon(50% 0,66% 18%,100% 34%,82% 50%,100% 66%,66% 82%,50% 100%,34% 82%,0 66%,18% 50%,0 34%,34% 18%); }
.em-pa .kl{ width:18px; height:18px; color:#9a8a6a; } .em-pa .kn{ font-size:9.5px; color:#7a6338; }
.em-pa.hazir{ box-shadow:inset 0 0 0 2px var(--altin-1),0 0 18px color-mix(in srgb,var(--altin-1) 80%,transparent); animation:emPa .6s cubic-bezier(.2,1.2,.3,1) var(--d) both,emNabiz 1.6s ease-in-out 1s infinite; }
@keyframes emNabiz{ 50%{ box-shadow:inset 0 0 0 2px var(--altin-0),0 0 28px var(--altin-1) } }
.em-pa.al{ filter:saturate(.6) brightness(.85); } .em-pa.al .em-es::after{ content:"Alındı"; position:absolute; inset:36% -8px auto; font-size:9px; color:var(--yazi-1); background:color-mix(in srgb,var(--gece-0) 70%,transparent); text-align:center; }
.em-iz{ position:absolute; left:0; right:0; bottom:42px; height:40px; }
.em-iz svg{ width:100%; height:100%; overflow:visible; } .em-iz path{ fill:none; stroke:color-mix(in srgb,var(--altin-1) 70%,transparent); stroke-width:1.4; stroke-dasharray:2 6; stroke-linecap:round; }
.em-iz .tr{ position:absolute; top:-18px; width:44px; height:30px; animation:emTurna 3.6s ease-in-out infinite alternate; }
@keyframes emTurna{ from{ transform:translate(0,4px) rotate(-4deg) } to{ transform:translate(6px,-4px) rotate(3deg) } }
.em-soz{ position:absolute; left:0; right:0; bottom:0; font-size:11.5px; line-height:1.5; color:var(--altin-1); text-align:center; font-style:italic; }
/* sekiz gün */
.em-sg{ position:relative; height:580px; }
.em-sgk{ position:absolute; left:50%; top:280px; width:170px; height:170px; margin:-85px; border-radius:50%; background:var(--gece-1) center 22%/cover no-repeat; box-shadow:0 0 0 2px var(--altin-1),0 0 0 8px color-mix(in srgb,var(--altin-1) 15%,transparent),0 0 60px 10px color-mix(in srgb,var(--altin-1) 45%,transparent); }
.em-sgk::after{ content:""; position:absolute; inset:-30px; border-radius:50%; border:1px solid color-mix(in srgb,var(--altin-1) 35%,transparent); animation:emSpin 30s linear infinite; border-top-color:var(--altin-0); }
.em-sgd{ position:absolute; width:62px; padding:6px 4px; border:1px solid color-mix(in srgb,var(--altin-1) 55%,transparent); background:linear-gradient(180deg,rgba(40,30,12,.92),rgba(10,8,4,.95)); transform:translate(-50%,-50%) rotate(var(--r)); text-align:center; color:var(--altin-0); font:inherit; cursor:pointer;
  animation:emSgd .5s cubic-bezier(.2,1.2,.3,1) var(--d) both; }
@keyframes emSgd{ from{ opacity:0; transform:translate(-50%,-50%) rotate(var(--r)) scale(.4) } }
.em-sgd em{ display:block; font-style:normal; font-size:10px; color:var(--a2); margin-bottom:3px; }
.em-sgd .em-es{ width:38px; height:38px; }
.em-sgd.hazir{ box-shadow:0 0 16px color-mix(in srgb,var(--altin-1) 90%,transparent); border-color:var(--altin-0); }
.em-sgd.kil{ opacity:.55; }
.em-sgb{ position:absolute; left:0; top:10px; } .em-sgb .em-bas{ font-size:26px; }
.em-sga{ position:absolute; left:50%; top:372px; transform:translateX(-50%); text-align:center; white-space:nowrap; }
.em-sga b{ display:block; font-size:18px; color:var(--yazi-1); } .em-sga small{ font-size:11px; color:var(--a); }
/* ışık şöleni */
.em-tar{ display:flex; gap:6px; margin:10px 0; } .em-tar button{ flex:1; padding:6px 0; border:1px solid color-mix(in srgb,var(--altin-1) 50%,transparent); border-radius:999px; background:color-mix(in srgb,var(--gece-0) 40%,transparent); color:var(--altin-0); font:inherit; font-size:12px; cursor:pointer; }
.em-tar button[aria-pressed="true"]{ background:linear-gradient(180deg,var(--altin-0),var(--altin-2)); color:#2b1d05; font-weight:700; }
.em-sah{ position:relative; height:230px; margin:4px -12px 0; }
.em-sah .art{ position:absolute; left:8px; right:84px; top:0; bottom:0; background:center 30%/cover no-repeat;
  -webkit-mask:radial-gradient(70% 65% at 50% 50%,#000 55%,transparent 100%); mask:radial-gradient(70% 65% at 50% 50%,#000 55%,transparent 100%); }
.em-sah .ates{ position:absolute; left:20%; right:30%; bottom:0; height:60%; background:radial-gradient(60% 70% at 50% 100%,rgba(255,120,30,.5),transparent 70%); mix-blend-mode:screen; animation:emAtes 2.2s ease-in-out infinite alternate; }
@keyframes emAtes{ to{ opacity:.5; transform:scaleY(1.15) } }
.em-sir{ position:absolute; right:10px; top:0; bottom:0; display:flex; flex-direction:column; justify-content:space-between; }
.em-sir div{ display:flex; flex-direction:column; align-items:center; font-size:10px; color:var(--altin-0); } .em-sir .em-es{ width:40px; height:40px; }
.em-dk{ position:absolute; left:12px; top:6px; width:22px; padding:6px 0; writing-mode:vertical-rl; font-size:11px; font-weight:700; color:#2a1b03; background:linear-gradient(180deg,var(--altin-0),var(--altin-2)); text-align:center; }
.em-bil{ margin-top:10px; font-size:12px; line-height:1.6; color:var(--altin-1); } .em-bil h5{ margin:10px 0 4px; font-size:13px; color:var(--yazi-1); } .em-bil h5::before{ content:"❖ "; color:var(--a); } .em-bil b{ color:#ffb35a; font-weight:600; }
.em-sat{ display:flex; align-items:center; gap:8px; margin-top:8px; padding:6px 8px; background:linear-gradient(90deg,rgba(60,46,20,.85),rgba(20,15,8,.6)); border-left:2px solid var(--a); font-size:12px; }
.em-sat .em-es{ width:34px; height:34px; } .em-sat span{ flex:1; } .em-sat .kl{ display:flex; align-items:center; gap:3px; font-size:11px; color:var(--yazi-2); } .em-sat .kl svg{ width:12px; height:12px; }
.em-son{ margin-top:12px; padding:8px 12px; border-radius:999px; text-align:center; font-size:12.5px; color:var(--yazi-1); background:linear-gradient(90deg,rgba(40,60,110,.8),rgba(20,30,60,.8)); border:1px solid rgba(160,190,255,.5); }
/* takım ödülü: çember */
.em-tk{ position:relative; height:400px; margin-top:4px; }
.em-tk .cem{ position:absolute; left:50%; top:46%; width:250px; height:250px; margin:-125px; border-radius:50%; border:1px solid color-mix(in srgb,var(--altin-1) 35%,transparent); box-shadow:inset 0 0 40px color-mix(in srgb,var(--altin-1) 10%,transparent); }
.em-tk .cem::before{ content:""; position:absolute; inset:24px; border-radius:50%; border:1px dashed color-mix(in srgb,var(--altin-1) 30%,transparent); animation:emSpin 40s linear infinite; }
.em-tn{ position:absolute; transform:translate(-50%,-50%); display:flex; flex-direction:column; align-items:center; gap:4px; text-align:center; font-size:11px; color:var(--altin-0); }
.em-tn .em-od{ width:70px; height:70px; display:grid; place-items:center; border-radius:50%; background:radial-gradient(circle,#4a3517,var(--gece-1)); border:1.5px solid var(--altin-1); box-shadow:0 0 22px color-mix(in srgb,var(--altin-1) 50%,transparent); }
.em-tn .em-od svg{ width:44px; height:44px; } .em-tn.b .em-od{ width:56px; height:56px; } .em-tn.b .em-od svg{ width:34px; height:34px; }
.em-tn .ri{ order:-1; padding:1px 6px; white-space:nowrap; font-size:10px; color:#2a1b03; background:linear-gradient(180deg,var(--altin-0),var(--altin-2)); }
.em-tn .so{ display:grid; place-items:center; width:46px; height:46px; border-radius:50%; border:1px solid color-mix(in srgb,var(--fildisi-1) 40%,transparent); font:700 24px var(--serif); color:var(--yazi-1); background:color-mix(in srgb,var(--fildisi-1) 8%,transparent); cursor:pointer; }
.em-tn .so.hazir{ border-color:var(--altin-0); box-shadow:0 0 18px color-mix(in srgb,var(--altin-1) 90%,transparent); color:var(--altin-0); }
.em-tn .so.al{ background:var(--altin-1); color:#2a1b03; }
.em-tp{ text-align:center; font-size:12px; color:#cdbf9c; } .em-tp b{ color:var(--a2); }
.em-tbar{ height:4px; margin:6px 10% 12px; background:color-mix(in srgb,var(--fildisi-1) 12%,transparent); } .em-tbar i{ display:block; height:100%; background:linear-gradient(90deg,var(--altin-2),var(--altin-0)); box-shadow:0 0 8px var(--altin-1); }
/* puan dönüşümü */
.em-pd-u{ display:flex; align-items:center; justify-content:space-between; gap:8px; margin:6px 0 8px; font-size:13px; } .em-pd-u b{ color:var(--a2); }
.em-tab{ display:flex; margin-bottom:8px; } .em-tab button{ flex:1; padding:7px 0; border:1px solid rgba(160,190,230,.35); background:rgba(20,30,50,.5); color:var(--yazi-1); font:inherit; font-size:12px; cursor:pointer; }
.em-tab button[aria-pressed="true"]{ background:linear-gradient(180deg,#2f4a72,#1b2c48); color:var(--yazi-1); font-weight:700; }
.em-pk{ position:relative; margin-bottom:10px; padding:10px 10px 12px; border:1px solid rgba(160,190,230,.45); background:linear-gradient(180deg,rgba(28,40,62,.92),rgba(12,18,30,.95)); }
.em-pk h6{ margin:0 0 8px; font-size:12.5px; color:var(--yazi-1); } .em-pk h6::before{ content:"◆ "; color:var(--a); font-size:10px; }
.em-pk .ys{ position:absolute; right:8px; top:8px; width:20px; height:20px; border-radius:50%; border:0; background:#2f6fd0; color:var(--yazi-1); font:700 12px/20px inherit; text-align:center; cursor:pointer; }
.em-pn{ display:flex; align-items:center; justify-content:space-around; position:relative; }
.em-pn::before{ content:""; position:absolute; left:20%; right:20%; top:22px; height:1px; background:color-mix(in srgb,var(--fildisi-1) 35%,transparent); }
.em-pn div{ position:relative; display:flex; flex-direction:column; align-items:center; gap:3px; font-size:11px; color:var(--yazi-1); } .em-pn small{ font-size:10.5px; color:var(--altin-1); }
.em-pn .em-es{ width:44px; height:44px; background:#121a2a; border-radius:50%; } .em-pn .em-es::before{ clip-path:none; border-radius:50%; background:radial-gradient(circle,#2a3a58,#0e1626); border-color:color-mix(in srgb,var(--fildisi-1) 50%,transparent); }
.em-pk p{ margin:8px 0 0; font-size:11px; line-height:1.5; color:var(--yazi-2); }
.em-pk .em-btn{ margin-top:8px; }
.em-pen{ position:fixed; inset:0; z-index:80; display:grid; place-items:center; padding:20px; background:color-mix(in srgb,var(--gece-0) 55%,transparent); animation:emIn .2s both; }
.em-pen > div{ max-width:340px; padding:14px 14px 16px; border:1px solid rgba(160,190,230,.5); background:linear-gradient(180deg,#1f3150,#111b2e); box-shadow:0 20px 50px -10px var(--gece-0); font-size:12.5px; line-height:1.65; color:#dbe3f2; }
.em-pen h6{ margin:0 0 8px; font-size:14px; color:var(--yazi-1); } .em-pen b{ color:var(--altin-1); font-weight:600; }
/* kart vitrini */
.em-vt{ position:relative; min-height:600px; margin:0 -12px; overflow:hidden; background:radial-gradient(80% 60% at 40% 40%,color-mix(in srgb,var(--altin-1) 35%,transparent),transparent 70%); }
.em-vt .art{ position:absolute; left:0; right:0; top:0; height:520px; background:center 20%/cover no-repeat;
  -webkit-mask:linear-gradient(180deg,#000 70%,transparent),radial-gradient(90% 80% at 50% 40%,#000 60%,transparent); -webkit-mask-composite:source-in; mask:linear-gradient(180deg,#000 70%,transparent); }
.em-vt .em-dik{ position:absolute; left:10px; top:12px; font-size:44px; }
.em-vt .kal{ position:absolute; left:58px; top:18px; writing-mode:vertical-rl; font-size:11px; color:var(--yazi-1); text-shadow:0 1px 3px var(--gece-0); }
.em-vt .ets{ position:absolute; right:10px; top:12px; display:flex; flex-direction:column; gap:12px; }
.em-vt .ets div{ display:flex; flex-direction:column; align-items:center; gap:4px; padding:6px; background:color-mix(in srgb,var(--gece-0) 45%,transparent); border:1px solid color-mix(in srgb,var(--altin-1) 50%,transparent); font-size:10px; color:var(--yazi-1); }
.em-vt .ets em{ font-style:normal; padding:1px 8px; font-size:10px; color:#2a1b03; background:linear-gradient(180deg,var(--altin-0),var(--altin-2)); }
.em-vt .ad{ position:absolute; left:14px; bottom:76px; } .em-vt .ad b{ display:block; font-size:22px; color:var(--yazi-1); text-shadow:0 2px 8px var(--gece-0); } .em-vt .ad small{ color:var(--a2); font-size:12px; }
.em-vt .alt{ position:absolute; left:10px; right:10px; bottom:14px; display:flex; gap:8px; } .em-vt .alt .em-btn{ flex:1; padding:0 8px; font-size:12px; }
.em-yk{ padding:60px 0; text-align:center; color:var(--yazi-2); font-size:13px; }
html.em-kilit,html.em-kilit body{ overflow:hidden !important; }
@media (prefers-reduced-motion:reduce){ .em *,.em::before{ animation:none !important; } }
@keyframes emDisli{ to{ background-position:-60px calc(100% + 60px),calc(100% + 50px) calc(100% + 30px) } }
/* ---- Telefon: üç sütun yerine üstte sekmeler, altında kayan etkinlik çipleri, içerik tam genişlik ---- */
@media (max-width:700px){
  .em-gov{ flex-direction:column; }
  .em-ray{ flex-direction:row; width:auto; gap:6px; padding:2px 12px 8px; }
  .em-ray button{ flex:1; flex-direction:row; justify-content:center; gap:5px; width:auto; min-width:0; height:38px; padding:0 4px; border-radius:999px; border:1px solid color-mix(in srgb,var(--altin-1) 28%,transparent); font-size:12px; white-space:nowrap; }
  .em-ray button svg{ width:20px; height:20px; flex:none; }
  .em-ray .nk{ top:3px; right:6px; }
  .em-lis{ width:auto; display:flex; gap:8px; overflow-x:auto; overflow-y:hidden; padding:2px 12px 10px; border-right:0; border-bottom:1px solid color-mix(in srgb,var(--altin-1) 18%,transparent); scroll-snap-type:x proximity; -webkit-mask:linear-gradient(90deg,var(--gece-0) 88%,transparent); mask:linear-gradient(90deg,var(--gece-0) 88%,transparent); }
  .em-lis button{ flex:none; width:auto; padding:8px 14px; border:1px solid color-mix(in srgb,var(--altin-1) 30%,transparent); border-radius:999px; background:color-mix(in srgb,var(--gece-0) 35%,transparent); font-size:13px; white-space:nowrap; scroll-snap-align:start; }
  .em-lis button br{ display:none; }
  .em-lis button[aria-current="true"]{ background:linear-gradient(180deg,var(--altin-0),var(--altin-2)); border-color:var(--altin-0); color:#2b1d05; text-shadow:none; }
  .em-lis button[aria-current="true"]::before{ display:none; }
  .em-sy{ padding:12px 16px calc(24px + env(safe-area-inset-bottom,0px)); }
  .em-bas{ font-size:28px; }
  .em-sah{ height:260px; margin:6px 0 0; }
  .em-sat{ padding:10px 12px; font-size:13px; }
  .em-sat .em-btn.sm{ min-height:34px; padding:0 18px; }
}
`;
document.head.appendChild(css);

/* ---------- sayfalar ---------- */
const GRUP = [
  { id: 'yil', ad: 'Yıldönümü', ik: 'yil', sayfa: ['yildonumu', 'uzunyol', 'sekizgun'] },
  { id: 'yeni', ad: 'Yeni', ik: 'yeni', sayfa: ['vitrin', 'sekizgun'] },
  { id: 'etk', ad: 'Etkinlik', ik: 'etk', sayfa: ['isik', 'takim', 'donusum', 'uzunyol', 'vitrin'] },
  { id: 'oner', ad: 'Öneri', ik: 'oner', sayfa: ['donusum', 'takim'] }
];
const SAYFA = {
  yildonumu: { ad: 'Yıldönümü', ik: 'kup', ciz: yildonumu },
  uzunyol: { ad: 'Uzun Yol Türküsü', ik: 'yol', ciz: uzunyol },
  sekizgun: { ad: 'Sekiz Gün', ik: 'ay', ciz: sekizgun },
  isik: { ad: 'Işık Şöleni', ik: 'isik', ciz: isik },
  takim: { ad: 'Takımdan Kopma', ik: 'takim', ciz: takim },
  donusum: { ad: 'Puan Dönüşümü', ik: 'donus', ciz: donusum },
  vitrin: { ad: 'Kart Vitrini', ik: 'kart', ciz: vitrin }
};
function kalan() { const ms = Math.max(0, BITIS - Date.now()); const g = Math.floor(ms / 864e5), s = Math.floor(ms / 36e5) % 24, d = Math.floor(ms / 6e4) % 60; return `<b>${g}</b> gün <b>${s}</b> saat <b>${d}</b> dakika`; }
function hazirVar(id) {
  if (id === 'uzunyol') return S.g7.length < Math.min(7, girisSay());
  if (id === 'sekizgun') return S.g8.length < Math.min(8, girisSay());
  if (id === 'isik') return SOLE.some(g => g.ok() && !S.bag['sole-' + g.id + '-' + gun()]);
  if (id === 'takim') return TAKIM.some(e => takimPuan() >= e[0] && !S.takim[e[0] + '-' + hafta()]);
  if (id === 'vitrin') return S.vitrin.length < 2;
  return false;
}
const es = (ik, n, al) => `<span class="em-es${al ? ' al' : ''}">${IK[ik]}${n ? `<small>${n}</small>` : ''}</span>`;

let acik = null, grup = 'yil', sayfa = 'yildonumu', zaman = [];
function open(s) {
  if (acik) return;
  if (s && SAYFA[s]) { sayfa = s; grup = (GRUP.find(g => g.sayfa[0] === s) || GRUP.find(g => g.sayfa.includes(s))).id; }
  const el = document.createElement('div'); el.className = 'em'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Etkinlik Merkezi');
  el.innerHTML = `<div class="em-ust"><button class="em-geri" type="button" aria-label="Geri"><i></i></button><h2>Etkinlikler</h2><button class="em-kay" type="button">${IK.ara}Ödül kayıtları</button></div>
  <div class="em-gov"><nav class="em-ray" aria-label="Etkinlik türleri"></nav><nav class="em-lis" aria-label="Etkinlik listesi"></nav><div class="em-sy"></div></div>`;
  document.body.appendChild(el); acik = el; document.documentElement.classList.add('em-kilit');
  el.querySelector('.em-geri').addEventListener('click', kapat);
  el.querySelector('.em-kay').addEventListener('click', kayitlar);
  addEventListener('keydown', tus);
  ses('ac'); boya();
}
function kapat() { if (!acik) return; zaman.forEach(clearInterval); zaman = []; acik.remove(); acik = null; document.documentElement.classList.remove('em-kilit'); removeEventListener('keydown', tus); }
const tus = e => { if (e.key === 'Escape' && !document.querySelector('.od,.em-pen')) kapat(); };
function boya() {
  if (!acik) return;
  const ray = acik.querySelector('.em-ray'), lis = acik.querySelector('.em-lis');
  ray.innerHTML = GRUP.map(g => `<button type="button" data-g="${g.id}" aria-pressed="${g.id === grup}">${IK[g.ik]}<span>${g.ad}</span>${g.sayfa.some(hazirVar) ? '<i class="nk"></i>' : ''}</button>`).join('');
  const G = GRUP.find(g => g.id === grup);
  lis.innerHTML = G.sayfa.map(s => `<button type="button" data-s="${s}" aria-current="${s === sayfa}">${SAYFA[s].ad}${hazirVar(s) ? '<i class="nk"></i>' : ''}</button>`).join('');
  ray.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { grup = b.dataset.g; sayfa = GRUP.find(g => g.id === grup).sayfa[0]; ses('tik'); boya(); }));
  lis.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { sayfa = b.dataset.s; ses('tik'); boya(); }));
  const sy = acik.querySelector('.em-sy'); sy.scrollTop = 0;
  const sec = document.createElement('section'); sy.replaceChildren(sec);
  zaman.forEach(clearInterval); zaman = [];
  SAYFA[sayfa].ciz(sec);
}
const yenile = () => boya();
function git(s) { sayfa = s; if (!GRUP.find(g => g.id === grup).sayfa.includes(s)) grup = GRUP.find(g => g.sayfa.includes(s)).id; ses('tik'); boya(); }

/* Yıldönümü: dönen küp, çevresinde etkinlik bağlantıları */
function yildonumu(sec) {
  const L = [['uzunyol', '7 gün giriş ödülü'], ['sekizgun', 'Günlük hediye'], ['isik', 'Günlük görevler']], R = [['vitrin', '5★ kart vitrini'], ['takim', 'Haftalık ödül'], ['donusum', 'Puan kademeleri']];
  const bitti = id => !hazirVar(id);
  const bl = (a, i, sag) => `<button class="em-bl${bitti(a[0]) ? ' bitti' : ''}" data-s="${a[0]}" style="${sag ? 'right:0' : 'left:0'};top:${sag ? 362 + (i - 4) * 58 : 330 + i * 58}px">${sag ? '' : `<span class="rz">${IK[SAYFA[a[0]].ik]}</span>`}<span${sag ? ' style="text-align:right"' : ''}><em>${a[1]}</em><b>${SAYFA[a[0]].ad}</b></span>${sag ? `<span class="rz">${IK[SAYFA[a[0]].ik]}</span>` : ''}${bitti(a[0]) ? `<span class="ok">${IK.ok}</span>` : ''}</button>`;
  sec.innerHTML = `<div class="em-yd" style="min-height:${330 + 4 * 58 + 20}px"><div class="em-bas" style="font-size:24px">Birlikte<br>nice yıllara</div><div class="em-kal" style="position:static;writing-mode:horizontal-tb;margin-top:4px">Kalan süre: ${kalan()}</div>
    <div class="em-kw"><div class="em-pr"></div><div class="em-hal"></div><div class="em-kup">${'<i></i>'.repeat(6)}</div></div>
    ${L.map((a, i) => bl(a, i)).join('')}${R.map((a, i) => bl(a, i + 4, true)).join('')}
    <div class="em-rozet" style="top:0;bottom:auto"><i>1</i><span>1. yıl</span></div></div>`;
  sec.querySelectorAll('.em-bl').forEach(b => b.addEventListener('click', () => git(b.dataset.s)));
}

/* Uzun Yol Türküsü: 7 asılı parşömen */
const SAYI = ['Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi'];
const G7 = [[10, 'para'], [15, 'kristal'], [20, 'parsomen'], [25, 'kristal'], [30, 'yildiz'], [40, 'sandik'], [80, 'sandik']];
function uzunyol(sec) {
  const n = girisSay();
  sec.innerHTML = `<div class="em-uy"><div class="em-bas">Uzun Yol Türküsü</div><div class="em-kal">Kalan süre: ${kalan()}</div>
    <div class="em-par">${G7.map((o, i) => { const al = S.g7.includes(i), acik2 = n > i, hz = acik2 && !al; return `<button type="button" class="em-pa${al ? ' al' : ''}${hz ? ' hazir' : ''}" data-i="${i}" style="--d:${i * .07}s" ${hz ? '' : 'aria-disabled="true"'}>
      <span class="n">${SAYI[i]}</span><span class="t">${i + 1}. gün<br>${acik2 ? 'açık' : 'kilitli'}</span>${es(o[1], o[0])}
      ${acik2 ? `<span class="kn">${al ? 'Alındı' : 'Dokun, al'}</span>` : `<span class="kl">${IK.kilit}</span><span class="kn">Toplam ${i + 1} gün giriş</span>`}</button>`; }).join('')}</div>
    <div class="em-kal" style="text-align:center">Giriş yaptığın gün: <b>${Math.min(n, 7)}/7</b></div>
    <div class="em-iz"><svg viewBox="0 0 300 40" preserveAspectRatio="none"><path d="M0 30 C60 10 110 38 160 22 S260 6 300 18"/></svg>
      <svg class="tr" viewBox="0 0 44 30" style="left:${10 + Math.min(n, 7) / 7 * 70}%"><path d="M2 18c8-2 14-8 20-14-2 8-1 12 4 13 6 1 12-1 16-4-4 6-10 9-17 9l-6 6 1-6c-6 0-12-1-18-4Z" fill="#f4ead2" stroke="#8a6a2e" stroke-width=".8"/><circle cx="35" cy="14" r="1" fill="#c0392b"/></svg></div>
    <p class="em-soz">“Yol uzun olsa da yoldaşın varsa kısalır; her gün bir adım, sonunda hep birlikte.”</p></div>`;
  sec.querySelectorAll('.em-pa.hazir').forEach(b => b.addEventListener('click', () => { const i = Number(b.dataset.i); if (S.g7.includes(i)) return; S.g7.push(i); kaydet(); ver(G7[i][0], 'Uzun Yol: ' + (i + 1) + '. gün', G7[i][1], b.querySelector('.em-es')).then(yenile); }));
  sec.querySelectorAll('.em-pa:not(.hazir)').forEach(b => b.addEventListener('click', () => { if (!b.classList.contains('al')) { ses('hata'); tost('Bu gün henüz açılmadı.'); } }));
}

/* Sekiz Gün: ortada kart, çevresinde 8 günlük ödül */
const G8 = [[5, 'para'], [10, 'kristal'], [10, 'para'], [15, 'kristal'], [15, 'parsomen'], [20, 'yildiz'], [25, 'kristal'], [60, 'sandik']];
async function sekizgun(sec) {
  const n = girisSay();
  sec.innerHTML = `<div class="em-sg"><div class="em-sgb"><div class="em-bas">Sekiz Gün</div><div class="em-kal">Kalan süre: ${kalan()}</div></div>
    <div class="em-sgk" role="img" aria-label="Kart resmi"></div><div class="em-sga"><b>…</b><small></small></div>
    ${G8.map((o, i) => { const a = (i * 45 + 22.5) * Math.PI / 180; const x = 50 + Math.sin(a) * 39, y = 300 - Math.cos(a) * 200; const al = S.g8.includes(i), hz = n > i && !al;
      return `<button type="button" class="em-sgd${hz ? ' hazir' : ''}${n <= i ? ' kil' : ''}" data-i="${i}" style="left:${x}%;top:${y}px;--r:${(i % 2 ? 4 : -4)}deg;--d:${i * .06}s"><em>${i + 1}. gün</em>${es(o[1], o[0], al)}</button>`; }).join('')}</div>`;
  sec.querySelectorAll('.em-sgd').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.i); if (S.g8.includes(i)) return;
    if (n <= i) { ses('hata'); tost((i + 1) + '. gün için ' + (i + 1) + ' gün giriş yapmalısın.'); return; }
    S.g8.push(i); kaydet(); ver(G8[i][0], 'Sekiz Gün: ' + (i + 1) + '. gün', G8[i][1], b.querySelector('.em-es')).then(yenile);
  }));
  const L = await kartlar(); const k = L.filter(x => Number(x.nadirlik) === 5)[hash(hafta()) % Math.max(1, L.filter(x => Number(x.nadirlik) === 5).length)] || L[0];
  if (k && sec.isConnected) { resim(sec.querySelector('.em-sgk'), k); sec.querySelector('.em-sga b').textContent = k.ad; sec.querySelector('.em-sga small').textContent = k.rol || ''; }
}

/* Işık Şöleni: günlük şölen görevleri (kesin ödül, şans yok) */
const gorevSay = () => { try { const g = window.__lefGorev.S(); return g.d && g.d.t ? Object.keys(g.d.k || {}).length : 0; } catch (_) { return 0; } };
const SOLE = [
  { id: 'giris', ad: 'Bugün siteye giriş yap', p: 10, ik: 'kristal', ok: () => true, dur: () => '1/1' },
  { id: 'magaza', ad: 'Mağazayı ziyaret et', p: 10, ik: 'parsomen', ok: () => !!S.bag['isik-magaza-' + gun()], dur: () => (S.bag['isik-magaza-' + gun()] ? 1 : 0) + '/1' },
  { id: 'gorev', ad: 'Bugün 3 görev bitir', p: 30, ik: 'yildiz', ok: () => gorevSay() >= 3, dur: () => Math.min(3, gorevSay()) + '/3' },
  { id: 'hepsi', ad: 'Şölenin bütün görevlerini bitir', p: 60, ik: 'sandik', ok: () => ['giris', 'magaza', 'gorev'].every(x => S.bag['sole-' + x + '-' + gun()]), dur: () => ['giris', 'magaza', 'gorev'].filter(x => S.bag['sole-' + x + '-' + gun()]).length + '/3' }
];
async function isik(sec) {
  const ciz = () => {
    const bitti = SOLE.filter(g => S.bag['sole-' + g.id + '-' + gun()]).length;
    sec.innerHTML = `<div class="em-bas">Işık Şöleni</div><div class="em-kal">Bugün: <b>${tarih(gun())}</b> · yarın yeniden başlar</div>
      <div class="em-sah"><div class="art"></div><div class="ates"></div><div class="em-dk">Günün şöleni</div>
        <div class="em-sir">${SOLE.map(g => `<div>${es(g.ik, g.p, !!S.bag['sole-' + g.id + '-' + gun()])}+${g.p} puan</div>`).join('')}</div></div>
      <div class="em-tbar"><i style="width:${bitti / SOLE.length * 100}%"></i></div><p class="em-tp">Bugünkü şölen: <b>${bitti}/${SOLE.length}</b></p>
      ${SOLE.map(g => { const al = S.bag['sole-' + g.id + '-' + gun()]; return `<div class="em-sat">${es(g.ik)}<span>${g.ad}<br><small style="color:var(--yazi-2)">${g.dur()} · +${g.p} puan</small></span>${al ? '<span class="kl">Alındı</span>' : g.ok() ? `<button class="em-btn sm" data-s="${g.id}">Al</button>` : `<span class="kl">${IK.kilit}Bitmedi</span>`}</div>`; }).join('')}
      <div class="em-bil"><h5>Etkinlik kuralları</h5>Her gün yeni şölen görevleri açılır. Görevi bitir, <b>ödülünü kesin olarak al</b>. Şans ya da kura yoktur.</div>
      <div class="em-son">✦ Şölen her gün yeniden başlar, yarın yine gel</div>`;
    sec.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => {
      const g = SOLE.find(x => x.id === b.dataset.s); const k = 'sole-' + g.id + '-' + gun(); if (S.bag[k] || !g.ok()) return;
      S.bag[k] = 1; kaydet(); ver(g.p, 'Işık Şöleni: ' + g.ad, g.ik).then(() => { ciz(); resimKoy(); boyaLis(); });
    }));
  };
  let K = null;
  const resimKoy = () => { const a = sec.querySelector('.art'); if (a && K) resim(a, K); };
  ciz();
  const L = await kartlar(); const B = L.filter(x => Number(x.nadirlik) >= 4); K = B[hash(gun()) % Math.max(1, B.length)] || L[0]; resimKoy();
}
function boyaLis() { if (!acik) return; acik.querySelectorAll('.em-lis button').forEach(b => { const v = hazirVar(b.dataset.s); const nk = b.querySelector('.nk'); if (v && !nk) b.insertAdjacentHTML('beforeend', '<i class="nk"></i>'); if (!v && nk) nk.remove(); }); }

/* Takımdan Kopma: haftalık takım puanıyla açılan kesin ödüller */
function takimPuan() {
  try { const g = window.__lefGorev && window.__lefGorev.S(); const w = g && g.w && g.w.t ? g.w.n : {}; const gs = S.gunler.filter(d => d >= hafta()).length; return Math.min(1200, gs * 150 + Object.values(w || {}).reduce((a, b) => a + b, 0) * 40); } catch (_) { return 0; }
}
const TAKIM = [[250, 10, 'kristal'], [500, 20, 'yildiz'], [1000, 50, 'sandik']];
function takim(sec) {
  const p = takimPuan(), h = hafta();
  const yer = [[24, 66], [76, 66], [50, 14]];
  sec.innerHTML = `<div class="em-bas">Takımdan Kopma</div><div class="em-kal">Bu haftaki takım puanın: <b>${p}</b></div>
    <div class="em-tk"><div class="cem"></div>
      ${TAKIM.map((e, i) => { const al = S.takim[e[0] + '-' + h], hz = p >= e[0] && !al; return `<div class="em-tn${i < 2 ? ' b' : ''}" style="left:${yer[i][0]}%;top:${yer[i][1]}%"><span class="ri">${e[0]} puan</span>
        <button type="button" class="em-od${hz ? ' hazir' : ''}" data-e="${e[0]}" aria-label="${e[0]} takım puanı ödülü" style="cursor:pointer;${hz ? 'box-shadow:0 0 26px var(--altin-1);border-color:var(--altin-0)' : al ? 'opacity:.55' : ''}">${IK[e[2]]}</button>
        <span>+${e[1]} puan<br>${al ? 'Alındı' : hz ? 'Dokun, al' : (e[0] - p) + ' puan kaldı'}</span></div>`; }).join('')}</div>
    <div class="em-tbar"><i style="width:${Math.min(100, p / 10)}%"></i></div>
    <p class="em-tp">Her giriş günü <b>150</b>, her görev <b>40</b> takım puanı verir. Puan yetince ödül kesin açılır; her pazartesi sıfırlanır.</p>`;
  sec.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => {
    const e = TAKIM.find(x => x[0] === Number(b.dataset.e)); if (S.takim[e[0] + '-' + h]) return;
    if (p < e[0]) { ses('hata'); tost(e[0] + ' takım puanına ulaşınca açılır.'); return; }
    S.takim[e[0] + '-' + h] = 1; kaydet(); ver(e[1], 'Takım ödülü: ' + e[0] + ' puan', e[2]).then(yenile);
  }));
}

/* Puan Dönüşümü */
const KADEME = [[1000, 10, 'para'], [5000, 30, 'kristal'], [15000, 60, 'yildiz'], [30000, 120, 'sandik'], [50000, 250, 'sandik']];
function toplamPuan() { try { const g = window.__lefGorev && window.__lefGorev.S(); return Math.max(Number(g && g.pts) || 0, Number(g && g.best) || 0); } catch (_) { return 0; } }
function donusum(sec) {
  const p = toplamPuan(), k = n => n >= 1000 ? (n / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' B' : String(n);
  let tab = 'kademe';
  const ciz = () => {
    sec.innerHTML = `<div class="em-bas" style="font-size:40px;opacity:.85">Puan</div>
      <div class="em-pd-u"><span>Sezon puanı ilerlemesi</span><b>${k(Math.min(p, 50000))} / 50 B</b></div>
      <div class="em-tab"><button type="button" data-t="kademe" aria-pressed="${tab === 'kademe'}">Kademe ödülleri</button><button type="button" data-t="diger" aria-pressed="${tab === 'diger'}">Diğer açıklamalar</button></div>
      ${tab === 'kademe' ? KADEME.map((x, i) => { const al = S.donus.includes(i), hz = p >= x[0] && !al; return `<div class="em-pk"><h6>${i + 1}. kademe · ${k(x[0])} puan</h6><button class="ys" type="button" data-y="${i}" aria-label="Açıklama">?</button>
        <div class="em-pn"><div>${es('para')}<span>Puan</span><small>${k(Math.min(p, x[0]))}/${k(x[0])}</small></div><div>${es(x[2], '', al)}<span>Ödül</span><small>+${x[1]} puan</small></div></div>
        <p>${k(x[0])} puana ulaşınca bu kademenin ödülü açılır.</p>${hz ? `<button class="em-btn sm" data-a="${i}">Ödülü al</button>` : ''}</div>`; }).join('')
      : `<div class="em-pk"><h6>Puan nasıl toplanır?</h6><p>Günlük giriş, görevler, oyunlar ve etkinlikler puan verir. Burada sezon boyunca kazandığın puan sayılır; harcadıkların düşülmez.</p></div><div class="em-pk"><h6>Sezon</h6><p>Sezon ${tarih(gun()).split(' ')[1]} ayında başladı ve etkinlik bitince sona erer. Alınmayan kademe ödülleri sezon sonunda kaybolur.</p></div>`}
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px"><span class="em-kal">Şu anki puanın: <b>${k(p)}</b></span><button class="em-btn sm" data-m>Ödülleri değiştir</button></div>`;
    sec.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; ses('tik'); ciz(); }));
    sec.querySelectorAll('[data-y]').forEach(b => b.addEventListener('click', () => pencere(Number(b.dataset.y))));
    sec.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { const i = Number(b.dataset.a); if (S.donus.includes(i)) return; S.donus.push(i); kaydet(); ver(KADEME[i][1], 'Puan dönüşümü: ' + (i + 1) + '. kademe', KADEME[i][2], b.closest('.em-pk').querySelector('.em-pn div:last-child .em-es')).then(yenile); }));
    sec.querySelector('[data-m]').addEventListener('click', () => { kapat(); location.hash = 'magaza'; });
  };
  const pencere = i => {
    const x = KADEME[i], d = document.createElement('div'); d.className = 'em-pen';
    d.innerHTML = `<div role="dialog" aria-label="Açıklama"><h6>${i + 1}. kademe</h6>1. Sezon boyunca kazandığın puan <b>${k(x[0])}</b> olunca bu kademe açılır.<br>2. Ödül: <b>+${x[1]} puan</b>, bir kez alınır.<br>3. Kademeler sırayla değil, puanın yettikçe açılır.</div>`;
    d.addEventListener('click', () => d.remove()); acik.appendChild(d); ses('ac');
  };
  ciz();
}

/* Kart vitrini */
async function vitrin(sec) {
  const V = [[15, 'parsomen', 'Kartı tanı'], [25, 'sandik', '3 gün giriş']];
  sec.innerHTML = `<div class="em-vt"><div class="art"></div><div class="em-dik">Efsane geldi</div><div class="kal">Kalan süre: ${kalan().replace(/<\/?b>/g, '')}</div>
    <div class="ets">${V.map((v, i) => { const al = S.vitrin.includes(i), ok = i === 0 || girisSay() >= 3; return `<div>${es(v[1], v[0], al)}<span>${v[2]}</span>${al ? '<em style="opacity:.6">Alındı</em>' : ok ? `<em role="button" tabindex="0" data-v="${i}">Dokun, al</em>` : `<em style="opacity:.6">${girisSay()}/3 gün</em>`}</div>`; }).join('')}</div>
    <div class="ad"><b>…</b><small></small></div>
    <div class="alt"><button class="em-btn" data-k>Kartlarıma git</button><button class="em-btn" data-c>Yıldız Çekilişi</button></div></div>`;
  sec.querySelectorAll('[data-v]').forEach(b => { const f = () => { const i = Number(b.dataset.v); if (S.vitrin.includes(i)) return; S.vitrin.push(i); kaydet(); ver(V[i][0], 'Kart Vitrini: ' + (i + 1), V[i][1], b.parentNode.querySelector('.em-es')).then(yenile); }; b.addEventListener('click', f); b.addEventListener('keydown', e => { if (e.key === 'Enter') f(); }); });
  sec.querySelector('[data-k]').addEventListener('click', () => { kapat(); location.hash = 'magaza'; });
  sec.querySelector('[data-c]').addEventListener('click', () => { kapat(); location.hash = 'magaza'; });
  const L = await kartlar(); const B = L.filter(x => Number(x.nadirlik) === 5); const k = B[(hash(hafta()) + 3) % Math.max(1, B.length)] || L[0];
  if (k && sec.isConnected) { resim(sec.querySelector('.art'), k); sec.querySelector('.ad b').textContent = k.ad; sec.querySelector('.ad small').textContent = '★★★★★ · ' + (k.rol || ''); }
}

/* ödül kayıtları */
function kayitlar() {
  const L = [];
  S.g7.forEach(i => L.push('Uzun Yol: ' + SAYI[i] + '. gün · +' + G7[i][0]));
  S.g8.forEach(i => L.push('Sekiz Gün: ' + (i + 1) + '. gün · +' + G8[i][0]));
  S.donus.forEach(i => L.push('Puan dönüşümü: ' + (i + 1) + '. kademe · +' + KADEME[i][1]));
  S.vitrin.forEach(() => L.push('Kart Vitrini'));
  Object.keys(S.bag).filter(k => /^sole-/.test(k)).forEach(k => { const g = SOLE.find(x => k.startsWith('sole-' + x.id + '-')); if (g) L.push('Işık Şöleni: ' + g.ad + ' · +' + g.p); });
  Object.keys(S.takim).forEach(k => { const e = TAKIM.find(x => k.startsWith(x[0] + '-')); if (e) L.push('Takım ödülü: ' + e[0] + ' · +' + e[1]); });
  const d = document.createElement('div'); d.className = 'em-pen';
  d.innerHTML = `<div role="dialog" aria-label="Ödül kayıtları"><h6>Ödül kayıtları</h6>${L.length ? L.map(esc).join('<br>') : 'Henüz ödül almadın.'}</div>`;
  d.addEventListener('click', () => d.remove()); acik.appendChild(d); ses('ac');
}
function tost(m) { try { window.__lefGorev && window.__lefGorev.toast ? window.__lefGorev.toast(m) : alert(m); } catch (_) {} }

addEventListener('hashchange', () => { if (location.hash === '#magaza') { S.bag['isik-magaza-' + gun()] = 1; kaydet(); } });
supabase.auth.getSession().then(r => { const u = r && r.data && r.data.session && r.data.session.user; if (u && S.uid !== u.id) { S.uid = u.id; kaydet(); } }).catch(() => {});
window.__lefEtkMerkez = { open, close: kapat };

// Keşfet kutusu
function kutu() {
  const g = document.querySelector('#v-kesfet .x-grid'); if (!g || g.querySelector('[data-f="etk-merkez"]')) return;
  const b = document.createElement('button'); b.className = 'x-tile-hub'; b.dataset.f = 'etk-merkez';
  b.innerHTML = '<b>✧</b><span>Etkinlik Merkezi</span><small>Giriş ödülleri, şölen görevleri, takım ödülleri ve daha fazlası</small>';
  b.addEventListener('click', ev => { ev.stopPropagation(); open(); }, true);
  g.prepend(b);
}
const ex = document.getElementById('v-kesfet');
if (ex && Date.now() < BITIS) { kutu(); new MutationObserver(kutu).observe(ex, { childList: true, subtree: true }); }
