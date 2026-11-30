/* ============================================================
   IŞIK 3D: liderlik 1. sırası için gerçek 3D (WebGL) ışık efekti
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
const PILLAR = `varying vec2 vUv; uniform vec3 uC; uniform float uA; uniform float uT;
  void main(){ float x = (vUv.x-.5)*2.; float core = exp(-x*x*80.); float a = exp(-x*x*6.)*.6 + core*.9;
    a *= smoothstep(0.,.15,vUv.y)*smoothstep(1.,.35,vUv.y); a *= .85+.15*sin(uT*2.+vUv.y*12.);
    gl_FragColor = vec4(mix(uC,vec3(1.),core*.6), a*uA); }`;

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
