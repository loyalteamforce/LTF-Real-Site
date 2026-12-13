# LTF 2. tur: son teslim raporu (dal `oyun-tur2`, canlıya alınmadı)

Yedek etiketi: `yedek-tur2-oncesi`. Sunucu mantığına, SQL'e, olasılıklara, fiyatlara ve form id'lerine dokunulmadı.

## 1. Renk denetimi (`node araclar/tema-denetim.mjs`)

| An | Token dışı sabit renk |
|---|---|
| Başlangıç (1. aşama) | 4078 |
| Kit eklendikten sonra | 4099 |
| Altın birleştirme | 3655 |
| Nötr birleştirme | 2969 |
| Ölü dosyalar silindi, saydam beyaz/siyah ve gri yazılar token'a çevrildi | **2002** |

Kalanların çoğu canvas/three.js çizimleri (kapaklar, kart-resim, kart-warp ışıkları, açılış canvas'ı) ve sohbet çıkartmaları. Bunlar bilerek bırakıldı.

## 2. Ekran görüntüleri
- Önce/sonra karşılaştırmaları: `once-sonra-360.jpg`, `once-sonra-768.jpg`, `once-sonra-1440.jpg`
- Çekiliş sineması: `../asama4/ozet-telefon.jpg`
- Bileşen vitrini: `../asama2/`
- Ham PNG'ler `sonrasi/<genişlik>/` altında. Git'e alınmadı.

## 3. Son tarama (31 ekran × 360 / 768 / 1440)
- Konsol hatası: **0**. Bulunamayan dosya (404): **0**.
- Gerçek yatay kaydırma: **0**.
  - 768'de profildeki parıltı kutusu ekran dışına taşıyor görünüyor, ama `body{overflow-x:clip}` ile kırpılıyor. `scrollWidth` = 768.
- Dayanıklılık:
  - Supabase yokken app ve giriş sayfası çökmüyor.
  - WebGL ve AudioContext yokken çekiliş çalışıyor.
  - Üç senaryoda da JS hatası 0.
- Çekiliş testi: ESC önce geçmişi, sonra sinemayı kapatıyor. "Atla" sonuçlara geçiyor. Hata 0.

## 4. Performans (yerel ölçüm, Supabase kütüphanesi hariç)

| Sayfa | Önce | Sonra |
|---|---|---|
| login.html JS | 43 dosya / 787 KB | **6 dosya / 60 KB (22 KB gzip)** |
| app.html JS | 59 dosya / 1,37 MB | 59 dosya / 1,35 MB (447 KB gzip) |

- **App hedefi (<250 KB gzip) tutmadı.** 7 ağır modül artık sayfa yüklendikten sonra boşta yükleniyor; ilk boyamayı hızlandırıyor ama toplamı düşürmüyor. Gerçek düşüş için sohbet, ardevyl ve kart-cekilis ekranları açılınca yüklenmeli. Önerilen sonraki iş bu.
- CLS:
  - Giriş: 0.
  - App: 0,02–0,07. Kaynağı alt menü (dock) düğmelerinin geç yerleşmesi; düzeltilmedi.
- Lighthouse kurulu olmadığı için çalıştırılmadı. LCP yerelde ~0,1 sn, gerçek ağda ölçülmedi.

## 5. Hata listesi (1. aşamadaki 19 madde)

**Düzeldi:**
- Çift açılış: tek açılış sistemi, en fazla 2,5 sn.
- Açık tema kaldırıldı; eski tercih temizleniyor.
- Ödül ekranında ESC.
- Ardevyl panellerin üstünde konuşuyordu; artık susuyor.
- Mor ödül ekranı altına çevrildi.
- Açık renkli bildirim koyu temaya alındı.
- Kart arkası ve çevirme yenilendi.
- Google Fonts: giriş, puan kartı ve kart.html arayüz fontlarından kaldırıldı.
- Dil seçicinin z-index'i token'a bağlandı.
- Çevrimdışı uyarısı temalı.
- Service worker kaydı sağlamlaştırıldı (`updateViaCache:'none'`, yalnız çevrim içiyken, güncelleme hatası yutuluyor).
- WebGL deneme bağlamları serbest bırakılıyor.
- Arama kutuları ve Kapat düğmeleri 44 px.
- Giriş sayfası yalnız gereken JS'i yüklüyor.
- Kale silueti: düz blok yok; kuleler, sivri çatılar, pencere ışıkları var.
- Masaüstünde kapı panelin arkasında kalmıyor.
- Bayrak ve süs emojileri kaldırıldı.

**Açık:**
- Kitap sırtı düğmeleri (`.mg-cover.bk`) küçük.
- Etkinlik ekranında `.et-geri` / `.et-inc` hedefleri küçük.
- Ardevyl panelindeki `.agc-mode` küçük.
- kart.html'deki `#b0` 36 px.
- Telefonda kapı panelin arkasında kalıyor. Logo üstte, anahtar deliği motifi logoda.
- Uygulama JS'i 250 KB hedefinin üstünde.

## 6. Test edilen / edilmeyen akışlar

**Test edildi** (sahte Supabase ile, Playwright):
- 31 ekranın açılışı.
- Çekiliş: 1'li ve 10'lu, 5★ sırası, Atla, ESC, geçmiş.
- Giriş ekranı: telefon ve masaüstü.
- Bileşen kiti: odak tuzağı, toast kuyruğu, sayaç.
- Dayanıklılık senaryoları.

**Test edilmedi:**
- Gerçek Supabase ile giriş ve kayıt.
- Gerçek çekiliş sonucu.
- Telefonda gerçek ses ve müzik kısma.
- Lighthouse.
- iOS Safari.
- 1. tur sonrası canlı verideki duyuru karuseli.

## 7. "Oyun menüsü mü, web sitesi mi?" özeleştirisi
**Oyun gibi duran:**
- Açılış, giriş kapısı, çekiliş sineması (kapı → yıldız → kart arkası → çevirme → sonuç).
- Ana menünün üst çubuğu (profil + kaynak + posta + ayarlar).
- Tek renk dili: gece / altın / fildişi.

**Hâlâ web sitesi gibi duran:**
- Ana sayfa dikey kaydırmalı bir akış; içerik tek ekrana sığmıyor.
- Profil, görevler ve posta sol liste + sağ detay düzenine tam geçmedi. Mevcut düzen yalnızca renklendi.
- Okuyucu henüz görsel roman kutusu değil.

## 8. Değişen dosyalar
- **Eklenen:**
  - Tema: `tema/tokenlar.css`, `tema/bilesenler.css`, `tema/bilesenler.js`
  - Sayfalar: `bilesen-vitrini.html`, `ses-test.html` (ikisi de yerel test için)
  - Modüller: `config-temel.js`, `ag-durum.js`, `ana-menu.js`
  - Araçlar: `araclar/tema-denetim.mjs`, `araclar/altin-birlestir.py`, `araclar/notr-birlestir.py`, `araclar/mor-altin.py`, `araclar/saydam-birlestir.py`
  - `.gitignore`
- **Silinen:** `tema-modu.css`, `tema-modu.js`, `tema.js`, `profil-tasarim.js`, `ios-demo.html`, `kart-kapsul.js`, `kart-kapsul-3d.js`
- **Değişen:** 50 dosya. Tam liste: `git diff --stat yedek-tur2-oncesi`.
- `CREDITS.md` güncellendi:
  - Lucide ikon listesi tamamlandı.
  - Kullanıcının seçtiği kart adı fontları eklendi.
  - Kodla çizilen siluet ve kart arkası eklendi.
