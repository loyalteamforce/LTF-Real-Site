/* ============================================================
   ÇEKİLİŞ AYRINTILARI + GEÇMİŞ — alt ekran, iki sekme.
   - Ayrıntılar: fiyat, temel ve garantiler dahil ortalama oranlar, garantiler, kopya iadesi, kart havuzu,
     oyuncunun kendi sayaçları (kart_sans). Oranlar kart_cek() ile birebir aynıdır; değişirse burası da değişir.
   - Geçmiş: sunucudaki kart_cek_gecmis (cekilis-gecmis-kurulum.sql), 10'ar satır, son 6 ay.
   ac('ayrinti' | 'gecmis'), gecmisGetir(sayfa) -> { satir: [{ad, nadirlik, zaman}], toplam }
   ============================================================ */
import { supabase } from './config-temel.js';
import { ac as ekranAc } from './alt-ekran.js';
const T = s => (window.__lefT ? window.__lefT(s) : s);
const Tn = (s, ...n) => { let i = 0; return T(s).replace(/#/g, () => n[i++]); };
const ses = a => { try { window.__lefSes && window.__lefSes.play(a); } catch (_) {} };
const en = () => window.__lefDil === 'en';
const fmt = n => Number(n || 0).toLocaleString(en() ? 'en-US' : 'tr-TR');
const SAY = 10, FIYAT = 160;
const yz = v => en() ? v + '%' : '%' + String(v).replace('.', ',');

const css = document.createElement('style');
css.textContent = `
.cb-sek{ display:flex; gap:4px; padding:4px; margin-bottom:18px; border-radius:12px; background:var(--gece-1,#10162B); }
.cb-sek button{ flex:1; height:40px; border:0; border-radius:9px; background:none; color:var(--yazi-2); font:inherit; font-size:14px; font-weight:600; cursor:pointer; transition:background .2s, color .2s; }
.cb-sek button[aria-selected="true"]{ background:var(--gece-0,#0A0F22); color:var(--yazi-1); box-shadow:inset 0 -2px 0 var(--altin-1,#C9A43A); }
.cb h3{ margin:22px 0 8px; font-size:11px; font-weight:600; letter-spacing:.12em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.cb h3:first-child{ margin-top:0; }
.cb p{ margin:0 0 8px; font-size:13px; line-height:1.55; color:var(--yazi-2); }
.cb table{ width:100%; border-collapse:collapse; font-size:14px; font-variant-numeric:tabular-nums; }
.cb th{ padding:0 0 8px; font-size:11px; font-weight:500; letter-spacing:.06em; color:var(--yazi-2); text-align:right; }
.cb th:first-child, .cb td:first-child{ text-align:left; }
.cb td{ height:44px; border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); text-align:right; color:var(--yazi-1); }
.cb tr[data-n="5"] td:first-child{ color:var(--nadir-5,#C9A43A); } .cb tr[data-n="4"] td:first-child{ color:var(--nadir-4,#B48CE0); } .cb tr[data-n="3"] td:first-child{ color:var(--nadir-3,#79B8FF); }
.cb ul{ margin:0; padding:0; list-style:none; border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); }
.cb li{ display:flex; align-items:center; gap:12px; min-height:44px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); font-size:14px; }
.cb li em{ flex:none; width:44px; font-style:normal; font-size:11px; letter-spacing:.04em; color:var(--r,var(--yazi-2)); }
.cb li b{ flex:1; min-width:0; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.cb li[data-n="5"] b{ color:var(--nadir-5,#C9A43A); } .cb li[data-n="4"] b{ color:var(--nadir-4,#B48CE0); }
.cb li time, .cb li small{ flex:none; font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.cb ul.cb-uzun li b{ white-space:normal; padding:11px 0; line-height:1.45; }
.cb-say{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; }
.cb-say div{ padding:12px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); border-radius:12px; }
.cb-say small{ display:block; font-size:11px; color:var(--yazi-2); line-height:1.3; }
.cb-say b{ display:block; margin-top:4px; font-size:20px; font-variant-numeric:tabular-nums; }
.cb-sf{ display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:14px; }
.cb-sf button{ height:40px; min-width:96px; padding:0 14px; border-radius:10px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:none; color:var(--yazi-1); font:inherit; font-size:13px; cursor:pointer; }
.cb-sf button:disabled{ opacity:.35; cursor:default; }
.cb-sf span{ font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.cb-bos{ padding:28px 0; text-align:center; font-size:14px; color:var(--yazi-2); }`;
document.head.appendChild(css);

let kartCache = null;
async function kartlar() {
  if (kartCache) return kartCache;
  try { if (window.__lefKart && window.__lefKart.kartlar) kartCache = await window.__lefKart.kartlar(); } catch (_) {}
  if (!kartCache || !kartCache.length) {
    const r = await supabase.from('kartlar').select('id,ad,rol,nadirlik,sira').eq('aktif', true).order('sira');
    kartCache = r.error ? [] : (r.data || []);
  }
  return kartCache;
}

export async function gecmisGetir(sayfa = 0) {
  const [r, all] = await Promise.all([
    supabase.from('kart_cek_gecmis').select('kart_id,nadirlik,created_at', { count: 'exact' }).order('id', { ascending: false }).range(sayfa * SAY, sayfa * SAY + SAY - 1),
    kartlar()
  ]);
  if (r.error) throw r.error;
  const ad = {}; all.forEach(k => ad[k.id] = k.ad);
  const satir = (r.data || []).slice(0, SAY).map(x => ({ ad: ad[x.kart_id] || x.kart_id, nadirlik: Number(x.nadirlik) || 3, zaman: x.created_at }));
  return { satir, toplam: r.count != null ? r.count : satir.length };
}
export const zamanYaz = t => { try { return new Date(t).toLocaleString(en() ? 'en-GB' : 'tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (_) { return ''; } };

async function ayrinti(g) {
  g.innerHTML = `<div class="cb">
    <h3>${T('Senin sayaçların')}</h3><div class="cb-say" hidden></div><p class="cb-girsiz" hidden>${T('Sayaçlarını görmek için giriş yap.')}</p>
    <h3>${T('Oranlar')}</h3>
    <table><thead><tr><th>${T('Nadirlik')}</th><th>${T('Temel')}</th><th>${T('Garantiler dahil')}</th></tr></thead><tbody>
      <tr data-n="5"><td>5★</td><td>${yz(0.6)}</td><td>≈ ${yz(1.8)}</td></tr>
      <tr data-n="4"><td>4★</td><td>${yz(5.1)}</td><td>≈ ${yz(11.7)}</td></tr>
      <tr data-n="3"><td>3★</td><td>${yz(94.3)}</td><td>≈ ${yz(86.5)}</td></tr></tbody></table>
    <p style="margin-top:10px">${T('"Garantiler dahil" oran, sayaçlar hesaba katıldığında uzun vadede beklenen ortalamadır. Ortalama 55 çekilişte bir 5★ gelir.')}</p>
    <h3>${T('Garantiler')}</h3>
    <ul class="cb-uzun">
      <li><b>${T('5★: 74. çekilişten sonra her çekilişte şans %6 artar, en geç 90. çekilişte kesin.')}</b></li>
      <li><b>${T('4★ ya da üstü: her 10 çekilişte en az bir kez.')}</b></li>
      <li><b>${T('Sınırlı Seri: 5★ çıktığında %8 ihtimalle gelir; hiç çıkmazsa en geç 250. çekilişte kesin.')}</b></li>
    </ul>
    <p style="margin-top:10px">${T('Sayaçlar iki afiş arasında ortaktır.')}</p>
    <h3>${T('Fiyat ve iade')}</h3>
    <ul><li><b>${T('1 çekiliş')}</b><small>${fmt(FIYAT)} ${T('puan')}</small></li><li><b>${T('10 çekiliş')}</b><small>${fmt(FIYAT * 10)} ${T('puan')}</small></li>
      <li><b>${T('Kopya kart iadesi')}</b><small>3★ 5 · 4★ 40 · 5★ 160</small></li>
      <li><b>${T('Kopya kart Yıldız Tozu')}</b><small>4★ 2 · 5★ 10</small></li></ul>
    <h3>${T('Sınırlı Seri kartları')}</h3><ul class="cb-ss"></ul>
    <h3>${T('Kalıcı havuz')}</h3><ul class="cb-hv"></ul>
    <p style="margin-top:10px">${T('Gerçek para yok: çekilişler yalnızca oyunda kazanılan puanla yapılır. Sonucu sunucu belirler.')}</p></div>`;
  const all = await kartlar();
  const ss = all.filter(k => /^ltf--/.test(k.id) && Number(k.nadirlik) === 5), hv = all.filter(k => !/^ltf--/.test(k.id));
  const ul = g.querySelector('.cb-ss');
  ss.forEach(k => { const li = document.createElement('li'); li.dataset.n = '5'; li.innerHTML = '<em>5★</em><b></b><small></small>'; li.querySelector('b').textContent = k.ad; li.querySelector('small').textContent = k.rol || ''; ul.appendChild(li); });
  if (!ss.length) ul.remove();
  const hvUl = g.querySelector('.cb-hv');
  [5, 4, 3].forEach(n => { const li = document.createElement('li'); li.dataset.n = n; li.innerHTML = `<em>${n}★</em><b></b><small></small>`; li.querySelector('b').textContent = T('Tarih kartları'); li.querySelector('small').textContent = Tn('# kart', hv.filter(k => Number(k.nadirlik) === n).length); hvUl.appendChild(li); });
  try {
    const s = await supabase.auth.getSession(), u = s && s.data && s.data.session && s.data.session.user.id;
    if (!u) { g.querySelector('.cb-girsiz').hidden = false; return; }
    const r = await supabase.from('kart_sans').select('pity5,pity4,pity_ss,toplam').eq('user_id', u).maybeSingle();
    const d = r.data || { pity5: 0, pity4: 0, pity_ss: 0, toplam: 0 }, say = g.querySelector('.cb-say');
    say.innerHTML = `<div><small>${T('5★ garantiye')}</small><b>${Math.max(1, 90 - (d.pity5 || 0))}</b></div><div><small>${T('4★ garantiye')}</small><b>${Math.max(1, 10 - (d.pity4 || 0))}</b></div><div><small>${T('Sınırlı Seri garantiye')}</small><b>${Math.max(1, 250 - (d.pity_ss || 0))}</b></div>`;
    say.hidden = false;
    const p = document.createElement('p'); p.style.marginTop = '8px'; p.textContent = Tn('Toplam # çekiliş yaptın. Kutulardaki sayılar en geç kaç çekiliş kaldığını gösterir.', fmt(d.toplam || 0)); say.after(p);
  } catch (_) {}
}

async function gecmis(g) {
  let s = 0;
  g.innerHTML = `<div class="cb"><ul class="cb-gl"></ul><div class="cb-sf"><button type="button" data-y="-1">${T('Önceki')}</button><span></span><button type="button" data-y="1">${T('Sonraki')}</button></div>
    <p style="margin-top:14px">${T('Son 6 ayın çekilişleri. Kayıtlar 14 Aralık 2026\'dan itibaren tutulur.')}</p></div>`;
  const ul = g.querySelector('.cb-gl'), sy = g.querySelector('.cb-sf span'), [ge, il] = g.querySelectorAll('.cb-sf button');
  async function ciz() {
    ge.disabled = il.disabled = true;
    try {
      const sess = await supabase.auth.getSession();
      if (!(sess && sess.data && sess.data.session)) { ul.innerHTML = `<li class="cb-bos">${T('Geçmişini görmek için giriş yap.')}</li>`; g.querySelector('.cb-sf').hidden = true; return; }
      const { satir, toplam } = await gecmisGetir(s), top = Math.max(1, Math.ceil(toplam / SAY));
      ul.innerHTML = satir.length ? '' : `<li class="cb-bos">${T('Henüz çekiliş yok.')}</li>`;
      satir.forEach(k => { const li = document.createElement('li'); li.dataset.n = k.nadirlik; li.innerHTML = `<em>${k.nadirlik}★</em><b></b><time></time>`; li.querySelector('b').textContent = k.ad; li.querySelector('time').textContent = zamanYaz(k.zaman); ul.appendChild(li); });
      sy.textContent = (s + 1) + ' / ' + top; ge.disabled = s === 0; il.disabled = s >= top - 1;
    } catch (_) { ul.innerHTML = `<li class="cb-bos">${T('Geçmiş şu an yüklenemedi.')}</li>`; }
  }
  g.querySelector('.cb-sf').addEventListener('click', e => { const b = e.target.closest('[data-y]'); if (!b || b.disabled) return; s += Number(b.dataset.y); ses('sekme'); ciz(); });
  ciz();
}

export function ac(sekme = 'ayrinti') {
  const kap = document.createElement('div');
  kap.innerHTML = `<div class="cb-sek" role="tablist" aria-label="${T('Çekiliş bilgisi')}"><button type="button" role="tab" data-s="ayrinti">${T('Ayrıntılar')}</button><button type="button" role="tab" data-s="gecmis">${T('Geçmiş')}</button></div><div class="cb-ic"></div>`;
  const ic = kap.querySelector('.cb-ic');
  const sec = (k, sesli) => {
    kap.querySelectorAll('.cb-sek button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.s === k)));
    if (sesli) ses('sekme');
    (k === 'gecmis' ? gecmis : ayrinti)(ic);
  };
  kap.querySelector('.cb-sek').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b && b.getAttribute('aria-selected') !== 'true') sec(b.dataset.s, true); });
  ekranAc({ baslik: 'Çekiliş', icerik: kap });
  sec(sekme);
}
window.__lefCekilisBilgi = { ac, gecmisGetir };
