/* ============================================================
   SOHBET (oyun tarzı mesaj ekranı) — eski chat.js'in yerini alır
   - Solda koyu panel: "Gelen Mesajlar" (sohbetler + arkadaşlar). Sağda açık gri panel: üstte kişinin adı
     ve kısa açıklaması, ortada mesajlar (karşı taraf solda beyaz balonla, sen sağda altın balonla,
     isimler balonun üstünde, profil fotoğrafları yanda), altta yazı alanı.
   - Çıkartmalar: yazı alanının yanındaki düğme "Çıkartmalar" panelini açar; dokununca gönderilir
     (cikartmalar.js; mesaj olarak "[[c:anahtar]]" saklanır, balonsuz resim olarak görünür).
   - Telefonda: önce liste, kişiye dokununca sohbet tam ekran; ‹ ile listeye dönülür.
   - Açılış: profildeki "Sohbet" düğmesi (lef-open-inbox), arkadaşının profilindeki "Mesaj" düğmesi,
     üstten çıkan "yeni mesaj" bildirimi. window.__lefChat.open(kişiId) ile de açılır.
   - Okunmamışlar bu cihazda tutulur; friends.js'teki rozetler için __lefUnread / __lefUnreadMap ve 'lef-unread' korunur.
   - Mesajları sadece arkadaşlar gönderebilir (veritabanı kuralı, mesajlasma-kurulum.sql).
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase, FUNCTIONS_URL } from './config.js';
import * as CK from './cikartmalar.js';

(async function main() {
  let uid = null;
  try { const s = await supabase.auth.getSession(); uid = s.data.session && s.data.session.user.id; } catch (_) {}
  if (!uid) return;
  const BASE = FUNCTIONS_URL.replace('/functions/v1', '') + '/storage/v1/object/public/';
  const safe = u => (typeof u === 'string' && u.indexOf(BASE) === 0) ? u : null;
  const nameOf = p => (p && (p.display_name || p.username)) || 'Üye';
  const hhmm = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const dayOf = t => { const d = new Date(t), n = new Date(); const a = new Date(d.getFullYear(), d.getMonth(), d.getDate()), b = new Date(n.getFullYear(), n.getMonth(), n.getDate()); const k = Math.round((b - a) / 864e5); return k === 0 ? 'Bugün' : k === 1 ? 'Dün' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); };
  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  /* ---------- CSS ---------- */
  const css = document.createElement('style');
  css.textContent = `
.sh{ position:fixed; inset:0; z-index:70; display:none; align-items:center; justify-content:center; padding:16px;
  background:rgba(8,10,16,.55); -webkit-backdrop-filter:blur(14px) saturate(1.1); backdrop-filter:blur(14px) saturate(1.1); }
.sh.on{ display:flex; animation:shIn .28s ease both; }
@keyframes shIn{ from{ opacity:0; } }
.sh-box{ position:relative; display:flex; width:min(980px,100%); height:min(560px,calc(100dvh - 32px)); border-radius:4px 30px 4px 4px; overflow:hidden;
  box-shadow:0 30px 80px -20px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.08); animation:shBox .38s cubic-bezier(.2,.9,.25,1) both; font-family:inherit; }
@keyframes shBox{ from{ opacity:0; transform:translateY(16px) scale(.985); } }
.sh-box::after{ content:""; position:absolute; inset:0; pointer-events:none; border-radius:inherit; border:1px solid rgba(255,255,255,.12); }
/* sol panel */
.sh-l{ position:relative; flex:0 0 33%; min-width:0; display:flex; flex-direction:column; background:#262626; color:#eee; overflow:hidden; }
.sh-l::before{ content:""; position:absolute; left:50%; top:52%; width:62%; aspect-ratio:1; transform:translate(-50%,-50%); opacity:.06; pointer-events:none;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M50 6 L86 20 V48 C86 72 70 88 50 96 C30 88 14 72 14 48 V20Z' fill='none' stroke='%23fff' stroke-width='4'/%3E%3Cpath d='M50 22 L72 31 V49 C72 64 62 74 50 80 C38 74 28 64 28 49 V31Z' fill='%23fff'/%3E%3C/svg%3E") center/contain no-repeat; }
.sh-lh{ position:relative; margin:22px 20px 10px; padding-bottom:8px; font-size:17px; font-weight:600; letter-spacing:.01em; color:#f2f2f2; border-bottom:1px solid rgba(255,255,255,.35); }
.sh-q{ position:relative; margin:0 20px 10px; }
.sh-q input{ width:100%; height:34px; padding:0 12px; border-radius:3px; border:1px solid rgba(255,255,255,.18); background:rgba(255,255,255,.06); color:#fff; font:inherit; font-size:13px; outline:none; }
.sh-q input:focus{ border-color:rgba(255,255,255,.45); }
.sh-list{ position:relative; flex:1; overflow:auto; padding:2px 20px 18px; }
.sh-sec{ margin:12px 2px 6px; font-size:11px; letter-spacing:.14em; text-transform:uppercase; color:rgba(255,255,255,.45); }
.sh-row{ position:relative; width:100%; display:flex; align-items:center; gap:12px; margin-bottom:8px; padding:9px 12px 9px 10px; border:1px solid transparent; border-radius:2px;
  background:rgba(255,255,255,.05); color:#eee; font:inherit; text-align:left; cursor:pointer; transition:background .15s; }
.sh-row:hover{ background:rgba(255,255,255,.1); }
.sh-row.on{ background:#ececec; color:#111; border-color:#fff; box-shadow:0 0 0 1px rgba(255,255,255,.6),0 0 0 4px rgba(255,255,255,.08); }
.sh-row:focus-visible{ outline:2px solid #e6c98c; outline-offset:2px; }
.sh-av{ position:relative; flex:none; width:44px; height:44px; border-radius:50%; overflow:hidden; background:linear-gradient(160deg,#6b6f7d,#3a3d47); display:grid; place-items:center; font-weight:700; color:#fff; font-size:17px; }
.sh-av img{ width:100%; height:100%; object-fit:cover; display:block; }
.sh-row .sh-av{ box-shadow:0 0 0 2px rgba(255,255,255,.85); }
.sh-row .sh-tx{ flex:1; min-width:0; }
.sh-row b{ display:block; font-size:15px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sh-row em{ display:block; margin-top:2px; font-style:normal; font-size:13px; color:rgba(255,255,255,.55); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sh-row.on em{ color:#6b6b6b; }
.sh-row .sh-chev{ flex:none; width:10px; height:10px; border-right:2px solid currentColor; border-top:2px solid currentColor; transform:rotate(45deg); opacity:.7; }
.sh-row .sh-dot{ position:absolute; left:42px; top:6px; width:18px; height:13px; border-radius:7px; background:#e6c98c; box-shadow:0 0 0 2px #262626; display:grid; place-items:center; }
.sh-row .sh-dot::before{ content:"•••"; font-size:7px; letter-spacing:-1px; color:#3b2f17; line-height:1; }
.sh-empty{ padding:14px 4px; font-size:13px; color:rgba(255,255,255,.5); line-height:1.5; }
/* sağ panel */
.sh-r{ position:relative; flex:1; min-width:0; display:flex; flex-direction:column; color:#1d1d1f;
  background:linear-gradient(180deg,#ececec,#d6d6d6); }
.sh-rh{ display:flex; align-items:flex-start; gap:10px; margin:18px 24px 0; padding-bottom:8px; border-bottom:2px solid rgba(0,0,0,.12); min-height:44px; }
.sh-rh .sh-back{ display:none; }
.sh-rh div{ flex:1; min-width:0; }
.sh-rh b{ display:block; font-size:19px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sh-rh small{ display:block; margin-top:2px; font-size:13px; color:#6b6b6b; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sh-x{ flex:none; position:relative; width:36px; height:36px; border:0; background:transparent; cursor:pointer; color:#1d1d1f; }
.sh-x::before,.sh-x::after{ content:""; position:absolute; left:6px; right:6px; top:50%; height:2px; background:currentColor; transform:rotate(45deg); }
.sh-x::after{ transform:rotate(-45deg); }
.sh-x:hover{ color:#000; } .sh-x:focus-visible,.sh-back:focus-visible{ outline:2px solid #8a6d2f; outline-offset:2px; }
.sh-log{ flex:1; overflow:auto; padding:14px 24px 8px; scroll-behavior:smooth; }
.sh-log::-webkit-scrollbar{ width:6px; } .sh-log::-webkit-scrollbar-thumb{ background:rgba(0,0,0,.35); border-radius:3px; }
.sh-day{ margin:10px 0; text-align:center; font-size:11px; letter-spacing:.12em; color:#8b8b8b; }
.sh-m{ display:flex; align-items:flex-start; gap:12px; margin:0 0 14px; animation:shM .32s cubic-bezier(.2,.9,.25,1) both; }
@keyframes shM{ from{ opacity:0; transform:translateY(8px); } }
.sh-m .sh-av{ width:50px; height:50px; box-shadow:0 0 0 2px #fff,0 4px 10px rgba(0,0,0,.18); }
.sh-m > div{ min-width:0; max-width:min(72%,460px); }
.sh-m .sh-n{ display:block; margin:0 0 4px 2px; font-size:13px; color:#6b6b6b; }
.sh-b{ display:inline-block; padding:9px 14px; border-radius:8px; background:#fff; font-size:15px; line-height:1.45; color:#1d1d1f; white-space:pre-wrap; word-break:break-word;
  box-shadow:0 1px 0 rgba(0,0,0,.08),0 2px 8px -4px rgba(0,0,0,.2); }
.sh-m.me{ flex-direction:row-reverse; }
.sh-m.me > div{ text-align:right; }
.sh-m.me .sh-n{ margin:0 2px 4px 0; }
.sh-m.me .sh-b{ background:linear-gradient(180deg,#e2cc98,#d6bd85); color:#2b2311; text-align:left; }
.sh-m.cont{ margin-top:-8px; } .sh-m.cont .sh-av{ visibility:hidden; height:0; } .sh-m.cont .sh-n{ display:none; }
.sh-stk{ display:block; width:118px; height:auto; filter:drop-shadow(0 4px 6px rgba(0,0,0,.18)); }
.sh-m.me .sh-stk{ margin-left:auto; }
.sh-t{ display:block; margin-top:3px; font-size:10.5px; color:#9a9a9a; }
.sh-m.pend .sh-b,.sh-m.pend .sh-stk{ opacity:.55; }
.sh-m.fail .sh-b{ box-shadow:0 0 0 2px #d33; cursor:pointer; }
.sh-hello{ height:100%; display:grid; place-items:center; text-align:center; color:#7b7b7b; font-size:14px; }
/* alt kısım */
.sh-f{ position:relative; display:flex; align-items:center; gap:8px; margin:0 24px; padding:12px 0 16px; border-top:2px solid rgba(0,0,0,.1); }
.sh-f textarea{ flex:1; min-width:0; height:40px; max-height:110px; padding:9px 12px; border-radius:3px; border:1px solid rgba(0,0,0,.16); background:#f6f6f6; color:#1d1d1f;
  font:inherit; font-size:15px; resize:none; outline:none; box-shadow:inset 0 1px 3px rgba(0,0,0,.06); }
.sh-f textarea:focus{ border-color:#b39556; background:#fff; }
.sh-ib{ flex:none; width:42px; height:40px; display:grid; place-items:center; border-radius:3px; border:1px solid rgba(0,0,0,.14); background:#efefef; color:#3a3a3a; cursor:pointer; }
.sh-ib:hover{ background:#fff; } .sh-ib[aria-expanded="true"]{ background:#2b2b2b; color:#e6c98c; border-color:#2b2b2b; }
.sh-ib svg{ width:22px; height:22px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round; }
.sh-send{ flex:none; height:40px; padding:0 18px; border-radius:3px; border:1px solid #fff; background:linear-gradient(180deg,#fafafa,#e3e3e3); color:#1d1d1f; font:inherit; font-size:15px; font-weight:600; cursor:pointer;
  box-shadow:0 1px 0 rgba(0,0,0,.1),0 2px 6px -2px rgba(0,0,0,.25); }
.sh-send:hover{ background:#fff; } .sh-send:disabled{ opacity:.45; cursor:default; }
.sh-ib:focus-visible,.sh-send:focus-visible,.sh-f textarea:focus-visible{ outline:2px solid #8a6d2f; outline-offset:2px; }
.sh-err{ margin:0 24px; min-height:0; font-size:12px; color:#b42318; }
.sh-note{ margin:0 24px 16px; padding:12px 14px; border-radius:3px; background:rgba(0,0,0,.06); font-size:13px; color:#555; }
/* çıkartmalar */
.sh-ck{ position:absolute; left:24px; right:24px; bottom:72px; z-index:3; display:none; flex-direction:column; max-height:min(300px,60%); border-radius:4px; background:#2b2b2b; color:#eee;
  box-shadow:0 18px 40px -12px rgba(0,0,0,.6); animation:shCk .22s cubic-bezier(.2,.9,.25,1) both; }
.sh-ck.on{ display:flex; }
@keyframes shCk{ from{ opacity:0; transform:translateY(10px); } }
.sh-ckh{ display:flex; align-items:center; gap:6px; padding:10px 12px 8px; border-bottom:1px solid rgba(255,255,255,.12); }
.sh-ckh b{ flex:1; font-size:14px; font-weight:600; letter-spacing:.02em; }
.sh-ckh button{ padding:5px 12px; border-radius:999px; border:1px solid rgba(255,255,255,.2); background:transparent; color:#ddd; font:inherit; font-size:12px; cursor:pointer; }
.sh-ckh button[aria-pressed="true"]{ background:#e6c98c; border-color:#e6c98c; color:#2b2311; }
.sh-ckg{ overflow:auto; padding:10px; display:grid; grid-template-columns:repeat(auto-fill,minmax(78px,1fr)); gap:8px; }
.sh-ckg button{ padding:4px; border-radius:6px; border:1px solid transparent; background:rgba(255,255,255,.04); cursor:pointer; transition:transform .15s,background .15s; }
.sh-ckg button:hover{ background:rgba(255,255,255,.12); transform:translateY(-2px) scale(1.04); }
.sh-ckg button:focus-visible{ outline:2px solid #e6c98c; }
.sh-ckg img{ width:100%; display:block; }
/* üstten yeni mesaj bildirimi */
.sh-toast{ position:fixed; z-index:75; top:calc(12px + env(safe-area-inset-top,0px)); left:50%; width:min(360px,calc(100% - 24px)); transform:translate(-50%,-140%);
  display:flex; align-items:center; gap:12px; padding:10px 14px; border-radius:2px 18px 2px 2px; background:#262626; color:#eee; border:1px solid rgba(255,255,255,.14);
  box-shadow:0 18px 40px -14px rgba(0,0,0,.8); cursor:pointer; transition:transform .35s cubic-bezier(.2,.9,.25,1); }
.sh-toast.on{ transform:translate(-50%,0); }
.sh-toast small{ display:block; font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:#e6c98c; }
.sh-toast b{ display:block; font-size:14px; } .sh-toast em{ display:block; font-style:normal; font-size:13px; color:rgba(255,255,255,.6); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:240px; }
/* telefon */
@media (max-width:700px){
  .sh{ padding:0; }
  .sh-box{ width:100%; height:100dvh; border-radius:0; }
  .sh-l{ flex:1 0 100%; padding-top:env(safe-area-inset-top,0px); }
  .sh-r{ position:absolute; inset:0; transform:translateX(100%); transition:transform .32s cubic-bezier(.2,.9,.25,1); padding-top:env(safe-area-inset-top,0px); padding-bottom:env(safe-area-inset-bottom,0px); }
  .sh-box.chat .sh-r{ transform:none; }
  .sh-rh{ margin:12px 14px 0; } .sh-log{ padding:12px 14px 8px; } .sh-f{ margin:0 14px; } .sh-ck{ left:14px; right:14px; } .sh-err,.sh-note{ margin-left:14px; margin-right:14px; }
  .sh-rh .sh-back{ display:grid; place-items:center; flex:none; width:36px; height:36px; margin-left:-6px; border:0; background:transparent; color:#1d1d1f; font-size:28px; line-height:1; cursor:pointer; }
  .sh-l .sh-x{ position:absolute; top:calc(16px + env(safe-area-inset-top,0px)); right:12px; color:#eee; }
  .sh-m > div{ max-width:78%; } .sh-m .sh-av{ width:42px; height:42px; }
}
@media (min-width:701px){ .sh-l .sh-x{ display:none; } }
@media (prefers-reduced-motion:reduce){ .sh.on,.sh-box,.sh-m,.sh-ck,.sh-r,.sh-toast{ animation:none; transition:none; } }
`;
  document.head.appendChild(css);

  /* ---------- iskelet ---------- */
  const sh = h('div', 'sh'); sh.setAttribute('aria-hidden', 'true');
  sh.innerHTML = `<div class="sh-box" role="dialog" aria-modal="true" aria-label="Mesajlar">
    <aside class="sh-l"><button type="button" class="sh-x" aria-label="Kapat"></button><div class="sh-lh">Gelen Mesajlar</div>
      <label class="sh-q"><input type="search" placeholder="Kişi ara" aria-label="Kişi ara" maxlength="30"></label><div class="sh-list" role="list"></div></aside>
    <section class="sh-r" aria-live="polite">
      <header class="sh-rh"><button type="button" class="sh-back" aria-label="Listeye dön">‹</button><div><b></b><small></small></div><button type="button" class="sh-x" aria-label="Kapat"></button></header>
      <div class="sh-log"></div><p class="sh-err" role="status"></p>
      <div class="sh-ck" role="dialog" aria-label="Çıkartmalar"><div class="sh-ckh"><b>Çıkartmalar</b></div><div class="sh-ckg"></div></div>
      <div class="sh-f"><button type="button" class="sh-ib" aria-label="Çıkartmalar" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M14 3H7a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h6l8-8V7a4 4 0 0 0-4-4h-3Z"/><path d="M13 21v-4a4 4 0 0 1 4-4h4"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><path d="M8.5 14c1 1 2.2 1.5 3.5 1.5"/></svg></button>
        <textarea rows="1" maxlength="1000" placeholder="Mesaj yaz" aria-label="Mesaj"></textarea><button type="button" class="sh-send">Gönder</button></div>
    </section></div>`;
  document.body.appendChild(sh);
  const $ = s => sh.querySelector(s);
  const box = $('.sh-box'), list = $('.sh-list'), q = $('.sh-q input'), log = $('.sh-log'), ta = $('textarea'), sendB = $('.sh-send'), err = $('.sh-err');
  const rb = $('.sh-rh b'), rs = $('.sh-rh small'), foot = $('.sh-f'), ckBtn = $('.sh-ib'), ck = $('.sh-ck'), ckg = $('.sh-ckg'), ckh = $('.sh-ckh');

  /* ---------- veri ---------- */
  const people = {};
  async function getProfiles(ids) {
    const need = ids.filter(id => !people[id]); if (!need.length) return;
    const r = await supabase.from('profiles').select('id,username,display_name,avatar_url,bio').in('id', need);
    (r.data || []).forEach(p => { people[p.id] = p; });
    need.forEach(id => { if (!people[id]) people[id] = { id }; });
  }
  let friends = [];
  async function loadFriends() {
    const r = await supabase.from('friendships').select('requester_id,addressee_id').eq('status', 'accepted').or('requester_id.eq.' + uid + ',addressee_id.eq.' + uid);
    friends = (r.data || []).map(f => f.requester_id === uid ? f.addressee_id : f.requester_id);
    await getProfiles(friends);
  }
  const SEEN_KEY = 'lefChatSeen:' + uid, INIT_KEY = 'lefChatInit:' + uid;
  let seen = {}, INIT = Date.now();
  try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}; const iv = +localStorage.getItem(INIT_KEY); if (iv) INIT = iv; else localStorage.setItem(INIT_KEY, String(INIT)); } catch (_) {}
  let convs = [];
  const isUnread = cv => cv.last.sender_id !== uid && Date.parse(cv.last.created_at) > (seen[cv.id] || INIT);
  function recount() {
    const um = {}; convs.forEach(cv => { if (isUnread(cv)) um[cv.id] = 1; });
    window.__lefUnreadMap = um; window.__lefUnread = Object.keys(um).length;
    window.dispatchEvent(new Event('lef-unread'));
  }
  function markSeen(id, ms) { if (!(ms > (seen[id] || INIT))) return; seen[id] = ms; try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch (_) {} recount(); if (sh.classList.contains('on')) paintList(); }
  async function loadConvs() {
    const r = await supabase.from('messages').select('id,sender_id,receiver_id,body,created_at').or('sender_id.eq.' + uid + ',receiver_id.eq.' + uid).order('created_at', { ascending: false }).limit(200);
    if (r.error || !r.data) return convs;
    const s = {}, out = [];
    r.data.forEach(m => { const o = m.sender_id === uid ? m.receiver_id : m.sender_id; if (!s[o]) { s[o] = 1; out.push({ id: o, last: m }); } });
    convs = out.slice(0, 40); await getProfiles(convs.map(c => c.id)); recount(); return convs;
  }
  const preview = m => { const k = CK.parse(m.body); return (m.sender_id === uid ? 'Sen: ' : '') + (k ? '[Çıkartma]' : m.body); };

  /* ---------- sesler (Ayarlar > Sesler ile açılıp kapanır) ---------- */
  const sndOn = () => { try { return localStorage.getItem('lefChatSnd') !== '0'; } catch (_) { return true; } };
  let ac = null;
  function tone(freqs, vol) {
    if (!sndOn()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime;
      freqs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .09); g.gain.linearRampToValueAtTime(vol, t + i * .09 + .015); g.gain.exponentialRampToValueAtTime(.0001, t + i * .09 + .35); o.connect(g).connect(ac.destination); o.start(t + i * .09); o.stop(t + i * .09 + .4); });
    } catch (_) {}
  }
  const stSnd = document.getElementById('stSnd');
  if (stSnd) {
    const sync = () => stSnd.setAttribute('aria-checked', sndOn() ? 'true' : 'false'); sync();
    stSnd.addEventListener('click', () => { const on = !sndOn(); try { localStorage.setItem('lefChatSnd', on ? '1' : '0'); } catch (_) {} sync(); if (on) tone([880, 1320], .05); });
  }

  /* ---------- liste ---------- */
  let peer = null, msgs = [], tok = 0, pend = 0;
  function av(p) {
    const d = h('span', 'sh-av'), u = safe(p && p.avatar_url);
    if (u) { const i = h('img'); i.src = u; i.alt = ''; i.loading = 'lazy'; d.appendChild(i); } else d.textContent = nameOf(p).trim().charAt(0).toLocaleUpperCase('tr');
    return d;
  }
  function row(id, sub, un) {
    const p = people[id] || { id }, b = h('button', 'sh-row' + (id === peer ? ' on' : '')); b.type = 'button'; b.setAttribute('role', 'listitem');
    const tx = h('span', 'sh-tx'); tx.append(h('b', '', nameOf(p)), h('em', '', sub));
    b.append(av(p), tx, h('i', 'sh-chev')); if (un) b.appendChild(h('i', 'sh-dot'));
    b.addEventListener('click', () => openChat(id));
    return b;
  }
  function paintList() {
    list.replaceChildren();
    const f = q.value.trim().toLocaleLowerCase('tr'), match = id => !f || (nameOf(people[id]) + ' ' + ((people[id] && people[id].username) || '')).toLocaleLowerCase('tr').includes(f);
    const cv = convs.filter(c => match(c.id)), rest = friends.filter(id => !convs.some(c => c.id === id) && match(id));
    cv.forEach(c => list.appendChild(row(c.id, preview(c.last), isUnread(c))));
    if (rest.length) { list.appendChild(h('div', 'sh-sec', 'Arkadaşlar')); rest.forEach(id => list.appendChild(row(id, '@' + ((people[id] && people[id].username) || ''), false))); }
    if (!list.children.length) list.appendChild(h('div', 'sh-empty', f ? 'Eşleşen kişi yok.' : 'Henüz sohbet yok. Arkadaş ekleyince burada görünür ve mesaj yazabilirsin.'));
  }
  q.addEventListener('input', paintList);

  /* ---------- mesajlar ---------- */
  function msgEl(m, prev) {
    const mine = m.sender_id === uid, p = mine ? (people[uid] || { id: uid }) : people[m.sender_id];
    const cont = prev && prev.sender_id === m.sender_id && Date.parse(m.created_at) - Date.parse(prev.created_at) < 3 * 60e3;
    const d = h('div', 'sh-m' + (mine ? ' me' : '') + (cont ? ' cont' : '') + (m._p ? ' pend' : '') + (m._f ? ' fail' : ''));
    const col = h('div'); col.appendChild(h('span', 'sh-n', nameOf(p)));
    const k = CK.parse(m.body);
    if (k) { const i = h('img', 'sh-stk'); i.src = CK.url(k); i.alt = 'Çıkartma'; col.appendChild(i); }
    else col.appendChild(h('span', 'sh-b', m.body));
    col.appendChild(h('time', 'sh-t', m._f ? 'Gönderilemedi · tekrar denemek için dokun' : hhmm(m.created_at)));
    if (m._f) col.addEventListener('click', () => send(m.body, m));
    d.append(av(p), col);
    return d;
  }
  function paint(stick) {
    const near = log.scrollHeight - log.scrollTop - log.clientHeight < 140;
    log.replaceChildren();
    if (!msgs.length) { log.appendChild(h('div', 'sh-hello', 'Henüz mesaj yok. İlk mesajı sen yaz ya da bir çıkartma gönder.')); return; }
    let lastDay = '';
    msgs.forEach((m, i) => { const dd = dayOf(m.created_at); if (dd !== lastDay) { log.appendChild(h('div', 'sh-day', dd)); lastDay = dd; } log.appendChild(msgEl(m, i && dayOf(msgs[i - 1].created_at) === dd ? msgs[i - 1] : null)); });
    if (stick || near) requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  }
  async function loadMsgs(stick) {
    if (!peer) return; const me = tok;
    const f = 'and(sender_id.eq.' + uid + ',receiver_id.eq.' + peer + '),and(sender_id.eq.' + peer + ',receiver_id.eq.' + uid + ')';
    const r = await supabase.from('messages').select('id,sender_id,receiver_id,body,created_at').or(f).order('created_at', { ascending: false }).limit(100);
    if (me !== tok || r.error) return;
    const keep = msgs.filter(m => m._p || m._f);
    msgs = (r.data || []).slice().sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)).concat(keep); paint(stick);
    if (msgs.length) markSeen(peer, Date.parse(msgs[msgs.length - 1].created_at));
  }
  async function openChat(id) {
    peer = id; tok++; msgs = []; err.textContent = ''; closeCk();
    await getProfiles([id, uid]);
    const p = people[id] || {};
    rb.textContent = nameOf(p);
    rs.textContent = (p.bio ? String(p.bio).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) : '') || (p.username ? '@' + p.username : '');
    box.classList.add('chat'); paintList();
    const ok = friends.includes(id);
    foot.hidden = !ok; ckBtn.disabled = !ok;
    let note = sh.querySelector('.sh-note'); if (note) note.remove();
    if (!ok) { note = h('p', 'sh-note', 'Bu kişiyle mesajlaşmak için önce arkadaş olmalısınız.'); foot.after(note); }
    log.replaceChildren(h('div', 'sh-hello', 'Yükleniyor…'));
    await loadMsgs(true);
    if (ok && matchMedia('(hover:hover)').matches) ta.focus();
  }
  async function send(body, retry) {
    body = String(body || '').trim().slice(0, 1000); if (!body || !peer) return;
    const to = peer, tmp = retry || { id: 'p' + (++pend), sender_id: uid, receiver_id: to, body, created_at: new Date().toISOString() };
    tmp._p = 1; tmp._f = 0; err.textContent = '';
    if (!retry) msgs.push(tmp);
    paint(true); tone([660, 990], .035);
    const r = await supabase.from('messages').insert({ sender_id: uid, receiver_id: to, body }).select('id,sender_id,receiver_id,body,created_at').single();
    if (to !== peer) return;
    const i = msgs.indexOf(tmp);
    if (r.error || !r.data) { tmp._p = 0; tmp._f = 1; paint(false); err.textContent = 'Gönderilemedi. Arkadaş olduğunuzdan emin ol.'; return; }
    if (i > -1) { if (msgs.some(m => m.id === r.data.id)) msgs.splice(i, 1); else msgs[i] = r.data; }
    paint(true); loadConvs().then(paintList);
  }
  const fit = () => { ta.style.height = '40px'; ta.style.height = Math.max(40, Math.min(110, ta.scrollHeight + 2)) + 'px'; sendB.disabled = !ta.value.trim(); };
  ta.addEventListener('input', fit);
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); const v = ta.value; ta.value = ''; fit(); send(v); } });
  sendB.addEventListener('click', () => { const v = ta.value; ta.value = ''; fit(); send(v); ta.focus(); });
  fit();

  /* ---------- çıkartmalar paneli ---------- */
  let pack = 'lefi';
  CK.PACKS.forEach(pk => { const b = h('button', '', pk.ad); b.type = 'button'; b.dataset.p = pk.k; b.setAttribute('aria-pressed', String(pk.k === pack)); ckh.appendChild(b); });
  function paintCk() {
    ckg.replaceChildren();
    CK.LIST.filter(s => s.m === pack).forEach(s => { const b = h('button'); b.type = 'button'; b.setAttribute('aria-label', s.ad); const i = h('img'); i.src = CK.url(s.k); i.alt = ''; b.appendChild(i); b.addEventListener('click', () => { closeCk(); send(CK.code(s.k)); }); ckg.appendChild(b); });
  }
  ckh.addEventListener('click', e => { const b = e.target.closest('button[data-p]'); if (!b) return; pack = b.dataset.p; ckh.querySelectorAll('button[data-p]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); paintCk(); });
  function closeCk() { ck.classList.remove('on'); ckBtn.setAttribute('aria-expanded', 'false'); }
  ckBtn.addEventListener('click', () => { const on = !ck.classList.contains('on'); if (on) paintCk(); ck.classList.toggle('on', on); ckBtn.setAttribute('aria-expanded', String(on)); });

  /* ---------- aç / kapat ---------- */
  let lastFocus = null;
  async function open(id) {
    lastFocus = document.activeElement;
    sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    if (!id) { box.classList.remove('chat'); peer = null; rb.textContent = 'Mesajlar'; rs.textContent = 'Soldan bir kişi seç'; log.replaceChildren(h('div', 'sh-hello', 'Soldan bir sohbet seç.')); foot.hidden = true; }
    paintList();
    await Promise.all([loadFriends(), loadConvs(), getProfiles([uid])]);
    paintList();
    if (id) openChat(id);
    else if (matchMedia('(min-width:701px)').matches && convs.length) openChat(convs[0].id);   // geniş ekranda en son sohbet açık gelsin
    (sh.querySelector('.sh-row') || sh.querySelector('.sh-x')).focus({ preventScroll: true });
  }
  function close() { sh.classList.remove('on'); sh.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; closeCk(); peer = null; tok++; if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (_) {} }
  sh.querySelectorAll('.sh-x').forEach(b => b.addEventListener('click', close));
  $('.sh-back').addEventListener('click', () => { box.classList.remove('chat'); peer = null; tok++; closeCk(); paintList(); });
  sh.addEventListener('click', e => { if (e.target === sh) close(); if (ck.classList.contains('on') && !e.target.closest('.sh-ck,.sh-ib')) closeCk(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && sh.classList.contains('on')) { if (ck.classList.contains('on')) closeCk(); else close(); } });
  window.addEventListener('lef-open-inbox', () => open(null));
  window.addEventListener('lef-open-chat', e => open(e.detail && e.detail.id));
  window.__lefChat = { open };

  /* ---------- arkadaşının profilinde "Mesaj" düğmesi ---------- */
  async function profileBtn() {
    const P = window.__lefProfile, info = document.querySelector('#v-profil .pf-info'); if (!info) return;
    let b = info.querySelector('.pf-sh');
    if (!P || P.mine) { if (b) b.remove(); return; }
    if (!friends.length) await loadFriends();
    if (!friends.includes(P.id)) { if (b) b.remove(); return; }
    if (!b) { b = h('button', 'fx-open pf-sh'); b.type = 'button'; b.textContent = 'Mesaj'; b.addEventListener('click', () => { const p = window.__lefProfile; if (p) open(p.id); }); info.appendChild(b); }
  }
  window.addEventListener('lef-profile', profileBtn);
  window.addEventListener('lef-rels', () => { loadFriends().then(profileBtn); });
  profileBtn();

  /* ---------- gelen mesaj ---------- */
  const known = {}; let seeded = false, toast = null, toastT = 0;
  function showToast(m) {
    const p = people[m.sender_id] || {};
    if (!toast) { toast = h('div', 'sh-toast'); toast.setAttribute('role', 'status'); document.body.appendChild(toast); toast.addEventListener('click', () => { toast.classList.remove('on'); open(toast.dataset.id); }); }
    toast.dataset.id = m.sender_id; toast.replaceChildren();
    const tx = h('span'); tx.append(h('small', '', 'Gelen mesaj'), h('b', '', nameOf(p)), h('em', '', CK.parse(m.body) ? '[Çıkartma]' : m.body));
    toast.append(av(p), tx);
    requestAnimationFrame(() => toast.classList.add('on'));
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 4500);
  }
  async function incoming(m) {
    if (!m || known[m.id]) return; known[m.id] = 1;
    await getProfiles([m.sender_id]);
    tone([988, 1319], .05);
    if (sh.classList.contains('on') && peer === m.sender_id && !document.hidden) {
      if (!msgs.some(x => x.id === m.id)) { msgs.push(m); paint(false); }
      markSeen(peer, Date.parse(m.created_at));
    } else showToast(m);
    loadConvs().then(() => { if (sh.classList.contains('on')) paintList(); });
  }
  async function poll() {
    if (document.hidden) return;
    const r = await supabase.from('messages').select('id,sender_id,receiver_id,body,created_at').eq('receiver_id', uid).order('created_at', { ascending: false }).limit(10);
    if (r.error || !r.data) return;
    if (!seeded) { r.data.forEach(m => { known[m.id] = 1; }); seeded = true; return; }
    const fresh = r.data.filter(m => !known[m.id]).reverse();
    fresh.slice(0, -1).forEach(m => { known[m.id] = 1; if (peer === m.sender_id && !msgs.some(x => x.id === m.id)) msgs.push(m); });
    if (fresh.length) incoming(fresh[fresh.length - 1]);
  }
  try { supabase.channel('dm-' + uid).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'receiver_id=eq.' + uid }, p => { if (p.new) incoming(p.new); }).subscribe(); } catch (_) {}
  poll(); loadConvs(); loadFriends();
  setInterval(poll, 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (peer) loadMsgs(false); poll(); });
})();
