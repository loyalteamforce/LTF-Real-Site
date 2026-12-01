/* ============================================================
   ÇIKARTMALAR: sohbette gönderilen özgün çıkartma seti (kodla çizilen SVG)
   - Maskotlar: Lefi (krem kedi) ve Kuro (kara kedi). Her çıkartmada yüz ifadesi + küçük süs + yazı.
   - Okul paketi: 7 resim çıkartma (cikartma/okul-1..7.webp). Resim çıkartma eklemek için LIST'e { k, ad, m, img } yaz.
     gizli: true olanlar panelde çıkmaz ama eski mesajlarda görünmeye devam eder.
   - Sohbette mesaj olarak "[[c:ANAHTAR]]" diye saklanır; sohbet.js bunu resim olarak gösterir.
   - Yeni çıkartma: LIST'e { k, ad, m (maskot), g (göz), a (ağız), p (süs), t (yazı) } ekle.
   ============================================================ */
const MASKOT = {
  lefi: { f: '#fff3dc', s: '#f6d9a8', in: '#ffb7c5' },
  kuro: { f: '#3a3546', s: '#2a2633', in: '#ff9fb4' }
};
const LINE = '#2b2233';

function eyes(g, dark) {
  const w = dark ? '#fff' : LINE;
  const dot = (x) => `<circle cx="${x}" cy="98" r="9" fill="${w}"/><circle cx="${x + 3}" cy="94" r="3" fill="${dark ? '#3a3546' : '#fff'}"/>`;
  switch (g) {
    case 'mutlu': return `<path d="M62 100 q12 -14 24 0 M114 100 q12 -14 24 0" stroke="${w}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'kapali': return `<path d="M62 98 h24 M114 98 h24" stroke="${w}" stroke-width="6" stroke-linecap="round"/>`;
    case 'uykulu': return `<path d="M60 96 q14 10 28 0 M112 96 q14 10 28 0" stroke="${w}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'yildiz': return [74, 126].map(x => `<path transform="translate(${x} 98)" d="M0 -14 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4Z" fill="#ffcf3a" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>`).join('');
    case 'kalp': return [74, 126].map(x => `<path transform="translate(${x} 96)" d="M0 12 C-16 0 -12 -14 0 -6 C12 -14 16 0 0 12Z" fill="#ff4d6d" stroke="${LINE}" stroke-width="2.5"/>`).join('');
    case 'kizgin': return `<path d="M60 84 l24 9 M140 84 l-24 9" stroke="${w}" stroke-width="6" stroke-linecap="round"/>${dot(72)}${dot(124)}`;
    case 'aglama': return `${dot(74)}${dot(126)}<path d="M66 108 q-4 18 4 30 q8 -12 4 -30Z M134 108 q4 18 -4 30 q-8 -12 -4 -30Z" fill="#7cc8ff" stroke="${LINE}" stroke-width="2.5"/>`;
    case 'sok': return `<circle cx="74" cy="98" r="14" fill="#fff" stroke="${LINE}" stroke-width="4"/><circle cx="126" cy="98" r="14" fill="#fff" stroke="${LINE}" stroke-width="4"/><circle cx="74" cy="98" r="4" fill="${LINE}"/><circle cx="126" cy="98" r="4" fill="${LINE}"/>`;
    case 'goz': return `${dot(74)}<path d="M114 98 q12 -10 24 0" stroke="${w}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    default: return dot(74) + dot(126);
  }
}
function mouth(a, dark) {
  const c = dark ? '#fff' : LINE;
  switch (a) {
    case 'acik': return `<path d="M88 118 q12 22 24 0Z" fill="#ff6b81" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`;
    case 'o': return `<ellipse cx="100" cy="124" rx="7" ry="9" fill="#ff6b81" stroke="${c}" stroke-width="4"/>`;
    case 'dalga': return `<path d="M86 124 q5 -6 10 0 q5 6 10 0 q5 -6 10 0" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'duz': return `<path d="M90 122 h20" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
    case 'uzgun': return `<path d="M88 126 q12 -10 24 0" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    default: return `<path d="M88 116 q6 8 12 0 q6 8 12 0" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;   // kedi ağzı
  }
}
function prop(p) {
  switch (p) {
    case 'el': return `<g transform="rotate(-25 160 70)"><ellipse cx="160" cy="70" rx="15" ry="19" fill="VAR_F" stroke="${LINE}" stroke-width="4"/><path d="M152 60 v-4 M160 57 v-5 M168 60 v-4" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/></g><path d="M178 44 q8 6 6 16 M186 36 q12 10 8 24" stroke="${LINE}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'kalpler': return [[160, 46, 1], [176, 76, .7], [38, 58, .8]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 12 C-16 0 -12 -14 0 -6 C12 -14 16 0 0 12Z" fill="#ff4d6d" stroke="${LINE}" stroke-width="3"/>`).join('');
    case 'zzz': return `<text x="146" y="58" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="26" fill="#8fb8ff" stroke="${LINE}" stroke-width="2">Z</text><text x="168" y="38" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="18" fill="#8fb8ff" stroke="${LINE}" stroke-width="1.5">z</text>`;
    case 'ter': return `<path d="M152 62 q-8 14 0 20 q8 -6 0 -20Z" fill="#7cc8ff" stroke="${LINE}" stroke-width="3"/>`;
    case 'parilti': return [[40, 50, 1], [164, 40, .8], [176, 96, .6]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -14 Q2 -2 14 0 Q2 2 0 14 Q-2 2 -14 0 Q-2 -2 0 -14Z" fill="#ffd54a" stroke="${LINE}" stroke-width="2.5"/>`).join('');
    case 'ofke': return `<path transform="translate(156 52)" d="M-12 -4 q8 0 8 -8 M4 -12 q0 8 8 8 M12 4 q-8 0 -8 8 M-4 12 q0 -8 -8 -8" stroke="#ff3b3b" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'cay': return `<g transform="translate(150 118)"><path d="M-14 -10 h28 l-3 24 h-22Z" fill="#fff" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/><path d="M14 -4 q10 0 8 8 q-2 6 -9 5" fill="none" stroke="${LINE}" stroke-width="3.5"/><path d="M-12 -4 h24" stroke="#c0622d" stroke-width="5"/><path d="M-4 -18 q4 -6 0 -12 M5 -18 q4 -6 0 -12" stroke="#9aa" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
    case 'kitap': return `<g transform="translate(100 150)"><path d="M-34 -14 q17 -8 34 0 q17 -8 34 0 v26 q-17 -8 -34 0 q-17 -8 -34 0Z" fill="#fff" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/><path d="M0 -14 v26" stroke="${LINE}" stroke-width="3"/><path d="M-26 -6 h18 M-26 0 h18 M8 -6 h18 M8 0 h18" stroke="#bbb" stroke-width="2"/></g>`;
    case 'bas': return `<g transform="translate(156 112) rotate(-10)"><rect x="-12" y="-6" width="24" height="26" rx="8" fill="VAR_F" stroke="${LINE}" stroke-width="4"/><rect x="-6" y="-26" width="12" height="24" rx="6" fill="VAR_F" stroke="${LINE}" stroke-width="4"/></g>`;
    case 'konfeti': return [['#ff4d6d', 34, 40, 20], ['#ffd54a', 164, 34, -30], ['#4dc3ff', 178, 80, 40], ['#7ee08a', 26, 86, -20], ['#c28bff', 150, 18, 10]].map(([c, x, y, r]) => `<rect x="${x}" y="${y}" width="12" height="6" rx="2" fill="${c}" stroke="${LINE}" stroke-width="2" transform="rotate(${r} ${x} ${y})"/>`).join('');
    case 'soru': return `<text x="148" y="66" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="40" fill="#ffcf3a" stroke="${LINE}" stroke-width="3">?</text>`;
    case 'unlem': return `<text x="152" y="66" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="42" fill="#ff5b5b" stroke="${LINE}" stroke-width="3">!</text>`;
    default: return '';
  }
}
function svg(s) {
  const M = MASKOT[s.m] || MASKOT.lefi, dark = s.m === 'kuro';
  const body = `<path d="M44 74 L50 30 L80 58 Q100 52 120 58 L150 30 L156 74 Q172 96 164 124 Q150 162 100 162 Q50 162 36 124 Q28 96 44 74Z" fill="${M.f}" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M54 46 L60 64 L72 56Z M146 46 L140 64 L128 56Z" fill="${M.in}"/>
    <ellipse cx="100" cy="142" rx="40" ry="14" fill="${M.s}" opacity=".6"/>
    <ellipse cx="58" cy="116" rx="10" ry="6" fill="#ff8fa3" opacity=".7"/><ellipse cx="142" cy="116" rx="10" ry="6" fill="#ff8fa3" opacity=".7"/>`;
  const text = s.t ? `<g transform="translate(100 184)"><rect x="${-Math.max(46, s.t.length * 8.6)}" y="-17" width="${Math.max(92, s.t.length * 17.2)}" height="32" rx="16" fill="#fff" stroke="${LINE}" stroke-width="4"/><text y="7" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="18" fill="${LINE}">${s.t}</text></g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 206" role="img" aria-label="${s.ad}">${body}${eyes(s.g, dark)}${mouth(s.a, dark)}${prop(s.p).replace(/VAR_F/g, M.f)}${text}</svg>`;
}

export const LIST = [
  { k: 'selam', ad: 'Selam', m: 'lefi', g: 'mutlu', a: 'acik', p: 'el', t: 'Selam!' },
  { k: 'tesekkur', ad: 'Teşekkürler', m: 'lefi', g: 'kapali', a: 'kedi', p: 'kalpler', t: 'Teşekkürler' },
  { k: 'haha', ad: 'Hahaha', m: 'lefi', g: 'mutlu', a: 'acik', p: 'ter', t: 'Hahaha' },
  { k: 'agla', ad: 'Ağlıyorum', m: 'lefi', g: 'aglama', a: 'dalga', p: '', t: 'Ağlıyorum' },
  { k: 'kizgin', ad: 'Kızgın', m: 'lefi', g: 'kizgin', a: 'duz', p: 'ofke', t: 'Offf!' },
  { k: 'uyku', ad: 'İyi geceler', m: 'lefi', g: 'uykulu', a: 'o', p: 'zzz', t: 'İyi geceler' },
  { k: 'ask', ad: 'Bayıldım', m: 'lefi', g: 'kalp', a: 'kedi', p: 'kalpler', t: 'Bayıldım' },
  { k: 'tamam', ad: 'Tamam', m: 'lefi', g: 'goz', a: 'kedi', p: 'bas', t: 'Tamam' },
  { k: 'sok', ad: 'Ne?!', m: 'lefi', g: 'sok', a: 'o', p: 'unlem', t: 'Ne?!' },
  { k: 'tebrik', ad: 'Tebrikler', m: 'lefi', g: 'yildiz', a: 'acik', p: 'konfeti', t: 'Tebrikler!' },
  { k: 'dusun', ad: 'Hmm', m: 'lefi', g: 'goz', a: 'duz', p: 'soru', t: 'Hmm...' },
  { k: 'okuyor', ad: 'Okuyorum', m: 'lefi', g: 'kapali', a: 'kedi', p: 'kitap', t: 'Okuyorum' },
  { k: 'k-selam', ad: 'Kuro selam', m: 'kuro', g: 'nokta', a: 'kedi', p: 'el', t: 'Hey!' },
  { k: 'k-cay', ad: 'Çay', m: 'kuro', g: 'kapali', a: 'kedi', p: 'cay', t: 'Çay?' },
  { k: 'k-parlak', ad: 'Harika', m: 'kuro', g: 'yildiz', a: 'acik', p: 'parilti', t: 'Harika!' },
  { k: 'k-uzgun', ad: 'Üzgün', m: 'kuro', g: 'aglama', a: 'uzgun', p: '', t: 'Üzüldüm' },
  { k: 'k-uyku', ad: 'Uykulu', m: 'kuro', g: 'uykulu', a: 'duz', p: 'zzz', t: 'Uykum var' },
  { k: 'k-kizgin', ad: 'Kuro kızgın', m: 'kuro', g: 'kizgin', a: 'duz', p: 'ofke', t: 'Hıh!' },
  // Okul paketi: resim çıkartmalar (cikartma/ klasöründe, arka planı silinmiş)
  { k: 'okul-1', ad: 'Sinirli', m: 'okul', img: 'cikartma/okul-1.webp' },
  { k: 'okul-2', ad: 'Küstüm', m: 'okul', img: 'cikartma/okul-2.webp' },
  { k: 'okul-3', ad: 'Yaşasın', m: 'okul', img: 'cikartma/okul-3.webp' },
  { k: 'okul-4', ad: 'Hı?', m: 'okul', img: 'cikartma/okul-4.webp', gizli: true },
  { k: 'okul-5', ad: 'Neşeli', m: 'okul', img: 'cikartma/okul-5.webp' },
  { k: 'okul-6', ad: 'Zafer', m: 'okul', img: 'cikartma/okul-6.webp' },
  { k: 'okul-7', ad: 'Merhaba', m: 'okul', img: 'cikartma/okul-7.webp', gizli: true },
  { k: 'okul-8', ad: 'Utangaç', m: 'okul', img: 'cikartma/okul-8.webp' },
  { k: 'okul-9', ad: 'Havalı', m: 'okul', img: 'cikartma/okul-9.webp' }
];
const CACHE = {};
export function url(k) {
  if (CACHE[k]) return CACHE[k];
  const s = LIST.find(x => x.k === k); if (!s) return null;
  if (s.img) return (CACHE[k] = new URL('./' + s.img, import.meta.url).href);   // resim çıkartma
  return (CACHE[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(s)));
}
export const PACKS = [{ k: 'lefi', ad: 'Lefi' }, { k: 'kuro', ad: 'Kuro' }, { k: 'okul', ad: 'Okul' }];
export const code = k => '[[c:' + k + ']]';
export const parse = body => { const m = /^\[\[c:([a-z0-9-]{1,24})\]\]$/.exec(String(body || '').trim()); return m && LIST.some(x => x.k === m[1]) ? m[1] : null; };
