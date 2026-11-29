/* ============================================================
   IŞIK 3D: profil açılışı ve liderlik 1. sırası için gerçek 3D (WebGL) ışık efektleri
   - profil(): profil açılınca profil fotoğrafının arkasından dönen ışık hüzmeleri, genişleyen ışık
     halkaları, saçılan parıltılar, banner boyunca kayan ışık çizgisi, yükselen ışık tozları (~2,4 sn, sonra kapanır).
   - lider(el): liderlik tablosunda 1. sıranın arkasında altın ışık sütunu, yavaş dönen hüzmeler,
     yükselen altın tozlar ve parıldayan yıldızlar. Tablo kapanınca kendini durdurur.
   - Tuval saydamdır; ışıklar toplamalı (additive) çizilir, sayfanın üstünde parlar.
   - hoyo-fx.js gerekince yükler. dilek-3d.js'teki parçaları (three.js, parlama dokusu, parçacık havuzu) kullanır.
   ============================================================ */
import { THREE, glowTexture, Pool, quad } from './dilek-3d.js';

function stage(host, w, h, fixed) {
  const r = new THREE.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h); r.setClearColor(0x000000, 0);   // saydam zemin: toplamalı ışık doğrudan sayfanın üstüne biner
  const cv = r.domElement;
  cv.style.cssText = (fixed ? 'position:fixed;left:0;top:0;z-index:5;' : 'position:absolute;inset:0;z-index:0;') + 'pointer-events:none;width:' + w + 'px;height:' + h + 'px';
  cv.setAttribute('aria-hidden', 'true'); host.appendChild(cv);
  const cam = new THREE.OrthographicCamera(0, w, h, 0, -10, 10);   // piksel birimi, y yukarı
  const scene = new THREE.Scene(), tex = glowTexture(), uPx = { value: r.getPixelRatio() };
  const pool = new Pool(1600, tex, uPx); pool.obj.position.z = -1; scene.add(pool.obj);
  return { r, cv, cam, scene, tex, pool, w, h,
    stop() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); tex.dispose(); r.dispose(); try { r.forceContextLoss(); } catch (_) {} cv.remove(); } };
}
const RAYS = `varying vec2 vUv; uniform vec3 uC; uniform float uA; uniform float uT;
  void main(){ vec2 p = vUv-.5; float ang = atan(p.y,p.x); float r = length(p)*2.;
    float k = pow(abs(sin(ang*7.+uT*.5)),16.)*.9 + pow(abs(sin(ang*4.-uT*.3)),24.)*.6;
    float a = k*smoothstep(1.,.08,r) + exp(-r*7.)*.8; gl_FragColor = vec4(mix(uC,vec3(1.),exp(-r*8.)*.6), a*uA); }`;
const RING = `varying vec2 vUv; uniform vec3 uC; uniform float uA;
  void main(){ float r = length(vUv-.5)*2.; float a = smoothstep(.86,.95,r)*(1.-smoothstep(.95,1.,r)); gl_FragColor = vec4(mix(uC,vec3(1.),.4), a*uA); }`;
const LINE = `varying vec2 vUv; uniform vec3 uC; uniform float uA;
  void main(){ float y = (vUv.y-.5)*2.; float a = exp(-y*y*40.)*(.6+.4*exp(-y*y*400.)); a *= smoothstep(0.,.25,vUv.x)*smoothstep(1.,.75,vUv.x); gl_FragColor = vec4(mix(uC,vec3(1.),.5), a*uA); }`;
const PILLAR = `varying vec2 vUv; uniform vec3 uC; uniform float uA; uniform float uT;
  void main(){ float x = (vUv.x-.5)*2.; float core = exp(-x*x*80.); float a = exp(-x*x*6.)*.6 + core*.9;
    a *= smoothstep(0.,.15,vUv.y)*smoothstep(1.,.35,vUv.y); a *= .85+.15*sin(uT*2.+vUv.y*12.);
    gl_FragColor = vec4(mix(uC,vec3(1.),core*.6), a*uA); }`;

/* ---------- profil açılışı ---------- */
let busyP = false;
export function profil(color) {
  if (busyP) return; const av = document.getElementById('pfAv'), bn = document.getElementById('pfBan');
  if (!av || !bn || !av.offsetWidth) return;
  busyP = true;
  const W = innerWidth, H = innerHeight, S = stage(document.body, W, H, true);
  const C = new THREE.Color(color || '#ffe0a3');
  const ar = av.getBoundingClientRect(), br = bn.getBoundingClientRect();
  const cx = ar.left + ar.width / 2, cy = H - (ar.top + ar.height / 2);   // y yukarı
  const rays = quad(RAYS, { uC: { value: C.clone() }, uA: { value: 0 }, uT: { value: 0 } });
  const R = Math.max(W, H) * 1.3; rays.scale.set(R, R, 1); rays.position.set(cx, cy, -2); S.scene.add(rays);
  const rings = [0, 1].map(i => { const m = quad(RING, { uC: { value: C.clone() }, uA: { value: 0 } }); m.position.set(cx, cy, -1.5); m.userData.d = i * .16; S.scene.add(m); return m; });
  const line = quad(LINE, { uC: { value: C.clone() }, uA: { value: 0 } }); line.scale.set(br.width * 1.2, 46, 1); S.scene.add(line);
  for (let i = 0; i < 220; i++) {                   // fotoğraftan saçılan parıltılar
    const a = Math.random() * 6.283, v = 120 + Math.random() * 520, c = Math.random() < .4 ? 1 : 0;
    S.pool.emit(cx, cy, 0, Math.cos(a) * v, Math.sin(a) * v, 0, c || C.r, c || C.g, c || C.b, 3 + Math.random() * 7, .5 + Math.random() * .9, .94, 0);
  }
  let t = 0, last = performance.now(), raf = 0;
  const T = 2.4;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    const fade = t < .25 ? t / .25 : Math.max(0, 1 - (t - 1.3) / 1.1);
    rays.material.uniforms.uT.value = t; rays.material.uniforms.uA.value = fade * .65; rays.rotation.z = t * .25;
    rings.forEach(m => { const k = Math.max(0, (t - .1 - m.userData.d) / .9); const s = ar.width * (1 + k * 3.2); m.scale.set(s, s, 1); m.material.uniforms.uA.value = k > 0 && k < 1 ? (1 - k) * 1.2 : 0; });
    const lk = Math.min(1, Math.max(0, (t - .15) / .9));   // banner boyunca yukarıdan aşağı kayan ışık çizgisi
    line.position.set(br.left + br.width / 2, H - (br.top + br.height * lk), -1); line.material.uniforms.uA.value = lk > 0 && lk < 1 ? Math.sin(lk * Math.PI) * 1.1 : 0;
    if (t > .3 && t < 2) for (let i = 0; i < 3; i++) S.pool.emit(br.left + Math.random() * br.width, H - br.bottom - 10, 0, (Math.random() - .5) * 20, 40 + Math.random() * 90, 0, C.r, C.g, C.b, 2 + Math.random() * 4, 1.2 + Math.random(), 1, -10);
    S.pool.update(dt); S.r.render(S.scene, S.cam);
    if (t < T) raf = requestAnimationFrame(frame); else { S.stop(); busyP = false; }
  }
  raf = requestAnimationFrame(frame);
}

/* ---------- liderlik 1. sıra ---------- */
export function lider(pod) {
  if (!pod || pod.querySelector('canvas.gl3')) return;
  const box = document.createElement('div'); box.className = 'gl3-box'; box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:absolute;z-index:0;left:-45%;right:-45%;top:-70%;bottom:0;pointer-events:none';
  pod.prepend(box); pod.classList.add('gl3-on');
  const w = Math.max(10, box.clientWidth), h = Math.max(10, box.clientHeight);
  const S = stage(box, w, h, false); S.cv.classList.add('gl3');
  const C = new THREE.Color('#ffcf66');
  const pillar = quad(PILLAR, { uC: { value: C.clone() }, uA: { value: 0 }, uT: { value: 0 } }); pillar.scale.set(w * .55, h, 1); pillar.position.set(w / 2, h / 2, -2); S.scene.add(pillar);
  const rays = quad(RAYS, { uC: { value: C.clone() }, uA: { value: 0 }, uT: { value: 0 } }); const rs = Math.min(w, h * .76) * .98; rays.scale.set(rs, rs, 1); rays.position.set(w / 2, h * .62, -3);   // tuvalin içinde kalır, kenarda kesilmez S.scene.add(rays);
  let t = 0, last = performance.now(), raf = 0, stopped = false;
  function frame(now) {
    if (!box.isConnected || !pod.closest('.st.on')) { stopped = true; S.stop(); box.remove(); pod.classList.remove('gl3-on'); return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    const k = Math.min(1, t / .8);
    pillar.material.uniforms.uT.value = t; pillar.material.uniforms.uA.value = k * .9;
    rays.material.uniforms.uT.value = t; rays.material.uniforms.uA.value = k * .5; rays.rotation.z = t * .12;
    if (Math.random() < .8) S.pool.emit(w * (.3 + Math.random() * .4), 4, 0, (Math.random() - .5) * 14, 30 + Math.random() * 50, 0, C.r, C.g, C.b, 2 + Math.random() * 3.5, 1.6 + Math.random() * 1.4, 1, -4);
    if (Math.random() < .12) S.pool.emit(w * Math.random(), h * (.3 + Math.random() * .6), 0, 0, 0, 0, 1, 1, 1, 5 + Math.random() * 5, .5 + Math.random() * .5, 1, 0);
    S.pool.update(dt); S.r.render(S.scene, S.cam);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
}
