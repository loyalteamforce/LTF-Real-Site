/* ============================================================
   YENİLİKLER: güncellemeden sonra bir kez çıkan "bu sürümde neler var" kartı (oyunlardaki güncelleme notu gibi).
   - Sürüm anahtarı değişince bir kez gösterilir (localStorage: lefYenilik).
   - Açılış animasyonu, okuyucu ya da bir panel açıkken beklenir.
   - Ayarlar'daki sürüm satırına dokununca yeniden açılır. window.__lefYenilik.open() ile de açılır.
   - Yeni sürümde: SURUM'ü değiştir, NOTLAR'ı güncelle.
   ============================================================ */
(function () {
  if (window.__lefYenilik) return;
  const SURUM = '2026-12-13';
  const SURUM_ID = SURUM;
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
  const I = {
    kitap: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    aa: '<path d="M3 19 8.5 5h1L15 19M5 14.5h8"/><path d="M16 12.5a2.6 2.6 0 0 1 5 1V19m0-3.2c-1-.9-5-1.2-5 1.4 0 2.6 4.5 2.3 5-.4"/>',
    takvim: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9 14.5 2 2 4-4"/>',
    kupa: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.4M17 6h2.5a2.5 2.5 0 0 1-2.6 3.4M12 14v3M8.5 20h7l-1-3h-5z"/>',
    paylas: '<path d="M12 15V3.5M8 7.5l4-4 4 4"/><path d="M8 10.5H6.5A1.5 1.5 0 0 0 5 12v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5H16"/>',
    bulut: '<path d="M7 18.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 9.6 4.5 4.5 0 0 0 7 18.5z"/><path d="m4 4 16 16"/>',
    ses: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'
  };
  const NOTLAR = [
    ['bulut', 'Yeni görünüm: gece krallığı', 'Açılış, giriş ve tüm ekranlar canlı gece göğü, fildişi pencereler ve altın çizgilerle yenilendi.'],
    ['ses', 'Ses ayarları', 'Ayarlar > Ses bölümünden ana ses, müzik ve efekt seviyelerini ayrı ayrı ayarlayabilirsin.'],
    ['aa', 'Grafik kalitesi', 'Ayarlar > Görünüm bölümünden Yüksek, Orta ya da Düşük seç; düşükte pil dostu çalışır.'],
    ['kupa', 'Daha çok puan', 'Günlük giriş, çark, görevler ve oyun ödülleri yaklaşık iki katına çıktı.'],
    ['paylas', 'Kopya kart iadesi', 'Elindeki kartı tekrar çekersen puan geri gelir: 3★ 5, 4★ 40, 5★ 160 puan.'],
    ['takvim', 'Ucuz güçlendirme', 'Kart güçlendirme ücretleri dörtte birine indi.'],
    ['kupa', 'Sınırlı Seri kartları', 'Altı yeni çok nadir kart. En geç 250. çekilişte kesin gelir.'],
    ['paylas', 'Yeni kart açılışı', 'Cam kasalı kartlar, dokunarak geçiş, yeni sonuç ekranı ve sesler.'],
    ['kitap', 'Kart resimleri yenilendi', 'Tek renk ailesinde, yumuşak ışıklı yeni çizimler.'],
    ['takvim', 'Çevrimiçi durumu', 'Aktif üyelerin yanında yeşil nokta, profilde son görülme.'],
    ['aa', 'Okul çıkartmaları', 'Sohbette yeni Okul çıkartma paketi.'],
    ['ses', 'Seviye atlama ekranı', 'Yeni altın tasarım ve kalkan amblemi.']
  ];

  const css = document.createElement('style');
  css.textContent = `
.yn-w{position:fixed;inset:0;z-index:90;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,0);transition:background .25s}
.yn-w.on{background:rgba(0,0,0,.55)}
.yn{width:100%;max-width:520px;max-height:86vh;overflow-y:auto;overscroll-behavior:contain;background:var(--gece-1);border:1px solid rgba(255,255,255,.09);border-bottom:0;
  border-radius:22px 22px 0 0;padding:10px 20px calc(18px + env(safe-area-inset-bottom));color:var(--yazi-1);transform:translateY(100%);transition:transform .32s cubic-bezier(.2,.8,.2,1)}
.yn-w.on .yn{transform:none}
.yn::before{content:"";display:block;width:36px;height:4px;border-radius:2px;background:rgba(255,255,255,.18);margin:0 auto 16px}
.yn-k{font-size:10.5px;font-weight:700;letter-spacing:.2em;color:var(--altin-2)}
.yn h3{margin:4px 0 2px;font-family:Cinzel,Georgia,serif;font-size:22px;font-weight:700;color:var(--yazi-1)}
.yn-d{font-size:12px;color:var(--yazi-2);margin-bottom:14px}
.yn ul{list-style:none;margin:0;padding:0}
.yn li{display:flex;gap:14px;align-items:flex-start;padding:12px 0;border-top:1px solid rgba(255,255,255,.07)}
.yn li:first-child{border-top:0}
.yn li > span{flex:none;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--gece-2);border:1px solid var(--gece-3);color:var(--altin-2)}
.yn li svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.yn li b{display:block;font-size:14.5px;color:var(--yazi-1);font-weight:600}
.yn li small{display:block;margin-top:2px;font-size:12.5px;line-height:1.45;color:var(--yazi-2)}
.yn-ok{width:100%;height:46px;margin-top:14px;border:0;border-radius:13px;background:var(--altin-2);color:var(--murekkep-1);font:inherit;font-size:14.5px;font-weight:700;cursor:pointer}
.yn-ok:active{transform:scale(.985)}
.yn li{opacity:0;transform:translateY(6px);transition:opacity .3s,transform .3s}
.yn-w.on .yn li{opacity:1;transform:none}
${NOTLAR.map((_, i) => `.yn-w.on .yn li:nth-child(${i + 1}){transition-delay:${(.08 + i * .04).toFixed(2)}s}`).join('')}
.st-ver{cursor:pointer}
@media (prefers-reduced-motion:reduce){.yn,.yn li{transition:none}}`;
  document.head.appendChild(css);

  let w = null;
  function kapat() {
    if (!w) return;
    const x = w; w = null; x.classList.remove('on'); ses('kapat');
    setTimeout(() => x.remove(), 340);
    try { localStorage.setItem('lefYenilik', SURUM_ID); } catch (_) {}
  }
  function ac() {
    if (w) return;
    w = document.createElement('div'); w.className = 'yn-w';
    const d = new Date(SURUM + 'T12:00:00');
    const tarih = d.toLocaleDateString(window.__lefDil === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    w.innerHTML = '<div class="yn" role="dialog" aria-modal="true"><div class="yn-k">' + T('GÜNCELLEME') + '</div><h3></h3><div class="yn-d"></div><ul></ul><button type="button" class="yn-ok"></button></div>';
    w.querySelector('h3').textContent = T('Yenilikler');
    w.querySelector('.yn').setAttribute('aria-label', T('Yenilikler'));
    w.querySelector('.yn-d').textContent = tarih;
    w.querySelector('.yn-ok').textContent = T('Tamam');
    const ul = w.querySelector('ul');
    NOTLAR.forEach(([ik, b, s]) => {
      const li = document.createElement('li');
      li.innerHTML = '<span><svg viewBox="0 0 24 24">' + I[ik] + '</svg></span><div><b></b><small></small></div>';
      li.querySelector('b').textContent = T(b); li.querySelector('small').textContent = T(s);
      ul.appendChild(li);
    });
    w.addEventListener('click', e => { if (e.target === w || e.target.closest('.yn-ok')) kapat(); });
    document.body.appendChild(w);
    requestAnimationFrame(() => requestAnimationFrame(() => w && w.classList.add('on')));
    ses('ac');
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && w) { e.stopImmediatePropagation(); kapat(); } }, true);
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.st-ver')) ac(); });
  window.__lefYenilik = { open: ac };

  // ilk kez mi? (siteye hiç girmemiş yeni üyeye gösterme: önce bir kez gezinsin)
  let gor = null;
  try { gor = localStorage.getItem('lefYenilik'); } catch (_) { return; }
  if (gor === SURUM_ID) return;
  let ilkZiyaret = false;
  try { ilkZiyaret = !localStorage.getItem('lefOkuma') && !localStorage.getItem('lef_points') && !localStorage.getItem('lefAyar') && !localStorage.getItem('lef_fs'); } catch (_) {}
  if (ilkZiyaret && !gor) { try { localStorage.setItem('lefYenilik', SURUM_ID); } catch (_) {} return; }
  const mesgul = () => document.getElementById('lefSplash') || document.querySelector('[style*="2147483000"]') ||
    document.querySelector('.st.on, .mg-rd.on, .sh.on, .mg2-sh.on, .kc-col, .hy-w, .od.on, .em') || document.hidden;
  let n = 0;
  const bekle = () => { if (++n > 120) return; if (mesgul()) { setTimeout(bekle, 700); return; } setTimeout(() => { if (!mesgul()) ac(); else bekle(); }, 1200); };
  setTimeout(bekle, 2500);
})();
