/* ============================================================
   BİLDİRİMLER: ekranın üstünden kayarak gelen bildirim kartları
   - Yeni arkadaşlık isteği (Kabul et / Profili gör), isteğin kabul edildi, sana puan gönderildi,
     yeni mesaj (sohbet.js bunu kullanır).
   - Kart parmağı takip eder: yukarı (ya da yana) kaydırınca silinir; az çekip bırakırsan yerine döner.
     Basılı tutunca süre durur. Altta kalan süre çizgisi var. En fazla 3 kart üst üste dizilir.
   - Kaynaklar: Supabase canlı güncelleme (friendships, wallet_tx) + 20 sn'de bir yedek kontrol.
     Bir bildirim aynı cihazda bir kez gösterilir (localStorage: lefBld:<uid>).
   - Kullanım: window.__lefBildirim.goster({ etiket, baslik, metin, ikon: '!' | element, renk, sure, tikla, butonlar: [{ ad, pri, fn }], anahtar })
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase, FUNCTIONS_URL } from './config.js';

const css = document.createElement('style');
css.textContent = `
.bl-yer{ position:fixed; z-index:var(--z-bildirim); top:calc(10px + env(safe-area-inset-top,0px)); left:50%; width:min(380px,calc(100% - 20px)); transform:translateX(-50%); pointer-events:none; }
.bl{ --r:var(--tehlike); position:absolute; left:0; right:0; top:0; pointer-events:auto; display:flex; gap:12px; align-items:flex-start; padding:12px 14px 14px; border-radius:18px; overflow:hidden;
  color:var(--yazi-1); background:linear-gradient(160deg,rgba(34,32,44,.94),rgba(16,15,22,.96)); border:1px solid color-mix(in srgb,var(--altin-2) 35%,transparent);
  -webkit-backdrop-filter:blur(14px) saturate(1.3); backdrop-filter:blur(14px) saturate(1.3);
  box-shadow:0 18px 40px -12px color-mix(in srgb,var(--gece-0) 75%,transparent),inset 0 1px 0 color-mix(in srgb,var(--fildisi-1) 8%,transparent);
  touch-action:none; -webkit-user-select:none; user-select:none; -webkit-tap-highlight-color:transparent; cursor:pointer;
  transform:translateY(calc(-100% - 30px)); opacity:0; transition:transform .45s cubic-bezier(.2,1.15,.3,1),opacity .3s; }
.bl.on{ transform:translateY(calc(var(--i,0) * 11px)) scale(calc(1 - var(--i,0) * .06)); opacity:calc(1 - var(--i,0) * .3); }
.bl{ transform-origin:50% 0; }
.bl.arka{ transition:transform .45s cubic-bezier(.2,1.15,.3,1),opacity .3s,height .3s; }
.bl.arka > *{ opacity:0; transition:opacity .15s; }
.bl.drag{ transition:none; }
.bl.git{ transition:transform .28s cubic-bezier(.4,0,.9,.5),opacity .28s; opacity:0 !important; }
.bl::before{ content:""; position:absolute; left:0; top:0; bottom:0; width:3px; background:var(--r); box-shadow:0 0 12px var(--r); }
.bl-ik{ position:relative; flex:none; width:42px; height:42px; border-radius:50%; display:grid; place-items:center; background:var(--r); color:var(--yazi-1); font-weight:900; font-size:22px;
  box-shadow:0 0 0 3px color-mix(in srgb,var(--fildisi-1) 6%,transparent),0 4px 14px -4px var(--r); }
.bl-ik.unl::after{ content:""; position:absolute; inset:-4px; border-radius:50%; border:2px solid var(--r); animation:blNabiz 1.4s ease-out infinite; }
@keyframes blNabiz{ from{ transform:scale(.85); opacity:.9; } to{ transform:scale(1.35); opacity:0; } }
.bl-ik.unl{ animation:blSalla .6s .35s cubic-bezier(.3,1.6,.5,1) both; }
@keyframes blSalla{ 0%{ transform:rotate(0) scale(.5); } 40%{ transform:rotate(-14deg) scale(1.1); } 70%{ transform:rotate(10deg); } 100%{ transform:none; } }
.bl-ik.av{ background:var(--gece-3); overflow:visible; }
.bl-ik.av > *{ width:100%; height:100%; border-radius:50%; }
.bl-ik.av > span{ overflow:hidden; }
.bl-ik.av img{ width:100%; height:100%; max-width:none; object-fit:cover; display:block; border-radius:50%; }
.bl-ik .bl-k{ position:absolute; right:-4px; bottom:-3px; width:18px; height:18px; border-radius:50%; background:var(--r); border:2px solid var(--gece-2); display:grid; place-items:center; font-size:11px; font-weight:900; color:var(--yazi-1); }
.bl-tx{ flex:1; min-width:0; }
.bl-et{ display:flex; align-items:center; gap:6px; font-size:10.5px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; color:var(--r); }
.bl-et time{ margin-left:auto; font-weight:500; letter-spacing:0; text-transform:none; color:color-mix(in srgb,var(--fildisi-1) 40%,transparent); font-size:11px; }
.bl-tx b{ display:block; margin-top:2px; font-size:15px; font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.bl-tx p{ margin:2px 0 0; font-size:13px; line-height:1.35; color:color-mix(in srgb,var(--fildisi-1) 70%,transparent); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.bl-bt{ display:flex; gap:8px; margin-top:10px; }
.bl-bt button{ flex:1; height:34px; border-radius:17px; border:1px solid color-mix(in srgb,var(--fildisi-1) 18%,transparent); background:color-mix(in srgb,var(--fildisi-1) 6%,transparent); color:var(--yazi-1); font:inherit; font-size:13px; font-weight:600; cursor:pointer; }
.bl-bt button.pri{ border:0; background:linear-gradient(180deg,var(--altin-1),var(--altin-2)); color:var(--murekkep-1); }
.bl-bt button:disabled{ opacity:.5; }
.bl-sy{ position:absolute; left:14px; right:14px; bottom:5px; height:2px; border-radius:1px; background:color-mix(in srgb,var(--fildisi-1) 10%,transparent); overflow:hidden; }
.bl-sy i{ display:block; height:100%; background:var(--r); transform-origin:0 50%; animation:blSure var(--s,6s) linear forwards; }
.bl.dur .bl-sy i{ animation-play-state:paused; }
@keyframes blSure{ to{ transform:scaleX(0); } }
.bl-say{ display:inline-grid; place-items:center; min-width:16px; height:16px; padding:0 4px; border-radius:8px; background:var(--r); color:var(--yazi-1); font-size:10px; letter-spacing:0; }
.bl-tut{ position:absolute; left:50%; bottom:3px; width:34px; height:3px; margin-left:-17px; border-radius:2px; background:color-mix(in srgb,var(--fildisi-1) 18%,transparent); }
@media (prefers-reduced-motion:reduce){ .bl,.bl-ik,.bl-ik.unl::after{ transition:opacity .2s; animation:none; } }
/* Oyun içi bildirim şeridi (bileşen kiti: .lk-toast dili): koyu cam, üst ve altta incelen altın çizgi */
.bl{ align-items:center; gap:12px; padding:11px 14px; border-radius:var(--r-panel); border:0; color:var(--yazi-1);
  background:rgba(16,22,43,.94); -webkit-backdrop-filter:blur(14px); backdrop-filter:blur(14px);
  box-shadow:var(--g-koyu),0 12px 30px -12px color-mix(in srgb,var(--gece-0) 65%,transparent); }
html.ltf-dusuk .bl{ -webkit-backdrop-filter:none; backdrop-filter:none; background:var(--gece-2); }
.bl::before{ left:10%; right:10%; top:0; bottom:auto; width:auto; height:1px; box-shadow:none;
  background:linear-gradient(90deg,transparent,var(--altin-1),transparent); }
.bl-tut{ display:none; }
.bl-sy{ left:10%; right:10%; bottom:0; height:1px; background:color-mix(in srgb,var(--altin-1) 18%,transparent); }
.bl-sy i{ background:var(--altin-1); }
.bl-ik,.bl-ik.unl{ width:38px; height:38px; border-radius:50%; font-size:16px; color:var(--altin-1); background:var(--gece-1);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--altin-1) 55%,transparent); animation:none; }
.bl-ik.unl::after{ display:none; }
.bl-ik.av{ background:var(--gece-3); }
.bl-ik .bl-k{ background:var(--tehlike); border-color:var(--gece-1); color:var(--fildisi-0); }
.bl-et{ font-size:11px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:var(--altin-1); }
.bl-et time{ color:var(--yazi-3); font-size:11px; letter-spacing:0; text-transform:none; font-weight:500; }
.bl-tx b{ margin-top:1px; font-size:15px; font-weight:700; color:var(--yazi-1); }
.bl-tx p{ font-size:13.5px; line-height:1.35; color:var(--yazi-2); }
.bl-bt button{ min-height:36px; border:0; border-radius:var(--r-hap); background:transparent; color:var(--yazi-1); font-weight:600;
  box-shadow:inset 0 0 0 1px var(--cizgi-koyu); }
.bl-bt button.pri{ background:var(--fildisi-1); color:var(--murekkep-1); box-shadow:none; }
.bl-say{ background:var(--tehlike); color:var(--fildisi-0); }
`;
document.head.appendChild(css);

const yer = document.createElement('div'); yer.className = 'bl-yer'; yer.setAttribute('role', 'region'); yer.setAttribute('aria-label', 'Bildirimler');
document.body.appendChild(yer);
const kartlar = [];   // en yeni başta
const MAX = 3;

function diz() {   // öndeki tam görünür; arkadakiler onunla aynı boyda, içi gizli ince şeritler
  const h0 = kartlar[0] ? kartlar[0].el.offsetHeight : 0;
  kartlar.forEach((k, i) => { const el = k.el; el.style.setProperty('--i', i); el.style.zIndex = String(10 - i); el.style.pointerEvents = i ? 'none' : 'auto';
    el.classList.toggle('arka', i > 0); el.style.height = i && h0 ? h0 + 'px' : '';
    if (i > 0 && !k.arkadaydi) { k.arkadaydi = true; clearTimeout(k.t); k.bitis = Math.max(k.bitis, Date.now() + 3500); } });
}
function kapat(k, yon) {
  const i = kartlar.indexOf(k); if (i < 0) return;
  kartlar.splice(i, 1); clearTimeout(k.t);
  const el = k.el; el.classList.remove('drag'); el.classList.add('git');
  el.style.transform = yon === 'sag' ? 'translateX(120%)' : yon === 'sol' ? 'translateX(-120%)' : 'translateY(calc(-100% - 40px))';
  setTimeout(() => el.remove(), 320);
  diz(); kartlar.forEach(o => { if (!o.dur) sayac(o); });
}
function sayac(k) {
  clearTimeout(k.t); if (kartlar[0] !== k) return;
  const kalan = Math.max(800, k.bitis - Date.now());
  if (k.arkadaydi) {   // arkadan öne geldi: süre çizgisi kalan süreden yeniden başlasın
    k.arkadaydi = false; const i = k.el.querySelector('.bl-sy i');
    if (i) { k.el.style.setProperty('--s', kalan + 'ms'); i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; }
  }
  k.t = setTimeout(() => kapat(k), kalan);
}

function goster(o) {
  o = o || {};
  try { const a = JSON.parse(localStorage.getItem('lefAyar') || '{}'); if (a && a.bildirim === false) return; } catch (_) {}   // Ayarlar > Üstten bildirimler
  // aynı anahtarlı bildirim varsa güncelle (ör. aynı kişiden peş peşe mesaj)
  if (o.anahtar) { const v = kartlar.find(k => k.anahtar === o.anahtar); if (v) { v.n++; kapat(v); o._n = v.n; } }
  const el = document.createElement('div'); el.className = 'bl'; el.setAttribute('role', 'status');
  if (o.renk) el.style.setProperty('--r', o.renk);
  const sure = o.sure || (o.butonlar && o.butonlar.length ? 9000 : 6000);
  el.style.setProperty('--s', sure + 'ms');
  const ik = document.createElement('span');
  if (o.ikon && o.ikon.nodeType) { ik.className = 'bl-ik av'; ik.appendChild(o.ikon); if (o.rozet) { const r = document.createElement('i'); r.className = 'bl-k'; r.textContent = o.rozet; ik.appendChild(r); } }
  else { ik.className = 'bl-ik' + ((o.ikon || '!') === '!' ? ' unl' : ''); ik.textContent = o.ikon || '!'; }
  const tx = document.createElement('div'); tx.className = 'bl-tx';
  const et = document.createElement('span'); et.className = 'bl-et'; et.textContent = o.etiket || 'Bildirim';
  if (o._n > 1) { const s = document.createElement('span'); s.className = 'bl-say'; s.textContent = o._n; et.appendChild(s); }
  const tm = document.createElement('time'); tm.textContent = 'şimdi'; et.appendChild(tm);
  const b = document.createElement('b'); b.textContent = o.baslik || '';
  tx.append(et, b);
  if (o.metin) { const p = document.createElement('p'); p.textContent = o.metin; tx.appendChild(p); }
  const k = { el, anahtar: o.anahtar, n: o._n || 1, bitis: Date.now() + sure, t: 0, dur: false };
  if (o.butonlar && o.butonlar.length) {
    const bt = document.createElement('div'); bt.className = 'bl-bt';
    o.butonlar.forEach(x => {
      const bb = document.createElement('button'); bb.type = 'button'; bb.textContent = x.ad; if (x.pri) bb.className = 'pri';
      bb.addEventListener('pointerdown', e => e.stopPropagation());
      bb.addEventListener('click', async e => { e.stopPropagation(); bb.disabled = true; try { const r = await x.fn(); if (r !== false) kapat(k); else bb.disabled = false; } catch (_) { bb.disabled = false; } });
      bt.appendChild(bb);
    });
    tx.appendChild(bt);
  }
  const sy = document.createElement('span'); sy.className = 'bl-sy'; sy.innerHTML = '<i></i>';
  const tut = document.createElement('span'); tut.className = 'bl-tut';
  el.append(ik, tx, sy, tut);

  // parmak takibi: yukarı / yana kaydır -> sil; kısa dokunuş -> aç
  let x0 = 0, y0 = 0, dx = 0, dy = 0, t0 = 0, basili = false, kaydi = false;
  el.addEventListener('pointerdown', e => { basili = true; kaydi = false; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; t0 = performance.now();
    k.dur = true; clearTimeout(k.t); k.kalan = k.bitis - Date.now(); el.classList.add('drag', 'dur'); try { el.setPointerCapture(e.pointerId); } catch (_) {} });
  el.addEventListener('pointermove', e => { if (!basili) return; dx = e.clientX - x0; dy = e.clientY - y0; if (Math.abs(dx) > 6 || Math.abs(dy) > 6) kaydi = true;
    const yatay = Math.abs(dx) > Math.abs(dy);
    const ty = yatay ? 0 : (dy < 0 ? dy : dy * .25), tx2 = yatay ? dx : 0;
    el.style.transform = `translate(${tx2}px,${ty}px)`;
    el.style.opacity = String(Math.max(.15, 1 - (yatay ? Math.abs(dx) / 260 : Math.max(0, -dy) / 140))); });
  const bitir = () => { if (!basili) return; basili = false; const ms = Math.max(1, performance.now() - t0);
    el.classList.remove('dur'); el.style.opacity = ''; k.dur = false;
    if (dy < -35 || (dy < -8 && dy / ms < -.4)) return kapat(k, 'yukari');
    if (Math.abs(dx) > 110 || (Math.abs(dx) > 30 && Math.abs(dx) / ms > .6)) return kapat(k, dx > 0 ? 'sag' : 'sol');
    el.classList.remove('drag'); el.style.transform = ''; k.bitis = Date.now() + Math.max(2500, k.kalan || 0); sayac(k); };
  el.addEventListener('pointerup', bitir); el.addEventListener('pointercancel', bitir);
  el.addEventListener('click', () => { if (kaydi) { kaydi = false; return; } kapat(k); if (o.tikla) o.tikla(); });

  yer.appendChild(el); kartlar.unshift(k);
  while (kartlar.length > MAX) kapat(kartlar[kartlar.length - 1]);
  diz();
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  sayac(k);
  if (!o.sessiz) { try { if (window.__lefSes) window.__lefSes.play(o.ses || 'mesaj'); } catch (_) {} try { if (navigator.vibrate) navigator.vibrate(o.butonlar ? [20, 60, 20] : 15); } catch (_) {} }
  return k;
}
window.__lefBildirim = { goster, kapatHepsi: () => kartlar.slice().forEach(k => kapat(k)) };

/* ---------- kaynaklar: arkadaşlık + puan ---------- */
(async function kaynaklar() {
  let uid = null;
  try { const s = await supabase.auth.getSession(); uid = s.data.session && s.data.session.user.id; } catch (_) {}
  if (!uid) return;
  const BASE = FUNCTIONS_URL.replace('/functions/v1', '');
  const safe = u => (typeof u === 'string' && u.indexOf(BASE + '/storage/v1/object/public/') === 0) ? u : null;
  const KEY = 'lefBld:' + uid;
  let st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) {}
  const ilk = !st; st = st || { f: [], a: [], w: '' };
  const kaydet = () => { try { st.f = st.f.slice(-200); st.a = st.a.slice(-200); localStorage.setItem(KEY, JSON.stringify(st)); } catch (_) {} };
  const people = {};
  async function kisiler(ids) {
    const need = ids.filter(id => id && !people[id]); if (!need.length) return;
    try { const r = await supabase.from('profiles').select('id,username,display_name,avatar_url').in('id', need); (r.data || []).forEach(p => { people[p.id] = p; }); } catch (_) {}
  }
  const ad = id => { const p = people[id]; return (p && (p.display_name || p.username)) || 'Bir üye'; };
  function avatar(id) {
    const w = document.createElement('span'); const u = safe(people[id] && people[id].avatar_url);
    if (u) { const i = document.createElement('img'); i.src = u; i.alt = ''; w.appendChild(i); }
    else { w.style.cssText = 'display:grid;place-items:center;background:linear-gradient(160deg,#3a3546,#22202b);font-size:17px;font-weight:700;color:var(--altin-0)'; w.textContent = ad(id).trim().charAt(0).toUpperCase(); }
    return w;
  }
  const profil = id => window.dispatchEvent(new CustomEvent('lef-open-profile', { detail: { id } }));
  const yenile = () => window.dispatchEvent(new Event('lef-rels-yenile'));

  let calisiyor = false, tekrar = false;
  async function kontrol() {
    if (calisiyor) { tekrar = true; return; } calisiyor = true;
    try {
      const [fr, wt] = await Promise.all([
        supabase.from('friendships').select('id,requester_id,addressee_id,status,created_at').or('addressee_id.eq.' + uid + ',requester_id.eq.' + uid).order('created_at', { ascending: false }).limit(100),
        supabase.from('wallet_tx').select('id,kind,amount,other_id,note,created_at').eq('user_id', uid).eq('kind', 'receive').order('created_at', { ascending: false }).limit(10)
      ]);
      const gelen = (fr.data || []).filter(r => r.status === 'pending' && r.addressee_id === uid && st.f.indexOf(r.id) < 0);
      const kabul = (fr.data || []).filter(r => r.status === 'accepted' && r.requester_id === uid && st.a.indexOf(r.id) < 0);
      const puan = (wt.data || []).filter(r => r.created_at > st.w);
      if (ilk && !st._tohum) {   // ilk açılış: eski kabul ve puanları bildirme, bekleyen istekleri bildir
        st._tohum = 1; kabul.forEach(r => st.a.push(r.id)); if (wt.data && wt.data[0]) st.w = wt.data[0].created_at; kaydet();
        kabul.length = 0; puan.length = 0;
      }
      await kisiler(gelen.map(r => r.requester_id).concat(kabul.map(r => r.addressee_id), puan.map(r => r.other_id)));
      gelen.slice(0, 3).reverse().forEach(r => {
        st.f.push(r.id);
        goster({ etiket: 'Arkadaşlık isteği', baslik: ad(r.requester_id), metin: 'Sana arkadaşlık isteği gönderdi.', ikon: avatar(r.requester_id), rozet: '!', renk: '#ff4d6d', anahtar: 'fr-' + r.id,
          tikla: () => profil(r.requester_id),
          butonlar: [{ ad: 'Kabul et', pri: true, fn: async () => { const x = await supabase.rpc('respond_friend_request', { req: r.id, accept: true }); if (x.error) return false;
              yenile(); goster({ etiket: 'Yeni arkadaş', baslik: ad(r.requester_id), metin: 'Artık arkadaşsınız!', ikon: avatar(r.requester_id), rozet: '✓', renk: '#3ecf8e', ses: 'odul', sure: 4000, tikla: () => profil(r.requester_id) }); } },
            { ad: 'Profili gör', fn: () => { profil(r.requester_id); } }] });
      });
      gelen.slice(3).forEach(r => st.f.push(r.id));
      kabul.slice(0, 3).forEach(r => {
        st.a.push(r.id);
        goster({ etiket: 'İstek kabul edildi', baslik: ad(r.addressee_id), metin: 'Arkadaşlık isteğini kabul etti.', ikon: avatar(r.addressee_id), rozet: '✓', renk: '#3ecf8e', ses: 'odul', tikla: () => profil(r.addressee_id) });
      });
      kabul.slice(3).forEach(r => st.a.push(r.id));
      if (kabul.length) yenile();
      puan.slice(0, 3).reverse().forEach(r => {
        goster({ etiket: 'Puan geldi', baslik: ad(r.other_id) + ' sana ' + Number(r.amount).toLocaleString('tr-TR') + ' puan gönderdi', metin: r.note || '', ikon: avatar(r.other_id), rozet: '★', renk: '#e8c766', ses: 'satin', tikla: () => profil(r.other_id) });
      });
      if (puan.length) { st.w = puan[0].created_at; window.dispatchEvent(new CustomEvent('lef-wallet', { detail: {} })); }
      kaydet();
    } catch (_) {}
    calisiyor = false; if (tekrar) { tekrar = false; kontrol(); }
  }
  let zt = 0; const yakinda = () => { clearTimeout(zt); zt = setTimeout(kontrol, 400); };
  try {
    supabase.channel('bld-' + uid)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friendships', filter: 'addressee_id=eq.' + uid }, yakinda)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friendships', filter: 'requester_id=eq.' + uid }, yakinda)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'wallet_tx', filter: 'user_id=eq.' + uid }, yakinda)
      .subscribe();
  } catch (_) {}
  setTimeout(kontrol, 2500);   // açılış ekranı bitsin
  setInterval(() => { if (!document.hidden) kontrol(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) yakinda(); });
})();
