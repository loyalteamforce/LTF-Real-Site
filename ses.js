/* ============================================================
   SES EFEKTLERİ: oyun tarzı (HoYoverse esintili, özgün) arayüz sesleri
   - Ses dosyası yok: hepsi tarayıcıda Web Audio ile üretilir. Gerçek çan / cam / marimba kısmi oranlarıyla
     çanlar, FM ile metalik ve camsı tınılar, arp gibi teller, koro benzeri akorlar, stereo konum ve
     zamanla yumuşayan iki katlı salon yankısı.
   - Kullanım: window.__lefSes.play('anahtar'). Anahtarlar:
     tik (düğme), sekme (alt menü), ac / kapat (panel), satin (satın alma),
     kayan (kayan yıldız, ~1,7 sn), patlama (çarpma), yildiz3 / yildiz4 / yildiz5 (nadirlik çanı),
     kart (kart dönmesi), gonder / mesaj (sohbet), hata,
     odul / halka / esya (ödül alma animasyonu, odul.js), sut / darbe / belir / uc (3D ödül sahnesi, odul-3d.js).
   - Düğmelere, alt menüye ve açılır panellere kendiliğinden bağlanır; özel sesler ilgili dosyalardan çağrılır.
   - Ayarlar > "Sesler" düğmesi hepsini açıp kapatır (localStorage: lefChatSnd).
   - Telefonda ses, ilk dokunuşta açılır (tarayıcı kuralı).
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
const on = () => { try { return localStorage.getItem('lefChatSnd') !== '0'; } catch (_) { return true; } };
let ac = null, master = null, verbL = null, verbS = null, noiseBuf = null;

/* ---------- ses motoru ---------- */
// salon yankısı: stereo, gecikmeli başlayan, zamanla yumuşayan (yüksek sesler önce söner) dürtü
function hall(sec, bright) {
  const sr = ac.sampleRate, len = Math.floor(sr * sec), ir = ac.createBuffer(2, len, sr), pre = Math.floor(sr * .012);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c); let lp = 0;
    for (let i = pre; i < len; i++) {
      const k = (i - pre) / (len - pre), env = Math.pow(1 - k, 2.6) * (k < .02 ? k / .02 : 1);
      const a = bright * (1 - k * .9);                              // süzgeç zamanla kapanır
      lp += a * ((Math.random() * 2 - 1) - lp); d[i] = lp * env * (1.6 - a);
    }
  }
  const cv = ac.createConvolver(); cv.buffer = ir; return cv;
}
function ctx() {
  if (ac) { if (ac.state === 'suspended' && ac.resume) ac.resume(); return ac; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  ac = new C();
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.knee.value = 6; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .2;
  const air = ac.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 7000; air.gain.value = .8;   // biraz "hava"
  const low = ac.createBiquadFilter(); low.type = 'highpass'; low.frequency.value = 28;
  master = ac.createGain(); master.gain.value = .6;
  master.connect(low).connect(air).connect(lim).connect(ac.destination);
  verbL = hall(2.6, .55); verbS = hall(.9, .8);                    // uzun salon + kısa oda
  const gl = ac.createGain(); gl.gain.value = .42; verbL.connect(gl).connect(master);
  const gs = ac.createGain(); gs.gain.value = .3; verbS.connect(gs).connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  return ac;
}
// çıkış: stereo konum + kuru ses + yankı gönderimleri
function bus(pan, longWet, shortWet) {
  const g = ac.createGain();
  let n = g;
  if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan || 0)); g.connect(p); n = p; }
  n.connect(master);
  if (longWet) { const s = ac.createGain(); s.gain.value = longWet; n.connect(s).connect(verbL); }
  if (shortWet) { const s = ac.createGain(); s.gain.value = shortWet; n.connect(s).connect(verbS); }
  return g;
}
const env = (g, t, a, peak, dec) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + dec); };
// FM tını: taşıyıcı + çarpan; ratio tam sayı değilse metalik / camsı olur
function fm(f, t, dur, vol, ratio, idx, o, type) {
  const c = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
  c.type = type || 'sine'; c.frequency.value = f; m.frequency.value = f * ratio;
  mg.gain.setValueAtTime(f * idx, t); mg.gain.exponentialRampToValueAtTime(f * idx * .02 + .01, t + dur * .6);   // parlaklık söner
  m.connect(mg).connect(c.frequency); c.connect(g).connect(o);
  env(g, t, .004, vol, dur);
  c.start(t); m.start(t); c.stop(t + dur + .05); m.stop(t + dur + .05);
}
// çan / kristal: gerçek çan kısmi oranları + hafif kayık ikinci ses (ışıltı) + FM vuruş
function bell(f, t, dur, vol, pan, wet, kind) {
  const o = bus(pan, wet == null ? .9 : wet, .3);
  const P = kind === 'cam' ? [[1, 1], [2.76, .45], [5.4, .22], [8.93, .1]]        // cam / celesta
          : kind === 'tuz' ? [[1, 1], [3.93, .3], [9.5, .08]]                     // marimba
          : [[.5, .25], [1, 1], [1.183, .45], [1.506, .35], [2, .3], [2.514, .2], [3.011, .12]];   // çan
  P.forEach(([r, a], i) => {
    [0, 1].forEach(j => {
      const osc = ac.createOscillator(), g = ac.createGain();
      osc.type = 'sine'; osc.frequency.value = f * r * (j ? 1.0035 : 1);
      env(g, t, .002 + i * .001, vol * a * (j ? .45 : 1), dur * (kind === 'tuz' ? .35 : 1) / (1 + i * .55));
      osc.connect(g).connect(o); osc.start(t); osc.stop(t + dur + .1);
    });
  });
  fm(f, t, .12, vol * .35, 3.5, 2.2, o);                                         // vuruş anı
}
function pluck(f, t, vol, pan) {   // arp gibi çekilen tel: üçgen dalga + hızlı kapanan süzgeç
  const o = bus(pan, .7, .3), osc = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
  osc.type = 'triangle'; osc.frequency.value = f; lp.type = 'lowpass'; lp.Q.value = 2;
  lp.frequency.setValueAtTime(f * 8, t); lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + .5);
  osc.connect(lp).connect(g).connect(o); env(g, t, .003, vol, .9); osc.start(t); osc.stop(t + 1);
}
function noise(t, dur, f1, f2, vol, opt) {
  opt = opt || {};
  const o = bus(opt.pan1 || 0, opt.wet || .3, opt.swet || .2), src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = noiseBuf; src.loop = true; src.playbackRate.value = .9 + Math.random() * .2;
  f.type = opt.type || 'bandpass'; f.Q.value = opt.q || 1.2;
  f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * (opt.at || .35)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  if (opt.pan2 != null && o.context && ac.createStereoPanner) {                    // sesi soldan sağa gezdir
    const p = ac.createStereoPanner(); p.pan.setValueAtTime(opt.pan1 || 0, t); p.pan.linearRampToValueAtTime(opt.pan2, t + dur);
    src.connect(f).connect(g).connect(p).connect(o);
  } else src.connect(f).connect(g).connect(o);
  src.start(t); src.stop(t + dur + .05);
}
function pad(freqs, t, dur, vol, cutoff) {   // yumuşak, şişen koro / yaylı benzeri akor
  const o = bus(0, 1.1, .2), lp = ac.createBiquadFilter(), g = ac.createGain();
  lp.type = 'lowpass'; lp.Q.value = .7; lp.frequency.setValueAtTime(cutoff * .3, t); lp.frequency.exponentialRampToValueAtTime(cutoff, t + dur * .4);
  lp.connect(g).connect(o);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .35); g.gain.setValueAtTime(vol, t + dur * .55); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  freqs.forEach(f => [-7, 0, 7].forEach(cents => {
    const osc = ac.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = f; osc.detune.value = cents;
    const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = 4.5 + Math.random(); vg.gain.value = 4; vib.connect(vg).connect(osc.detune);
    osc.connect(lp); osc.start(t); vib.start(t); osc.stop(t + dur + .05); vib.stop(t + dur + .05);
  }));
}
const N = n => 440 * Math.pow(2, (n - 69) / 12);   // MIDI nota -> Hz
const rnd = (a, b) => a + Math.random() * (b - a);

// arayüz tıkı: kısa cam dokunuşu (perdesi hızla oturan sinüs + çok kısa hava geçişi), yankısız
function tap(f, t, vol, pan) {
  const o = bus(pan || 0, 0, .12), osc = ac.createOscillator(), g = ac.createGain();
  f *= rnd(.985, 1.015);                                   // her tık birebir aynı olmasın
  osc.type = 'sine'; osc.frequency.setValueAtTime(f * 1.22, t); osc.frequency.exponentialRampToValueAtTime(f, t + .012);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + .075);
  osc.connect(g).connect(o); osc.start(t); osc.stop(t + .09);
  noise(t, .012, 5200, 6800, vol * .35, { type: 'highpass', q: .6, wet: 0, swet: .05, at: .1 });
}
function tone(f, t, dur, vol, pan, wet) { bell(f, t, dur, vol, pan, wet, 'cam'); }

const SFX = {
  // ---- gündelik arayüz: kısa, temiz, kuru (HoYoverse menü sesleri gibi) ----
  tik(t) { tap(1650, t, .11, rnd(-.1, .1)); },
  sekme(t) {
    noise(t, .09, 2200, 5200, .016, { q: 1.2, pan1: -.2, pan2: .2, wet: 0, swet: .08, at: .4 });
    tone(N(91), t + .02, .28, .036, .1, .12);
  },
  ac(t) {
    noise(t, .17, 900, 3600, .022, { q: 1, pan1: -.2, pan2: .2, wet: .05, swet: .1, at: .6 });
    tone(N(84), t + .06, .45, .026, -.15, .25); tone(N(91), t + .1, .5, .02, .15, .28);
  },
  kapat(t) {
    noise(t, .13, 3400, 1000, .018, { q: 1, pan1: .2, pan2: -.2, wet: 0, swet: .08, at: .3 });
    tone(N(86), t + .03, .25, .03, 0, .12);
  },
  satin(t) {   // altın para: iki net metal tını + kısa ışıltı
    fm(N(100), t, .35, .035, 1.41, 2.4, bus(-.15, .15, .2)); fm(N(105), t + .05, .4, .03, 1.41, 2.4, bus(.15, .2, .2));
    tone(N(91), t + .08, .7, .035, 0, .45); tone(N(98), t + .14, .8, .025, .2, .5);
    for (let i = 0; i < 3; i++) tone(N(103 + [0, 4, 7][i]), t + .22 + i * .06, .35, .008, rnd(-.5, .5), .5);
  },
  kayan(t) {   // süzülen yıldız: soldan sağa geçen uğultu + yükselen ton + düşen kristal parıltılar + çarpma öncesi gerilim
    noise(t, 1.8, 400, 3800, .14, { q: 2.4, pan1: .8, pan2: -.1, wet: .7, at: .6 });
    noise(t, 1.8, 160, 700, .08, { type: 'lowpass', q: .8, wet: .4, at: .7 });
    const o = bus(0, .8, .2), osc = ac.createOscillator(), osc2 = ac.createOscillator(), g = ac.createGain();
    osc.type = 'sine'; osc2.type = 'sine';
    osc.frequency.setValueAtTime(N(64), t); osc.frequency.exponentialRampToValueAtTime(N(88), t + 1.75);
    osc2.frequency.setValueAtTime(N(71), t); osc2.frequency.exponentialRampToValueAtTime(N(95), t + 1.75);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + 1.4); g.gain.exponentialRampToValueAtTime(.0001, t + 1.85);
    osc.connect(g); osc2.connect(g); g.connect(o); osc.start(t); osc2.start(t); osc.stop(t + 1.9); osc2.stop(t + 1.9);
    const pent = [0, 2, 4, 7, 9];
    for (let i = 0; i < 16; i++) bell(N(88 + pent[i % 5] + 12 * (i % 3 === 0)), t + .15 + i * .1 + rnd(0, .04), .45, .014 + i * .0008, .8 - i * .1, 1, 'cam');
    noise(t + 1.2, .55, 2000, 9000, .06, { type: 'highpass', q: .5, wet: .9, at: .95 });   // çarpmadan hemen önce yükselen ters yankı
  },
  patlama(t) {   // çarpma: alt gümleme + gövde + parlak çatırtı + kristal saçılma
    const o = bus(0, .6, .3), s = ac.createOscillator(), g = ac.createGain();
    s.type = 'sine'; s.frequency.setValueAtTime(95, t); s.frequency.exponentialRampToValueAtTime(34, t + .8);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.6, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + 1.2);
    s.connect(g).connect(o); s.start(t); s.stop(t + 1.25);
    noise(t, .7, 1800, 220, .28, { type: 'lowpass', q: .7, wet: .6, at: .02 });
    noise(t, .18, 5000, 9000, .12, { type: 'highpass', q: .6, wet: .4, at: .05 });
    noise(t + .03, 1.8, 7000, 11000, .035, { type: 'highpass', q: .5, wet: 1.4, at: .1 });
    for (let i = 0; i < 10; i++) bell(N(91 + [0, 3, 5, 7, 10][i % 5] + 12 * (i % 2)), t + .04 + i * .035, .8, .018, rnd(-.9, .9), 1.2, 'cam');
  },
  odul(t) {   // ödül alma: yükselen hava akımı + patlama + parlak akor ve ışıltı merdiveni
    noise(t, .55, 400, 7000, .07, { q: .9, pan1: -.5, pan2: .5, wet: .6, at: .8 });
    fm(N(45), t + .5, .9, .09, .5, 1.2, bus(0, .6, .3)); noise(t + .5, .7, 9000, 1200, .05, { type: 'highpass', q: .6, wet: 1, at: .05 });
    pad([N(60), N(64), N(67), N(71)], t + .45, 2.4, .028, 2600);
    [79, 83, 86, 91, 95, 98].forEach((n, i) => bell(N(n), t + .5 + i * .07, 1.8, .055 - i * .005, -.5 + i * .2, 1.2, 'cam'));
    for (let i = 0; i < 12; i++) bell(N(98 + [0, 3, 7, 10][i % 4]), t + .95 + i * .06, .45, .011, rnd(-.8, .8), 1, 'cam');
  },
  sut(t) {   // 3D ödül: yukarıdan inen ışık sütunu (yükselen ıslık + aşağı süzülen uğultu)
    noise(t, 1.1, 9000, 600, .09, { q: 1.6, pan1: .4, pan2: -.4, wet: .9, at: .7 });
    noise(t, 1.0, 180, 900, .05, { type: 'lowpass', q: 4, wet: .5, at: .9 });
    pad([N(48), N(55), N(62)], t, 1.6, .02, 1800);
  },
  darbe(t) {   // 3D ödül: eşya sunağa çarpar (derin gümleme + metal çınlama + ışıltı yağmuru)
    const o = bus(0, .5, .3), s = ac.createOscillator(), g = ac.createGain();
    s.type = 'sine'; s.frequency.setValueAtTime(120, t); s.frequency.exponentialRampToValueAtTime(28, t + .9);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.75, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + 1.3);
    s.connect(g).connect(o); s.start(t); s.stop(t + 1.35);
    noise(t, .5, 2600, 160, .3, { type: 'lowpass', q: .8, wet: .7, at: .02 });
    fm(N(76), t, 1.6, .05, 2.76, 3, bus(0, 1, .3)); fm(N(83), t + .01, 1.4, .03, 3.93, 2.4, bus(.3, 1, .3));
    for (let i = 0; i < 14; i++) bell(N(84 + [0, 2, 4, 7, 9, 12][i % 6]), t + .08 + i * .045, .7, .016, rnd(-.9, .9), 1.3, 'cam');
  },
  belir(t) {   // 3D ödül: karakter ışıktan belirir (yükselen tarama + koro)
    noise(t, 1.2, 300, 6000, .04, { q: 3, wet: 1, at: .9 });
    pad([N(64), N(68), N(71), N(76)], t + .1, 2.6, .03, 3200);
    [76, 80, 83, 88, 92].forEach((n, i) => bell(N(n), t + .25 + i * .16, 1.6, .03, -.4 + i * .2, 1.3, 'cam'));
  },
  uc(t) {   // 3D ödül: eşya bakiyeye uçar
    noise(t, .45, 1200, 8000, .06, { q: 1.4, pan1: -.2, pan2: .6, wet: .5, at: .6 });
    bell(N(88), t + .42, .9, .04, .5, 1, 'cam'); bell(N(95), t + .5, 1, .03, .6, 1.1, 'cam');
  },
  halka(t) {   // halka çizilirken: süzülen kristal tını
    noise(t, .7, 2500, 9000, .03, { q: 2, pan1: .5, pan2: -.5, wet: .8, at: .6 });
    [86, 90, 93, 98].forEach((n, i) => bell(N(n), t + .1 + i * .12, 1.2, .03, .4 - i * .25, 1.2, 'cam'));
  },
  esya(t) {   // "elde edilen eşya" ekranı: iki notalı parlak bildirim
    bell(N(84), t, 1, .05, -.2, .9, 'cam'); bell(N(91), t + .1, 1.3, .05, .2, 1, 'cam'); bell(N(96), t + .2, 1.4, .03, 0, 1.1, 'cam');
    noise(t, .25, 5000, 10000, .02, { type: 'highpass', q: .6, wet: .6 });
  },
  yildiz3(t) { [79, 84, 88, 91].forEach((n, i) => bell(N(n), t + i * .08, 1.6, .06, -.3 + i * .2, 1, 'cam')); },
  yildiz4(t) {
    pad([N(57), N(64), N(69)], t, 2.6, .025, 2200);
    [81, 85, 88, 93, 97].forEach((n, i) => bell(N(n), t + i * .085, 2.2, .065, -.4 + i * .2, 1.1));
    for (let i = 0; i < 8; i++) bell(N(97 + [0, 4, 7][i % 3]), t + .5 + i * .08, .5, .012, rnd(-.8, .8), 1, 'cam');
  },
  yildiz5(t) {   // altın: koro akoru + yükselen çan basamakları + parıltı yağmuru + derin temel çan
    pad([N(50), N(57), N(62), N(66), N(69)], t, 3.8, .03, 3200);
    bell(N(38), t, 3.2, .06, 0, 1.3); bell(N(50), t + .02, 3, .05, 0, 1.3);
    [74, 78, 81, 86, 90, 93, 98, 102].forEach((n, i) => bell(N(n), t + .05 + i * .075, 2.8, .07 - i * .004, -.6 + i * .17, 1.3));
    for (let i = 0; i < 22; i++) bell(N(98 + [0, 2, 4, 7, 9][i % 5] + 12 * (i % 4 === 0)), t + .7 + i * .07 + rnd(0, .03), .55, .012, rnd(-.9, .9), 1.1, 'cam');
    noise(t + .1, 3, 6000, 11000, .03, { type: 'highpass', q: .5, wet: 1.5, at: .2 });
  },
  // ---- kart çekilişi (warp): sade, sinematik; zil yağmuru yok ----
  wpGec(t) {   // kayan yıldız: stereo hava süpürmesi + altta yükselen yumuşak ton
    noise(t, 1.1, 700, 4200, .09, { q: 1.1, pan1: .7, pan2: -.6, wet: .35, swet: .2, at: .7 });
    noise(t, 1.1, 120, 420, .05, { type: 'lowpass', q: .7, wet: .2, at: .8 });
    const o = bus(0, .3, .15), osc = ac.createOscillator(), g = ac.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(N(52), t); osc.frequency.exponentialRampToValueAtTime(N(64), t + 1);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .8); g.gain.exponentialRampToValueAtTime(.0001, t + 1.15);
    osc.connect(g).connect(o); osc.start(t); osc.stop(t + 1.2);
  },
  wpCarp(t) {   // varış: yumuşak derin vuruş + kısa hava
    const o = bus(0, .35, .2), s = ac.createOscillator(), g = ac.createGain();
    s.type = 'sine'; s.frequency.setValueAtTime(82, t); s.frequency.exponentialRampToValueAtTime(40, t + .5);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.32, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .7);
    s.connect(g).connect(o); s.start(t); s.stop(t + .75);
    noise(t, .35, 3000, 600, .05, { type: 'lowpass', q: .6, wet: .3, swet: .2, at: .05 });
  },
  wp3(t) {   // 3★ kart: tek cam dokunuşu
    noise(t, .18, 1800, 5200, .03, { q: .9, pan1: .3, pan2: -.1, wet: 0, swet: .12, at: .5 });
    bell(N(86), t + .1, .7, .03, 0, .35, 'cam');
  },
  wp4(t) {   // 4★ kart: hafif vuruş + iki notalı cam
    noise(t, .22, 1400, 5000, .04, { q: .9, pan1: .3, pan2: -.2, wet: .1, swet: .15, at: .5 });
    fm(N(45), t + .12, .5, .06, .5, .6, bus(0, .3, .2));
    bell(N(81), t + .14, 1.1, .035, -.15, .6, 'cam'); bell(N(88), t + .24, 1.3, .03, .15, .7, 'cam');
  },
  wp5(t) {   // 5★ kart: derin vuruş + sıcak akor + üç notalı çan (tek sefer, yağmur yok)
    const o = bus(0, .6, .25), s = ac.createOscillator(), g = ac.createGain();
    s.type = 'sine'; s.frequency.setValueAtTime(70, t + .1); s.frequency.exponentialRampToValueAtTime(34, t + 1);
    g.gain.setValueAtTime(.0001, t + .1); g.gain.exponentialRampToValueAtTime(.42, t + .12); g.gain.exponentialRampToValueAtTime(.0001, t + 1.3);
    s.connect(g).connect(o); s.start(t + .1); s.stop(t + 1.35);
    noise(t, .4, 900, 7000, .05, { q: .8, pan1: -.3, pan2: .3, wet: .4, at: .9 });
    const lp = ac.createBiquadFilter(), pg = ac.createGain(), po = bus(0, .9, .2);
    lp.type = 'lowpass'; lp.frequency.value = 1400; lp.connect(pg).connect(po);
    pg.gain.setValueAtTime(0, t + .1); pg.gain.linearRampToValueAtTime(.05, t + .5); pg.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
    [N(50), N(57), N(62), N(66)].forEach(f => { const x = ac.createOscillator(); x.type = 'triangle'; x.frequency.value = f; x.connect(lp); x.start(t + .1); x.stop(t + 2.7); });
    [74, 81, 86].forEach((n, i) => bell(N(n), t + .14 + i * .12, 2.2, .045, -.25 + i * .25, .9));
  },
  kart(t) { noise(t, .07, 2600, 6200, .05, { type: 'highpass', q: .7, wet: 0, swet: .08, at: .3 }); tap(2100, t + .05, .06, .1); },
  gonder(t) {   // gönderildi: yumuşak "balon" yükselişi
    const o = bus(.15, 0, .12), osc = ac.createOscillator(), g = ac.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(520, t); osc.frequency.exponentialRampToValueAtTime(1150, t + .045);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .12);
    osc.connect(g).connect(o); osc.start(t); osc.stop(t + .14);
  },
  mesaj(t) { tone(N(88), t, .5, .035, -.15, .3); tone(N(95), t + .09, .6, .03, .15, .35); },
  hata(t) { bell(N(64), t, .3, .05, 0, .05, 'tuz'); bell(N(60), t + .11, .35, .05, 0, .05, 'tuz'); }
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
