# Yol haritası (sırayı sahibi seçer)

Değer: oyuncuya katkısı. Risk: mevcut puan / çekiliş / girişe dokunma riski. Efor: S (≤1 gün), M (2–4 gün), L (5+ gün).
Her sunucu özelliği: tasarım notu → SQL dosyası → onay → uygulama → test (iki kez alma, paralel istek, zaman hilesi).

| # | Özellik | Değer | Sunucu işi | İstemci işi | Risk | Efor | Bağımlı olduğu |
|---|---|---|---|---|---|---|---|
| 1 | **Varlık + ses altyapısı** (manifest, yer tutucu, `ses.js` dosya çalar, müzik geçişi) | Yüksek | Yok | Yükleyici, ses dosyası çalma, müzik çapraz geçişi | Düşük | S | — (manifest kısmı bitti) |
| 2 | **Lobi + ana menü + alt ekran kabuğu** (Bölüm 2) | Çok yüksek | Yok | app.html yeniden düzen: lobi HUD, Lefi menüsü, geri / başlık / para çubuğu / kapat şablonu, ekran başına tembel yükleme | Orta | L | 1; arka plan ve Lefi resmi (yer tutucuyla başlanabilir) |
| 3 | **Aylık giriş takvimi** | Yüksek | `giris_takvim` tablosu + `giris_al()` RPC | Takvim ekranı; eski giriş / seri / çark kalkar | Düşük | M | 2 |
| 4 | **Günlük görevler** (4 görev + Lefi bonusu) | Çok yüksek | `gunluk_gorev` tablosu, ilerleme olayları (okuma, mesaj, profil ziyareti, çekiliş), `gorev_al()`, `bonus_al()` | Görev listesi, lobi takipçisi, kırmızı noktalar | Orta | M | 2, 3 |
| 5 | **Macera Rütbesi** | Yüksek | `hesap_seviye` + XP olayları; özellik kilitleri | Seviye çubuğu, rütbe atlama sineması, kilitli menü simgeleri | Düşük | M | 4 |
| 6 | **Posta yenileme** (son kullanma, hepsini al) | Orta | `posta` tablosuna `bitis` sütunu | Düzen | Düşük | S | 2 |
| 7 | **Çekiliş yenileme** (afiş sekmeleri, Ayrıntılar, Geçmiş, tek sinematik) | Çok yüksek | Sunucu geçmişi `kart_cek_gecmis` (şu an cihazda) | Afiş ekranı, sinematik sadeleşir | Orta | M | 2, afiş resimleri |
| 8 | **50/50 + garanti** | Yüksek | `kart_cek` değişikliği (şanslar aynı kalır, öne çıkan kart kuralı eklenir) | Ayrıntılar sayfası dürüst oranlar | **Yüksek** (çekiliş mantığı) | M | 7 |
| 9 | **Takımyıldız (C1–C6) + Yıldız Tozu** | Yüksek | Kopya sayacı, `toz_bakiye`, toz mağazası RPC'si | 6 düğümlü ekran | Orta | M | 7 |
| 10 | **Karakter ekranı (koleksiyon)** | Yüksek | Yok (kart verisi var) + alıntı / ilk görünüş alanları | Liste solda, büyük resim ortada, sekmeler sağda | Düşük | M | 2, kart resimleri |
| 11 | **Hikâye = görev perdesi** (ilk okuma ödülü) | Yüksek | `okuma_ilerleme` + son sayfa doğrulaması | Perde / görev kartları, damga, "Devam" | Orta | M | 2, 4, kapaklar |
| 12 | **Başarımlar** | Orta | `basarim` + olay tetikleyicileri | Kategori solda, başarım sağda, açılma bildirimi | Düşük | M | 5 |
| 13 | **Etkinlik merkezi + Kış etkinliği** | Yüksek | Etkinlik jetonu, etkinlik görevleri sunucuda | Genel görünüm düzeni, mini oyunlar burada | Orta | M | 2, 4 |
| 14 | **Mühür Kartı (ücretsiz sezon kartı)** | Çok yüksek | Sezon, Mühür XP, 50 seviye ödülü, görev sekmeleri | Kart ekranı | Orta | L | 4, 12 |
| 15 | **Ad kartları + çerçeveler** | Orta | `ad_kartlari` sahipliği; eski Gümüş / Altın kart dönüşümü | Profil arka planı, arkadaş listesi | Düşük | M | 2, ad kartı resimleri |
| 16 | **Arkadaşlar yenileme** (ekle, istekler, vitrin, hediye) | Orta | Vitrin alanı; hediye kuralları | Arkadaş ekranı, üye aramayı içine alır | Düşük | M | 2 |
| 17 | **Keşif (harita + zamanlayıcı)** | Orta | `kesif` tablosu, sunucu zamanlayıcı, toplama RPC'si | Harita, iğneler | Orta | M | 10, harita resmi |
| 18 | **Lefi yol arkadaşı** (öğretici diyaloglar, "Sor" sekmesi) | Yüksek | Mevcut `ardevyl` fonksiyonu | Diyalog sistemi; ardevyl.js küçülür | Düşük | M | 2, Lefi resmi |
| 19 | **Ortak hedef** | Orta | Haftalık topluluk sayacı, katkı kaydı | Çubuk + kilometre taşları | Düşük | S | 4 |
| 20 | **Mağaza sekmeleri** | Orta | Toz / etkinlik / sezon mağazası RPC'leri | Sekmeli mağaza | Düşük | S | 9, 13, 14 |
| 21 | **Yükleme ekranları + müzik** | Orta | Yok | İpuçlu yükleme ekranı, müzik döngüleri | Düşük | S | 1, resim ve ses dosyaları |

## Önerilen sıra
**2 → 3 → 4 → 5 → 7 → 9 → 10 → 11 → 13 → 14**, aradaki küçük işler (6, 12, 15, 16, 19, 20, 21) uygun yerlerde.
8 (50/50) en riskli iş; çekiliş ekranı oturduktan sonra ayrı onayla yapılır.
