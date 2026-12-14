# Resim alışveriş listesini üretir: belgeler/VARLIK-LISTESI.md + belgeler/varlik-listesi.csv
# Kullanım: python3 araclar/varlik-listesi-uret.py kartlar.tsv   (tsv: id, ad, rol, nadirlik, dönem)
import csv, sys, json, os
STIL = ("anime cel-shaded gacha game character splash art, clean confident line art, soft painterly lighting, "
        "rich but controlled colors, high detail costume, original character design, no text, no logo, no watermark")
NEG = "photo, 3d render, chibi, extra fingers, deformed hands, text, letters, signature, watermark, frame, border"
BOLGE = {
 'Eski Mısır': ('ancient Egyptian royal attire, gold collar necklace, linen, lapis lazuli', 'temple columns and the Nile at dusk'),
 'Sümer': ('Sumerian robes, layered wool kaunakes, gold headdress', 'ziggurat under a warm evening sky'),
 'Akad': ('Akkadian royal robes, bronze crown, braided beard or hair', 'mud-brick palace and river plains'),
 'Babil': ('Babylonian robes, blue glazed patterns, tall crown', 'Ishtar-gate style blue brick walls'),
 'Asur': ('Assyrian robes with fringed shawl, curled hair, gold bands', 'stone reliefs of a palace hall'),
 'Hitit': ('Hittite robes, pointed cap, bronze ornaments', 'Anatolian stone gate with lion statues'),
 'Anadolu': ('Bronze Age Anatolian robes, bronze jewelry', 'rocky Anatolian plateau at sunrise'),
 'Lidya': ('Lydian royal robes, gold coins as jewelry', 'riverside city with gold sands'),
 'Frigya': ('Phrygian cap, rich robes, gold ornaments', 'Phrygian rock-cut monument'),
 'Karya': ('Carian Greek-Persian attire, marble and gold accents', 'Aegean harbor with a white mausoleum'),
 'Pers': ('Achaemenid Persian robes, crenellated crown, long sleeves', 'Persepolis staircase and columns'),
 'Baktriya': ('Bactrian silk robes, Hellenistic jewelry', 'mountain valley caravan route'),
 'Atina': ('classical Greek chiton and himation, laurel details', 'Athenian agora with marble columns'),
 'Sparta': ('Spartan bronze armor, red cloak, crested helmet', 'rocky mountain pass at dawn'),
 'Makedonya': ('Macedonian royal armor, lion motif, purple cloak', 'army banners over a vast plain'),
 'Midilli': ('Greek chiton, lyre, flower crown', 'Aegean island olive grove'),
 'İyonya': ('Greek bard robes, lyre', 'Ionian coast at sunset'),
 'Halikarnas': ('Greek traveler robes, scrolls', 'harbor city with a mausoleum'),
 'İstanköy': ('Greek physician robes, herbs', 'island temple of healing'),
 'Sisam': ('Greek scholar robes, geometric diagrams', 'island temple and starry sky'),
 'Milet': ('Greek philosopher robes, astrolabe-like instrument', 'Ionian city under stars'),
 'Sinop': ('simple philosopher cloak, lantern', 'Black Sea harbor town'),
 'Sirakuza': ('Greek mathematician robes, compass and mirror', 'Sicilian harbor fortifications'),
 'Roma': ('Roman toga or legionary armor, laurel wreath, red and gold', 'Roman forum and columns'),
 'Kartaca': ('Carthaginian armor, purple cloak', 'Mediterranean harbor and war elephants in distance'),
 'Britanya': ('Celtic tunic, torc necklace, war paint', 'misty green hills'),
 'Palmira': ('Palmyrene royal dress, jeweled headdress', 'desert colonnade city'),
 'Galya': ('Gaulish chieftain attire, torc, winged helmet', 'forest hill fort'),
 'Germania': ('Germanic cloak, fur, round shield', 'dark northern forest'),
 'Ermenistan': ('Armenian royal robes, star-crested tiara', 'mountain fortress'),
 'Pontus': ('Pontic royal robes, Hellenistic armor', 'Black Sea coast palace'),
 'Asya Hun': ('steppe Hun warrior attire, fur-trimmed coat, composite bow', 'endless steppe with horses'),
 'Avrupa Hun': ('Hun ruler attire, fur and gold, horse archer gear', 'steppe camp under storm clouds'),
 'Orta Asya': ('Saka-Massagetae warrior queen attire, gold scale armor', 'Central Asian steppe and river'),
 'Göktürk': ('Göktürk steppe armor, wolf motifs, fur-lined coat', 'steppe with stone inscriptions'),
 'Çin': ('ancient Chinese hanfu or armor, jade ornaments', 'Chinese palace and mountains'),
 'Hindistan': ('Mauryan royal attire, gold jewelry, silk', 'stupa and palace gardens'),
}
KADIN = set('Kleopatra Nefertiti Tomris Hatşepsut Nefertari Enheduanna Boudica Zenobia Tiye Ankhesenamun Meritaten Nofret Sobekneferu Puabi Kubaba Şammuramat Puduhepa Artemisia Roksana Safo Livia Agrippina Dido'.split())
ISIK = {5: 'golden rim light, radiant backdrop, heroic dynamic pose', 4: 'violet accent light, elegant three-quarter pose', 3: 'cool blue accent light, calm standing pose'}

satirlar = []
def ekle(**k): satirlar.append(k)

# 1. Lobi, başlık, yükleme
ekle(id='bg/lobi', ad='Lobi arka planı (kış)', klasor='assets/art/bg', px='2560×1440 + 1440×2560', oran='16:9 ve 9:16', seffaf='Hayır',
 yon='Karlı bir LTF kalesinin avlusu, alacakaranlık, sıcak fener ışığı. Ortada karakterin duracağı boş alan; sol üst ve sağ üst sade (arayüz düğmeleri gelecek).',
 komut=f'wide establishing shot of a snowy fantasy fortress courtyard at blue-hour dusk, warm lanterns, soft falling snow, empty open space in the center foreground for a character, calm uncluttered top corners, {STIL}, no characters')
ekle(id='bg/baslik', ad='Başlık ekranı', klasor='assets/art/bg', px='2560×1440 + 1440×2560', oran='16:9 ve 9:16', seffaf='Hayır',
 yon='Uzaktan kale ve gökyüzü, ortada logo için boş alan, altta "Dokun" yazısı için sakin alan.',
 komut=f'epic distant view of a fortress on a cliff under a vast night sky with aurora, center left empty for a logo, quiet lower third, {STIL}, no characters')
for i, s in enumerate(['kart koleksiyonu kitaplığı', 'ay ışığında okuma odası', 'etkinlik meydanı, kış festivali', 'yıldız gözlem kulesi', 'karlı dağ geçidi'], 1):
    ekle(id=f'bg/yukleme-{i}', ad=f'Yükleme ekranı {i}', klasor='assets/art/bg', px='1920×1080 + 1080×1920', oran='16:9 ve 9:16', seffaf='Hayır',
     yon=f'{s}; alt üçte birde ipucu yazısı için sakin alan.', komut=f'{s} (fantasy setting), atmospheric, calm lower third for text, {STIL}, no characters')

# 2. Yol arkadaşı Lefi
LEFI = 'Lefi, a small original floating fox-spirit companion with cream white fur, gold-tipped tail and ears, big amber eyes, a tiny shield-shaped gold charm on a ribbon collar'
ekle(id='ui/lefi-tam', ad='Lefi tam boy', klasor='assets/art/ui', px='1600×2400', oran='2:3', seffaf='Evet (PNG / WebP alfa)',
 yon='Özgün yol arkadaşı: havada süzülen küçük tilki ruhu; krem kürk, altın uçlu kuyruk, kalkan biçimli küçük altın kolye. İnsan peri değil.',
 komut=f'{LEFI}, full body, floating, friendly confident expression, {STIL}, transparent background')
for ifade, en in [('normal', 'neutral friendly'), ('mutlu', 'happy smiling'), ('saskin', 'surprised'), ('dusunceli', 'thinking'), ('uzgun', 'sad'), ('kizgin', 'pouting annoyed')]:
    ekle(id=f'ui/lefi-{ifade}', ad=f'Lefi büst — {ifade}', klasor='assets/art/ui', px='1024×1024', oran='1:1', seffaf='Evet',
     yon='Diyalog kutusu için göğüsten yukarı, aynı açı ve ışık; altı ifade birbirinin aynısı olsun, yalnız yüz değişsin.',
     komut=f'{LEFI}, bust portrait, {en} expression, consistent angle and lighting with the rest of the set, {STIL}, transparent background')
ekle(id='ui/lefi-dugme', ad='Lefi menü düğmesi', klasor='assets/art/ui', px='256×256', oran='1:1', seffaf='Evet',
 yon='Sol üstteki yuvarlak düğme için Lefi baş ikonu, sade.', komut=f'{LEFI}, head icon, simple clean shapes, {STIL}, transparent background')

# 3. Kartlar
kartlar = list(csv.reader(open(sys.argv[1], encoding='utf-8'), delimiter='\t'))
for kid, ad, rol, nad, donem in kartlar:
    bolge = donem.split(' · ')[0]
    kiyafet, sahne = BOLGE.get(bolge, ('historical royal attire', 'historical palace'))
    cins = 'woman' if (ad in KADIN or any(w in rol.lower() for w in ['kraliçe', 'prenses', 'imparatoriçe', 'kadın'])) else 'man'
    ekle(id=f'kart/{kid}', ad=f'Kart: {ad} ({nad}★)', klasor='assets/art/cards', px='1200×1800', oran='2:3', seffaf='Hayır',
     yon=f'{ad} — {rol}, {donem}. Kıyafet ve arka plan döneme uygun; yüz ve beden kartın üst üçte ikisinde, alt üçte bir isim şeridi için sakin.',
     komut=f'portrait of {ad} ({rol}, {donem}) reimagined as an original anime {cins}, {kiyafet}, background: {sahne}, {ISIK[int(nad)]}, character in upper two-thirds, calm lower third, {STIL}')

# 4. Kart arkası, kapaklar, perdeler
ekle(id='ui/kart-arka', ad='Kart arka yüzü', klasor='assets/art/ui', px='1200×1800', oran='2:3', seffaf='Hayır',
 yon='Koyu lacivert zemin, ortada altın LTF kalkanı, ince çerçeve. Parlama yok.', komut='ornate but restrained card back design, deep navy, thin gold frame lines, small gold shield emblem in the center, flat, symmetric, no text')
HIKAYE = ['Kırmızı İplik', 'Son Mektup', 'Yağmurdan Sonra', 'Veda Treni', 'Gümüş Yüzük', 'Yarım Kalan Şarkı', 'Ay Işığında Söz', 'Sakura Yağmuru', 'Kalbimin Kapısı', 'Gece Yarısı Buluşması',
          'Gölgelerin Hesabı', 'Soğuk İntikam', 'Kırık Ayna', 'Küllerden Dönüş', 'Siyah Kuğu', 'Paslı Zincir', 'Son Raunt', 'Sessiz Tanık', 'Zehirli Miras', 'Enkaz',
          'Kunuri', 'Kızıl Ufuk', 'Sessiz Hendek', 'Son Cephe', 'Kar Altında', 'İstiklal Yolu', 'Sancak Altında', 'Kurtuluş Vapuru', "Dicle'nin Kıyısında", 'Zafer Şafağı']
TUR = ['aşk'] * 10 + ['intikam'] * 10 + ['savaş'] * 10
RUH = {'aşk': 'tender romantic mood, warm soft light', 'intikam': 'tense noir mood, cold light and deep shadows', 'savaş': 'solemn heroic mood, dramatic sky'}
for h, t in zip(HIKAYE, TUR):
    ekle(id=f'kapak/{h}', ad=f'Hikâye kapağı: {h}', klasor='assets/art/covers', px='1200×1800', oran='2:3', seffaf='Hayır',
     yon=f'"{h}" ({t}) hikâyesinin ana sahnesi; başlık için üst üçte birde sakin alan. Yazı resmin içinde olmasın.',
     komut=f'story cover illustration for a {t} story titled "{h}" (do not render the title), key scene, {RUH[t]}, calm upper third for title text, {STIL}')
for t in ['aşk', 'intikam', 'savaş']:
    ekle(id=f'perde/{t}', ad=f'Perde afişi: {t}', klasor='assets/art/banners', px='1600×600', oran='8:3', seffaf='Hayır',
     yon=f'Hikâye görev ekranındaki "{t}" perdesinin geniş afişi; sol yarıda yazı alanı.', komut=f'wide cinematic banner for the {t} story arc, {RUH[t]}, left half calm for text, {STIL}')

# 5. Çekiliş afişleri
for b, a in [('etkinlik', 'Sınırlı Seri öne çıkan karakteri (Kagari) ve iki 4★ karakter'), ('standart', 'Kalıcı çekiliş: kale önünde üç efsane karakter silueti')]:
    ekle(id=f'afis/{b}', ad=f'Çekiliş afişi: {b}', klasor='assets/art/banners', px='1920×1080 + 1080×1350', oran='16:9 ve 4:5', seffaf='Hayır',
     yon=f'{a}. Sağ üçte iki karakter, sol üçte bir başlık / oran yazısı için sakin.', komut=f'gacha banner key art, {a}, characters on the right two-thirds, calm left third for UI text, {STIL}')

# 6. Ad kartları ve çerçeveler
for i, (ad, ack) in enumerate([('Kış Gecesi', 'snowy night sky over the fortress'), ('Altın Kalkan', 'gold shield emblem on navy silk'), ('Çöl Güneşi', 'desert sun over pyramids'),
                               ('Bozkır Rüzgârı', 'steppe grass in wind with horses'), ('Ay Işığı', 'full moon over calm sea'), ('Kütüphane', 'endless library shelves'),
                               ('Yıldız Haritası', 'star chart constellations'), ('Sakura', 'cherry blossom branch'), ('Kızıl Zambak', 'red spider lilies'),
                               ('Mühür Kartı Sezon 1', 'wax seal and ribbons'), ('Uzun Yol', 'winding road at dawn'), ('Topluluk', 'many lanterns rising')], 1):
    ekle(id=f'adkarti/{i:02d}', ad=f'Ad kartı: {ad}', klasor='assets/art/namecards', px='1680×800', oran='21:10', seffaf='Hayır',
     yon='Profil ve arkadaş listesinde ismin arkasında durur: sol yarı sakin, ayrıntı sağda.', komut=f'profile namecard background, {ack}, details on the right half, calm left half, subtle, {STIL}')
for i, (ad, ack) in enumerate([('Altın', 'thin gold'), ('Gümüş', 'thin silver'), ('Kış', 'frosted silver with small snowflakes'), ('Kızıl', 'deep red and gold'), ('Gece', 'navy and gold stars'), ('Sakura', 'pale pink petals')], 1):
    ekle(id=f'cerceve/{i:02d}', ad=f'Avatar çerçevesi: {ad}', klasor='assets/art/ui', px='512×512', oran='1:1', seffaf='Evet',
     yon='Yuvarlak avatarın çevresine oturur; iç daire tamamen boş (çap %72).', komut=f'circular avatar frame ring, {ack} ornament, empty transparent center (72% diameter), flat, transparent background')

# 7. Para ve eşya ikonları
for ad, ack in [('puan', 'gold coin with shield emblem'), ('yildiz-tozu', 'glittering star dust crystal'), ('muhur-xp', 'wax seal with star'), ('macera-xp', 'compass rose'),
                ('kar-tanesi', 'ice crystal snowflake token'), ('cekilis-hakki', 'star ticket')]:
    ekle(id=f'ikon/{ad}', ad=f'Para / eşya ikonu: {ad}', klasor='assets/art/icons', px='256×256', oran='1:1', seffaf='Evet',
     yon='Oyun içi eşya ikonu; tek nesne, hafif gölge, aynı set içinde aynı ışık.', komut=f'game item icon, {ack}, single object, consistent lighting, {STIL}, transparent background')

# 8. Etkinlik ve keşif
ekle(id='etkinlik/kis-afis', ad='Kış etkinliği afişi', klasor='assets/art/banners', px='1600×800', oran='2:1', seffaf='Hayır', yon='Kış festivali; sağda Lefi, solda başlık alanı.',
     komut=f'winter festival event banner, snowy market with lanterns, {LEFI} on the right, calm left half for title, {STIL}')
ekle(id='harita/kesif', ad='Keşif haritası', klasor='assets/art/bg', px='2560×1440', oran='16:9', seffaf='Hayır', yon='Kuşbakışı fantastik harita; 8 konum için açık alanlar, yazı yok.',
     komut='hand-painted fantasy world map, top-down, desert, steppe, sea, mountains, forest, eight clear landmark spots, no text, parchment-free clean colors')
for i, k in enumerate(['Nil kıyısı', 'Bozkır', 'Liman', 'Dağ geçidi', 'Kütüphane', 'Tapınak', 'Orman', 'Kale'], 1):
    ekle(id=f'harita/yer-{i}', ad=f'Keşif yeri: {k}', klasor='assets/art/bg', px='800×450', oran='16:9', seffaf='Hayır', yon=f'{k} küçük resmi.', komut=f'{k} landscape vignette, {STIL}, no characters')

# 9. Çıkartmalar
for i, (ad, en) in enumerate([('Merhaba', 'waving hello'), ('Teşekkürler', 'bowing thank you'), ('Tamam', 'thumbs up with paw'), ('Haha', 'laughing'), ('Şaşkın', 'shocked'),
                              ('Üzgün', 'teary eyes'), ('Kızgın', 'puffed cheeks'), ('Uykulu', 'sleeping'), ('Kutlama', 'confetti celebration'), ('Düşünüyor', 'thinking'),
                              ('Kalp', 'holding a heart'), ('İyi geceler', 'with a moon'), ('Günaydın', 'with a sun'), ('Hadi', 'pointing forward'), ('Gizli', 'peeking'), ('Tebrikler', 'holding a trophy')], 1):
    ekle(id=f'cikartma/lefi-{i:02d}', ad=f'Çıkartma: Lefi — {ad}', klasor='assets/art/stickers', px='512×512', oran='1:1', seffaf='Evet',
     yon='Sohbet çıkartması; yazı resmin içinde değil, uygulama altına yazar.', komut=f'{LEFI}, sticker, {en}, white outline, {STIL}, transparent background')

os.makedirs('belgeler', exist_ok=True)
with open('belgeler/varlik-listesi.csv', 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f); w.writerow(['id', 'ad', 'klasor', 'piksel', 'oran', 'seffaf', 'yon', 'komut', 'negatif'])
    for s in satirlar: w.writerow([s['id'], s['ad'], s['klasor'], s['px'], s['oran'], s['seffaf'], s['yon'], s['komut'], NEG])

var = {a['id'] for a in json.load(open('assets/manifest.json'))['assets']}
gruplar = {}
for s in satirlar: gruplar.setdefault(s['klasor'], []).append(s)
md = ['# Resim alışveriş listesi', '',
      f'Toplam **{len(satirlar)}** resim. Tam liste ve her birinin yapay zekâ komutu: `belgeler/varlik-listesi.csv` (Excel / Google Sheets ile açılır).', '',
      '## Teslim kuralları',
      '- Biçim: WebP (kalite 85) ya da PNG; şeffaf olanlar alfa kanallı. Verilen boyut 2× boyuttur, 1× sürümü site otomatik üretir.',
      '- Dosya adı: id\'nin `/` sonrası (ör. `kart/kunuri--kemal` → `assets/art/cards/kunuri--kemal.webp`).',
      '- Her dosya `assets/manifest.json`\'a lisans ve kaynakla eklenir; ekleme işini ben yaparım, sen dosyayı ve kaynağını ver.',
      '- Yapay zekâ ile üretilen her resmi sen onaylarsın; onaysız resim yayına çıkmaz.',
      f'- Tüm komutların sonuna eklenecek negatif komut: `{NEG}`', '',
      '## Ortak stil', f'`{STIL}`', '',
      '## Özet']
md += ['| Klasör | Adet | Örnek boyut |', '|---|---|---|']
for k, v in gruplar.items(): md.append(f'| `{k}` | {len(v)} | {v[0]["px"]} |')
md += ['', '## Öncelik (yer tutucuyu en çok gösteren)', '1. `bg/lobi`, `ui/lefi-tam`, `ui/lefi-dugme`: lobi ve ana menü için gerekli.',
       '2. 8 adet 5★ kart + `afis/etkinlik`: çekiliş ekranı.', '3. 30 hikâye kapağı.', '4. Kalan kartlar, ad kartları, ikonlar, çıkartmalar.', '']
for k, v in gruplar.items():
    md += [f'## `{k}`', '', '| id | Ne | Piksel | Oran | Şeffaf | Sanat yönü | Durum |', '|---|---|---|---|---|---|---|']
    for s in v: md.append(f"| `{s['id']}` | {s['ad']} | {s['px']} | {s['oran']} | {s['seffaf']} | {s['yon']} | {'Var' if s['id'] in var else 'Yer tutucu'} |")
    md.append('')
open('belgeler/VARLIK-LISTESI.md', 'w', encoding='utf-8').write('\n'.join(md))
print(len(satirlar), {k: len(v) for k, v in gruplar.items()})
