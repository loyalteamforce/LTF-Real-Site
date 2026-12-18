/* ============================================================
   LEFİ REHBERİ (yol arkadaşı)
   - Öğretici diyaloglar: bir ekrana ilk girişte Lefi kısa bir anlatım yapar (dokun → sonraki satır, Atla).
     Görülenler localStorage 'lefRehberGor' (yalnız tekrar göstermemek için; ödülle ilgisi yok).
     Ayarı kapatılabilir: 'lefRehberKapali' = '1'.
   - Menü > Lefi rehberi: "Rehber" (konuyu yeniden dinle) ve "Sor" (sık sorulanlar + Ardevyl'e sor).
     "Sor" sunucudaki mevcut 'ardevyl' fonksiyonunu Ardevyl sohbeti üzerinden kullanır (window.Ardevyl.ask).
   - Lefi resmi henüz yok: diyalog kutusunda yalnız isim etiketi var; resim gelince manifestte 'lefi/portre'.
   - Sunucu işi yok, puan vermez.
   ============================================================ */
const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
const oku = (k, v) => { try { return localStorage.getItem(k) ?? v; } catch (_) { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };

const KONU = [
  { id: 'hosgeldin', ad: 'Salona hoş geldin', ozet: 'Lobi ve menü', tetik: { lobi: true },
    s: ['Hoş geldin. Ben Lefi; salonda sana yol gösteririm.',
        'Sağdaki düğmeler en çok kullandığın yerlere götürür: Etkinlikler, Çekiliş, Puan kartı, Görevler ve Sıralama.',
        'Geri kalan her şey Menü\'de. Kırmızı ya da altın nokta, orada alınacak bir şey olduğunu söyler.',
        'Her gün giriş takvimini ve günlük görevleri yaparsan puanın düzenli birikir.'] },
  { id: 'puan', ad: 'Puan nasıl kazanılır?', ozet: 'Puan kartı ve kaynaklar', tetik: { ekran: 'Puan kartı' },
    s: ['Puan, sitenin tek para birimi. Gerçek parayla alınmaz, satılmaz.',
        'Giriş takvimi, günlük ve haftalık görevler, etkinlikler, başarımlar ve keşif puan verir.',
        'Puanı çekilişte ve mağazada harcarsın. Bakiyen her zaman üstteki puan çipinde yazar.'] },
  { id: 'cekilis', ad: 'Çekiliş', ozet: 'Kartlar, oranlar, garanti', tetik: { hash: 'magaza' },
    s: ['Çekilişte hikâye karakterlerinin kartları çıkar.',
        'Oranlar Ayrıntılar\'da açıkça yazar. 90. çekilişte 5 yıldızlı kart garantidir; sayaç her çekilişte ilerler.',
        'Aynı kart tekrar çıkarsa kartın güçlenir ya da Yıldız Tozu kazanırsın.'] },
  { id: 'gorev', ad: 'Görevler', ozet: 'Günlük ve haftalık görevler', tetik: { ekran: 'Görevler' },
    s: ['Her gün dört görev yenilenir. Bittiğini sunucu kendisi sayar; sen yalnız Al\'a basarsın.',
        'Dördünü de alınca benim bonusum 40 puan. Haftalık görevler pazartesi 04:00\'te yenilenir.'] },
  { id: 'etkinlik', ad: 'Etkinlikler', ozet: 'Etkinlik Merkezi', tetik: { ekran: 'Etkinlikler' },
    s: ['Etkinlik Merkezi\'nde süreli etkinlikler yan yana durur. Üstteki sekmelerden geçiş yaparsın.',
        'Altın nokta, alınacak bir ödülün olduğunu gösterir. Etkinlik bitince ödüller de kapanır.'] },
  { id: 'kesif', ad: 'Keşif', ozet: 'Kart gönder, puan topla', tetik: { ekran: 'Keşif' },
    s: ['Bir kartını bir yere keşfe gönderirsin: 4 saat 20, 8 saat 35, 20 saat 60 puan.',
        'İki yuvan var, Rütbe 20\'de üçüncüsü açılır. Süre dolunca Topla\'ya basmayı unutma.'] },
  { id: 'basarim', ad: 'Başarımlar', ozet: 'Tek seferlik ödüller', tetik: { ekran: 'Başarımlar' },
    s: ['Başarımlar sitede yaptıklarını sayar: giriş, kartlar, arkadaşlar, okuma, profil.',
        'Her biri bir kez ödül verir. Yeni bir başarım açılınca üstte kısa bir bildirim görürsün.'] },
  { id: 'muhur', ad: 'Mühür Kartı', ozet: 'Ücretsiz sezon kartı', tetik: { ekran: 'Mühür Kartı' },
    s: ['Mühür Kartı ücretsiz sezon kartıdır. Görev yaptıkça Mühür XP\'si toplar, seviye atlarsın.',
        'Her seviyenin ödülünü kendin alırsın. Sezon bitince kart sıfırlanır.'] },
  { id: 'posta', ad: 'Posta', ozet: 'Hediyeler ve duyuru ödülleri', tetik: { ekran: 'Posta' },
    s: ['Arkadaşlarının hediyeleri ve duyuru ödülleri Posta\'ya gelir.',
        'Her mektubun bir son günü vardır; süresi dolmadan ödülünü al.'] },
  { id: 'takvim', ad: 'Giriş takvimi', ozet: 'Her gün bir ödül', tetik: { ekran: 'Giriş takvimi' },
    s: ['Her gün bir kez giriş ödülünü alırsın. Kaçırılan gün sonradan alınamaz.',
        '7., 14., 21. ve 28. günlerde daha büyük ödül var. Gün 04:00\'te döner.'] },
  { id: 'arkadas', ad: 'Arkadaşlar', ozet: 'Vitrin ve hediye', tetik: {},
    s: ['Arkadaşlarına günde bir kez hediye gönderebilirsin; puanı onlara Posta ile gider.',
        'Profilindeki Vitrin\'e en sevdiğin dört kartı koy; arkadaşların profilinde görür.'] },
  { id: 'magaza', ad: 'Mağaza', ozet: 'Puan, Yıldız Tozu, etkinlik', tetik: { ekran: 'Mağaza' },
    s: ['Mağaza üç sekmedir: Puan ile profil süsleri, Yıldız Tozu ile kart kopyası, Kar Kristali ile etkinlik ürünleri.',
        'Her satın alma iki dokunuşla onaylanır ve sunucuda yapılır. Gerçek para hiçbir yerde yok.'] },
  { id: 'ortak', ad: 'Ortak hedef', ozet: 'Haftalık topluluk hedefi', tetik: { ekran: 'Ortak hedef' },
    s: ['Ortak hedefte herkesin katkısı tek sayaçta toplanır: giriş günü, günlük görev, keşif ve çekiliş.',
        'Topluluk bir kademeyi geçince ödül herkese açılır. Almak için senin de bu hafta en az 3 katkın olmalı.'] }
];

const SSS = [
  { s: 'Puanı nasıl harcarım?', c: 'Çekilişte kart çekmek ve mağazadan profil süsleri almak için kullanırsın. Gerçek parayla puan alınmaz.' },
  { s: 'Çekiliş oranları nerede?', c: 'Çekiliş ekranında Ayrıntılar\'da. 90. çekilişte 5 yıldızlı kart garantidir.' },
  { s: 'Gün ne zaman yenilenir?', c: 'Her gün Türkiye saatiyle 04:00\'te. Haftalık işler pazartesi 04:00\'te yenilenir.' },
  { s: 'Arkadaş hediyesi nasıl alınır?', c: 'Arkadaşın gönderince Posta\'ya mektup gelir; içindeki 5 puanı Al ile alırsın.' },
  { s: 'Keşifte kart başka yerde kullanılır mı?', c: 'Kart keşifteyken başka bir keşfe gönderilemez. Koleksiyonda ve vitrinde görünmeye devam eder.' }
];

const css = document.createElement('style');
css.textContent = `
.lr-perde{ position:fixed; inset:0; z-index:9990; background:linear-gradient(transparent 45%,rgba(4,6,14,.55)); animation:lrSol .2s ease; }
.lr-k{ position:fixed; left:50%; bottom:calc(16px + env(safe-area-inset-bottom)); z-index:9991; transform:translateX(-50%); width:min(560px,calc(100vw - 24px));
  padding:22px 18px 14px; border-radius:16px; border:1px solid color-mix(in srgb,var(--altin-1,#C9A43A) 35%,transparent); background:var(--gece-1,#0e1324); color:var(--yazi-1);
  cursor:pointer; animation:lrGel .26s cubic-bezier(.2,.8,.2,1); -webkit-user-select:none; user-select:none; }
.lr-ad{ position:absolute; top:-11px; left:16px; padding:3px 12px; border-radius:999px; background:var(--altin-1,#C9A43A); color:#16130a; font-size:11px; font-weight:700; letter-spacing:.16em; }
.lr-alt button:focus-visible{ outline:1px solid var(--altin-1,#C9A43A); outline-offset:2px; }
.lr-ic{ display:flex; flex-direction:column; gap:14px; }
.lr-ic h4 + *{ margin-top:-4px; }
.lr-tx{ margin:0; min-height:48px; font-size:15px; line-height:1.55; }
.lr-alt{ display:flex; align-items:center; justify-content:space-between; gap:10px; margin-top:10px; font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.lr-alt button{ height:30px; padding:0 12px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:transparent; color:var(--yazi-2); font:inherit; font-size:12px; cursor:pointer; }
.lr-alt button.ileri{ border-color:transparent; color:var(--altin-1,#C9A43A); font-weight:700; }
.lr-k.git,.lr-perde.git{ opacity:0; transition:opacity .16s; }
@keyframes lrGel{ from{ opacity:0; transform:translate(-50%,10px); } }
@keyframes lrSol{ from{ opacity:0; } }
/* rehber ekranı */
.lr{ display:flex; flex-direction:column; gap:16px; padding-bottom:24px; }
.lr-sek{ display:grid; grid-template-columns:1fr 1fr; gap:4px; padding:4px; border-radius:999px; background:color-mix(in srgb,var(--fildisi-1,#fff) 5%,transparent); }
.lr-sek button{ height:36px; border-radius:999px; border:0; background:transparent; color:var(--yazi-2); font:inherit; font-size:14px; font-weight:600; cursor:pointer; }
.lr-sek button.on{ background:var(--fildisi-1,#f4efe2); color:var(--murekkep-1,#141414); }
.lr-ls{ border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.lr-s{ display:grid; grid-template-columns:minmax(0,1fr) auto; gap:10px; align-items:center; width:100%; padding:13px 2px; border:0; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:none; color:var(--yazi-1); font:inherit; text-align:left; cursor:pointer; }
.lr-s b{ display:block; font-size:14px; font-weight:600; }
.lr-s small{ display:block; margin-top:3px; font-size:12px; color:var(--yazi-2); }
.lr-s em{ font-style:normal; font-size:12px; font-weight:700; color:var(--altin-1,#C9A43A); }
.lr-ayar{ display:flex; align-items:center; justify-content:space-between; gap:12px; font-size:13px; color:var(--yazi-2); }
.lr-ayar button{ position:relative; flex:none; width:44px; height:26px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.16)); background:transparent; cursor:pointer; }
.lr-ayar button::after{ content:""; position:absolute; top:3px; left:3px; width:18px; height:18px; border-radius:50%; background:var(--yazi-2); transition:transform .18s,background .18s; }
.lr-ayar button[aria-checked="true"]{ background:color-mix(in srgb,var(--altin-1,#C9A43A) 25%,transparent); border-color:var(--altin-1,#C9A43A); }
.lr-ayar button[aria-checked="true"]::after{ transform:translateX(18px); background:var(--altin-1,#C9A43A); }
.lr-sss{ display:flex; flex-direction:column; gap:8px; }
.lr-sss details{ border-radius:12px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); padding:0 14px; }
.lr-sss summary{ padding:13px 0; font-size:14px; font-weight:600; cursor:pointer; list-style:none; }
.lr-sss summary::-webkit-details-marker{ display:none; }
.lr-sss p{ margin:0 0 13px; font-size:13px; line-height:1.55; color:var(--yazi-2); }
.lr-sor{ display:flex; gap:8px; }
.lr-sor input{ flex:1; min-width:0; height:44px; padding:0 14px; border-radius:12px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.16)); background:transparent; color:var(--yazi-1); font:inherit; font-size:15px; }
.lr-sor input:focus{ outline:none; border-color:var(--altin-1,#C9A43A); }
.lr-sor button{ height:44px; padding:0 16px; border-radius:12px; border:0; background:var(--altin-1,#C9A43A); color:#16130a; font:inherit; font-size:14px; font-weight:700; cursor:pointer; }
.lr-sor button:disabled{ opacity:.45; cursor:default; }
.lr-not{ margin:0; font-size:12px; color:var(--yazi-2); }
.lr h4{ margin:0; font-size:11px; letter-spacing:.18em; text-transform:uppercase; color:var(--yazi-2); font-weight:600; }
@media (prefers-reduced-motion:reduce){ .lr-k,.lr-perde{ animation:none; } }
`;
document.head.appendChild(css);

/* ---------- görülenler ---------- */
const gorulen = () => { try { return JSON.parse(oku('lefRehberGor', '[]')) || []; } catch (_) { return []; } };
const gordu = id => { const g = gorulen(); if (!g.includes(id)) { g.push(id); yaz('lefRehberGor', JSON.stringify(g)); } };
const kapali = () => oku('lefRehberKapali', '0') === '1';

/* ---------- diyalog ---------- */
let aktif = null;
const kuyruk = [];
function goster(id, zorla) {
  const k = KONU.find(x => x.id === id); if (!k) return;
  if (!zorla && (kapali() || gorulen().includes(id))) return;
  if (aktif) { if (aktif.id !== id && !kuyruk.includes(id)) kuyruk.push(id); return; }
  gordu(id);
  const perde = document.createElement('div'); perde.className = 'lr-perde';
  const kutu = document.createElement('div'); kutu.className = 'lr-k'; kutu.setAttribute('role', 'dialog'); kutu.setAttribute('aria-live', 'polite');
  kutu.innerHTML = '<span class="lr-ad">LEFİ</span><p class="lr-tx"></p><div class="lr-alt"><button type="button" class="atla"></button><span></span><button type="button" class="ileri"></button></div>';
  kutu.setAttribute('aria-label', 'Lefi');
  const tx = kutu.querySelector('.lr-tx'), say = kutu.querySelector('.lr-alt span'), ileri = kutu.querySelector('.ileri');
  kutu.querySelector('.atla').textContent = T('Atla');
  let i = 0, harf = 0, zaman = null, metin = '';
  const azalt = document.documentElement.classList.contains('ltf-azalt') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function satir() {
    metin = T(k.s[i]); harf = 0; clearInterval(zaman);
    say.textContent = (i + 1) + ' / ' + k.s.length;
    ileri.textContent = i === k.s.length - 1 ? T('Tamam') : T('Devam');
    if (azalt) { tx.textContent = metin; return; }
    tx.textContent = '';
    zaman = setInterval(() => { harf += 2; tx.textContent = metin.slice(0, harf); if (harf >= metin.length) clearInterval(zaman); }, 16);
  }
  function bitir() {
    clearInterval(zaman); kutu.classList.add('git'); perde.classList.add('git');
    setTimeout(() => { kutu.remove(); perde.remove(); aktif = null; const s = kuyruk.shift(); if (s) setTimeout(() => goster(s), 300); }, 170);
    removeEventListener('keydown', tus, true);
  }
  function sonraki() {
    if (tx.textContent.length < metin.length) { clearInterval(zaman); tx.textContent = metin; return; }
    if (++i >= k.s.length) { bitir(); return; }
    ses('tik'); satir();
  }
  function tus(e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); bitir(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sonraki(); } }
  kutu.addEventListener('click', e => { if (e.target.closest('.atla')) { bitir(); return; } sonraki(); });
  perde.addEventListener('click', sonraki);
  addEventListener('keydown', tus, true);
  document.body.append(perde, kutu);
  aktif = { id };
  satir();
}

/* ---------- tetikleyiciler ---------- */
function ekranAcildi(el) {
  const ad = el.getAttribute('aria-label') || '';
  const k = KONU.find(x => x.tetik.ekran && (T(x.tetik.ekran) === ad || x.tetik.ekran === ad));
  if (k) setTimeout(() => { if (el.isConnected) goster(k.id); }, 650);
}
new MutationObserver(m => m.forEach(r => r.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList && n.classList.contains('ae')) ekranAcildi(n); })))
  .observe(document.body, { childList: true });

function sayfa() {
  const h = location.hash.slice(1) || 'ana-sayfa';
  const k = KONU.find(x => x.tetik.hash === h); if (k) setTimeout(() => { if (location.hash.slice(1) === h) goster(k.id); }, 900);
  if (h === 'ana-sayfa') lobi();
}
function lobi() {
  // açılış / yenilikler / ödül pencereleri kapanınca, ekranda başka bir şey yokken
  let n = 0;
  const dene = () => {
    if (location.hash.slice(1) && location.hash.slice(1) !== 'ana-sayfa') return;
    const gorunur = el => { if (!el.getClientRects().length) return false; const c = getComputedStyle(el); return c.visibility !== 'hidden' && Number(c.opacity) > 0.05 && c.pointerEvents !== 'none'; };
    const mesgul = [...document.querySelectorAll('.ae, .yn-w, .rt-yuk, .lr-k, [role="dialog"], [aria-modal="true"]')].some(gorunur);
    if (!mesgul) { goster('hosgeldin'); return; }
    if (++n < 20) setTimeout(dene, 1500);
  };
  setTimeout(dene, 3000);
}
addEventListener('hashchange', sayfa);
sayfa();

/* ---------- rehber ekranı ---------- */
export async function open(sekme) {
  const { ac } = await import('./alt-ekran.js');
  const kap = document.createElement('div'); kap.className = 'lr';
  kap.innerHTML = `<div class="lr-sek" role="tablist"><button type="button" data-s="rehber"></button><button type="button" data-s="sor"></button></div><div class="lr-ic"></div>`;
  kap.querySelector('[data-s="rehber"]').textContent = T('Rehber');
  kap.querySelector('[data-s="sor"]').textContent = T('Sor');
  const ic = kap.querySelector('.lr-ic');
  let ekran = null;
  function ciz(s) {
    kap.querySelectorAll('.lr-sek button').forEach(b => { const on = b.dataset.s === s; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    ic.replaceChildren();
    if (s === 'rehber') {
      const ay = document.createElement('div'); ay.className = 'lr-ayar';
      ay.innerHTML = '<span></span><button type="button" role="switch"></button>';
      ay.querySelector('span').textContent = T('Ekranlara ilk girişte Lefi anlatsın');
      const sw = ay.querySelector('button'); sw.setAttribute('aria-checked', String(!kapali())); sw.setAttribute('aria-label', T('Lefi ipuçları'));
      sw.addEventListener('click', () => { yaz('lefRehberKapali', kapali() ? '0' : '1'); sw.setAttribute('aria-checked', String(!kapali())); });
      const ls = document.createElement('div'); ls.className = 'lr-ls';
      const g = gorulen();
      KONU.forEach(k => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'lr-s'; b.dataset.k = k.id;
        b.innerHTML = '<span><b></b><small></small></span><em></em>';
        b.querySelector('b').textContent = T(k.ad); b.querySelector('small').textContent = T(k.ozet);
        b.querySelector('em').textContent = g.includes(k.id) ? T('Dinle') : T('Yeni');
        ls.appendChild(b);
      });
      const not = document.createElement('p'); not.className = 'lr-not'; not.textContent = T('Bir konuya dokun, Lefi yeniden anlatsın.');
      ic.append(ay, not, ls);
    } else {
      const h1 = document.createElement('h4'); h1.textContent = T('Sık sorulanlar');
      const sss = document.createElement('div'); sss.className = 'lr-sss';
      SSS.forEach(x => { const d = document.createElement('details'); d.innerHTML = '<summary></summary><p></p>'; d.querySelector('summary').textContent = T(x.s); d.querySelector('p').textContent = T(x.c); sss.appendChild(d); });
      const h2 = document.createElement('h4'); h2.textContent = T('Ardevyl\'e sor');
      const f = document.createElement('form'); f.className = 'lr-sor';
      f.innerHTML = '<input type="text" maxlength="400" autocomplete="off"><button type="submit"></button>';
      const inp = f.querySelector('input'), gb = f.querySelector('button');
      inp.placeholder = T('Sorunu yaz…'); inp.setAttribute('aria-label', T('Sorunu yaz…')); gb.textContent = T('Sor'); gb.disabled = true;
      inp.addEventListener('input', () => { gb.disabled = !inp.value.trim(); });
      f.addEventListener('submit', e => {
        e.preventDefault(); const t = inp.value.trim(); if (!t) return;
        const A = window.Ardevyl;
        if (ekran) ekran.kapat();
        if (A && A.ask) A.ask(t); else if (A && A.open) A.open();
      });
      const not = document.createElement('p'); not.className = 'lr-not'; not.textContent = T('Sorun Ardevyl sohbetinde açılır ve orada cevaplanır.');
      ic.append(h1, sss, h2, f, not);
    }
  }
  kap.addEventListener('click', e => {
    const s = e.target.closest('.lr-sek button'); if (s) { ciz(s.dataset.s); return; }
    const k = e.target.closest('.lr-s'); if (k) { goster(k.dataset.k, true); setTimeout(() => ciz('rehber'), 200); }
  });
  ekran = ac({ baslik: 'Lefi rehberi', icerik: kap });
  ciz(sekme === 'sor' ? 'sor' : 'rehber');
}

window.__lefRehber = { open, goster, konular: () => KONU.map(k => k.id) };
