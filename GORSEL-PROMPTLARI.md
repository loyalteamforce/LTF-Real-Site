# Sitenin gereken görselleri — Gemini promptları

Toplam 227 görsel. Her başlığın altında dosya adı (`id`), boyut ve tam prompt var.
Gemini'de promptu yapıştır, çıkan resmi bana gönder ve hangisi olduğunu yaz (ör. `kart/dal--tohka`).
Ben boyutlarını ayarlayıp siteye eklerim; `assets/manifest.json` kaydını ben yaparım.
Görsel gelmeyen yerde sitede düz yer tutucu durur, hiçbir şey bozulmaz.

Kurallar:
- Resimlerde yazı, isim, logo, çerçeve, yıldız olmayacak: site bunları kendisi çiziyor.
- Date A Live ve Lord of the Mysteries karakterleri **hayran çizimi** olarak üretilir; resmi görsel kullanılmaz.
- Gemini isimli karakteri çizmezse prompttaki görünüş tarifi yeterli, ismi silip tekrar dene.
- İkonlarda arka plan düz beyaz; ben siler, saydam yaparım.

## Öncelik sırası
1. Kart arka yüzleri (4) ve afişler (4): her ekranda görünüyor.
2. Eşya ikonları (26): envanter, mağaza, ödül.
3. Date A Live (11) ve Lord of the Mysteries (9) kartları.
4. Kronik kartları (120).
5. Randevu sahneleri (33), kaplamalar (15), mesaj kişileri (5).

İçindekiler: [1. Kart arka yüzleri](#1-kart-arka-yüzleri) · [2. Afişler](#2-afişler) · [3. Eşya ikonları](#3-eşya-ikonları) · [4. Mesaj kişileri](#4-mesaj-kişileri) · [5. Date A Live kartları](#5-date-a-live-kartları) · [6. Lord of the Mysteries kartları](#6-lord-of-the-mysteries-kartları) · [7. Kaplamalar](#7-kaplamalar) · [8. Randevu sahneleri](#8-randevu-sahneleri) · [9. Kronik kartları](#9-kronik-kartları)

## 1. Kart arka yüzleri
4 adet · 600×900 · kartın arkası ve seri zemini.

### `arka/kronik`
```
Vertical 2:3 image (600x900). Trading card back design, perfectly symmetrical, flat and premium, matte texture, thin precise gold (#C9A43A) line work, one centered emblem, generous empty space. No text, no letters, no logo, no characters, no glow, no sparkles. deep navy (#0F1428) background; emblem: a simple golden hourglass over an open book, symbolizing history.
```
### `arka/ltf`
```
Vertical 2:3 image (600x900). Trading card back design, perfectly symmetrical, flat and premium, matte texture, thin precise gold (#C9A43A) line work, one centered emblem, generous empty space. No text, no letters, no logo, no characters, no glow, no sparkles. near-black navy background; emblem: a simple golden shield shape with a single star-shaped cut in the center.
```
### `arka/dal`
```
Vertical 2:3 image (600x900). Trading card back design, perfectly symmetrical, flat and premium, matte texture, thin precise gold (#C9A43A) line work, one centered emblem, generous empty space. No text, no letters, no logo, no characters, no glow, no sparkles. deep violet-navy background; emblem: a simple golden crystal-like spirit gem with small wings.
```
### `arka/lotm`
```
Vertical 2:3 image (600x900). Trading card back design, perfectly symmetrical, flat and premium, matte texture, thin precise gold (#C9A43A) line work, one centered emblem, generous empty space. No text, no letters, no logo, no characters, no glow, no sparkles. dark charcoal grey background with faint grey fog texture at the bottom; emblem: a simple golden pocket watch with no numbers.
```
## 2. Afişler
4 adet · 1600×900 (16:9) · çekiliş afişi ve ortak yapım başlığı. Sol tarafın %40'ı boş kalmalı; yazıları site koyuyor.

### `afis/standart`
```
Wide 16:9 banner illustration (1600x900). High-quality anime game key visual, painterly, cinematic lighting. Characters on the RIGHT 60%; the LEFT 40% is calm, darker, simple background with no characters (space for UI text). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Three historical figures drawn in anime style standing together: Cleopatra in Egyptian royal attire, Alexander the Great in Macedonian armor, and Bilge Qaghan in Göktürk fur-trimmed armor. Behind them, a blend of pyramids, a Greek temple and the steppe at golden hour.
```
### `afis/ltf` — **önce LTF kartlarından 2–3 tanesini yükle**
```
Wide 16:9 banner illustration (1600x900). High-quality anime game key visual, painterly, cinematic lighting. Characters on the RIGHT 60%; the LEFT 40% is calm, darker, simple background with no characters (space for UI text). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Use the uploaded LTF character cards as reference. A group of these anime girls posing together heroically, same designs as the references. Night sky with warm gold accents.
```
### `afis/dal`
```
Wide 16:9 banner illustration (1600x900). High-quality anime game key visual, painterly, cinematic lighting. Characters on the RIGHT 60%; the LEFT 40% is calm, darker, simple background with no characters (space for UI text). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art in anime style: several spirit girls from Date A Live (Tohka with long purple hair and violet armor dress, Kurumi in red-black gothic dress with a clock eye, Yoshino in a green rabbit raincoat, Miku with long indigo hair in an idol dress) floating above a modern city at sunset.
```
### `afis/lotm`
```
Wide 16:9 banner illustration (1600x900). High-quality anime game key visual, painterly, cinematic lighting. Characters on the RIGHT 60%; the LEFT 40% is calm, darker, simple background with no characters (space for UI text). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art: Klein Moretti, a young man in a black Victorian suit and top hat holding a cane, seated on a high-backed stone throne above an endless sea of grey fog, ancient pillars around him, dark and mysterious atmosphere, Victorian steampunk tone.
```
## 3. Eşya ikonları
26 adet · 256×256 · envanter, mağaza, ödüller.

### `esya/ani` — Anı Parçası
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a small pale-blue crystal shard with a faint blurred memory image visible inside.
```
### `esya/tas-1` — Mühür Kırığı
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a small broken fragment of a dark stone seal with a cracked gold engraving.
```
### `esya/tas-2` — Mühür Taşı
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a polished dark stone disc with a clean engraved gold seal symbol.
```
### `esya/tas-3` — Parlak Mühür
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a bright polished gold seal medallion with a fine engraved symbol.
```
### `esya/bilet-seyir` — Seyir Bileti
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a navy-blue paper ticket with a gold compass rose printed on it, perforated edge.
```
### `esya/bilet-isik` — Işık Bileti
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a white-and-gold paper ticket with a printed sunburst pattern, perforated edge.
```
### `esya/randevu` — Randevu Bileti
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a soft rose-red paper date ticket tied with a thin satin ribbon.
```
### `esya/jeton-deprem` — Sarsıntı Kristali
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a violet crystal with jagged fractures running through it.
```
### `esya/jeton-sis` — Sis Jetonu
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a pewter-grey metal coin with a swirling fog pattern embossed on it.
```
### `esya/yardimci` — Yardımcı Malzeme
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a small corked glass vial next to a tied bundle of dried herbs.
```
### `esya/oz-seer` — Kâhin özü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a small Victorian glass vial with a brass cap containing liquid essence colored swirling grey fog.
```
### `esya/oz-spectator` — Seyirci özü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a small Victorian glass vial with a brass cap containing liquid essence colored pale violet with a faint eye shape.
```
### `esya/oz-sailor` — Denizci özü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a small Victorian glass vial with a brass cap containing liquid essence colored stormy sea blue with tiny waves.
```
### `esya/oz-bard` — Ozan özü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a small Victorian glass vial with a brass cap containing liquid essence colored warm sunlight gold.
```
### `esya/oz-apprentice` — Çırak özü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a small Victorian glass vial with a brass cap containing liquid essence colored indigo with a tiny floating key.
```
### `esya/oz-mystery-pryer` — Sır arayıcı özü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a small Victorian glass vial with a brass cap containing liquid essence colored deep blue with tiny star specks.
```
### `esya/oz-apothecary` — Eczacı özü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a small Victorian glass vial with a brass cap containing liquid essence colored herbal green with a leaf inside.
```
### `esya/oz-sleepless` — Uykusuz özü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: a small Victorian glass vial with a brass cap containing liquid essence colored deep crimson-black like the night.
```
### `esya/formul-seer` — Seer yolu formülü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: an old rolled parchment recipe tied with string, sealed with a wax seal colored swirling grey fog.
```
### `esya/formul-spectator` — Spectator yolu formülü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: an old rolled parchment recipe tied with string, sealed with a wax seal colored pale violet.
```
### `esya/formul-sailor` — Sailor yolu formülü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: an old rolled parchment recipe tied with string, sealed with a wax seal colored stormy sea blue.
```
### `esya/formul-bard` — Bard yolu formülü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: an old rolled parchment recipe tied with string, sealed with a wax seal colored warm sunlight gold.
```
### `esya/formul-apprentice` — Apprentice yolu formülü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: an old rolled parchment recipe tied with string, sealed with a wax seal colored indigo.
```
### `esya/formul-mystery-pryer` — Mystery Pryer yolu formülü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: an old rolled parchment recipe tied with string, sealed with a wax seal colored deep blue.
```
### `esya/formul-apothecary` — Apothecary yolu formülü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: an old rolled parchment recipe tied with string, sealed with a wax seal colored herbal green.
```
### `esya/formul-sleepless` — Sleepless yolu formülü
```
Square 1:1 game item icon (512x512). One single object, centered, three-quarter view, semi-realistic painted style like a premium mobile RPG item icon, clean silhouette, subtle gold (#C9A43A) accents. Plain pure white background, no shadow on the ground. No text, no letters, no frame, no border, no glow, no sparkles. Object: an old rolled parchment recipe tied with string, sealed with a wax seal colored deep crimson-black like the night.
```
## 4. Mesaj kişileri
5 adet · 256×256 · mesajlardaki profil resmi (yoksa baş harf görünür).

### `kisi/lefi-kart`
```
Square 1:1 avatar portrait (512x512), head and shoulders, centered, anime style, clean flat dark navy (#141A33) background. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. A cute cream-colored cat mascot with big gentle eyes and a tiny gold bell collar, simple clean design, friendly expression (not a human).
```
### `kisi/nehir-dukkan`
```
Square 1:1 avatar portrait (512x512), head and shoulders, centered, anime style, clean flat dark navy (#141A33) background. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. A young Turkish woman baker in her twenties, dark hair tied back with a scarf, flour-dusted apron, warm smile, stone oven glow behind her.
```
### `kisi/dal-tohka`
```
Square 1:1 avatar portrait (512x512), head and shoulders, centered, anime style, clean flat dark navy (#141A33) background. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art: Tohka Yatogami from Date A Live, long dark purple hair with a ponytail ribbon, violet eyes, cheerful smile.
```
### `kisi/lotm-klein`
```
Square 1:1 avatar portrait (512x512), head and shoulders, centered, anime style, clean flat dark navy (#141A33) background. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art: Klein Moretti from Lord of the Mysteries, young man with short black hair and brown eyes, black Victorian suit, calm thoughtful look.
```
### `kisi/lotm-audrey`
```
Square 1:1 avatar portrait (512x512), head and shoulders, centered, anime style, clean flat dark navy (#141A33) background. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art: Audrey Hall from Lord of the Mysteries, young noble lady with golden blond hair and green eyes, elegant Victorian dress, gentle smile.
```
## 5. Date A Live kartları
11 adet · 600×900 · hayran çizimi.

### `kart/dal--tohka` — Tohka Yatogami (Menekşe Kılıcın Prensesi)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Tohka Yatogami from Date A Live: long dark purple hair in a high ponytail with a ribbon, violet eyes, purple-and-gold armored princess dress, holding a huge broadsword. Background: ruined city street under a stormy sky.
```
### `kart/dal--kurumi` — Kurumi Tokisaki (Saat Kulesinin Gölgesi)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Kurumi Tokisaki from Date A Live: black hair in uneven twin tails, one red eye and one golden clock-face eye, red-and-black gothic lolita dress, holding an antique flintlock pistol. Background: giant clock tower at dusk.
```
### `kart/dal--origami` — Origami Tobiichi (Beyaz Kanatlı Nişancı)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Origami Tobiichi from Date A Live: short white-silver hair, calm blue eyes, white mechanical wing armor, holding a long futuristic rifle. Background: sky above clouds.
```
### `kart/dal--mukuro` — Mukuro Hoshimiya (Yıldız Anahtarının Bekçisi)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Mukuro Hoshimiya from Date A Live: extremely long golden hair, golden eyes, star-shaped hair ornaments, golden space-themed robe, holding a large ornate key staff. Background: starry deep space.
```
### `kart/dal--kotori` — Kotori Itsuka (Köprünün Genç Komutanı)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Kotori Itsuka from Date A Live: long red hair in twin tails with black ribbons, red eyes, lollipop in her mouth, red commander coat on her shoulders. Background: futuristic airship command bridge.
```
### `kart/dal--yoshino` — Yoshino Himekawa (Yağmur Bahçesinin Kızı)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Yoshino Himekawa from Date A Live: short light-blue hair, blue eyes, green hooded rabbit-ear raincoat, a white rabbit hand puppet on her left hand, shy expression. Background: rainy garden with puddles.
```
### `kart/dal--kaguya-yuzuru` — Kaguya & Yuzuru Yamai (Fırtınanın İki Yarısı)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Kaguya & Yuzuru Yamai from Date A Live: twin girls with orange hair, one with a confident dramatic pose and the other calm with sleepy eyes, matching wind-themed outfits with belts and chains, back to back. Background: wild windy sky.
```
### `kart/dal--miku` — Miku Izayoi (Sahnenin Işıltılı Sesi)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Miku Izayoi from Date A Live: long indigo-blue hair, silver eyes, elegant idol stage dress, holding a microphone, singing. Background: concert stage with spotlights.
```
### `kart/dal--natsumi` — Natsumi (Bin Yüzlü Cadı)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Natsumi from Date A Live: messy green hair, green eyes, big witch hat, cute witch outfit, holding a broom, shy-grumpy expression. Background: room full of mirrors.
```
### `kart/dal--nia` — Nia Honjou (Her Şeyi Bilen Çizer)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Nia Honjou from Date A Live: long messy dark hair, glasses, oversized hoodie, holding a sketchbook and pen, playful grin. Background: cozy cluttered art desk at night.
```
### `kart/dal--shido` — Shido Itsuka (Ruhların Dostu)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Shido Itsuka from Date A Live: teenage boy with short dark blue hair, kind eyes, Japanese high school uniform with an apron over it, holding a bento box, warm smile. Background: home kitchen in evening light.
```
## 6. Lord of the Mysteries kartları
9 adet · 600×900 · hayran çizimi.

### `kart/lotm--klein` — Klein Moretti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Victorian steampunk mood. Fan art of Klein Moretti from Lord of the Mysteries: young man with short black hair and brown eyes, black Victorian suit, top hat, cane, golden pocket watch. Background: endless grey fog with an ancient stone palace.
```
### `kart/lotm--audrey` — Audrey Hall
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Victorian steampunk mood. Fan art of Audrey Hall from Lord of the Mysteries: young noble lady with golden blond hair and green eyes, elegant Victorian ball gown, a golden retriever by her side. Background: grand ballroom with chandeliers.
```
### `kart/lotm--alger` — Alger Wilson
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Victorian steampunk mood. Fan art of Alger Wilson from Lord of the Mysteries: tall stern sea captain with dark hair, weathered captain's coat, standing on a ship deck. Background: stormy sea and lightning.
```
### `kart/lotm--derrick` — Derrick Berg
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Victorian steampunk mood. Fan art of Derrick Berg from Lord of the Mysteries: honest young man with pale blond hair and blue eyes, simple dark clothes, holding up a small light. Background: dark city that has never seen the sun.
```
### `kart/lotm--fors` — Fors Wall
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Victorian steampunk mood. Fan art of Fors Wall from Lord of the Mysteries: young woman writer with light brown hair, relaxed sleepy expression, simple dress, notebook in hand, stepping out of a glowing door frame. Background: Victorian street.
```
### `kart/lotm--cattleya` — Cattleya
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Victorian steampunk mood. Fan art of Cattleya from Lord of the Mysteries: woman with long purple hair and heavy thick glasses, captain's coat, holding a star chart. Background: ship cabin with star maps.
```
### `kart/lotm--emlyn` — Emlyn White
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Victorian steampunk mood. Fan art of Emlyn White from Lord of the Mysteries: pale young man with black hair and red eyes, elegant aristocratic clothes, holding a potted plant, proud look. Background: greenhouse full of herbs.
```
### `kart/lotm--leonard` — Leonard Mitchell
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Victorian steampunk mood. Fan art of Leonard Mitchell from Lord of the Mysteries: young man with black hair and green eyes, long black Nighthawk trench coat, holding a small poetry notebook. Background: foggy Victorian city at night under a red moon.
```
### `kart/lotm--dunn` — Dunn Smith
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Victorian steampunk mood. Fan art of Dunn Smith from Lord of the Mysteries: calm middle-aged man with grey eyes, black trench coat and hat, Nighthawk captain. Background: gas-lit foggy Tingen street at night.
```
## 7. Kaplamalar
15 adet · 600×900 · aynı karakterin özel kıyafetli hâli (randevu mührü ödülü ve mağaza).

### `kaplama/dal--tohka--randevu` — Tohka Yatogami, randevu kıyafeti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Tohka Yatogami from Date A Live in a casual date outfit (stylish everyday clothes instead of battle attire), relaxed happy expression. Keep her hair and eye colors: long dark purple hair in a high ponytail with a ribbon. Background: a pleasant city date spot in soft evening light.
```
### `kaplama/dal--kurumi--randevu` — Kurumi Tokisaki, randevu kıyafeti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Kurumi Tokisaki from Date A Live in a casual date outfit (stylish everyday clothes instead of battle attire), relaxed happy expression. Keep her hair and eye colors: black hair in uneven twin tails. Background: a pleasant city date spot in soft evening light.
```
### `kaplama/dal--origami--randevu` — Origami Tobiichi, randevu kıyafeti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Origami Tobiichi from Date A Live in a casual date outfit (stylish everyday clothes instead of battle attire), relaxed happy expression. Keep her hair and eye colors: short white-silver hair. Background: a pleasant city date spot in soft evening light.
```
### `kaplama/dal--mukuro--randevu` — Mukuro Hoshimiya, randevu kıyafeti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Mukuro Hoshimiya from Date A Live in a casual date outfit (stylish everyday clothes instead of battle attire), relaxed happy expression. Keep her hair and eye colors: extremely long golden hair. Background: a pleasant city date spot in soft evening light.
```
### `kaplama/dal--kotori--randevu` — Kotori Itsuka, randevu kıyafeti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Kotori Itsuka from Date A Live in a casual date outfit (stylish everyday clothes instead of battle attire), relaxed happy expression. Keep her hair and eye colors: long red hair in twin tails with black ribbons. Background: a pleasant city date spot in soft evening light.
```
### `kaplama/dal--yoshino--randevu` — Yoshino Himekawa, randevu kıyafeti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Yoshino Himekawa from Date A Live in a casual date outfit (stylish everyday clothes instead of battle attire), relaxed happy expression. Keep her hair and eye colors: short light-blue hair. Background: a pleasant city date spot in soft evening light.
```
### `kaplama/dal--kaguya-yuzuru--randevu` — Kaguya & Yuzuru Yamai, randevu kıyafeti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Kaguya & Yuzuru Yamai from Date A Live in a casual date outfit (stylish everyday clothes instead of battle attire), relaxed happy expression. Keep her hair and eye colors: twin girls with orange hair. Background: a pleasant city date spot in soft evening light.
```
### `kaplama/dal--miku--randevu` — Miku Izayoi, randevu kıyafeti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Miku Izayoi from Date A Live in a casual date outfit (stylish everyday clothes instead of battle attire), relaxed happy expression. Keep her hair and eye colors: long indigo-blue hair. Background: a pleasant city date spot in soft evening light.
```
### `kaplama/dal--natsumi--randevu` — Natsumi, randevu kıyafeti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Natsumi from Date A Live in a casual date outfit (stylish everyday clothes instead of battle attire), relaxed happy expression. Keep her hair and eye colors: messy green hair. Background: a pleasant city date spot in soft evening light.
```
### `kaplama/dal--nia--randevu` — Nia Honjou, randevu kıyafeti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Nia Honjou from Date A Live in a casual date outfit (stylish everyday clothes instead of battle attire), relaxed happy expression. Keep her hair and eye colors: long messy dark hair. Background: a pleasant city date spot in soft evening light.
```
### `kaplama/dal--shido--randevu` — Shido Itsuka, randevu kıyafeti
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Shido Itsuka from Date A Live in a casual date outfit (stylish everyday clothes instead of battle attire), relaxed happy expression. Keep her hair and eye colors: teenage boy with short dark blue hair. Background: a pleasant city date spot in soft evening light.
```
### `kaplama/dal--tohka--okul`
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Tohka Yatogami from Date A Live in a Japanese high school uniform, long dark purple ponytail, violet eyes, holding a melon bread, school hallway with sunlight.
```
### `kaplama/lotm--klein--palto`
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Fan art of Klein Moretti from Lord of the Mysteries in a long dark winter overcoat and scarf, top hat, snowy Victorian street at night with gas lamps.
```
### `kaplama/ltf--kagari--gece` — **önce kartını yükle**
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Use the uploaded Kagari card as the exact character reference. Same girl in an elegant night outfit, city lights at night behind her.
```
### `kaplama/ltf--tsukiyo--kis` — **önce kartını yükle**
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Use the uploaded Tsukiyo card as the exact character reference. Same girl in a warm winter outfit with a scarf, snowy night with a big moon.
```
## 8. Randevu sahneleri
33 adet · 1200×800 · randevu konuşmasının arka planı. İçinde **insan yok**, sadece mekân.

### `randevu/dal--tohka-1` — Fırın sokağı
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: bakery street, cozy modern Japanese city atmosphere.
```
### `randevu/dal--tohka-2` — Yağmurlu durak
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: rainy bus stop, cozy modern Japanese city atmosphere.
```
### `randevu/dal--tohka-3` — Gece tepesi
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: hilltop at night, cozy modern Japanese city atmosphere.
```
### `randevu/dal--kurumi-1` — Saatçi dükkânı
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: clockmaker's shop, cozy modern Japanese city atmosphere.
```
### `randevu/dal--kurumi-2` — Çay salonu
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: tea salon, cozy modern Japanese city atmosphere.
```
### `randevu/dal--kurumi-3` — Kule saati
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: tower clock, cozy modern Japanese city atmosphere.
```
### `randevu/dal--origami-1` — Kütüphane
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: library, cozy modern Japanese city atmosphere.
```
### `randevu/dal--origami-2` — Atış alanı
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: practice range, cozy modern Japanese city atmosphere.
```
### `randevu/dal--origami-3` — Sabah çatısı
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: rooftop at dawn, cozy modern Japanese city atmosphere.
```
### `randevu/dal--mukuro-1` — Gözlemevi
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: observatory, cozy modern Japanese city atmosphere.
```
### `randevu/dal--mukuro-2` — Saç salonu
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: hair salon, cozy modern Japanese city atmosphere.
```
### `randevu/dal--mukuro-3` — Kapı önü
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: at the door, cozy modern Japanese city atmosphere.
```
### `randevu/dal--kotori-1` — Komuta köprüsü
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: command bridge, cozy modern Japanese city atmosphere.
```
### `randevu/dal--kotori-2` — Şekerci
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: candy shop, cozy modern Japanese city atmosphere.
```
### `randevu/dal--kotori-3` — Bahçe
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: backyard, cozy modern Japanese city atmosphere.
```
### `randevu/dal--yoshino-1` — Yağmur bahçesi
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: rain garden, cozy modern Japanese city atmosphere.
```
### `randevu/dal--yoshino-2` — Su birikintileri
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: puddles, cozy modern Japanese city atmosphere.
```
### `randevu/dal--yoshino-3` — Gökkuşağı köprüsü
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: rainbow bridge, cozy modern Japanese city atmosphere.
```
### `randevu/dal--kaguya-yuzuru-1` — Oyun salonu
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: arcade, cozy modern Japanese city atmosphere.
```
### `randevu/dal--kaguya-yuzuru-2` — Sahil rüzgârı
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: windy beach, cozy modern Japanese city atmosphere.
```
### `randevu/dal--kaguya-yuzuru-3` — Fener
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: lighthouse, cozy modern Japanese city atmosphere.
```
### `randevu/dal--miku-1` — Prova salonu
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: rehearsal hall, cozy modern Japanese city atmosphere.
```
### `randevu/dal--miku-2` — Kulis
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: backstage, cozy modern Japanese city atmosphere.
```
### `randevu/dal--miku-3` — Boş sahne
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: empty stage, cozy modern Japanese city atmosphere.
```
### `randevu/dal--natsumi-1` — Dönüşüm odası
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: changing room, cozy modern Japanese city atmosphere.
```
### `randevu/dal--natsumi-2` — Kafe
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: café, cozy modern Japanese city atmosphere.
```
### `randevu/dal--natsumi-3` — Ayna önü
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: in front of a mirror, cozy modern Japanese city atmosphere.
```
### `randevu/dal--nia-1` — Çizim masası
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: drawing desk, cozy modern Japanese city atmosphere.
```
### `randevu/dal--nia-2` — Kitapçı
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: bookstore, cozy modern Japanese city atmosphere.
```
### `randevu/dal--nia-3` — Gece balkonu
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: night balcony, cozy modern Japanese city atmosphere.
```
### `randevu/dal--shido-1` — Mutfak
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: kitchen, cozy modern Japanese city atmosphere.
```
### `randevu/dal--shido-2` — Okul yolu
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: way to school, cozy modern Japanese city atmosphere.
```
### `randevu/dal--shido-3` — Akşam parkı
```
Wide 3:2 background illustration (1200x800). Anime visual-novel background art, detailed, painterly, soft natural lighting, NO people, NO characters, empty scene. The bottom third is simple and slightly darker (a dialogue box goes there). No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Scene: evening park, cozy modern Japanese city atmosphere.
```
## 9. Kronik kartları
120 adet · 600×900 · tarihî kişiler, anime tarzı. Yıldız sayısı kartın havasını belirler.

### `kart/kirmizi-iplik--mira` — Kleopatra (★★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Cleopatra VII, last queen of Egypt, 1st century BC. Drawn as an attractive anime-style woman, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crown and jewelry. dramatic heroic pose, strong rim light, rich detailed background. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/sakura-yagmuru--hana` — II. Ramses (★★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Ramesses II, the great pharaoh, 13th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. dramatic heroic pose, strong rim light, rich detailed background. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/soguk-intikam--ruzgar` — Nefertiti (★★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Nefertiti, queen of Egypt, 14th century BC. Drawn as an attractive anime-style woman, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crown and jewelry. dramatic heroic pose, strong rim light, rich detailed background. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/siyah-kugu--asya` — Tomris (★★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Tomyris, queen of the Massagetae, 6th century BC. Drawn as an attractive anime-style woman, historically inspired look: Scythian-Saka steppe attire: embroidered felt tunic, gold plaque belt, pointed cap, scale armor details. Holding or wearing: royal crown and jewelry. dramatic heroic pose, strong rim light, rich detailed background. Background: open golden steppe under a wide sky.
```
### `kart/son-raunt--taran` — Mete Han (★★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Modu Chanyu (Mete Han), ruler of the Xiongnu (Asian Huns), 2nd century BC. Drawn as an attractive anime-style man, historically inspired look: Xiongnu steppe warrior-king attire: fur-trimmed robe, lamellar armor, composite bow, gold belt plaques. Holding or wearing: crown and scepter. dramatic heroic pose, strong rim light, rich detailed background. Background: vast steppe with horse herds and yurts.
```
### `kart/kunuri--kemal` — Büyük İskender (★★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Alexander the Great, king of Macedon, 4th century BC. Drawn as an attractive anime-style man, historically inspired look: Macedonian royal armor: bronze muscle cuirass, red cloak, crested helmet in hand. Holding or wearing: crown and scepter. dramatic heroic pose, strong rim light, rich detailed background. Background: battlefield at sunrise with a phalanx far behind.
```
### `kart/kurtulus-vapuru--deniz` — Gılgamış (★★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Gilgamesh, king of Uruk, epic hero, 27th century BC. Drawn as an attractive anime-style man, historically inspired look: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men. Holding or wearing: crown and scepter. dramatic heroic pose, strong rim light, rich detailed background. Background: mud-brick ziggurat by the Euphrates at golden hour.
```
### `kart/zafer-safagi--yaren` — Hatşepsut (★★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Hatshepsut, female pharaoh, 15th century BC. Drawn as an attractive anime-style woman, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. dramatic heroic pose, strong rim light, rich detailed background. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/son-mektup--eren` — Tutankamon (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Tutankhamun, the young pharaoh, 14th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. confident pose, elegant lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/yagmurdan-sonra--selin` — Ahenaton (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Akhenaten, the sun pharaoh, 14th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. confident pose, elegant lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/veda-treni--defne` — İmhotep (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Imhotep, architect and physician, 27th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: herbs and medical tools. confident pose, elegant lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/gumus-yuzuk--zeynep` — III. Thutmose (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Thutmose III, warrior pharaoh, 15th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. confident pose, elegant lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/yarim-kalan-sarki--deniz` — Keops (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Khufu, pharaoh of the Great Pyramid, 26th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. confident pose, elegant lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/ay-isiginda-soz--ela` — Nefertari (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Nefertari, queen of Ramesses II, 13th century BC. Drawn as an attractive anime-style woman, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crown and jewelry. confident pose, elegant lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/kalbimin-kapisi--nehir` — Akadlı Sargon (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Sargon of Akkad, founder of the first empire, 24th century BC. Drawn as an attractive anime-style man, historically inspired look: Akkadian royal attire: draped wool robe, horned crown, long curled beard for men. Holding or wearing: crown and sword. confident pose, elegant lighting. Background: Mesopotamian city walls and a ziggurat.
```
### `kart/gece-yarisi-bulusmasi--su` — Hammurabi (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Hammurabi, lawgiver king of Babylon, 18th century BC. Drawn as an attractive anime-style man, historically inspired look: Babylonian royal attire: fringed embroidered robe, tall crown, curled beard for men. Holding or wearing: crown and scepter. confident pose, elegant lighting. Background: blue glazed-brick gate with lion reliefs.
```
### `kart/golgelerin-hesabi--derya` — Enheduanna (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Enheduanna, high priestess, first known poet, 23rd century BC. Drawn as an attractive anime-style woman, historically inspired look: Akkadian royal attire: draped wool robe, horned crown, long curled beard for men. Holding or wearing: lyre or scroll. confident pose, elegant lighting. Background: Mesopotamian city walls and a ziggurat.
```
### `kart/kirik-ayna--ipek` — Büyük Kiros (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Cyrus the Great, Persian emperor, 6th century BC. Drawn as an attractive anime-style man, historically inspired look: Achaemenid Persian attire: pleated robe, crenellated crown, gold jewelry. Holding or wearing: imperial regalia. confident pose, elegant lighting. Background: Persepolis stone stairways and columns.
```
### `kart/kullerden-donus--cemre` — Leonidas (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Leonidas I, king of Sparta, 5th century BC. Drawn as an attractive anime-style man, historically inspired look: Spartan hoplite armor: bronze cuirass, red cloak, crested Corinthian helmet, round shield. Holding or wearing: crown and scepter. confident pose, elegant lighting. Background: rocky mountain pass at dawn.
```
### `kart/pasli-zincir--yusuf` — Hannibal (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Hannibal Barca, Carthaginian general, 3rd century BC. Drawn as an attractive anime-style man, historically inspired look: Carthaginian attire: purple-dyed robe or bronze armor, gold jewelry. Holding or wearing: sword and armor. confident pose, elegant lighting. Background: Mediterranean harbor of Carthage with ships.
```
### `kart/sessiz-tanik--sedef` — Spartaküs (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Spartacus, rebel gladiator, 1st century BC. Drawn as an attractive anime-style man, historically inspired look: Roman attire: toga with purple border, laurel wreath, or legionary armor for soldiers. Holding or wearing: gladiator armor and short sword. confident pose, elegant lighting. Background: marble Roman forum with columns.
```
### `kart/zehirli-miras--elif` — Jül Sezar (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Julius Caesar, Roman general, 1st century BC. Drawn as an attractive anime-style man, historically inspired look: Roman attire: toga with purple border, laurel wreath, or legionary armor for soldiers. Holding or wearing: sword and armor. confident pose, elegant lighting. Background: marble Roman forum with columns.
```
### `kart/enkaz--lal` — Attila (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Attila, ruler of the European Huns, 5th century. Drawn as an attractive anime-style man, historically inspired look: Hunnic warlord attire: fur-trimmed lamellar armor, gold diadem, composite bow. Holding or wearing: crown and scepter. confident pose, elegant lighting. Background: misty plains with a horseback army in the distance.
```
### `kart/kizil-ufuk--ayla` — Bilge Kağan (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Bilge Qaghan, Göktürk qaghan, 8th century. Drawn as an attractive anime-style man, historically inspired look: Göktürk attire: long belted kaftan with fur trim, lamellar armor, braided hair, wolf-head standard. Holding or wearing: fur-trimmed crown. confident pose, elegant lighting. Background: Orkhon valley steppe, stone stele with Old Turkic runes in the distance.
```
### `kart/sessiz-hendek--hasan` — Tonyukuk (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Tonyukuk, Göktürk vizier and sage, 8th century. Drawn as an attractive anime-style man, historically inspired look: Göktürk attire: long belted kaftan with fur trim, lamellar armor, braided hair, wolf-head standard. Holding or wearing: staff of office and scrolls. confident pose, elegant lighting. Background: Orkhon valley steppe, stone stele with Old Turkic runes in the distance.
```
### `kart/son-cephe--tegmen-ferda` — Boudica (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Boudica, rebel queen of the Iceni, 1st century. Drawn as an attractive anime-style woman, historically inspired look: Celtic Iceni attire: plaid cloak, gold torc necklace, long red hair, spear. Holding or wearing: royal crown and jewelry. confident pose, elegant lighting. Background: misty green British hills with a chariot.
```
### `kart/kar-altinda--yusuf` — Zenobia (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Zenobia, queen of Palmyra, 3rd century. Drawn as an attractive anime-style woman, historically inspired look: Palmyrene royal attire: rich silk robes, jeweled headdress, Roman-Syrian style. Holding or wearing: royal crown and jewelry. confident pose, elegant lighting. Background: desert colonnades of Palmyra.
```
### `kart/istiklal-yolu--elif` — Asurbanipal (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Ashurbanipal, librarian king of Assyria, 7th century BC. Drawn as an attractive anime-style man, historically inspired look: Assyrian royal attire: fringed robe, tall fez-like crown, long braided beard for men. Holding or wearing: crown and scepter. confident pose, elegant lighting. Background: palace hall with stone lamassu reliefs.
```
### `kart/sancak-altinda--emre` — II. Nebukadnezar (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Nebuchadnezzar II, king of Babylon, 6th century BC. Drawn as an attractive anime-style man, historically inspired look: Babylonian royal attire: fringed embroidered robe, tall crown, curled beard for men. Holding or wearing: crown and scepter. confident pose, elegant lighting. Background: blue glazed-brick gate with lion reliefs.
```
### `kart/dicle-nin-kiyisinda--kamil` — Kral Midas (★★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure King Midas, king of Phrygia, 8th century BC. Drawn as an attractive anime-style man, historically inspired look: Phrygian royal attire: Phrygian cap, embroidered robe, gold ornaments. Holding or wearing: crown and scepter. confident pose, elegant lighting. Background: Anatolian highland city with gold-glinting rocks.
```
### `kart/kirmizi-iplik--doruk` — Ahmose (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Ahmose I, pharaoh, 16th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/kirmizi-iplik--safiye-nine` — III. Amenhotep (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Amenhotep III, pharaoh, 14th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/kirmizi-iplik--yuzbasi-aras` — I. Seti (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Seti I, pharaoh, 13th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/son-mektup--lale` — Merneptah (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Merneptah, pharaoh, 13th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/son-mektup--kemalettin-bey` — Tiye (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Queen Tiye, queen, 14th century BC. Drawn as an attractive anime-style woman, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crown and jewelry. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/son-mektup--yasar-usta` — Ankhesenamun (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Ankhesenamun, queen, 14th century BC. Drawn as an attractive anime-style woman, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crown and jewelry. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/yagmurdan-sonra--barkin` — Djoser (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Djoser, pharaoh of the step pyramid, 27th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/yagmurdan-sonra--nermin-hoca` — Snefru (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Sneferu, pyramid-builder pharaoh, 26th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/yagmurdan-sonra--cem` — Kefren (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Khafre, pharaoh, 26th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/veda-treni--kuzey` — Mikerinos (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Menkaure, pharaoh, 25th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/veda-treni--ilyas-amca` — Narmer (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Narmer, king who unified Egypt, 31st century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/veda-treni--ada` — II. Pepi (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Pepi II, pharaoh, 23rd century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/gumus-yuzuk--kaan` — Teti (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Teti, pharaoh, 24th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/gumus-yuzuk--garbis-usta` — Ptahhotep (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Ptahhotep, wise vizier, 25th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: staff of office and scrolls. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/gumus-yuzuk--hulya-hanim` — Sinuhe (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Sinuhe, court official, 20th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: scroll and official sash. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/yarim-kalan-sarki--arda` — Neferhotep (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Neferhotep I, pharaoh, 18th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/yarim-kalan-sarki--melis` — Senenmut (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Senenmut, royal architect, 15th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: building plans. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/yarim-kalan-sarki--fikret-bey` — Kagemni (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Kagemni, vizier, 24th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: staff of office and scrolls. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/ay-isiginda-soz--kerem` — Ani (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Ani the scribe, scribe, 13th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: papyrus and reed pen. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/ay-isiginda-soz--hasan-reis` — Meritaten (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Meritaten, princess, 14th century BC. Drawn as an attractive anime-style woman, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: delicate jewelry and diadem. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/ay-isiginda-soz--binbasi-nazmi` — Nebamun (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Nebamun, scribe, 14th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: papyrus and reed pen. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/sakura-yagmuru--emir` — Rahotep (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Rahotep, prince, 26th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal regalia. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/sakura-yagmuru--nazmi-dede` — Nofret (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Nofret, princess, 26th century BC. Drawn as an attractive anime-style woman, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: delicate jewelry and diadem. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/sakura-yagmuru--aiko` — Sobekneferu (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Sobekneferu, female pharaoh, 18th century BC. Drawn as an attractive anime-style woman, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/kalbimin-kapisi--mert` — I. Psamtik (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Psamtik I, pharaoh, 7th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/kalbimin-kapisi--riza-usta` — Taharka (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Taharqa, Kushite pharaoh, 7th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/kalbimin-kapisi--selahattin-bey` — Piye (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Piye, Kushite king, 8th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/gece-yarisi-bulusmasi--mavi` — Hor-Aha (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Hor-Aha, pharaoh, 31st century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/gece-yarisi-bulusmasi--tunc` — Kamose (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Kamose, pharaoh, 16th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/gece-yarisi-bulusmasi--gulten-teyze` — II. Mentuhotep (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Mentuhotep II, pharaoh, 21st century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: royal crook and flail, nemes headdress. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/golgelerin-hesabi--kaan` — Seneb (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Seneb, court official, 25th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes. Holding or wearing: scroll and official sash. calm standing pose, soft lighting. Background: sandstone temple columns with painted hieroglyph reliefs, warm desert light.
```
### `kart/golgelerin-hesabi--ferit-bey` — Ur-Nammu (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Ur-Nammu, king of Ur, 21st century BC. Drawn as an attractive anime-style man, historically inspired look: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: mud-brick ziggurat by the Euphrates at golden hour.
```
### `kart/golgelerin-hesabi--nazli` — Gudea (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Gudea, ruler of Lagash, 22nd century BC. Drawn as an attractive anime-style man, historically inspired look: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: mud-brick ziggurat by the Euphrates at golden hour.
```
### `kart/soguk-intikam--kaptan-hazar` — Şulgi (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Shulgi, king of Ur, 21st century BC. Drawn as an attractive anime-style man, historically inspired look: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: mud-brick ziggurat by the Euphrates at golden hour.
```
### `kart/soguk-intikam--ayaz` — Naram-Sin (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Naram-Sin, king of Akkad, 23rd century BC. Drawn as an attractive anime-style man, historically inspired look: Akkadian royal attire: draped wool robe, horned crown, long curled beard for men. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Mesopotamian city walls and a ziggurat.
```
### `kart/soguk-intikam--kezban-nine` — Ziusudra (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Ziusudra, hero of the great flood legend, legendary age. Drawn as an attractive anime-style man, historically inspired look: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men. Holding or wearing: heroic pose. calm standing pose, soft lighting. Background: mud-brick ziggurat by the Euphrates at golden hour.
```
### `kart/kirik-ayna--leyla-sezer` — Puabi (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Queen Puabi, queen of Ur, 26th century BC. Drawn as an attractive anime-style woman, historically inspired look: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men. Holding or wearing: royal crown and jewelry. calm standing pose, soft lighting. Background: mud-brick ziggurat by the Euphrates at golden hour.
```
### `kart/kirik-ayna--cagan` — Kubaba (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Kubaba, queen of Kish, 25th century BC. Drawn as an attractive anime-style woman, historically inspired look: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men. Holding or wearing: royal crown and jewelry. calm standing pose, soft lighting. Background: mud-brick ziggurat by the Euphrates at golden hour.
```
### `kart/kirik-ayna--bora` — Şammuramat (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Shammuramat, queen of Assyria, 9th century BC. Drawn as an attractive anime-style woman, historically inspired look: Assyrian royal attire: fringed robe, tall fez-like crown, long braided beard for men. Holding or wearing: royal crown and jewelry. calm standing pose, soft lighting. Background: palace hall with stone lamassu reliefs.
```
### `kart/kullerden-donus--tolga-arman` — III. Tiglat-Pileser (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Tiglath-Pileser III, king of Assyria, 8th century BC. Drawn as an attractive anime-style man, historically inspired look: Assyrian royal attire: fringed robe, tall fez-like crown, long braided beard for men. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: palace hall with stone lamassu reliefs.
```
### `kart/kullerden-donus--sinan` — Sanherib (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Sennacherib, king of Assyria, 7th century BC. Drawn as an attractive anime-style man, historically inspired look: Assyrian royal attire: fringed robe, tall fez-like crown, long braided beard for men. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: palace hall with stone lamassu reliefs.
```
### `kart/kullerden-donus--melike` — III. Hattuşili (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Hattusili III, Hittite king, 13th century BC. Drawn as an attractive anime-style man, historically inspired look: Hittite attire: long robe, tall conical crown, curled-toe shoes. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Hattusa stone walls and the Lion Gate.
```
### `kart/siyah-kugu--mira` — Puduhepa (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Puduhepa, Hittite queen, 13th century BC. Drawn as an attractive anime-style woman, historically inspired look: Hittite attire: long robe, tall conical crown, curled-toe shoes. Holding or wearing: royal crown and jewelry. calm standing pose, soft lighting. Background: Hattusa stone walls and the Lion Gate.
```
### `kart/siyah-kugu--efe` — I. Şuppiluliuma (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Suppiluliuma I, Hittite king, 14th century BC. Drawn as an attractive anime-style man, historically inspired look: Hittite attire: long robe, tall conical crown, curled-toe shoes. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Hattusa stone walls and the Lion Gate.
```
### `kart/siyah-kugu--renan-hanim` — II. Muvatalli (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Muwatalli II, Hittite king, 13th century BC. Drawn as an attractive anime-style man, historically inspired look: Hittite attire: long robe, tall conical crown, curled-toe shoes. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Hattusa stone walls and the Lion Gate.
```
### `kart/pasli-zincir--savci-nurettin` — Anitta (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Anitta, king of Kussara, 17th century BC. Drawn as an attractive anime-style man, historically inspired look: Bronze Age Anatolian attire: wool robe, bronze jewelry. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Anatolian highland city walls.
```
### `kart/pasli-zincir--esra` — Krezüs (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Croesus, king of Lydia, 6th century BC. Drawn as an attractive anime-style man, historically inspired look: Lydian royal attire: embroidered robe, gold jewelry, early electrum coins in hand. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Sardis river with gold sands.
```
### `kart/pasli-zincir--komiser-haldun` — Alyattes (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Alyattes, king of Lydia, 6th century BC. Drawn as an attractive anime-style man, historically inspired look: Lydian royal attire: embroidered robe, gold jewelry, early electrum coins in hand. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Sardis river with gold sands.
```
### `kart/son-raunt--selma` — Mausolos (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Mausolus, ruler of Caria, 4th century BC. Drawn as an attractive anime-style man, historically inspired look: Carian royal attire: Greek-Persian style robes, gold diadem. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Halicarnassus harbor and a great marble tomb.
```
### `kart/son-raunt--ilgaz` — Artemisia (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Artemisia, queen of Caria, 4th century BC. Drawn as an attractive anime-style woman, historically inspired look: Carian royal attire: Greek-Persian style robes, gold diadem. Holding or wearing: royal crown and jewelry. calm standing pose, soft lighting. Background: Halicarnassus harbor and a great marble tomb.
```
### `kart/son-raunt--cira` — I. Dara (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Darius I, Persian king, 6th century BC. Drawn as an attractive anime-style man, historically inspired look: Achaemenid Persian attire: pleated robe, crenellated crown, gold jewelry. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Persepolis stone stairways and columns.
```
### `kart/sessiz-tanik--orhan-usta` — Serhas (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Xerxes I, Persian king, 5th century BC. Drawn as an attractive anime-style man, historically inspired look: Achaemenid Persian attire: pleated robe, crenellated crown, gold jewelry. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Persepolis stone stairways and columns.
```
### `kart/sessiz-tanik--karahan` — II. Kambises (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Cambyses II, Persian king, 6th century BC. Drawn as an attractive anime-style man, historically inspired look: Achaemenid Persian attire: pleated robe, crenellated crown, gold jewelry. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Persepolis stone stairways and columns.
```
### `kart/sessiz-tanik--guvercin` — Roksana (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Roxana, Bactrian princess, 4th century BC. Drawn as an attractive anime-style woman, historically inspired look: Bactrian noble attire: layered silk, gold jewelry, veil. Holding or wearing: delicate jewelry and diadem. calm standing pose, soft lighting. Background: Bactrian mountain fortress.
```
### `kart/zehirli-miras--sungur-bey` — Perikles (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Pericles, Athenian statesman, 5th century BC. Drawn as an attractive anime-style man, historically inspired look: Classical Athenian attire: himation draped cloak, sandals. Holding or wearing: royal regalia. calm standing pose, soft lighting. Background: Athenian agora with the Acropolis behind.
```
### `kart/zehirli-miras--alkan` — Sokrates (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Socrates, philosopher, 5th century BC. Drawn as an attractive anime-style man, historically inspired look: Classical Athenian attire: himation draped cloak, sandals. Holding or wearing: scroll or book, thoughtful look. calm standing pose, soft lighting. Background: Athenian agora with the Acropolis behind.
```
### `kart/zehirli-miras--hatice-hanim` — Platon (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Plato, philosopher, 4th century BC. Drawn as an attractive anime-style man, historically inspired look: Classical Athenian attire: himation draped cloak, sandals. Holding or wearing: scroll or book, thoughtful look. calm standing pose, soft lighting. Background: Athenian agora with the Acropolis behind.
```
### `kart/enkaz--kaya` — Aristoteles (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Aristotle, philosopher, 4th century BC. Drawn as an attractive anime-style man, historically inspired look: Classical Athenian attire: himation draped cloak, sandals. Holding or wearing: scroll or book, thoughtful look. calm standing pose, soft lighting. Background: Athenian agora with the Acropolis behind.
```
### `kart/enkaz--drago-yapi` — Arşimet (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Archimedes, mathematician, 3rd century BC. Drawn as an attractive anime-style man, historically inspired look: Greek attire: simple chiton. Holding or wearing: compass and wax tablet with geometry. calm standing pose, soft lighting. Background: Syracuse harbor with geometric diagrams drawn in sand.
```
### `kart/enkaz--doktor-aren` — Herodot (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Herodotus, historian, 5th century BC. Drawn as an attractive anime-style man, historically inspired look: Greek traveler attire: himation, travel satchel. Holding or wearing: stack of scrolls. calm standing pose, soft lighting. Background: Aegean harbor town.
```
### `kart/kunuri--umut` — Safo (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Sappho, poet, 6th century BC. Drawn as an attractive anime-style woman, historically inspired look: Archaic Greek attire: flowing chiton, flower crown. Holding or wearing: lyre or scroll. calm standing pose, soft lighting. Background: Lesbos olive groves by the sea.
```
### `kart/kunuri--cavus-berk` — Homeros (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Homer, epic poet, 8th century BC. Drawn as an attractive anime-style man, historically inspired look: Archaic Greek bard attire: simple robe. Holding or wearing: lyre or scroll. calm standing pose, soft lighting. Background: Ionian seaside ruins at dusk.
```
### `kart/kunuri--min-ji` — Themistokles (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Themistocles, Athenian general, 5th century BC. Drawn as an attractive anime-style man, historically inspired look: Classical Athenian attire: himation draped cloak, sandals. Holding or wearing: sword and armor. calm standing pose, soft lighting. Background: Athenian agora with the Acropolis behind.
```
### `kart/kizil-ufuk--yuzbasi-orhan` — Hipokrat (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Hippocrates, physician, 5th century BC. Drawn as an attractive anime-style man, historically inspired look: Greek physician attire: simple chiton. Holding or wearing: herbs and medical tools. calm standing pose, soft lighting. Background: Kos island temple of healing with herbs.
```
### `kart/kizil-ufuk--doktor-sevim` — Pisagor (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Pythagoras, mathematician, 6th century BC. Drawn as an attractive anime-style man, historically inspired look: Greek attire: white robe. Holding or wearing: compass and wax tablet with geometry. calm standing pose, soft lighting. Background: Samos coast with star-filled evening sky.
```
### `kart/kizil-ufuk--poyraz` — Miletli Thales (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Thales of Miletus, philosopher, 6th century BC. Drawn as an attractive anime-style man, historically inspired look: Ionian Greek attire: himation. Holding or wearing: scroll or book, thoughtful look. calm standing pose, soft lighting. Background: Miletus harbor.
```
### `kart/sessiz-hendek--tom` — Diyojen (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Diogenes, philosopher, 4th century BC. Drawn as an attractive anime-style man, historically inspired look: ragged philosopher's cloak, barefoot. Holding or wearing: scroll or book, thoughtful look. calm standing pose, soft lighting. Background: Sinop coast with a large clay jar.
```
### `kart/sessiz-hendek--cavus-ates` — Augustus (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Augustus, Roman emperor, 1st century BC. Drawn as an attractive anime-style man, historically inspired look: Roman attire: toga with purple border, laurel wreath, or legionary armor for soldiers. Holding or wearing: imperial regalia. calm standing pose, soft lighting. Background: marble Roman forum with columns.
```
### `kart/sessiz-hendek--bulbul` — Neron (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Nero, Roman emperor, 1st century. Drawn as an attractive anime-style man, historically inspired look: Roman attire: toga with purple border, laurel wreath, or legionary armor for soldiers. Holding or wearing: imperial regalia. calm standing pose, soft lighting. Background: marble Roman forum with columns.
```
### `kart/son-cephe--bilal` — Trajan (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Trajan, Roman emperor, 2nd century. Drawn as an attractive anime-style man, historically inspired look: Roman attire: toga with purple border, laurel wreath, or legionary armor for soldiers. Holding or wearing: imperial regalia. calm standing pose, soft lighting. Background: marble Roman forum with columns.
```
### `kart/son-cephe--onbasi-kerim` — Hadrian (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Hadrian, Roman emperor, 2nd century. Drawn as an attractive anime-style man, historically inspired look: Roman attire: toga with purple border, laurel wreath, or legionary armor for soldiers. Holding or wearing: imperial regalia. calm standing pose, soft lighting. Background: marble Roman forum with columns.
```
### `kart/son-cephe--yuzbasi-lorant` — Marcus Aurelius (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Marcus Aurelius, philosopher emperor, 2nd century. Drawn as an attractive anime-style man, historically inspired look: Roman attire: toga with purple border, laurel wreath, or legionary armor for soldiers. Holding or wearing: imperial regalia. calm standing pose, soft lighting. Background: marble Roman forum with columns.
```
### `kart/kar-altinda--ismail` — Cicero (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Cicero, orator, 1st century BC. Drawn as an attractive anime-style man, historically inspired look: Roman attire: toga with purple border, laurel wreath, or legionary armor for soldiers. Holding or wearing: raised hand, speaking. calm standing pose, soft lighting. Background: marble Roman forum with columns.
```
### `kart/kar-altinda--anna` — Livia (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Livia Drusilla, Roman empress, 1st century BC. Drawn as an attractive anime-style woman, historically inspired look: Roman attire: toga with purple border, laurel wreath, or legionary armor for soldiers. Holding or wearing: royal regalia. calm standing pose, soft lighting. Background: marble Roman forum with columns.
```
### `kart/kar-altinda--boluk-emini-riza` — Agrippina (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Agrippina the Younger, Roman empress, 1st century. Drawn as an attractive anime-style woman, historically inspired look: Roman attire: toga with purple border, laurel wreath, or legionary armor for soldiers. Holding or wearing: royal regalia. calm standing pose, soft lighting. Background: marble Roman forum with columns.
```
### `kart/istiklal-yolu--alp-efendi` — Vergilius (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Virgil, poet, 1st century BC. Drawn as an attractive anime-style man, historically inspired look: Roman attire: toga with purple border, laurel wreath, or legionary armor for soldiers. Holding or wearing: lyre or scroll. calm standing pose, soft lighting. Background: marble Roman forum with columns.
```
### `kart/istiklal-yolu--ozan` — Bumin Kağan (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Bumin Qaghan, founder of the Göktürk khaganate, 6th century. Drawn as an attractive anime-style man, historically inspired look: Göktürk attire: long belted kaftan with fur trim, lamellar armor, braided hair, wolf-head standard. Holding or wearing: crown and sword. calm standing pose, soft lighting. Background: Orkhon valley steppe, stone stele with Old Turkic runes in the distance.
```
### `kart/istiklal-yolu--kuzgun` — İstemi Yabgu (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Istemi Yabghu, Göktürk yabghu, 6th century. Drawn as an attractive anime-style man, historically inspired look: Göktürk attire: long belted kaftan with fur trim, lamellar armor, braided hair, wolf-head standard. Holding or wearing: fur-trimmed cap and sword. calm standing pose, soft lighting. Background: Orkhon valley steppe, stone stele with Old Turkic runes in the distance.
```
### `kart/sancak-altinda--murat-bey` — Kültigin (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Kul Tigin, Göktürk commander, 8th century. Drawn as an attractive anime-style man, historically inspired look: Göktürk attire: long belted kaftan with fur trim, lamellar armor, braided hair, wolf-head standard. Holding or wearing: sword and armor. calm standing pose, soft lighting. Background: Orkhon valley steppe, stone stele with Old Turkic runes in the distance.
```
### `kart/sancak-altinda--zara` — İlteriş Kağan (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Ilterish Qaghan, Göktürk qaghan, 7th century. Drawn as an attractive anime-style man, historically inspired look: Göktürk attire: long belted kaftan with fur trim, lamellar armor, braided hair, wolf-head standard. Holding or wearing: fur-trimmed crown. calm standing pose, soft lighting. Background: Orkhon valley steppe, stone stele with Old Turkic runes in the distance.
```
### `kart/sancak-altinda--yuzbasi-vidar` — Konfüçyüs (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Confucius, thinker, 6th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Chinese Zhou/Qin dynasty attire: layered silk hanfu, jade ornaments. Holding or wearing: bamboo scroll. calm standing pose, soft lighting. Background: Chinese palace courtyard or bamboo grove.
```
### `kart/kurtulus-vapuru--eleni` — Sun Tzu (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Sun Tzu, master strategist, 6th century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Chinese Zhou/Qin dynasty attire: layered silk hanfu, jade ornaments. Holding or wearing: bamboo strips and a war map. calm standing pose, soft lighting. Background: Chinese palace courtyard or bamboo grove.
```
### `kart/kurtulus-vapuru--kaptan-cemal` — Çin Şi Huang (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Qin Shi Huang, first emperor of China, 3rd century BC. Drawn as an attractive anime-style man, historically inspired look: ancient Chinese Zhou/Qin dynasty attire: layered silk hanfu, jade ornaments. Holding or wearing: imperial regalia. calm standing pose, soft lighting. Background: Chinese palace courtyard or bamboo grove.
```
### `kart/kurtulus-vapuru--nikos` — Aşoka (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Ashoka, Maurya emperor, 3rd century BC. Drawn as an attractive anime-style man, historically inspired look: Maurya-era Indian royal attire: draped silk, gold jewelry, turban. Holding or wearing: imperial regalia. calm standing pose, soft lighting. Background: Indian palace with stone pillars and lotus pools.
```
### `kart/dicle-nin-kiyisinda--doktor-harris` — Çandragupta (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Chandragupta Maurya, founder of the Maurya empire, 4th century BC. Drawn as an attractive anime-style man, historically inspired look: Maurya-era Indian royal attire: draped silk, gold jewelry, turban. Holding or wearing: crown and sword. calm standing pose, soft lighting. Background: Indian palace with stone pillars and lotus pools.
```
### `kart/dicle-nin-kiyisinda--seyh-abbas` — Dido (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Dido, founder queen of Carthage, 9th century BC. Drawn as an attractive anime-style woman, historically inspired look: Carthaginian attire: purple-dyed robe or bronze armor, gold jewelry. Holding or wearing: royal crown and jewelry. calm standing pose, soft lighting. Background: Mediterranean harbor of Carthage with ships.
```
### `kart/dicle-nin-kiyisinda--nuri` — VI. Mithridates (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Mithridates VI, king of Pontus, 1st century BC. Drawn as an attractive anime-style man, historically inspired look: Hellenistic-Persian royal attire: diadem, rich cloak. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Black Sea coastal fortress.
```
### `kart/zafer-safagi--kaya` — Büyük Tigran (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Tigranes the Great, Armenian king, 1st century BC. Drawn as an attractive anime-style man, historically inspired look: Armenian royal attire: tall tiara crown, rich robes. Holding or wearing: crown and scepter. calm standing pose, soft lighting. Background: Armenian highlands with Mount Ararat.
```
### `kart/zafer-safagi--usta-demirhan` — Vercingetorix (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Vercingetorix, Gaulish chieftain, 1st century BC. Drawn as an attractive anime-style man, historically inspired look: Gaulish chieftain attire: plaid trousers, cloak, torc, winged helmet. Holding or wearing: spear and shield. calm standing pose, soft lighting. Background: oak forest and Gaulish hillfort.
```
### `kart/zafer-safagi--doktor-aybike` — Arminius (★★★)
```
Vertical 2:3 portrait image (600x900). High-quality anime game card illustration, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character. No text, no letters, no name, no logo, no watermark, no frame, no border, no stars, no UI elements. Historical figure Arminius, Germanic chieftain, 1st century. Drawn as an attractive anime-style man, historically inspired look: Germanic chieftain attire: fur cloak, tunic, spear. Holding or wearing: spear and shield. calm standing pose, soft lighting. Background: dark Teutoburg forest.
```
