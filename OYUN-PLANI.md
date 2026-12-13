# LTF — "Kilidin Ardındaki Krallık" planı

## Teknoloji (korunuyor)
Statik HTML + ES modülleri, GitHub Pages. Oturum ve veri: Supabase (`config.js`). Çeviri: `dil.js` + `dil-en.js`. Bakım: `bakim-kilidi.js`.
Uygulama tek sayfa (`app.html`): sekmeler `#ana-sayfa`, `#manga` (Hikâyeler), `#kesfet`, `#profil`; diğer ekranlar açılır panel (modül dosyaları `config.js` ile yüklenir).
Yeni kütüphane yok. Fontlar ve ikonlar dosya olarak eklendi (bkz. CREDITS.md).

## Sayfa tablosu
| Şu an | Oyun karşılığı | Durum |
|---|---|---|
| `index.html`: siyah ekranda arma, 2,5 sn bekleme | Açılış: logo, ışık geçişi, gökyüzü açılır, "Başlamak için dokun" | Yapıldı (taslak) |
| `login.html`: #121212, cam kart | Canlı gökyüzü + kapı silueti önünde fildişi giriş penceresi, kilit mührü, kapı geçişi | Yapıldı (taslak) |
| Ana Sayfa: selamlama, etkinlik kaydırıcısı, puan kartı, liderlik | Oyun ana menüsü: arkada gökyüzü, üstte profil şeridi, önde etkinlik ve kısayollar | Kabuk yapıldı, içerik sırada |
| Alt menü (6 düğme) | Lacivert şerit, seçili sekmede altın ikon ve kayan yıldız | Yapıldı |
| Profil | Karakter ekranı: büyük avatar, sekmeli bilgiler | Sırada |
| Keşfet (üye arama, liderlik) | Karakter seçim ızgarası, seçilen üyenin detayı yanda | Sırada |
| Duyurular / Posta | Solda liste, sağda içerik olan duyuru penceresi | Sırada |
| Sohbet | Oyun içi telefon ekranı | Sırada |
| Görevler / Etkinlik merkezi | Görev günlüğü | Sırada |
| Bildirimler | Yandan kayan, üst üste düzenli dizilen bildirimler | Sırada |
| Ayarlar | Kategorili oyun ayarları; ses seviyeleri ve grafik kalitesi eklendi | Kısmen |
| Yönetim (kod, posta gönderme) | Aynı stil, süssüz | Sırada |
| `404.html`, `bakim.html`, yükleme ve boş ekranlar | Aynı dünyadan, ne olduğunu ve ne yapılacağını söyleyen ekranlar | Sırada |

## Ortak dil
- Renkler: `oyun-tema.css` (`--gece`, `--mor`, `--altin`, `--fildisi`, `--murekkep`, `--yildiz`)
- Bileşenler: `.ltf-panel` (çift çerçeve + köşe yıldızları), `.ltf-btn` (hap, solda ikon dairesi, dışa açılan halka), `.ltf-alan` (ortadan açılan altın çizgi), `.ltf-ayrac` (ortası yıldızlı çizgi)
- Gökyüzü: `gokyuzu.js` (tek canvas, sekme gizlenince durur, grafik kalitesine uyar)
- Ses: `ses.js` (ana/müzik/efekt seviyeleri, yeni sesler, müzik yükleyici `muzik/tema.mp3`)
