# Puan güvenliği — tasarım notu

Dosya: `puan-guvenligi-kurulum.sql`. Sahibinin onayıyla uygulandı (migration `puan_guvenligi`).

## Sorun
| # | Bulgu | Etkisi |
|---|---|---|
| 1 | `wallet_earn(p_amount, p_reason)` 1–200 arası her tutarı ve her açıklamayı kabul ediyor | Konsoldan çağıran biri günde 600 puan (≈3,75 çekiliş) alır |
| 2 | `wallet_send` tek seferde 1.000.000 puana kadar izin veriyor, günlük sınır yok | Son 60 günde 12 gönderimle 6,5 milyon puan el değiştirdi |
| 3 | Günlük giriş / görev durumu cihazda (`localStorage`) | Depolama silinince ödül yeniden istenebiliyor |
| 4 | Sunucu hata verince puan cihaza ve `lef_points` tablosuna yazılıyordu | Bu PR'da istemciden kaldırıldı |

## Çözüm
- **Ödül kaynakları listesi (`odul_kaynak`)**: her kaynağın en fazla tutarı ve dönemi (`gun` / `hafta` / `tek`) sunucuda.
  Listede olmayan açıklama reddedilir. Tarayıcının gönderdiği tutar en fazla tanımlı tutar kadar kabul edilir.
- **Bir kez alma**: `gun` kaynağı günde bir, `hafta` haftada bir, `tek` hesap başına bir kez. 3. madde böylece etkisiz kalır.
- **Mini oyunlar** (Sınav, XO, Refleks) tekrar oynanabilir; grupça günde en fazla 60 puan.
- **Gün başlangıcı**: Türkiye saatiyle 04:00 (günlük görevlerle aynı).
- **Günlük toplam sınır**: 600 (değişmedi).
- **Puan gönderme**: tek seferde ≤ 500, günde ≤ 3 gönderim ve toplam ≤ 1.000. Yönetici rolü (`roles.is_admin`) muaf.
- **Paralel istekler**: kullanıcının cüzdan satırı `FOR UPDATE` ile kilitlenir; aynı anda gelen iki istek sırayla işlenir, ikincisi `zaten_alindi` alır.
- **`lef_points`**: istemciden yazma kapatılır; tablo silinmez.
- Fonksiyon adları ve parametreler aynı kalır; site kodu değişmeden çalışır.

## Bilinçli sınırlar (geçici çözüm)
- Mini oyun puanını hâlâ tarayıcı bildiriyor (oyun sunucuda oynanmıyor). Zarar günde 60 puanla sınırlı.
- Günlük girişin seri bonusu (20 + seri×5) tarayıcıda hesaplanıyor; sunucu en fazla 55 verir.
- Kalıcı çözüm Bölüm 3'te: aylık giriş takvimi ve günlük görevler tamamen sunucuda (ilerleme + ödül).

## Kontroller
- Derleme: SQL geri alınan bir işlem içinde canlı veritabanında derlendi. Gün ve hafta başı 04:00 TR olarak doğru hesaplandı. Hiçbir değişiklik kalmadı.
- Davranış testleri: canlı veritabanında, iki geçici sahte kullanıcıyla, sonunda tamamen geri alınan bir işlem içinde yapıldı (gerçek üye verisine dokunulmadı):

| Test | Sonuç |
|---|---|
| Günlük giriş ilk kez | +55 |
| Aynı gün ikinci kez | `zaten_alindi` |
| Tanımsız açıklama ("hile") | `invalid` |
| Görev ödülünü 200 olarak iste (tanımlı 10) | yalnız +10 verildi |
| Sınav 30 + 30, sonra Refleks | 60'tan sonra `limit` |
| Tek seferlik ödülü ikinci kez | `zaten_alindi` |
| 501 puan gönder | `invalid` |
| 400 + 400 gönder, sonra 300 (toplam 1.100) | üçüncü `limit` |
| 3. gönderim 100, sonra 4. gönderim | 4. `limit` |

- Henüz yapılamayanlar (test hesabı gerekiyor):
  1. Aynı günlük ödülü iki kez iste → ikincisi `zaten_alindi`.
  2. Aynı ödülü 10 paralel istekle iste → yalnız 1 kayıt (kilit mantığı kodda var, gerçek paralel istekle denenmedi).
  3. Tanımsız açıklama (`"hile"`) → `invalid`.
  4. Mini oyun toplamı 60'ı geçmeye çalış → `limit`.
  5. 501 puan gönder → `invalid`; günde 4. gönderim → `limit`.
  6. Saat 03:59 / 04:01 sınırı (TR) → gün değişimi doğru.
