/* ============================================================
   YILDIZ TOZU MAĞAZASI — tozla kalıcı havuzdan seçilen kartın bir kopyası (yildiz-tozu-kurulum.sql).
   toz_durum() / toz_al(p_urun, p_kart). Fiyat ve aylık sınır sunucudadır; burada yalnız gösterilir.
   Kopya kartlar takımyıldız kristali açar (kart-cekilis.js detay()).
   ac() — alt ekran; window.__lefToz = { ac, yenile, toz }
   ============================================================ */
import { supabase } from './config-temel.js';
import { ac as ekranAc } from './alt-ekran.js';
const T = s => (window.__lefT ? window.__lefT(s) : s);
const Tn = (s, ...n) => { let i = 0; return T(s).replace(/#/g, () => n[i++]); };
const ses = a => { try { window.__lefSes && window.__lefSes.play(a); } catch (_) {} };
const fmt = n => Number(n || 0).toLocaleString(window.__lefDil === 'en' ? 'en-US' : 'tr-TR');
export const TOZ_IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4Z"/><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z"/></svg>';

const css = document.createElement('style');
css.textContent = `
.tz{ display:flex; flex-direction:column; gap:20px; }
.tz-bas{ display:flex; align-items:center; gap:14px; padding:16px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); border-radius:14px; }
.tz-bas svg{ width:30px; height:30px; flex:none; fill:var(--altin-1,#C9A43A); }
.tz-bas div{ flex:1; min-width:0; } .tz-bas small{ display:block; font-size:11px; letter-spacing:.1em; text-transform:uppercase; color:var(--yazi-2); }
.tz-bas b{ display:block; font-size:28px; font-variant-numeric:tabular-nums; line-height:1.15; }
.tz h3{ display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin:0 0 8px; font-size:11px; font-weight:600; letter-spacing:.12em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.tz h3 em{ font-style:normal; letter-spacing:0; text-transform:none; font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.tz-l{ display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:8px; }
.tz-k{ position:relative; display:flex; flex-direction:column; align-items:flex-start; gap:2px; min-height:64px; padding:10px 12px; border-radius:12px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:var(--gece-1,#10162B); color:var(--yazi-1); font:inherit; text-align:left; cursor:pointer; transition:border-color .2s, transform 100ms ease-out; }
.tz-k:active{ transform:scale(.98); }
.tz-k b{ font-size:14px; font-weight:600; max-width:100%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.tz-k small{ font-size:11px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.tz-k[data-n="5"] b{ color:var(--nadir-5,#C9A43A); } .tz-k[data-n="4"] b{ color:var(--nadir-4,#B48CE0); }
.tz-k[aria-pressed="true"]{ border-color:var(--altin-1,#C9A43A); box-shadow:inset 0 0 0 1px var(--altin-1,#C9A43A); }
.tz-k.tam small{ color:var(--altin-1,#C9A43A); }
.tz-al{ position:sticky; bottom:calc(8px + env(safe-area-inset-bottom)); width:100%; height:50px; border:0; border-radius:12px; background:var(--altin-1,#C9A43A); color:var(--murekkep-1,#141414); font:inherit; font-weight:700; font-size:15px; cursor:pointer; transition:opacity .2s, transform 100ms ease-out; }
.tz-al:active{ transform:scale(.98); } .tz-al:disabled{ background:var(--gece-2,#1a2138); color:var(--yazi-2); box-shadow:inset 0 0 0 1px var(--cizgi-koyu,rgba(255,255,255,.12)); cursor:default; }
.tz-al.onay{ background:var(--yazi-1); }
.tz-not{ margin:0; font-size:12px; line-height:1.55; color:var(--yazi-2); }
.tz-msg{ margin:0; min-height:18px; font-size:13px; color:var(--yazi-2); text-align:center; }`;
document.head.appendChild(css);

let D = null;
export async function yenile() {
  try { const { data, error } = await supabase.rpc('toz_durum'); if (!error && data) { D = data; window.dispatchEvent(new CustomEvent('lef-toz', { detail: { toz: D.toz } })); } } catch (_) {}
  return D;
}

async function kartlar() {
  try { if (window.__lefKart && window.__lefKart.kartlar) { const a = await window.__lefKart.kartlar(); if (a && a.length) return a; } } catch (_) {}
  const r = await supabase.from('kartlar').select('id,ad,rol,nadirlik,sira').eq('aktif', true).order('sira');
  return r.error ? [] : (r.data || []);
}
async function sahip() {
  try {
    const s = await supabase.auth.getSession(), u = s && s.data && s.data.session && s.data.session.user.id; if (!u) return {};
    const r = await supabase.from('kart_sahip').select('kart_id,adet').eq('user_id', u); const o = {}; (r.data || []).forEach(x => o[x.kart_id] = x.adet); return o;
  } catch (_) { return {}; }
}

export async function ac(hedef) {
  const kap = document.createElement('div'); kap.className = 'tz';
  kap.innerHTML = `<p class="tz-msg">${T('Yükleniyor…')}</p>`;
  // hedef verilirse (Mağaza merkezi sekmesi) ayrı ekran açmadan oraya çizilir
  if (hedef && hedef.nodeType === 1) hedef.replaceChildren(kap); else ekranAc({ baslik: 'Yıldız Tozu', icerik: kap });
  const [d, all, own] = await Promise.all([yenile(), kartlar(), sahip()]);
  if (!kap.isConnected) return;
  if (!d) { kap.innerHTML = `<p class="tz-not">${T('Yıldız Tozu için giriş yap.')}</p>`; return; }
  let secili = null, onay = false;
  kap.innerHTML = `<div class="tz-bas">${TOZ_IKON}<div><small>${T('Yıldız Tozu')}</small><b class="tz-b"></b></div></div>
    <p class="tz-not">${T('Kopya 4★ kart 2, kopya 5★ kart 10 toz verir; kart altı kristalini açmışsa 5 ve 25. Puan iadesi aynen sürer. Tozla seçtiğin kartın bir kopyasını alırsın; her kopya bir takımyıldız kristali açar.')}</p>
    <section data-u="kart5"><h3>${T('5★ kart')}<em></em></h3><div class="tz-l"></div></section>
    <section data-u="kart4"><h3>${T('4★ kart')}<em></em></h3><div class="tz-l"></div></section>
    <p class="tz-not">${T('Sınırlı Seri kartları tozla alınamaz. Sınırlar her ayın başında yenilenir.')}</p>
    <p class="tz-msg" role="status"></p>
    <button type="button" class="tz-al" disabled></button>`;
  const al = kap.querySelector('.tz-al'), msg = kap.querySelector('.tz-msg');
  const urun = id => D.urunler.find(u => u.id === id);
  function ciz() {
    kap.querySelector('.tz-b').textContent = fmt(D.toz);
    D.urunler.forEach(u => {
      const sec = kap.querySelector(`[data-u="${u.id}"]`);
      sec.querySelector('h3 em').textContent = Tn('# toz · bu ay #/#', u.fiyat, u.alinan, u.sinir);
    });
    if (!secili) { al.disabled = true; al.textContent = T('Bir kart seç'); al.classList.remove('onay'); return; }
    const u = urun(secili.u), k = secili.k;
    const dolu = u.alinan >= u.sinir, az = D.toz < u.fiyat;
    al.disabled = dolu || az;
    al.classList.toggle('onay', onay && !al.disabled);
    al.textContent = dolu ? T('Bu ayın sınırı doldu') : az ? Tn('Yeterli toz yok (# gerekli)', u.fiyat) : onay ? Tn('Onayla: # · # toz', k.ad, u.fiyat) : Tn('# al · # toz', k.ad, u.fiyat);
  }
  const kristalVar = k => Math.max(0, Math.min(6, (own[k.id] || 0) - 1));
  const kutu = (u, n) => {
    const l = kap.querySelector(`[data-u="${u}"] .tz-l`);
    all.filter(k => Number(k.nadirlik) === n && !/^ltf--/.test(k.id))
      .sort((a, b) => ((own[b.id] || 0) > 0) - ((own[a.id] || 0) > 0) || (a.sira || 0) - (b.sira || 0))
      .forEach(k => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tz-k'; b.dataset.n = n; b.setAttribute('aria-pressed', 'false');
        const a = own[k.id] || 0, c = Math.max(0, Math.min(6, a - 1));
        b.innerHTML = '<b></b><small></small>'; b.querySelector('b').textContent = k.ad;
        b.querySelector('small').textContent = a ? Tn('Kristal #/6', c) : T('Sende yok');
        if (c >= 6) b.classList.add('tam');
        b.addEventListener('click', () => {
          kap.querySelectorAll('.tz-k[aria-pressed="true"]').forEach(x => x.setAttribute('aria-pressed', 'false'));
          b.setAttribute('aria-pressed', 'true'); secili = { u, k, b }; onay = false; ses('tik');
          msg.textContent = kristalVar(k) >= 6 ? T('Bu kartın kristalleri tam; yeni kopya kristal açmaz.') : ''; ciz();
        });
        l.appendChild(b);
      });
  };
  kutu('kart5', 5); kutu('kart4', 4);
  al.addEventListener('click', async () => {
    if (!secili || al.disabled) return;
    if (!onay) { onay = true; ses('tik'); ciz(); return; }
    al.disabled = true;
    try {
      const { data, error } = await supabase.rpc('toz_al', { p_urun: secili.u, p_kart: secili.k.id }); if (error) throw error;
      const tamdi = kristalVar(secili.k) >= 6;
      D = data; own[secili.k.id] = (own[secili.k.id] || 0) + 1;
      const a = own[secili.k.id], c = Math.max(0, Math.min(6, a - 1)), sm = secili.b.querySelector('small');
      sm.textContent = Tn('Kristal #/6', c); secili.b.classList.toggle('tam', c >= 6);
      ses('esya'); if (window.__lefEsya) window.__lefEsya([{ ad: secili.k.ad, adet: 1 }]);
      msg.textContent = data.kart && data.kart.yeni ? Tn('# koleksiyonuna eklendi.', secili.k.ad) : tamdi ? Tn('# kopyası alındı.', secili.k.ad) : Tn('# için bir kristal açıldı.', secili.k.ad);
      try { if (window.__lefKart && window.__lefKart.temizle) window.__lefKart.temizle(); } catch (_) {}
      window.dispatchEvent(new CustomEvent('lef-toz', { detail: { toz: D.toz } }));
    } catch (e) {
      const m = (e && e.message) || ''; ses('hata');
      msg.textContent = /sinir/.test(m) ? T('Bu ayın sınırı doldu') : /insufficient/.test(m) ? T('Yeterli toz yok') : T('Alınamadı. Biraz sonra tekrar dene.');
      await yenile();
    }
    onay = false; ciz();
  });
  ciz();
}
window.__lefToz = { ac, yenile, toz: () => D && D.toz };
