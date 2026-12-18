/* ============================================================
   HİKÂYE GÖREVLERİ
   - Hikâye açılınca kısa görev perdesi: tür, ad, bölüm ilerlemesi, ilk okuma ödülü.
   - Okudukça bölümler sunucuda sırayla mühürlenir (hikaye_bolum); başlıkta mühür işareti.
   - Son bölüm bitince hikaye_bitir: ilk okuma ödülü (puan + macera XP) sunucuda verilir.
   - Kapaklarda ilerleme çizgisi (3/8) ve "Okundu".
   - Sunucu: hikaye-gorev-kurulum.sql. Tarayıcı hiçbir şey vermez; sadece ister.
   ============================================================ */
import { supabase } from './config-temel.js';

const rd = document.getElementById('mgRd'), rdB = document.getElementById('mgRdB'), rdT = document.getElementById('mgRdT');
const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
const TUR = { ask: 'Aşk', intikam: 'İntikam', savas: 'Savaş' };

if (rd && rdB && rdT && !window.__lefHikGorev) {
  window.__lefHikGorev = 1;
  const css = document.createElement('style');
  css.textContent = `
.hg-perde{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;justify-content:center;padding:0 28px;background:var(--gece-0,#0b0e18);opacity:0;transition:opacity .28s ease;cursor:pointer}
.hg-perde.on{opacity:1}
.hg-perde > *{max-width:520px;width:100%;margin:0 auto}
.hg-perde small{font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--altin-1,#C9A43A)}
.hg-perde h2{margin:10px auto 0;font-family:var(--serif,'Cormorant Garamond',serif);font-size:34px;line-height:1.15;font-weight:600;color:var(--fildisi-1,#f3ecdc);transform:translateY(6px);transition:transform .5s cubic-bezier(.2,.7,.2,1)}
.hg-perde.on h2{transform:none}
.hg-perde i{display:block;height:1px;margin:18px auto 16px;background:linear-gradient(90deg,var(--altin-1,#C9A43A),transparent);transform-origin:left;transform:scaleX(0);transition:transform .6s .1s cubic-bezier(.2,.7,.2,1)}
.hg-perde.on i{transform:scaleX(1)}
.hg-perde p{margin:0 auto;font-size:14px;line-height:1.6;color:var(--yazi-2,rgba(243,236,220,.66))}
.hg-perde p b{color:var(--fildisi-1,#f3ecdc);font-weight:600}
.hg-perde .hg-bol{display:flex;gap:4px;margin-top:16px}
.hg-perde > .hg-ip{position:absolute;z-index:1;left:28px;right:96px;bottom:calc(32px + env(safe-area-inset-bottom));width:auto;max-width:520px;padding-top:14px;border-top:1px solid rgba(255,255,255,.1)}
.hg-ip b{display:block;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--yazi-2,rgba(243,236,220,.66));font-weight:600}
.hg-ip span{display:block;margin-top:6px;font-size:13.5px;line-height:1.55;color:var(--fildisi-1,#f3ecdc)}
.hg-perde > .hg-r{position:absolute;z-index:-1;top:0;right:-10%;width:76%;max-width:none;height:78%;margin:0;object-fit:cover;object-position:center top;opacity:0;transition:opacity .4s ease;
  -webkit-mask-image:linear-gradient(180deg,#000 35%,transparent 66%),linear-gradient(90deg,transparent,#000 45%);-webkit-mask-composite:source-in;mask-image:linear-gradient(180deg,#000 35%,transparent 66%),linear-gradient(90deg,transparent,#000 45%);mask-composite:intersect}
.hg-perde > .hg-r.on{opacity:.55}
.hg-perde{isolation:isolate}
@media (min-width:700px){.hg-perde > .hg-ip{left:50%;transform:translateX(-50%);width:calc(100% - 56px)}.hg-perde > .hg-r{width:50%;right:0}}
.hg-perde .hg-bol span{flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,.12)}
.hg-perde .hg-bol span.on{background:var(--altin-1,#C9A43A)}
.mg-rd-body h3.mg-tx-h.hg-ok::after{content:"";display:inline-block;width:16px;height:16px;margin-left:10px;vertical-align:-1px;border-radius:50%;border:1px solid var(--altin-1,#C9A43A);
  background:no-repeat center/10px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='m2.5 6.2 2.3 2.3 4.7-5' fill='none' stroke='%23C9A43A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
.hg-not{position:absolute;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));z-index:5;transform:translate(-50%,8px);opacity:0;padding:9px 16px;border-radius:999px;background:rgba(14,18,30,.94);border:1px solid rgba(201,164,58,.45);
  font-size:13px;color:var(--fildisi-1,#f3ecdc);white-space:nowrap;pointer-events:none;transition:opacity .2s ease,transform .2s ease}
.hg-not.on{opacity:1;transform:translate(-50%,0)}
.hg-odul{position:absolute;inset:0;z-index:7;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(6,8,14,.72);opacity:0;transition:opacity .22s ease}
.hg-odul.on{opacity:1}
.hg-odul > div{width:100%;max-width:340px;padding:24px 22px 20px;border-radius:14px;background:var(--gece-1,#121726);border:1px solid rgba(201,164,58,.4);text-align:center;transform:scale(.96);transition:transform .3s cubic-bezier(.2,.7,.2,1)}
.hg-odul.on > div{transform:none}
.hg-odul small{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--altin-1,#C9A43A)}
.hg-odul h3{margin:8px 0 16px;font-family:var(--serif,'Cormorant Garamond',serif);font-size:26px;font-weight:600;color:var(--fildisi-1,#f3ecdc)}
.hg-odul ul{list-style:none;margin:0 0 18px;padding:0;border-top:1px solid rgba(255,255,255,.08)}
.hg-odul li{display:flex;justify-content:space-between;padding:11px 2px;border-bottom:1px solid rgba(255,255,255,.08);font-size:14px;color:var(--yazi-2,rgba(243,236,220,.66))}
.hg-odul li b{color:var(--fildisi-1,#f3ecdc);font-variant-numeric:tabular-nums}
.hg-odul button{width:100%;height:44px;border-radius:10px;border:0;background:var(--altin-1,#C9A43A);color:#16130a;font-weight:700;font-size:15px;cursor:pointer}
.mg-cover .hg-il em{font-style:normal}
.mg-cover .hg-il{position:absolute;left:12px;right:12px;bottom:8px;z-index:3;display:flex;align-items:center;gap:6px;font-size:10px;font-variant-numeric:tabular-nums;color:var(--fildisi-1,#f3ecdc)}
.mg-cover .hg-il span{flex:1;height:2px;border-radius:2px;background:rgba(255,255,255,.2);overflow:hidden}
.mg-cover .hg-il span i{display:block;height:100%;background:var(--altin-1,#C9A43A)}
.mg-cover:has(.hg-il){padding-bottom:22px}
@media (prefers-reduced-motion:reduce){.hg-perde,.hg-perde h2,.hg-perde i,.hg-not,.hg-odul,.hg-odul>div{transition:none}}`;
  document.head.appendChild(css);

  let oturum = false, D = null;           // D: { liste:{[ad]:{b,n,bitti}}, puan, xp, sinir, bugun }
  let H = null;                           // açık hikâye: { o, ad, n, b, bitti, hedef, mesgul, zam }
  const M = () => window.MANGALAR || [];
  const bul = s => M().find(o => o.t === s || T(o.t) === s);

  async function durum() {
    if (!oturum) return null;
    const { data, error } = await supabase.rpc('hikaye_durum');
    if (error || !data) return null;
    const liste = {}; (data.liste || []).forEach(x => { liste[x.h] = x; });
    D = Object.assign({}, data, { liste });
    kapaklar();
    return D;
  }

  /* ---------- kapaklar: ilerleme + okundu ---------- */
  function kapaklar() {
    if (!D) return;
    document.querySelectorAll('#mgGrid .mg-cover, #mgTrack .mg-cover').forEach(c => {
      const bb = c.querySelector('b'); const o = bb && bul(bb.textContent); if (!o) return;
      const x = D.liste[o.t]; let il = c.querySelector('.hg-il');
      if (x && x.bitti) {
        if (il) il.remove();
        if (!c.querySelector('.ok-done')) { const s = document.createElement('span'); s.className = 'ok-done'; s.innerHTML = '<svg viewBox="0 0 12 12"><path d="m2.5 6.2 2.3 2.3 4.7-5"/></svg>' + T('Okundu'); c.appendChild(s); }
      } else if (x && x.b > 0) {
        if (!il) { il = document.createElement('div'); il.className = 'hg-il'; il.innerHTML = '<span><i></i></span><em></em>'; c.appendChild(il); }
        il.querySelector('i').style.width = (x.b / x.n * 100) + '%';
        il.querySelector('em').textContent = x.b + '/' + x.n;
      } else if (il) il.remove();
    });
  }
  let kT = 0;
  const izle = el => el && new MutationObserver(() => { clearTimeout(kT); kT = setTimeout(kapaklar, 60); }).observe(el, { childList: true, subtree: true });
  izle(document.getElementById('mgGrid')); izle(document.getElementById('mgTrack'));

  /* ---------- okuyucu içi bildirim ---------- */
  let notEl = null, notT = 0;
  function bildir(m) {
    if (!notEl) { notEl = document.createElement('div'); notEl.className = 'hg-not'; notEl.setAttribute('role', 'status'); }
    if (!notEl.isConnected) rd.appendChild(notEl);
    notEl.textContent = m; notEl.classList.add('on');
    clearTimeout(notT); notT = setTimeout(() => notEl.classList.remove('on'), 1900);
  }

  /* ---------- görev perdesi ---------- */
  function perde() {
    const o = H.o, i = M().indexOf(o) + 1;
    const p = document.createElement('div'); p.className = 'hg-perde'; p.setAttribute('role', 'presentation');
    const tur = T(TUR[o.tur[0]] || '') + (o.tur[1] && o.tur[1] !== o.tur[0] ? ' · ' + T(TUR[o.tur[1]] || '') : '');
    let alt;
    if (H.bitti) alt = `<p>${T('Tamamlandı')} · ${T('Bu hikâyenin ödülünü aldın.')}</p>`;
    else if (oturum) alt = `<p>${T('İlk okuma ödülü')}: <b>${D ? D.puan : 40} ${T('puan')}</b> · <b>${D ? D.xp : 150} XP</b></p>`;
    else alt = `<p>${T('Giriş yaparsan ilerlemen ve ödülün kaydedilir.')}</p>`;
    p.innerHTML = `<small>${T('Hikâye görevi')} ${String(i).padStart(2, '0')} · ${tur}</small><h2></h2><i></i>${alt}<div class="hg-bol">${Array.from({ length: H.n }, (_, k) => `<span${k < H.b ? ' class="on"' : ''}></span>`).join('')}</div>`;
    p.querySelector('h2').textContent = T(o.t);
    // geçiş ipucu + kart görseli (yukleme.js); yoksa perde eskisi gibi
    const Y = window.__lefYukleme;
    if (Y) {
      const ip = document.createElement('div'); ip.className = 'hg-ip';
      ip.innerHTML = `<b>${T('İpucu')}</b><span></span>`; ip.querySelector('span').textContent = Y.ipucu();
      p.appendChild(ip);
      const im = document.createElement('img'); im.className = 'hg-r'; im.alt = '';
      p.prepend(im);
      Y.gorsel().then(u => { if (!u || !p.isConnected) return; im.onload = () => im.classList.add('on'); im.src = u; });
    }
    rd.appendChild(p);
    requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('on')));
    const git = () => { if (!p.isConnected) return; p.classList.remove('on'); setTimeout(() => p.remove(), 300); };
    p.addEventListener('click', git);
    setTimeout(git, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1200 : 1900);
  }

  /* ---------- mühürler ---------- */
  const basliklar = () => [...rdB.querySelectorAll('h3.mg-tx-h')];
  function muhurle() { basliklar().forEach((h, i) => h.classList.toggle('hg-ok', !!H && i < H.b)); }
  function okunan() {          // bitirilen bölüm sayısı: sonraki başlık ekranın ortasını geçtiyse bölüm bitmiştir
    const hs = basliklar(); if (!hs.length) return 0;
    const sin = rdB.getBoundingClientRect().top + rdB.clientHeight * .6;
    let k = 0;
    for (let i = 1; i < hs.length; i++) if (hs[i].getBoundingClientRect().top <= sin) k = i;
    const son = rdB.querySelector('.mg-end');
    if (son && son.getBoundingClientRect().top <= rdB.getBoundingClientRect().top + rdB.clientHeight) k = hs.length;
    return k;
  }

  async function ilerle() {
    const h = H; if (!h || !oturum || h.mesgul || h.bitti) return;
    clearTimeout(h.zam);
    if (h.b < Math.min(h.hedef, h.n)) {
      h.mesgul = true;
      const { data, error } = await supabase.rpc('hikaye_bolum', { p_hikaye: h.o.t, p_bolum: h.b + 1 });
      h.mesgul = false; if (H !== h || error || !data) return;
      if (data.ok) {
        const yeni = data.b > h.b; h.b = data.b; muhurle(); kaydet(h);
        if (yeni && data.yeni) { bildir(T('Bölüm # tamamlandı').replace('#', h.b)); ses('tik'); }
        h.zam = setTimeout(ilerle, 250);
      } else if (data.hata === 'erken') h.zam = setTimeout(ilerle, Math.max(1, data.kalan) * 1000 + 200);
      else if (data.hata === 'sira') { h.b = data.b; h.zam = setTimeout(ilerle, 250); }
      return;
    }
    if (h.b >= h.n && h.hedef >= h.n) {
      h.mesgul = true;
      const { data, error } = await supabase.rpc('hikaye_bitir', { p_hikaye: h.o.t });
      h.mesgul = false; if (H !== h || error || !data) return;
      if (data.ok) { h.bitti = true; kaydet(h); odul(data); }
      else if (data.hata === 'erken') h.zam = setTimeout(ilerle, Math.max(1, data.kalan) * 1000 + 200);
      else if (data.hata === 'zaten') { h.bitti = true; kaydet(h); }
      else if (data.hata === 'sinir' && !h.sinirDendi) { h.sinirDendi = true; bildir(T('Bugünkü hikâye ödülü sınırı doldu. Yarın alabilirsin.')); }
    }
  }
  function kaydet(h) {
    if (!D) return;
    D.liste[h.o.t] = { h: h.o.t, b: h.b, n: h.n, bitti: h.bitti };
    if (h.bitti) { try { const b = JSON.parse(localStorage.getItem('lefBitti') || '[]'); const ad = T(h.o.t); if (b.indexOf(ad) === -1) { b.push(ad); localStorage.setItem('lefBitti', JSON.stringify(b)); } } catch (_) {} }
    kapaklar();
  }
  function odul(d) {
    try { window.__lefWallet && window.__lefWallet.refresh(); } catch (_) {}
    try { window.dispatchEvent(new CustomEvent('lef-gunluk')); } catch (_) {}
    if (D) D.bugun = (D.bugun || 0) + 1;
    const w = document.createElement('div'); w.className = 'hg-odul'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.innerHTML = `<div><small>${T('Hikâye tamamlandı')}</small><h3></h3><ul><li>${T('Puan')}<b>+${d.puan}</b></li><li>${T('Macera XP')}<b>+${d.xp}</b></li></ul><button type="button">${T('Tamam')}</button></div>`;
    w.querySelector('h3').textContent = T(H.o.t);
    rd.appendChild(w); ses('basari');
    requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('on')));
    const kapa = () => { w.classList.remove('on'); setTimeout(() => w.remove(), 240); ses('kapat'); };
    w.querySelector('button').addEventListener('click', kapa);
    w.addEventListener('click', e => { if (e.target === w) kapa(); });
    w.querySelector('button').focus({ preventScroll: true });
  }

  let sT = 0;
  rdB.addEventListener('scroll', () => {
    if (!H) return;
    clearTimeout(sT);
    sT = setTimeout(() => { if (!H) return; const k = okunan(); if (k > H.hedef) { H.hedef = k; ilerle(); } }, 200);
  }, { passive: true });

  async function acildi() {
    const sp = rdT.querySelector('span'); const o = sp && bul(sp.textContent);
    if (!o) { H = null; return; }
    const n = o.bol.length;
    if (oturum && !D) await durum();
    if (!rd.classList.contains('on')) return;
    const x = D && D.liste[o.t];
    H = { o, n, b: x ? x.b : 0, bitti: !!(x && x.bitti), hedef: 0, mesgul: false, zam: 0 };
    muhurle(); perde();
  }
  function kapandi() {
    if (H) clearTimeout(H.zam);
    H = null;
    rd.querySelectorAll('.hg-perde,.hg-odul').forEach(e => e.remove());
    if (notEl) notEl.classList.remove('on');
  }
  let acik = rd.classList.contains('on');
  new MutationObserver(() => {
    const on = rd.classList.contains('on');
    if (on && !acik) { acik = true; setTimeout(acildi, 0); }
    else if (!on && acik) { acik = false; kapandi(); }
  }).observe(rd, { attributes: true, attributeFilter: ['class'] });

  supabase.auth.getSession().then(r => { oturum = !!(r && r.data && r.data.session); if (oturum) durum(); }).catch(() => {});
  supabase.auth.onAuthStateChange((_e, s) => { const o = !!s; if (o !== oturum) { oturum = o; D = null; if (o) durum(); } });
  window.__lefHikGorev = { durum: () => D, yenile: durum };
}
