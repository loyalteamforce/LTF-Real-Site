/* =========================================================================
   Ayarlar paneli genişletmesi
   - Mevcut satırları bölümlere ayırır (Görünüm · Ses ve bildirimler · Sohbet · Site)
   - Yeni ayarlar (localStorage 'lefAyar'):
       azHareket  : animasyonları azalt
       bildirim   : üstten gelen bildirim kartları
       onizleme   : bildirimde mesaj içeriğini göster
       titresim   : titreşim
       enter      : Enter ile gönder
       goruldu    : okundu (görüldü) bilgisi gönder
       yaziyor    : "yazıyor…" bilgisi gönder
       buyukEmoji : tek emojileri büyük göster
   - Diğer dosyalar window.__lefAyar.get(k, varsayılan) ile okur.
   ========================================================================= */
const KEY = 'lefAyar';
const oku = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) { return {}; } };
const get = (k, d) => { const o = oku(); return k in o ? o[k] : d; };
const set = (k, v) => { const o = oku(); o[k] = v; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (_) {} window.dispatchEvent(new CustomEvent('lef-ayar', { detail: { k, v } })); uygula(); };
window.__lefAyar = { get, set };

// ---- etkileri uygula ----
const vibAsil = navigator.vibrate ? navigator.vibrate.bind(navigator) : null;
function uygula() {
  document.documentElement.classList.toggle('lef-az', !!get('azHareket', false));
  if (vibAsil) { try { navigator.vibrate = get('titresim', true) ? vibAsil : () => false; } catch (_) {} }
}
uygula();

const css = document.createElement('style');
css.textContent = `
html.lef-az *,html.lef-az *::before,html.lef-az *::after{ animation-duration:.001ms !important; animation-iteration-count:1 !important; animation-delay:0s !important; transition-duration:.001ms !important; scroll-behavior:auto !important; }
.st-card{ max-height:min(88dvh,760px); overflow-y:auto; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; scrollbar-width:none; }
.st-card::-webkit-scrollbar{ display:none; }
.st-top{ position:sticky; top:-18px; z-index:2; margin:-18px -18px 4px; padding:18px 18px 10px; background:var(--gece-2); }
.st-h{ display:flex; align-items:center; gap:8px; margin:18px 0 2px; font-size:11.5px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:var(--altin-2); }
.st-h svg{ width:15px; height:15px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.st-h::after{ content:""; flex:1; height:1px; background:linear-gradient(90deg,color-mix(in srgb,var(--altin-2) 35%,transparent),transparent); }
.st-row small.st-a{ display:block; margin-top:2px; color:var(--yazi-2); font-size:12px; line-height:1.35; }
.st-row > span{ min-width:0; }
.st-btn{ flex:none; height:34px; padding:0 14px; border-radius:999px; border:1px solid rgba(255,255,255,.18); background:rgba(255,255,255,.07); color:var(--yazi-1); font:inherit; font-size:13px; font-weight:600; cursor:pointer; white-space:nowrap; }
.st-btn:active{ transform:scale(.97); } .st-btn:disabled{ opacity:.55; cursor:default; }
.st-ver{ margin:14px 0 0; text-align:center; font-size:11.5px; color:var(--murekkep-2); }
`;
document.head.appendChild(css);

const IK = {
  goz: '<path d="M1.5 9S4.5 3.5 9 3.5 16.5 9 16.5 9 13.5 14.5 9 14.5 1.5 9 1.5 9Z"/><circle cx="9" cy="9" r="2.3"/>',
  zil: '<path d="M4.5 12.5V8a4.5 4.5 0 0 1 9 0v4.5l1.5 1.5H3z"/><path d="M7.5 15.5a1.6 1.6 0 0 0 3 0"/>',
  msg: '<path d="M2.5 4.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H8l-3.5 3v-3h0a2 2 0 0 1-2-2z"/>',
  site: '<circle cx="9" cy="9" r="6.5"/><path d="M2.5 9h13M9 2.5c2 2.2 2 10.8 0 13M9 2.5c-2 2.2-2 10.8 0 13"/>'
};
const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const baslik = (ik, t) => { const d = h('div', 'st-h'); d.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true">' + IK[ik] + '</svg>'; d.appendChild(document.createTextNode(t)); return d; };
function satir(ad, acik, sag) { const r = h('div', 'st-row'), s = h('span'); s.appendChild(document.createTextNode(ad)); if (acik) s.appendChild(h('small', 'st-a', acik)); r.append(s, sag); return r; }
function anahtar(k, d, ad, acik) {
  const b = h('button', 'st-sw'); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-label', ad);
  const sync = () => b.setAttribute('aria-checked', get(k, d) ? 'true' : 'false'); sync();
  b.addEventListener('click', () => { set(k, !get(k, d)); sync(); });
  window.addEventListener('lef-ayar', sync);
  return satir(ad, acik, b);
}
function dugme(ad, acik, yazi, fn) { const b = h('button', 'st-btn', yazi); b.type = 'button'; b.addEventListener('click', () => fn(b)); return satir(ad, acik, b); }

function kur() {
  const card = document.querySelector('#st .st-card'); if (!card || card.dataset.genis) return; card.dataset.genis = '1';
  const out = document.getElementById('stOut');
  const row = id => { const e = document.getElementById(id); return e ? e.closest('.st-row') : null; };
  const [fs, vid, ag, snd] = ['stFs', 'stVid', 'stAg', 'stSnd'].map(row);
  // eski satırlardaki inline küçük yazıları ortak stile al
  card.querySelectorAll('.st-row small[style]').forEach(s => { s.removeAttribute('style'); s.className = 'st-a'; const br = s.previousElementSibling; if (br && br.tagName === 'BR') br.remove(); });

  const grup = [];
  // dil seçimi (dil.js)
  const dilRow = (() => {
    const seg = h('div', 'st-seg'); seg.setAttribute('data-dil-yok', '');
    const cur = window.__lefDil || 'tr';
    [['tr', '🇹🇷 Türkçe'], ['en', '🇬🇧 English']].forEach(([k, ad]) => { const b = h('button', k === cur ? 'on' : '', ad); b.type = 'button';
      b.addEventListener('click', () => { if (k === cur) return; if (window.__lefDilSec) window.__lefDilSec(k); else { try { localStorage.setItem('lefDil', k); } catch (_) {} location.reload(); } }); seg.appendChild(b); });
    return satir('Dil / Language', 'Sayfa yeni dilde yeniden açılır', seg);
  })();
  grup.push(baslik('site', 'Dil'), dilRow);
  grup.push(baslik('goz', 'Görünüm'));
  if (fs) grup.push(fs);
  if (vid) grup.push(vid);
  grup.push(anahtar('azHareket', false, 'Animasyonları azalt', 'Geçişler ve hareketli efektler sadeleşir, pil dostu'));
  if (ag) grup.push(ag);

  grup.push(baslik('zil', 'Ses ve bildirimler'));
  if (snd) grup.push(snd);
  grup.push(anahtar('bildirim', true, 'Üstten bildirimler', 'Yeni mesaj, arkadaşlık isteği ve puan kartları'));
  grup.push(anahtar('onizleme', true, 'Mesaj önizlemesi', 'Bildirimde mesajın içeriği görünsün'));
  grup.push(anahtar('titresim', true, 'Titreşim', 'Bildirim ve basılı tutmada hafif titreşim'));

  grup.push(baslik('msg', 'Sohbet'));
  grup.push(anahtar('enter', true, 'Enter ile gönder', 'Kapalıyken Enter yeni satır açar'));
  grup.push(anahtar('goruldu', true, 'Görüldü bilgisi', 'Kapalıyken mesajını okuduğunu karşı taraf görmez'));
  grup.push(anahtar('yaziyor', true, '"Yazıyor…" göster', 'Yazarken karşı taraf bunu görsün'));
  grup.push(anahtar('buyukEmoji', true, 'Büyük emoji', 'Sadece emoji olan mesajlar büyük görünsün'));

  grup.push(baslik('site', 'Site'));
  grup.push(dugme('Güncellemeleri denetle', 'Site kendiliğinden güncellenir; istersen hemen bak', 'Denetle', async b => {
    b.disabled = true; b.textContent = 'Bakılıyor…';
    try { if (window.__lefSurum) await window.__lefSurum.bak(); } catch (_) {}
    setTimeout(() => { b.textContent = 'Güncelsin ✓'; setTimeout(() => { b.disabled = false; b.textContent = 'Denetle'; }, 2500); }, 700);
  }));
  grup.push(dugme('Önbelleği temizle', 'Bir şey garip görünürse siteyi baştan yükler', 'Temizle', async b => {
    b.disabled = true; b.textContent = 'Temizleniyor…';
    try { if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } } catch (_) {}
    try {
      const urls = [...new Set(performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(location.origin) && /\.(js|css|html|webp|png|jpg)(\?|$)/.test(u)))];
      await Promise.all(urls.slice(0, 80).map(u => fetch(u, { cache: 'reload' }).catch(() => {})));
    } catch (_) {}
    location.reload();
  }));
  grup.push(dugme('Ayarları sıfırla', 'Bu sayfadaki tercihler varsayılana döner', 'Sıfırla', b => {
    if (b.dataset.emin !== '1') { b.dataset.emin = '1'; b.textContent = 'Emin misin?'; setTimeout(() => { b.dataset.emin = ''; b.textContent = 'Sıfırla'; }, 3000); return; }
    try { localStorage.removeItem(KEY); localStorage.removeItem('lefChatSnd'); } catch (_) {}
    window.dispatchEvent(new CustomEvent('lef-ayar', { detail: {} })); uygula(); b.dataset.emin = ''; b.textContent = 'Sıfırlandı ✓';
    setTimeout(() => { b.textContent = 'Sıfırla'; }, 2000);
  }));

  grup.forEach(e => card.insertBefore(e, out));
  // başka modüllerin eklediği satırlar (ör. Tema) başlığın üstünde kalmasın: Görünüm bölümüne al
  const gorunum = grup[2];
  const topla = () => { const ilk = card.querySelector('.st-h'); let e = ilk && ilk.previousElementSibling; const L = []; while (e && !e.classList.contains('st-top')) { if (e.classList.contains('st-row')) L.push(e); e = e.previousElementSibling; } L.reverse().forEach(x => gorunum.after(x)); };
  topla(); new MutationObserver(topla).observe(card, { childList: true });
  const d = new Date(document.lastModified);
  if (!isNaN(d)) { const en = window.__lefDil === 'en', loc = en ? 'en-GB' : 'tr-TR'; const v = h('p', 'st-ver', 'LTF · ' + (en ? 'version ' : 'sürüm ') + d.toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' }) + ' ' + d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })); v.setAttribute('data-dil-yok', ''); card.appendChild(v); }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
