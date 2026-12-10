/* ============================================================
   3D ÖDÜL SAHNESİ (WebGL, three.js): puan / eşya / kart alınca çıkan mor ışıklı gerçek 3D animasyon
   - Modeller Blender'da yapıldı (odul-modeller.json): altın sikke, kristal, yıldız, parşömen,
     kapağı açılan sandık ve sekizgen taş sunak. Işıklar fiziksel (PBR), yansımalar sahneden üretilir.
   - Akış: karanlık mor salon -> yukarıdan ışık sütunu iner -> eşya dönerek sütunun içinden düşer ->
     sunağa çarpar (şok dalgası, kıvılcım patlaması, kamera sarsıntısı) -> arkada karakter ışıktan
     taranarak belirir (karakterler/k1..k9) -> "+N PUAN" sayarak artar -> dokununca eşya bakiyeye uçar.
   - Sandıkta kapak menteşesinden açılır ve içinden ışık yükselir. Kart ödülünde kartın kendisi 3D döner.
   - window.__lefOdul.show({...}) çağrılarını üstlenir; WebGL yoksa, "hareketi azalt" açıksa ya da bir
     hata olursa eski ekran (odul.js) çalışır.
   ============================================================ */
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
const MODEL_URL = new URL('./odul-modeller.json', import.meta.url).href;
const KARAKTER = ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'k9'].map(n => new URL('./karakterler/' + n + '.webp', import.meta.url).href);
const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const ses = (n, d) => { try { window.__lefSes && window.__lefSes.play(n, d); } catch (_) {} };
const titre = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('tr-TR');
const cl = v => Math.max(0, Math.min(1, v));
const eo = k => 1 - Math.pow(1 - cl(k), 3);
const eb = k => { k = cl(k); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

let T = null, M = null, yuk = null;
function yukle() {
  if (!yuk) yuk = Promise.all([import(THREE_URL), fetch(MODEL_URL).then(r => { if (!r.ok) throw new Error('model'); return r.json(); })]).then(([a, b]) => { T = a; M = b; });
  return yuk;
}
function webgl() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (_) { return false; } }
let sira = 0;

const css = document.createElement('style');
css.textContent = `
.o3{ position:fixed; inset:0; z-index:97; overflow:hidden; color:#fff; font-family:inherit; cursor:pointer; -webkit-tap-highlight-color:transparent; -webkit-user-select:none; user-select:none;
  background:radial-gradient(120% 80% at 50% 38%,#3a1670 0%,#170a33 45%,#07040f 100%); opacity:0; transition:opacity .35s; }
.o3.on{ opacity:1; } .o3.son{ opacity:0; transition:opacity .45s .2s; }
.o3 canvas{ position:absolute; inset:0; width:100%; height:100%; display:block; }
.o3-fl{ position:absolute; inset:0; pointer-events:none; background:radial-gradient(circle at 50% 50%,#fff,rgba(220,190,255,.7) 25%,transparent 65%); opacity:0; }
.o3-fl.go{ animation:o3Fl .6s ease-out both; } @keyframes o3Fl{ 12%{ opacity:1 } 100%{ opacity:0 } }
.o3-ust{ position:absolute; left:0; right:0; top:calc(18px + env(safe-area-inset-top,0px)); display:flex; justify-content:space-between; align-items:center; padding:0 16px; pointer-events:none; }
.o3-et{ font-size:11px; letter-spacing:.34em; color:rgba(230,215,255,.75); opacity:0; transition:opacity .4s; } .o3.yazi .o3-et{ opacity:1; }
.o3-bak{ display:flex; align-items:center; gap:6px; padding:5px 12px 5px 8px; border-radius:999px; border:1px solid rgba(210,180,255,.55); background:rgba(20,8,40,.7); font-weight:800; font-size:14px; color:#f3e9ff; font-variant-numeric:tabular-nums; opacity:0; transition:opacity .3s; }
.o3-bak i{ width:16px; height:16px; border-radius:50%; background:radial-gradient(circle at 35% 30%,#fff6d0,#f0b840 55%,#8a5a10); box-shadow:0 0 8px rgba(255,200,90,.8); }
.o3.yazi .o3-bak{ opacity:1; } .o3-bak.vur{ animation:o3Vur .5s cubic-bezier(.2,1.6,.4,1); box-shadow:0 0 24px rgba(200,150,255,.9); } @keyframes o3Vur{ 40%{ transform:scale(1.2) } }
.o3-alt{ position:absolute; left:0; right:0; bottom:calc(9% + env(safe-area-inset-bottom,0px)); text-align:center; pointer-events:none; }
.o3-alt > *{ opacity:0; transform:translateY(16px); transition:opacity .5s,transform .6s cubic-bezier(.2,1,.3,1); }
.o3.yazi .o3-alt > *{ opacity:1; transform:none; } .o3.yazi .o3-alt > :nth-child(2){ transition-delay:.08s } .o3.yazi .o3-alt > :nth-child(3){ transition-delay:.16s } .o3.yazi .o3-alt > :nth-child(4){ transition-delay:.5s }
.o3-ad{ display:block; font-size:16px; font-weight:700; text-shadow:0 2px 10px #000; }
.o3-yz{ display:block; margin-top:4px; font-size:15px; letter-spacing:3px; color:#ffd36b; text-shadow:0 0 10px rgba(255,200,90,.8); }
.o3-mik{ display:block; margin-top:6px; font:italic 900 56px/1 Georgia,'Times New Roman',serif; background:linear-gradient(180deg,#ffffff,#eadcff 40%,#b48cff 75%,#6a3fc0); -webkit-background-clip:text; background-clip:text; color:transparent;
  filter:drop-shadow(0 3px 0 rgba(0,0,0,.6)) drop-shadow(0 0 20px rgba(170,120,255,.6)); font-variant-numeric:tabular-nums; }
.o3-mik small{ font-size:15px; letter-spacing:.32em; margin-left:6px; }
.o3-dk{ display:block; margin-top:16px; font-size:12px; letter-spacing:.24em; color:rgba(230,215,255,.7); }
.o3.yazi .o3-dk{ animation:o3Dk 1.4s ease-in-out .8s infinite alternate; } @keyframes o3Dk{ from{ opacity:.25 } to{ opacity:.9 } }
`;
document.head.appendChild(css);

/* ---------- yardımcı dokular (canvas) ---------- */
function doku(w, h, ciz) { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const nokta = () => doku(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,240,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const sutDoku = () => doku(128, 256, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'destination-in'; const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(.25, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,.9)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
});
const zeminDoku = () => doku(512, 512, (x) => {
  const g = x.createRadialGradient(256, 256, 0, 256, 256, 256); g.addColorStop(0, 'rgba(190,140,255,.9)'); g.addColorStop(.3, 'rgba(120,60,220,.35)'); g.addColorStop(1, 'rgba(40,10,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  x.strokeStyle = 'rgba(220,190,255,.55)'; x.lineWidth = 2;
  [120, 160, 230].forEach((r, i) => { x.setLineDash(i === 1 ? [6, 10] : []); x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); });
  x.setLineDash([]); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; x.beginPath(); x.moveTo(256 + Math.cos(a) * 165, 256 + Math.sin(a) * 165); x.lineTo(256 + Math.cos(a) * 222, 256 + Math.sin(a) * 222); x.stroke(); }
});

function geo(p) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.n, 3)); g.setIndex(p.i); return g; }
function malz(p) {
  const c = new T.Color().setRGB(p.c[0], p.c[1], p.c[2], T.LinearSRGBColorSpace), e = new T.Color().setRGB(p.e[0], p.e[1], p.e[2], T.LinearSRGBColorSpace);
  if (p.m >= .9) c.setRGB(1, p.ad === 'altin2' ? .78 : .68, p.ad === 'altin2' ? .3 : .16, T.LinearSRGBColorSpace);   // mor ışıkta da altın kalsın
  if (p.t === 'cam') return new T.MeshPhysicalMaterial({ color: new T.Color().setRGB(.42, .16, 1, T.LinearSRGBColorSpace), metalness: .15, roughness: .05, clearcoat: 1, clearcoatRoughness: .05, iridescence: .8, iridescenceIOR: 1.7, emissive: e, emissiveIntensity: p.ei * 3.2, transparent: true, opacity: .93, envMapIntensity: 1.1, flatShading: true });
  if (p.t === 'isik') return new T.MeshBasicMaterial({ color: e.multiplyScalar(1.4), transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  return new T.MeshStandardMaterial({ color: c, metalness: p.m, roughness: p.r, emissive: e, emissiveIntensity: p.ei, envMapIntensity: p.m > .5 ? 1.25 : .45 });
}
function grup(parcalar) { const g = new T.Group(); parcalar.forEach(p => { const m = new T.Mesh(geo(p), malz(p)); m.name = p.ad; g.add(m); }); return g; }

/* ---------- sahne ---------- */
function sahne(o) {
  return yukle().then(() => new Promise((coz, red) => {
    const d = document.createElement('div'); d.className = 'o3'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Ödül: ' + (o.ad || '') + (o.puan ? ', ' + o.puan + ' puan' : ''));
    const yildiz = Math.max(3, Math.min(5, Number(o.yildiz) || 3)), puan = Number(o.puan) || 0;
    const once = o.once != null ? Number(o.once) : null;
    d.innerHTML = `<div class="o3-fl"></div><div class="o3-ust"><span class="o3-et">ÖDÜL</span>${once != null ? `<span class="o3-bak"><i></i><b>${fmt(once)}</b></span>` : '<span></span>'}</div>
      <div class="o3-alt"><span class="o3-ad">${esc(o.ad || o.alt || 'Ödül')}</span><span class="o3-yz">${'★'.repeat(yildiz)}</span>${puan ? `<span class="o3-mik">+0<small>PUAN</small></span>` : `<span class="o3-ad" style="font-weight:500;font-size:13px;color:#d9c8ff">${esc(o.alt || '')}</span>`}<span class="o3-dk">Devam etmek için dokun</span></div>`;
    let R;
    try { R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return red(e); }
    R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(innerWidth, innerHeight); R.outputColorSpace = T.SRGBColorSpace;
    R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .95; R.localClippingEnabled = true;
    d.prepend(R.domElement); document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on'));
    const S = new T.Scene(); S.fog = new T.FogExp2(0x12062a, .045);
    const K = new T.PerspectiveCamera(innerWidth < innerHeight ? 44 : 34, innerWidth / innerHeight, .1, 80);

    // ortam yansıması: mor tonlu sahneden PMREM
    const ES = new T.Scene();
    const kure = new T.SphereGeometry(20, 32, 16), renk = [];
    for (let i = 0; i < kure.attributes.position.count; i++) { const y = kure.attributes.position.getY(i) / 20; const c = y > .3 ? new T.Color(1, .92, 1) : y > -.1 ? new T.Color(.55, .3, 1) : new T.Color(.05, .02, .12); renk.push(c.r, c.g, c.b); }
    kure.setAttribute('color', new T.Float32BufferAttribute(renk, 3)); ES.add(new T.Mesh(kure, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    [[6, 8, -4], [-7, 5, 3], [0, 12, 6]].forEach(([x, y, z]) => { const b = new T.Mesh(new T.BoxGeometry(5, 2, .2), new T.MeshBasicMaterial({ color: new T.Color(2.4, 2.1, 2.6) })); b.position.set(x, y, z); b.lookAt(0, 0, 0); ES.add(b); });
    const PM = new T.PMREMGenerator(R); const env = PM.fromScene(ES, .03).texture; S.environment = env; PM.dispose();

    // ışıklar
    S.add(new T.HemisphereLight(0xb79cff, 0x12051f, .6));
    const ust = new T.PointLight(0xc9a2ff, 0, 22, 1.6); ust.position.set(0, 6, 1.5); S.add(ust);
    const on = new T.DirectionalLight(0xfff1e0, 1.3); on.position.set(2.5, 4, 6); S.add(on);
    const arka = new T.DirectionalLight(0xa070ff, 2.2); arka.position.set(-3, 3, -5); S.add(arka);
    const darbeIsik = new T.PointLight(0xe6d2ff, 0, 10, 2); darbeIsik.position.set(0, 1.6, 1.2); S.add(darbeIsik);

    // zemin ve sunak
    const zt = zeminDoku(), zemin = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshBasicMaterial({ map: zt, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .0 }));
    zemin.rotation.x = -Math.PI / 2; zemin.position.y = .01; S.add(zemin);
    const sunak = grup(M.sunak.parca); S.add(sunak); const runik = sunak.getObjectByName('runik');

    // ışık sütunu (iki katman) ve hüzmeler
    const st = sutDoku();
    const sutG = new T.CylinderGeometry(1.05, 1.35, 16, 48, 1, true); sutG.translate(0, -8, 0);
    const sut = new T.Mesh(sutG, new T.MeshBasicMaterial({ map: st, color: 0xb98cff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, opacity: .9 }));
    const sut2 = new T.Mesh(new T.CylinderGeometry(.35, .5, 16, 32, 1, true).translate(0, -8, 0), new T.MeshBasicMaterial({ map: st, color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .9 }));
    sut.position.y = sut2.position.y = 16.7; sut.scale.y = sut2.scale.y = .001; S.add(sut, sut2);
    const huzme = new T.Group(); for (let i = 0; i < 14; i++) { const p = new T.Mesh(new T.PlaneGeometry(.22 + (i % 3) * .12, 18), new T.MeshBasicMaterial({ map: st, color: i % 2 ? 0x9a6bff : 0xe2cfff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      p.position.y = 1.6; p.rotation.z = (i / 14) * Math.PI * 2; p.position.z = -2.6; huzme.add(p); } S.add(huzme);

    // ödül nesnesi
    const ik = o.ik || (o.kart ? 'kart' : puan >= 50 ? 'sandik' : puan >= 20 ? 'yildiz' : puan >= 10 ? 'kristal' : 'para');
    const ad3 = { para: 'sikke', kristal: 'kristal', yildiz: 'yildiz', parsomen: 'parsomen', sandik: 'sandik' }[ik];
    const odul = new T.Group(); S.add(odul); let kapak = null, olcek = 1;
    if (ik === 'kart') {
      const kt = new T.MeshStandardMaterial({ color: 0x3b2470, metalness: .3, roughness: .4 });
      const on2 = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .45, metalness: .05 }), kenar = new T.MeshStandardMaterial({ color: 0xf3c45a, metalness: 1, roughness: .25 });
      const kart = new T.Mesh(new T.BoxGeometry(1.4, 2.1, .05), [kenar, kenar, kenar, kenar, on2, kt]); odul.add(kart);
      try { const u = window.__kartResim && window.__kartResim(o.kart); (u && u.then ? u : Promise.resolve(null)).then(url => { if (!url) return; new T.TextureLoader().load(url, tx => { tx.colorSpace = T.SRGBColorSpace; on2.map = tx; on2.needsUpdate = true; }); }); } catch (_) {}
      olcek = 1;
    } else {
      const m = M[ad3]; odul.add(grup(m.parca));
      if (m.kapak) { kapak = grup(m.kapak.parca); kapak.position.set(...m.kapak.pivot); odul.add(kapak); }
      olcek = ad3 === 'sandik' ? .95 : 1.45 / m.boy;
    }
    const ic = new T.Group(); ic.add(...odul.children); odul.add(ic); if (ad3 === 'sikke' || ad3 === 'yildiz') ic.rotation.x = Math.PI / 2;
    odul.scale.setScalar(olcek);
    const parlama = new T.Sprite(new T.SpriteMaterial({ map: nokta(), color: 0xd8b8ff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); parlama.scale.setScalar(4); parlama.renderOrder = -1; S.add(parlama);
    const hedefY = ad3 === 'sandik' ? .73 : 1.95, sandik = ad3 === 'sandik';

    // karakter (ışıktan taranarak belirir)
    const kurl = KARAKTER[(sira++ + Math.floor(Math.random() * 3)) % KARAKTER.length];
    const kesit = new T.Plane(new T.Vector3(0, -1, 0), 0);
    const krk = new T.Group(); krk.position.set(0, 0, -1.7); S.add(krk);
    const krkMat = new T.MeshBasicMaterial({ transparent: true, alphaTest: .05, clippingPlanes: [kesit], color: 0xffffff, depthWrite: true, side: T.DoubleSide, fog: false, toneMapped: false });
    const halo = new T.MeshBasicMaterial({ transparent: true, color: 0x8a55ff, blending: T.AdditiveBlending, depthWrite: false, opacity: .5, clippingPlanes: [kesit], fog: false });
    let krkH = 4.3, tarama = null;
    new T.TextureLoader().load(kurl, tx => {
      tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; const w = krkH * tx.image.width / tx.image.height;
      const g = new T.PlaneGeometry(w, krkH).translate(0, krkH / 2, 0); krkMat.map = tx; halo.map = tx; halo.alphaMap = null;
      const h = new T.Mesh(g, halo); h.scale.setScalar(1.035); h.position.z = -.02; h.position.y = -.05; krk.add(h, new T.Mesh(g, krkMat));
      krkMat.needsUpdate = halo.needsUpdate = true;
    });
    tarama = new T.Mesh(new T.PlaneGeometry(4.2, .07), new T.MeshBasicMaterial({ color: 0xe9d8ff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); tarama.position.z = -1.65; S.add(tarama);
    const taramaIsik = new T.Sprite(new T.SpriteMaterial({ map: nokta(), color: 0xb48cff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); taramaIsik.scale.set(5, .9, 1); taramaIsik.position.z = -1.6; S.add(taramaIsik);

    // parçacıklar: yükselen toz + çarpma kıvılcımları
    const nt = nokta();
    const TOZ = 260, tp = new Float32Array(TOZ * 3), tv = [];
    for (let i = 0; i < TOZ; i++) { const a = Math.random() * 6.3, r = .4 + Math.random() * 3.4; tp[i * 3] = Math.cos(a) * r; tp[i * 3 + 1] = Math.random() * 7; tp[i * 3 + 2] = Math.sin(a) * r - .5; tv.push(.006 + Math.random() * .02); }
    const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(tp, 3));
    const toz = new T.Points(tg, new T.PointsMaterial({ map: nt, size: .09, color: 0xd9c2ff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0, sizeAttenuation: true })); S.add(toz);
    const KV = yildiz === 5 ? 520 : yildiz === 4 ? 380 : 260, kp = new Float32Array(KV * 3), kv = new Float32Array(KV * 3);
    const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.BufferAttribute(kp, 3));
    const kiv = new T.Points(kg, new T.PointsMaterial({ map: nt, size: .12, color: yildiz === 5 ? 0xffe2a0 : 0xeadbff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); S.add(kiv);
    const dalga = [0, 1].map(i => { const m = new T.Mesh(new T.RingGeometry(.92, 1, 96), new T.MeshBasicMaterial({ color: i ? 0xffffff : 0xb68cff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = .74; S.add(m); return m; });
    const patla = () => {
      for (let i = 0; i < KV; i++) { const a = Math.random() * 6.3, b = Math.random() * 1.2 - .1, h = .05 + Math.random() * .16; kp[i * 3] = 0; kp[i * 3 + 1] = hedefY; kp[i * 3 + 2] = 0; kv[i * 3] = Math.cos(a) * Math.cos(b) * h; kv[i * 3 + 1] = Math.sin(b) * h + .04; kv[i * 3 + 2] = Math.sin(a) * Math.cos(b) * h; }
      kg.attributes.position.needsUpdate = true; kiv.material.opacity = 1;
    };

    // zaman çizelgesi
    const t0 = performance.now(); let atla = 0, vurdu = false, belirdi = false, yazi = false, kapanis = 0, sarsinti = 0, kapAcik = false, bitti = false;
    const mik = d.querySelector('.o3-mik'), bak = d.querySelector('.o3-bak');
    ses('sut');
    const say = (el, a, b, ms, f) => { const s0 = performance.now(); (function k(t) { const q = Math.min(1, (t - s0) / ms), e = 1 - Math.pow(1 - q, 3); el.firstChild.nodeValue = f(a + (b - a) * e); if (q < 1) requestAnimationFrame(k); })(s0); };
    const boyut = () => { R.setSize(innerWidth, innerHeight); K.aspect = innerWidth / innerHeight; K.fov = innerWidth < innerHeight ? 44 : 34; K.updateProjectionMatrix(); };
    addEventListener('resize', boyut);
    const bakHedef = new T.Vector3();
    let son = t0;
    function kare(now) {
      if (bitti) return;
      const dt = Math.min(.05, (now - son) / 1000); son = now;
      const t = (now - t0) / 1000 * (window.__o3Hiz || 1) + atla;
      // kamera: uzaktan yaklaşır, hafif yörünge, çarpmada sarsılır
      const yk = eo(t / 2.4), cx = Math.sin(t * .35) * .55 * yk;
      K.position.set(cx, 1.3 + .95 * yk, 12 - 4.6 * yk);
      if (sarsinti > 0) { K.position.x += (Math.random() - .5) * sarsinti; K.position.y += (Math.random() - .5) * sarsinti; sarsinti *= .86; }
      K.lookAt(0, 1.75 + .1 * yk, 0);
      // ışık sütunu iner, sonra incelir
      const si = eo(t / .7); sut.scale.y = sut2.scale.y = Math.max(.001, si);
      const sutSon = cl((t - 1.3) / 1.2); sut.scale.x = sut.scale.z = 1 - .55 * sutSon; sut.material.opacity = .9 - .78 * sutSon; sut2.material.opacity = .9 - .86 * sutSon;
      ust.intensity = 26 * si * (1 - .5 * sutSon);
      zemin.material.opacity = .8 * cl(t / .8); zemin.rotation.z = t * .08;
      if (runik) runik.material.opacity = .5 + .4 * Math.sin(t * 3) * cl(t);
      huzme.rotation.z = t * .05; huzme.children.forEach((p, i) => { p.material.opacity = .22 * cl((t - .9) / .6) * (.6 + .4 * Math.sin(t * 1.5 + i)); });
      // ödül düşer ve döner
      const dus = cl((t - .35) / .62);
      if (kapanis) {
        const k = cl((now - kapanis) / 650), e = k * k * (3 - 2 * k);
        bakHedef.set(.82, .86, .5).unproject(K);
        odul.position.lerpVectors(new T.Vector3(0, hedefY + Math.sin(t * 1.6) * .08, .2), bakHedef, e); odul.position.y += Math.sin(e * Math.PI) * .9;
        odul.scale.setScalar(olcek * (1 - .85 * e)); odul.rotation.y += dt * 14;
        parlama.position.copy(odul.position); parlama.material.opacity = .9 * (1 - e) + .4; parlama.scale.setScalar(2.4 * (1 - .7 * e));
        if (k >= 1 && !d.classList.contains('son')) {
          d.classList.add('son'); if (bak) { bak.classList.add('vur'); say(bak.querySelector('b'), once, o.sonra != null ? Number(o.sonra) : once + puan, 500, fmt); } ses('yildiz3');
          setTimeout(kapat, bak ? 900 : 500);
        }
      } else {
        odul.position.set(0, hedefY + (1 - eb(dus)) * 8.5 + (dus >= 1 && !sandik ? Math.sin(t * 1.6) * .08 : 0), .2);
        odul.rotation.y = (sandik ? -.5 : 0) + (1 - eo(dus)) * 14 + (dus >= 1 && !sandik ? (t - .97) * .9 : 0) + (sandik ? Math.sin(t * .6) * .15 : 0);
        if (sandik && dus >= 1) odul.rotation.z = t < 1.6 ? Math.sin(t * 60) * .04 * (1 - cl((t - 1.2) / .4)) : 0;
        parlama.position.set(0, hedefY + (sandik ? .9 : 0), -.6); parlama.material.opacity = vurdu ? .22 + .08 * Math.sin(t * 2.4) : .7 * dus; parlama.scale.setScalar(vurdu ? 3.2 : 2);
      }
      if (!vurdu && dus >= 1) {
        vurdu = true; patla(); sarsinti = yildiz === 5 ? .35 : .2; darbeIsik.intensity = 80; titre(yildiz === 5 ? [30, 40, 90] : 35); ses('darbe');
        const f = d.querySelector('.o3-fl'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
        dalga.forEach(m => { m.userData.t = now; });
      }
      darbeIsik.intensity *= .92;
      dalga.forEach((m, i) => { if (!m.userData.t) return; const k = cl((now - m.userData.t - i * 120) / 900); m.scale.setScalar(.8 + k * (5 + i * 2)); m.material.opacity = (1 - k) * .9; });
      if (sandik && !kapAcik && t > 1.7 && kapak) { kapAcik = true; ses('patlama'); patla(); sarsinti = .15; }
      if (kapak) { const k = cl((t - 1.7) / .55); kapak.rotation.x = -1.95 * eb(k); }
      // kıvılcımlar
      if (kiv.material.opacity > 0) { for (let i = 0; i < KV; i++) { kv[i * 3 + 1] -= .0042; kv[i * 3] *= .985; kv[i * 3 + 2] *= .985; kv[i * 3 + 1] *= .985; kp[i * 3] += kv[i * 3]; kp[i * 3 + 1] += kv[i * 3 + 1]; kp[i * 3 + 2] += kv[i * 3 + 2]; if (kp[i * 3 + 1] < .05) { kp[i * 3 + 1] = .05; kv[i * 3 + 1] *= -.35; } } kg.attributes.position.needsUpdate = true; kiv.material.opacity = Math.max(0, kiv.material.opacity - dt * .45); }
      // toz
      toz.material.opacity = .85 * cl((t - .2) / 1); for (let i = 0; i < TOZ; i++) { tp[i * 3 + 1] += tv[i]; const a = tv[i] * .6; const x = tp[i * 3], z = tp[i * 3 + 2] + .5; tp[i * 3] = x * Math.cos(a) - z * Math.sin(a); tp[i * 3 + 2] = x * Math.sin(a) + z * Math.cos(a) - .5; if (tp[i * 3 + 1] > 7.5) tp[i * 3 + 1] = 0; } tg.attributes.position.needsUpdate = true;
      // karakter taranarak belirir
      const kb = cl((t - 1.05) / 1.3); kesit.constant = -.05 + kb * (krkH + .3);
      if (!belirdi && t > 1.05) { belirdi = true; ses('belir', .05); if (yildiz >= 4) ses('yildiz' + yildiz, .5); }
      tarama.position.y = taramaIsik.position.y = kesit.constant; tarama.material.opacity = kb > 0 && kb < 1 ? .95 : 0; taramaIsik.material.opacity = kb > 0 && kb < 1 ? .8 : 0;
      krk.rotation.y = Math.sin(t * .5) * .1; krk.scale.y = 1 + Math.sin(t * 2.1) * .006; halo.opacity = .45 + .2 * Math.sin(t * 2);
      // yazılar
      if (!yazi && t > 1.9) { yazi = true; d.classList.add('yazi'); ses('esya'); if (mik) say(mik, 0, puan, 900, v => '+' + fmt(v)); }
      R.render(S, K);
      requestAnimationFrame(kare);
    }
    requestAnimationFrame(kare);

    function ileri() {
      const t = (performance.now() - t0) / 1000 * (window.__o3Hiz || 1) + atla;
      if (kapanis) return;
      if (t < 1.9) { atla += 1.95 - t; return; }   // girişi hızlandır
      kapanis = performance.now(); ses('uc'); d.classList.remove('yazi');
    }
    function kapat() {
      if (bitti) return; bitti = true; removeEventListener('resize', boyut); removeEventListener('keydown', tus);
      setTimeout(() => {
        S.traverse(n => { if (n.geometry) n.geometry.dispose(); const m = n.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); });
        env.dispose(); R.dispose(); try { R.forceContextLoss(); } catch (_) {} d.remove(); coz();
      }, 300);
    }
    d.addEventListener('click', ileri);
    const tus = e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ileri(); } };
    addEventListener('keydown', tus);
    // güvenlik: bir şey takılırsa 20 sn sonra kapanır
    setTimeout(() => { if (!bitti) { kapanis = kapanis || performance.now(); setTimeout(kapat, 900); } }, 20000);
  }));
}

/* ---------- odul.js'i üstlen ---------- */
function bagla(n) {
  const O = window.__lefOdul;
  if (!O) { if ((n || 0) < 60) setTimeout(() => bagla((n || 0) + 1), 250); return; }
  if (O._3d) return; O._3d = true;
  const eski = O.show;
  O.show = o => {
    const az = document.documentElement.classList.contains('lef-az');
    if (reduce || az || !webgl()) return eski(o);
    return sahne(o || {}).catch(e => { try { console.warn('3D ödül', e); } catch (_) {} return eski(o); });
  };
  // ilk ödülde beklememek için arkada hazırla
  const hazirla = () => { yukle().catch(() => {}); removeEventListener('pointerdown', hazirla); };
  addEventListener('pointerdown', hazirla, { once: true });
}
bagla();
window.__lefOdul3D = o => sahne(o);
