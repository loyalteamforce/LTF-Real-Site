/* ============================================================
   LİDERLİK TABLOSU: Genel / Haftalık / Sınıflar
   - Veri sunucu fonksiyonlarından gelir (liderlik-kurulum.sql):
     leaderboard_overall, leaderboard_weekly, leaderboard_classes, leaderboard_me
   - Tasarım: ütte podyum (ilk 3), altında sayfalı sıralama listesi ve puan çubukları,
     sınıflarda renkli çubuklu tablo. Sıralama listesi 10'ar kişilik sayfalara bölünür.
   - Sınıflar sekmesinde bir sınıfa dokununca "Classroom of the Elite" tarzı SINIF EKRANI açılır:
     sınıf puanı, genel yetenek (OAA) radar grafiği ve öğrenci listesi; öğrenciye dokununca
     Akademik / Fiziksel / Uyum / Sosyal Katkı notları (A+ ... E) görünür.
   - Ana Sayfa'da kartın sağındaki #pcSide alanına önizleme kartı koyar; ona ya da
     Keşfet > "Sıralama" kutusuna basunca tam tablo açılır.
   - puan-karti.js tarafından yüklenir (dynamic import), ayrı script satırı gerekmez.
   ============================================================ */
import { supabase } from './config.js';

const $ = (s, r = document) => r.querySelector(s);
const fmt = n => Number(n || 0).toLocaleString('tr-TR');
const A = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const AVBASE = supabase.supabaseUrl + '/storage/v1/object/public/';
const nameOf = u => u.display_name || u.username || 'Üye';
const initial = u => nameOf(u).trim().charAt(0).toLocaleUpperCase('tr') || '?';
const avatar0 = (u, cls) => u.avatar_url && u.avatar_url.indexOf(AVBASE) === 0
  ? `<img class="lb-av ${cls || ''}" src="${A(u.avatar_url)}" alt="" loading="lazy">`
  : `<span class="lb-av lb-ph ${cls || ''}" aria-hidden="true">${A(initial(u))}</span>`;
const avatar = (u, cls) => { const id = u.user_id || u.id; return id ? `<span class="ak-w" data-akid="${A(id)}">${avatar0(u, cls)}</span>` : avatar0(u, cls); };
const nameHtml = u => {
  const c = /^#[0-9a-f]{3,8}$/i.test(u.name_color || '') ? u.name_color : '';
  return `<span class="lb-nm"${c && c.toLowerCase() !== '#ffffff' ? ` style="color:${c}"` : ''}>${A(nameOf(u))}</span>`;
};
const PALETTE = ['#4E79A7', '#F28E2B', '#59A14F', '#B07AA1', '#76B7B2', '#E15759', '#EDC948', '#FF9DA7', '#9C755F', '#BAB0AC'];
const classColor = c => PALETTE[(String(c || '?').toUpperCase().charCodeAt(0) || 0) % PALETTE.length];
const PAGE = 10;
const SVG_CHEV = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

/* ---------- OAA (Overall Ability Assessment) notları: 0-100 puan -> A+ ... E ---------- */
const ABIL = [['academic', 'Akademik Yetenek', 'AKADEMİK'], ['physical', 'Fiziksel Yetenek', 'FİZİKSEL'], ['adaptability', 'Uyum Yeteneği', 'UYUM'], ['social', 'Sosyal Katkı', 'SOSYAL']];
const GCOL = { A: '#7ee2a8', B: '#8ab4ff', C: '#ffd86b', D: '#ff9a6b', E: '#ff7a7a' };
function grade(v) {
  v = Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
  const L = v >= 80 ? 'A' : v >= 60 ? 'B' : v >= 40 ? 'C' : v >= 20 ? 'D' : 'E', start = { A: 80, B: 60, C: 40, D: 20, E: 0 }[L], pos = v - start;
  return { v, L, t: L + (L !== 'E' ? (pos >= 14 ? '+' : pos < 6 ? '-' : '') : ''), c: GCOL[L] };
}
const gChip = (v, none) => none ? '<span class="lc-g lc-gn">&ndash;</span>' : `<span class="lc-g" style="--g:${grade(v).c}">${grade(v).t}</span>`;

let uid = null;
try { const s = await supabase.auth.getSession(); uid = s.data.session && s.data.session.user.id; } catch (_) {}
if (uid) init();

function init() {
  /* ---------- stil ---------- */
  const css = document.createElement('style');
  css.textContent = `
/* --- Ana Sayfa önizleme kartı --- */
.pc-side{ align-self:stretch; display:flex; }
.lb-mini{ flex:1; min-width:0; display:flex; flex-direction:column; gap:10px; padding:12px; text-align:left; border-radius:18px; color:var(--yazi-1); font:inherit; cursor:pointer;
  background:linear-gradient(145deg,color-mix(in srgb,var(--fildisi-1) 8%,transparent),color-mix(in srgb,var(--fildisi-1) 2.5%,transparent)); border:1px solid color-mix(in srgb,var(--fildisi-1) 12%,transparent); box-shadow:inset 0 1px 0 color-mix(in srgb,var(--fildisi-1) 8%,transparent); transition:border-color .2s,transform .2s; }
.lb-mini:hover{ border-color:color-mix(in srgb,var(--fildisi-1) 26%,transparent); }
.lb-mini:active{ transform:scale(.985); }
.lb-mini:focus-visible,.lb-tab:focus-visible,.lb-retry:focus-visible,.lb-pb:focus-visible,.lb-go:focus-visible,.lb-x:focus-visible,.lb-cls:focus-visible,.lc-back:focus-visible,.lc-sh:focus-visible{ outline:2px solid color-mix(in srgb,var(--fildisi-1) 70%,transparent); outline-offset:2px; }
.lb-mh{ display:flex; align-items:center; justify-content:space-between; font-size:10px; font-weight:600; letter-spacing:.22em; color:var(--yazi-2); }
.lb-mh svg{ width:14px; height:14px; }
.lb-ml{ list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:10px; }
.lb-ml li{ min-width:0; }
.lb-m1{ display:flex; align-items:center; gap:6px; min-width:0; font-size:12px; }
.lb-m1 .lb-nm{ flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.lb-m2{ display:flex; align-items:center; gap:8px; margin-top:5px; padding-left:24px; }
.lb-m2 .lb-track{ flex:1; height:5px; }
.lb-m2 b{ font-size:11px; font-weight:600; color:var(--yazi-1); font-variant-numeric:tabular-nums; }
.lb-dot{ flex:none; display:grid; place-items:center; width:18px; height:18px; border-radius:50%; font-size:10px; font-weight:700; color:var(--murekkep-1); background:var(--yazi-2); font-variant-numeric:tabular-nums; }
.lb-dot.r1{ background:var(--altin-2); } .lb-dot.r2{ background:var(--yazi-2); } .lb-dot.r3{ background:#b0763c; }
.lb-mf{ margin-top:auto; padding-top:9px; border-top:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent); font-size:11px; color:var(--yazi-2); }
.lb-mf b{ color:var(--yazi-1); font-weight:600; }
.lb-skl{ display:block; height:12px; border-radius:6px; background:color-mix(in srgb,var(--fildisi-1) 7%,transparent); }

/* --- Ortak parçalar --- */
.lb-av{ flex:none; width:34px; height:34px; border-radius:50%; object-fit:cover; background:var(--gece-3); }
.lb-ph{ display:grid; place-items:center; font-size:14px; font-weight:600; color:var(--yazi-1); }
.lb-track{ display:block; height:8px; border-radius:4px; background:color-mix(in srgb,var(--fildisi-1) 7%,transparent); overflow:hidden; }
.lb-fill{ display:block; height:100%; width:var(--w,0%); border-radius:4px; background:var(--bg,linear-gradient(90deg,var(--murekkep-2),var(--fildisi-1))); transform-origin:left center; animation:lbGrow .8s cubic-bezier(.22,1,.36,1) both; animation-delay:var(--d,0ms); }
@keyframes lbGrow{ from{ transform:scaleX(0); } }
@keyframes lbRise{ from{ transform:scaleY(0); } }

/* --- Tam tablo (açılır panel) --- */
.lb-sheet .st-card{ position:relative; width:min(100%,720px); height:min(92dvh,780px); display:flex; flex-direction:column; padding:0; overflow:hidden; }
@media (min-width:900px){ .lb-sheet .st-card{ padding:0; } }
.lb-hd{ display:flex; align-items:flex-start; justify-content:space-between; gap:12px; padding:18px 20px 12px; }
.lb-hd b{ display:block; font-size:19px; font-weight:650; letter-spacing:.01em; }
.lb-sub{ display:block; margin-top:3px; font-size:12.5px; color:var(--yazi-2); }
.lb-x{ flex:none; width:34px; height:34px; border:0; border-radius:50%; background:color-mix(in srgb,var(--fildisi-1) 8%,transparent); color:var(--yazi-1); font-size:20px; line-height:1; cursor:pointer; }
.lb-tabs{ display:grid; grid-template-columns:repeat(3,1fr); gap:4px; padding:4px; margin:0 20px 10px; border-radius:14px; background:color-mix(in srgb,var(--fildisi-1) 6%,transparent); }
.lb-tab{ height:36px; border:0; border-radius:10px; background:transparent; color:var(--yazi-2); font:inherit; font-size:13px; cursor:pointer; transition:background .2s,color .2s; }
.lb-tab[aria-selected="true"]{ background:color-mix(in srgb,var(--fildisi-1) 14%,transparent); color:var(--yazi-1); font-weight:600; }
.lb-note{ margin:0 22px 10px; font-size:12px; line-height:1.5; color:var(--yazi-2); min-height:18px; }
.lb-note b{ color:var(--yazi-1); font-weight:600; }
.lb-body{ flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:0 20px 14px; }

.lb-podium{ display:grid; grid-template-columns:1fr 1.12fr 1fr; gap:10px; align-items:end; margin:6px 0 18px; }
.lb-pod{ display:flex; flex-direction:column; align-items:center; text-align:center; min-width:0; }
.lb-pod.p1{ --c:var(--altin-2); --cs:color-mix(in srgb,var(--altin-2) 34%,transparent); } .lb-pod.p2{ --c:var(--yazi-2); --cs:rgba(192,196,204,.26); } .lb-pod.p3{ --c:#b0763c; --cs:rgba(176,118,60,.3); }
.lb-pod.empty{ visibility:hidden; }
.lb-pod .lb-av{ width:48px; height:48px; box-shadow:0 0 0 2px var(--c),0 8px 18px -8px var(--c); }
.lb-pod.p1 .lb-av{ width:62px; height:62px; }
.lb-pod .lb-nm{ margin-top:9px; max-width:100%; font-size:13px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.lb-pod .lb-pts{ margin:2px 0 9px; font-size:12px; color:var(--yazi-1); font-variant-numeric:tabular-nums; }
.lb-pil{ width:100%; display:grid; place-items:center; border-radius:12px 12px 3px 3px; border:1px solid var(--cs); border-bottom:0; background:linear-gradient(180deg,var(--cs),color-mix(in srgb,var(--fildisi-1) 2%,transparent)); transform-origin:bottom center; animation:lbRise .7s cubic-bezier(.22,1,.36,1) both; }
.lb-pod.p1 .lb-pil{ height:86px; } .lb-pod.p2 .lb-pil{ height:64px; animation-delay:.08s; } .lb-pod.p3 .lb-pil{ height:46px; animation-delay:.16s; }
.lb-pil b{ font-size:22px; font-weight:700; color:var(--c); font-variant-numeric:tabular-nums; }
.lb-pod.me .lb-nm{ text-decoration:underline; text-underline-offset:3px; }

.lb-list{ border:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent); border-radius:16px; overflow:hidden; background:color-mix(in srgb,var(--fildisi-1) 2%,transparent); }
.lb-th,.lb-row{ display:grid; grid-template-columns:34px minmax(0,1.15fr) minmax(70px,1fr) 78px; grid-template-areas:"rk who bar pts"; align-items:center; column-gap:12px; padding:0 14px; }
.lb-th{ height:34px; font-size:10.5px; font-weight:600; letter-spacing:.12em; text-transform:uppercase; color:var(--yazi-2); border-bottom:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent); background:color-mix(in srgb,var(--fildisi-1) 3%,transparent); }
.lb-th span:last-child{ text-align:right; }
.lb-row{ min-height:52px; border-bottom:1px solid color-mix(in srgb,var(--fildisi-1) 5%,transparent); transition:background-color .15s,opacity .25s; }
.lb-row:last-child{ border-bottom:0; }
@media (hover:hover){ .lb-list:hover .lb-row:not(:hover){ opacity:.5; } .lb-row:hover{ background:color-mix(in srgb,var(--fildisi-1) 5%,transparent); } }
.lb-row.me{ background:color-mix(in srgb,var(--fildisi-1) 10%,transparent); box-shadow:inset 3px 0 0 var(--fildisi-1); }
.lb-row[data-uid],.lb-pod[data-uid]{ cursor:pointer; -webkit-tap-highlight-color:transparent; }
.lb-row[data-uid]:active{ background:color-mix(in srgb,var(--fildisi-1) 8%,transparent); }
.lb-pod[data-uid]{ border-radius:14px; transition:transform .2s cubic-bezier(.3,1.4,.5,1); }
.lb-pod[data-uid]:active{ transform:scale(.96); }
.lb-row[data-uid]:focus-visible,.lb-pod[data-uid]:focus-visible,.lc-pf:focus-visible{ outline:2px solid color-mix(in srgb,var(--fildisi-1) 70%,transparent); outline-offset:-2px; }
.lc-pf{ display:block; margin:10px 0 2px auto; padding:7px 14px; border-radius:999px; border:1px solid color-mix(in srgb,var(--fildisi-1) 20%,transparent); background:color-mix(in srgb,var(--fildisi-1) 6%,transparent); color:var(--yazi-1); font:inherit; font-size:12px; font-weight:600; cursor:pointer; }
.lc-pf:hover{ background:color-mix(in srgb,var(--fildisi-1) 12%,transparent); }
.lb-rk{ grid-area:rk; font-size:13px; font-weight:600; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.lb-row.t1 .lb-rk{ color:var(--altin-2); } .lb-row.t2 .lb-rk{ color:var(--yazi-2); } .lb-row.t3 .lb-rk{ color:#c98a4b; }
.lb-who{ grid-area:who; min-width:0; display:flex; align-items:center; gap:9px; }
.lb-who .lb-nm{ min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:14px; font-weight:500; }
.lb-cl{ flex:none; padding:1px 7px; border-radius:999px; font-size:10px; color:var(--yazi-2); border:1px solid color-mix(in srgb,var(--fildisi-1) 16%,transparent); }
.lb-barw{ grid-area:bar; min-width:0; }
.lb-row.t1 .lb-fill{ --bg:linear-gradient(90deg,#8a6d1a,var(--altin-2)); } .lb-row.t2 .lb-fill{ --bg:linear-gradient(90deg,var(--murekkep-2),var(--yazi-2)); } .lb-row.t3 .lb-fill{ --bg:linear-gradient(90deg,#7a4f26,#b0763c); }
.lb-v{ grid-area:pts; text-align:right; font-size:14px; font-weight:600; font-variant-numeric:tabular-nums; }
.lb-v small{ font-weight:400; font-size:11px; color:var(--yazi-2); margin-left:3px; }
.lb-pager{ display:flex; align-items:center; justify-content:center; gap:14px; margin:14px 0 2px; font-size:12.5px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.lb-pb{ display:grid; place-items:center; width:34px; height:34px; border-radius:10px; border:1px solid color-mix(in srgb,var(--fildisi-1) 16%,transparent); background:color-mix(in srgb,var(--fildisi-1) 5%,transparent); color:var(--yazi-1); cursor:pointer; }
.lb-pb svg{ width:16px; height:16px; }
.lb-pb:disabled{ opacity:.35; cursor:default; }

.lb-ch{ display:grid; grid-template-columns:42px minmax(0,1fr) 84px; column-gap:12px; padding:0 14px 8px; font-size:10.5px; font-weight:600; letter-spacing:.12em; text-transform:uppercase; color:var(--yazi-2); }
.lb-ch span:last-child{ text-align:right; }
.lb-cls{ display:grid; grid-template-columns:42px minmax(0,1fr) 84px; align-items:center; column-gap:12px; padding:12px 14px; margin-bottom:8px; border-radius:16px; background:color-mix(in srgb,var(--fildisi-1) 3.5%,transparent); border:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent); cursor:pointer; transition:border-color .2s,background-color .2s,transform .15s; }
@media (hover:hover){ .lb-cls:hover{ border-color:color-mix(in srgb,var(--c) 70%,transparent); background:color-mix(in srgb,var(--fildisi-1) 6%,transparent); } }
.lb-cls:active{ transform:scale(.99); }
.lb-cls.me{ border-color:color-mix(in srgb,var(--fildisi-1) 40%,transparent); background:color-mix(in srgb,var(--fildisi-1) 9%,transparent); }
.lb-cb{ background:color-mix(in srgb,var(--fildisi-1) 8%,transparent); display:grid; place-items:center; width:42px; height:42px; border-radius:12px; font-size:18px; font-weight:700; color:var(--yazi-1); background:color-mix(in srgb,var(--c) 30%,var(--gece-2)); border:1px solid color-mix(in srgb,var(--c) 60%,transparent); box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fildisi-1) 4%,transparent); }
.lb-cm{ min-width:0; }
.lb-ct{ font-size:13.5px; font-weight:600; }
.lb-ct small{ margin-left:6px; font-size:11px; font-weight:400; color:var(--yazi-2); }
.lb-cls .lb-track{ margin:7px 0 6px; }
.lb-cls .lb-fill{ --bg:var(--c); }
.lb-cs{ display:flex; gap:12px; font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.lb-ctot{ text-align:right; font-size:15px; font-weight:650; font-variant-numeric:tabular-nums; }
.lb-ctot small{ display:block; margin-top:2px; font-size:11px; font-weight:400; color:var(--yazi-2); }

.lb-me{ flex:none; display:flex; align-items:center; justify-content:space-between; gap:10px; margin:0; padding:12px 20px calc(12px + env(safe-area-inset-bottom)); font-size:13px; color:var(--yazi-1); background:rgba(14,14,16,.96); border-top:1px solid color-mix(in srgb,var(--fildisi-1) 10%,transparent); }
.lb-me b{ color:var(--yazi-1); font-weight:600; }
.lb-me[hidden]{ display:none; }
.lb-go{ flex:none; height:32px; padding:0 14px; border-radius:999px; border:1px solid color-mix(in srgb,var(--fildisi-1) 22%,transparent); background:transparent; color:var(--yazi-1); font:inherit; font-size:12.5px; cursor:pointer; }
.lb-empty{ padding:34px 8px; text-align:center; color:var(--yazi-2); font-size:14px; line-height:1.6; }
.lb-retry{ margin-top:10px; height:36px; padding:0 18px; border-radius:999px; border:1px solid color-mix(in srgb,var(--fildisi-1) 22%,transparent); background:transparent; color:var(--yazi-1); font:inherit; font-size:13px; cursor:pointer; }
.lb-sk{ height:52px; margin-bottom:6px; border-radius:14px; background:linear-gradient(90deg,color-mix(in srgb,var(--fildisi-1) 4%,transparent),color-mix(in srgb,var(--fildisi-1) 9%,transparent),color-mix(in srgb,var(--fildisi-1) 4%,transparent)); background-size:200% 100%; animation:lbSh 1.3s linear infinite; }
@keyframes lbSh{ from{ background-position:200% 0 } to{ background-position:-200% 0 } }

/* --- SINIF EKRANI (Classroom of the Elite tarzı) --- */
.lb-cote{ position:absolute; inset:0; z-index:6; display:flex; flex-direction:column; color:var(--yazi-1); animation:lcIn .35s cubic-bezier(.2,.9,.3,1) both;
  background:radial-gradient(120% 55% at 50% -8%,color-mix(in srgb,var(--c) 30%,transparent),transparent 62%),repeating-linear-gradient(0deg,color-mix(in srgb,var(--fildisi-1) 2.2%,transparent) 0 1px,transparent 1px 4px),var(--gece-0); }
.lb-cote[hidden]{ display:none; }
@keyframes lcIn{ from{ opacity:0; transform:translateY(18px) scale(.985); } }
.lc-top{ flex:none; display:flex; align-items:center; gap:12px; padding:14px 18px 8px; }
.lc-back{ display:grid; place-items:center; width:34px; height:34px; border:1px solid color-mix(in srgb,var(--fildisi-1) 18%,transparent); border-radius:50%; background:color-mix(in srgb,var(--fildisi-1) 6%,transparent); color:var(--yazi-1); cursor:pointer; }
.lc-back svg{ width:16px; height:16px; }
.lc-kick{ font-size:10px; font-weight:600; letter-spacing:.28em; color:var(--yazi-2); }
.lc-scroll{ flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:4px 20px 22px; }
.lc-hero{ display:flex; align-items:center; gap:16px; margin:6px 0 16px; padding-bottom:16px; border-bottom:1px solid color-mix(in srgb,var(--fildisi-1) 10%,transparent); }
.lc-big{ flex:none; display:grid; place-items:center; width:76px; height:76px; border-radius:18px; font-size:44px; font-weight:800; line-height:1; color:var(--yazi-1); background:color-mix(in srgb,var(--c) 38%,var(--gece-1)); border:1px solid color-mix(in srgb,var(--c) 75%,transparent); box-shadow:0 0 34px -8px var(--c),inset 0 0 0 1px color-mix(in srgb,var(--fildisi-1) 5%,transparent); }
.lc-title{ font-size:24px; font-weight:700; letter-spacing:.02em; }
.lc-rl{ margin-top:3px; font-size:13px; color:var(--yazi-2); }
.lc-rl b{ color:var(--yazi-1); font-weight:600; }
.lc-stats{ display:grid; grid-template-columns:repeat(2,1fr); gap:8px; margin-bottom:18px; }
.lc-stat{ padding:11px 12px; border-radius:14px; background:color-mix(in srgb,var(--fildisi-1) 4%,transparent); border:1px solid color-mix(in srgb,var(--fildisi-1) 9%,transparent); }
.lc-stat span{ display:block; font-size:10px; font-weight:600; letter-spacing:.14em; text-transform:uppercase; color:var(--yazi-2); }
.lc-stat b{ display:block; margin-top:4px; font-size:19px; font-weight:700; font-variant-numeric:tabular-nums; }
.lc-sec{ margin:0 0 10px; font-size:10.5px; font-weight:600; letter-spacing:.24em; color:var(--yazi-2); }
.lc-oaa{ display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:12px; align-items:center; margin-bottom:20px; padding:12px; border-radius:18px; background:color-mix(in srgb,var(--fildisi-1) 3.5%,transparent); border:1px solid color-mix(in srgb,var(--fildisi-1) 9%,transparent); }
.lc-rad{ width:100%; display:block; }
.lc-rad .rg{ fill:none; stroke:color-mix(in srgb,var(--fildisi-1) 12%,transparent); stroke-width:.8; }
.lc-rad .ra{ stroke:color-mix(in srgb,var(--fildisi-1) 16%,transparent); stroke-width:.8; }
.lc-rad .rp{ fill:color-mix(in srgb,var(--c) 30%,transparent); stroke:var(--c); stroke-width:1.8; stroke-linejoin:round; transform-origin:100px 100px; animation:lcPop .8s cubic-bezier(.2,1.2,.3,1) both; }
.lc-rad text{ font:600 8px system-ui,sans-serif; letter-spacing:.08em; fill:var(--yazi-2); }
@keyframes lcPop{ from{ transform:scale(.05); opacity:0; } }
.lc-ov{ text-align:center; }
.lc-ov small{ display:block; font-size:10px; font-weight:600; letter-spacing:.18em; color:var(--yazi-2); }
.lc-ov .lc-gb{ display:block; margin:6px 0 8px; font-size:56px; font-weight:800; line-height:1; color:var(--g,var(--murekkep-2)); text-shadow:0 0 28px color-mix(in srgb,var(--g,var(--murekkep-2)) 55%,transparent); }
.lc-ov .lc-av{ display:grid; gap:4px; text-align:left; font-size:11px; color:var(--yazi-2); }
.lc-ov .lc-av div{ display:flex; justify-content:space-between; gap:8px; }
.lc-ov .lc-av b{ font-weight:700; color:var(--g); }
.lc-g{ flex:none; display:inline-grid; place-items:center; min-width:30px; height:24px; padding:0 6px; border-radius:7px; font-size:12px; font-weight:800; letter-spacing:.02em; color:var(--g); background:color-mix(in srgb,var(--g) 16%,transparent); border:1px solid color-mix(in srgb,var(--g) 55%,transparent); }
.lc-gn{ --g:var(--murekkep-2); }
.lc-list{ border:1px solid color-mix(in srgb,var(--fildisi-1) 9%,transparent); border-radius:16px; overflow:hidden; background:color-mix(in srgb,var(--fildisi-1) 2%,transparent); }
.lc-st{ border-bottom:1px solid color-mix(in srgb,var(--fildisi-1) 6%,transparent); }
.lc-st:last-child{ border-bottom:0; }
.lc-st.me{ background:color-mix(in srgb,var(--fildisi-1) 8%,transparent); box-shadow:inset 3px 0 0 var(--fildisi-1); }
.lc-sh{ width:100%; display:grid; grid-template-columns:24px 34px minmax(0,1fr) auto auto; align-items:center; gap:10px; padding:10px 14px; border:0; background:transparent; color:inherit; font:inherit; text-align:left; cursor:pointer; }
@media (hover:hover){ .lc-sh:hover{ background:color-mix(in srgb,var(--fildisi-1) 4%,transparent); } }
.lc-n{ font-size:12px; font-weight:600; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.lc-sh .lb-nm{ min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:14px; font-weight:500; }
.lc-p{ font-size:13px; font-weight:600; font-variant-numeric:tabular-nums; }
.lc-p small{ font-weight:400; font-size:10.5px; color:var(--yazi-2); margin-left:2px; }
.lc-sd{ display:grid; grid-template-rows:0fr; transition:grid-template-rows .3s cubic-bezier(.2,.9,.3,1); }
.lc-st.open .lc-sd{ grid-template-rows:1fr; }
.lc-sdi{ overflow:hidden; min-height:0; }
.lc-sdp{ padding:2px 14px 14px 48px; display:grid; gap:9px; }
.lc-ab{ display:grid; grid-template-columns:104px minmax(0,1fr) 30px 28px; align-items:center; gap:10px; font-size:12px; color:var(--yazi-2); }
.lc-ab .lb-fill{ --bg:var(--g); }
.lc-ab b{ font-size:12px; font-weight:800; color:var(--g); text-align:center; }
.lc-ab em{ font-style:normal; text-align:right; font-variant-numeric:tabular-nums; color:var(--yazi-2); }
.lc-none{ padding:2px 14px 14px 48px; font-size:12px; color:var(--yazi-2); }

@media (max-width:560px){
  .lb-hd{ padding:16px 16px 10px; } .lb-tabs{ margin:0 16px 10px; } .lb-note{ margin:0 18px 10px; } .lb-body{ padding:0 16px 12px; } .lb-me{ padding-left:16px; padding-right:16px; }
  .lb-th{ display:none; }
  .lb-row{ grid-template-columns:30px minmax(0,1fr) auto; grid-template-areas:"rk who pts" ". bar bar"; row-gap:7px; padding:10px 12px; }
  .lb-cls,.lb-ch{ grid-template-columns:40px minmax(0,1fr) 74px; }
  .lb-podium{ gap:6px; margin-bottom:14px; }
  .lb-pod .lb-av{ width:40px; height:40px; } .lb-pod.p1 .lb-av{ width:50px; height:50px; }
  .lb-pod.p1 .lb-pil{ height:62px; } .lb-pod.p2 .lb-pil{ height:46px; } .lb-pod.p3 .lb-pil{ height:34px; } .lb-pil b{ font-size:18px; }
  .lc-scroll{ padding:4px 16px 20px; } .lc-top{ padding:12px 16px 6px; }
  .lc-oaa{ grid-template-columns:1fr; } .lc-big{ width:64px; height:64px; font-size:36px; } .lc-title{ font-size:21px; }
  .lc-sh{ grid-template-columns:22px 32px minmax(0,1fr) auto; } .lc-sh .lc-p{ display:none; }
  .lc-sdp,.lc-none{ padding-left:14px; } .lc-ab{ grid-template-columns:88px minmax(0,1fr) 28px 26px; gap:8px; }
}
@media (prefers-reduced-motion:reduce){ .lb-sk{ animation:none } .lb-fill,.lb-pil,.lc-rad .rp{ animation:none } .lb-tab,.lb-row,.lb-mini,.lb-cls,.lc-sd{ transition:none } .lb-cote{ animation:none } }
`;
  document.head.appendChild(css);

  /* ---------- veri ---------- */
  const TTL = 30000, cache = {};
  let myClass = null;
  async function rpc(name, args) {
    const { data, error } = await supabase.rpc(name, args || {});
    if (error) throw error;
    return data || [];
  }
  const FN = { overall: ['leaderboard_overall', { p_limit: 50 }], overall100: ['leaderboard_overall', { p_limit: 100 }], weekly: ['leaderboard_weekly', { p_limit: 50 }], classes: ['leaderboard_classes', {}], me: ['leaderboard_me', {}] };
  async function load(key, force) {
    const c = cache[key];
    if (!force && c && Date.now() - c.t < TTL) return c.d;
    const d = await rpc(FN[key][0], FN[key][1]);
    cache[key] = { t: Date.now(), d };
    return d;
  }
  const myRow = async force => { const d = await load('me', force); return d[0] || {}; };
  (async () => { try { const { data } = await supabase.from('profiles').select('class').eq('id', uid).maybeSingle(); myClass = data && data.class; } catch (_) {} })();

  /* ---------- hafta (Pazartesi 00:00, Europe/Istanbul = UTC+3) ---------- */
  function untilReset() {
    const ist = new Date(Date.now() + 3 * 3600e3), dow = ist.getUTCDay();
    const add = (8 - dow) % 7 || 7;
    const reset = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + add) - 3 * 3600e3;
    const m = Math.max(0, Math.round((reset - Date.now()) / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
    return d > 0 ? `${d} gün ${h} saat` : h > 0 ? `${h} saat ${mm} dk` : `${mm} dk`;
  }
  function weekRange() {
    const ist = new Date(Date.now() + 3 * 3600e3), back = (ist.getUTCDay() + 6) % 7;
    const mon = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() - back), sun = mon + 6 * 86400e3;
    const f = t => new Date(t).toLocaleDateString('tr-TR', { timeZone: 'UTC', day: 'numeric', month: 'short' });
    return `${f(mon)} – ${f(sun)}`;
  }

  /* ---------- panel ---------- */
  const sheet = document.createElement('div');
  sheet.className = 'st lb-sheet'; sheet.setAttribute('aria-hidden', 'true');
  sheet.innerHTML = `<div class="st-card" role="dialog" aria-modal="true" aria-labelledby="lbT">
    <div class="lb-hd"><div><b id="lbT">Liderlik Tablosu</b><span class="lb-sub" id="lbSub"></span></div><button type="button" class="lb-x" id="lbX" aria-label="Kapat">&times;</button></div>
    <div class="lb-tabs" role="tablist" aria-label="Tablo türü">
      <button type="button" class="lb-tab" role="tab" data-t="overall" aria-selected="true">Genel</button>
      <button type="button" class="lb-tab" role="tab" data-t="weekly" aria-selected="false">Haftalık</button>
      <button type="button" class="lb-tab" role="tab" data-t="classes" aria-selected="false">Sınıflar</button>
    </div>
    <p class="lb-note" id="lbN"></p>
    <div class="lb-body" id="lbB" role="tabpanel" aria-live="polite"></div>
    <div class="lb-me" id="lbM" hidden></div>
  </div>`;
  document.body.appendChild(sheet);
  const cote = document.createElement('div');
  cote.className = 'lb-cote'; cote.hidden = true; cote.setAttribute('role', 'region'); cote.setAttribute('aria-label', 'Sınıf ekranı');
  $('.st-card', sheet).appendChild(cote);
  const B = () => $('#lbB', sheet);
  let tab = 'overall', tok = 0, ctok = 0, lastFocus = null, rowsNow = [], clsRows = [], page = 0, maxPts = 1;

  const closeCote = () => { ctok++; cote.hidden = true; cote.innerHTML = ''; };
  const close = () => { closeCote(); sheet.classList.remove('on'); sheet.setAttribute('aria-hidden', 'true'); if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (_) {} } };
  $('#lbX', sheet).addEventListener('click', close);
  sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet.classList.contains('on')) { if (!cote.hidden) closeCote(); else close(); } });
  sheet.querySelector('.lb-tabs').addEventListener('click', e => { const b = e.target.closest('.lb-tab'); if (b) show(b.dataset.t); });
  sheet.querySelector('.lb-tabs').addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const order = ['overall', 'weekly', 'classes'], i = order.indexOf(tab);
    const n = order[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3]; show(n); $('.lb-tab[data-t="' + n + '"]', sheet).focus();
  });

  const NOTES = {
    overall: () => 'Cüzdan bakiyesine göre sıralanır.',
    weekly: () => `Pazartesi 00:00'da sıfırlanır, kalan süre: <b>${A(untilReset())}</b>. Yalnızca kazanılan puanlar sayılır.`,
    classes: () => 'Sınıfın puanı, üyelerinin cüzdan toplamıdır. <b>Ayrıntılı sınıf ekranı için bir sınıfa dokun.</b>'
  };
  const SUB = {
    overall: n => `Tüm zamanlar${n ? ' · ' + fmt(n) + ' üye' : ''}`,
    weekly: n => `${weekRange()}${n ? ' · ' + fmt(n) + ' üye' : ''}`,
    classes: n => `${n ? fmt(n) + ' sınıf' : 'Sınıf sıralaması'}`
  };

  const skeleton = () => '<div class="lb-sk"></div>'.repeat(6);
  const empty = (msg, retry) => `<div class="lb-empty">${msg}${retry ? '<br><button type="button" class="lb-retry">Tekrar dene</button>' : ''}</div>`;

  function podium(rows) {
    const slot = (r, pos) => r
      ? `<div class="lb-pod p${pos}${r.user_id === uid ? ' me' : ''}" data-uid="${A(r.user_id)}" role="button" tabindex="0" aria-label="${A(nameOf(r))} profilini aç">${avatar(r)}${nameHtml(r)}<span class="lb-pts">${fmt(r.points)} pt</span><div class="lb-pil"><b>${fmt(r.rank)}</b></div></div>`
      : `<div class="lb-pod p${pos} empty"></div>`;
    return `<div class="lb-podium">${slot(rows[1], 2)}${slot(rows[0], 1)}${slot(rows[2], 3)}</div>`;
  }
  function rowHTML(r, i) {
    const w = Math.max(2, Math.round(Number(r.points) / maxPts * 100));
    return `<div class="lb-row${r.user_id === uid ? ' me' : ''}${r.rank <= 3 ? ' t' + r.rank : ''}" data-uid="${A(r.user_id)}" role="button" tabindex="0" aria-label="${A(nameOf(r))} profilini aç"><span class="lb-rk">${fmt(r.rank)}</span><span class="lb-who">${avatar(r)}${nameHtml(r)}${r.class ? `<span class="lb-cl">${A(r.class)}</span>` : ''}</span><span class="lb-barw"><span class="lb-track"><i class="lb-fill" style="--w:${w}%;--d:${i * 35}ms"></i></span></span><span class="lb-v">${fmt(r.points)}<small>pt</small></span></div>`;
  }
  function drawList() {
    const pages = Math.ceil(rowsNow.length / PAGE), start = page * PAGE, slice = rowsNow.slice(start, start + PAGE);
    $('#lbList', sheet).innerHTML = `<div class="lb-th" aria-hidden="true"><span>Sıra</span><span>Üye</span><span></span><span>Puan</span></div>` + slice.map(rowHTML).join('');
    const pg = $('#lbPg', sheet);
    pg.innerHTML = pages > 1
      ? `<button type="button" class="lb-pb" data-d="-1" aria-label="Önceki sayfa"${page === 0 ? ' disabled' : ''}>${SVG_CHEV('m15 6-6 6 6 6')}</button><span>${fmt(start + 1)}–${fmt(start + slice.length)} / ${fmt(rowsNow.length)}</span><button type="button" class="lb-pb" data-d="1" aria-label="Sonraki sayfa"${page >= pages - 1 ? ' disabled' : ''}>${SVG_CHEV('m9 6 6 6-6 6')}</button>`
      : '';
  }
  function classes(rows) {
    const max = Math.max(1, ...rows.map(r => Number(r.total)));
    return '<div class="lb-ch" aria-hidden="true"><span>Sınıf</span><span>Dağılım</span><span>Toplam</span></div>' + rows.map((r, i) => {
      const c = classColor(r.class);
      return `<div class="lb-cls${r.class === myClass ? ' me' : ''}" style="--c:${c}" role="button" tabindex="0" data-cls="${A(r.class)}" aria-label="Sınıf ${A(r.class)} ekranını aç"><span class="lb-cb">${A(r.class)}</span><div class="lb-cm"><div class="lb-ct">${fmt(r.rank)}. sıra${r.class === myClass ? '<small>Senin sınıfın</small>' : ''}</div><span class="lb-track"><i class="lb-fill" style="--w:${Math.max(2, Math.round(Number(r.total) / max * 100))}%;--d:${i * 60}ms"></i></span><div class="lb-cs"><span>${fmt(r.members)} üye</span><span>Ort. ${fmt(r.average)} pt</span></div></div><div class="lb-ctot">${fmt(r.total)}<small>pt</small></div></div>`;
    }).join('');
  }
  function meBar(t, me) {
    const el = $('#lbM', sheet);
    if (t === 'classes') { el.hidden = true; return; }
    const r = t === 'overall' ? me.overall_rank : me.weekly_rank, p = t === 'overall' ? me.overall_points : me.weekly_points;
    const inList = rowsNow.some(x => x.user_id === uid);
    el.hidden = false;
    el.innerHTML = r
      ? `<span>Senin sıran <b>#${fmt(r)}</b> · <b>${fmt(p)}</b> pt</span>${inList ? '<button type="button" class="lb-go">Sırama git</button>' : ''}`
      : `<span>${t === 'weekly' ? 'Bu hafta henüz puan kazanmadın.' : 'Henüz sıralamada değilsin.'}</span>`;
  }
  // liste sayfaları, "Sırama git", tekrar dene
  // bir üyeye dokununca tabloyu kapatıp profilini aç (app.html 'lef-open-profile')
  function openProfile(id) {
    if (!id) return;
    closeCote(); sheet.classList.remove('on'); sheet.setAttribute('aria-hidden', 'true');
    window.dispatchEvent(new CustomEvent('lef-open-profile', { detail: { id } }));
  }
  sheet.addEventListener('click', e => {
    const pf = e.target.closest('[data-uid]');
    if (pf && !e.target.closest('.lb-go,.lb-pb')) { openProfile(pf.dataset.uid); return; }
    const pb = e.target.closest('.lb-pb');
    if (pb && !pb.disabled) { page = Math.max(0, Math.min(Math.ceil(rowsNow.length / PAGE) - 1, page + Number(pb.dataset.d))); drawList(); return; }
    if (e.target.closest('.lb-go')) {
      const i = rowsNow.findIndex(x => x.user_id === uid); if (i < 0) return;
      page = Math.floor(i / PAGE); drawList();
      const me = $('.lb-row.me', sheet); if (me) me.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    const cl = e.target.closest('.lb-cls[data-cls]');
    if (cl) openCote(cl.dataset.cls, cl);
  });
  sheet.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const pf = e.target.closest && e.target.closest('.lb-row[data-uid],.lb-pod[data-uid]');
    if (pf && e.target === pf) { e.preventDefault(); openProfile(pf.dataset.uid); return; }
    const cl = e.target.closest && e.target.closest('.lb-cls[data-cls]');
    if (cl && e.target === cl) { e.preventDefault(); openCote(cl.dataset.cls, cl); }
  });

  /* ---------- SINIF EKRANI ---------- */
  function radar(av) {
    const cx = 100, cy = 100, R = 64, ang = [-90, 0, 90, 180].map(d => d * Math.PI / 180);
    const pt = (i, f) => [cx + Math.cos(ang[i]) * R * f, cy + Math.sin(ang[i]) * R * f].map(v => v.toFixed(1)).join(',');
    const ring = f => ABIL.map((_, i) => pt(i, f)).join(' ');
    const poly = ABIL.map((a, i) => pt(i, Math.max(.03, Math.min(1, av[a[0]] / 100)))).join(' ');
    const lab = ABIL.map((a, i) => {
      const [x, y] = pt(i, 1.2).split(',').map(Number), anc = i === 1 ? 'start' : i === 3 ? 'end' : 'middle';
      return `<text x="${x}" y="${i === 0 ? y : i === 2 ? y + 7 : y + 3}" text-anchor="${anc}">${a[2]}</text>`;
    }).join('');
    const axes = ABIL.map((_, i) => `<line class="ra" x1="${cx}" y1="${cy}" x2="${pt(i, 1).split(',')[0]}" y2="${pt(i, 1).split(',')[1]}"/>`).join('');
    return `<svg class="lc-rad" viewBox="-10 0 220 200" role="img" aria-label="Sınıf yetenek grafiği">${[.25, .5, .75, 1].map(f => `<polygon class="rg" points="${ring(f)}"/>`).join('')}${axes}<polygon class="rp" points="${poly}"/>${lab}</svg>`;
  }
  function studentHTML(p, i) {
    const sum = ABIL.reduce((s, a) => s + (Number(p[a[0]]) || 0), 0), none = sum === 0, ov = sum / 4;
    const detail = none
      ? '<div class="lc-none">Henüz yetenek değerlendirmesi yapılmadı.</div>'
      : `<div class="lc-sdp">${ABIL.map((a, k) => { const g = grade(p[a[0]]); return `<div class="lc-ab" style="--g:${g.c}"><span>${a[1]}</span><span class="lb-track"><i class="lb-fill" style="--w:${Math.max(2, g.v)}%;--d:${k * 70}ms"></i></span><b>${g.t}</b><em>${g.v}</em></div>`; }).join('')}</div>`;
    return `<div class="lc-st${p.id === uid ? ' me' : ''}"><button type="button" class="lc-sh" aria-expanded="false"><span class="lc-n">${i + 1}</span>${avatar(p)}${nameHtml(p)}${gChip(ov, none)}<span class="lc-p">${fmt(p.points)}<small>pt</small></span></button><div class="lc-sd"><div class="lc-sdi">${detail}<button type="button" class="lc-pf" data-uid="${A(p.id)}">Profili aç</button></div></div></div>`;
  }
  function coteBody(st) {
    const n = st.length || 1, av = {};
    ABIL.forEach(a => { av[a[0]] = st.reduce((s, p) => s + (Number(p[a[0]]) || 0), 0) / n; });
    const tot = ABIL.reduce((s, a) => s + av[a[0]], 0), none = tot === 0, og = grade(tot / 4);
    const avList = ABIL.map(a => { const g = grade(av[a[0]]); return `<div style="--g:${g.c}"><span>${a[1]}</span><b>${none ? '–' : g.t}</b></div>`; }).join('');
    return `<h3 class="lc-sec">GENEL YETENEK DEĞERLENDİRMESİ (OAA)</h3>
      <div class="lc-oaa">${radar(av)}<div class="lc-ov" style="--g:${none ? 'var(--murekkep-2)' : og.c}"><small>SINIF GENEL NOTU</small><span class="lc-gb">${none ? '–' : og.t}</span><div class="lc-av">${avList}</div></div></div>
      <h3 class="lc-sec">ÖĞRENCİLER · ${fmt(st.length)}</h3>
      ${st.length ? `<div class="lc-list">${st.map(studentHTML).join('')}</div>` : empty('Bu sınıfta henüz öğrenci yok.')}`;
  }
  async function openCote(c, from) {
    const row = clsRows.find(r => r.class === c); if (!row) return;
    const my = ++ctok, color = classColor(c);
    cote.style.setProperty('--c', color);
    cote.hidden = false;
    cote.innerHTML = `<div class="lc-top"><button type="button" class="lc-back" aria-label="Sınıflara dön">${SVG_CHEV('m15 6-6 6 6 6')}</button><span class="lc-kick">SINIF DEĞERLENDİRME EKRANI</span></div>
      <div class="lc-scroll"><div class="lc-hero"><div class="lc-big">${A(c)}</div><div><div class="lc-title">Sınıf ${A(c)}</div><div class="lc-rl">Sıralamada <b>#${fmt(row.rank)}</b>${c === myClass ? ' · Senin sınıfın' : ''}</div></div></div>
      <div class="lc-stats"><div class="lc-stat"><span>Sınıf puanı (CP)</span><b id="lcCp">…</b></div><div class="lc-stat"><span>Aylık özel puan (PP)</span><b id="lcPp">…</b></div><div class="lc-stat"><span>Öğrenci</span><b>${fmt(row.members)}</b></div><div class="lc-stat"><span>Toplam cüzdan</span><b>${fmt(row.total)}</b></div></div>
      <div id="lcDyn">${skeleton()}</div></div>`;
    $('.lc-back', cote).addEventListener('click', () => { closeCote(); if (from && from.isConnected) { try { from.focus(); } catch (_) {} } });
    $('.lc-back', cote).focus();
    const dyn = () => $('#lcDyn', cote);
    try {
      const [ps, ov] = await Promise.all([
        // yetenek sütunları doğrudan okunamaz; sınıf ekranı verisi class_screen() sunucu fonksiyonundan gelir (sinif-ekrani-kurulum.sql)
        supabase.rpc('class_screen', { p_class: c }).then(r => { if (r.error || !r.data) throw r.error || new Error('veri yok'); return r.data; }),
        load('overall100')
      ]);
      if (my !== ctok || !dyn()) return;
      const pts = {}; ov.forEach(o => { pts[o.user_id] = Number(o.points); });
      const cp = Number(ps.cp) || 0, cpEl = $('#lcCp', cote), ppEl = $('#lcPp', cote);
      if (cpEl) cpEl.textContent = fmt(cp); if (ppEl) ppEl.textContent = fmt(cp * 100);   // COTE: her öğrenciye ayda CP × 100 özel puan
      const st = (ps.students || []).map(p => Object.assign({}, p, { points: pts[p.id] || 0 })).sort((a, b) => b.points - a.points || nameOf(a).localeCompare(nameOf(b), 'tr'));
      dyn().innerHTML = coteBody(st);
    } catch (_) {
      if (my !== ctok || !dyn()) return;
      dyn().innerHTML = empty('Sınıf ekranı şu an yüklenemedi.', true);
      const rb = $('.lb-retry', cote); if (rb) rb.onclick = () => openCote(c, from);
    }
  }
  cote.addEventListener('click', e => {
    const h = e.target.closest('.lc-sh'); if (!h) return;
    const st = h.parentElement, on = st.classList.toggle('open'); h.setAttribute('aria-expanded', on ? 'true' : 'false');
  });

  async function show(t, force) {
    tab = t; const my = ++tok; page = 0; rowsNow = []; closeCote();
    sheet.querySelectorAll('.lb-tab').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t ? 'true' : 'false'));
    $('#lbN', sheet).innerHTML = NOTES[t]();
    $('#lbSub', sheet).textContent = SUB[t](0);
    $('#lbM', sheet).hidden = true;
    B().innerHTML = skeleton(); B().scrollTop = 0;
    try {
      const [rows, me] = await Promise.all([load(t, force), t === 'classes' ? Promise.resolve({}) : myRow(force)]);
      if (my !== tok) return;
      $('#lbSub', sheet).textContent = SUB[t](rows.length);
      if (t === 'classes') { clsRows = rows; B().innerHTML = rows.length ? classes(rows) : empty('Henüz sınıf bilgisi yok.'); }
      else if (!rows.length) B().innerHTML = empty(t === 'weekly' ? 'Bu hafta henüz puan kazanan yok.<br>İlk sen ol!' : 'Henüz kimse puan toplamadı.<br>İlk sen ol!');
      else {
        rowsNow = rows; maxPts = Math.max(1, ...rows.map(r => Number(r.points)));
        B().innerHTML = podium(rows.slice(0, 3)) + '<div class="lb-list" id="lbList"></div><div class="lb-pager" id="lbPg"></div>';
        drawList();
      }
      meBar(t, me);
    } catch (_) {
      if (my !== tok) return;
      B().innerHTML = empty('Liderlik tablosu şu an yüklenemedi.', true);
      const rb = $('.lb-retry', sheet); if (rb) rb.onclick = () => show(t, true);
    }
  }
  function open(t) {
    lastFocus = document.activeElement;
    sheet.classList.add('on'); sheet.setAttribute('aria-hidden', 'false');
    show(t || 'overall', true);
    $('#lbX', sheet).focus();
  }
  window.__lefLeaderboard = { open };

  /* ---------- Ana Sayfa önizleme kartı (#pcSide) ---------- */
  const mini = { top: null, me: null, err: false };
  function miniHTML() {
    const top = mini.top;
    const body = top === null
      ? (mini.err ? '<li style="color:var(--yazi-2);font-size:12px">Yüklenemedi</li>' : '<li><span class="lb-skl"></span></li>'.repeat(3))
      : top.length
        ? (() => {
            const max = Math.max(1, Number(top[0].points));
            return top.slice(0, 3).map((r, i) => `<li><div class="lb-m1"><span class="lb-dot r${i + 1}">${i + 1}</span>${nameHtml(r)}</div><div class="lb-m2"><span class="lb-track"><i class="lb-fill" style="--w:${Math.max(4, Math.round(Number(r.points) / max * 100))}%;--d:${i * 90}ms"></i></span><b>${fmt(r.points)}</b></div></li>`).join('');
          })()
        : '<li style="color:var(--yazi-2);font-size:12px">Henüz kimse yok</li>';
    const rk = mini.me && mini.me.overall_rank;
    const foot = mini.me ? (rk ? `Senin sıran <b>#${fmt(rk)}</b>` : 'Tümünü gör') : '&nbsp;';
    return `<span class="lb-mh">LİDERLİK${SVG_CHEV('m9 6 6 6-6 6')}</span><ol class="lb-ml">${body}</ol><span class="lb-mf">${foot}</span>`;
  }
  function paintMini() {
    const side = $('#pcSide'); if (!side) return;
    let b = side.querySelector('.lb-mini');
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'lb-mini'; b.setAttribute('aria-label', 'Liderlik tablosunu aç');
      b.addEventListener('click', () => open('overall')); side.appendChild(b);
    }
    b.innerHTML = miniHTML();
  }
  async function refreshMini(force) {
    try {
      const [top, me] = await Promise.all([load('overall', force), myRow(force)]);
      mini.top = top; mini.me = me; mini.err = false;
    } catch (_) { if (mini.top === null) mini.err = true; }
    paintMini();
  }
  const home = $('#v-ana-sayfa');
  if (home) new MutationObserver(() => { const s = $('#pcSide'); if (s && !s.querySelector('.lb-mini')) paintMini(); }).observe(home, { childList: true, subtree: true });
  paintMini(); refreshMini();

  let dt = 0;
  window.addEventListener('lef-wallet', () => { clearTimeout(dt); dt = setTimeout(() => { delete cache.overall; delete cache.overall100; delete cache.weekly; delete cache.me; refreshMini(true); }, 1500); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshMini(); });
  setInterval(() => { if (!document.hidden) refreshMini(); }, 120000);

  /* ---------- Keşfet > Sıralama kutusunu bu tabloya yönlendir ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#v-kesfet [data-f="rank"]');
    if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault();
    open('overall');
  }, true);
}
