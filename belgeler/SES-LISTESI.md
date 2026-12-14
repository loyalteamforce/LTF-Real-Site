# Ses alışveriş listesi

`ses.js` tek ses arayüzü olarak kalacak (`window.__lefSes.play('anahtar')`).
Dosya varsa onu çalacak, yoksa bugünkü sentez yedek olarak çalışacak.
Dosyalar `assets/audio/ui/` ve `assets/audio/muzik/` altına gelir, `assets/manifest.json`'a lisansıyla yazılır.

## Teknik kurallar
- **Biçim**: arayüz sesleri `.mp3`, 48 kHz, mono, 128 kbps. Müzik `.mp3`, stereo, 192 kbps.
- **Ses seviyesi**:
  - Arayüz sesleri tepe −3 dBFS'yi geçmez, birbirine yakın seviyede olur.
  - Müzik yaklaşık −18 LUFS olur.
- **Süre**:
  - Gündelik sesler 40–250 ms; kuru, kısa, yumuşak olur, yankı olmaz.
  - Uzun yankı yalnız çekiliş ve ödül anlarındaki seslerde olur.
- **Döngüler**: müzik dikişsiz döner; başı ve sonu aynı vuruşa oturur.
- **Lisans**: yalnız CC0 ya da açıkça ticari kullanıma izin veren telifsiz lisans.
  - Her dosyanın kaynak bağlantısı ve lisansı `CREDITS.md`'ye yazılır.
  - Oyunlardan alınmış ses kesinlikle yok.

## Önerilen kaynaklar
| Kaynak | Lisans | İçinde ne var |
|---|---|---|
| Kenney — *Interface Sounds*, *UI Audio*, *Impact Sounds* (kenney.nl) | CC0 | Tık, sekme, onay, hata, kâğıt, cam |
| Freesound.org (filtre: *Creative Commons 0*) | CC0 | Çan, kristal, rüzgâr, kar sesi |
| Sonniss GDC Game Audio Bundle | Telifsiz, ticari serbest | Sinematik çarpma, parıltı |
| OpenGameArt.org (filtre: CC0) | CC0 | Müzik döngüleri |
| Müzik için en iyisi: ısmarlama beste | Sahibine devredilir | Menü / çekiliş / etkinlik temaları |

## Arayüz sesleri
| Anahtar | Ne zaman | Süre | Karakter | Arama kelimeleri |
|---|---|---|---|---|
| `tik` | Her düğme | 40–80 ms | Yumuşak, kuru, ahşap ya da cam dokunuşu | ui click soft, glass tap |
| `sekme` | Sekme / menü değişimi | 60–120 ms | Hafif hışırtı + tık | ui switch, page flick |
| `ac` | Panel açılır | 120–200 ms | Yukarı doğru hafif hava | ui open whoosh soft |
| `kapat` | Panel kapanır | 100–180 ms | `ac`'ın aşağı inen eşi | ui close whoosh soft |
| `geri` | Geri oku | 60–100 ms | `tik`'ten bir ton aşağı | ui back click |
| `hata` | Hata / kilitli | 120–200 ms | Kısa, kibar, iki nota aşağı | ui error soft |
| `onay` | Kaydet / onayla | 120–200 ms | Temiz iki nota yukarı | ui confirm chime |
| `kirmizi-nokta` | Yeni ödül var | 80–150 ms | Tek ince çan | notification ping soft |
| `bildirim` | Üstten bildirim | 150–250 ms | Yumuşak çan | notification bell soft |
| `gonder` / `mesaj` | Sohbet | 60–120 ms | Kabarcık / hafif pop | message send pop |
| `yaziyor` | Daktilo efekti (diyalog) | 20–40 ms | Çok kısa tık, rastgele perde | typewriter blip |
| `sayfa` | Hikâye sayfası | 150–300 ms | Kâğıt çevirme | page turn paper |
| `damga` | Giriş takvimi / bölüm bitti | 200–350 ms | Mühür basma, tok | stamp thud |
| `satin` | Mağaza alımı | 250–400 ms | Para + çan | coin purchase chime |
| `esya` | "Eşya alındı" | 400–700 ms | Parlak çan + parıltı | item obtained sparkle |
| `seviye` | Rütbe / sezon seviyesi | 1–1,5 sn | Yükselen akor (büyük an: yankı serbest) | level up fanfare short |

## Çekiliş sesleri (büyük an: yankı serbest)
| Anahtar | Ne zaman | Süre | Karakter |
|---|---|---|---|
| `kayan` | Kayan yıldız düşer | 1,5–2 sn | Hava + yükselen parıltı |
| `patlama` | Yıldız çarpar | 0,6–1 sn | Yumuşak, derin çarpma (sert patlama değil) |
| `yildiz3` | 3★ kart | 0,5 sn | Mavi: tek çan |
| `yildiz4` | 4★ kart | 0,8 sn | Mor: iki çan |
| `yildiz5` | 5★ kart | 1,2 sn | Altın: üçlü çan + koro havası |
| `kart` | Kart döner / iner | 150–300 ms | Kâğıt-cam dönmesi |
| `sonuc` | 10'lu sonuç ekranı | 0,8 sn | Kapanış akoru |

## Müzik
| Anahtar | Nerede | Süre | Karakter |
|---|---|---|---|
| `muzik/menu` | Lobi ve menüler | 90–150 sn döngü | Sakin orkestra + piyano, 70–85 BPM, re majör (bugünkü `tema.mp3` geçici) |
| `muzik/cekilis` | Çekiliş ekranı | 60–90 sn döngü | Merak uyandıran, yıldızlı, arp + yaylılar |
| `muzik/etkinlik-kis` | Kış etkinliği | 90–120 sn döngü | Çan, celesta, sıcak yaylılar |
| `muzik/hikaye` | Okuyucu / sahne modu | 120 sn döngü | Çok sade, piyano + pad |
| `ortam/kar` | Lobi kış ambiyansı (isteğe bağlı) | 30 sn döngü | Hafif rüzgâr, kar |

Müzik geçişleri: ekran değişiminde 600 ms çapraz geçiş. Sekme gizlenince müzik duraklar. Ayarlarda müzik ve ses ayrı kaydırıcılar olur.
