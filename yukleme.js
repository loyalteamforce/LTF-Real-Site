/* ============================================================
   YÜKLEME / GEÇİŞ İPUÇLARI
   - Hikâye görev perdesi (hikaye-gorev.js) her açılışta bir ipucu ve bir kart görseli gösterir.
   - Sahte bekleme yok: perdenin süresi hikaye-gorev.js'de aynen kalır, burada yalnız içerik üretilir.
   - Görsel yalnız manifestteki kart dosyalarından gelir (assets/manifest.json).
   - window.__lefYukleme = { ipucu(), gorsel() }
   ============================================================ */
const T = s => (window.__lefT ? window.__lefT(s) : s);

const IPUCU = [
  'Gün her sabah 04:00\'te döner; günlük görevler ve giriş takvimi o saatte yenilenir.',
  'Dört günlük görevin hepsini alınca Lefi\'nin bonusu açılır.',
  'Keşfe gönderdiğin kart süre dolunca puanla döner. Topla\'ya basmayı unutma.',
  'Başarımlar sitede yaptıklarını kendiliğinden sayar; ödülünü Başarımlar ekranından alırsın.',
  'Kopya kartlar Yıldız Tozu verir. Tozla istediğin kartın bir kopyasını alabilirsin.',
  'Her 10 çekilişte en az bir 4★ kart garanti.',
  'Ortak hedefte herkesin katkısı tek sayaçta toplanır; kademe geçilince ödül herkese açılır.',
  'Mühür Kartı ücretsizdir; görevlerle Mühür XP toplayıp seviye ödüllerini alırsın.',
  'Posta\'daki ödüllerin bir son kullanma tarihi var. Hepsini al ile tek seferde toplayabilirsin.',
  'Profilindeki Vitrin\'e en sevdiğin dört kartı koyabilirsin.',
  'Arkadaşlarına günde bir kez hediye gönderebilirsin.',
  'Rütbe 20\'ye ulaşınca üçüncü keşif yuvası açılır.',
  'Lefi rehberinde her ekranın kısa anlatımını tekrar dinleyebilirsin.',
  'Ardevyl\'e site hakkında soru sorabilirsin: Lefi rehberi > Sor.',
  'Okuma ayarlarından yazı boyutunu ve satır aralığını değiştirebilirsin.',
  'Sesleri ve müziği Ayarlar\'dan ayrı ayrı açıp kısabilirsin.'
];

let sonIpucu = -1, liste = null;
export function ipucu() {
  let i = Math.floor(Math.random() * IPUCU.length);
  if (i === sonIpucu) i = (i + 1) % IPUCU.length;
  sonIpucu = i; return T(IPUCU[i]);
}
export async function gorsel() {
  try {
    if (!liste) {
      const r = await fetch(new URL('./assets/manifest.json', import.meta.url), { cache: 'force-cache' });
      const m = await r.json();
      liste = (m.assets || []).map(a => a.id).filter(id => /^kart\//.test(id));
    }
    if (!liste.length || !window.__varlik) return null;
    return await window.__varlik(liste[Math.floor(Math.random() * liste.length)]);
  } catch (_) { return null; }
}

window.__lefYukleme = { ipucu, gorsel };
