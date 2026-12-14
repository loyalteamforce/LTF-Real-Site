# Resim alışveriş listesi

Toplam **221** resim. Tam liste ve her birinin yapay zekâ komutu: `belgeler/varlik-listesi.csv` (Excel / Google Sheets ile açılır).

## Teslim kuralları
- Biçim: WebP (kalite 85) ya da PNG; şeffaf olanlar alfa kanallı. Verilen boyut 2× boyuttur, 1× sürümü site otomatik üretir.
- Dosya adı: id'nin `/` sonrası (ör. `kart/kunuri--kemal` → `assets/art/cards/kunuri--kemal.webp`).
- Her dosya `assets/manifest.json`'a lisans ve kaynakla eklenir; ekleme işini ben yaparım, sen dosyayı ve kaynağını ver.
- Yapay zekâ ile üretilen her resmi sen onaylarsın; onaysız resim yayına çıkmaz.
- Tüm komutların sonuna eklenecek negatif komut: `photo, 3d render, chibi, extra fingers, deformed hands, text, letters, signature, watermark, frame, border`

## Ortak stil
`anime cel-shaded gacha game character splash art, clean confident line art, soft painterly lighting, rich but controlled colors, high detail costume, original character design, no text, no logo, no watermark`

## Özet
| Klasör | Adet | Örnek boyut |
|---|---|---|
| `assets/art/bg` | 16 | 2560×1440 + 1440×2560 |
| `assets/art/ui` | 15 | 1600×2400 |
| `assets/art/cards` | 120 | 1200×1800 |
| `assets/art/covers` | 30 | 1200×1800 |
| `assets/art/banners` | 6 | 1600×600 |
| `assets/art/namecards` | 12 | 1680×800 |
| `assets/art/icons` | 6 | 256×256 |
| `assets/art/stickers` | 16 | 512×512 |

## Öncelik (yer tutucuyu en çok gösteren)
1. `bg/lobi`, `ui/lefi-tam`, `ui/lefi-dugme`: lobi ve ana menü için gerekli.
2. 8 adet 5★ kart + `afis/etkinlik`: çekiliş ekranı.
3. 30 hikâye kapağı.
4. Kalan kartlar, ad kartları, ikonlar, çıkartmalar.

## `assets/art/bg`

| id | Ne | Piksel | Oran | Şeffaf | Sanat yönü | Durum |
|---|---|---|---|---|---|---|
| `bg/lobi` | Lobi arka planı (kış) | 2560×1440 + 1440×2560 | 16:9 ve 9:16 | Hayır | Karlı bir LTF kalesinin avlusu, alacakaranlık, sıcak fener ışığı. Ortada karakterin duracağı boş alan; sol üst ve sağ üst sade (arayüz düğmeleri gelecek). | Yer tutucu |
| `bg/baslik` | Başlık ekranı | 2560×1440 + 1440×2560 | 16:9 ve 9:16 | Hayır | Uzaktan kale ve gökyüzü, ortada logo için boş alan, altta "Dokun" yazısı için sakin alan. | Yer tutucu |
| `bg/yukleme-1` | Yükleme ekranı 1 | 1920×1080 + 1080×1920 | 16:9 ve 9:16 | Hayır | kart koleksiyonu kitaplığı; alt üçte birde ipucu yazısı için sakin alan. | Yer tutucu |
| `bg/yukleme-2` | Yükleme ekranı 2 | 1920×1080 + 1080×1920 | 16:9 ve 9:16 | Hayır | ay ışığında okuma odası; alt üçte birde ipucu yazısı için sakin alan. | Yer tutucu |
| `bg/yukleme-3` | Yükleme ekranı 3 | 1920×1080 + 1080×1920 | 16:9 ve 9:16 | Hayır | etkinlik meydanı, kış festivali; alt üçte birde ipucu yazısı için sakin alan. | Yer tutucu |
| `bg/yukleme-4` | Yükleme ekranı 4 | 1920×1080 + 1080×1920 | 16:9 ve 9:16 | Hayır | yıldız gözlem kulesi; alt üçte birde ipucu yazısı için sakin alan. | Yer tutucu |
| `bg/yukleme-5` | Yükleme ekranı 5 | 1920×1080 + 1080×1920 | 16:9 ve 9:16 | Hayır | karlı dağ geçidi; alt üçte birde ipucu yazısı için sakin alan. | Yer tutucu |
| `harita/kesif` | Keşif haritası | 2560×1440 | 16:9 | Hayır | Kuşbakışı fantastik harita; 8 konum için açık alanlar, yazı yok. | Yer tutucu |
| `harita/yer-1` | Keşif yeri: Nil kıyısı | 800×450 | 16:9 | Hayır | Nil kıyısı küçük resmi. | Yer tutucu |
| `harita/yer-2` | Keşif yeri: Bozkır | 800×450 | 16:9 | Hayır | Bozkır küçük resmi. | Yer tutucu |
| `harita/yer-3` | Keşif yeri: Liman | 800×450 | 16:9 | Hayır | Liman küçük resmi. | Yer tutucu |
| `harita/yer-4` | Keşif yeri: Dağ geçidi | 800×450 | 16:9 | Hayır | Dağ geçidi küçük resmi. | Yer tutucu |
| `harita/yer-5` | Keşif yeri: Kütüphane | 800×450 | 16:9 | Hayır | Kütüphane küçük resmi. | Yer tutucu |
| `harita/yer-6` | Keşif yeri: Tapınak | 800×450 | 16:9 | Hayır | Tapınak küçük resmi. | Yer tutucu |
| `harita/yer-7` | Keşif yeri: Orman | 800×450 | 16:9 | Hayır | Orman küçük resmi. | Yer tutucu |
| `harita/yer-8` | Keşif yeri: Kale | 800×450 | 16:9 | Hayır | Kale küçük resmi. | Yer tutucu |

## `assets/art/ui`

| id | Ne | Piksel | Oran | Şeffaf | Sanat yönü | Durum |
|---|---|---|---|---|---|---|
| `ui/lefi-tam` | Lefi tam boy | 1600×2400 | 2:3 | Evet (PNG / WebP alfa) | Özgün yol arkadaşı: havada süzülen küçük tilki ruhu; krem kürk, altın uçlu kuyruk, kalkan biçimli küçük altın kolye. İnsan peri değil. | Yer tutucu |
| `ui/lefi-normal` | Lefi büst — normal | 1024×1024 | 1:1 | Evet | Diyalog kutusu için göğüsten yukarı, aynı açı ve ışık; altı ifade birbirinin aynısı olsun, yalnız yüz değişsin. | Yer tutucu |
| `ui/lefi-mutlu` | Lefi büst — mutlu | 1024×1024 | 1:1 | Evet | Diyalog kutusu için göğüsten yukarı, aynı açı ve ışık; altı ifade birbirinin aynısı olsun, yalnız yüz değişsin. | Yer tutucu |
| `ui/lefi-saskin` | Lefi büst — saskin | 1024×1024 | 1:1 | Evet | Diyalog kutusu için göğüsten yukarı, aynı açı ve ışık; altı ifade birbirinin aynısı olsun, yalnız yüz değişsin. | Yer tutucu |
| `ui/lefi-dusunceli` | Lefi büst — dusunceli | 1024×1024 | 1:1 | Evet | Diyalog kutusu için göğüsten yukarı, aynı açı ve ışık; altı ifade birbirinin aynısı olsun, yalnız yüz değişsin. | Yer tutucu |
| `ui/lefi-uzgun` | Lefi büst — uzgun | 1024×1024 | 1:1 | Evet | Diyalog kutusu için göğüsten yukarı, aynı açı ve ışık; altı ifade birbirinin aynısı olsun, yalnız yüz değişsin. | Yer tutucu |
| `ui/lefi-kizgin` | Lefi büst — kizgin | 1024×1024 | 1:1 | Evet | Diyalog kutusu için göğüsten yukarı, aynı açı ve ışık; altı ifade birbirinin aynısı olsun, yalnız yüz değişsin. | Yer tutucu |
| `ui/lefi-dugme` | Lefi menü düğmesi | 256×256 | 1:1 | Evet | Sol üstteki yuvarlak düğme için Lefi baş ikonu, sade. | Yer tutucu |
| `ui/kart-arka` | Kart arka yüzü | 1200×1800 | 2:3 | Hayır | Koyu lacivert zemin, ortada altın LTF kalkanı, ince çerçeve. Parlama yok. | Yer tutucu |
| `cerceve/01` | Avatar çerçevesi: Altın | 512×512 | 1:1 | Evet | Yuvarlak avatarın çevresine oturur; iç daire tamamen boş (çap %72). | Yer tutucu |
| `cerceve/02` | Avatar çerçevesi: Gümüş | 512×512 | 1:1 | Evet | Yuvarlak avatarın çevresine oturur; iç daire tamamen boş (çap %72). | Yer tutucu |
| `cerceve/03` | Avatar çerçevesi: Kış | 512×512 | 1:1 | Evet | Yuvarlak avatarın çevresine oturur; iç daire tamamen boş (çap %72). | Yer tutucu |
| `cerceve/04` | Avatar çerçevesi: Kızıl | 512×512 | 1:1 | Evet | Yuvarlak avatarın çevresine oturur; iç daire tamamen boş (çap %72). | Yer tutucu |
| `cerceve/05` | Avatar çerçevesi: Gece | 512×512 | 1:1 | Evet | Yuvarlak avatarın çevresine oturur; iç daire tamamen boş (çap %72). | Yer tutucu |
| `cerceve/06` | Avatar çerçevesi: Sakura | 512×512 | 1:1 | Evet | Yuvarlak avatarın çevresine oturur; iç daire tamamen boş (çap %72). | Yer tutucu |

## `assets/art/cards`

| id | Ne | Piksel | Oran | Şeffaf | Sanat yönü | Durum |
|---|---|---|---|---|---|---|
| `kart/kirmizi-iplik--mira` | Kart: Kleopatra (5★) | 1200×1800 | 2:3 | Hayır | Kleopatra — Mısır'ın son kraliçesi, Eski Mısır · MÖ 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sakura-yagmuru--hana` | Kart: II. Ramses (5★) | 1200×1800 | 2:3 | Hayır | II. Ramses — Büyük firavun, Eski Mısır · MÖ 13. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/soguk-intikam--ruzgar` | Kart: Nefertiti (5★) | 1200×1800 | 2:3 | Hayır | Nefertiti — Mısır kraliçesi, Eski Mısır · MÖ 14. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/siyah-kugu--asya` | Kart: Tomris (5★) | 1200×1800 | 2:3 | Hayır | Tomris — Massaget kraliçesi, Orta Asya · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-raunt--taran` | Kart: Mete Han (5★) | 1200×1800 | 2:3 | Hayır | Mete Han — Büyük Hun hükümdarı, Asya Hun · MÖ 2. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kunuri--kemal` | Kart: Büyük İskender (5★) | 1200×1800 | 2:3 | Hayır | Büyük İskender — Makedon kralı, Makedonya · MÖ 4. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kurtulus-vapuru--deniz` | Kart: Gılgamış (5★) | 1200×1800 | 2:3 | Hayır | Gılgamış — Uruk kralı, destan kahramanı, Sümer · MÖ 27. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/zafer-safagi--yaren` | Kart: Hatşepsut (5★) | 1200×1800 | 2:3 | Hayır | Hatşepsut — Kadın firavun, Eski Mısır · MÖ 15. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-mektup--eren` | Kart: Tutankamon (4★) | 1200×1800 | 2:3 | Hayır | Tutankamon — Genç firavun, Eski Mısır · MÖ 14. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/yagmurdan-sonra--selin` | Kart: Ahenaton (4★) | 1200×1800 | 2:3 | Hayır | Ahenaton — Güneş firavunu, Eski Mısır · MÖ 14. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/veda-treni--defne` | Kart: İmhotep (4★) | 1200×1800 | 2:3 | Hayır | İmhotep — Mimar ve hekim, Eski Mısır · MÖ 27. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/gumus-yuzuk--zeynep` | Kart: III. Thutmose (4★) | 1200×1800 | 2:3 | Hayır | III. Thutmose — Savaşçı firavun, Eski Mısır · MÖ 15. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/yarim-kalan-sarki--deniz` | Kart: Keops (4★) | 1200×1800 | 2:3 | Hayır | Keops — Büyük Piramit'in firavunu, Eski Mısır · MÖ 26. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/ay-isiginda-soz--ela` | Kart: Nefertari (4★) | 1200×1800 | 2:3 | Hayır | Nefertari — II. Ramses'in kraliçesi, Eski Mısır · MÖ 13. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kalbimin-kapisi--nehir` | Kart: Akadlı Sargon (4★) | 1200×1800 | 2:3 | Hayır | Akadlı Sargon — İlk imparatorluğun kurucusu, Akad · MÖ 24. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/gece-yarisi-bulusmasi--su` | Kart: Hammurabi (4★) | 1200×1800 | 2:3 | Hayır | Hammurabi — Kanun koyucu kral, Babil · MÖ 18. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/golgelerin-hesabi--derya` | Kart: Enheduanna (4★) | 1200×1800 | 2:3 | Hayır | Enheduanna — Tarihin ilk bilinen şairi, Akad · MÖ 23. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kirik-ayna--ipek` | Kart: Büyük Kiros (4★) | 1200×1800 | 2:3 | Hayır | Büyük Kiros — Pers imparatoru, Pers · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kullerden-donus--cemre` | Kart: Leonidas (4★) | 1200×1800 | 2:3 | Hayır | Leonidas — Sparta kralı, Sparta · MÖ 5. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/pasli-zincir--yusuf` | Kart: Hannibal (4★) | 1200×1800 | 2:3 | Hayır | Hannibal — Kartacalı komutan, Kartaca · MÖ 3. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sessiz-tanik--sedef` | Kart: Spartaküs (4★) | 1200×1800 | 2:3 | Hayır | Spartaküs — İsyancı gladyatör, Roma · MÖ 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/zehirli-miras--elif` | Kart: Jül Sezar (4★) | 1200×1800 | 2:3 | Hayır | Jül Sezar — Romalı komutan, Roma · MÖ 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/enkaz--lal` | Kart: Attila (4★) | 1200×1800 | 2:3 | Hayır | Attila — Avrupa Hun hükümdarı, Avrupa Hun · 5. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kizil-ufuk--ayla` | Kart: Bilge Kağan (4★) | 1200×1800 | 2:3 | Hayır | Bilge Kağan — Göktürk kağanı, Göktürk · 8. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sessiz-hendek--hasan` | Kart: Tonyukuk (4★) | 1200×1800 | 2:3 | Hayır | Tonyukuk — Göktürk veziri, Göktürk · 8. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-cephe--tegmen-ferda` | Kart: Boudica (4★) | 1200×1800 | 2:3 | Hayır | Boudica — İsyancı kraliçe, Britanya · 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kar-altinda--yusuf` | Kart: Zenobia (4★) | 1200×1800 | 2:3 | Hayır | Zenobia — Palmira kraliçesi, Palmira · 3. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/istiklal-yolu--elif` | Kart: Asurbanipal (4★) | 1200×1800 | 2:3 | Hayır | Asurbanipal — Kütüphaneci kral, Asur · MÖ 7. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sancak-altinda--emre` | Kart: II. Nebukadnezar (4★) | 1200×1800 | 2:3 | Hayır | II. Nebukadnezar — Babil kralı, Babil · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/dicle-nin-kiyisinda--kamil` | Kart: Kral Midas (4★) | 1200×1800 | 2:3 | Hayır | Kral Midas — Frigya kralı, Frigya · MÖ 8. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kirmizi-iplik--doruk` | Kart: Ahmose (3★) | 1200×1800 | 2:3 | Hayır | Ahmose — Firavun, Eski Mısır · MÖ 16. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kirmizi-iplik--safiye-nine` | Kart: III. Amenhotep (3★) | 1200×1800 | 2:3 | Hayır | III. Amenhotep — Firavun, Eski Mısır · MÖ 14. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kirmizi-iplik--yuzbasi-aras` | Kart: I. Seti (3★) | 1200×1800 | 2:3 | Hayır | I. Seti — Firavun, Eski Mısır · MÖ 13. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-mektup--lale` | Kart: Merneptah (3★) | 1200×1800 | 2:3 | Hayır | Merneptah — Firavun, Eski Mısır · MÖ 13. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-mektup--kemalettin-bey` | Kart: Tiye (3★) | 1200×1800 | 2:3 | Hayır | Tiye — Kraliçe, Eski Mısır · MÖ 14. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-mektup--yasar-usta` | Kart: Ankhesenamun (3★) | 1200×1800 | 2:3 | Hayır | Ankhesenamun — Kraliçe, Eski Mısır · MÖ 14. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/yagmurdan-sonra--barkin` | Kart: Djoser (3★) | 1200×1800 | 2:3 | Hayır | Djoser — Basamaklı piramidin firavunu, Eski Mısır · MÖ 27. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/yagmurdan-sonra--nermin-hoca` | Kart: Snefru (3★) | 1200×1800 | 2:3 | Hayır | Snefru — Piramit kurucusu firavun, Eski Mısır · MÖ 26. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/yagmurdan-sonra--cem` | Kart: Kefren (3★) | 1200×1800 | 2:3 | Hayır | Kefren — Firavun, Eski Mısır · MÖ 26. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/veda-treni--kuzey` | Kart: Mikerinos (3★) | 1200×1800 | 2:3 | Hayır | Mikerinos — Firavun, Eski Mısır · MÖ 25. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/veda-treni--ilyas-amca` | Kart: Narmer (3★) | 1200×1800 | 2:3 | Hayır | Narmer — Mısır'ı birleştiren kral, Eski Mısır · MÖ 31. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/veda-treni--ada` | Kart: II. Pepi (3★) | 1200×1800 | 2:3 | Hayır | II. Pepi — Firavun, Eski Mısır · MÖ 23. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/gumus-yuzuk--kaan` | Kart: Teti (3★) | 1200×1800 | 2:3 | Hayır | Teti — Firavun, Eski Mısır · MÖ 24. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/gumus-yuzuk--garbis-usta` | Kart: Ptahhotep (3★) | 1200×1800 | 2:3 | Hayır | Ptahhotep — Bilge vezir, Eski Mısır · MÖ 25. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/gumus-yuzuk--hulya-hanim` | Kart: Sinuhe (3★) | 1200×1800 | 2:3 | Hayır | Sinuhe — Saray görevlisi, Eski Mısır · MÖ 20. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/yarim-kalan-sarki--arda` | Kart: Neferhotep (3★) | 1200×1800 | 2:3 | Hayır | Neferhotep — Firavun, Eski Mısır · MÖ 18. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/yarim-kalan-sarki--melis` | Kart: Senenmut (3★) | 1200×1800 | 2:3 | Hayır | Senenmut — Mimar, Eski Mısır · MÖ 15. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/yarim-kalan-sarki--fikret-bey` | Kart: Kagemni (3★) | 1200×1800 | 2:3 | Hayır | Kagemni — Vezir, Eski Mısır · MÖ 24. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/ay-isiginda-soz--kerem` | Kart: Ani (3★) | 1200×1800 | 2:3 | Hayır | Ani — Katip, Eski Mısır · MÖ 13. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/ay-isiginda-soz--hasan-reis` | Kart: Meritaten (3★) | 1200×1800 | 2:3 | Hayır | Meritaten — Prenses, Eski Mısır · MÖ 14. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/ay-isiginda-soz--binbasi-nazmi` | Kart: Nebamun (3★) | 1200×1800 | 2:3 | Hayır | Nebamun — Katip, Eski Mısır · MÖ 14. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sakura-yagmuru--emir` | Kart: Rahotep (3★) | 1200×1800 | 2:3 | Hayır | Rahotep — Prens, Eski Mısır · MÖ 26. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sakura-yagmuru--nazmi-dede` | Kart: Nofret (3★) | 1200×1800 | 2:3 | Hayır | Nofret — Prenses, Eski Mısır · MÖ 26. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sakura-yagmuru--aiko` | Kart: Sobekneferu (3★) | 1200×1800 | 2:3 | Hayır | Sobekneferu — Kadın firavun, Eski Mısır · MÖ 18. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kalbimin-kapisi--mert` | Kart: I. Psamtik (3★) | 1200×1800 | 2:3 | Hayır | I. Psamtik — Firavun, Eski Mısır · MÖ 7. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kalbimin-kapisi--riza-usta` | Kart: Taharka (3★) | 1200×1800 | 2:3 | Hayır | Taharka — Kuşlu firavun, Eski Mısır · MÖ 7. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kalbimin-kapisi--selahattin-bey` | Kart: Piye (3★) | 1200×1800 | 2:3 | Hayır | Piye — Kuşlu kral, Eski Mısır · MÖ 8. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/gece-yarisi-bulusmasi--mavi` | Kart: Hor-Aha (3★) | 1200×1800 | 2:3 | Hayır | Hor-Aha — Firavun, Eski Mısır · MÖ 31. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/gece-yarisi-bulusmasi--tunc` | Kart: Kamose (3★) | 1200×1800 | 2:3 | Hayır | Kamose — Firavun, Eski Mısır · MÖ 16. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/gece-yarisi-bulusmasi--gulten-teyze` | Kart: II. Mentuhotep (3★) | 1200×1800 | 2:3 | Hayır | II. Mentuhotep — Firavun, Eski Mısır · MÖ 21. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/golgelerin-hesabi--kaan` | Kart: Seneb (3★) | 1200×1800 | 2:3 | Hayır | Seneb — Saray görevlisi, Eski Mısır · MÖ 25. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/golgelerin-hesabi--ferit-bey` | Kart: Ur-Nammu (3★) | 1200×1800 | 2:3 | Hayır | Ur-Nammu — Ur kralı, Sümer · MÖ 21. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/golgelerin-hesabi--nazli` | Kart: Gudea (3★) | 1200×1800 | 2:3 | Hayır | Gudea — Lagaş beyi, Sümer · MÖ 22. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/soguk-intikam--kaptan-hazar` | Kart: Şulgi (3★) | 1200×1800 | 2:3 | Hayır | Şulgi — Ur kralı, Sümer · MÖ 21. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/soguk-intikam--ayaz` | Kart: Naram-Sin (3★) | 1200×1800 | 2:3 | Hayır | Naram-Sin — Akad kralı, Akad · MÖ 23. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/soguk-intikam--kezban-nine` | Kart: Ziusudra (3★) | 1200×1800 | 2:3 | Hayır | Ziusudra — Tufan kahramanı, Sümer · efsane. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kirik-ayna--leyla-sezer` | Kart: Puabi (3★) | 1200×1800 | 2:3 | Hayır | Puabi — Ur kraliçesi, Sümer · MÖ 26. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kirik-ayna--cagan` | Kart: Kubaba (3★) | 1200×1800 | 2:3 | Hayır | Kubaba — Kiş kraliçesi, Sümer · MÖ 25. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kirik-ayna--bora` | Kart: Şammuramat (3★) | 1200×1800 | 2:3 | Hayır | Şammuramat — Asur kraliçesi, Asur · MÖ 9. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kullerden-donus--tolga-arman` | Kart: III. Tiglat-Pileser (3★) | 1200×1800 | 2:3 | Hayır | III. Tiglat-Pileser — Asur kralı, Asur · MÖ 8. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kullerden-donus--sinan` | Kart: Sanherib (3★) | 1200×1800 | 2:3 | Hayır | Sanherib — Asur kralı, Asur · MÖ 7. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kullerden-donus--melike` | Kart: III. Hattuşili (3★) | 1200×1800 | 2:3 | Hayır | III. Hattuşili — Hitit kralı, Hitit · MÖ 13. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/siyah-kugu--mira` | Kart: Puduhepa (3★) | 1200×1800 | 2:3 | Hayır | Puduhepa — Hitit kraliçesi, Hitit · MÖ 13. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/siyah-kugu--efe` | Kart: I. Şuppiluliuma (3★) | 1200×1800 | 2:3 | Hayır | I. Şuppiluliuma — Hitit kralı, Hitit · MÖ 14. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/siyah-kugu--renan-hanim` | Kart: II. Muvatalli (3★) | 1200×1800 | 2:3 | Hayır | II. Muvatalli — Hitit kralı, Hitit · MÖ 13. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/pasli-zincir--savci-nurettin` | Kart: Anitta (3★) | 1200×1800 | 2:3 | Hayır | Anitta — Kuşşara kralı, Anadolu · MÖ 17. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/pasli-zincir--esra` | Kart: Krezüs (3★) | 1200×1800 | 2:3 | Hayır | Krezüs — Lidya kralı, Lidya · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/pasli-zincir--komiser-haldun` | Kart: Alyattes (3★) | 1200×1800 | 2:3 | Hayır | Alyattes — Lidya kralı, Lidya · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-raunt--selma` | Kart: Mausolos (3★) | 1200×1800 | 2:3 | Hayır | Mausolos — Karya hükümdarı, Karya · MÖ 4. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-raunt--ilgaz` | Kart: Artemisia (3★) | 1200×1800 | 2:3 | Hayır | Artemisia — Karya kraliçesi, Karya · MÖ 4. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-raunt--cira` | Kart: I. Dara (3★) | 1200×1800 | 2:3 | Hayır | I. Dara — Pers kralı, Pers · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sessiz-tanik--orhan-usta` | Kart: Serhas (3★) | 1200×1800 | 2:3 | Hayır | Serhas — Pers kralı, Pers · MÖ 5. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sessiz-tanik--karahan` | Kart: II. Kambises (3★) | 1200×1800 | 2:3 | Hayır | II. Kambises — Pers kralı, Pers · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sessiz-tanik--guvercin` | Kart: Roksana (3★) | 1200×1800 | 2:3 | Hayır | Roksana — Baktriyalı prenses, Baktriya · MÖ 4. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/zehirli-miras--sungur-bey` | Kart: Perikles (3★) | 1200×1800 | 2:3 | Hayır | Perikles — Atinalı devlet adamı, Atina · MÖ 5. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/zehirli-miras--alkan` | Kart: Sokrates (3★) | 1200×1800 | 2:3 | Hayır | Sokrates — Filozof, Atina · MÖ 5. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/zehirli-miras--hatice-hanim` | Kart: Platon (3★) | 1200×1800 | 2:3 | Hayır | Platon — Filozof, Atina · MÖ 4. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/enkaz--kaya` | Kart: Aristoteles (3★) | 1200×1800 | 2:3 | Hayır | Aristoteles — Filozof, Atina · MÖ 4. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/enkaz--drago-yapi` | Kart: Arşimet (3★) | 1200×1800 | 2:3 | Hayır | Arşimet — Matematikçi, Sirakuza · MÖ 3. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/enkaz--doktor-aren` | Kart: Herodot (3★) | 1200×1800 | 2:3 | Hayır | Herodot — Tarihçi, Halikarnas · MÖ 5. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kunuri--umut` | Kart: Safo (3★) | 1200×1800 | 2:3 | Hayır | Safo — Şair, Midilli · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kunuri--cavus-berk` | Kart: Homeros (3★) | 1200×1800 | 2:3 | Hayır | Homeros — Destan şairi, İyonya · MÖ 8. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kunuri--min-ji` | Kart: Themistokles (3★) | 1200×1800 | 2:3 | Hayır | Themistokles — Atinalı komutan, Atina · MÖ 5. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kizil-ufuk--yuzbasi-orhan` | Kart: Hipokrat (3★) | 1200×1800 | 2:3 | Hayır | Hipokrat — Hekim, İstanköy · MÖ 5. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kizil-ufuk--doktor-sevim` | Kart: Pisagor (3★) | 1200×1800 | 2:3 | Hayır | Pisagor — Matematikçi, Sisam · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kizil-ufuk--poyraz` | Kart: Miletli Thales (3★) | 1200×1800 | 2:3 | Hayır | Miletli Thales — Filozof, Milet · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sessiz-hendek--tom` | Kart: Diyojen (3★) | 1200×1800 | 2:3 | Hayır | Diyojen — Filozof, Sinop · MÖ 4. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sessiz-hendek--cavus-ates` | Kart: Augustus (3★) | 1200×1800 | 2:3 | Hayır | Augustus — Roma imparatoru, Roma · MÖ 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sessiz-hendek--bulbul` | Kart: Neron (3★) | 1200×1800 | 2:3 | Hayır | Neron — Roma imparatoru, Roma · 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-cephe--bilal` | Kart: Trajan (3★) | 1200×1800 | 2:3 | Hayır | Trajan — Roma imparatoru, Roma · 2. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-cephe--onbasi-kerim` | Kart: Hadrian (3★) | 1200×1800 | 2:3 | Hayır | Hadrian — Roma imparatoru, Roma · 2. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/son-cephe--yuzbasi-lorant` | Kart: Marcus Aurelius (3★) | 1200×1800 | 2:3 | Hayır | Marcus Aurelius — Filozof imparator, Roma · 2. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kar-altinda--ismail` | Kart: Cicero (3★) | 1200×1800 | 2:3 | Hayır | Cicero — Hatip, Roma · MÖ 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kar-altinda--anna` | Kart: Livia (3★) | 1200×1800 | 2:3 | Hayır | Livia — Roma imparatoriçesi, Roma · MÖ 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kar-altinda--boluk-emini-riza` | Kart: Agrippina (3★) | 1200×1800 | 2:3 | Hayır | Agrippina — Roma imparatoriçesi, Roma · 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/istiklal-yolu--alp-efendi` | Kart: Vergilius (3★) | 1200×1800 | 2:3 | Hayır | Vergilius — Şair, Roma · MÖ 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/istiklal-yolu--ozan` | Kart: Bumin Kağan (3★) | 1200×1800 | 2:3 | Hayır | Bumin Kağan — Göktürk kurucusu, Göktürk · 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/istiklal-yolu--kuzgun` | Kart: İstemi Yabgu (3★) | 1200×1800 | 2:3 | Hayır | İstemi Yabgu — Göktürk yabgusu, Göktürk · 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sancak-altinda--murat-bey` | Kart: Kültigin (3★) | 1200×1800 | 2:3 | Hayır | Kültigin — Göktürk komutanı, Göktürk · 8. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sancak-altinda--zara` | Kart: İlteriş Kağan (3★) | 1200×1800 | 2:3 | Hayır | İlteriş Kağan — Göktürk kağanı, Göktürk · 7. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/sancak-altinda--yuzbasi-vidar` | Kart: Konfüçyüs (3★) | 1200×1800 | 2:3 | Hayır | Konfüçyüs — Düşünür, Çin · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kurtulus-vapuru--eleni` | Kart: Sun Tzu (3★) | 1200×1800 | 2:3 | Hayır | Sun Tzu — Strateji ustası, Çin · MÖ 6. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kurtulus-vapuru--kaptan-cemal` | Kart: Çin Şi Huang (3★) | 1200×1800 | 2:3 | Hayır | Çin Şi Huang — İlk Çin imparatoru, Çin · MÖ 3. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/kurtulus-vapuru--nikos` | Kart: Aşoka (3★) | 1200×1800 | 2:3 | Hayır | Aşoka — Maurya imparatoru, Hindistan · MÖ 3. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/dicle-nin-kiyisinda--doktor-harris` | Kart: Çandragupta (3★) | 1200×1800 | 2:3 | Hayır | Çandragupta — Maurya kurucusu, Hindistan · MÖ 4. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/dicle-nin-kiyisinda--seyh-abbas` | Kart: Dido (3★) | 1200×1800 | 2:3 | Hayır | Dido — Kartaca kurucusu, Kartaca · MÖ 9. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/dicle-nin-kiyisinda--nuri` | Kart: VI. Mithridates (3★) | 1200×1800 | 2:3 | Hayır | VI. Mithridates — Pontus kralı, Pontus · MÖ 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/zafer-safagi--kaya` | Kart: Büyük Tigran (3★) | 1200×1800 | 2:3 | Hayır | Büyük Tigran — Ermeni kralı, Ermenistan · MÖ 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/zafer-safagi--usta-demirhan` | Kart: Vercingetorix (3★) | 1200×1800 | 2:3 | Hayır | Vercingetorix — Galya şefi, Galya · MÖ 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |
| `kart/zafer-safagi--doktor-aybike` | Kart: Arminius (3★) | 1200×1800 | 2:3 | Hayır | Arminius — Germen şefi, Germania · 1. yy. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin. | Yer tutucu |

## `assets/art/covers`

| id | Ne | Piksel | Oran | Şeffaf | Sanat yönü | Durum |
|---|---|---|---|---|---|---|
| `kapak/Kırmızı İplik` | Hikâye kapağı: Kırmızı İplik | 1200×1800 | 2:3 | Hayır | "Kırmızı İplik" (aşk) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Son Mektup` | Hikâye kapağı: Son Mektup | 1200×1800 | 2:3 | Hayır | "Son Mektup" (aşk) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Yağmurdan Sonra` | Hikâye kapağı: Yağmurdan Sonra | 1200×1800 | 2:3 | Hayır | "Yağmurdan Sonra" (aşk) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Veda Treni` | Hikâye kapağı: Veda Treni | 1200×1800 | 2:3 | Hayır | "Veda Treni" (aşk) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Gümüş Yüzük` | Hikâye kapağı: Gümüş Yüzük | 1200×1800 | 2:3 | Hayır | "Gümüş Yüzük" (aşk) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Yarım Kalan Şarkı` | Hikâye kapağı: Yarım Kalan Şarkı | 1200×1800 | 2:3 | Hayır | "Yarım Kalan Şarkı" (aşk) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Ay Işığında Söz` | Hikâye kapağı: Ay Işığında Söz | 1200×1800 | 2:3 | Hayır | "Ay Işığında Söz" (aşk) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Sakura Yağmuru` | Hikâye kapağı: Sakura Yağmuru | 1200×1800 | 2:3 | Hayır | "Sakura Yağmuru" (aşk) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Kalbimin Kapısı` | Hikâye kapağı: Kalbimin Kapısı | 1200×1800 | 2:3 | Hayır | "Kalbimin Kapısı" (aşk) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Gece Yarısı Buluşması` | Hikâye kapağı: Gece Yarısı Buluşması | 1200×1800 | 2:3 | Hayır | "Gece Yarısı Buluşması" (aşk) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Gölgelerin Hesabı` | Hikâye kapağı: Gölgelerin Hesabı | 1200×1800 | 2:3 | Hayır | "Gölgelerin Hesabı" (intikam) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Soğuk İntikam` | Hikâye kapağı: Soğuk İntikam | 1200×1800 | 2:3 | Hayır | "Soğuk İntikam" (intikam) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Kırık Ayna` | Hikâye kapağı: Kırık Ayna | 1200×1800 | 2:3 | Hayır | "Kırık Ayna" (intikam) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Küllerden Dönüş` | Hikâye kapağı: Küllerden Dönüş | 1200×1800 | 2:3 | Hayır | "Küllerden Dönüş" (intikam) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Siyah Kuğu` | Hikâye kapağı: Siyah Kuğu | 1200×1800 | 2:3 | Hayır | "Siyah Kuğu" (intikam) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Paslı Zincir` | Hikâye kapağı: Paslı Zincir | 1200×1800 | 2:3 | Hayır | "Paslı Zincir" (intikam) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Son Raunt` | Hikâye kapağı: Son Raunt | 1200×1800 | 2:3 | Hayır | "Son Raunt" (intikam) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Sessiz Tanık` | Hikâye kapağı: Sessiz Tanık | 1200×1800 | 2:3 | Hayır | "Sessiz Tanık" (intikam) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Zehirli Miras` | Hikâye kapağı: Zehirli Miras | 1200×1800 | 2:3 | Hayır | "Zehirli Miras" (intikam) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Enkaz` | Hikâye kapağı: Enkaz | 1200×1800 | 2:3 | Hayır | "Enkaz" (intikam) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Kunuri` | Hikâye kapağı: Kunuri | 1200×1800 | 2:3 | Hayır | "Kunuri" (savaş) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Kızıl Ufuk` | Hikâye kapağı: Kızıl Ufuk | 1200×1800 | 2:3 | Hayır | "Kızıl Ufuk" (savaş) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Sessiz Hendek` | Hikâye kapağı: Sessiz Hendek | 1200×1800 | 2:3 | Hayır | "Sessiz Hendek" (savaş) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Son Cephe` | Hikâye kapağı: Son Cephe | 1200×1800 | 2:3 | Hayır | "Son Cephe" (savaş) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Kar Altında` | Hikâye kapağı: Kar Altında | 1200×1800 | 2:3 | Hayır | "Kar Altında" (savaş) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/İstiklal Yolu` | Hikâye kapağı: İstiklal Yolu | 1200×1800 | 2:3 | Hayır | "İstiklal Yolu" (savaş) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Sancak Altında` | Hikâye kapağı: Sancak Altında | 1200×1800 | 2:3 | Hayır | "Sancak Altında" (savaş) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Kurtuluş Vapuru` | Hikâye kapağı: Kurtuluş Vapuru | 1200×1800 | 2:3 | Hayır | "Kurtuluş Vapuru" (savaş) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Dicle'nin Kıyısında` | Hikâye kapağı: Dicle'nin Kıyısında | 1200×1800 | 2:3 | Hayır | "Dicle'nin Kıyısında" (savaş) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |
| `kapak/Zafer Şafağı` | Hikâye kapağı: Zafer Şafağı | 1200×1800 | 2:3 | Hayır | "Zafer Şafağı" (savaş) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın. | Yer tutucu |

## `assets/art/banners`

| id | Ne | Piksel | Oran | Şeffaf | Sanat yönü | Durum |
|---|---|---|---|---|---|---|
| `perde/aşk` | Perde afişi: aşk | 1600×600 | 8:3 | Hayır | Hikâye görev ekranındaki "aşk" perdesinin geniş afişi; sol yarıda yazı alanı. | Yer tutucu |
| `perde/intikam` | Perde afişi: intikam | 1600×600 | 8:3 | Hayır | Hikâye görev ekranındaki "intikam" perdesinin geniş afişi; sol yarıda yazı alanı. | Yer tutucu |
| `perde/savaş` | Perde afişi: savaş | 1600×600 | 8:3 | Hayır | Hikâye görev ekranındaki "savaş" perdesinin geniş afişi; sol yarıda yazı alanı. | Yer tutucu |
| `afis/etkinlik` | Çekiliş afişi: etkinlik | 1920×1080 + 1080×1350 | 16:9 ve 4:5 | Hayır | Sınırlı Seri öne çıkan karakteri (Kagari) ve iki 4★ karakter. Sağ üçte iki karakter, sol üçte bir başlık / oran yazısı için sakin. | Yer tutucu |
| `afis/standart` | Çekiliş afişi: standart | 1920×1080 + 1080×1350 | 16:9 ve 4:5 | Hayır | Kalıcı çekiliş: kale önünde üç efsane karakter silueti. Sağ üçte iki karakter, sol üçte bir başlık / oran yazısı için sakin. | Yer tutucu |
| `etkinlik/kis-afis` | Kış etkinliği afişi | 1600×800 | 2:1 | Hayır | Kış festivali; sağda Lefi, solda başlık alanı. | Yer tutucu |

## `assets/art/namecards`

| id | Ne | Piksel | Oran | Şeffaf | Sanat yönü | Durum |
|---|---|---|---|---|---|---|
| `adkarti/01` | Ad kartı: Kış Gecesi | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |
| `adkarti/02` | Ad kartı: Altın Kalkan | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |
| `adkarti/03` | Ad kartı: Çöl Güneşi | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |
| `adkarti/04` | Ad kartı: Bozkır Rüzgârı | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |
| `adkarti/05` | Ad kartı: Ay Işığı | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |
| `adkarti/06` | Ad kartı: Kütüphane | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |
| `adkarti/07` | Ad kartı: Yıldız Haritası | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |
| `adkarti/08` | Ad kartı: Sakura | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |
| `adkarti/09` | Ad kartı: Kızıl Zambak | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |
| `adkarti/10` | Ad kartı: Mühür Kartı Sezon 1 | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |
| `adkarti/11` | Ad kartı: Uzun Yol | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |
| `adkarti/12` | Ad kartı: Topluluk | 1680×800 | 21:10 | Hayır | Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda. | Yer tutucu |

## `assets/art/icons`

| id | Ne | Piksel | Oran | Şeffaf | Sanat yönü | Durum |
|---|---|---|---|---|---|---|
| `ikon/puan` | Para / eşya ikonu: puan | 256×256 | 1:1 | Evet | Oyun içi eşya ikonu; tek nesne, hafif gölge, aynı set içinde aynı ışık. | Yer tutucu |
| `ikon/yildiz-tozu` | Para / eşya ikonu: yildiz-tozu | 256×256 | 1:1 | Evet | Oyun içi eşya ikonu; tek nesne, hafif gölge, aynı set içinde aynı ışık. | Yer tutucu |
| `ikon/muhur-xp` | Para / eşya ikonu: muhur-xp | 256×256 | 1:1 | Evet | Oyun içi eşya ikonu; tek nesne, hafif gölge, aynı set içinde aynı ışık. | Yer tutucu |
| `ikon/macera-xp` | Para / eşya ikonu: macera-xp | 256×256 | 1:1 | Evet | Oyun içi eşya ikonu; tek nesne, hafif gölge, aynı set içinde aynı ışık. | Yer tutucu |
| `ikon/kar-tanesi` | Para / eşya ikonu: kar-tanesi | 256×256 | 1:1 | Evet | Oyun içi eşya ikonu; tek nesne, hafif gölge, aynı set içinde aynı ışık. | Yer tutucu |
| `ikon/cekilis-hakki` | Para / eşya ikonu: cekilis-hakki | 256×256 | 1:1 | Evet | Oyun içi eşya ikonu; tek nesne, hafif gölge, aynı set içinde aynı ışık. | Yer tutucu |

## `assets/art/stickers`

| id | Ne | Piksel | Oran | Şeffaf | Sanat yönü | Durum |
|---|---|---|---|---|---|---|
| `cikartma/lefi-01` | Çıkartma: Lefi — Merhaba | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-02` | Çıkartma: Lefi — Teşekkürler | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-03` | Çıkartma: Lefi — Tamam | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-04` | Çıkartma: Lefi — Haha | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-05` | Çıkartma: Lefi — Şaşkın | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-06` | Çıkartma: Lefi — Üzgün | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-07` | Çıkartma: Lefi — Kızgın | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-08` | Çıkartma: Lefi — Uykulu | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-09` | Çıkartma: Lefi — Kutlama | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-10` | Çıkartma: Lefi — Düşünüyor | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-11` | Çıkartma: Lefi — Kalp | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-12` | Çıkartma: Lefi — İyi geceler | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-13` | Çıkartma: Lefi — Günaydın | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-14` | Çıkartma: Lefi — Hadi | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-15` | Çıkartma: Lefi — Gizli | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
| `cikartma/lefi-16` | Çıkartma: Lefi — Tebrikler | 512×512 | 1:1 | Evet | Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar. | Yer tutucu |
