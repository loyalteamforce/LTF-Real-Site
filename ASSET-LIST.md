# Gereken görseller

Her görselin hazır Gemini promptu: [GORSEL-PROMPTLARI.md](GORSEL-PROMPTLARI.md) (227 görsel, 37 toplu prompt). Hâlâ eksik olanlar: [EKSIK-GORSELLER.md](EKSIK-GORSELLER.md).

Kural: her görsel `assets/manifest.json`'a kaydedilir (`id`, `file`, `size`, `bytes`, `license`, `source`).
Kayıtlı değilse sitede düz yer tutucu görünür; hiçbir şey bozulmaz.
Ortak yapım (DAL / LotM) için **resmi görsel kullanılamaz**: kendi çizimimiz ya da lisanslı / izinli hayran çizimi olmalı.
Anime karakter fotoğrafı yok.

Şu an manifestte: 12 `kart/ltf--*` kartı.

| id kalıbı | Adet | Boyut | Nerede |
|---|---|---|---|
| `kart/dal--{tohka, kurumi, origami, mukuro, kotori, yoshino, kaguya-yuzuru, miku, natsumi, nia, shido}` | 11 | 600×900 webp | kart, koleksiyon, çekiliş sonucu |
| `kart/lotm--{klein, audrey, alger, derrick, fors, cattleya, emlyn, leonard, dunn}` | 9 | 600×900 | aynı |
| `kart/<kronik kart>` (eksik olanlar) | ≤ 120 | 600×900 | aynı |
| `kaplama/dal--<kart>--randevu` | 11 | 600×900 | randevu mührü ödülü |
| `kaplama/dal--tohka--okul`, `kaplama/lotm--klein--palto`, `kaplama/ltf--kagari--gece`, `kaplama/ltf--tsukiyo--kis` | 4 | 600×900 | mağaza kaplamaları |
| `afis/{standart, ltf, dal, lotm}` | 4 | 1600×900 | çekiliş afişi, ortak yapım başlığı |
| `arka/{kronik, ltf, dal, lotm}` | 4 | 600×900 | kart arka yüzü / seri zemini |
| `randevu/dal--<kart>-{1,2,3}` | 33 | 1200×800 | randevu sahneleri |
| `kisi/{lefi-kart, nehir-dukkan, dal-tohka, lotm-klein, lotm-audrey}` | 5 | 256×256 | mesaj kişileri (yoksa baş harf) |
| `dukkan/<ürün id>` | isteğe bağlı | 512×512 | mağaza ürün resmi |
| `esya/{ani, tas-1, tas-2, tas-3, bilet-seyir, bilet-isik, randevu, jeton-deprem, jeton-sis, yardimci, oz-*, formul-*}` | ≈ 28 | 256×256 | envanter, mağaza, ödül |

Bir görsel bulunamazsa sıra: `dukkan/<id>` → `esya/<id>`; kart için `kaplama/<id>` → `kart/<id>`;
randevu için `randevu/…` → `kaplama/…--randevu` → `kart/…`.
