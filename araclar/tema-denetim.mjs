#!/usr/bin/env node
// LTF tema denetimi: var(--...) dışında yazılmış sabit renkleri bulur.
// Kullanım:  node araclar/tema-denetim.mjs            → özet (dosya başına sayı)
//            node araclar/tema-denetim.mjs --ayrinti  → dosya:satır  değer  listesi de
//            node araclar/tema-denetim.mjs --json     → makine okunur çıktı
// Hariç: token dosyası (tema/tokenlar.css), fontlar/, araclar/, onizleme/, _yedek*, dil-en.js (sözlük),
//        hikayeler-*.js (metin), SQL dosyaları, sw.js.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const KOK = new URL('..', import.meta.url).pathname;
const HARIC_KLASOR = new Set(['.git', 'node_modules', 'fontlar', 'araclar', 'onizleme', 'ekran-goruntuleri', 'muzik', 'cikartma', 'kartlar-yeni', 'cerceveler', 'acilis']);
const HARIC_DOSYA = /^(dil-en\.js|sw\.js|hikayeler-.*\.js|tema\/tokenlar\.css)$/;
const UZANTI = new Set(['.js', '.mjs', '.css', '.html']);

const AYRINTI = process.argv.includes('--ayrinti');
const JSON_CIKTI = process.argv.includes('--json');

// Renk kalıpları: #rgb/#rgba/#rrggbb/#rrggbbaa, rgb()/rgba()/hsl()/hsla(), adlı renkler (sık olanlar)
const DESEN = [
  /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b/g,
  /\b(?:rgba?|hsla?)\(\s*[^)]*\)/g,
  /(?<![\w-])(?:white|black|silver|gray|grey|gold|red|blue|green|yellow|purple|orange)(?![\w-])/g,
];

function dosyalar(d, out = []) {
  for (const ad of readdirSync(d)) {
    const yol = join(d, ad);
    const st = statSync(yol);
    if (st.isDirectory()) { if (!HARIC_KLASOR.has(ad) && !ad.startsWith('_yedek')) dosyalar(yol, out); continue; }
    const rel = relative(KOK, yol);
    if (UZANTI.has(extname(ad)) && !HARIC_DOSYA.test(rel)) out.push(rel);
  }
  return out;
}

// Adlı renkler yalnızca CSS bağlamında sayılsın (JS metinlerindeki "gold" kelimesi gibi yanlış alarmları azaltmak için):
// satırda ':' ya da 'fill='/'stroke='/'color' geçiyorsa CSS/SVG bağlamı say.
const CSS_BAGLAM = /:\s*[^;]*|fill=|stroke=|color|background|shadow|border/i;

const sonuc = [];
for (const rel of dosyalar(KOK).sort()) {
  const satirlar = readFileSync(join(KOK, rel), 'utf8').split('\n');
  const bul = [];
  satirlar.forEach((s, i) => {
    // var(--x, #fff) içindeki yedek değerler de sabit renktir ama tokenla birlikte yazıldığı için ayrı işaretlenir
    for (const [k, re] of DESEN.entries()) {
      for (const m of s.matchAll(re)) {
        const v = m[0];
        if (k === 0 && /&#|\bid=|href=|url\(#/.test(s.slice(Math.max(0, m.index - 6), m.index + 1))) continue; // HTML varlık / SVG id başvurusu
        if (k === 0 && /^#[0-9]{3,4}$/.test(v) && /[#"'`]\d/.test(s.slice(m.index, m.index + 2)) && !/[:\s,(]#/.test(s.slice(m.index - 1, m.index + 1))) continue; // "#123" gibi numaralar
        if (k === 2 && !CSS_BAGLAM.test(s)) continue;
        const once = s.slice(Math.max(0, m.index - 40), m.index);
        const yedek = /var\(--[\w-]+\s*,\s*$/.test(once);
        bul.push({ satir: i + 1, deger: v, yedek });
      }
    }
  });
  if (bul.length) sonuc.push({ dosya: rel, sayi: bul.length, yedek: bul.filter(b => b.yedek).length, bul });
}

sonuc.sort((a, b) => b.sayi - a.sayi);
const toplam = sonuc.reduce((t, x) => t + x.sayi, 0);

if (JSON_CIKTI) { console.log(JSON.stringify({ toplam, dosyalar: sonuc }, null, 1)); process.exit(0); }

if (AYRINTI) {
  for (const d of sonuc) {
    console.log(`\n## ${d.dosya}  (${d.sayi})`);
    for (const b of d.bul) console.log(`  ${d.dosya}:${b.satir}  ${b.deger}${b.yedek ? '  (var yedeği)' : ''}`);
  }
  console.log('');
}
console.log('Sabit renk sayısı (token dışı) — dosya başına:');
const gen = Math.max(...sonuc.map(d => d.dosya.length), 10);
for (const d of sonuc) console.log(`  ${d.dosya.padEnd(gen)}  ${String(d.sayi).padStart(5)}${d.yedek ? `   (${d.yedek} tanesi var() yedeği)` : ''}`);
console.log(`  ${'TOPLAM'.padEnd(gen)}  ${String(toplam).padStart(5)}   (${sonuc.length} dosya)`);
