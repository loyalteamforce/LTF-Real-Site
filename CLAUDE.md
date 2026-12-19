# LTF sitesi — çalışma kuralları ve sahibinin tarzı

Bu dosya her oturumda okunur. Site sahibinin zevkine ve çalışma biçimine göre davran.

## İletişim
- Her zaman Türkçe yaz. Kısa ve net ol.
- Soru sorma; makul varsayımla kendin karar ver ve yap. Sahip "iyi şeylere izin veriyorum" diyor.
- İşi baştan sona kendin bitir: kod → test → PR → birleştir (squash) → canlıda (loyalteamforce.com) doğrula.
- Sonuçta ekran görüntüsü göster (telefon: iPhone 14 Pro Max ölçüsü).

## Tasarım zevki
- Örnek alınan tarz: Honkai: Star Rail / HoYoverse arayüzü — temiz, gerçekçi, kaliteli, premium.
  Düz koyu yüzeyler, ince çizgiler, ölçülü altın vurgu (#C9A43A), net tipografi, akıcı ama kısa animasyonlar.
- Ucuz / amatör görünen hiçbir şey yok: çizgi film yüzler, emoji süsler, gereksiz parlama, gradyan şişirme,
  çember/çizgi süsleri, "AI çizimi" gibi görünen logolar YASAK. Şüphedeysen sadeleştir.
- Telefon öncelikli tasarla; masaüstü ikinci.
- Telifli oyun görselleri kopyalanmaz; "aynısını yap" denirse düzeni, akışı ve hareketi kendi temamızla yap.
- Anime karakter fotoğrafları ekleme (sahibi kesinlikle istemiyor).
- Kumar yok.

## Ses
- Arayüz sesleri `ses.js` içinde Web Audio ile üretilir. Gündelik sesler (tık, sekme, panel, mesaj) kısa, temiz,
  kuru ve yumuşak olmalı; uzun yankı ve arpej sadece çekiliş/ödül gibi büyük anlarda.

## Ardevyl (yapay zekâ)
- Logo: iç içe iki halka (sahibin verdiği logo, `ardevyl.js` içinde vektör). Tek düz altın renk (#C9A43A); faset, parlama, gölge, etrafında halka süsü yok. Menü simgesi `ikonlar.js` → `ardevyl`.
- Sohbet ekranı sade: başlıkta sadece "Ardevyl", açılışta sadece nefes alan logo, yazıyor göstergesi üç nokta.
- Sunucu: Supabase Edge Function `ardevyl`.

## Teknik
- Statik ES modül site, GitHub Pages. `config.js` modülleri yükler. Veritabanı Supabase.
- Yeni metinleri `dil-en.js` sözlüğüne İngilizceleriyle ekle.
- Commit / PR'lara model adı yazma.
- Yeni id eklerken sayfada aynı id olmadığını kontrol et (bir kez banner düğmesi isim kalemiyle çakıştı).
- Değişiklikten sonra telefon ölçüsünde Playwright ile dene, konsol hatası olmasın.
