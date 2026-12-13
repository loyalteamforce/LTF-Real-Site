/* ============================================================
   ÖDÜL ALMA ANİMASYONU (Görevler'de "Al" ve sandıklar; window.__lefOdul.show ile her yerden)
   1) Ekran mora döner, merkezden ışık hüzmeleri patlar, ödül kartı dönerek ortaya gelir.
   2) Kartın etrafına noktalı ışık halkası çizilir; solda ödülün adı ve yıldızları belirir.
   3) Işık söner, kart parlayan zeminin üstünde süzülür.
   4) Dokununca (ya da kendiliğinden) "Elde edilen eşyalar" ekranı: bulanık arka plan, altıgen içinde ödül.
      Boş bir yere dokununca kapanır.
   - show({ ad, alt, yildiz, puan, kart, kaynak }) bir Promise döndürür (kapanınca çözülür).
     kart: kart-cekilis.js kart nesnesi (varsa gerçek kart çizilir); puan: puan kartı çizilir.
   - Sesler: ses.js'te odul / halka / esya.
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
// Renkler tema tokenlarından okunur (canvas ve three.js var() okuyamaz)
const TKV = n => (getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#D9BC82').replace('#', '');
const TK = {}, TKN = {};
let tkHazir = false;
function tkOku() {   // ilk ödülde okunur (modül yüklenirken okumak açılışta tüm sayfanın stil hesabını zorluyordu)
  if (tkHazir) return; tkHazir = true;
  [['a0', '--altin-0'], ['a1', '--altin-1'], ['a2', '--altin-2'], ['g0', '--gece-0'], ['g1', '--gece-1'], ['g3', '--gece-3']].forEach(([k, n]) => {
    const h = TKV(n); TKN[k] = parseInt(h, 16); TK[k] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
  });
}
const TAU = Math.PI * 2, R = Math.random;
const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const ses = (n, d) => { try { if (window.__lefSes) window.__lefSes.play(n, d); } catch (_) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const css = document.createElement('style');
css.textContent = `
.od{ position:fixed; inset:0; z-index:95; background:var(--gece-3); overflow:hidden; color:var(--yazi-1); font-family:inherit; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.od canvas{ position:absolute; inset:0; width:100%; height:100%; }
.od-kw{ position:absolute; left:50%; top:44%; width:min(42vw,210px); perspective:1100px; transform:translate(-50%,-50%); }
/* kart kameranın dibinden gelir: dev boyuttan küçülerek ortaya oturur, hafif eğik durur */
.od-k{ position:relative; transform-style:preserve-3d; transform:rotateY(-16deg) rotateZ(-3deg); animation:odGel .75s cubic-bezier(.2,.8,.2,1) both; }
.od.yuz .od-k{ animation:odGel .75s cubic-bezier(.2,.8,.2,1) both, odSuz 4s ease-in-out 1.6s infinite; }
@keyframes odGel{ 0%{ transform:translate(18%,-8%) scale(3.4) rotateY(-30deg) rotateZ(-10deg); filter:brightness(1.6) blur(1px); } 100%{ transform:rotateY(-16deg) rotateZ(-3deg); filter:none; } }
@keyframes odSuz{ 50%{ transform:translateY(-7px) rotateY(-12deg) rotateZ(-2deg); } }
/* kartın arkasındaki cam levha */
.od-k::before{ content:""; position:absolute; inset:0; border-radius:6px; transform:translate(9%,6%) translateZ(-30px); background:linear-gradient(135deg,rgba(255,255,255,.22),rgba(255,255,255,.04) 45%,rgba(255,255,255,.12));
  box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55); -webkit-backdrop-filter:blur(2px); backdrop-filter:blur(2px); }
.od-k > *{ width:100%; }
.od-k::after{ content:""; position:absolute; inset:-2px; border-radius:6px; pointer-events:none; box-shadow:0 0 0 1px rgba(255,255,255,.7),0 0 26px color-mix(in srgb,var(--altin-1) 75%,transparent),0 0 60px color-mix(in srgb,var(--altin-1) 45%,transparent); }
/* puan kartı (sitenin kendi tasarımı) */
.od-pk{ position:relative; aspect-ratio:2/3; border-radius:6px; overflow:hidden; background:linear-gradient(160deg,var(--altin-2),var(--gece-1) 55%,var(--altin-2)); }
.od-pk::before{ content:""; position:absolute; inset:7px; border:1px solid rgba(255,255,255,.35); border-radius:3px; }
.od-pk::after{ content:""; position:absolute; inset:0; background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.35) 45%,transparent 55%) -150% 0/250% 100% no-repeat; animation:odHolo 2.4s ease-in-out .9s infinite; }
@keyframes odHolo{ to{ background-position:150% 0; } }
.od-pk img{ position:absolute; left:50%; top:30%; width:62%; transform:translate(-50%,-50%); filter:drop-shadow(0 0 12px color-mix(in srgb,var(--altin-1) 70%,transparent)); }
.od-pk b{ position:absolute; left:0; right:0; top:58%; text-align:center; font-size:clamp(26px,9vw,44px); font-weight:800; letter-spacing:.02em; text-shadow:0 0 14px color-mix(in srgb,var(--altin-1) 90%,transparent); }
.od-pk small{ position:absolute; left:0; right:0; top:77%; text-align:center; font-size:12px; letter-spacing:.3em; color:var(--altin-0); }
.od-pk i{ position:absolute; left:0; right:0; bottom:9px; text-align:center; font-style:normal; font-size:11px; color:var(--altin-1); letter-spacing:.15em; }
/* soldaki isim etiketi */
.od-et{ position:absolute; left:max(14px,calc(50% - min(42vw,210px)/2 - 230px)); top:44%; display:flex; align-items:center; gap:10px; padding:8px 40px 8px 10px; opacity:0; transform:translate(-16px,-50%); transition:opacity .45s,transform .45s; pointer-events:none;
  background:linear-gradient(90deg,rgba(0,0,0,.55),rgba(0,0,0,.25) 70%,transparent); }
.od.et .od-et{ opacity:1; transform:translate(0,-50%); }
.od-et svg{ flex:none; width:34px; height:34px; }
.od-et span{ display:inline-flex; align-items:center; gap:6px; padding:1px 6px; background:rgba(255,255,255,.92); color:var(--altin-2); font-size:10px; font-weight:700; letter-spacing:.1em; }
.od-et span::after{ content:""; width:26px; height:1px; background:var(--altin-2); opacity:.5; }
.od-et b{ display:block; margin-top:4px; font-size:16px; font-weight:600; text-shadow:0 1px 6px rgba(0,0,0,.6); }
.od-et em{ display:block; font-style:normal; font-size:12px; color:var(--altin-1); letter-spacing:.1em; }
.od-dk{ position:absolute; left:0; right:0; bottom:calc(26px + env(safe-area-inset-bottom,0px)); text-align:center; font-size:12px; letter-spacing:.15em; color:rgba(255,255,255,.55); opacity:0; transition:opacity .5s; pointer-events:none; }
.od.et .od-dk{ opacity:1; }
/* elde edilen eşyalar */
.od-es{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:18px; background:color-mix(in srgb,var(--gece-0) 55%,transparent);
  -webkit-backdrop-filter:blur(14px) brightness(.55); backdrop-filter:blur(14px) brightness(.55); animation:odEs .35s ease both; }
@keyframes odEs{ from{ opacity:0; } }
.od-es h3{ margin:0; display:flex; flex-direction:column; align-items:center; gap:6px; font-size:14px; font-weight:600; letter-spacing:.2em; color:var(--altin-0); }
.od-es h3 svg{ width:30px; height:30px; }
.od-es h3::after{ content:""; width:180px; height:1px; background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--altin-0) 60%,transparent),transparent); }
.od-hx{ position:relative; width:128px; height:142px; display:grid; place-items:center; animation:odHx .5s cubic-bezier(.2,1.4,.4,1) .1s both; }
@keyframes odHx{ from{ transform:scale(.4); opacity:0; } }
.od-hx svg.hx{ position:absolute; inset:0; width:100%; height:100%; }
.od-hx .ic{ position:relative; width:58px; border-radius:4px; overflow:hidden; box-shadow:0 0 0 1px rgba(255,255,255,.6),0 0 16px color-mix(in srgb,var(--altin-1) 60%,transparent); }
.od-hx .ic > *{ width:100%; }
.od-hx .ad{ position:absolute; left:50%; bottom:-30px; transform:translateX(-50%); white-space:nowrap; font-size:13px; color:var(--yazi-1); }
.od-hx .ad small{ display:block; text-align:center; color:var(--altin-1); font-size:11px; }
.od-hx i{ position:absolute; width:4px; height:4px; border-radius:50%; background:var(--fildisi-1); box-shadow:0 0 8px var(--fildisi-1); animation:odPr 1.6s ease-in-out infinite; }
@keyframes odPr{ 50%{ opacity:.2; transform:scale(.5); } }
.od-es p{ margin:44px 0 0; font-size:12px; letter-spacing:.15em; color:rgba(255,255,255,.5); }
.od-hx .kc-card .kc-tx,.od-hx .kc-card .kc-tg,.od-hx .kc-card .kc-new{ display:none; }
.od-hx .od-pk b{ font-size:18px; top:56%; } .od-hx .od-pk small,.od-hx .od-pk i{ display:none; } .od-hx .od-pk img{ width:70%; top:32%; } .od-hx .od-pk::before{ inset:3px; }
@media (max-width:600px){ .od-kw{ left:66%; width:38vw; } .od-et{ left:0; max-width:calc(47vw - 4px); padding-right:24px; } .od-et svg{ width:26px; height:26px; } .od-et b{ font-size:14px; } }
@media (prefers-reduced-motion:reduce){ .od-k,.od.yuz .od-k,.od-pk::after,.od-hx,.od-hx i,.od-es{ animation:none; } }
`;
document.head.appendChild(css);

const KALKAN = '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15.5" fill="none" stroke="#fff" stroke-opacity=".7"/><path d="M17 6 26 10v7c0 5-4 9-9 11-5-2-9-6-9-11v-7Z" fill="#fff" fill-opacity=".9"/><path d="M17 9v16M11 15h12" stroke="#3b1d6e" stroke-width="1.6"/></svg>';
const SANDIK = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 3 26 9v12l-11 6-11-6V9Z" fill="none" stroke="#f1e6c8" stroke-width="1.5"/><path d="M9 13h12v7H9Z" fill="#f1e6c8"/><path d="M8 11h14v2H8Z" fill="#f1e6c8"/></svg>';
const HEX = '<svg class="hx" viewBox="0 0 128 142" aria-hidden="true"><defs><linearGradient id="odhg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--altin-2)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--gece-1)" stop-opacity=".8"/></linearGradient></defs><path d="M64 3 123 37v68L64 139 5 105V37Z" fill="url(#odhg)" stroke="rgba(255,255,255,.55)" stroke-width="1.5"/><path d="M64 13 114 42v58L64 129 14 100V42Z" fill="none" stroke="rgba(255,255,255,.2)"/></svg>';

function kartYap(o) {
  if (o.kart && window.__lefKart && window.__lefKart.cardEl) { try { return window.__lefKart.cardEl(o.kart, {}); } catch (_) {} }
  const e = document.createElement('div'); e.className = 'od-pk';
  e.innerHTML = `<img src="${new URL('./crest.webp', import.meta.url).href}" alt=""><b></b><small>PUAN</small><i>LOYAL ELITE FORCE</i>`;
  e.querySelector('b').textContent = o.puan != null ? '+' + o.puan : '★';
  return e;
}

let sira = Promise.resolve();
function show(o) { const p = sira.then(() => oynat(o || {})); sira = p.catch(() => {}); return p; }

function oynat(o) {
  tkOku();
  return new Promise(bitir => {
    const yildiz = Math.max(1, Math.min(5, o.yildiz || 4));
    const d = document.createElement('div'); d.className = 'od'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Ödül: ' + (o.ad || ''));
    d.innerHTML = `<canvas aria-hidden="true"></canvas><div class="od-kw"><div class="od-k"></div></div>
      <div class="od-et">${KALKAN}<div><span>ÖDÜL</span><b></b><em>${'★'.repeat(yildiz)}</em></div></div><div class="od-dk">Devam etmek için dokun</div>`;
    d.querySelector('.od-k').appendChild(kartYap(o));
    d.querySelector('.od-et b').textContent = o.ad || 'Ödül';
    document.body.appendChild(d);
    const cv = d.querySelector('canvas'), x = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5); let W = 0, H = 0;   // tam ekran arka plan: 1,5x yeterli
    const boyut = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
    boyut(); addEventListener('resize', boyut);
    const huzme = Array.from({ length: 46 }, () => ({ a: R() * TAU, w: .008 + R() * .045, l: .6 + R() * .6, p: R() * TAU }));
    const toz = Array.from({ length: 70 }, () => ({ x: R(), y: R(), v: .01 + R() * .03, r: .5 + R() * 1.5, p: R() * TAU }));
    let t0 = 0, raf = 0, asama = 1, sonK = 0, onceki = 0;
    ses('odul');
    setTimeout(() => { if (asama === 1) ses('halka'); }, reduce ? 0 : 550);
    setTimeout(() => { if (asama === 1) d.classList.add('et', 'yuz'); }, reduce ? 0 : 1150);

    function kare(ts) {
      raf = requestAnimationFrame(kare); if (!t0) t0 = ts; const t = (ts - t0) / 1000;
      if (t > 2.4) { if (ts - sonK < 30) return; sonK = ts; }   // sinema bitti, bekleme sahnesi: ~30 kare yeterli
      const dt = Math.min(.1, onceki ? (ts - onceki) / 1000 : 1 / 60); onceki = ts;
      const kw = d.querySelector('.od-kw'), r = kw.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const cl = v => Math.min(1, Math.max(0, v));
      const gir = cl((t - .25) / .25);                 // mor patlamanın gelişi (kart yaklaşırken önce karanlık)
      const mor = gir * (1 - cl((t - 1.45) / .9));      // sonra yukarıdan aşağı karanlığa döner
      // gece zemini
      const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, `rgb(${TK.g0})`); bg.addColorStop(.6, `rgb(${TK.g1})`); bg.addColorStop(1, `rgb(${TK.g3})`);
      x.fillStyle = bg; x.fillRect(0, 0, W, H);
      // mor patlama katmanı (merkezden), sönerken alttan son kalır
      if (mor > 0) {
        const g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .75);
        g.addColorStop(0, `rgba(${TK.a1},${mor})`); g.addColorStop(.35, `rgba(${TK.a1},${mor})`); g.addColorStop(1, `rgba(${TK.a2},${mor})`);
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        if (t > 1.45) { const ust = x.createLinearGradient(0, 0, 0, H); ust.addColorStop(0, `rgba(${TK.g0},${1 - mor})`); ust.addColorStop(.7, `rgba(${TK.g1},${(1 - mor) * .6})`); ust.addColorStop(1, `rgba(${TK.g1},0)`); x.fillStyle = ust; x.fillRect(0, 0, W, H); }
      }
      x.save(); x.globalCompositeOperation = 'lighter';
      // merkezden kenarlara hız çizgileri / hüzmeler (tünel gibi)
      if (mor > 0) {
        x.save(); x.translate(cx, cy); x.rotate(t * .08);
        // tek gradyan; her hüzmenin titreşimi saydamlıkla (eskiden her karede 46 gradyan yaratılıyordu)
        const L = Math.max(W, H) * 1.1, g = x.createRadialGradient(0, 0, 0, 0, 0, L); g.addColorStop(0, `rgba(${TK.a0},${.6 * mor})`); g.addColorStop(.25, `rgba(${TK.a0},${.37 * mor})`); g.addColorStop(1, `rgba(${TK.a1},0)`);
        x.fillStyle = g;
        for (const h of huzme) { const a = h.a; x.globalAlpha = .76 + .24 * Math.sin(t * 7 + h.p); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, L, a - h.w, a + h.w); x.closePath(); x.fill(); }
        x.globalAlpha = 1;
        x.restore();
        if (t > .25 && t < .9) { const f = 1 - (t - .25) / .65; const g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .5); g.addColorStop(0, `rgba(255,255,255,${f * .9})`); g.addColorStop(1, `rgba(255,255,255,0)`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
      }
      // halka: hızla çizilir, sonra büyüyerek ekranın dışına taşar ve söner
      const hk = cl((t - .55) / .35), buy = cl((t - 1.1) / 1), R1 = Math.min(W, H) * .5 * (1 + buy * buy * 1.2), ha = 1 - buy;
      if (hk > 0 && ha > 0) {
        x.save(); x.translate(cx, cy); x.rotate(-Math.PI / 2 + t * .1); x.globalAlpha = ha;
        x.beginPath(); x.arc(0, 0, R1, 0, TAU * hk);
        x.strokeStyle = `rgba(${TK.a0},.18)`; x.lineWidth = 12; x.stroke();   // ışıma (shadowBlur yerine)
        x.strokeStyle = `rgba(${TK.a0},.95)`; x.lineWidth = 2.5; x.stroke();
        x.setLineDash([3, 9]); x.lineWidth = 1.2; x.beginPath(); x.arc(0, 0, R1 * .9, 0, TAU * hk); x.stroke(); x.setLineDash([]);
        x.lineWidth = 1; x.beginPath(); x.arc(0, 0, R1 * 1.04, TAU * .1, TAU * hk * .8); x.stroke();
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; if (a > TAU * hk) break; const px = Math.cos(a) * R1, py = Math.sin(a) * R1;
          x.fillStyle = `rgb(${TK.g3})`; x.beginPath(); x.arc(px, py, 7, 0, TAU); x.fill(); x.lineWidth = 2; x.beginPath(); x.arc(px, py, 7, 0, TAU); x.stroke();
          x.fillStyle = `#fff`; x.beginPath(); x.arc(px, py, 2.5, 0, TAU); x.fill(); }
        x.restore();
      }
      // parlayan zemin: beyaz ufuk çizgisi, mor ışıma, solda ışık sütunları
      const zm = cl((t - 1.3) / .9);
      if (zm > 0) { const zy = H * .84;
        let g = x.createLinearGradient(0, zy - H * .25, 0, H); g.addColorStop(0, `rgba(${TK.a1},0)`); g.addColorStop(.55, `rgba(${TK.a1},${.4 * zm})`); g.addColorStop(.72, `rgba(${TK.a0},${.85 * zm})`); g.addColorStop(1, `rgba(${TK.a0},${.55 * zm})`);
        x.fillStyle = g; x.fillRect(0, zy - H * .25, W, H);
        for (let i = 0; i < 6; i++) { const sx = W * (.03 + i * .07) + Math.sin(t * .8 + i) * 4, sw = 6 + (i % 3) * 8, sh = H * (.25 + (i % 2) * .15);
          g = x.createLinearGradient(0, zy - sh, 0, zy); g.addColorStop(0, `rgba(${TK.a1},0)`); g.addColorStop(1, `rgba(${TK.a1},${(.28 - i * .03) * zm})`); x.fillStyle = g; x.fillRect(sx, zy - sh, sw, sh); } }
      // parıltı tozu
      for (const p of toz) { p.y -= p.v * dt; if (p.y < 0) { p.y = 1; p.x = R(); } x.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 2 + p.p)); x.fillStyle = `rgb(${TK.a0})`; x.beginPath(); x.arc(p.x * W, p.y * H, p.r, 0, TAU); x.fill(); }
      x.restore(); x.globalAlpha = 1;
    }
    raf = requestAnimationFrame(kare);

    function esyalar() {
      if (asama !== 1) return; asama = 2; d.classList.add('et');
      const es = document.createElement('div'); es.className = 'od-es';
      es.innerHTML = `<h3>${SANDIK}ELDE EDİLEN EŞYALAR</h3><div class="od-hx">${HEX}<div class="ic"></div><div class="ad"><span></span><small>${'★'.repeat(yildiz)}</small></div>
        <i style="left:12%;top:20%"></i><i style="right:10%;top:36%;animation-delay:.5s"></i><i style="left:20%;bottom:14%;animation-delay:1s"></i></div><p>Kapatmak için boş bir yere dokun</p>`;
      es.querySelector('.ic').appendChild(kartYap(o)); es.querySelector('.ad span').textContent = o.alt || o.ad || '';
      d.appendChild(es); ses('esya');
    }
    const oto = setTimeout(esyalar, 4200);
    function kapat() { if (asama === 3) return; asama = 3; clearTimeout(oto); d.style.transition = 'opacity .3s'; d.style.opacity = '0'; ses('kapat');
      setTimeout(() => { cancelAnimationFrame(raf); removeEventListener('resize', boyut); removeEventListener('keydown', tus); d.remove(); bitir(); }, 320); }
    // ilk dokunuş eşya ekranına geçer (animasyonun ilk anı hariç), ikincisi kapatır
    d.addEventListener('click', () => { if (performance.now() - basla < 600) return; asama === 1 ? esyalar() : kapat(); });
    const tus = e => { if (e.key === 'Escape') { e.preventDefault(); kapat(); return; } if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); asama === 1 ? esyalar() : kapat(); } };
    addEventListener('keydown', tus);
    const basla = performance.now();
  });
}
window.__lefOdul = { show };
