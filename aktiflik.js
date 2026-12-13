/* ============================================================
   AKTİFLİK: çevrimiçi olanların avatarında yeşil nokta
   - Açıkken dakikada bir aktif_ping() (sekme görünürken).
   - [data-akid] taşıyan avatarlar (sohbet, arkadaşlar) ve profil fotoğrafı işaretlenir.
   - Son 2 dakikada sinyal varsa çevrimiçi; profilde "Son görülme" yazısı.
   ============================================================ */
import { supabase } from './config.js';

const ESIK = 3 * 60 * 1000;
const css = document.createElement('style');
css.textContent = `
[data-akid]{ position:relative; }
.ak-w{ position:relative; display:inline-flex; flex:none; line-height:0; }
.ak-d{ display:block; position:absolute; z-index:2; right:2%; bottom:2%; width:24%; height:24%; min-width:7px; min-height:7px; max-width:11px; max-height:11px; border-radius:50%;
  background:#3fb96a; box-shadow:0 0 0 2px var(--ak-hal,#10121a); pointer-events:none; }
.ak-pd{ display:none !important; position:absolute; z-index:3; width:16px; height:16px; border-radius:50%; background:#3fb96a; box-shadow:0 0 0 3px var(--ak-hal,var(--gece-0)); pointer-events:none; }
.sh{ --ak-hal:#efe9df; }
.ak-pd[hidden]{ display:none; }
.ak-st{ display:flex; align-items:center; gap:6px; margin-top:4px; font-size:12.5px; color:rgba(255,255,255,.6); }
.ak-st i{ width:8px; height:8px; border-radius:50%; background:var(--murekkep-2); }
.ak-st.on{ color:#7fd9a0; } .ak-st.on i{ background:#3fb96a; }
`;
document.head.appendChild(css);

let ben = null;
async function oturum() { try { const s = await supabase.auth.getSession(); ben = s.data.session ? s.data.session.user.id : null; } catch (_) { ben = null; } return ben; }

/* ---------- sinyal ---------- */
async function ping() { if (document.hidden) return; if (!ben && !(await oturum())) return; try { await supabase.rpc('aktif_ping'); } catch (_) {} if (ben) DURUM[ben] = Date.now(); }
setInterval(ping, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { ping(); tazele(true); } });
setTimeout(ping, 1500);

/* ---------- durum önbelleği ---------- */
const DURUM = {};          // id -> son görülme (ms) | 0
const SORULDU = {};        // id -> en son sorulma (ms)
let bekleyen = new Set(), zaman = null;
function iste(id) {
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return;
  if (SORULDU[id] && Date.now() - SORULDU[id] < 55000) return;
  bekleyen.add(id); clearTimeout(zaman); zaman = setTimeout(cek, 120);
}
async function cek() {
  const ids = [...bekleyen]; bekleyen = new Set(); if (!ids.length) return;
  ids.forEach(i => SORULDU[i] = Date.now());
  try {
    // süre sunucu saatiyle hesaplanır (telefon saati kaymış olsa da doğru çıksın)
    const r = await supabase.rpc('aktif_durum', { p_ids: ids });
    if (r.error) throw r.error;
    const simdi = Date.now();
    ids.forEach(i => { DURUM[i] = 0; });
    (r.data || []).forEach(x => { DURUM[x.user_id] = simdi - x.sn * 1000; });
  } catch (_) {}
  boya();
}
const acik = id => { if (id === ben && !document.hidden) return true; const t = DURUM[id]; return !!t && Date.now() - t < ESIK; };

/* ---------- avatarlar ---------- */
function boya() {
  document.querySelectorAll('[data-akid]').forEach(el => {
    const on = acik(el.dataset.akid); let d = el.querySelector(':scope > .ak-d');
    if (on && !d) { d = document.createElement('ak-nokta'); d.className = 'ak-d'; d.setAttribute('aria-hidden', 'true'); el.appendChild(d); }
    else if (!on && d) d.remove();
    el.setAttribute('data-ak', on ? '1' : '0');
  });
  profil();
}
function tara() { document.querySelectorAll('[data-akid]').forEach(el => iste(el.dataset.akid)); const P = window.__lefProfile; if (P && P.id && document.getElementById('pfAv')) iste(P.id); boya(); }
let tt = null;
new MutationObserver(() => { clearTimeout(tt); tt = setTimeout(tara, 150); }).observe(document.body, { childList: true, subtree: true });
function tazele(hemen) { if (hemen) Object.keys(SORULDU).forEach(k => delete SORULDU[k]); tara(); }
setInterval(() => tazele(true), 60000);

/* ---------- profil sayfası ---------- */
function once(ms) {
  const dk = Math.floor(ms / 60000);
  if (dk < 60) return Math.max(1, dk) + ' dk önce';
  const sa = Math.floor(dk / 60); if (sa < 24) return sa + ' sa önce';
  const g = Math.floor(sa / 24); return g === 1 ? 'dün' : g + ' gün önce';
}
function profil() {
  const P = window.__lefProfile, av = document.getElementById('pfAv'), nick = document.getElementById('pfNick');
  if (!P || !P.id || !av || !nick) return;
  if (P.id !== ben) iste(P.id);
  const head = av.parentElement; if (getComputedStyle(head).position === 'static') head.style.position = 'relative';
  let pd = head.querySelector(':scope > .ak-pd');
  if (!pd) { pd = document.createElement('i'); pd.className = 'ak-pd'; pd.setAttribute('aria-hidden', 'true'); head.appendChild(pd); }
  const on = acik(P.id);
  pd.hidden = !on;
  if (on) { const s = av.offsetWidth; pd.style.left = (av.offsetLeft + s * .854 - 11) + 'px'; pd.style.top = (av.offsetTop + s * .854 - 11) + 'px'; }
  const ad = nick.closest('.pf-name') || nick;
  let st = document.getElementById('akSt');
  if (!st) { st = document.createElement('div'); st.id = 'akSt'; st.className = 'ak-st'; ad.after(st); }
  const t = DURUM[P.id];
  st.className = 'ak-st' + (on ? ' on' : '');
  st.innerHTML = '<i></i>';
  st.append(on ? 'Çevrimiçi' : t ? 'Son görülme: ' + once(Date.now() - t) : 'Çevrimdışı');
}
window.addEventListener('lef-profile', () => { const P = window.__lefProfile; if (P && P.id) delete SORULDU[P.id]; profil(); });
addEventListener('resize', () => profil());
oturum().then(tara);
