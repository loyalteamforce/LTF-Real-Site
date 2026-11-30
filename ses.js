/* ============================================================
   SES EFEKTLERİ: oyun tarzı (HoYoverse esintili, özgün) arayüz sesleri
   - Ses dosyası yok: hepsi tarayıcıda Web Audio ile üretilir (yankılı çan, ışıltı, uğultu, patlama).
   - Kullanım: window.__lefSes.play('anahtar'). Anahtarlar:
     tik (düğme), sekme (alt menü), ac / kapat (panel), satin (satın alma),
     kayan (kayan yıldız, ~1,7 sn), patlama (çarpma), yildiz3 / yildiz4 / yildiz5 (nadirlik çanı),
     kart (kart dönmesi), gonder / mesaj (sohbet), hata.
   - Düğmelere, alt menüye ve açılır panellere kendiliğinden bağlanır; özel sesler ilgili dosyalardan çağrılır.
   - Ayarlar > "Sesler" düğmesi hepsini açıp kapatır (localStorage: lefChatSnd).
   - Telefonda ses, ilk dokunuşta açılır (tarayıcı kuralı).
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
const on = () => { try { return localStorage.getItem('lefChatSnd') !== '0'; } catch (_) { return true; } };
let ac = null, master = null, verb = null, noiseBuf = null;

function ctx() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  ac = new C();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ac.destination);
  master = ac.createGain(); master.gain.value = .55; master.connect(comp);
  // yankı: kısa, parlak salon yankısı (üretilmiş dürtü)
  const len = Math.floor(ac.sampleRate * 1.8), ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  verb = ac.createConvolver(); verb.buffer = ir;
  const vg = ac.createGain(); vg.gain.value = .32; verb.connect(vg).connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  return ac;
}
const out = (wet) => { const g = ac.createGain(); g.connect(master); if (wet) { const s = ac.createGain(); s.gain.value = wet; g.connect(s).connect(verb); } return g; };

// çan / zil: bir temel ve birkaç kısmi ses, yumuşak saldırı, uzun sönüm
function bell(f, t, dur, vol, wet, bright) {
  const o = out(wet == null ? .9 : wet), parts = bright ? [1, 2.01, 3.0, 4.2] : [1, 2.0, 3.01];
  parts.forEach((m, i) => {
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = i ? 'sine' : 'triangle'; osc.frequency.value = f * m;
    const v = vol / (1 + i * 1.6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur / (1 + i * .5));
    osc.connect(g).connect(o); osc.start(t); osc.stop(t + dur + .05);
  });
}
function blip(f1, f2, t, dur, vol, type) {
  const o = out(.25), osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type || 'sine'; osc.frequency.setValueAtTime(f1, t); osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  osc.connect(g).connect(o); osc.start(t); osc.stop(t + dur + .02);
}
// filtreli gürültü: hışırtı, uğultu, patlama
function swish(t, dur, f1, f2, vol, q, type, wet) {
  const o = out(wet || .3), src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = noiseBuf; src.loop = true;
  bp.type = type || 'bandpass'; bp.Q.value = q || 1.2; bp.frequency.setValueAtTime(f1, t); bp.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .35); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  src.connect(bp).connect(g).connect(o); src.start(t); src.stop(t + dur + .05);
}
const N = n => 440 * Math.pow(2, (n - 69) / 12);   // MIDI nota -> Hz

const SFX = {
  tik(t) { blip(2300, 1500, t, .05, .07); swish(t, .03, 6000, 8000, .03, .8, 'highpass', .05); },
  sekme(t) { swish(t, .16, 1800, 5200, .05, 1.4); bell(N(88), t + .02, .35, .05, .5, true); bell(N(95), t + .07, .4, .035, .6, true); },
  ac(t) { swish(t, .22, 900, 3800, .05, 1.1); [76, 83, 88].forEach((n, i) => bell(N(n), t + .03 + i * .04, .7, .05, .8)); },
  kapat(t) { swish(t, .18, 3200, 900, .04, 1.1); [86, 79].forEach((n, i) => bell(N(n), t + i * .05, .45, .04, .6)); },
  satin(t) { [2637, 3951].forEach((f, i) => bell(f, t + i * .07, .9, .07, .9, true)); bell(N(84), t + .14, 1.2, .05, 1); },
  kayan(t) {   // gökyüzünden süzülen yıldız: yükselen uğultu + ışıltı + parıltı tıkırtıları
    swish(t, 1.75, 500, 4200, .16, 2.2, 'bandpass', .5);
    const o = out(.6), osc = ac.createOscillator(), g = ac.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(330, t); osc.frequency.exponentialRampToValueAtTime(1320, t + 1.7);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + 1.2); g.gain.exponentialRampToValueAtTime(.0001, t + 1.8);
    osc.connect(g).connect(o); osc.start(t); osc.stop(t + 1.85);
    for (let i = 0; i < 12; i++) bell(2200 + Math.random() * 2600, t + .2 + i * .12 + Math.random() * .05, .25, .02, .7, true);
  },
  patlama(t) {   // çarpma: derin gümleme + gürültü dalgası + parlak akor
    const o = out(.5), osc = ac.createOscillator(), g = ac.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(110, t); osc.frequency.exponentialRampToValueAtTime(38, t + .9);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + 1.1);
    osc.connect(g).connect(o); osc.start(t); osc.stop(t + 1.15);
    swish(t, .9, 2400, 300, .22, .6, 'lowpass', .6);
    swish(t + .02, 1.4, 6000, 9000, .05, .7, 'highpass', 1.2);
  },
  yildiz3(t) { [84, 88, 91].forEach((n, i) => bell(N(n), t + i * .09, 1.4, .07, .9)); },
  yildiz4(t) { [81, 85, 88, 93].forEach((n, i) => bell(N(n), t + i * .1, 1.9, .075, 1.1, true)); bell(N(69), t, 2.2, .05, 1); },
  yildiz5(t) {   // altın: geniş akor + yukarı çıkan ışıltı + sürekli parıltı
    [74, 78, 81, 86, 90, 93, 98].forEach((n, i) => bell(N(n), t + i * .085, 2.8, .08, 1.3, true));
    bell(N(50), t, 3, .07, 1.2); bell(N(62), t + .05, 3, .05, 1.2);
    for (let i = 0; i < 16; i++) bell(N(98 + (i % 5) * 2), t + .6 + i * .09, .4, .022, .9, true);
    swish(t + .1, 2.4, 5000, 10000, .04, .6, 'highpass', 1.5);
  },
  kart(t) { swish(t, .14, 4200, 1600, .07, 1.3); blip(1200, 1900, t + .08, .08, .05, 'triangle'); },
  gonder(t) { blip(520, 1040, t, .09, .07); bell(N(91), t + .05, .3, .03, .4); },
  mesaj(t) { bell(N(91), t, .7, .07, .7, true); bell(N(98), t + .1, .9, .06, .8, true); },
  hata(t) { blip(330, 220, t, .18, .07, 'triangle'); blip(260, 180, t + .12, .2, .06, 'triangle'); }
};

let last = {};
function play(name, delay) {
  if (!on() || !SFX[name]) return;
  const now = performance.now();
  if (last[name] && now - last[name] < 45) return;   // aynı ses üst üste binmesin
  last[name] = now;
  if (!ctx()) return;
  try { SFX[name](ac.currentTime + .01 + (delay || 0)); } catch (_) {}
}
window.__lefSes = { play, on };

/* ---------- kendiliğinden bağlanan sesler ---------- */
// telefonda ilk dokunuşta ses motorunu aç
const unlock = () => { if (on()) ctx(); removeEventListener('pointerdown', unlock, true); };
addEventListener('pointerdown', unlock, true);

// düğme tıkı (özel sesi olanlar hariç: data-ses="0")
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('button,[role="button"],a[href],.mg-cover,.kc-card,.lb-row,.sh-row');
  if (!b || b.disabled || b.closest('[data-ses="0"]')) return;
  if (b.closest('.dock')) return;                    // alt menünün kendi sesi var
  play('tik');
}, true);

// alt menü / sekme geçişi
let prev = location.hash;
addEventListener('hashchange', () => { if (location.hash !== prev) { prev = location.hash; play('sekme'); } });

// açılır paneller: .st (ayarlar, liderlik, mağaza kartı vb.), .sh (sohbet), .kc-col (kart koleksiyonu), .mg-rd (okuyucu)
const panelOn = el => el.classList && ((el.classList.contains('st') || el.classList.contains('sh') || el.classList.contains('mg-rd') || el.classList.contains('mg2-sh')) && el.classList.contains('on'));
const seen = new WeakMap();
new MutationObserver(ms => {
  for (const m of ms) {
    const el = m.target; if (!(el instanceof Element)) continue;
    if (m.type === 'attributes') {
      const now = panelOn(el), was = seen.get(el) || false;
      if (now !== was) { seen.set(el, now); play(now ? 'ac' : 'kapat'); }
    } else m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('kc-col')) play('ac'); });
  }
}).observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true });
