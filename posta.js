/* ============================================================
   POSTA KUTUSU + KOD KULLAN + "EŞYA ALINDI" PENCERESİ
   - Düzen oyunlardaki posta kutusu gibi: solda mektup listesi, sağda mektup; altta "Okunanları sil" · "Hepsini al" · "Sil".
     Telefonda dikey ekranda önce liste, mektuba dokununca mektup açılır (‹ ile listeye döner).
   - Ekli puan "Al" ile cüzdana geçer, sonra "Eşya alındı" penceresi çıkar.
   - Sağ üstte "Kod kullan": etkinlik kodlarıyla ödül.
   - Veritabanı: posta_listem / posta_oku / posta_al / posta_hepsini_al / posta_okunanlari_sil / kod_kullan.
   - Ana sayfada başlığın sağında zarf düğmesi (okunmamış varsa kırmızı nokta). window.__lefPosta.open() ile de açılır.
   - window.__lefEsya([{ ad, adet }]) başka yerlerden de "Eşya alındı" penceresini açar.
   ============================================================ */
import { supabase } from './config.js';

(async function () {
  if (window.__lefPosta) return;
  let uid = null;
  try { const s = await supabase.auth.getSession(); uid = s.data.session && s.data.session.user.id; } catch (_) {}
  if (!uid) return;
  window.__lefPosta = { open: () => ac() };
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Number(n || 0).toLocaleString('tr-TR');

  const SV = {
    zarf: '<svg viewBox="0 0 32 32"><rect x="3" y="8" width="26" height="17" rx="1.5"/><path d="m3.5 9 12.5 9 12.5-9"/><path d="M8 4.5h16v6"/></svg>',
    mektup: '<svg viewBox="0 0 64 64"><path d="M10 26 32 11l22 15v26H10z" fill="#f4f1ea" stroke="#9a9a9a" stroke-width="1.4"/><rect x="16" y="18" width="32" height="24" fill="#fff" stroke="#c8c8c8" stroke-width="1"/><path d="M20 24h24M20 28h20M20 32h22M20 36h14" stroke="#b9b9b9" stroke-width="1.2"/><path d="M10 26l22 16 22-16v26H10z" fill="#ebe7de" stroke="#9a9a9a" stroke-width="1.4"/><path d="M10 52l17-13M54 52 37 39" stroke="#b5b0a5" stroke-width="1.2"/><circle cx="32" cy="12" r="3.2" fill="#b4483a"/></svg>',
    pin: '<svg viewBox="0 0 10 14"><path d="M5 1v8M2.5 3.5h5M5 9l-1.2 4M5 9l1.2 4" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>',
    yildiz: '<svg viewBox="0 0 20 20"><path d="m10 1.8 2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8L6 11.8l-4.3-4 5.8-.7z" fill="#E8B33A"/></svg>',
    kapat: '<svg viewBox="0 0 32 32"><path d="M5 5 27 27M27 5 5 27" stroke="currentColor" stroke-width="1.6"/><path d="M16 12.5 19.5 16 16 19.5 12.5 16z" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
    bilgi: '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#fff"/><path d="M10 8.6v5.6" stroke="#222" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="5.6" r="1.25" fill="#222"/></svg>',
    cop: '<svg viewBox="0 0 20 20"><path d="M4 5.5h12M8 5.5V3.8h4v1.7M5.5 5.5l.8 11h7.4l.8-11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    al: '<svg viewBox="0 0 20 20"><path d="M10 3.5v9M6.5 9 10 12.5 13.5 9M4.5 15.5h11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    geri: '<svg viewBox="0 0 20 20"><path d="m12.5 4-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tik: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="rgba(20,22,30,.55)" stroke="#fff" stroke-width="1.6"/><path d="m7.5 12.3 3 3 6-6.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    puan: '<svg viewBox="0 0 40 40"><path d="M20 4 33 20 20 36 7 20z" fill="#E9C766"/><path d="M20 4 33 20H7z" fill="#F6DE93"/><path d="M20 4v32M7 20h26" stroke="#B8902E" stroke-width="1"/></svg>',
    kutu: '<svg viewBox="0 0 40 40"><path d="M20 3.5 34.3 11.8v16.4L20 36.5 5.7 28.2V11.8z" fill="none" stroke="#D8B35A" stroke-width="1.4"/><path d="M20 11 28 15.5v9L20 29l-8-4.5v-9z" fill="none" stroke="#D8B35A" stroke-width="1.4"/><path d="M12 15.5 20 20l8-4.5M20 20v9" stroke="#D8B35A" stroke-width="1.4" fill="none"/></svg>'
  };

  const css = document.createElement('style');
  css.textContent = `
.pm-w [hidden],.pk-w [hidden]{display:none!important}
.pm-w{position:fixed;inset:0;z-index:95;color:var(--yazi-1);font-family:Inter,system-ui,sans-serif;opacity:0;transition:opacity .22s;
  background:rgba(38,40,48,.78);-webkit-backdrop-filter:blur(18px) saturate(.8);backdrop-filter:blur(18px) saturate(.8)}
.pm-w.on{opacity:1}
.pm-hd{position:absolute;left:0;right:0;top:0;display:flex;align-items:flex-start;justify-content:space-between;padding:calc(14px + env(safe-area-inset-top)) 18px 0}
.pm-ttl{display:flex;align-items:center;gap:10px}
.pm-ttl > svg{width:32px;height:32px;fill:none;stroke:var(--altin-1);stroke-width:1.6}
.pm-ttl small{display:block;font-size:12.5px;color:var(--yazi-1);line-height:1.1}
.pm-ttl b{display:block;font-size:16px;font-weight:600;line-height:1.25;font-variant-numeric:tabular-nums}
.pm-sag{display:flex;align-items:center;gap:22px}
.pm-kod{display:flex;align-items:center;gap:7px;border:0;background:none;color:var(--yazi-1);font:inherit;font-size:15px;cursor:pointer;padding:6px 0}
.pm-kod svg{width:20px;height:20px}
.pm-x{width:34px;height:34px;border:0;background:none;color:var(--yazi-1);cursor:pointer;padding:0}
.pm-x svg{width:100%;height:100%}
.pm-bd{position:absolute;left:0;right:0;top:calc(74px + env(safe-area-inset-top));bottom:calc(64px + env(safe-area-inset-bottom));display:flex;gap:34px;padding:0 18px}
.pm-ls{width:100%;overflow-y:auto;overscroll-behavior:contain;padding:4px 2px 4px 22px;margin-left:-22px}
.pm-it{position:relative;width:100%;display:flex;align-items:center;gap:12px;height:78px;padding:6px 10px 6px 6px;margin-bottom:6px;border:2px solid transparent;
  background:rgba(20,22,28,.28);color:var(--yazi-1);font:inherit;text-align:left;cursor:pointer;transition:background .15s}
.pm-it .ic{flex:none;width:64px;height:64px;background:var(--yazi-2);display:grid;place-items:center}
.pm-it .ic svg{width:58px;height:58px}
.pm-it.ok .ic{background:var(--murekkep-2)}.pm-it.ok .ic svg{opacity:.75}
.pm-it .tx{flex:1;min-width:0}
.pm-it b{display:block;font-size:16.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.005em}
.pm-it .gn{display:flex;align-items:center;gap:5px;margin-top:5px;font-size:14px;color:var(--altin-1)}
.pm-it .gn svg{width:8px;height:12px}
.pm-it .yas{position:absolute;right:10px;bottom:9px;font-size:12.5px;color:var(--yazi-1);font-variant-numeric:tabular-nums}
.pm-it .yz{position:absolute;right:8px;top:9px;width:19px;height:19px}
.pm-it .nk{position:absolute;left:6px;top:6px;width:9px;height:9px;border-radius:50%;background:#E5483C;box-shadow:0 0 0 2px rgba(30,32,38,.8)}
.pm-it.sec{background:var(--fildisi-1);border-color:var(--fildisi-1);color:var(--murekkep-1)}
.pm-it.sec .gn{color:var(--altin-2)}.pm-it.sec .yas{color:var(--murekkep-2)}
.pm-it.sec::before{content:"";position:absolute;left:-22px;top:50%;width:13px;height:13px;margin-top:-7px;border:1.5px solid var(--fildisi-1);transform:rotate(45deg) scaleX(.75);border-left:0;border-bottom:0}
.pm-dt{display:none;flex:1;min-width:0;flex-direction:column}
.pm-dt h2{margin:0;font-size:25px;line-height:1.28;font-weight:600;letter-spacing:.005em}
.pm-meta{display:flex;justify-content:space-between;align-items:center;margin:14px 0 6px;font-size:14.5px}
.pm-meta span{display:flex;align-items:center;gap:6px;color:var(--altin-1)}.pm-meta span svg{width:8px;height:12px}
.pm-meta time{color:var(--yazi-1);font-variant-numeric:tabular-nums}
.pm-gv{flex:1;min-height:60px;overflow-y:auto;overscroll-behavior:contain;padding-right:10px;border-right:3px solid color-mix(in srgb,var(--fildisi-1) 12%,transparent)}
.pm-gv p{margin:0;padding:5px 0;font-size:15.5px;line-height:1.55;color:var(--yazi-1);border-bottom:1px dashed color-mix(in srgb,var(--fildisi-1) 20%,transparent);min-height:1.55em;white-space:pre-wrap;word-break:break-word}
.pm-ek{margin-top:14px}
.pm-ek h4{margin:0 0 8px;padding-bottom:5px;font-size:15px;font-weight:500;color:var(--yazi-1);border-bottom:1px solid color-mix(in srgb,var(--fildisi-1) 30%,transparent)}
.pm-tile{position:relative;display:inline-block;width:54px;height:54px;background:linear-gradient(160deg,#3d4a6b,#1f2740);vertical-align:top;margin-right:6px;cursor:pointer;border:0;padding:0}
.pm-tile svg.ik{position:absolute;left:11px;top:5px;width:32px;height:32px}
.pm-tile i{position:absolute;left:0;right:0;bottom:0;height:15px;background:rgba(10,12,20,.75);font-style:normal;font-size:11px;line-height:15px;text-align:center;color:var(--yazi-1);font-variant-numeric:tabular-nums}
.pm-tile .tk{position:absolute;left:12px;top:6px;width:30px;height:30px}
.pm-ft{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:space-between;padding:0 18px calc(14px + env(safe-area-inset-bottom));gap:10px}
.pm-ft .l{display:flex;gap:12px}
.pm-b{display:inline-flex;align-items:center;justify-content:center;gap:9px;height:36px;padding:0 20px 0 6px;border-radius:18px;border:1.5px solid var(--fildisi-1);background:var(--fildisi-1);color:var(--murekkep-1);
  font:inherit;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap}
.pm-b .c{width:26px;height:26px;border-radius:50%;background:var(--gece-3);color:var(--yazi-1);display:grid;place-items:center}
.pm-b .c svg{width:15px;height:15px}
.pm-b:disabled{background:transparent;border-color:color-mix(in srgb,var(--fildisi-1) 28%,transparent);color:color-mix(in srgb,var(--fildisi-1) 55%,transparent);cursor:default}
.pm-b:disabled .c{background:color-mix(in srgb,var(--fildisi-1) 12%,transparent);color:color-mix(in srgb,var(--fildisi-1) 60%,transparent)}
.pm-b.gen{min-width:200px;padding:0 20px}
.pm-b:not(:disabled):active{transform:scale(.97)}
.pm-uid{position:absolute;left:18px;bottom:calc(2px + env(safe-area-inset-bottom));font-size:10.5px;color:color-mix(in srgb,var(--fildisi-1) 55%,transparent);letter-spacing:.02em}
.pm-bos{padding:40px 0;text-align:center;color:var(--yazi-2);font-size:14px}
.pm-geri{display:none;align-items:center;gap:4px;margin-bottom:10px;border:0;background:none;color:var(--yazi-1);font:inherit;font-size:14px;cursor:pointer;padding:0}
.pm-geri svg{width:18px;height:18px}
.pm-w .pm-dsil{display:none}
@media (min-width:760px){
  .pm-ls{width:340px;flex:none}.pm-dt{display:flex}.pm-w .pm-dsil{display:inline-flex}
}
@media (max-width:759.98px){
  .pm-w.dty .pm-ls{display:none}.pm-w.dty .pm-dt{display:flex}.pm-w.dty .pm-geri{display:flex}
  .pm-w.dty .pm-dsil{display:inline-flex}.pm-w.dty .pm-ft .l{display:none}
  .pm-dt h2{font-size:22px}.pm-ft{justify-content:center}.pm-w:not(.dty) .pm-ft{justify-content:flex-start}
  .pm-b.gen{flex:1}
}
/* kod */
.pk-w{position:fixed;inset:0;z-index:97;display:grid;place-items:center;padding:20px;background:color-mix(in srgb,var(--gece-0) 45%,transparent);opacity:0;transition:opacity .18s}
.pk-w.on{opacity:1}
.pk{width:100%;max-width:440px;background:var(--gece-3);border:1px solid color-mix(in srgb,var(--fildisi-1) 14%,transparent);border-radius:4px 22px 4px 4px;padding:20px 22px 18px;color:var(--yazi-1);font-family:Inter,system-ui,sans-serif}
.pk h3{margin:0 0 4px;font-size:19px;font-weight:600}.pk p{margin:0 0 14px;font-size:13.5px;color:var(--yazi-2)}
.pk input{width:100%;height:46px;padding:0 14px;border-radius:4px;border:1px solid color-mix(in srgb,var(--fildisi-1) 22%,transparent);background:var(--gece-2);color:var(--yazi-1);font:600 17px/1 Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;outline:none}
.pk input:focus{border-color:var(--altin-1)}
.pk .er{min-height:20px;margin:8px 0 6px;font-size:13px;color:#ff8a7a}
.pk .bt{display:flex;gap:12px}.pk .bt .pm-b{flex:1;padding:0 16px}
/* eşya alındı */
.od2{position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--yazi-1);font-family:Inter,system-ui,sans-serif;cursor:pointer;
  background:rgba(44,45,52,.8);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);opacity:0;transition:opacity .25s}
.od2.on{opacity:1}
.od2 .gz{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.od2 .gz svg{position:absolute;left:50%;top:50%;width:min(150vw,1100px);height:min(150vw,1100px);transform:translate(-50%,-50%)}
.od2 .hd{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;transform:translateY(-8px);opacity:0;transition:all .35s .05s}
.od2.on .hd{transform:none;opacity:1}
.od2 .hd svg{width:44px;height:44px}
.od2 .hd b{font-size:17px;font-weight:600;color:var(--altin-1);letter-spacing:.02em}
.od2 .ls{position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:16px;margin:46px 0 54px;padding:0 20px}
.od2 .it{display:flex;flex-direction:column;align-items:center;gap:7px;transform:scale(.86);opacity:0;transition:transform .38s cubic-bezier(.2,1.3,.4,1),opacity .25s}
.od2.on .it{transform:none;opacity:1}
.od2 .cd{position:relative;width:82px;height:96px;border-radius:4px 14px 4px 4px;overflow:hidden;background:linear-gradient(170deg,#9a6a52,#c99a72 70%,#d8ad82);box-shadow:0 0 0 1.5px color-mix(in srgb,var(--fildisi-1) 75%,transparent),0 8px 24px color-mix(in srgb,var(--gece-0) 35%,transparent)}
.od2 .cd svg.ik{position:absolute;left:16px;top:10px;width:50px;height:50px}
.od2 .cd .yz{position:absolute;left:0;right:0;bottom:21px;text-align:center;font-size:9px;letter-spacing:1px;color:var(--altin-1)}
.od2 .cd i{position:absolute;left:0;right:0;bottom:0;height:21px;background:var(--gece-3);font-style:normal;font-size:13px;font-weight:600;line-height:21px;text-align:center;font-variant-numeric:tabular-nums}
.od2 .it span{font-size:14px;color:var(--yazi-1)}
.od2 .al{position:relative;font-size:15px;color:var(--yazi-1);opacity:0;transition:opacity .3s .25s}
.od2.on .al{opacity:1}
/* ana sayfa zarfı */
.pm-ac{position:absolute;right:0;top:4px;width:42px;height:42px;border-radius:50%;border:1px solid color-mix(in srgb,var(--fildisi-1) 14%,transparent);background:color-mix(in srgb,var(--fildisi-1) 5%,transparent);color:var(--yazi-1);display:grid;place-items:center;cursor:pointer;padding:0}
.pm-ac svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linejoin:round}
.pm-ac i{position:absolute;right:7px;top:7px;width:9px;height:9px;border-radius:50%;background:#E5483C;box-shadow:0 0 0 2px var(--gece-0)}
.x-hero{position:relative}
@media (prefers-reduced-motion:reduce){.pm-w,.od2,.od2 *,.pk-w{transition:none!important}}`;
  document.head.appendChild(css);

  /* ---------- "eşya alındı" ---------- */
  function odul(list) {
    const w = document.createElement('div'); w.className = 'od2'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', T('Eşya alındı'));
    const gz = '<svg viewBox="0 0 1000 1000" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="1.2"><circle cx="500" cy="500" r="200"/><circle cx="500" cy="500" r="330"/><circle cx="500" cy="500" r="470"/>' +
      '<path d="M500 330 647 415v170L500 670 353 585V415z" stroke="rgba(255,255,255,.1)"/><path d="M500 300 673 400v200L500 700 327 600V400z"/>' +
      '<path d="M80 200 920 800M80 800 920 200M0 500h1000" stroke="rgba(255,255,255,.05)"/><rect x="330" y="330" width="340" height="340" stroke="rgba(255,255,255,.06)"/></svg>';
    w.innerHTML = '<div class="gz">' + gz + '</div><div class="hd">' + SV.kutu + '<b></b></div><div class="ls"></div><div class="al"></div>';
    w.querySelector('.hd b').textContent = T('Eşya alındı');
    w.querySelector('.al').textContent = T('Kapatmak için boş bir alana dokun');
    const ls = w.querySelector('.ls');
    list.forEach((o, i) => {
      const it = document.createElement('div'); it.className = 'it'; it.style.transitionDelay = (0.12 + i * 0.06) + 's';
      it.innerHTML = '<div class="cd">' + SV.puan.replace('<svg', '<svg class="ik"') + '<div class="yz">★★★★★</div><i></i></div><span></span>';
      it.querySelector('i').textContent = fmt(o.adet); it.querySelector('span').textContent = T(o.ad || 'Puan');
      ls.appendChild(it);
    });
    const kap = () => { w.classList.remove('on'); setTimeout(() => w.remove(), 260); ses('kapat'); document.removeEventListener('keydown', esc, true); };
    const esc = e => { if (e.key === 'Escape') { e.stopImmediatePropagation(); kap(); } };
    setTimeout(() => w.addEventListener('click', kap), 350);
    document.addEventListener('keydown', esc, true);
    document.body.appendChild(w);
    requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('on')));
    ses('esya');
  }
  window.__lefEsya = odul;

  /* ---------- veri ---------- */
  let L = [], sec = null, w = null;
  async function yukle() {
    const { data, error } = await supabase.rpc('posta_listem');
    if (error) throw error;
    L = data || []; rozet();
  }
  function rozet() {
    const n = L.filter(m => !m.okundu || (odl(m) && !m.alindi)).length;
    document.querySelectorAll('.pm-ac').forEach(b => { let i = b.querySelector('i'); if (n && !i) b.appendChild(document.createElement('i')); if (!n && i) i.remove(); });
  }
  const yas = t => { const g = Math.floor((Date.now() - new Date(t)) / 864e5); return g < 1 ? Math.max(1, Math.floor((Date.now() - new Date(t)) / 36e5)) + T('sa') : g + T('g'); };
  const tarih = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  // Ek (eşya, bilet, kart…) taşıyan mektuplar da ödüllüdür (posta.ekler)
  const odl = m => m.puan > 0 || (Array.isArray(m.ekler) && m.ekler.length > 0);
  async function ekAd(e) {
    const kv = await import('./kart-veri.js').catch(() => null); const E = kv ? await kv.esyalar().catch(() => ({})) : {};
    if (e.t === 'puan') return [T('Puan'), e.n]; if (e.t === 'toz') return [T('Yıldız Tozu'), e.n];
    if (e.t === 'esya') return [kv ? kv.esyaAd(e.id, E) : e.id, e.n || 1];
    if (e.t === 'kart') { const k = kv ? await kv.kartBul(e.id) : null; return [k ? k.ad : T('Kart'), 1]; }
    if (e.t === 'kaplama') return [T('Kart kaplaması'), 1]; if (e.t === 'magaza') return [T('Profil süsü'), 1];
    return [T('Eşya'), 1];
  }
  async function odulListe(ms) {
    const top = {};
    for (const m of ms) {
      if (m.puan > 0) top[T('Puan')] = (top[T('Puan')] || 0) + m.puan;
      for (const e of (m.ekler || [])) { const [a, n] = await ekAd(e); top[a] = (top[a] || 0) + (Number(n) || 1); }
    }
    return Object.entries(top).map(([ad, adet]) => ({ ad, adet }));
  }
  async function ekMetin(m) { return (await odulListe([Object.assign({}, m, { puan: 0 })])).map(x => (x.adet > 1 ? x.adet + ' × ' : '') + x.ad).join(' · '); }
  function ekYay(m) { if ((m.ekler || []).length) import('./kart-veri.js').then(kv => kv.envanter(true)).catch(() => {}); }
  async function bakiye(b) { if (b != null) window.dispatchEvent(new CustomEvent('lef-wallet', { detail: { balance: Number(b) } })); }

  /* ---------- ekran ---------- */
  function ciz() {
    if (!w) return;
    w.querySelector('.pm-ttl b').textContent = L.length + '/100';
    const ls = w.querySelector('.pm-ls'); ls.innerHTML = '';
    if (!L.length) ls.innerHTML = '<div class="pm-bos">' + E(T('Posta kutun boş')) + '</div>';
    L.forEach(m => {
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'pm-it' + (sec && sec.id === m.id ? ' sec' : '') + (m.okundu && (!odl(m) || m.alindi) ? ' ok' : '');
      b.innerHTML = '<span class="ic">' + SV.mektup + '</span><span class="tx"><b></b><span class="gn">' + SV.pin + '<span></span></span></span><span class="yas"></span>' +
        (m.onemli ? '<span class="yz">' + SV.yildiz + '</span>' : '') + (!m.okundu ? '<span class="nk"></span>' : '');
      b.querySelector('b').textContent = m.baslik;
      b.querySelector('.gn span').textContent = m.gonderen;
      b.querySelector('.yas').textContent = yas(m.created_at);
      b.addEventListener('click', () => sec_(m));
      ls.appendChild(b);
    });
    detay();
    const kalan = L.some(m => odl(m) && !m.alindi), okunan = L.some(m => m.okundu && (!odl(m) || m.alindi));
    w.querySelector('.pm-hep').disabled = !kalan;
    w.querySelector('.pm-osil').disabled = !okunan;
  }
  function detay() {
    const dt = w.querySelector('.pm-dt'), m = sec && L.find(x => x.id === sec.id);
    const ds = w.querySelector('.pm-dsil');
    if (!m) { dt.querySelector('h2').textContent = ''; dt.querySelector('.pm-meta').hidden = true; dt.querySelector('.pm-gv').innerHTML = ''; dt.querySelector('.pm-ek').hidden = true; ds.hidden = true; return; }
    dt.querySelector('.pm-meta').hidden = false; ds.hidden = false;
    dt.querySelector('h2').textContent = m.baslik;
    dt.querySelector('.pm-meta span b').textContent = m.gonderen;
    dt.querySelector('.pm-meta time').textContent = tarih(m.created_at);
    const gv = dt.querySelector('.pm-gv'); gv.innerHTML = '';
    String(m.govde || '').split('\n').forEach(s => { const p = document.createElement('p'); p.textContent = s; gv.appendChild(p); });
    for (let i = gv.children.length; i < 5; i++) gv.appendChild(document.createElement('p'));
    gv.scrollTop = 0;
    const ek = dt.querySelector('.pm-ek'); ek.hidden = !odl(m);
    if (odl(m)) {
      const tl = ek.querySelector('.pm-tile');
      tl.innerHTML = SV.puan.replace('<svg', '<svg class="ik"') + '<i>' + (m.puan > 0 ? fmt(m.puan) : '') + '</i>' + (m.alindi ? SV.tik.replace('<svg', '<svg class="tk"') : '');
      let ekl = ek.querySelector('.pm-ekl'); if (!ekl) { ekl = document.createElement('p'); ekl.className = 'pm-ekl'; ekl.style.cssText = 'margin:6px 0 0;font-size:12.5px;line-height:1.5;opacity:.85'; ek.appendChild(ekl); }
      ekl.textContent = ''; ekMetin(m).then(t => { ekl.textContent = t; });
      tl.setAttribute('aria-label', m.alindi ? T('Alındı') : T('Al'));
    }
    const yeni = ds.cloneNode(true); ds.replaceWith(yeni);
    const al = odl(m) && !m.alindi;
    yeni.querySelector('span:last-child').textContent = al ? T('Al') : T('Sil');
    yeni.querySelector('.c').innerHTML = al ? SV.al : SV.cop;
    yeni.addEventListener('click', () => al ? tekAl(m) : tekSil(m));
  }
  async function sec_(m) {
    sec = m; w.classList.add('dty'); ses('tik');
    if (!m.okundu) { m.okundu = true; supabase.rpc('posta_oku', { p_id: m.id }).then(() => {}, () => {}); }
    ciz(); rozet();
  }
  async function tekAl(m) {
    try {
      const { data, error } = await supabase.rpc('posta_al', { p_id: m.id }); if (error) throw error;
      m.alindi = true; ciz(); rozet();
      if (data && data.puan > 0) { odul(await odulListe([m])); bakiye(data.bakiye); ekYay(m); }
    } catch (_) { ses('hata'); }
  }
  async function tekSil(m) {
    // tek mektup silme: okundu + (ödülsüz ya da alınmış) olanı okunanlarla birlikte siler
    try { await supabase.rpc('posta_okunanlari_sil'); await yukle(); sec = null; w.classList.remove('dty'); ciz(); ses('kapat'); } catch (_) { ses('hata'); }
  }
  async function hepsiniAl() {
    try {
      const once = L.filter(m => odl(m) && !m.alindi);
      const { data, error } = await supabase.rpc('posta_hepsini_al'); if (error) throw error;
      await yukle(); ciz();
      const alinan = once.filter(m => (L.find(x => x.id === m.id) || {}).alindi);
      if (alinan.length) { odul(await odulListe(alinan)); bakiye(data && data.bakiye); alinan.forEach(ekYay); }
    } catch (_) { ses('hata'); }
  }
  async function okunanSil() {
    try { await supabase.rpc('posta_okunanlari_sil'); await yukle(); if (sec && !L.find(x => x.id === sec.id)) { sec = null; w.classList.remove('dty'); } ciz(); ses('kapat'); } catch (_) { ses('hata'); }
  }

  function kodAc() {
    const k = document.createElement('div'); k.className = 'pk-w';
    k.innerHTML = '<div class="pk" role="dialog" aria-modal="true"><h3></h3><p></p><input maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false"><div class="er" role="status"></div><div class="bt"><button type="button" class="pm-b iptal"></button><button type="button" class="pm-b onay"></button></div></div>';
    k.querySelector('h3').textContent = T('Kod kullan');
    k.querySelector('p').textContent = T('Etkinlik ve duyurularda paylaşılan kodu yaz.');
    k.querySelector('input').placeholder = T('KOD');
    k.querySelector('.iptal').textContent = T('İptal'); k.querySelector('.onay').textContent = T('Onayla');
    const kap = () => { k.classList.remove('on'); setTimeout(() => k.remove(), 200); };
    k.addEventListener('click', e => { if (e.target === k || e.target.closest('.iptal')) kap(); });
    const inp = k.querySelector('input'), er = k.querySelector('.er'), on = k.querySelector('.onay');
    const MSJ = { yok: 'Geçersiz kod.', bitti: 'Bu kodun süresi dolmuş.', kullanildi: 'Bu kodu zaten kullandın.', dolu: 'Bu kodun kullanım hakkı bitti.', cok: 'Çok fazla deneme. Biraz sonra tekrar dene.' };
    const gonder = async () => {
      const v = inp.value.trim(); if (!v) { inp.focus(); return; }
      on.disabled = true; er.textContent = '';
      try {
        const { data, error } = await supabase.rpc('kod_kullan', { p_kod: v }); if (error) throw error;
        if (data && data.ok) { kap(); odul([{ ad: 'Puan', adet: data.puan }]); bakiye(data.bakiye); }
        else { er.textContent = T(MSJ[data && data.hata] || 'Geçersiz kod.'); ses('hata'); }
      } catch (_) { er.textContent = T('Bağlantı hatası. Tekrar dene.'); ses('hata'); }
      on.disabled = false;
    };
    on.addEventListener('click', gonder);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') gonder(); if (e.key === 'Escape') { e.stopPropagation(); kap(); } });
    document.body.appendChild(k);
    requestAnimationFrame(() => { k.classList.add('on'); inp.focus(); });
    ses('ac');
  }

  async function ac() {
    if (w) return;
    w = document.createElement('div'); w.className = 'pm-w'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', T('Posta kutusu'));
    const uidTx = ((document.getElementById('pfId') || {}).textContent || '').replace(/^ID:\s*/, '');
    w.innerHTML =
      '<div class="pm-hd"><div class="pm-ttl">' + SV.zarf + '<span><small></small><b>…</b></span></div>' +
      '<div class="pm-sag"><button type="button" class="pm-kod">' + SV.bilgi + '<span></span></button><button type="button" class="pm-x"></button></div></div>' +
      '<div class="pm-bd"><div class="pm-ls"></div><div class="pm-dt"><button type="button" class="pm-geri">' + SV.geri + '<span></span></button><h2></h2>' +
      '<div class="pm-meta"><span>' + SV.pin + '<b></b></span><time></time></div><div class="pm-gv"></div>' +
      '<div class="pm-ek" hidden><h4></h4><button type="button" class="pm-tile"></button></div></div></div>' +
      '<div class="pm-ft"><div class="l"><button type="button" class="pm-b pm-osil"><span class="c">' + SV.cop + '</span><span></span></button>' +
      '<button type="button" class="pm-b pm-hep"><span class="c">' + SV.al + '</span><span></span></button></div>' +
      '<button type="button" class="pm-b gen pm-dsil" hidden><span class="c">' + SV.cop + '</span><span></span></button></div>' +
      (uidTx ? '<div class="pm-uid"></div>' : '');
    w.querySelector('.pm-ttl small').textContent = T('Posta kutusu');
    w.querySelector('.pm-kod span').textContent = T('Kod kullan');
    w.querySelector('.pm-x').innerHTML = SV.kapat; w.querySelector('.pm-x').setAttribute('aria-label', T('Kapat'));
    w.querySelector('.pm-geri span').textContent = T('Posta kutusu');
    w.querySelector('.pm-ek h4').textContent = T('Ekler');
    w.querySelector('.pm-osil span:last-child').textContent = T('Okunanları sil');
    w.querySelector('.pm-hep span:last-child').textContent = T('Hepsini al');
    if (uidTx) w.querySelector('.pm-uid').textContent = 'UID:' + uidTx;
    w.querySelector('.pm-x').addEventListener('click', kapat);
    w.querySelector('.pm-kod').addEventListener('click', kodAc);
    w.querySelector('.pm-geri').addEventListener('click', () => { w.classList.remove('dty'); ses('tik'); });
    w.querySelector('.pm-hep').addEventListener('click', hepsiniAl);
    w.querySelector('.pm-osil').addEventListener('click', okunanSil);
    w.querySelector('.pm-tile').addEventListener('click', () => { const m = sec && L.find(x => x.id === sec.id); if (m && !m.alindi) tekAl(m); });
    document.body.appendChild(w); document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => w && w.classList.add('on'));
    ses('ac');
    try { await yukle(); } catch (_) {}
    if (!w) return;
    if (matchMedia('(min-width:760px)').matches && L.length) { sec = L[0]; if (!sec.okundu) { sec.okundu = true; supabase.rpc('posta_oku', { p_id: sec.id }).then(() => {}, () => {}); } }
    ciz(); rozet();
  }
  function kapat() {
    if (!w) return; const x = w; w = null; sec = null;
    x.classList.remove('on'); setTimeout(() => x.remove(), 230); document.body.style.overflow = ''; ses('kapat');
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !w || document.querySelector('.pk-w,.od2')) return;
    e.stopImmediatePropagation();
    if (w.classList.contains('dty') && !matchMedia('(min-width:760px)').matches) w.classList.remove('dty'); else kapat();
  }, true);

  /* ---------- ana sayfadaki zarf düğmesi ---------- */
  const home = document.getElementById('v-ana-sayfa');
  function tak() {
    const h = home && home.querySelector('.x-hero'); if (!h || h.querySelector('.pm-ac')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pm-ac'; b.setAttribute('aria-label', T('Posta kutusu'));
    b.innerHTML = SV.zarf; b.addEventListener('click', ac); h.appendChild(b); rozet();
  }
  if (home) { tak(); new MutationObserver(tak).observe(home, { childList: true, subtree: true }); }
  try { await yukle(); } catch (_) {}
  setInterval(() => { if (!document.hidden && !w) yukle().catch(() => {}); }, 5 * 60 * 1000);
})();
