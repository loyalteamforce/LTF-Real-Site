/* ============================================================
   GELEN MESAJLAR: kısa yazışmalar (oyun içi telefon)
   - Solda kişiler (son satır önizlemesi, okunmamış noktası), sağda yazışma: karşı tarafın balonları tek tek,
     "yazıyor" üç noktasıyla gelir; cevaplar alttaki seçenek çubuklarından seçilir.
   - Belge ekleri "Hızlı okuma" panelinde açılır (okuma.js).
   - Metinler data/mesajlar.json (özgün). Yol ve ödül sunucuda: mesaj_bitir (konu başına bir kez).
   - Telefonda liste → yazışma (geri okuyla); geniş ekranda iki sütun.
   ac(konuId?)
   ============================================================ */
import { T, esc, ses, azalt, tribute, rpc, uid, envanter, esyalar, esyaAd, hataMetni } from './kart-veri.js';
import { oku } from './okuma.js';

const css = document.createElement('style');
css.textContent = `
.ms{ position:fixed; inset:0; z-index:72; display:grid; place-items:center; background:rgba(4,6,14,.78); animation:msA 180ms ease-out both; }
@keyframes msA{ from{ opacity:0; } }
.ms-p{ position:relative; width:min(980px, calc(100vw - 48px)); height:min(600px, calc(100dvh - 64px)); display:grid; grid-template-columns:300px 1fr; border:1px solid rgba(255,255,255,.12); border-radius:4px 18px 4px 4px; overflow:hidden; background:#121626; animation:msY 220ms cubic-bezier(.2,.8,.2,1) both; }
@keyframes msY{ from{ transform:translateY(10px); opacity:.5; } }
html.ltf-azalt .ms, html.ltf-azalt .ms-p{ animation:none; }
.ms-sol{ display:flex; flex-direction:column; min-height:0; background:#171b2c; padding:22px 16px 16px; }
.ms-sol h2{ margin:0 0 10px; padding-bottom:10px; border-bottom:1px solid rgba(255,255,255,.14); font:600 16px/1.2 var(--sans,inherit); color:#fff; }
.ms-ls{ flex:1; min-height:0; overflow-y:auto; display:flex; flex-direction:column; gap:2px; }
.ms-k{ position:relative; display:grid; grid-template-columns:44px 1fr 14px; gap:10px; align-items:center; padding:10px 8px; border:1px solid transparent; border-bottom-color:rgba(255,255,255,.07); background:none; color:#fff; text-align:left; font:inherit; cursor:pointer; border-radius:2px; }
.ms-k[aria-current="true"]{ border-color:rgba(255,255,255,.85); background:rgba(255,255,255,.06); }
.ms-k b{ display:block; font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ms-k small{ display:block; font-size:12.5px; color:#AEB4C6; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:2px; }
.ms-k svg{ width:12px; height:12px; stroke:#AEB4C6; fill:none; stroke-width:2; }
.ms-k .ms-n{ position:absolute; top:8px; left:40px; width:9px; height:9px; border-radius:50%; background:#C9A43A; box-shadow:0 0 0 2px #171b2c; }
.ms-av{ width:44px; height:44px; border-radius:50%; background:#2a3150 center/cover no-repeat; display:grid; place-items:center; font:700 16px/1 var(--serif,inherit); color:#E6CF86; flex:none; }
.ms-sag{ display:flex; flex-direction:column; min-height:0; min-width:0; background:#1b2033; }
.ms-bas{ position:relative; padding:16px 64px 10px 24px; border-bottom:1px solid rgba(255,255,255,.14); margin:0 0 0; }
.ms-bas h3{ margin:0; font:600 17px/1.2 var(--sans,inherit); color:#fff; }
.ms-bas p{ margin:3px 0 0; font-size:12.5px; color:#AEB4C6; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ms-geri{ display:none; }
.ms-x{ position:absolute; top:10px; right:12px; width:44px; height:44px; display:grid; place-items:center; border:0; background:none; color:#fff; cursor:pointer; z-index:2; }
.ms-x svg, .ms-geri svg{ width:24px; height:24px; stroke:currentColor; stroke-width:1.5; fill:none; }
.ms-akis{ flex:1; min-height:0; overflow-y:auto; padding:14px 24px 18px; display:flex; flex-direction:column; gap:14px; scrollbar-width:thin; scrollbar-color:rgba(255,255,255,.3) transparent; }
.ms-m{ display:grid; grid-template-columns:40px auto; gap:10px; align-items:start; justify-content:start; max-width:86%; animation:msM 200ms ease-out both; }
@keyframes msM{ from{ opacity:0; transform:translateY(6px); } }
html.ltf-azalt .ms-m{ animation:none; }
.ms-m .ms-av{ width:40px; height:40px; font-size:14px; }
.ms-m small{ display:block; font-size:12px; color:#AEB4C6; margin:0 0 4px 2px; }
.ms-b{ display:inline-block; padding:9px 13px; border-radius:2px 10px 10px 10px; background:#2b3250; color:#F1F2F6; font-size:14.5px; line-height:1.45; white-space:pre-wrap; overflow-wrap:anywhere; }
.ms-m.ben{ grid-template-columns:auto 40px; justify-self:end; justify-content:end; }
.ms-m.ben > div{ text-align:right; }
.ms-m.ben .ms-b{ background:#C9A43A; color:#1a1405; border-radius:10px 2px 10px 10px; text-align:left; }
.ms-m.ben .ms-av{ grid-column:2; grid-row:1; }
.ms-yz{ display:inline-flex; gap:5px; padding:13px 14px; }
.ms-yz i{ width:7px; height:7px; border-radius:50%; background:#D4D7E2; animation:msYz 1s infinite ease-in-out; }
.ms-yz i:nth-child(2){ animation-delay:.15s; } .ms-yz i:nth-child(3){ animation-delay:.3s; }
@keyframes msYz{ 0%,60%,100%{ opacity:.35; transform:none; } 30%{ opacity:1; transform:translateY(-2px); } }
.ms-bel{ display:flex; align-items:center; gap:10px; min-width:220px; padding:10px 12px; border:1px solid rgba(255,255,255,.16); border-radius:2px 10px 10px 10px; background:#232a44; color:#fff; font:inherit; text-align:left; cursor:pointer; }
.ms-bel svg{ width:22px; height:22px; stroke:#C9A43A; fill:none; stroke-width:1.6; flex:none; }
.ms-bel b{ display:block; font-size:13.5px; } .ms-bel small{ margin:2px 0 0; font-size:11.5px; }
.ms-not{ align-self:center; font-size:12px; color:#AEB4C6; text-align:center; padding:4px 10px; }
.ms-not.ms-od{ color:#E6CF86; }
.ms-sc{ display:flex; flex-direction:column; gap:10px; padding:16px 24px calc(18px + env(safe-area-inset-bottom)); border-top:1px solid rgba(255,255,255,.1); background:#20263b; min-height:64px; }
.ms-sc:empty{ display:none; }
.ms-sc button{ min-height:44px; padding:8px 14px; border:1px solid rgba(255,255,255,.18); border-radius:2px; background:#2b3250; color:#fff; font:600 14.5px/1.3 var(--sans,inherit); cursor:pointer; transition:border-color 120ms, background 120ms, transform 100ms; }
.ms-sc button:hover{ border-color:#C9A43A; } .ms-sc button:active{ transform:scale(.99); background:#323a5c; }
.ms-sc button:disabled{ opacity:.5; cursor:default; }
.ms-tri{ margin:0 24px; padding:8px 0 0; font-size:11px; line-height:1.4; color:#8D94AA; }
.ms-bos{ margin:auto; color:#AEB4C6; font-size:13px; }
@media (max-width:759px){
  .ms{ background:#121626; }
  .ms-p{ width:100vw; height:100dvh; grid-template-columns:1fr; border:0; border-radius:0; }
  .ms-sol{ padding-top:calc(18px + env(safe-area-inset-top)); }
  .ms-sag{ position:absolute; inset:0; transform:translateX(100%); transition:transform 220ms cubic-bezier(.2,.8,.2,1); }
  .ms-p.yz .ms-sag{ transform:none; }
  html.ltf-azalt .ms-sag{ transition:none; }
  .ms-bas{ padding:calc(10px + env(safe-area-inset-top)) 56px 10px 56px; }
  .ms-geri{ display:grid; place-items:center; position:absolute; left:6px; top:calc(6px + env(safe-area-inset-top)); width:44px; height:44px; border:0; background:none; color:#fff; cursor:pointer; }
  .ms-x{ top:calc(6px + env(safe-area-inset-top)); }
  .ms-akis, .ms-sc{ padding-left:16px; padding-right:16px; }
  .ms-tri{ margin:0 16px; }
  .ms-m{ max-width:94%; }
}
`;
document.head.appendChild(css);

const OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
const GERI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
const BELGE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>';
const en = () => window.__lefDil === 'en';
const tx = a => (Array.isArray(a) ? (en() ? a[1] || a[0] : a[0]) : '');
const YOL = 'lefMesajYol';
const yolOku = () => { try { return JSON.parse(localStorage.getItem(YOL) || '{}'); } catch (_) { return {}; } };
const yolYaz = (k, y) => { try { const o = yolOku(); o[k] = y; localStorage.setItem(YOL, JSON.stringify(o)); } catch (_) {} };

let VERI = null;
async function veri() { if (!VERI) VERI = await (await fetch(new URL('./data/mesajlar.json', import.meta.url))).json(); return VERI; }

/* okunmamış var mı (menü noktası) */
export async function bekliyor() {
  try { if (!(await uid())) return false; const d = await rpc('mesaj_durum'); return (d.acik || []).some(k => !(d.biten || {})[k]); } catch (_) { return false; }
}

function avatar(k, ad) {
  const a = document.createElement('span'); a.className = 'ms-av'; a.setAttribute('aria-hidden', 'true');
  a.textContent = (ad || '?').trim().charAt(0).toLocaleUpperCase('tr');
  if (window.__varlik && k) window.__varlik('kisi/' + k).then(u => { if (u) { a.style.backgroundImage = `url("${u}")`; a.textContent = ''; } }).catch(() => {});
  return a;
}

let ACIK = null;
export async function ac(hedef) {
  if (ACIK) { ACIK.sec(hedef); return; }
  const w = document.createElement('div'); w.className = 'ms'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', T('Gelen mesajlar'));
  w.innerHTML = `<div class="ms-p"><div class="ms-sol"><h2>${T('Gelen mesajlar')}</h2><div class="ms-ls" role="list"></div></div>
    <div class="ms-sag" aria-live="polite"><div class="ms-bas"><button type="button" class="ms-geri" aria-label="${T('Geri')}">${GERI}</button><h3></h3><p></p></div><div class="ms-akis"><p class="ms-bos">${T('Yükleniyor…')}</p></div><div class="ms-sc"></div></div>
    <button type="button" class="ms-x" aria-label="${T('Kapat')}">${X}</button></div>`;
  const p = w.querySelector('.ms-p'), ls = w.querySelector('.ms-ls'), akis = w.querySelector('.ms-akis'), sc = w.querySelector('.ms-sc'), bas = w.querySelector('.ms-bas');
  const once = document.activeElement;
  let D = null, M = null, aktif = null, nesil = 0, BEN = '';
  const kapat = () => { nesil++; removeEventListener('keydown', tus, true); w.remove(); ACIK = null; ses('kapat'); if (once && once.focus) once.focus({ preventScroll: true }); bildir(); };
  const tus = e => { if (e.key === 'Escape' && !document.querySelector('.ok-w')) { e.stopPropagation(); if (p.classList.contains('yz') && innerWidth < 760) geri(); else kapat(); } };
  const geri = () => { nesil++; p.classList.remove('yz'); const b = ls.querySelector('[aria-current="true"]'); if (b) b.focus({ preventScroll: true }); };
  addEventListener('keydown', tus, true);
  w.querySelector('.ms-x').addEventListener('click', kapat);
  w.querySelector('.ms-geri').addEventListener('click', geri);
  document.body.appendChild(w); ses('ac');
  ACIK = { sec: id => { if (M) konuAc(id); } };

  try { [D, M] = await Promise.all([rpc('mesaj_durum'), veri()]); }
  catch (er) { akis.innerHTML = `<p class="ms-bos">${esc(hataMetni(er))}</p>`; return; }
  try { const { supabase } = await import('./config-temel.js'); const u = await uid(); const r = await supabase.from('profiles').select('display_name,username').eq('id', u).maybeSingle(); BEN = (r.data && (r.data.display_name || r.data.username)) || T('Sen'); } catch (_) { BEN = T('Sen'); }
  const E = await esyalar().catch(() => ({}));
  const konular = M.konular.filter(k => (D.acik || []).includes(k.id));
  const sonSatir = k => { const n = k.dugum[(D.biten || {})[k.id] || k.bas]; const m = (n.m || []).filter(Array.isArray).slice(-1)[0]; return tx(m); };

  function listeCiz() {
    ls.innerHTML = '';
    if (!konular.length) { ls.innerHTML = `<p class="ms-bos">${T('Henüz mesaj yok.')}</p>`; return; }
    konular.forEach(k => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ms-k'; b.dataset.id = k.id; b.setAttribute('role', 'listitem');
      b.setAttribute('aria-current', String(k.id === aktif));
      b.appendChild(avatar(k.kart || k.id, tx(k.kisi)));
      const t = document.createElement('span'); t.innerHTML = '<b></b><small></small>'; t.querySelector('b').textContent = tx(k.kisi); t.querySelector('small').textContent = sonSatir(k);
      b.appendChild(t); b.insertAdjacentHTML('beforeend', OK);
      if (!(D.biten || {})[k.id]) b.insertAdjacentHTML('beforeend', `<i class="ms-n" aria-label="${T('Okunmamış')}"></i>`);
      b.addEventListener('click', () => konuAc(k.id));
      ls.appendChild(b);
    });
  }

  const bekle = (ms, n) => new Promise(r => setTimeout(() => r(n === nesil), azalt() ? 0 : ms));
  const asagi = () => { akis.scrollTop = akis.scrollHeight; };
  function balon(k, m, ben) {
    const d = document.createElement('div'); d.className = 'ms-m' + (ben ? ' ben' : '');
    d.appendChild(avatar(ben ? null : (k.kart || k.id), ben ? BEN : tx(k.kisi)));
    const ic = document.createElement('div'); ic.innerHTML = '<small></small>'; ic.querySelector('small').textContent = ben ? BEN : tx(k.kisi);
    if (m && m.oku) {
      const bl = (M.belgeler || {})[m.oku] || {};
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ms-bel';
      b.innerHTML = `${BELGE}<span><b></b><small>${T('Dokun, oku')}</small></span>`; b.querySelector('b').textContent = tx(bl.baslik);
      b.addEventListener('click', () => oku({ baslik: tx(bl.baslik), metin: tx(bl.metin) }));
      ic.appendChild(b);
    } else if (m === 'yaz') { const s = document.createElement('span'); s.className = 'ms-b ms-yz'; s.setAttribute('aria-label', T('Yazıyor')); s.innerHTML = '<i></i><i></i><i></i>'; ic.appendChild(s); }
    else { const s = document.createElement('span'); s.className = 'ms-b'; s.textContent = typeof m === 'string' ? m : tx(m); ic.appendChild(s); }
    d.appendChild(ic); akis.appendChild(d); asagi();
    return d;
  }
  // bir düğümün mesajlarını sırayla göster (canlı: yazıyor noktalarıyla; hızlı: hemen)
  async function dugum(k, id, canli, n) {
    for (const m of (k.dugum[id].m || [])) {
      if (canli) {
        const y = balon(k, 'yaz'); if (!(await bekle(Math.min(1400, 450 + 18 * String(tx(m) || '').length), n))) return false;
        y.remove(); ses('mesaj');
      }
      balon(k, m);
      if (canli && !(await bekle(220, n))) return false;
    }
    return true;
  }

  async function konuAc(id) {
    const k = konular.find(x => x.id === id); if (!k) return;
    aktif = id; const n = ++nesil;
    ls.querySelectorAll('.ms-k').forEach(b => b.setAttribute('aria-current', String(b.dataset.id === id)));
    p.classList.add('yz');
    bas.querySelector('h3').textContent = tx(k.kisi); bas.querySelector('p').textContent = tx(k.durum);
    akis.innerHTML = ''; sc.innerHTML = '';
    if (k.kart && /^(dal|lotm)--/.test(k.kart)) { const t = document.createElement('p'); t.className = 'ms-tri'; t.textContent = tribute(); akis.appendChild(t); }
    const biten = (D.biten || {})[k.id], eski = yolOku()[k.id];
    if (biten) {   // bitmiş yazışma: kayıtlı yol varsa aynen, yoksa baş ve son; "Yeniden oku" etkileşimli tekrar (ödül yok)
      const yol = Array.isArray(eski) && eski[eski.length - 1] === biten ? eski : null;
      await dugum(k, k.bas, false, n);
      if (yol) { let d = k.bas; for (const h of yol) { const s = (k.dugum[d].s || []).find(x => x[0] === h); if (s) balon(k, tx(s.slice(1)), true); await dugum(k, h, false, n); d = h; } }
      else { const not = document.createElement('p'); not.className = 'ms-not'; not.textContent = '…'; akis.appendChild(not); await dugum(k, biten, false, n); }
      const not = document.createElement('p'); not.className = 'ms-not'; not.textContent = T('Yazışma bitti'); akis.appendChild(not); asagi();
      const b = document.createElement('button'); b.type = 'button'; b.textContent = T('Yeniden oku'); b.addEventListener('click', () => oyna(k, ++nesil, true)); sc.appendChild(b);
      return;
    }
    oyna(k, n, false);
  }

  async function oyna(k, n, tekrar) {
    akis.querySelectorAll('.ms-m, .ms-not').forEach(x => x.remove()); sc.innerHTML = '';
    let d = k.bas; const yol = [];
    for (;;) {
      if (!(await dugum(k, d, true, n))) return;
      const node = k.dugum[d];
      if (node.son) break;
      const h = await new Promise(r => {
        sc.innerHTML = '';
        node.s.forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.textContent = tx(s.slice(1)); b.addEventListener('click', () => { sc.innerHTML = ''; balon(k, tx(s.slice(1)), true); r(s[0]); }); sc.appendChild(b); });
        const f = sc.querySelector('button'); if (f && innerWidth >= 760) f.focus({ preventScroll: true });
      });
      if (n !== nesil) return;
      yol.push(h); d = h;
      if (!(await bekle(350, n))) return;
    }
    yolYaz(k.id, yol);
    const not = document.createElement('p'); not.className = 'ms-not'; not.textContent = T('Yazışma bitti'); akis.appendChild(not);
    if (!tekrar) {
      try {
        const r = await rpc('mesaj_bitir', { p_konu: k.id, p_yol: yol });
        D.biten = Object.assign({}, D.biten, { [k.id]: r.son });
        if (r.yeni) {
          const od = document.createElement('p'); od.className = 'ms-not ms-od';
          od.textContent = T('Ödül') + ': ' + (k.odul || []).map(o => (o.n > 1 ? o.n + ' × ' : '') + (o.t === 'esya' ? esyaAd(o.id, E) : o.t === 'puan' ? T('Puan') : '')).join(' · ');
          akis.appendChild(od); ses('odul.al'); envanter(true);
        }
      } catch (er) { const e2 = document.createElement('p'); e2.className = 'ms-not'; e2.textContent = hataMetni(er); akis.appendChild(e2); }
      listeCiz(); bildir();
    }
    asagi();
  }

  listeCiz();
  const ilk = hedef && konular.some(k => k.id === hedef) ? hedef : innerWidth >= 760 && konular[0] ? (konular.find(k => !(D.biten || {})[k.id]) || konular[0]).id : null;
  if (ilk) konuAc(ilk);
  else { akis.innerHTML = `<p class="ms-bos">${T('Bir kişi seç.')}</p>`; const b = ls.querySelector('.ms-k'); if (b) b.focus({ preventScroll: true }); }
}

function bildir() { bekliyor().then(v => { window.__lefMesajBekliyor = v; dispatchEvent(new Event('lef-mesaj-nokta')); }); }
window.__lefMesaj = { ac, bekliyor };
