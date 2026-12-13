/* ============================================================
   DİLEK 3D: Mağaza satın alma açılışının gerçek 3D (WebGL) sahnesi
   - Bulutsu gökyüzü + parıldayan yıldızlar, kuyruklu ve kıvılcım saçan kayan yıldız
     (düşerken rengi nadirliğe döner: mavi / mor / altın), çarpmada ışık patlaması,
     genişleyen şok halkaları, ışık sütunu, 4★ ve 5★ için dönen ışık hüzmeleri, yükselen ışık tozları.
   - Tüm ışıklar toplamalı (additive) parlama dokularıyla çizilir: ekran gerçekten parlar.
   - hoyo-fx.js çağırır: run({ host, color, tier, onImpact }) -> { stop() }.
   - three.js sadece bu dosya ilk kez gerekince indirilir (Mağaza açılınca önden yüklenir).
   ============================================================ */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
export { THREE };

let _gl = null;   // sonuç önbelleğe alınır; deneme bağlamı hemen serbest bırakılır (tarayıcının WebGL sınırı dolmasın)
export function supported() {
  if (_gl !== null) return _gl;
  try { const c = document.createElement('canvas'); const g = c.getContext('webgl2') || c.getContext('webgl'); _gl = !!g; const e = g && g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } catch (_) { _gl = false; }
  return _gl;
}

export function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.15, 'rgba(255,255,255,.85)');
  g.addColorStop(.4, 'rgba(255,255,255,.28)'); g.addColorStop(.7, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t;
}

const PV = `attribute float size; attribute float alpha; attribute vec3 color;
varying float vA; varying vec3 vC; uniform float uPx;
void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * uPx / max(0.1,-mv.z); gl_Position = projectionMatrix * mv; vA = alpha; vC = color; }`;
const PF = `uniform sampler2D uTex; varying float vA; varying vec3 vC;
void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vC * t.rgb, t.a * vA); }`;
const QV = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

/* ---------- parçacık havuzu ---------- */
export class Pool {
  constructor(n, tex, uPx) {
    this.n = n; this.i = 0;
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 3);
    this.size = new Float32Array(n); this.alpha = new Float32Array(n);
    this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n);
    this.s0 = new Float32Array(n); this.drag = new Float32Array(n); this.grav = new Float32Array(n);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({ uniforms: { uTex: { value: tex }, uPx }, vertexShader: PV, fragmentShader: PF,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.obj = new THREE.Points(g, this.mat); this.obj.frustumCulled = false;
  }
  emit(x, y, z, vx, vy, vz, r, gg, b, size, life, drag, grav) {
    const i = this.i, k = i * 3; this.i = (i + 1) % this.n;
    this.pos[k] = x; this.pos[k + 1] = y; this.pos[k + 2] = z; this.vel[k] = vx; this.vel[k + 1] = vy; this.vel[k + 2] = vz;
    this.col[k] = r; this.col[k + 1] = gg; this.col[k + 2] = b; this.s0[i] = size; this.life[i] = this.max[i] = life;
    this.drag[i] = drag == null ? 1 : drag; this.grav[i] = grav || 0;
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { this.alpha[i] = 0; continue; }
      const k = i * 3, d = Math.pow(this.drag[i], dt * 60);
      this.vel[k] *= d; this.vel[k + 1] = this.vel[k + 1] * d - this.grav[i] * dt; this.vel[k + 2] *= d;
      this.pos[k] += this.vel[k] * dt; this.pos[k + 1] += this.vel[k + 1] * dt; this.pos[k + 2] += this.vel[k + 2] * dt;
      this.life[i] -= dt; const f = Math.max(0, this.life[i] / this.max[i]);
      this.alpha[i] = f < .3 ? f / .3 : 1; this.size[i] = this.s0[i] * (.35 + .65 * f);
    }
    const a = this.geo.attributes; a.position.needsUpdate = a.color.needsUpdate = a.size.needsUpdate = a.alpha.needsUpdate = true;
  }
}

export function quad(frag, uniforms) {
  const m = new THREE.ShaderMaterial({ uniforms, vertexShader: QV, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); o.frustumCulled = false; return o;
}

export function run({ host, color, tier, onImpact }) {
  const W0 = () => host.clientWidth || innerWidth, H0 = () => host.clientHeight || innerHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W0(), H0());
  renderer.setClearColor(0x03050b, 1);
  const cv = renderer.domElement; cv.className = 'hy-gl'; host.prepend(cv);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(50, W0() / H0(), .1, 2000); cam.position.set(0, 0, 60);
  const uPx = { value: 1 };
  const resize = () => {
    renderer.setSize(W0(), H0()); cam.aspect = W0() / H0(); cam.updateProjectionMatrix();
    uPx.value = H0() * renderer.getPixelRatio() / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  };
  resize(); addEventListener('resize', resize);
  const tex = glowTexture();
  const TC = new THREE.Color(color), WH = new THREE.Color(1, 1, 1), ICE = new THREE.Color(.72, .86, 1);
  const visH = 2 * 60 * Math.tan(THREE.MathUtils.degToRad(25)), visW = () => visH * cam.aspect;

  /* bulutsu gökyüzü */
  const neb = quad(`varying vec2 vUv; uniform float uT; uniform float uF; uniform vec3 uC; uniform float uK;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*n(p); p*=2.03; a*=.5; } return v; }
    void main(){ vec2 p = vUv*vec2(3.,5.); float q = fbm(p + vec2(uT*.015, -uT*.01)); float r = fbm(p*1.7 + q*1.6 + uT*.02);
      vec3 col = mix(vec3(.012,.02,.05), vec3(.07,.1,.24), r); col += vec3(.16,.08,.3)*pow(q,3.)*.9; col += uC*pow(r,4.)*uK;
      float vg = smoothstep(1.15,.25,length(vUv-.5)*1.6); gl_FragColor = vec4(col*vg*uF, 1.0); }`,
    { uT: { value: 0 }, uF: { value: 0 }, uC: { value: TC.clone() }, uK: { value: 0 } });
  neb.material.blending = THREE.NormalBlending; neb.material.transparent = false; neb.renderOrder = -10;
  neb.position.z = -300; neb.scale.set(900, 900, 1); scene.add(neb);

  /* yıldızlar */
  const NS = 2200, sp = new Float32Array(NS * 3), sc = new Float32Array(NS * 3), ss = new Float32Array(NS), sa = new Float32Array(NS), sph = new Float32Array(NS);
  for (let i = 0; i < NS; i++) {
    sp[i * 3] = (Math.random() - .5) * 520; sp[i * 3 + 1] = (Math.random() - .5) * 520; sp[i * 3 + 2] = -60 - Math.random() * 220;
    const w = Math.random(); sc[i * 3] = .75 + .25 * w; sc[i * 3 + 1] = .82 + .18 * w; sc[i * 3 + 2] = 1;
    ss[i] = .5 + Math.pow(Math.random(), 6) * 3.2; sph[i] = Math.random() * 6.283;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  sg.setAttribute('size', new THREE.BufferAttribute(ss, 1)); sg.setAttribute('alpha', new THREE.BufferAttribute(sa, 1).setUsage(THREE.DynamicDrawUsage));
  const sm = new THREE.ShaderMaterial({ uniforms: { uTex: { value: tex }, uPx }, vertexShader: PV, fragmentShader: PF, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const stars = new THREE.Points(sg, sm); stars.frustumCulled = false; scene.add(stars);

  /* parçacıklar: kuyruk + kıvılcım + patlama + toz */
  const pool = new Pool(3200, tex, uPx); scene.add(pool.obj);

  /* kayan yıldızın başı: çekirdek + renkli ışık + geniş hale */
  const hp = new Float32Array(9), hc = new Float32Array(9), hs = new Float32Array([2.2, 6, 16]), ha = new Float32Array([1, .9, .55]);
  const hg = new THREE.BufferGeometry();
  hg.setAttribute('position', new THREE.BufferAttribute(hp, 3).setUsage(THREE.DynamicDrawUsage));
  hg.setAttribute('color', new THREE.BufferAttribute(hc, 3).setUsage(THREE.DynamicDrawUsage));
  hg.setAttribute('size', new THREE.BufferAttribute(hs, 1).setUsage(THREE.DynamicDrawUsage));
  hg.setAttribute('alpha', new THREE.BufferAttribute(ha, 1).setUsage(THREE.DynamicDrawUsage));
  const head = new THREE.Points(hg, new THREE.ShaderMaterial({ uniforms: { uTex: { value: tex }, uPx }, vertexShader: PV, fragmentShader: PF, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  head.frustumCulled = false; scene.add(head);

  /* şok halkaları */
  const RINGF = `varying vec2 vUv; uniform vec3 uC; uniform float uA; uniform float uW;
    void main(){ float r = length(vUv-.5)*2.; float a = smoothstep(1.-uW,1.-uW*.4,r)*(1.-smoothstep(1.-uW*.3,1.,r)); gl_FragColor = vec4(mix(uC,vec3(1.),.35), a*uA); }`;
  const rings = [0, 1, 2].map(() => { const m = quad(RINGF, { uC: { value: TC.clone() }, uA: { value: 0 }, uW: { value: .12 } }); m.visible = false; scene.add(m); return m; });

  /* ışık sütunu */
  const pillar = quad(`varying vec2 vUv; uniform vec3 uC; uniform float uA;
    void main(){ float x = (vUv.x-.5)*2.; float a = exp(-x*x*5.)*.75 + exp(-x*x*60.)*.9; a *= smoothstep(0.,.35,vUv.y)*smoothstep(1.,.62,vUv.y); gl_FragColor = vec4(mix(uC,vec3(1.),exp(-x*x*60.)*.6), a*uA); }`,
    { uC: { value: TC.clone() }, uA: { value: 0 } });
  pillar.scale.set(.1, 260, 1); pillar.position.z = -2; scene.add(pillar);

  /* dönen ışık hüzmeleri (4★ / 5★) */
  const rays = quad(`varying vec2 vUv; uniform vec3 uC; uniform float uA; uniform float uT;
    void main(){ vec2 p = vUv-.5; float ang = atan(p.y,p.x); float r = length(p)*2.;
      float k = pow(abs(sin(ang*8.+uT*.35)),14.)*.8 + pow(abs(sin(ang*5.-uT*.22)),22.)*.6;
      float a = k*smoothstep(1.,.12,r)*smoothstep(0.,.12,r) + exp(-r*5.)*.55; gl_FragColor = vec4(mix(uC,vec3(1.),exp(-r*6.)*.5), a*uA); }`,
    { uC: { value: TC.clone() }, uA: { value: 0 }, uT: { value: 0 } });
  rays.scale.set(110, 110, 1); rays.position.z = -8; scene.add(rays);

  /* ---------- zaman çizelgesi ---------- */
  const T_FALL = .35, D_FALL = 1.7, T_HIT = T_FALL + D_FALL;
  let t = 0, last = performance.now(), raf = 0, hit = false, shake = 0, stopped = false;
  const prev = new THREE.Vector3(), cur = new THREE.Vector3(), tmpC = new THREE.Color();
  const P0 = () => new THREE.Vector3(visW() * .62, visH * .62, -6), P1 = new THREE.Vector3(0, 1, 0);
  const ctrl = () => new THREE.Vector3(visW() * .45, visH * .05, -2);
  const bez = (a, c, b, k, out) => out.set(
    (1 - k) * (1 - k) * a.x + 2 * (1 - k) * k * c.x + k * k * b.x,
    (1 - k) * (1 - k) * a.y + 2 * (1 - k) * k * c.y + k * k * b.y,
    (1 - k) * (1 - k) * a.z + 2 * (1 - k) * k * c.z + k * k * b.z);
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const burstN = tier >= 5 ? 1300 : tier >= 4 ? 1000 : 750;

  function impact() {
    hit = true; shake = 1; if (onImpact) onImpact();
    for (let i = 0; i < burstN; i++) {          // küresel patlama
      const u = Math.random() * 2 - 1, th = Math.random() * 6.283, s = Math.sqrt(1 - u * u), v = 18 + Math.pow(Math.random(), .6) * (tier >= 5 ? 75 : 55);
      const c = Math.random() < .35 ? WH : TC;
      pool.emit(P1.x, P1.y, P1.z, Math.cos(th) * s * v, u * v * .8, Math.sin(th) * s * v * .4, c.r, c.g, c.b, .6 + Math.random() * 1.6, .7 + Math.random() * 1.3, .955, 0);
    }
    for (let i = 0; i < 160; i++) {             // yere halka gibi yayılan kıvılcımlar
      const a = Math.random() * 6.283, v = 30 + Math.random() * 30;
      pool.emit(P1.x, P1.y, P1.z, Math.cos(a) * v, Math.sin(a) * v * .25, 0, 1, 1, 1, 1.4, .6 + Math.random() * .4, .93, 0);
    }
    rings.forEach((r, i) => { r.visible = true; r.userData.t0 = t + i * .14; });
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;

    neb.material.uniforms.uT.value = t; neb.material.uniforms.uF.value = Math.min(1, t / .6);
    for (let i = 0; i < NS; i++) sa[i] = Math.min(1, t / .8) * (.45 + .55 * Math.sin(t * (1.2 + (i % 7) * .35) + sph[i]));
    sg.attributes.alpha.needsUpdate = true;
    stars.rotation.z = t * .006;

    /* kayan yıldız */
    if (t >= T_FALL && !hit) {
      const k = Math.min(1, (t - T_FALL) / D_FALL), e = ease(k);
      bez(P0(), ctrl(), P1, e, cur);
      if (k === 1) { impact(); }
      else {
        const shift = THREE.MathUtils.smoothstep(k, .45, .8);
        tmpC.copy(ICE).lerp(TC, shift);
        hp[0] = hp[3] = hp[6] = cur.x; hp[1] = hp[4] = hp[7] = cur.y; hp[2] = hp[5] = hp[8] = cur.z;
        hc.set([1, 1, 1, tmpC.r, tmpC.g, tmpC.b, tmpC.r, tmpC.g, tmpC.b]);
        const grow = 1 + e * .8; hs[0] = 2.2 * grow; hs[1] = 6 * grow; hs[2] = 16 * grow * (tier >= 5 ? 1.3 : 1);
        ['position', 'color', 'size'].forEach(n => hg.attributes[n].needsUpdate = true);
        if (t > T_FALL + .02) {                 // kuyruk: başın geçtiği yol boyunca yoğun, kısa ömürlü ışık
          const steps = Math.min(90, Math.max(6, Math.ceil(prev.distanceTo(cur) / .28)));   // kare hızı düşse de kuyruk kesintisiz
          for (let s = 0; s < steps; s++) {
            const f = s / steps, x = prev.x + (cur.x - prev.x) * f, y = prev.y + (cur.y - prev.y) * f, z = prev.z + (cur.z - prev.z) * f;
            pool.emit(x, y, z, (Math.random() - .5) * .6, (Math.random() - .5) * .6, 0, tmpC.r, tmpC.g, tmpC.b, 2.6 + Math.random() * 1.6, .38 + Math.random() * .2, 1, 0);
          }
          for (let s = 0; s < 6; s++) {          // saçılan kıvılcımlar
            const a = Math.random() * 6.283, v = 4 + Math.random() * 10;
            pool.emit(cur.x, cur.y, cur.z, Math.cos(a) * v, Math.sin(a) * v, (Math.random() - .5) * 4, Math.random() < .5 ? 1 : tmpC.r, Math.random() < .5 ? 1 : tmpC.g, Math.random() < .5 ? 1 : tmpC.b, .5 + Math.random() * .7, .5 + Math.random() * .6, .97, 6);
          }
        }
        prev.copy(cur);
      }
    }
    if (hit) { head.visible = false; }

    /* çarpma sonrası */
    if (hit) {
      const h = t - T_HIT;
      rings.forEach(r => {
        const k = (t - r.userData.t0) / 1.25; if (k < 0) { r.material.uniforms.uA.value = 0; return; }
        const s = 4 + (1 - Math.pow(1 - Math.min(1, k), 3)) * 95; r.scale.set(s, s, 1); r.position.copy(P1);
        r.material.uniforms.uA.value = Math.max(0, 1 - k) * 1.1; r.material.uniforms.uW.value = .1 + .1 * (1 - Math.min(1, k));
      });
      const pk = Math.min(1, h / .5); pillar.scale.x = .1 + pk * (tier >= 5 ? 34 : 26); pillar.material.uniforms.uA.value = (h < .25 ? h / .25 : 1) * (.55 + .2 * Math.sin(t * 2.2));
      rays.material.uniforms.uT.value = t; rays.material.uniforms.uA.value = tier >= 4 ? Math.min(1, Math.max(0, h - .15) / .8) * (tier >= 5 ? 1 : .6) : Math.min(.35, Math.max(0, h - .15));
      neb.material.uniforms.uK.value = Math.min(.9, h * .8);
      if (h > .25 && Math.random() < .9) {      // yükselen ışık tozu
        for (let s = 0; s < 3; s++) pool.emit((Math.random() - .5) * visW() * 1.1, -visH * .6, (Math.random() - .5) * 20, (Math.random() - .5) * 2, 4 + Math.random() * 7, 0, TC.r, TC.g, TC.b, .5 + Math.random() * .9, 3 + Math.random() * 2, 1, -.5);
      }
      const zt = 60 - Math.min(1, h / 1.6) * 9; cam.position.z += (zt - cam.position.z) * .08;
    }
    shake *= Math.pow(.02, dt);
    cam.position.x = (Math.random() - .5) * shake * 1.6; cam.position.y = (Math.random() - .5) * shake * 1.6;
    cam.lookAt(0, 0, 0);

    pool.update(dt);
    renderer.render(scene, cam);
  }
  raf = requestAnimationFrame(frame);

  return {
    stop() {
      if (stopped) return; stopped = true; cancelAnimationFrame(raf); removeEventListener('resize', resize);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      tex.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (_) {} cv.remove();
    }
  };
}
