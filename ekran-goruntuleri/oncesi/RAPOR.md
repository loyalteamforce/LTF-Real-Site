# 2. Tur, 1. Aşama: Denetim Raporu

**Durum:** Site koduna dokunulmadı. Yalnızca `araclar/tema-denetim.mjs` eklendi.

**Yedek:**
- Git etiketi `yedek-tur2-oncesi` (61d81e0)
- Dal `oyun-tur2`

**Ekran görüntüleri:** `ekran-goruntuleri/oncesi/{360,390,768,1024,1440}/`
- 33 ekran × 5 genişlik.
- Her açılır pencerenin bir de `-esc` hâli var.
- Her ekranın ölçümü `olcum-*.json` dosyasında.
- Özet sayfaları: `ozet-<genişlik>.jpg`.

**Tarama nasıl yapıldı:**
- Supabase sahte (mock) veriyle değiştirildi. Gerçek kullanıcı verisine dokunulmadı.
- Ölçülenler: konsol hataları, 404'ler, yatay taşma, taşan öğeler, 44 px altı dokunma hedefleri, ESC ile kapanma, odak, WebGL bağlamları.

---

## 1.2 Dosya tablosu

**Sütunlar:**
- **CSS:** Kendi `<style>` etiketini sayfaya ekliyor mu (E/H).
- **Renk:** Denetim betiğinin bulduğu sabit renk sayısı.
- **Tema:** ✔ uyuyor, ◐ kısmen, ✖ uymuyor (eski siyah/beyaz ya da başka bir dil).

| Dosya | Ne yapıyor | Ekran | CSS | Renk | Tema | Bilinen bug / not |
|---|---|---|---|---|---|---|
| config.js | Supabase bağlantısı, 36 modülü yükler, SW kaydı | her sayfa | H | 4 | ◐ | Giriş sayfasında da tüm uygulamayı indirir (1.4-f). SW hatası (1.4-g). Çevrimdışı uyarısı #17171b, z 9999 |
| app.html | Uygulama iskeleti | uygulama | E | 196 | ◐ | Google Fonts (Anton, Bangers, Bebas…) hâlâ yükleniyor |
| login.html | Giriş / kayıt | giriş | E | 18 | ✔ | Masaüstünde kale siluetleri düz blok; mobilde kapı formun arkasında (1.4-h) |
| index.html | Açılış + giriş yönlendirme | / | E | 7 | ✔ | — |
| 404.html / bakim.html | Hata ve bakım sayfaları | 404, bakım | E | 3 / 41 | ✔ | bakım: 41 sabit renk |
| kart.html | Üye kartı seçme | kart.html | E | 82 | ◐ | Google Fonts (Outfit, Cinzel). `#b0` 36×36 |
| ios-demo.html | iOS efekt demosu | (yayında, bağlantısız) | E | 20 | ✖ | Ölü sayfa |
| oyun-tema.css | Tema tokenları ve bileşenler | her yer | — | 21 | ✔ | `--altin:#D9BC82`, CLAUDE.md'deki #C9A43A ile çelişiyor |
| oyun-ekranlar.css | Modüllerin tema üstüne yazmaları | uygulama | — | 84 | ✔ | `!important` yamaları (ör. .pc-back) |
| tema-modu.css / tema-modu.js | Açık tema (koyu tasarımı tersine çevirir) | ayarlar | E | 3+3 | ✖ | Oyun temasıyla çelişiyor; açık temada ekranlar denetlenmedi |
| dock-buyuk.css | Alt menüyü büyütür | uygulama | — | 3 | ◐ | — |
| dil.js | TR/EN çeviri motoru | her sayfa | E | 5 | ◐ | `.dl-sec` z 9999; seçili düğme #fff/#111 |
| bakim-kilidi.js | Bakım yönlendirmesi | her sayfa | H | 0 | — | Çalışıyor, korunacak |
| gokyuzu.js | Gece göğü, bulut ve kapı tuvali | giriş, 404, bakım | H | 22 | ◐ | Kale = düz dikdörtgenler; mobilde kapı s=0.51 ile görünmüyor |
| splash.js | app.html ön açılışı (en az 2,5 sn) | uygulama | H | 1 | ◐ | Açılış sistemi 1/4 |
| acilis.js | Yıldız treni açılışı | uygulama | H | 31 | ◐ | Açılış sistemi 2/4; tren yalnızca `__ACILIS==='tren'` iken |
| acilis-goz.js | Kızıl Göz açılışı | uygulama | H | 31 | ◐ | Açılış sistemi 3/4; index splash'i 4/4 |
| oyun-kabuk.js | Oyun ana menüsü kabuğu | uygulama | E | 8 | ✔ | — |
| ana-vitrin.js | Ana sayfa afiş karuseli | ana sayfa | E | 60 | ◐ | — |
| kisayollar.js | Ana sayfa kısayolları | ana sayfa | E | 6 | ✔ | — |
| duyurular.js | Duyuru kartı | ana sayfa | E | 10 | ◐ | — |
| yenilikler.js | "Bu sürümde neler var" | ana sayfa | E | 17 | ✔ | — |
| extras.js | Ana sayfa / Keşfet / Kütüphane ekleri | keşfet | E | 100 | ◐ | — |
| kesfet-arama.js | Üye arama | keşfet | E | 26 | ◐ | `#kaQ` arama kutusu 22 px yüksek |
| puan-karti.js | Puan kartı, Gönder / Geçmiş | ana sayfa, cüzdan | E | 94 | ✖ | Transfer paneli #0a0a0b, beyaz sekme hapı (1.4-b). Google Fonts. `.pc-ic` 38 px |
| kart-sekme.js | Puan kartına "Kart" sekmesi, arka yüzü boyar | ana sayfa | E | 15 | ◐ | `.pc-back.ltf-k{background:none!important}` yaması (1.4-a) |
| kart-yuz.js | LTF üye kartı yüzü | kart.html, ana | E | 22 | ◐ | Google Fonts (Cinzel) |
| liderlik.js | Liderlik tablosu | keşfet | E | 154 | ✔ | `#lbX` 34 px |
| profil-istatistik.js | Profil şeridi (puan, sıra, kart) | profil | E | 35 | ◐ | — |
| profil-duzen.js | Profil düğme düzeni | profil | E | 19 | ✔ | — |
| profil-tema.js | Profil temaları (mağaza) | profil | E | 32 | ◐ | — |
| profil-cerceve.js | Profil çerçeveleri | profil | E | 3 | ✔ | — |
| dolap.js | Profil tasarımı (Dolabım) | profil | E | 22 | ✖ | #0e0e10 panel, beyaz "Kaydet"; tema kuralı 0 (1.4-c) |
| fx.js | Profil efektleri ("Nitro tarzı") | profil | E | 68 | ◐ | `#pfGlow` 768 ve 1024'te 119/140 px yatay taşma |
| friends.js | Arkadaşlar | profil | E | 48 | ✖ | Siyah panel, beyaz "Mesaj" hapı. `#frX` 34 px |
| aktiflik.js | Çevrimiçi noktası | profil, sohbet | E | 9 | ✔ | — |
| foto-ayar.js | Fotoğraf ve banner konumlama | profil | E | 26 | ◐ | — |
| uc-boyut.js | 3D kitap ve kart dokunuşları | hikâyeler | E | 28 | ◐ | Kitap sırtı düğmesi 16–23 px genişlikte |
| hareket-3d.js | Eğilen kartlar | her yer | E | 1 | ✔ | — |
| hoyo-fx.js | Mağaza satın alma dileği (`__lefWish`) | mağaza | E | 48 | ◐ | three.js ön yüklemesi |
| dilek-3d.js / isik-3d.js | WebGL dilek ve liderlik ışığı | mağaza, liderlik | H | 5 / 1 | ◐ | `supported()` 2 WebGL bağlamı açıp kapatmıyor |
| magaza.js | Mağaza | mağaza | E | 44 | ◐ | — |
| kart-cekilis.js | Kart çekilişi, hub, koleksiyon | mağaza, profil | E | 362 | ◐ | En çok sabit renk burada. Ardevyl balonu çekiliş düğmelerini örtüyor (Bug 1) |
| kart-warp.js | Çekiliş sinematiği (her zaman bu çalışır) | çekiliş | E | 111 | ◐ | İlk ~1 sn boş siyah ekran; ESC ile atlanmıyor |
| kart-kapsul.js | 2D kapsül açılışı | — | E | 89 | — | **Kullanılmıyor** (warp her zaman öncelikli) |
| kart-kapsul-3d.js | 3D kapsül açılışı | — | E | 72 | — | **Kullanılmıyor**; yine de three.js'i ön yüklüyor ve 1 WebGL bağlamı açıyor |
| kart-resim.js | Kart illüstrasyonları | koleksiyon | H | 97 | ◐ | — |
| odul.js / odul-3d.js | Ödül animasyonu (2D ve 3D mor) | görevler, posta | E | 71 / 40 | ✖ | Mor ışık, temada yok. ESC kapatmıyor |
| gorevler.js | Görevler (fildişi kartlar) | keşfet | E | 67 | ✔ | `.gv-x` 34 px |
| egitim.js | Eğitim Salonu | keşfet | E | 81 | ✔ | `.eg-art` 20 px. Simgeler ♛ ⚔ ✦ glifleri |
| etkinlik.js | Kış Masalları paneli | keşfet | E | 62 | ✖ | Parlak mor görev kareleri |
| etkinlik-merkezi.js | Etkinlik Merkezi (siyah-altın) | keşfet | E | 260 | ✖ | Ayrı bir "siyah + #c99a3e" dili; temaya kural 0 |
| posta.js | Posta kutusu, kod kullan | posta | E | 94 | ◐ | Masaüstünde içerik sol üstte, ekranın geri kalanı boş |
| bildirim.js | Üstten kayan bildirim | her yer | E | 45 | ✖ | Açık gri kart, kırmızı simge |
| sohbet.js | Mesajlar | sohbet | E | 254 | ◐ | 137 emoji (emoji seçici; ikon değil). `.sh-x` 38 px |
| cikartmalar.js | Sohbet çıkartmaları (SVG) | sohbet | H | 78 | ◐ | 73 elle çizilmiş SVG path |
| ardevyl.js | Ardevyl maskot ve sohbeti | her yer | E | 151 | ✖ | Sohbet zemini siyah. Konuşma balonu (#17171c, z 65) her ekranda içeriği örtüyor |
| okuyucu.js | Okuyucu ayarları | okuyucu | E | 50 | ◐ | — |
| kapaklar.js | Kodla çizilen hikâye kapakları | hikâyeler | E | 344 | ◐ | — |
| ayarlar.js | Ayarlar paneli | ayarlar | E | 8 | ✔ | Dil düğmelerinde bayrak emojisi. `#stX` 34 px |
| ses.js | Web Audio sesler + müzik | her yer | E | 0 | — | Korunacak |
| ux.js | Dokunma ve kaydırma hissi, magaza/ios-fx yükler | uygulama | E | 5 | ◐ | — |
| ios-fx.js | iOS geri bildirim animasyonları | uygulama | E | 40 | ◐ | 3. bir animasyon dili |
| guncelle.js | Otomatik sürüm yenileme | uygulama | E | 0 | — | — |
| hiz.js | Önemli dosyaları önce yükler | uygulama | H | 0 | — | — |
| sw.js | Çevrimdışı önbellek | — | H | — | — | — |
| **tema.js** | Eski profil tasarımları | — | E | 163 | — | **Ölü kod**: hiçbir yerden yüklenmiyor |
| **profil-tasarim.js** | Eski profil tasarımı | — | E | 58 | — | **Ölü kod**: hiçbir yerden yüklenmiyor |
| hikayeler-*.js | Hikâye metinleri | hikâyeler | H | — | — | Veri dosyası |

## 1.3 Renk denetimi

**Komut:** `node araclar/tema-denetim.mjs` (ayrıntı için `--ayrinti`, makine çıktısı için `--json`).

**Sonuç:** 67 dosyada **4078 sabit renk**.

| Dosya | Sabit renk |
|---|---|
| kart-cekilis.js | 362 |
| kapaklar.js | 344 |
| etkinlik-merkezi.js | 260 |
| sohbet.js | 254 |
| app.html | 196 |
| tema.js (ölü) | 163 |
| liderlik.js | 154 |
| ardevyl.js | 151 |
| kart-warp.js | 111 |
| extras.js | 100 |
| Diğer 57 dosya | 1983 |

**Altın tonları:** 112 farklı altın tonu kullanılıyor.

| Ton | Kullanım | Nerede |
|---|---|---|
| #C9A43A | 47 | CLAUDE.md'deki altın |
| #D4AF37 | 34 | ardevyl, sohbet, liderlik |
| #FFD36B | 30 | çekiliş, etkinlik |
| #E9C46A | 21 | etkinlik-merkezi, hoyo-fx |
| #FFE3A0 | 16 | — |
| #E9C35A | 13 | — |
| #D9BC82 | — | `--altin` tokenı, oyun-tema.css |

## 1.4 İncelenen sorunlar (a–h)

**a) Kart arka yüzü yaması**
- puan-karti.js:50 arka yüzü siyah gradyan + arma olarak çiziyor.
- oyun-ekranlar.css:98 bunu `!important` ile laciverde çeviriyor.
- kart-sekme.js:21 seçili kart varsa `.pc-back.ltf-k{background:none!important}` ile ikisini de siliyor; ardından `tintBack()` ile `--k1/--k2` boyuyor.
- Sonuç: aynı yüzeyi üç dosya `!important` ile kovalıyor.
- Plan: arka yüz tek bir bileşen olur (token + `data-ltfk`), `!important` kalkar.

**b) Puan kartı**
- Transfer paneli #0a0a0b, siyah sayfa ve 30 px köşe kullanıyor.
- Sekmeler beyaz hap üzerine #111 yazı.
- Temada yalnızca `.pc-tabs` zemini değiştirilmiş; panel, liste ve "Yeni" düğmesi eski tasarımda kalmış. (Görüntü: `390/08-puan-karti.png`)

**c) dolap.js**
- Panel #0e0e10, seçili öğe beyaz çerçeve, "Kaydet" beyaz hap.
- Oyun temasında bu modül için hiç kural yok. (Görüntü: `390/07-dolap.png`)

**d) Üç farklı altın**
- Tasarım tokenı #D9BC82, CLAUDE.md #C9A43A, çekiliş ve etkinlik #FFD36B / #E9C46A kullanıyor.
- Toplamda 112 ton var (tablo yukarıda).

**e) Çift animasyon sistemleri**

Çekilişte dört sistem var:
- kart-warp: her zaman bu kazanıyor.
- kart-kapsul (2D): ölü.
- kart-kapsul-3d: ölü ama three.js'i indiriyor ve bir WebGL bağlamı açıyor.
- hoyo-fx `__lefWish` + dilek-3d: mağaza satın almada kullanılıyor.

Ödülde iki sistem var:
- odul.js (2D)
- odul-3d.js (mor)

Açılışta dört sistem var:
- index splash
- splash.js (en az 2,5 sn)
- acilis.js
- acilis-goz.js

Doğrudan app.html'e girildiğinde (taze oturum) yalnızca Kızıl Göz görüldü ve ~1,2 sn'de kapandı; çift açılış bu testte görülmedi (`acilis/`).

**Öneri:**
- Tek çekiliş sineması: kart-warp akışı korunur, sonuç sunucudan gelene dek kısa "bekleme" sahnesi, ardından nadirliğe göre ışık. Ayrıntısı 4. aşamada A (3D) / B (2D) seçeneği olarak sunulacak.
- kapsul, kapsul-3d ve tema.js ile profil-tasarim.js silinir.
- Tek açılış sistemi kalır: index splash + acilis-goz; splash.js ve tren kaldırılır.

**f) Giriş sayfası (ölçüldü)**
- login.html **43 JS dosyası, 787 KB JS, toplam 1 MB** indiriyor.
- Bunlar arasında sohbet (88 KB), çekiliş (79 KB), etkinlik-merkezi (54 KB) ve 3D modüller var.
- index.html de aynı.
- Neden: login ve index `config.js`'i import ediyor; config.js de tüm uygulama modüllerini yüklüyor.
- Plan: Supabase bağlantısı `supabase.js` adlı ayrı bir dosyaya, modül yüklemesi `app-modulleri.js`'e ayrılır; giriş sayfası yalnızca bağlantıyı alır.
- Sunucu mantığı değişmez.

**g) "An unknown error occurred when fetching the script."**
- Birebir tekrarlandı: kaynağı config.js:99'daki `navigator.serviceWorker.register('./sw.js')`.
- Bu mesaj, `sw.js` ağdan çekilemediğinde çıkar (bağlantı kopması, reklam engelleyici, çevrimdışı). 404 olduğunda mesaj farklı.
- Kodda `.catch` var; mesajı Chrome'un kendisi basıyor.
- Plan:
  - Kayıt `updateViaCache:'none'` ile yapılır.
  - Yalnızca çevrimiçiyken (`navigator.onLine`) ve bir kez denenir.
  - `reg.update()` hataları da yutulur.

**h) Giriş sayfasındaki kale**
- Masaüstünde kuleler düz koyu dikdörtgen bloklar; kapı formun tam arkasında kalıyor (`1440/30-giris.png`).
- Mobilde ölçek s=0,51; kapı formun arkasında hiç görünmüyor.
- 404 sayfasında da aynı bloklar var.
- Plan: siluet katmanlı ve sisle eriyen hâle gelir, kapı formun üstüne (logonun arkasına) taşınır.

## 1.5 Bug listesi

**Genel ölçüm:** 33 ekran × 5 genişlik.
- Konsol hatası: **0**
- 404: **0**
- Kırık sayfa: yok

| # | Ekran | Adımlar | Beklenen | Gerçekleşen | Kök neden | Düzeltme planı |
|---|---|---|---|---|---|---|
| 1 | Mağaza / çekiliş | Mağazayı aç, Ardevyl konuşmaya başlar | ×1 / ×10 düğmeleri görünür | Siyah kutu düğmeleri örtüyor (`390/09-magaza.png`) | Ardevyl balonu `.ag-bub` (#17171c, fixed, z 65) içerik üstünde | Balon, çekiliş, mağaza ve açık panellerde susar; temalı ve küçük hâle gelir |
| 2 | Ana, profil, ayarlar… | Herhangi bir ekran | İçerik serbest | "Karargâhta çok şey değişti!" balonu liderlik listesinin üstünde | Aynı balon, her ekranda kendiliğinden açılıyor | Aynı düzeltme; en fazla oturumda bir kez |
| 3 | Profil, dolap, cüzdan, koleksiyon (768 ve 1024) | Tablet genişliğinde profili aç | Yatay kaydırma yok | 119 / 140 px yatay taşma | fx.js `#pfGlow` genişliği görünüm dışına çıkıyor | `#pfGlow` için `overflow:clip` / `inset` sınırı |
| 4 | Ödül | `__lefOdul.show` → ESC | Kapanır | Kapanmıyor | odul.js ESC dinlemiyor | Ortak `kapat()` + ESC + odak geri dönüşü |
| 5 | Çekiliş ×1 / ×10 | Çek → ESC | Atla | Hiçbir şey olmuyor (yalnız "Atla" düğmesi var) | kart-warp ESC dinlemiyor | ESC = Atla |
| 6 | Çekiliş | Çek | Hemen sahne başlar | İlk ~1 sn tamamen siyah ekran (`10-cekilis-1-ara.png`) | warp sunucu yanıtını beklerken boş gök çiziyor | Bekleme sahnesi (4. aşama) |
| 7 | Keşfet, hikâyeler, görevler | Arama kutusuna dokun | En az 44 px | `#kaQ` / `#mgQ` 22 px yüksek | Girdi kutusu yüksekliği | Kapsayıcının tamamı dokunma alanı olur |
| 8 | Kapatma düğmeleri | Posta, arkadaşlar, liderlik, ayarlar, görevler, koleksiyon, sohbet, cüzdan | 44 px | 34–38 px (`#frX`, `#lbX`, `#stX`, `.pm-x`, `.gv-x`, `.kc-x`, `.sh-x`, `.pc-ic`) | Modül başına farklı boyut | Tek "kapat" bileşeni (2. aşama) |
| 9 | Hikâyeler (768+) | Kitap rafı | 44 px | Kitap sırtı düğmesi 16–23 px | uc-boyut.js sırt düğmeleri | Dokunma alanı genişletilir |
| 10 | Giriş (masaüstü) | 1440'ta giriş | Kale arka planda, kapı görünür | Düz bloklar; kapı formun arkasında | gokyuzu.js `kapi()` dikdörtgenleri | 1.4-h |
| 11 | Giriş / index | Sayfayı aç | Hafif yükleme | 43 JS, 787 KB | config.js tüm modülleri import ediyor | 1.4-f |
| 12 | Tüm site | sw.js çekilemezse | Sessiz | Konsolda "unknown error fetching the script" | SW kaydı | 1.4-g |
| 13 | Uygulama | Sayfa açılışı | Yalnız kendi fontlar | Google Fonts'tan 3 istek (Anton, Bangers, Bebas, Cinzel, Outfit…) | app.html:26, puan-karti.js:30, kart-yuz.js:30, kart.html | Kendi barındırılan iki fontla değiştirilir; CREDITS güncellenir |
| 14 | Uygulama | Açılışta | Gerekli bağlam kadar WebGL | 3 WebGL bağlamı açık kalıyor | kart-kapsul-3d.js:469 ve dilek-3d.js:14 destek testleri `loseContext()` yapmıyor | Test sonrası `loseContext()`; ölü kapsül silinir |
| 15 | Mağaza | `#magaza` / `#kart` | — | three.js boşuna indiriliyor | kart-kapsul-3d hashchange ön yüklemesi | Silinir |
| 16 | Masaüstü posta | 1440'ta posta | Ortalanmış pencere | İçerik sol üstte, ekranın geri kalanı boş | posta.js masaüstü düzeni yok | 6. aşama |
| 17 | Tema tutarsızlığı | Dolap, puan kartı, arkadaşlar, bildirim, Ardevyl sohbeti, etkinlik, etkinlik merkezi, ödül | Ortak lacivert + altın | Siyah / beyaz, açık gri, mor ve siyah-altın karışık | Modüller kendi CSS'lerini enjekte ediyor | 2–3. aşama tokenlar |
| 18 | İkonlar | Ayarlar (bayrak emoji), Eğitim (♛ ⚔ glif), çekiliş (✦ ★) | Tek set (Lucide) | Emoji ve glif karışık; cikartmalar dışında elle SVG | — | Lucide'e geçiş (sohbetteki emoji seçici içerik olduğu için kalır) |
| 19 | Açık tema | Ayarlar → Açık | Oyun teması | tema-modu.css koyu tasarımı tersine çeviriyor; denetlenmedi | — | Sor: açık tema kalsın mı? |

**Taranıp sorunsuz çıkanlar:**
- Giriş, kayıt, index, kart.html, bakım ve 404'te taşma, hata ve 44 px ihlali yok (kart.html `#b0` hariç).
- Görevler, liderlik, Eğitim ve yenilikler temaya uygun.

## Düzeltme planı (aşamalara göre)

1. **2. aşama:**
   - `tema/tokenlar.css`: tek altın (karar gerekli: #C9A43A mı #D9BC82 mi).
   - Ortak bileşenler: panel, sekme, hap düğme, kapat (44 px), liste satırı, bildirim.
   - `bilesen-vitrini.html`.
2. **3. aşama:** Modüller tokenlara geçer. Öncelik sabit renk sayısına ve ekran görünürlüğüne göre:
   - puan-karti
   - dolap
   - friends
   - bildirim
   - ardevyl
   - etkinlik(-merkezi)
   - odul
   - kart-cekilis

   Bug 3, 4, 7, 8, 9 burada kapanır.
3. **4. aşama:**
   - Tek çekiliş sineması.
   - Bug 5, 6, 14, 15 kapanır.
   - kapsul ve kapsul-3d silinir.
4. **5. aşama:**
   - Açılış tek sisteme iner.
   - Giriş sayfası modül ayrımı (Bug 11, 12).
   - Kale yeniden yapılır (Bug 10).
   - Google Fonts kaldırılır (Bug 13).
5. **6. aşama:** Posta masaüstü, Ardevyl balonu (Bug 1, 2), kalan ekranlar.
6. **7–9. aşamalar:** Ses, hareket, Lighthouse.
7. **Ölü kod:** tema.js, profil-tasarim.js, ios-demo.html silinir.

**Dokunulmayacaklar:**
- Supabase, SQL ve RPC'ler
- Olasılıklar, pity ve fiyatlar (160 / 1.600)
- Form id/name'leri
- 8 karakter şifre kuralı
- bakim-kilidi.js
- dil.js
