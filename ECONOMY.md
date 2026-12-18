# LTF ekonomisi

Gerçek para yok. Bütün para birimleri ücretsiz ve yalnız sitede geçerli.
Her ödül, sayaç, zamanlayıcı ve rastgelelik **sunucuda** belirlenir:
SECURITY DEFINER RPC + RLS, tekrar istekte ikinci kez vermez, hız sınırlı.
Tarayıcı hiçbir şey vermez.

## Para birimleri
| Birim | Ne işe yarar | Nereden gelir | Nereye gider |
|---|---|---|---|
| **Puan** (ana para) | Çekiliş, mağaza, kart güçlendirme | Günlük görevler, giriş takvimi, hikâye, etkinlik, keşif, başarım, sezon kartı | Çekiliş (160), mağaza süsleri, güçlendirme |
| **Yıldız Tozu** | Yıldız Tozu mağazası | Kopya kartlar: 4★ → 2, 5★ → 10; C6'dan sonra 5★ → 25 | 5 toz = 1 çekiliş hakkı (ayda en fazla 5), seçmeli 4★ kart, ad kartı |
| **Mühür XP** | Sezon kartı (Mühür Kartı) seviyesi | Günlük / haftalık / sezon görevleri | Harcanmaz; seviye açar |
| **Macera XP** | Hesap seviyesi (Macera Rütbesi) | Görev, okuma, etkinlik, başarım | Harcanmaz; özellik kilidi açar |
| **Etkinlik jetonu** (ör. Kar Tanesi) | Etkinlik mağazası | Yalnız o etkinliğin görevleri | Etkinlik bitince mağaza kapanır, kalan jeton puana dönmez |

Çekiliş fiyatı (160 / 1.600), şanslar ve garanti sayacı (pity) **değişmez**.
50/50 + garanti sistemi ayrı bir sunucu değişikliği olarak onayına gelecek.

## Yeni birimler (kart sistemi yenilemesi)
| Birim | Nereden | Nereye |
|---|---|---|
| **Anı Parçası** | Günlük görev +10, bonus +30, etkinlik görevi +15, mağaza, mesajlar | Kart seviyesi (`lv·(n−2)`) |
| **Mühür Kırığı / Taşı / Parlak Mühür** | Bonus (+1 kırık), mağaza, etkinlik | Kart yükselişi |
| **Seyir Bileti** (standart) | Başarım +1, mağaza (160 puan), mesaj ödülü | Standart afiş, 1 çekiliş |
| **Işık Bileti** (sınırlı) | Ortak kademe ≥ 4 +1, mağaza, etkinlik mağazaları, geçiş hediyesi 10 | Sınırlı afiş, 1 çekiliş |
| **Randevu Bileti** | Günde 3'e tamamlanır (birikmez), mağaza | DAL randevusu |
| **Sarsıntı Kristali / Sis Jetonu** | DAL / LotM etkinlik görevleri | Etkinlik mağazası; bitişte 2 puan / jeton |
| **Öz, formül, Yardımcı Malzeme** | Tingen Pazarı, Tingen macerası, mesajlar | LotM sekans ilerlemesi |
| **Yıldız Tozu** | Kopyalar (değişmedi) | Toz sekmesi: seçmeli 4★ (30), 5★ (180), biletler, Anı |

Çekiliş fiyatı 160 / 1.600 değişmedi. Bilet yoksa puan kullanılır.
Hediye: kabul edilmiş arkadaşa, günde en fazla 3, posta ile.

## Aktif bir oyuncunun geliri (hedef)
| Kaynak | Sıklık | Puan | Not |
|---|---|---|---|
| 4 günlük görev × 15 | günde | 60 | 04:00 TR'de yenilenir |
| Görev bonusu (Lefi'den alınır) | günde | 40 | 4 görev bitince |
| Aylık giriş takvimi | günde | ~20 | 7., 14., 21. ve 28. günde 60 |
| Mini etkinlik (oyunlar) | günde | ≤ 60 | Grupça üst sınır (canlıda var) |
| Keşif (2 yuva) | günde | ~60 | 4 / 8 / 20 saat: 20 / 35 / 60 |
| **Günlük toplam** | | **≈ 240** | ≈ 1,5 çekiliş |
| Haftalık görevler (4 × 40) | haftada | 160 | |
| Ortak hedef (topluluk çubuğu) | haftada | ≤ 150 | Katkı veren herkese |
| **Haftalık toplam** | | **≈ 1.990** | ≈ 12 çekiliş |
| Sezon kartı (50 seviye, 6 hafta) | sezonda | 2.400 | ≈ 400 / hafta |
| Hikâye ilk okuma (240 bölüm × 20) | tek sefer | 4.800 | Son sayfaya varınca, sunucu doğrular |
| Başarımlar | tek sefer | 5–50 her biri | |

**Ayda ≈ 55 ücretsiz çekiliş.** Garanti 90. çekilişte olduğu için aktif oyuncu yaklaşık 6–7 haftada bir 5★ kesin alır. Şans yardım ederse daha sık.

> Karşılaştırma: tür genelinde ücretsiz oyuncu ayda 40–60 çekiliş yapar. Bu hedef o aralığın içinde.

## Üst sınırlar ve bekleme süreleri (kötüye kullanıma karşı)
- **Günlük kazanç tavanı**: 600 puan (bütün kaynaklar toplam; canlıda var).
- Her kaynak sunucudaki listede tanımlı: tutar, dönem (gün / hafta / tek), grup (canlıda var: `odul_kaynak`).
- Gün sınırı **04:00 Türkiye saati**; hafta Pazartesi 04:00.
- **Keşif**: bitiş zamanını sunucu yazar; erken toplama reddedilir; aynı kart iki keşifte olamaz; en fazla 2 yuva (Rütbe 20'de 3).
- **Giriş takvimi**: günde bir; kaçırılan gün sonradan alınamaz (takvim ay sonunda sıfırlanır).
- **Hediye**: yalnız arkadaşa, arkadaşlık en az 3 günlük olmalı, günde 3 gönderim ve 1.000 puan (canlıda: 500 / gönderim, 3 / gün, 1.000 / gün).
  Öneri: sonraki adımda arkadaş başına günde 1 hediye ve hesap yaşı ≥ 3 gün şartı.
- **Yıldız Tozu mağazası**: çekiliş hakkı ayda en fazla 5.
- **Sezon kartı**: Mühür XP haftalık tavanı 10.000; sezon bitince XP sıfırlanır, alınmamış ödüller postaya gelir (30 gün).
- **Ortak hedef**: katkı, görev tamamlamaktan gelir (doğrudan puan yatırma yok); ödül yalnız katkısı olanlara.
- Her RPC kullanıcı başına dakikada ≤ 30 istek (sunucu tarafı sayaç).

## Harcama yerleri
| Yer | Fiyat |
|---|---|
| Çekiliş ×1 / ×10 | 160 / 1.600 (değişmez) |
| Mağaza süsleri (çerçeve, tema, rozet) | 250 – 5.000 |
| Kart güçlendirme / yükseltme | canlıdaki fiyatlar |
| Yıldız Tozu mağazası | 5 toz = 1 çekiliş, 30 toz = seçmeli 4★, 20 toz = ad kartı |

## Onay gereken kararlar
1. Günlük hedef ≈ 240 puan (≈ 1,5 çekiliş) uygun mu?
2. Yıldız Tozu adı ve dönüşüm oranları.
3. Hediye kurallarının sıkılaştırılması (arkadaş başına günde 1, hesap yaşı ≥ 3 gün).
