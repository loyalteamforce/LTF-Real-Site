/* ============================================================
   ARKADAŞLAR: profil vitrini (4 kart) ve günlük arkadaş hediyesi
   - Vitrin: profiles.vitrin (en çok 4 kart id). Sahiplik sunucuda denetlenir ('owned_required').
     Profilde biyografinin altında görünür; başkasının vitrini boşsa bölüm gizlenir.
   - Hediye: hediye_durum() / hediye_gonder(alan) — puanı sunucu postayla verir (5 puan, alıcı Posta'dan alır).
     Arkadaş listesi (friends.js) window.__lefHediye.dugme(id, ad) ile düğmeyi ister.
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase } from './config.js';

const T = s => (window.__lefT ? window.__lefT(s) : s);
const RENK = { 3: 'var(--nadir-3,#79B8FF)', 4: 'var(--nadir-4,#B48CE0)', 5: 'var(--nadir-5,#C9A43A)' };
const HEDIYE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 11 5 12 8c1-3 2.5-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>';
const TIK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"/></svg>';

const css = document.createElement('style');
css.textContent =
  '.vt{margin:14px 14px 0;padding:14px;border-radius:14px;background:color-mix(in srgb,var(--fildisi-1) 4%,transparent);border:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent)}' +
  '.vt[hidden]{display:none}' +
  '.vt-top{margin-bottom:10px}' +
  '.vt-ed{height:30px;padding:0 12px;border-radius:999px;border:1px solid color-mix(in srgb,var(--fildisi-1) 18%,transparent);background:transparent;color:var(--yazi-1);font:inherit;font-size:12.5px;cursor:pointer}' +
  '.vt-ed:active{transform:scale(.97)}' +
  '.vt-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}' +
  '.vt-k{position:relative;aspect-ratio:2/3;border-radius:10px;overflow:hidden;border:1px solid color-mix(in srgb,var(--fildisi-1) 10%,transparent);background:color-mix(in srgb,var(--fildisi-1) 5%,transparent);padding:0;font:inherit;color:inherit;text-align:left;cursor:pointer}' +
  '.vt-k img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 12%;opacity:0;transition:opacity .25s ease}.vt-k img.on{opacity:1}' +
  '.vt-k::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--r,transparent)}' +
  '.vt-k .alt{position:absolute;left:0;right:0;bottom:0;padding:16px 6px 6px;background:linear-gradient(transparent,rgba(6,9,20,.88) 55%);display:flex;flex-direction:column;gap:1px}' +
  '.vt-k b{font-size:11.5px;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.vt-k small{font-size:10px;color:color-mix(in srgb,#fff 70%,transparent)}' +
  '.vt-k.bos{cursor:default;display:grid;place-items:center;border-style:dashed;font-size:11px;color:var(--yazi-3)}' +
  'button.vt-k.bos{cursor:pointer}' +
  '.vt-bos{font-size:13px;color:var(--yazi-3);font-style:italic}' +
  /* seçici */
  '.vs{display:flex;flex-direction:column;gap:14px;padding:4px 0 90px}' +
  '.vs p{margin:0;font-size:13px;line-height:1.5;color:var(--yazi-2)}' +
  '.vs-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px}' +
  '.vs .vt-k .no{position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700;background:var(--altin-1,#C9A43A);color:var(--murekkep-1,#141414);transform:scale(.6);opacity:0;transition:transform .15s,opacity .15s}' +
  '.vs .vt-k.sec{border-color:var(--altin-1,#C9A43A)}.vs .vt-k.sec .no{transform:none;opacity:1}' +
  '.vs-alt{position:sticky;bottom:0;display:flex;align-items:center;gap:10px;padding:12px 0 calc(12px + env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--gece-0,#0a0f1e) 30%)}' +
  '.vs-alt span{flex:1;font-size:12.5px;color:var(--yazi-2)}.vs-alt span.hata{color:#ff9aae}' +
  '.vs-alt button{height:42px;padding:0 18px;border-radius:999px;border:1px solid color-mix(in srgb,var(--fildisi-1) 20%,transparent);background:transparent;color:var(--yazi-1);font:inherit;font-size:14px;cursor:pointer}' +
  '.vs-alt button.pri{border:0;background:var(--altin-1,#C9A43A);color:var(--murekkep-1,#141414);font-weight:600}.vs-alt button:disabled{opacity:.5}' +
  /* hediye düğmesi */
  '.fr-btn.hd{width:32px;padding:0!important;display:inline-grid;place-items:center}' +
  '.fr-btn.hd svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
  '.fr-btn.hd.ok{color:var(--altin-1,#C9A43A);border-color:color-mix(in srgb,var(--altin-1,#C9A43A) 40%,transparent);opacity:1}' +
  '.hd-tost{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9999;max-width:calc(100vw - 32px);padding:10px 16px;border-radius:12px;background:var(--gece-1,#141a2e);border:1px solid color-mix(in srgb,var(--fildisi-1) 14%,transparent);color:var(--yazi-1);font-size:13px;line-height:1.4;text-align:center;animation:hdT .2s ease}' +
  '@keyframes hdT{from{opacity:0;transform:translate(-50%,-6px)}}' +
  '@media (prefers-reduced-motion:reduce){.vt-k img,.hd-tost{transition:none;animation:none}}';
document.head.appendChild(css);

/* ---------- ortak veri ---------- */
let kartMeta = null;
async function meta() {
  if (kartMeta) return kartMeta;
  try { const r = await supabase.from('kartlar').select('id,ad,nadirlik'); kartMeta = {}; (r.data || []).forEach(k => { kartMeta[k.id] = k; }); }
  catch (_) { kartMeta = {}; }
  return kartMeta;
}
const resim = k => (window.__kartResim ? Promise.resolve(window.__kartResim({ id: k })).catch(() => null) : Promise.resolve(null));
async function uid() { try { const s = await supabase.auth.getSession(); return s.data.session && s.data.session.user.id; } catch (_) { return null; } }

function kartKutu(k, m, sv, tag) {
  const b = document.createElement(tag || 'div'); b.className = 'vt-k';
  if (tag === 'button') b.type = 'button';
  b.style.setProperty('--r', RENK[m && m.nadirlik] || 'transparent');
  const im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.loading = 'lazy';
  im.onload = () => im.classList.add('on');
  resim(k).then(u => { if (u) im.src = u; });
  const alt = document.createElement('span'); alt.className = 'alt';
  const ad = document.createElement('b'); ad.textContent = (m && m.ad) || k;
  alt.appendChild(ad);
  if (sv) { const s = document.createElement('small'); s.textContent = T('Sv.') + ' ' + sv; alt.appendChild(s); }
  b.append(im, alt);
  b.setAttribute('aria-label', (m && m.ad) || k);
  return b;
}

/* ---------- profil vitrini ---------- */
(function vitrin() {
  const bio = document.getElementById('bio'); if (!bio) return;
  const kutu = document.createElement('section'); kutu.className = 'vt'; kutu.id = 'pfVitrin'; kutu.hidden = true;
  kutu.innerHTML = '<div class="bio-top vt-top"><span></span></div><div class="vt-g"></div>';
  kutu.querySelector('.vt-top span').textContent = T('Vitrin');
  bio.insertAdjacentElement('afterend', kutu);
  const g = kutu.querySelector('.vt-g'), top = kutu.querySelector('.vt-top');
  const ed = document.createElement('button'); ed.type = 'button'; ed.className = 'vt-ed'; ed.textContent = T('Düzenle'); ed.hidden = true;
  top.appendChild(ed);
  let sira = 0, simdiki = null, liste = [];

  async function ciz() {
    const P = window.__lefProfile; if (!P) { kutu.hidden = true; return; }
    const n = ++sira;
    let v = null, sv = {};
    try {
      const r = await supabase.from('profiles').select('id,vitrin').eq('id', P.id).maybeSingle();
      v = (r.data && Array.isArray(r.data.vitrin)) ? r.data.vitrin.filter(Boolean).slice(0, 4) : [];
      if (v.length) {
        const s = await supabase.from('kart_sahip').select('kart_id,seviye,user_id').eq('user_id', P.id);
        (s.data || []).forEach(x => { if (x.user_id === P.id || x.user_id === undefined) sv[x.kart_id] = x.seviye; });
      }
    } catch (_) { v = []; }
    const m = await meta();
    if (n !== sira) return;
    simdiki = P.id; liste = v;
    ed.hidden = !P.mine;
    g.replaceChildren();
    if (!v.length && !P.mine) { kutu.hidden = true; return; }
    kutu.hidden = false;
    for (let i = 0; i < 4; i++) {
      const k = v[i];
      if (k) {
        const b = kartKutu(k, m[k], sv[k], P.mine ? 'button' : 'div');
        if (P.mine) b.addEventListener('click', () => import('./koleksiyon.js').then(x => x.ayrinti(k)).catch(() => {}));
        g.appendChild(b);
      } else {
        const b = document.createElement(P.mine ? 'button' : 'div'); b.className = 'vt-k bos';
        if (P.mine) { b.type = 'button'; b.textContent = T('Kart ekle'); b.addEventListener('click', sec); }
        g.appendChild(b);
      }
    }
  }

  async function sec() {
    const P = window.__lefProfile; if (!P || !P.mine) return;
    const { ac } = await import('./alt-ekran.js');
    const kap = document.createElement('div'); kap.className = 'vs';
    const p = document.createElement('p'); p.textContent = T('Profilinde gösterilecek en çok 4 kart seç. Seçim sırası vitrindeki sırayı belirler.');
    const gr = document.createElement('div'); gr.className = 'vs-g';
    const alt = document.createElement('div'); alt.className = 'vs-alt';
    const bilgi = document.createElement('span');
    const tem = document.createElement('button'); tem.type = 'button'; tem.textContent = T('Temizle');
    const kay = document.createElement('button'); kay.type = 'button'; kay.className = 'pri'; kay.textContent = T('Kaydet');
    alt.append(bilgi, tem, kay);
    kap.append(p, gr, alt);
    const ekran = ac({ baslik: T('Vitrin'), icerik: kap });
    bilgi.textContent = T('Yükleniyor…');
    const u = await uid();
    let sahip = [];
    try { const r = await supabase.from('kart_sahip').select('kart_id,seviye,user_id').eq('user_id', u); sahip = (r.data || []).filter(x => !x.user_id || x.user_id === u); } catch (_) {}
    const m = await meta();
    const gorsel = await Promise.all(sahip.map(x => resim(x.kart_id)));
    sahip = sahip.filter((x, i) => gorsel[i]);
    sahip.sort((a, b) => ((m[b.kart_id] || {}).nadirlik || 0) - ((m[a.kart_id] || {}).nadirlik || 0) || (b.seviye || 0) - (a.seviye || 0));
    let secim = liste.filter(k => sahip.some(x => x.kart_id === k));
    const say = () => { bilgi.classList.remove('hata'); bilgi.textContent = secim.length + '/4'; };
    if (!sahip.length) { bilgi.textContent = ''; p.textContent = T('Vitrine koyabileceğin kartın yok. Çekilişten kart kazanınca burada seçebilirsin.'); kay.disabled = true; tem.disabled = true; return; }
    const kutular = {};
    const boya = () => Object.keys(kutular).forEach(k => {
      const i = secim.indexOf(k), b = kutular[k];
      b.classList.toggle('sec', i > -1); b.setAttribute('aria-pressed', String(i > -1));
      b.querySelector('.no').textContent = i > -1 ? String(i + 1) : '';
    });
    sahip.forEach(x => {
      const b = kartKutu(x.kart_id, m[x.kart_id], x.seviye, 'button');
      const no = document.createElement('span'); no.className = 'no'; b.appendChild(no);
      b.addEventListener('click', () => {
        const i = secim.indexOf(x.kart_id);
        if (i > -1) secim.splice(i, 1);
        else if (secim.length < 4) secim.push(x.kart_id);
        else { bilgi.textContent = T('En çok 4 kart seçebilirsin.'); bilgi.classList.add('hata'); return; }
        boya(); say();
      });
      kutular[x.kart_id] = b; gr.appendChild(b);
    });
    boya(); say();
    tem.addEventListener('click', () => { secim = []; boya(); say(); });
    kay.addEventListener('click', async () => {
      kay.disabled = true; bilgi.classList.remove('hata'); bilgi.textContent = T('Kaydediliyor…');
      const r = await supabase.from('profiles').update({ vitrin: secim.length ? secim : null }).eq('id', u);
      kay.disabled = false;
      if (r.error) { bilgi.classList.add('hata'); bilgi.textContent = /owned_required/.test(r.error.message || '') ? T('Yalnız sahip olduğun kartları seçebilirsin.') : T('Kaydedilemedi. Tekrar dene.'); return; }
      ekran.kapat(); ciz();
    });
  }

  ed.addEventListener('click', sec);
  window.addEventListener('lef-profile', ciz);
  window.addEventListener('lef-profile-temizle', () => { sira++; kutu.hidden = true; simdiki = null; });
  if (window.__lefProfile) ciz();
  window.__lefVitrin = { ciz, sec, aktif: () => simdiki };
})();

/* ---------- arkadaş hediyesi ---------- */
(function hediye() {
  let durum = null, yukleniyor = null, zaman = 0;
  const dugmeler = new Set();
  const HATA = {
    yeni: 'Yeni arkadaşlara hediye ertesi gün gönderilebilir.',
    zaten: 'Bugün bu arkadaşına zaten hediye gönderdin.',
    sinir: 'Bugünlük hediye hakkın bitti (günde 5).',
    alan_dolu: 'Bu arkadaşın bugün yeterince hediye aldı.',
    arkadas_degil: 'Yalnız arkadaşlarına hediye gönderebilirsin.',
    invalid: 'Geçersiz kullanıcı.'
  };
  function tost(s) {
    document.querySelectorAll('.hd-tost').forEach(x => x.remove());
    const t = document.createElement('div'); t.className = 'hd-tost'; t.setAttribute('role', 'status'); t.textContent = s;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  function yukle(zorla) {
    if (!zorla && yukleniyor) return yukleniyor;
    if (!zorla && durum && Date.now() - zaman < 60000) return Promise.resolve(durum);
    yukleniyor = supabase.rpc('hediye_durum').then(r => {
      yukleniyor = null;
      if (r.error || !r.data) return durum;
      durum = r.data; zaman = Date.now(); boya(); return durum;
    }).catch(() => { yukleniyor = null; return durum; });
    return yukleniyor;
  }
  function boyaBir(b) {
    const gitti = !!(durum && (durum.gonderilen || []).includes(b.dataset.hd));
    const bitti = !!(durum && !gitti && (durum.gonderilen || []).length >= (durum.sinir || 5));
    b.classList.toggle('ok', gitti);
    b.innerHTML = gitti ? TIK : HEDIYE;
    b.disabled = gitti || bitti || !durum;
    const ad = b.dataset.ad || '';
    b.setAttribute('aria-label', gitti ? T('Hediye gönderildi') : T('Hediye gönder') + (ad ? ': ' + ad : ''));
    b.title = gitti ? T('Hediye gönderildi') : bitti ? T('Bugünlük hediye hakkın bitti (günde 5).') : T('Hediye gönder');
  }
  function boya() { dugmeler.forEach(b => { if (!b.isConnected) { dugmeler.delete(b); return; } boyaBir(b); }); }

  async function gonder(b) {
    const id = b.dataset.hd; b.disabled = true;
    let r;
    try { r = await supabase.rpc('hediye_gonder', { p_alan: id }); } catch (e) { r = { error: e }; }
    if (r.error || !r.data) { tost(T('Gönderilemedi. Tekrar dene.')); boyaBir(b); return; }
    if (!r.data.ok) {
      tost(T(HATA[r.data.hata] || 'Gönderilemedi. Tekrar dene.'));
      if (r.data.hata === 'zaten' && durum) (durum.gonderilen = durum.gonderilen || []).push(id);
      if (r.data.hata === 'sinir') yukle(true); else boyaBir(b);
      return;
    }
    if (durum) (durum.gonderilen = durum.gonderilen || []).push(id);
    try { window.__lefSes && window.__lefSes.play('gonder'); } catch (_) {}
    const k = typeof r.data.kalan === 'number' ? r.data.kalan : null;
    tost(T('Hediye gönderildi. Arkadaşın 5 puanı Posta\'dan alabilir.') + (k !== null ? ' ' + T('Bugün kalan: #').replace('#', k) : ''));
    boya();
  }

  window.__lefHediye = {
    dugme(id, ad) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fr-btn hd';
      b.dataset.hd = id; if (ad) b.dataset.ad = ad;
      b.addEventListener('click', e => { e.stopPropagation(); gonder(b); });
      dugmeler.add(b); boyaBir(b); yukle();
      return b;
    },
    durum: () => durum,
    yenile: () => yukle(true)
  };
})();
