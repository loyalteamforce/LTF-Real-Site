/* ============================================================
   ÇIKARTMALAR: sohbette gönderilen özgün çıkartma seti (kodla çizilen SVG)
   - Maskotlar: Lefi (krem kedi) ve Kuro (kara kedi). Her çıkartmada yüz ifadesi + küçük süs + yazı.
   - Okul paketi: resim çıkartmalar (cikartma/okul-1..16.webp). Resim çıkartma eklemek için LIST'e { k, ad, m, img } yaz.
     gizli: true olanlar panelde çıkmaz ama eski mesajlarda görünmeye devam eder.
   - Sohbette mesaj olarak "[[c:ANAHTAR]]" diye saklanır; sohbet.js bunu resim olarak gösterir.
   - Pamuk (tavşan) ve Yüzler paketi; an: 'zipla'|'salla'|'titre'|'nefes' çıkartmayı hareketli yapar.
   - Yeni çıkartma: LIST'e { k, ad, m (maskot), g (göz), a (ağız), p (süs), t (yazı) } ekle.
   ============================================================ */
const MASKOT = {
  lefi: { f: '#fff3dc', s: '#f6d9a8', in: '#ffb7c5' },
  kuro: { f: '#3a3546', s: '#2a2633', in: '#ff9fb4' },
  pamuk: { f: '#fdf6ff', s: '#e9d8f5', in: '#ffb3cf' }
};
// hareketli süsler (SVG içi animasyon; resim olarak da oynar)
const ANIM = {
  zipla: '<animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur=".9s" repeatCount="indefinite"/>',
  salla: '<animateTransform attributeName="transform" type="rotate" values="-6 100 120;6 100 120;-6 100 120" dur="1.1s" repeatCount="indefinite"/>',
  titre: '<animateTransform attributeName="transform" type="translate" values="0 0;-2 1;2 -1;-1 0;0 0" dur=".25s" repeatCount="indefinite"/>',
  nefes: '<animateTransform attributeName="transform" type="scale" values="1;1.035;1" dur="1.6s" repeatCount="indefinite" additive="sum"/>'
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
    case 'pizza': return `<g transform="translate(152 122) rotate(15)"><path d="M0 -24 L20 18 Q0 26 -20 18Z" fill="#ffcf5a" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-20 18 Q0 26 20 18" stroke="#c9862d" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="-3" cy="2" r="4" fill="#e3473c"/><circle cx="6" cy="12" r="4" fill="#e3473c"/><circle cx="-8" cy="13" r="3" fill="#e3473c"/></g>`;
    case 'saat': return `<g transform="translate(156 54)"><circle r="18" fill="#fff" stroke="${LINE}" stroke-width="3.5"/><path d="M0 0 V-11" stroke="${LINE}" stroke-width="3" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="2s" repeatCount="indefinite"/></path><path d="M0 0 H8" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/></g>`;
    case 'ates': return `<g transform="translate(158 58)"><g><animateTransform attributeName="transform" type="scale" values="1;1.12;1" dur=".6s" repeatCount="indefinite"/><path d="M0 22 C-16 14 -14 -2 -4 -12 C-4 -2 2 0 4 -6 C12 2 16 14 0 22Z" fill="#ff7a2f" stroke="${LINE}" stroke-width="3"/><path d="M0 18 C-6 14 -6 6 0 2 C6 6 6 14 0 18Z" fill="#ffd54a"/></g></g>`;
    case 'gg': return `<text x="142" y="74" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="26" fill="#7ee08a" stroke="${LINE}" stroke-width="2.5">GG</text>`;
    case 'kupa': return `<g transform="translate(158 58)"><path d="M-14 -16 h28 v8 q0 18 -14 20 q-14 -2 -14 -20Z" fill="#ffcf3a" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-14 -10 q-10 0 -8 8 q2 6 9 5 M14 -10 q10 0 8 8 q-2 6 -9 5" fill="none" stroke="${LINE}" stroke-width="3"/><path d="M-4 12 h8 v6 h6 v6 h-20 v-6 h6Z" fill="#c99a1d" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/></g>`;
    case 'muzik': return `<g fill="#c28bff" stroke="${LINE}" stroke-width="2.5"><animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="1s" repeatCount="indefinite"/><path d="M152 26 l20 -6 v28 a7 5.5 0 1 1 -4 -5 v-15 l-12 4 v20 a7 5.5 0 1 1 -4 -5Z"/></g>`;
    case 'yagmur': return `<g transform="translate(150 34)"><path d="M-18 8 q-10 0 -10 -9 q0 -9 10 -9 q4 -10 16 -8 q12 -6 18 6 q10 0 10 10 q0 10 -10 10Z" fill="#c9d6e6" stroke="${LINE}" stroke-width="3"/><path d="M-10 22 v8 M2 24 v8 M14 22 v8" stroke="#4dabff" stroke-width="3.5" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 -4;0 6" dur=".5s" repeatCount="indefinite"/></path></g>`;
    case 'sarilma': return `<path d="M40 134 q20 26 60 28 q40 -2 60 -28" fill="none" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/><ellipse cx="44" cy="130" rx="13" ry="10" fill="VAR_F" stroke="${LINE}" stroke-width="4"/><ellipse cx="156" cy="130" rx="13" ry="10" fill="VAR_F" stroke="${LINE}" stroke-width="4"/><path transform="translate(100 40) scale(.8)" d="M0 12 C-16 0 -12 -14 0 -6 C12 -14 16 0 0 12Z" fill="#ff4d6d" stroke="${LINE}" stroke-width="3"/>`;
    case 'gozluk': return `<g><rect x="54" y="84" width="40" height="26" rx="9" fill="#16161b" stroke="${LINE}" stroke-width="3"/><rect x="106" y="84" width="40" height="26" rx="9" fill="#16161b" stroke="${LINE}" stroke-width="3"/><path d="M94 94 h12" stroke="${LINE}" stroke-width="4"/><path d="M62 92 l12 0 M114 92 l12 0" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>`;
    default: return '';
  }
}
function yuz(s) {   // yuvarlak emoji yüzü paketi
  const c = s.renk || '#ffd23f', d = '#e0a400';
  let body = `<circle cx="100" cy="104" r="70" fill="${c}" stroke="${LINE}" stroke-width="5"/><ellipse cx="78" cy="66" rx="22" ry="11" fill="#fff" opacity=".45" transform="rotate(-25 78 66)"/>
    <ellipse cx="62" cy="122" rx="11" ry="7" fill="#ff7b8a" opacity=".55"/><ellipse cx="138" cy="122" rx="11" ry="7" fill="#ff7b8a" opacity=".55"/>`;
  return body + eyes(s.g, false) + mouth(s.a, false) + prop(s.p).replace(/VAR_F/g, c);
}
function tavsan(M) {
  return `<g><animateTransform attributeName="transform" type="rotate" values="0 70 60;-5 70 60;0 70 60" dur="2s" repeatCount="indefinite"/><ellipse cx="72" cy="40" rx="15" ry="38" fill="${M.f}" stroke="${LINE}" stroke-width="5" transform="rotate(-12 72 40)"/><ellipse cx="72" cy="42" rx="6" ry="26" fill="${M.in}" transform="rotate(-12 72 42)"/></g>
    <g><animateTransform attributeName="transform" type="rotate" values="0 130 60;6 130 60;0 130 60" dur="2s" repeatCount="indefinite"/><ellipse cx="128" cy="40" rx="15" ry="38" fill="${M.f}" stroke="${LINE}" stroke-width="5" transform="rotate(12 128 40)"/><ellipse cx="128" cy="42" rx="6" ry="26" fill="${M.in}" transform="rotate(12 128 42)"/></g>
    <path d="M40 104 Q40 66 100 66 Q160 66 160 104 Q164 162 100 162 Q36 162 40 104Z" fill="${M.f}" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="100" cy="142" rx="40" ry="14" fill="${M.s}" opacity=".6"/>
    <ellipse cx="58" cy="118" rx="10" ry="6" fill="#ff8fa3" opacity=".7"/><ellipse cx="142" cy="118" rx="10" ry="6" fill="#ff8fa3" opacity=".7"/>`;
}
// LTF paketi: koyu plaka + düz altın simge + kısa yazı (çizgi film yüz yok)
const GOLD = '#C9A43A';
const IK = {
  balon: '<path d="M-30 -22h60a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8H-8l-14 12v-12h-8a8 8 0 0 1-8-8v-26a8 8 0 0 1 8-8z" fill="none" stroke="G" stroke-width="5" stroke-linejoin="round"/><path d="M-18 -4h36M-18 8h22" stroke="G" stroke-width="5" stroke-linecap="round"/>',
  kalp: '<path d="M0 26C-30 6-30-18-14-22c8-2 12 3 14 7 2-4 6-9 14-7 16 4 16 28-14 48z" fill="none" stroke="G" stroke-width="5" stroke-linejoin="round"/>',
  tik: '<circle r="30" fill="none" stroke="G" stroke-width="5"/><path d="m-14 1 10 10 19-21" fill="none" stroke="G" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  yildiz: '<path d="M0-34C3-10 10-3 34 0 10 3 3 10 0 34-3 10-10 3-34 0-10-3-3-10 0-34z" fill="G"/>',
  kupa: '<path d="M-20-28h40v18a20 20 0 0 1-40 0z" fill="none" stroke="G" stroke-width="5" stroke-linejoin="round"/><path d="M-20-20h-10a10 10 0 0 0 12 14M20-20h10a10 10 0 0 1-12 14M0 10v12M-14 30h28l-3-8h-22z" fill="none" stroke="G" stroke-width="5" stroke-linejoin="round"/>',
  kum: '<path d="M-20-30h40M-20 30h40M-15-30c0 18 26 22 26 30s-26 12-26 30M15-30c0 18-26 22-26 30s26 12 26 30" fill="none" stroke="G" stroke-width="5" stroke-linecap="round"/><path d="M-8 22h16l-8-8z" fill="G"/>',
  soru: '<circle r="30" fill="none" stroke="G" stroke-width="5"/><path d="M-10-8a10 10 0 1 1 14 9c-4 2-4 5-4 9" fill="none" stroke="G" stroke-width="5.5" stroke-linecap="round"/><circle cy="18" r="3.6" fill="G"/>',
  bulut: '<path d="M-26 6a13 13 0 0 1 3-25 18 18 0 0 1 34-2 13 13 0 0 1 14 27z" fill="none" stroke="G" stroke-width="5" stroke-linejoin="round"/><path d="M-14 16l-4 10M0 16l-4 10M14 16l-4 10" stroke="G" stroke-width="5" stroke-linecap="round"/>',
  ay: '<path d="M10-30A30 30 0 1 0 28 14 24 24 0 0 1 10-30z" fill="none" stroke="G" stroke-width="5" stroke-linejoin="round"/><path d="M22-22c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9z" fill="G"/>',
  gunes: '<circle r="14" fill="none" stroke="G" stroke-width="5"/><path d="M0-34v10M0 24v10M-34 0h10M24 0h10M-24-24l7 7M17 17l7 7M24-24l-7 7M-17 17l-7 7" stroke="G" stroke-width="5" stroke-linecap="round"/>',
  kilic: '<path d="M-26-30 18 14M26-30-18 14" stroke="G" stroke-width="5" stroke-linecap="round"/><path d="M10 6l14 14M-10 6l-14 14M20 24l6 6M-20 24l-6 6" stroke="G" stroke-width="5" stroke-linecap="round"/>',
  simsek: '<path d="M6-34-18 4h16l-6 30 26-40H2z" fill="G"/>',
  kalkan: '<path d="M0-34 28-26v22C28 14 16 26 0 34-16 26-28 14-28-4v-22z" fill="G"/><path d="M0-30v60M-26-2h52" stroke="#17181d" stroke-width="4"/><path d="M0-30 24-23v21H0zM0-2h-26c1 14 11 24 26 30z" fill="#17181d" opacity=".35"/>',
  ucak: '<path d="M-30-2 30-26 18 28 2 10-30-2z" fill="none" stroke="G" stroke-width="5" stroke-linejoin="round"/><path d="M2 10 30-26M2 10v18l8-12" fill="none" stroke="G" stroke-width="5" stroke-linejoin="round"/>',
  cay: '<path d="M-16-22h32c0 10-8 14-8 24 0 8 6 12 6 22h-28c0-10 6-14 6-22 0-10-8-14-8-24z" fill="none" stroke="G" stroke-width="5" stroke-linejoin="round"/><path d="M-11-6h22c-2 4-4 6-4 10h-14c0-4-2-6-4-10z" fill="#b9562a"/><path d="M-22 30h44" stroke="G" stroke-width="5" stroke-linecap="round"/>',
  ates: '<path d="M0-34c4 12 22 18 22 40a22 22 0 0 1-44 0c0-10 6-16 10-22 2 8 4 10 8 12 0-12-2-20 4-30z" fill="G"/>'
};
function plaka(s) {
  const t = s.t || s.ad, fs = t.length > 11 ? 22 : t.length > 7 ? 27 : 32;
  const ic = s.i ? `<g transform="translate(100 78)">${IK[s.i].replace(/"G"/g, '"' + GOLD + '"')}</g>` : '';
  const ty = s.i ? 160 : 118, big = !s.i;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 206" role="img" aria-label="${s.ad}">` +
    `<rect x="8" y="10" width="184" height="186" rx="26" fill="#17181d" stroke="${GOLD}" stroke-opacity=".55" stroke-width="2"/>` +
    `<rect x="16" y="18" width="168" height="170" rx="20" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="1.5"/>` + ic +
    `<text x="100" y="${ty}" text-anchor="middle" font-family="Inter,Segoe UI,Roboto,Helvetica Neue,Arial,sans-serif" font-weight="800" font-size="${big ? 44 : fs}" fill="${big ? GOLD : '#fff'}" letter-spacing="${big ? 2 : .3}">${t}</text>` +
    (s.i ? `<path d="M84 174h32" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>` : '') + `</svg>`;
}
function svg(s) {
  if (s.m === 'ltf') return plaka(s);
  const M = MASKOT[s.m] || MASKOT.lefi, dark = s.m === 'kuro';
  const body = s.m === 'pamuk' ? tavsan(M) : `<path d="M44 74 L50 30 L80 58 Q100 52 120 58 L150 30 L156 74 Q172 96 164 124 Q150 162 100 162 Q50 162 36 124 Q28 96 44 74Z" fill="${M.f}" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M54 46 L60 64 L72 56Z M146 46 L140 64 L128 56Z" fill="${M.in}"/>
    <ellipse cx="100" cy="142" rx="40" ry="14" fill="${M.s}" opacity=".6"/>
    <ellipse cx="58" cy="116" rx="10" ry="6" fill="#ff8fa3" opacity=".7"/><ellipse cx="142" cy="116" rx="10" ry="6" fill="#ff8fa3" opacity=".7"/>`;
  const fs = Math.min(18, 300 / Math.max(1, s.t ? s.t.length : 1)), tw = Math.min(190, Math.max(92, (s.t ? s.t.length : 0) * fs * .96));
  const text = s.t ? `<g transform="translate(100 184)"><rect x="${-tw / 2}" y="-17" width="${tw}" height="32" rx="16" fill="#fff" stroke="${LINE}" stroke-width="4"/><text y="${fs * .38}" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${fs.toFixed(1)}" fill="${LINE}">${s.t}</text></g>` : '';
  const ic = s.m === 'yuz' ? yuz(s) : `${body}${eyes(s.g, dark)}${mouth(s.a, dark)}${prop(s.p).replace(/VAR_F/g, M.f)}`;
  const an = s.an ? ANIM[s.an] || '' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 206" role="img" aria-label="${s.ad}"><g>${an}${ic}</g>${text}</svg>`;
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
  // yeni Lefi / Kuro (bazıları hareketli)
  { k: 'l-bekle', ad: 'Bekliyorum', m: 'lefi', g: 'nokta', a: 'duz', p: 'saat', t: 'Bekliyorum', an: 'titre' },
  { k: 'l-ac', ad: 'Acıktım', m: 'lefi', g: 'yildiz', a: 'acik', p: 'pizza', t: 'Acıktım!', an: 'zipla' },
  { k: 'l-gg', ad: 'GG', m: 'lefi', g: 'mutlu', a: 'acik', p: 'gg', t: 'İyi oyun', an: 'zipla' },
  { k: 'l-saril', ad: 'Sarıl', m: 'lefi', g: 'kapali', a: 'kedi', p: 'sarilma', t: 'Sarıl bana', an: 'nefes' },
  { k: 'l-dans', ad: 'Dans', m: 'lefi', g: 'kapali', a: 'acik', p: 'muzik', t: 'Lalala', an: 'salla' },
  { k: 'k-havali', ad: 'Havalı', m: 'kuro', g: 'nokta', a: 'kedi', p: 'gozluk', t: 'Havalıyım', an: 'salla' },
  { k: 'k-kazandim', ad: 'Kazandım', m: 'kuro', g: 'yildiz', a: 'acik', p: 'kupa', t: 'Kazandım!', an: 'zipla' },
  { k: 'k-yagmur', ad: 'Moral bozuk', m: 'kuro', g: 'aglama', a: 'uzgun', p: 'yagmur', t: 'Moralim bozuk' },
  { k: 'k-ates', ad: 'Yanıyor', m: 'kuro', g: 'kizgin', a: 'acik', p: 'ates', t: 'Yanıyor!', an: 'titre' },
  // Pamuk (tavşan) paketi: kulakları sallanır
  { k: 'p-selam', ad: 'Pamuk selam', m: 'pamuk', g: 'mutlu', a: 'acik', p: 'el', t: 'Merhaba!' },
  { k: 'p-ask', ad: 'Pamuk kalp', m: 'pamuk', g: 'kalp', a: 'kedi', p: 'kalpler', t: 'Seni seviyorum', an: 'nefes' },
  { k: 'p-utanma', ad: 'Utandım', m: 'pamuk', g: 'kapali', a: 'dalga', p: 'ter', t: 'Utandım' },
  { k: 'p-uyku', ad: 'Pamuk uyku', m: 'pamuk', g: 'uykulu', a: 'o', p: 'zzz', t: 'Uykum geldi', an: 'nefes' },
  { k: 'p-sok', ad: 'Pamuk şok', m: 'pamuk', g: 'sok', a: 'o', p: 'unlem', t: 'Olamaz!', an: 'titre' },
  { k: 'p-mutlu', ad: 'Mutlu', m: 'pamuk', g: 'yildiz', a: 'acik', p: 'parilti', t: 'Çok mutluyum', an: 'zipla' },
  { k: 'p-agla', ad: 'Pamuk ağlıyor', m: 'pamuk', g: 'aglama', a: 'uzgun', p: 'yagmur', t: 'Hüüü' },
  { k: 'p-cay', ad: 'Pamuk çay', m: 'pamuk', g: 'kapali', a: 'kedi', p: 'cay', t: 'Çay molası' },
  { k: 'p-dusun', ad: 'Pamuk düşünüyor', m: 'pamuk', g: 'goz', a: 'duz', p: 'soru', t: 'Acaba?' },
  // Yüzler paketi (yuvarlak, hareketli)
  { k: 'y-gul', ad: 'Gülen yüz', m: 'yuz', g: 'mutlu', a: 'acik', p: 'ter', an: 'salla' },
  { k: 'y-ask', ad: 'Aşık yüz', m: 'yuz', g: 'kalp', a: 'kedi', p: 'kalpler', an: 'nefes' },
  { k: 'y-sok', ad: 'Şaşkın yüz', m: 'yuz', g: 'sok', a: 'o', p: 'unlem', an: 'titre' },
  { k: 'y-kizgin', ad: 'Kızgın yüz', m: 'yuz', g: 'kizgin', a: 'duz', p: 'ofke', renk: '#ff8a5c', an: 'titre' },
  { k: 'y-agla', ad: 'Ağlayan yüz', m: 'yuz', g: 'aglama', a: 'dalga', p: '', an: 'nefes' },
  { k: 'y-havali', ad: 'Havalı yüz', m: 'yuz', g: 'nokta', a: 'kedi', p: 'gozluk', an: 'salla' },
  { k: 'y-yildiz', ad: 'Yıldız gözlü', m: 'yuz', g: 'yildiz', a: 'acik', p: 'parilti', an: 'zipla' },
  { k: 'y-uyku', ad: 'Uykulu yüz', m: 'yuz', g: 'uykulu', a: 'o', p: 'zzz', renk: '#bfe3ff', an: 'nefes' },
  { k: 'y-dusun', ad: 'Düşünen yüz', m: 'yuz', g: 'goz', a: 'duz', p: 'soru' },
  { k: 'y-parti', ad: 'Parti', m: 'yuz', g: 'kapali', a: 'acik', p: 'konfeti', an: 'zipla' },
  { k: 'y-ates', ad: 'Ateşli', m: 'yuz', g: 'yildiz', a: 'acik', p: 'ates', renk: '#ffb02e', an: 'titre' },
  { k: 'y-uzgun', ad: 'Üzgün yüz', m: 'yuz', g: 'nokta', a: 'uzgun', p: 'yagmur', renk: '#cfe0ff' },
  // LTF paketi: sade, koyu plaka + altın simge
  { k: 'x-selam', ad: 'Selam', m: 'ltf', i: 'balon', t: 'Selam' },
  { k: 'x-tesekkur', ad: 'Teşekkürler', m: 'ltf', i: 'kalp', t: 'Teşekkürler' },
  { k: 'x-tamam', ad: 'Tamam', m: 'ltf', i: 'tik', t: 'Tamam' },
  { k: 'x-harika', ad: 'Harika', m: 'ltf', i: 'yildiz', t: 'Harika' },
  { k: 'x-tebrik', ad: 'Tebrikler', m: 'ltf', i: 'kupa', t: 'Tebrikler' },
  { k: 'x-bekle', ad: 'Bekle', m: 'ltf', i: 'kum', t: 'Bekle' },
  { k: 'x-hmm', ad: 'Hmm', m: 'ltf', i: 'soru', t: 'Hmm...' },
  { k: 'x-haha', ad: 'Hahaha', m: 'ltf', t: 'HAHA' },
  { k: 'x-uzgun', ad: 'Üzgünüm', m: 'ltf', i: 'bulut', t: 'Üzgünüm' },
  { k: 'x-gece', ad: 'İyi geceler', m: 'ltf', i: 'ay', t: 'İyi geceler' },
  { k: 'x-sabah', ad: 'Günaydın', m: 'ltf', i: 'gunes', t: 'Günaydın' },
  { k: 'x-gg', ad: 'İyi oyun', m: 'ltf', i: 'kilic', t: 'İyi oyun' },
  { k: 'x-hadi', ad: 'Hadi', m: 'ltf', i: 'simsek', t: 'Hadi!' },
  { k: 'x-ltf', ad: 'LTF', m: 'ltf', i: 'kalkan', t: 'Sadakat' },
  { k: 'x-gorusuruz', ad: 'Görüşürüz', m: 'ltf', i: 'ucak', t: 'Görüşürüz' },
  { k: 'x-cay', ad: 'Çay', m: 'ltf', i: 'cay', t: 'Çay?' },
  { k: 'x-ates', ad: 'Yanıyor', m: 'ltf', i: 'ates', t: 'Yanıyor' },
  { k: 'x-ok', ad: 'OK', m: 'ltf', t: 'OK' },
  // Okul paketi: resim çıkartmalar (cikartma/ klasöründe, arka planı silinmiş)
  { k: 'okul-1', ad: 'Sinirli', m: 'okul', img: 'cikartma/okul-1.webp' },
  { k: 'okul-2', ad: 'Küstüm', m: 'okul', img: 'cikartma/okul-2.webp' },
  { k: 'okul-3', ad: 'Yaşasın', m: 'okul', img: 'cikartma/okul-3.webp' },
  { k: 'okul-4', ad: 'Hı?', m: 'okul', img: 'cikartma/okul-4.webp', gizli: true },
  { k: 'okul-5', ad: 'Neşeli', m: 'okul', img: 'cikartma/okul-5.webp' },
  { k: 'okul-6', ad: 'Zafer', m: 'okul', img: 'cikartma/okul-6.webp' },
  { k: 'okul-7', ad: 'Merhaba', m: 'okul', img: 'cikartma/okul-7.webp', gizli: true },
  { k: 'okul-8', ad: 'Utangaç', m: 'okul', img: 'cikartma/okul-8.webp' },
  { k: 'okul-9', ad: 'Havalı', m: 'okul', img: 'cikartma/okul-9.webp' },
  { k: 'okul-10', ad: 'Mutlu', m: 'okul', img: 'cikartma/okul-10.webp' },
  { k: 'okul-11', ad: 'Ağlıyorum', m: 'okul', img: 'cikartma/okul-11.webp' },
  { k: 'okul-12', ad: 'Kızgın', m: 'okul', img: 'cikartma/okul-12.webp' },
  { k: 'okul-13', ad: 'Utandım', m: 'okul', img: 'cikartma/okul-13.webp' },
  { k: 'okul-14', ad: 'Şaşkın', m: 'okul', img: 'cikartma/okul-14.webp' },
  { k: 'okul-15', ad: 'Uykulu', m: 'okul', img: 'cikartma/okul-15.webp' },
  { k: 'okul-16', ad: 'Kendinden emin', m: 'okul', img: 'cikartma/okul-16.webp' }
];
// eski çizgi film paketleri panelde çıkmaz; eski mesajlarda görünmeye devam eder
// Panelde yalnız Okul paketi. Diğerleri (LTF dahil) gizli: panelde çıkmaz, eski mesajlarda görünmeye devam eder.
LIST.forEach(x => { if (x.m !== 'okul') x.gizli = true; });
const CACHE = {};
export function url(k) {
  if (CACHE[k]) return CACHE[k];
  const s = LIST.find(x => x.k === k); if (!s) return null;
  if (s.img) return (CACHE[k] = new URL('./' + s.img, import.meta.url).href);   // resim çıkartma
  return (CACHE[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(s)));
}
export const PACKS = [{ k: 'okul', ad: 'Okul' }];
export const code = k => '[[c:' + k + ']]';
export const parse = body => { const m = /^\[\[c:([a-z0-9-]{1,24})\]\]$/.exec(String(body || '').trim()); return m && LIST.some(x => x.k === m[1]) ? m[1] : null; };
