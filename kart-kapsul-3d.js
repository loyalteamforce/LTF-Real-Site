/* ============================================================
   KAPSÜL AÇILIŞI 3D (WebGL, three.js) — kart çekilişinin oyun tarzı açılışı
   Akış (referans videodaki sırayla):
   1) Karanlık, bulutlu gece göğü. Alttan sivri uç belirir, tek kapsül parlak camgöbeği ışıkla çizilir.
   2) Altın lazer çizgisi kenarından geçer, kapsül döner (kalınlığı görünür), üstünde "R" yazar.
   3) Işık hızı geçişi: kapsülün içinden geçilir, mavi-altın çizgiler akar.
   4) 10 kapsül derinlikte iki yana dizilir (yakın büyük, uzaktakiler küçük). Her biri aşağıdan yukarı
      dolarak kartın resmini açar; en yakındaki turuncu ışıkla yavaşça dolar. R mavi, SR mor kenarlı.
   5) UR varsa: gök kararır, ortadan altın ışın iner, güneş patlaması içinde kara siluet,
      siluet alt taraftan alevle dolarak renklenir, etrafında alev halkası döner -> "Dokun".
      Dokununca resim UR kapsülünün içine çekilir, "YENİ" etiketiyle parlar.
   6) Sonuç: bütün kapsüller yan yana tek sıraya dizilir (UR en başta). Kapsüle dokununca kart açılır.
   - Çizimler sitenin kendi kart resimleri (kart-resim.js); renkler ekip renkleri (mavi / mor / altın).
   - WebGL yoksa ya da bir hata olursa eski DOM sahnesi (kart-kapsul.js) çalışır.
   ============================================================ */
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
const HARF = { 3: 'R', 4: 'SR', 5: 'UR' };
const RENK = { 3: '#6fb6ff', 4: '#c28bff', 5: '#ffd36b' };
const HK = 4.2;                       // kapsül boyu (eni 1)
const ses = (a, d) => { try { window.__lefSes && window.__lefSes.play(a, d); } catch (_) {} };
const titre = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cl = v => Math.max(0, Math.min(1, v));
const eo = k => 1 - Math.pow(1 - k, 3), eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, ei = k => k * k * k;
let T = null, yukleniyor = null;
const three = () => T ? Promise.resolve(T) : (yukleniyor || (yukleniyor = import(THREE_URL).then(m => (T = m))));

const css = document.createElement('style');
css.textContent = `
.kq{ position:fixed; inset:0; z-index:95; overflow:hidden; background:#151a36; color:#fff; -webkit-user-select:none; user-select:none; -webkit-tap-highlight-color:transparent; touch-action:manipulation; animation:kqIn .3s ease both; }
@keyframes kqIn{ from{ opacity:0 } }
.kq.kp-out{ animation:kqOut .3s ease both } @keyframes kqOut{ to{ opacity:0 } }
.kq canvas{ position:absolute; inset:0; width:100%; height:100%; display:block; }
.kq-fl{ position:absolute; inset:0; pointer-events:none; opacity:0; background:radial-gradient(circle at 50% 50%,#fff 0%,var(--c,#bfe2ff) 35%,transparent 75%); }
.kq-fl.on{ animation:kqFl .6s ease-out both } @keyframes kqFl{ 0%{ opacity:0 } 18%{ opacity:1 } 100%{ opacity:0 } }
.kq-dk{ position:absolute; left:0; right:0; bottom:calc(14% + env(safe-area-inset-bottom,0px)); text-align:center; pointer-events:none; opacity:0; transition:opacity .4s;
  font:600 12px/1 Georgia,'Times New Roman',serif; letter-spacing:.5em; color:#ffe9b0; text-shadow:0 0 10px rgba(255,190,80,.9); }
.kq-dk::before,.kq-dk::after{ content:"—"; margin:0 .6em; opacity:.6; }
.kq-dk.on{ opacity:1; animation:kqNb 1.3s ease-in-out infinite alternate } @keyframes kqNb{ from{ opacity:.35 } }
.kq-ad{ position:absolute; left:22px; right:22px; bottom:calc(19% + env(safe-area-inset-bottom,0px)); pointer-events:none; opacity:0; transform:translateX(-14px); transition:opacity .35s ease,transform .45s cubic-bezier(.2,.8,.2,1); }
.kq-ad.on{ opacity:1; transform:none; }
.kq-ad em{ display:block; font-style:normal; color:#e9c35a; font-size:15px; letter-spacing:3px; }
.kq-ad b{ display:block; color:#fff; font-size:30px; font-weight:700; letter-spacing:.5px; margin-top:4px; text-shadow:0 2px 14px rgba(0,0,0,.7); }
.kq-ad small{ display:block; color:rgba(255,255,255,.72); font-size:13px; margin-top:4px; border-top:1px solid rgba(201,164,58,.55); padding-top:6px; width:max-content; max-width:100%; }
.kq-ust{ position:absolute; left:0; right:0; top:calc(9% + env(safe-area-inset-top,0px)); text-align:center; pointer-events:none; opacity:0; transform:translateY(-8px); transition:opacity .5s,transform .5s;
  font-size:14px; font-weight:700; letter-spacing:.32em; color:#e9eefc; }
.kq-ust i{ font-style:normal; color:#ffd36b; margin-right:8px; }
.kq-alt{ position:absolute; left:0; right:0; bottom:calc(18px + env(safe-area-inset-bottom,0px)); display:flex; flex-direction:column; align-items:center; gap:16px; padding:0 14px;
  opacity:0; transform:translateY(12px); transition:opacity .5s .15s,transform .5s .15s; pointer-events:none; }
.kq.son .kq-ust,.kq.son .kq-alt{ opacity:1; transform:none; } .kq.son .kq-alt{ pointer-events:auto; }
.kq-alt .kq-ni{ font-size:11px; letter-spacing:.14em; color:rgba(255,255,255,.55); }
.kq-alt .kc-acts{ display:flex; gap:10px; justify-content:center; width:100%; } .kq-alt .kc-acts .kc-b{ flex:0 1 180px; }
`;
document.head.appendChild(css);

/* ---------- kapsül şekli (eni 1, boyu HK; üstte ve altta küçük sivri uç) ---------- */
function yol(o, X, Y, w, h) {
  w = w || .5; h = h || HK / 2;
  o.moveTo(X(0), Y(h));
  o.quadraticCurveTo(X(.07), Y(h - .12), X(.2), Y(h - .17));
  o.quadraticCurveTo(X(w), Y(h - .25), X(w), Y(h - .62));
  o.lineTo(X(w), Y(-h + .62));
  o.quadraticCurveTo(X(w), Y(-h + .25), X(.2), Y(-h + .17));
  o.quadraticCurveTo(X(.07), Y(-h + .12), X(0), Y(-h));
  o.quadraticCurveTo(X(-.07), Y(-h + .12), X(-.2), Y(-h + .17));
  o.quadraticCurveTo(X(-w), Y(-h + .25), X(-w), Y(-h + .62));
  o.lineTo(X(-w), Y(h - .62));
  o.quadraticCurveTo(X(-w), Y(h - .25), X(-.2), Y(h - .17));
  o.quadraticCurveTo(X(-.07), Y(h - .12), X(0), Y(h));
}
const CW = 220, CH = Math.round(CW * HK);
function cizYol(x, ic) { const s = CW * (ic || 1), ox = CW / 2, oy = CH / 2; x.beginPath(); yol(x, v => ox + v * s, v => oy - v * s); x.closePath(); }

/* kapsül yüzü: 'bos' (kapalı, amblemli) ya da 'art' (kart resmi) */
function yuz(n, mod, img, yeni) {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d');
  const R = RENK[n] || '#8fd0ff';
  x.save(); cizYol(x); x.clip();
  if (mod === 'art' && img) {
    const s = CH / img.height * .86, w = img.width * s;
    x.fillStyle = '#0d1430'; x.fillRect(0, 0, CW, CH);
    x.drawImage(img, (CW - w) / 2, 0, w, img.height * s);
    const g = x.createLinearGradient(0, 0, 0, CH);
    g.addColorStop(0, 'rgba(8,10,30,.55)'); g.addColorStop(.14, 'rgba(8,10,30,0)'); g.addColorStop(.62, 'rgba(8,10,30,0)');
    g.addColorStop(.8, R + '88'); g.addColorStop(1, '#0b0f26'); x.fillStyle = g; x.fillRect(0, 0, CW, CH);
  } else {
    const g = x.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, '#26305e'); g.addColorStop(.5, '#141b40'); g.addColorStop(1, '#0c1230');
    x.fillStyle = g; x.fillRect(0, 0, CW, CH);
    x.strokeStyle = 'rgba(150,175,255,.22)'; x.lineWidth = 3;
    [[.3, .2], [.45, .14], [.6, .17]].forEach(([y, r]) => { x.beginPath(); x.arc(CW / 2, CH * y, CW * r, 0, 7); x.stroke(); });
    x.beginPath(); x.arc(CW / 2, CH * .45, CW * .08, 0, 7); x.stroke();
    x.beginPath(); x.arc(CW / 2 + CW * .05, CH * .6, CW * .12, 1.2, 5.1); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 26; i++) x.fillRect((i * 53) % CW, (i * 197) % CH, 2, 2);
  }
  x.restore();
  // kenar: dış renkli çizgi + iç ince beyaz
  x.save(); cizYol(x, .985); x.lineWidth = 7; x.strokeStyle = R; x.shadowColor = R; x.shadowBlur = 16; x.stroke(); x.restore();
  x.save(); cizYol(x, .93); x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.75)'; x.stroke(); x.restore();
  // nadirlik harfi
  const hf = HARF[n] || 'R', fs = hf.length > 1 ? 66 : 76;
  x.save(); x.font = `700 ${fs}px Georgia,'Times New Roman',serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.shadowColor = R; x.shadowBlur = 18;
  if (n === 5) { const g = x.createLinearGradient(0, CH * .8, 0, CH * .9); g.addColorStop(0, '#fff7d6'); g.addColorStop(.6, '#ffd36b'); g.addColorStop(1, '#c98a1c'); x.fillStyle = g; }
  else x.fillStyle = '#fff';
  x.fillText(hf, CW / 2, CH * .895); x.restore();
  // alt elmas
  x.save(); x.translate(CW / 2, CH * .955); x.rotate(Math.PI / 4); x.fillStyle = '#fff'; x.shadowColor = R; x.shadowBlur = 10; x.fillRect(-6, -6, 12, 12); x.restore();
  if (yeni) {   // YENİ etiketi
    x.save(); x.translate(CW / 2, CH * .085); x.rotate(-.06);
    const g = x.createLinearGradient(-50, 0, 50, 0); g.addColorStop(0, '#ffe08a'); g.addColorStop(1, '#ff9d2e');
    x.fillStyle = g; x.shadowColor = 'rgba(255,190,80,.9)'; x.shadowBlur = 14;
    x.beginPath(); x.roundRect ? x.roundRect(-52, -20, 104, 38, 10) : x.rect(-52, -20, 104, 38); x.fill();
    x.shadowBlur = 0; x.fillStyle = '#2b1600'; x.font = '900 24px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('YENİ', 0, 1); x.restore();
  }
  return c;
}
function auraCiz(w, h, fx, fy) {   // verilen şeklin parıltısı (fx, fy: düzlem/şekil oranı)
  const s = 160, c = document.createElement('canvas'); c.width = Math.round(2 * w * fx * s); c.height = Math.round(2 * h * fy * s); const x = c.getContext('2d');
  x.translate(c.width / 2, c.height / 2); x.beginPath(); yol(x, v => v * s, v => -v * s, w, h); x.closePath();
  x.shadowColor = '#fff'; x.shadowBlur = 60; x.lineWidth = 14; x.strokeStyle = '#fff'; x.stroke(); x.shadowBlur = 110; x.stroke();
  return c;
}
let AURA = null;
function aura() {   // kapsülün çevresindeki neon parıltı (beyaz, renk malzemeden)
  if (AURA) return AURA;
  const s = 150, c = document.createElement('canvas'); c.width = 2 * s; c.height = 6 * s; const x = c.getContext('2d');
  x.translate(s, 3 * s); x.beginPath(); yol(x, v => v * s, v => -v * s); x.closePath();
  x.shadowColor = '#fff'; x.shadowBlur = 38; x.lineWidth = 9; x.strokeStyle = '#fff'; x.stroke(); x.stroke();
  x.shadowBlur = 70; x.lineWidth = 3; x.stroke();
  return (AURA = c);
}
function bulutDoku(koyu) {   // dikişsiz bulut dokusu (periyodik değer gürültüsü)
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
  const L = [];
  const gur = (P, seed) => { const g = []; let s = seed; for (let i = 0; i < P * P; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; g.push(s / 4294967296); } return (u, v) => {
    const X = u * P, Y = v * P, i = Math.floor(X), j = Math.floor(Y), fx = X - i, fy = Y - j, a = (q, r) => g[((r % P + P) % P) * P + ((q % P + P) % P)];
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    return (a(i, j) * (1 - sx) + a(i + 1, j) * sx) * (1 - sy) + (a(i, j + 1) * (1 - sx) + a(i + 1, j + 1) * sx) * sy; }; };
  [4, 8, 16, 32, 64].forEach((P, o) => L.push([gur(P, 99 + o * 7), 1 / Math.pow(1.9, o)]));
  for (let y = 0; y < N; y++) for (let xx = 0; xx < N; xx++) {
    let v = 0, t = 0; L.forEach(([f, a]) => { v += f(xx / N, y / N) * a; t += a; }); v /= t;
    const k = Math.pow(cl((v - .3) / .45), 1.9), p = (y * N + xx) * 4;
    const b = koyu ? .55 : .8;
    im.data[p] = (20 + k * 70) * b; im.data[p + 1] = (24 + k * 72) * b; im.data[p + 2] = (52 + k * 112) * b; im.data[p + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c;
}
function radyal(stops) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; }
function isinlar() { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256);
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2 + (i % 3) * .05, w = .02 + (i % 4) * .012, L = 180 + (i * 37 % 76);
    const g = x.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L); g.addColorStop(0, 'rgba(255,240,190,.95)'); g.addColorStop(1, 'rgba(255,170,40,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); x.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); x.fill(); }
  return c; }
const resim = src => new Promise(r => { if (!src) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

/* ---------- sahne ---------- */
async function oynat3d(o, yedek) {
  const { list, cardEl, again, done } = o;
  const root = document.createElement('div'); root.className = 'kq'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Yıldız Çekilişi');
  document.body.appendChild(root); document.documentElement.classList.add('kc-kilit');
  let THREE;
  try { THREE = await three(); } catch (_) { root.remove(); document.documentElement.classList.remove('kc-kilit'); return yedek(o); }
  const resimler = await Promise.all(list.map(k => { try { return Promise.resolve(window.__kartResim ? window.__kartResim(k) : null).then(resim); } catch (_) { return null; } }));

  let R;
  try { R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (_) { root.remove(); document.documentElement.classList.remove('kc-kilit'); return yedek(o); }
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(innerWidth, innerHeight); R.outputColorSpace = THREE.SRGBColorSpace;
  root.appendChild(R.domElement);
  const fl = document.createElement('div'); fl.className = 'kq-fl';
  const dk = document.createElement('div'); dk.className = 'kq-dk'; dk.textContent = 'Dokun';
  const ust = document.createElement('div'); ust.className = 'kq-ust'; ust.innerHTML = '<i>✦</i>Çekiliş sonucu';
  const alt = document.createElement('div'); alt.className = 'kq-alt'; alt.innerHTML = '<div class="kq-ni">Kartı görmek için dokun</div><div class="kc-acts"></div>';
  const sk = document.createElement('button'); sk.type = 'button'; sk.className = 'kp-sk'; sk.setAttribute('aria-label', 'Atla'); sk.innerHTML = '<svg viewBox="0 0 20 20"><path d="M4 4l9 6-9 6Z"/><path d="M15 4v12"/></svg>';
  const ad = document.createElement('div'); ad.className = 'kq-ad';
  root.append(fl, dk, ad, ust, alt, sk);
  const flas = c => { fl.style.setProperty('--c', c || '#bfe2ff'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); };

  const S = new THREE.Scene();
  const SIS = new THREE.Color('#1b2147'); S.fog = new THREE.FogExp2(SIS, .045);
  const K = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .05, 200); K.position.set(0, 0, 7);
  S.add(new THREE.AmbientLight(0x8090ff, .9));
  const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(3, 4, 6); S.add(dl);
  const altinIsik = new THREE.PointLight(0xffc060, 0, 12); altinIsik.position.set(1, 0, 2); S.add(altinIsik);
  const tx = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const kaynak = [];   // dispose listesi
  const izle = v => (kaynak.push(v), v);

  // gökyüzü: iki katman bulut (parallax), sis rengiyle karışır
  const bulut1 = izle(tx(bulutDoku(false))); bulut1.wrapS = bulut1.wrapT = THREE.RepeatWrapping; bulut1.repeat.set(1.15, 1.15);
  const gok = new THREE.Mesh(izle(new THREE.PlaneGeometry(160, 160)), izle(new THREE.MeshBasicMaterial({ map: bulut1, fog: false, color: 0xffffff })));
  gok.position.z = -60; S.add(gok);
  const bulut2 = izle(tx(bulutDoku(false))); bulut2.wrapS = bulut2.wrapT = THREE.RepeatWrapping; bulut2.repeat.set(.8, .8); bulut2.offset.set(.37, .21);
  const gok2 = new THREE.Mesh(izle(new THREE.PlaneGeometry(70, 70)), izle(new THREE.MeshBasicMaterial({ map: bulut2, fog: false, transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false })));
  gok2.position.z = -22; S.add(gok2);

  // kapsül geometrisi
  const sekil = new THREE.Shape(); yol(sekil, v => v, v => v);
  const onG = izle(new THREE.ShapeGeometry(sekil, 18));
  { const p = onG.attributes.position, uv = onG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + .5, (p.getY(i) + HK / 2) / HK); }
  const govdeG = izle(new THREE.ExtrudeGeometry(sekil, { depth: .12, bevelEnabled: true, bevelThickness: .025, bevelSize: .02, bevelSegments: 2, curveSegments: 18 })); govdeG.translate(0, 0, -.06);
  const auraT = izle(tx(aura()));
  const auraG = izle(new THREE.PlaneGeometry(2, 6));
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }';
  const FS = `uniform sampler2D tA, tB; uniform float dol, kar, beyaz, zaman; uniform vec3 sic, ton; varying vec2 vUv;
    void main(){ vec4 a = texture2D(tA, vUv), b = texture2D(tB, vUv);
      float n = .012 * sin(vUv.x * 40. + zaman * 7.) + .008 * sin(vUv.x * 17. - zaman * 5.);
      float e = dol * 1.12 - .06, y = vUv.y + n;
      float m = 1. - smoothstep(e - .02, e + .01, y);
      float band = exp(-pow((y - e) / .04, 2.)) * step(.002, dol) * step(dol, .998);
      vec3 c = mix(a.rgb, b.rgb, m) + sic * band * 1.8;
      c = mix(c, ton, beyaz) * kar;
      float al = max(a.a, b.a); if (al < .03) discard;
      gl_FragColor = vec4(c, al);
      #include <colorspace_fragment>
    }`;
  function kapsul(k, img) {
    const n = Number(k.nadirlik) || 3, col = new THREE.Color(RENK[n]);
    const tA = izle(tx(yuz(n, 'bos'))), tB = izle(tx(yuz(n, img ? 'art' : 'bos', img, false))), tY = img && k.yeni ? izle(tx(yuz(n, 'art', img, true))) : null;
    const u = { tA: { value: tA }, tB: { value: tB }, dol: { value: 0 }, kar: { value: 1 }, beyaz: { value: 0 }, zaman: { value: 0 }, sic: { value: new THREE.Color(n === 3 ? '#7fd0ff' : '#ff9a3c') }, ton: { value: new THREE.Color('#bfe9ff') } };
    const g = new THREE.Group();
    const on = new THREE.Mesh(onG, izle(new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, transparent: true })));
    on.position.z = .088; on.userData.k = k;
    const arka = new THREE.Mesh(onG, izle(new THREE.MeshBasicMaterial({ map: tA, transparent: true, alphaTest: .05, side: THREE.BackSide })));
    arka.position.z = -.088;
    const yan = izle(new THREE.MeshStandardMaterial({ color: 0x2c2350, metalness: .7, roughness: .3, emissive: col.clone().lerp(new THREE.Color('#ffb36b'), .45), emissiveIntensity: .9 }));
    const govde = new THREE.Mesh(govdeG, [izle(new THREE.MeshStandardMaterial({ color: 0x141a3a, roughness: .6 })), yan]);
    const au = new THREE.Mesh(auraG, izle(new THREE.MeshBasicMaterial({ map: auraT, color: col, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })));
    au.position.z = -.12;
    g.add(au, govde, arka, on);
    return { g, u, au, yan, k, n, tY, tB, on, ac: false };
  }

  // parçacıklar
  const nokta = izle(tx(radyal([[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']])));
  const KIV = 70, kp = new Float32Array(KIV * 3), kvel = [];
  for (let i = 0; i < KIV; i++) { kp[i * 3] = (Math.random() - .5) * 9; kp[i * 3 + 1] = (Math.random() - .5) * 9; kp[i * 3 + 2] = -8 + Math.random() * 11; kvel.push(.002 + Math.random() * .006); }
  const kivG = izle(new THREE.BufferGeometry()); kivG.setAttribute('position', new THREE.BufferAttribute(kp, 3));
  const kiv = new THREE.Points(kivG, izle(new THREE.PointsMaterial({ map: nokta, size: .09, color: 0xffb54a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))); S.add(kiv);
  // ışık hızı çizgileri
  const CZ = 150, cp = new Float32Array(CZ * 6), cc = new Float32Array(CZ * 6), cs = [];
  const cizgiKur = i => { const a = Math.random() * 6.283, r = .8 + Math.random() * 5, z = -30 - Math.random() * 30, L = 1.5 + Math.random() * 4;
    cp.set([Math.cos(a) * r, Math.sin(a) * r, z, Math.cos(a) * r, Math.sin(a) * r, z + L], i * 6); };
  for (let i = 0; i < CZ; i++) { cizgiKur(i); cp[i * 6 + 2] += Math.random() * 40; cp[i * 6 + 5] += Math.random() * 40; const altin = i % 5 === 0; const c = altin ? [1, .78, .4] : [.35, .65, 1]; cc.set([...c.map(v => v * .2), ...c], i * 6); cs.push(25 + Math.random() * 25); }
  const czG = izle(new THREE.BufferGeometry()); czG.setAttribute('position', new THREE.BufferAttribute(cp, 3)); czG.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const cizgiler = new THREE.LineSegments(czG, izle(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))); S.add(cizgiler);

  /* ---------- zaman: ara geçişler + dokununca hızlanma ---------- */
  const TW = new Set(), BK = new Set(); let hepsi = false, kilit = 0, bitti = false;
  const hiz = () => window.__kqHiz || 1; let vt = 0;   // sanal saat (test için yavaşlatılabilir)
  const tw = (ms, fn, e) => new Promise(res => { e = e || (k => k); if (hepsi) { fn(e(1)); return res(); } const x = { t0: vt, ms, fn, e, res }; TW.add(x); fn(e(0)); });
  const bekle = ms => new Promise(res => { if (hepsi) return res(); const x = { res, id: setTimeout(() => { BK.delete(x); res(); }, ms / hiz()) }; BK.add(x); });
  const hizla = () => { TW.forEach(x => { x.fn(x.e(1)); x.res(); }); TW.clear(); BK.forEach(x => { clearTimeout(x.id); x.res(); }); BK.clear(); };
  let son = performance.now(), cizgiHiz = 0, kamHedef = null, salla = 0;
  const kapsuller = [];
  function kare(now) {
    if (bitti) return;
    const dt = Math.min(.05, (now - son) / 1000) * hiz(); vt += Math.min(120, now - son) * hiz(); son = now;
    TW.forEach(x => { const k = cl((vt - x.t0) / x.ms); x.fn(x.e(k)); if (k >= 1) { TW.delete(x); x.res(); } });
    bulut1.offset.x += dt * .004; bulut2.offset.x -= dt * .007; bulut2.offset.y += dt * .003;
    if (cizgiler.material.opacity > 0) for (let i = 0; i < CZ; i++) { const d = cs[i] * cizgiHiz * dt; cp[i * 6 + 2] += d; cp[i * 6 + 5] += d; if (cp[i * 6 + 2] > K.position.z + 1) cizgiKur(i); }
    czG.attributes.position.needsUpdate = true;
    for (let i = 0; i < KIV; i++) { kp[i * 3 + 1] += kvel[i]; kp[i * 3] += Math.sin(now / 900 + i) * .002; if (kp[i * 3 + 1] > 5) kp[i * 3 + 1] = -5; }
    kivG.attributes.position.needsUpdate = true;
    kapsuller.forEach((c, i) => { c.u.zaman.value = now / 1000; if (c.sal) c.g.position.y = c.y0 + Math.sin(now / 1100 + i) * .05; });
    if (ur.on) { ur.u.zaman.value = now / 1000; halkaDon(now / 1000, dt); }
    let sx = 0, sy = 0;
    if (salla > 0) { sx = (Math.random() - .5) * salla; sy = (Math.random() - .5) * salla; K.position.x += sx; K.position.y += sy; salla *= .88; if (salla < .002) salla = 0; }
    R.render(S, K);
    K.position.x -= sx; K.position.y -= sy;   // sarsıntı geçici: kamera yerine döner
    requestAnimationFrame(kare);
  }
  requestAnimationFrame(kare);

  /* ---------- 1) giriş: tek kapsül ---------- */
  async function giris() {
    const c = kapsul({ nadirlik: 3 }, null); c.u.beyaz.value = 1; c.u.ton.value.set('#9fe6ff'); c.au.material.color.set('#7fdcff');
    c.yan.emissive.set('#ffb36b'); S.add(c.g); c.g.scale.set(.9, 0, .9); c.g.position.y = -HK * .45;
    ses('kart');
    await tw(520, k => { c.g.scale.y = .9 * k; c.g.position.y = -HK * .45 * (1 - k); }, eo);
    // altın lazer kenarından geçer, kapsül döner
    const lz = new THREE.Mesh(izle(new THREE.PlaneGeometry(.05, 30)), izle(new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    const lz2 = new THREE.Mesh(izle(new THREE.PlaneGeometry(.6, 30)), izle(new THREE.MeshBasicMaterial({ map: izle(tx(radyal([[0, 'rgba(255,200,120,.9)'], [1, 'rgba(255,120,40,0)']]))), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    lz.position.set(.5, 0, .4); lz2.position.copy(lz.position); S.add(lz, lz2);
    ses('sut', .05); altinIsik.intensity = 0;
    await tw(700, k => { const p = Math.sin(k * Math.PI); lz.material.opacity = p; lz2.material.opacity = p * .8; lz.position.x = lz2.position.x = .55 - k * .2;
      c.g.rotation.y = -.35 * eo(k); c.u.beyaz.value = 1 - k * .85; altinIsik.intensity = p * 6; });
    ses('kart');
    await tw(650, k => { c.g.rotation.y = -.35 + .35 * k; c.u.beyaz.value = .15 * (1 - k); c.au.material.color.set('#6fb6ff'); }, eio);
    S.remove(lz, lz2); altinIsik.intensity = 0;
    await bekle(420);
    return c;
  }
  /* ---------- 2) ışık hızı geçişi ---------- */
  async function gecis(c) {
    ses('kayan'); cizgiHiz = 1;
    await tw(650, k => { K.position.z = 7 - 7.6 * ei(k); K.fov = 55 + 22 * k; K.updateProjectionMatrix(); cizgiler.material.opacity = k; });
    S.remove(c.g); flas('#cfe6ff'); ses('patlama'); titre(20);
  }
  /* ---------- 3) alan: kapsüller derinlikte ---------- */
  const YER = [[-.95, -.5, 2], [-3.3, 1.0, -4], [-2.6, -.9, -7], [1.5, .9, -1], [2.7, -.6, -4], [1.6, -1.4, -8], [.1, .6, -15], [.75, .2, -17], [-.5, .7, -18], [3.6, 1.4, -12]];
  const urler = [], digerleri = [];
  async function alan() {
    list.forEach((k, i) => { const c = kapsul(k, resimler[i]); c.i = i; (k.nadirlik === 5 ? urler : digerleri).push(c); kapsuller.push(c); });
    // yakın büyük slot: UR olmayanların en nadiri
    const sirali = [...digerleri].sort((a, b) => b.n - a.n);
    const yakin = sirali[0] || null, kalan = sirali.slice(1).sort((a, b) => a.i - b.i);
    const yerles = (c, p) => { c.g.position.set(p[0], p[1], p[2]); c.y0 = p[1]; c.sal = true; c.g.rotation.y = (p[0] > 0 ? -1 : 1) * .22; S.add(c.g); };
    if (list.length === 1 && yakin) yerles(yakin, [0, 0, 3.5]);
    else { if (yakin) yerles(yakin, YER[0]); kalan.forEach((c, j) => yerles(c, YER[1 + (j % 9)])); }
    urler.forEach(c => { c.g.position.set(0, .1, .8); c.y0 = .1; c.g.visible = false; S.add(c.g); });
    K.position.set(0, 0, 15); K.fov = 70; K.updateProjectionMatrix(); K.lookAt(0, 0, -2);
    kiv.material.opacity = .9;
    tw(500, k => { cizgiler.material.opacity = 1 - k; cizgiHiz = 1 - k * .8; });
    if (!digerleri.length) { K.position.set(.15, .08, 9.6); K.fov = 55; K.updateProjectionMatrix(); K.lookAt(0, 0, -2); await bekle(250); return; }
    await tw(1100, k => { K.position.set(.15 * k, .08 * k, 15 - 5.4 * k); K.fov = 70 - 15 * k; K.updateProjectionMatrix(); K.lookAt(0, 0, -2); }, eo);
    // uzaktan yakına doğru dolarak açılır
    const sira = [...kalan].sort((a, b) => a.g.position.z - b.g.position.z);
    sira.forEach((c, j) => bekle(j * 150).then(() => { if (j % 3 === 0) ses('kart'); return tw(380, k => { c.u.dol.value = k; }); }));
    tw(4000, k => { if (kamKilit) return; K.position.x = .15 - .45 * k; K.position.z = 9.6 - .5 * k; K.lookAt(0, 0, -2); }, eio);
    await bekle(sira.length * 150 + 400);
    if (yakin) {
      ses('kart'); if (yakin.n >= 4) ses('yildiz' + yakin.n, .6);
      await tw(1100, k => { yakin.u.dol.value = k; }, k => k);
      yakin.au.material.opacity = 1; titre(yakin.n >= 4 ? 25 : 12);
    }
    await bekle(urler.length ? 700 : 1300);
  }
  /* ---------- 4) UR sahnesi ---------- */
  const ur = { on: false }; let kamKilit = false;
  let halkaDon = () => {};
  async function urSahne(c) {
    const img = resimler[c.i];
    kilit = performance.now() + 1600;
    // kararma + altın ışın
    const isin = new THREE.Mesh(izle(new THREE.PlaneGeometry(.07, 40)), izle(new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    const isinP = new THREE.Mesh(izle(new THREE.PlaneGeometry(1.4, 40)), izle(new THREE.MeshBasicMaterial({ map: izle(tx(radyal([[0, 'rgba(255,190,90,.95)'], [.5, 'rgba(255,140,40,.35)'], [1, 'rgba(255,120,40,0)']]))), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    isin.position.set(0, 0, 1); isinP.position.copy(isin.position); S.add(isinP, isin);
    ses('sut'); ses('yildiz5', .4);
    // kamerayı ortala ve düz baktır: kart ekranda tam ortada ve karşıdan görünsün
    kamKilit = true; const kx0 = K.position.x, ky0 = K.position.y;
    await tw(900, k => { const e = eio(k); K.position.x = kx0 * (1 - e); K.position.y = ky0 * (1 - e); K.lookAt(K.position.x, K.position.y, -2); isin.material.opacity = k; isinP.material.opacity = k * .9; isin.scale.y = isinP.scale.y = k;
      gok.material.color.setScalar(1 - .6 * k); gok2.material.opacity = .25 * (1 - k * .8); S.fog.color.copy(SIS).lerp(new THREE.Color('#0d1024'), k);
      kapsuller.forEach(x => { if (x !== c) { x.u.kar.value = 1 - .65 * k; x.au.material.opacity = .85 * (1 - .65 * k); } }); }, eio);
    await bekle(250);
    // güneş patlaması + kara siluet
    const gunes = new THREE.Sprite(izle(new THREE.SpriteMaterial({ map: izle(tx(radyal([[0, 'rgba(255,255,240,1)'], [.25, 'rgba(255,230,150,.95)'], [.55, 'rgba(255,170,50,.55)'], [1, 'rgba(255,120,20,0)']]))), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })));
    const isn = new THREE.Mesh(izle(new THREE.PlaneGeometry(16, 16)), izle(new THREE.MeshBasicMaterial({ map: izle(tx(isinlar())), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })));
    K.position.x = 0; K.position.y = 0; K.lookAt(0, 0, -2);
    const KP = new THREE.Vector3(0, 0, K.position.z - 5.2);
    gunes.position.copy(KP).add(new THREE.Vector3(0, 0, -.3)); isn.position.copy(gunes.position); S.add(isn, gunes);
    const ASP = img ? img.width / img.height : 2 / 3;
    // dikey ekranda taşmasın: görünür genişliğin %80'ine sığdır
    const gorH = 2 * Math.tan(K.fov / 2 * Math.PI / 180) * 5.2, AH = Math.min(3.1, gorH * .62, (gorH * K.aspect * .8) / ASP);
    const sanatU = { tB: { value: img ? izle(new THREE.Texture(img)) : null }, dol: { value: 0 }, zaman: { value: 0 }, op: { value: 0 } };
    if (img) { sanatU.tB.value.colorSpace = THREE.SRGBColorSpace; sanatU.tB.value.needsUpdate = true; }
    const SW = AH * ASP / 2, SH = AH / 2, sSekil = new THREE.Shape(); yol(sSekil, v => v, v => v, SW, SH);
    const sG = izle(new THREE.ShapeGeometry(sSekil, 24)); { const p = sG.attributes.position, uv = sG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * SW) + .5, p.getY(i) / (2 * SH) + .5); }
    const sAura = new THREE.Mesh(izle(new THREE.PlaneGeometry(2 * SW * 1.5, 2 * SH * 1.3)), izle(new THREE.MeshBasicMaterial({ map: izle(tx(auraCiz(SW, SH, 1.5, 1.3))), color: 0xffa640, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    sAura.position.copy(KP).add(new THREE.Vector3(0, 0, -.05)); S.add(sAura);
    const sanat = new THREE.Mesh(sG, izle(new THREE.ShaderMaterial({ uniforms: sanatU, transparent: true, depthWrite: false, vertexShader: VS,
      fragmentShader: `uniform sampler2D tB; uniform float dol, zaman, op; varying vec2 vUv;
        void main(){ vec2 q = (vUv - .5) * vec2(2.); float r = length(q * vec2(1., .92));
          float al = op;
          vec3 b = texture2D(tB, vUv).rgb;
          float n = .05 * sin(vUv.x * 21. + zaman * 6.) + .035 * sin(vUv.x * 47. - zaman * 9.) + .02 * sin(vUv.x * 90. + zaman * 13.);
          float e = dol * 1.25 - .12, y = vUv.y + n;
          float m = 1. - smoothstep(e - .03, e + .02, y);
          float band = exp(-pow((y - e) / .06, 2.)) * step(.002, dol) * step(dol, .998);
          vec3 sil = vec3(.03, .015, .02);
          vec3 c = mix(sil, b * 1.08, m) + vec3(1., .55, .12) * band * 2.2;
          float rim = smoothstep(.6, 1., max(abs(q.x), abs(q.y) * .9)) * (1. - m) * .9;
          c += vec3(1., .6, .2) * rim;
          gl_FragColor = vec4(c, al);
          #include <colorspace_fragment>
        }` })));
    sanat.position.copy(KP); S.add(sanat); ur.on = true; ur.u = sanatU;
    // alev halkası
    const HN = 260, hp = new Float32Array(HN * 3), hd = [];
    for (let i = 0; i < HN; i++) hd.push({ a: Math.random() * 6.283, r: 1 + Math.random() * .35, s: .6 + Math.random() * 1.2, y: (Math.random() - .5) * .25, h: Math.random() });
    const hG = izle(new THREE.BufferGeometry()); hG.setAttribute('position', new THREE.BufferAttribute(hp, 3));
    const halka = new THREE.Points(hG, izle(new THREE.PointsMaterial({ map: nokta, size: .2, color: 0xff9a30, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    halka.position.copy(KP); halka.rotation.x = -1.2; halka.rotation.z = .25; S.add(halka);
    const HR = AH * .62;
    halkaDon = (t, dt) => { for (let i = 0; i < HN; i++) { const d = hd[i]; d.a += dt * d.s; hp[i * 3] = Math.cos(d.a) * d.r * HR; hp[i * 3 + 1] = Math.sin(d.a) * d.r * HR; hp[i * 3 + 2] = d.y + Math.sin(t * 4 + i) * .05; } hG.attributes.position.needsUpdate = true; };
    flas('#ffe3a0'); ses('patlama'); ses('darbe', .05); titre([30, 50, 70]); salla = .12;
    await tw(900, k => { sAura.material.opacity = cl(k * 2); gunes.material.opacity = .85 - k * .4; gunes.scale.setScalar(1 + 8 * eo(k)); isn.material.opacity = Math.min(.8, k * 3) * (1 - k * .3); isn.rotation.z = k * .4;
      sanatU.op.value = cl(k * 2); isin.material.opacity = 1 - k; isinP.material.opacity = .9 * (1 - k * .6); });
    // siluet alevle dolar
    ses('belir');
    halka.material.opacity = 1;
    await tw(1500, k => { sanatU.dol.value = k; gunes.material.opacity = .45 * (1 - k * .6); gunes.scale.setScalar(9 - 3 * k); isn.material.opacity = .7 * (1 - k * .7); isn.rotation.z = .4 + k * .3; altinIsik.intensity = 4 * (1 - k); }, k => k);
    ses('yildiz5');
    const k5 = c.k || {}; ad.innerHTML = `<em>${'★'.repeat(5)}</em><b></b><small></small>`; ad.querySelector('b').textContent = k5.ad || ''; ad.querySelector('small').textContent = k5.rol || k5.donem || '';
    ad.classList.add('on');
    dk.classList.add('on'); kilit = performance.now() + 500;
    await bekle(hepsi ? 0 : 6000);
    dk.classList.remove('on'); ad.classList.remove('on');
    // resim UR kapsülüne çekilir
    c.g.visible = true; c.g.position.set(0, .1, .8); c.g.rotation.y = 0; c.g.scale.setScalar(.001); c.u.dol.value = 1; if (c.tY) c.u.tB.value = c.tY; c.u.beyaz.value = 1; c.u.ton.value.set('#fff2c8');
    ses('uc');
    const sol = tw(520, k => { sanat.scale.set(1 - .8 * k, 1 - .3 * k, 1); sanatU.op.value = 1 - k; sAura.material.opacity = 1 - k; halka.material.opacity = 1 - k; gunes.material.opacity *= (1 - k); isn.material.opacity *= (1 - k); isinP.material.opacity = .54 * (1 - k); }, ei);
    await bekle(200);
    flas('#ffd36b'); ses('patlama'); titre(40);
    await tw(650, k => { c.g.scale.setScalar(.6 + .3 * eo(k)); c.u.beyaz.value = 1 - k; c.au.material.opacity = 1; }, k => k);
    await sol;
    ur.on = false; [sanat, sAura, halka, gunes, isn, isin, isinP].forEach(m => S.remove(m));
    await tw(700, k => { gok.material.color.setScalar(.4 + .6 * k); gok2.material.opacity = .05 + .2 * k; S.fog.color.copy(new THREE.Color('#0d1024')).lerp(SIS, k);
      kapsuller.forEach(x => { if (x !== c) { x.u.kar.value = .35 + .65 * k; x.au.material.opacity = .3 + .55 * k; } }); });
    await bekle(500);
  }
  /* ---------- 5) sonuç: tek sıra ---------- */
  async function sonuc() {
    sk.remove(); dk.classList.remove('on'); ad.classList.remove('on'); hepsi = false;
    const dizi = [...kapsuller].sort((a, b) => (b.n === 5) - (a.n === 5) || a.i - b.i);
    const n = dizi.length, cam = new THREE.Vector3(0, 0, 7);
    const gor = 2 * Math.tan(55 / 2 * Math.PI / 180) * 7, gorW = gor * K.aspect;
    const ara = Math.min(1.25, (gorW * .96) / n), olc = Math.min(1.12, ara * .92, (gor * .52) / HK);
    const p0 = [], r0 = [], s0 = [], from = K.position.clone(), fov0 = K.fov;
    dizi.forEach(c => { c.sal = false; c.g.visible = true; p0.push(c.g.position.clone()); r0.push(c.g.rotation.y); s0.push(c.g.scale.x); c.u.dol.value = 1; c.u.kar.value = 1; c.u.beyaz.value = 0; c.au.material.opacity = .9; if (c.tY) c.u.tB.value = c.tY; });
    ses('ac');
    await tw(900, k => {
      K.position.lerpVectors(from, cam, k); K.fov = fov0 + (55 - fov0) * k; K.updateProjectionMatrix(); K.lookAt(0, 0, 0);
      dizi.forEach((c, j) => { const kk = cl(k * 1.4 - j * .04); const e = eo(kk);
        c.g.position.set(p0[j].x + ((j - (n - 1) / 2) * ara - p0[j].x) * e, p0[j].y + (.15 - p0[j].y) * e, p0[j].z + (0 - p0[j].z) * e);
        c.g.rotation.y = r0[j] * (1 - e); c.g.scale.setScalar(s0[j] + (olc - s0[j]) * e); });
    });
    kiv.material.opacity = .5;
    root.classList.add('son');
    const acts = alt.querySelector('.kc-acts');
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'kc-b'; ok.innerHTML = '<span>Tamam</span>';
    ok.addEventListener('click', e => { e.stopPropagation(); bitir(); }); acts.appendChild(ok);
    if (again) { const ag = document.createElement('button'); ag.type = 'button'; ag.className = 'kc-b gold'; ag.innerHTML = `<span>Tekrar 10 çek</span><small>${esc(again.fiyat || '')}</small>`; ag.addEventListener('click', e => { e.stopPropagation(); bitir(); setTimeout(() => again(10), 420); }); acts.appendChild(ag); }
    fazSon = true;
  }
  let fazSon = false;
  const ray = new THREE.Raycaster(), fare = new THREE.Vector2();
  function sec(e) {
    const r = R.domElement.getBoundingClientRect(); fare.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(fare, K); const h = ray.intersectObjects(kapsuller.map(c => c.on))[0];
    if (!h) return;
    const k = h.object.userData.k; const z = document.createElement('div'); z.className = 'kp-zm'; z.appendChild(cardEl(k, { yeni: k.yeni }));
    z.addEventListener('click', ev => { ev.stopPropagation(); z.remove(); }); root.appendChild(z); ses('kart');
  }
  function bitir() {
    if (bitti) return; bitti = true; removeEventListener('keydown', key); removeEventListener('resize', boyut);
    root.classList.add('kp-out');
    setTimeout(() => { root.remove(); document.documentElement.classList.remove('kc-kilit'); kaynak.forEach(x => { try { x.dispose(); } catch (_) {} }); try { R.dispose(); R.forceContextLoss(); } catch (_) {} if (done) done(); }, 300);
  }
  const boyut = () => { R.setSize(innerWidth, innerHeight); K.aspect = innerWidth / innerHeight; K.updateProjectionMatrix(); };
  addEventListener('resize', boyut);
  root.addEventListener('click', e => {
    if (e.target.closest('.kp-sk,.kc-acts,.kp-zm')) return;
    if (fazSon) return sec(e);
    if (performance.now() < kilit) return;
    hizla();
  });
  sk.addEventListener('click', e => { e.stopPropagation(); hepsi = true; hizla(); });
  const key = e => { if (e.key === 'Escape') { const z = root.querySelector('.kp-zm'); if (z) z.remove(); else bitir(); } else if ((e.key === 'Enter' || e.key === ' ') && !fazSon) { e.preventDefault(); if (performance.now() >= kilit) hizla(); } };
  addEventListener('keydown', key);

  try {
    const c = await giris(); await gecis(c); await alan();
    for (const u of urler) { if (hepsi) { u.g.visible = true; continue; } await urSahne(u); }
    await sonuc();
  } catch (err) { console.error(err); if (!fazSon) { try { await sonuc(); } catch (_) { bitir(); } } }
}

const yedek = window.__lefKapsul;
const destek = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (_) { return false; } })();
if (yedek && destek) window.__lefKapsul = o => oynat3d(o, yedek).catch(() => yedek(o));
// mağaza açılınca three.js önden insin
addEventListener('hashchange', () => { if (/magaza|kart/.test(location.hash)) three().catch(() => {}); });
