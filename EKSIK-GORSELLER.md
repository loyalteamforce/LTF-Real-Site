# Eksik görseller

> **Güncelleme:** Bu listedeki 9 görsel yüklendi ama eklenmedi. Kurallar:
> dinî öğe (tapınak, din adamı, ilah sembolü) yok; tarihî kişilerin yüzü yok; telifli karakter (Date A Live, Lord of the Mysteries) yok.
> Bu yüzden E1–E10 iptal. Eski DAL/LotM karakter çizimleri ve 81 tarihî kişi (Kronik) portresi de siteden kaldırıldı; karakter içermeyen randevu mekânları ve kart arkaları duruyor.

Sitede hâlâ resmi olmayanlar ve promptları. Toplam **47 görsel, 10 prompt**.

Gemini'de promptu yapıştır, çıkan resimleri GitHub'a yükle (önceki gibi) ve bana yaz. Parçalayıp eklerim.

## Liste

| Ne | Adet | Neden eksik |
|---|---|---|
| Afişler (standart, LTF, Date A Live, Lord of the Mysteries) | 4 | yapılmadı |
| Mağaza kaplamaları (Tohka okul, Klein palto, Kagari gece, Tsukiyo kış) | 4 | yapılmadı |
| Kronik kartları — 2. ve 13. ızgara | 18 | yapılmadı |
| Kronik kartları — dinî öğe yüzünden eklenmeyenler | 21 | ankh, tanrı tacı, zigurat, kanatlı kabartma, Akropolis vardı |

Eksik Kronik kartları: Kleopatra, Ahenaton, İmhotep, III. Thutmose, Keops, Nefertari, Akadlı Sargon, Hammurabi, Enheduanna, Büyük Kiros, Asurbanipal, II. Nebukadnezar, Tiye, Ur-Nammu, Gudea, Şulgi, Naram-Sin, Ziusudra, Puabi, Kubaba, Şammuramat, III. Tiglat-Pileser, Sanherib, III. Hattuşili, I. Şuppiluliuma, II. Muvatalli, Perikles, Sokrates, Platon, Aristoteles, Kültigin, İlteriş Kağan, Konfüçyüs, Sun Tzu, Çin Şi Huang, Aşoka, Çandragupta, Dido, VI. Mithridates.

## Promptlar

### E1 — Afiş: standart
Çıkacak: `afis/standart`

```
Wide 16:9 banner illustration (1600x900). High-quality anime game key visual, painterly, cinematic lighting. Characters on the RIGHT 60%; the LEFT 40% is calm, darker, simple background with no characters (space for UI text). No religious symbols, no temples, no gods. No text, no letters, no logo, no watermark, no frame. Three historical figures drawn in anime style standing together: Cleopatra in Egyptian royal attire, Alexander the Great in Macedonian armor, and Bilge Qaghan in Göktürk fur-trimmed armor. Behind them, pyramids, a Greek marble colonnade and the steppe blending at golden hour.
```

### E2 — Afiş: ltf — **önce LTF kartlarından 2–3 tanesini yükle**
Çıkacak: `afis/ltf`

```
Wide 16:9 banner illustration (1600x900). High-quality anime game key visual, painterly, cinematic lighting. Characters on the RIGHT 60%; the LEFT 40% is calm, darker, simple background with no characters (space for UI text). No religious symbols, no temples, no gods. No text, no letters, no logo, no watermark, no frame. Use the uploaded LTF character cards as reference. A group of these anime girls posing together heroically, same designs as the references. Night sky with warm gold accents.
```

### E3 — Afiş: dal
Çıkacak: `afis/dal`

```
Wide 16:9 banner illustration (1600x900). High-quality anime game key visual, painterly, cinematic lighting. Characters on the RIGHT 60%; the LEFT 40% is calm, darker, simple background with no characters (space for UI text). No religious symbols, no temples, no gods. No text, no letters, no logo, no watermark, no frame. Fan art in anime style: spirit girls from Date A Live (a girl with long purple hair and violet armor dress, a girl in a red-black gothic dress with a clock eye, a small girl in a green rabbit raincoat, a girl with long indigo hair in an idol dress) floating above a modern city at sunset.
```

### E4 — Afiş: lotm
Çıkacak: `afis/lotm`

```
Wide 16:9 banner illustration (1600x900). High-quality anime game key visual, painterly, cinematic lighting. Characters on the RIGHT 60%; the LEFT 40% is calm, darker, simple background with no characters (space for UI text). No religious symbols, no temples, no gods. No text, no letters, no logo, no watermark, no frame. Fan art: a young man in a black Victorian suit and top hat holding a cane (Klein Moretti from Lord of the Mysteries), seated on a high-backed stone throne above an endless sea of grey fog, ancient pillars around him, mysterious Victorian steampunk mood.
```

### E5 — Mağaza kaplamaları (4) — **önce Kagari ve Tsukiyo kartlarını yükle**
Çıkacaklar: `kaplama/dal--tohka--okul`, `kaplama/lotm--klein--palto`, `kaplama/ltf--kagari--gece`, `kaplama/ltf--tsukiyo--kis`

```
Make ONE image that is a grid of 4 separate pictures: 2 rows × 2 columns, read left to right, top to bottom. Every cell is the same size (vertical 2:3), separated by thin plain white gutters. Each cell is its own complete trading card illustration.

1. (row 1, column 1) fan art of Tohka Yatogami from Date A Live in a Japanese high school uniform, long dark purple ponytail, violet eyes, holding a melon bread, sunny school hallway
2. (row 1, column 2) fan art of Klein Moretti from Lord of the Mysteries in a long dark winter overcoat and scarf with a top hat, snowy Victorian street with gas lamps at night
3. (row 2, column 1) the girl from my uploaded Kagari card, exactly the same character, in an elegant night outfit, city lights at night
4. (row 2, column 2) the girl from my uploaded Tsukiyo card, exactly the same character, in a warm winter outfit with a scarf, snowy night with a big moon

Style for every cell: high-quality anime game card illustration, vertical 2:3, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character, no frame, no border. No religious symbols, no temples, no ziggurats, no gods, no idols, no ankh, no horned crowns, no winged figures, no crosses, no crescents. No text, no letters, no names, no numbers, no logos, no watermarks, no stars, no UI.

Remember: one image, 4 separate pictures in a 2x2 grid, in this exact order.
```

### E6 — Kronik kartları (9)
Çıkacaklar: Kleopatra, Ahenaton, İmhotep, III. Thutmose, Keops, Nefertari, Akadlı Sargon, Hammurabi, Enheduanna

```
Make ONE image that is a grid of 9 separate pictures: 3 rows × 3 columns, read left to right, top to bottom. Every cell is the same size (vertical 2:3), separated by thin plain white gutters. Each cell is its own complete picture; nothing crosses between cells. These are separate trading card illustrations of historical figures in anime style, historically inspired clothing.

1. (row 1, column 1) Cleopatra VII (last queen of Egypt, 1st century BC) as an attractive anime-style woman: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes; royal crown and jewelry; dramatic heroic pose, strong rim light, rich detailed background; background: royal palace courtyard by the Nile with sandstone columns, warm desert light
2. (row 1, column 2) Akhenaten (pharaoh of Amarna, 14th century BC) as an attractive anime-style man: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes; royal crook and flail, nemes headdress; confident pose, elegant lighting; background: royal palace courtyard by the Nile with sandstone columns, warm desert light
3. (row 1, column 3) Imhotep (architect and physician, 27th century BC) as an attractive anime-style man: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes; herbs and medical tools; confident pose, elegant lighting; background: royal palace courtyard by the Nile with sandstone columns, warm desert light
4. (row 2, column 1) Thutmose III (warrior pharaoh, 15th century BC) as an attractive anime-style man: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes; royal crook and flail, nemes headdress; confident pose, elegant lighting; background: royal palace courtyard by the Nile with sandstone columns, warm desert light
5. (row 2, column 2) Khufu (pharaoh of the Great Pyramid, 26th century BC) as an attractive anime-style man: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes; royal crook and flail, nemes headdress; confident pose, elegant lighting; background: royal palace courtyard by the Nile with sandstone columns, warm desert light
6. (row 2, column 3) Nefertari (queen of Ramesses II, 13th century BC) as an attractive anime-style woman: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes; royal crown and jewelry; confident pose, elegant lighting; background: royal palace courtyard by the Nile with sandstone columns, warm desert light
7. (row 3, column 1) Sargon of Akkad (founder of the first empire, 24th century BC) as an attractive anime-style man: Akkadian royal attire: draped wool robe, simple gold circlet crown, long curled beard for men; crown and sword; confident pose, elegant lighting; background: Mesopotamian city walls and royal palace
8. (row 3, column 2) Hammurabi (lawgiver king of Babylon, 18th century BC) as an attractive anime-style man: Babylonian royal attire: fringed embroidered robe, tall crown, curled beard for men; crown and scepter; confident pose, elegant lighting; background: Babylon city street with terraced green gardens
9. (row 3, column 3) Enheduanna (princess of Akkad, first known poet, 23rd century BC) as an attractive anime-style woman: Akkadian royal attire: draped wool robe, simple gold circlet crown, long curled beard for men; delicate jewelry and diadem; confident pose, elegant lighting; background: Mesopotamian city walls and royal palace

Style for every cell: high-quality anime game card illustration, vertical 2:3, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character, no frame, no border. No religious symbols, no temples, no ziggurats, no gods, no idols, no ankh, no horned crowns, no winged figures, no crosses, no crescents. No text, no letters, no names, no numbers, no logos, no watermarks, no stars, no UI.

Remember: one image, 9 separate pictures in a 3x3 grid, in this exact order.
```

### E7 — Kronik kartları (9)
Çıkacaklar: Büyük Kiros, Asurbanipal, II. Nebukadnezar, Tiye, Ur-Nammu, Gudea, Şulgi, Naram-Sin, Ziusudra

```
Make ONE image that is a grid of 9 separate pictures: 3 rows × 3 columns, read left to right, top to bottom. Every cell is the same size (vertical 2:3), separated by thin plain white gutters. Each cell is its own complete picture; nothing crosses between cells. These are separate trading card illustrations of historical figures in anime style, historically inspired clothing.

1. (row 1, column 1) Cyrus the Great (Persian emperor, 6th century BC) as an attractive anime-style man: Achaemenid Persian attire: pleated robe, crenellated crown, gold jewelry; imperial regalia; confident pose, elegant lighting; background: Persepolis stone stairways and columns
2. (row 1, column 2) Ashurbanipal (librarian king of Assyria, 7th century BC) as an attractive anime-style man: Assyrian royal attire: fringed robe, simple tall royal cap, long braided beard for men; crown and scepter; confident pose, elegant lighting; background: palace courtyard with plain stone walls and palm trees
3. (row 1, column 3) Nebuchadnezzar II (king of Babylon, 6th century BC) as an attractive anime-style man: Babylonian royal attire: fringed embroidered robe, tall crown, curled beard for men; crown and scepter; confident pose, elegant lighting; background: Babylon city street with terraced green gardens
4. (row 2, column 1) Queen Tiye (queen, 14th century BC) as an attractive anime-style woman: ancient Egyptian royal attire: white linen, broad gold-and-lapis collar necklace, kohl-lined eyes; royal crown and jewelry; calm standing pose, soft lighting; background: royal palace courtyard by the Nile with sandstone columns, warm desert light
5. (row 2, column 2) Ur-Nammu (king of Ur, 21st century BC) as an attractive anime-style man: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men; crown and scepter; calm standing pose, soft lighting; background: mud-brick city walls and palace by the Euphrates at golden hour
6. (row 2, column 3) Gudea (ruler of Lagash, 22nd century BC) as an attractive anime-style man: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men; crown and scepter; calm standing pose, soft lighting; background: mud-brick city walls and palace by the Euphrates at golden hour
7. (row 3, column 1) Shulgi (king of Ur, 21st century BC) as an attractive anime-style man: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men; crown and scepter; calm standing pose, soft lighting; background: mud-brick city walls and palace by the Euphrates at golden hour
8. (row 3, column 2) Naram-Sin (king of Akkad, 23rd century BC) as an attractive anime-style man: Akkadian royal attire: draped wool robe, simple gold circlet crown, long curled beard for men; crown and scepter; calm standing pose, soft lighting; background: Mesopotamian city walls and royal palace
9. (row 3, column 3) Ziusudra (legendary king of Shuruppak, legendary age) as an attractive anime-style man: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men; crown and scepter; calm standing pose, soft lighting; background: mud-brick city walls and palace by the Euphrates at golden hour

Style for every cell: high-quality anime game card illustration, vertical 2:3, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character, no frame, no border. No religious symbols, no temples, no ziggurats, no gods, no idols, no ankh, no horned crowns, no winged figures, no crosses, no crescents. No text, no letters, no names, no numbers, no logos, no watermarks, no stars, no UI.

Remember: one image, 9 separate pictures in a 3x3 grid, in this exact order.
```

### E8 — Kronik kartları (9)
Çıkacaklar: Puabi, Kubaba, Şammuramat, III. Tiglat-Pileser, Sanherib, III. Hattuşili, I. Şuppiluliuma, II. Muvatalli, Perikles

```
Make ONE image that is a grid of 9 separate pictures: 3 rows × 3 columns, read left to right, top to bottom. Every cell is the same size (vertical 2:3), separated by thin plain white gutters. Each cell is its own complete picture; nothing crosses between cells. These are separate trading card illustrations of historical figures in anime style, historically inspired clothing.

1. (row 1, column 1) Queen Puabi (queen of Ur, 26th century BC) as an attractive anime-style woman: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men; royal crown and jewelry; calm standing pose, soft lighting; background: mud-brick city walls and palace by the Euphrates at golden hour
2. (row 1, column 2) Kubaba (queen of Kish, 25th century BC) as an attractive anime-style woman: Sumerian attire: fleeced kaunakes skirt or robe, gold headdress, curled beard for men; royal crown and jewelry; calm standing pose, soft lighting; background: mud-brick city walls and palace by the Euphrates at golden hour
3. (row 1, column 3) Shammuramat (queen of Assyria, 9th century BC) as an attractive anime-style woman: Assyrian royal attire: fringed robe, simple tall royal cap, long braided beard for men; royal crown and jewelry; calm standing pose, soft lighting; background: palace courtyard with plain stone walls and palm trees
4. (row 2, column 1) Tiglath-Pileser III (king of Assyria, 8th century BC) as an attractive anime-style man: Assyrian royal attire: fringed robe, simple tall royal cap, long braided beard for men; crown and scepter; calm standing pose, soft lighting; background: palace courtyard with plain stone walls and palm trees
5. (row 2, column 2) Sennacherib (king of Assyria, 7th century BC) as an attractive anime-style man: Assyrian royal attire: fringed robe, simple tall royal cap, long braided beard for men; crown and scepter; calm standing pose, soft lighting; background: palace courtyard with plain stone walls and palm trees
6. (row 2, column 3) Hattusili III (Hittite king, 13th century BC) as an attractive anime-style man: Hittite attire: long robe, rounded royal cap without horns, curled-toe shoes; crown and scepter; calm standing pose, soft lighting; background: Hattusa stone walls and the Lion Gate
7. (row 3, column 1) Suppiluliuma I (Hittite king, 14th century BC) as an attractive anime-style man: Hittite attire: long robe, rounded royal cap without horns, curled-toe shoes; crown and scepter; calm standing pose, soft lighting; background: Hattusa stone walls and the Lion Gate
8. (row 3, column 2) Muwatalli II (Hittite king, 13th century BC) as an attractive anime-style man: Hittite attire: long robe, rounded royal cap without horns, curled-toe shoes; crown and scepter; calm standing pose, soft lighting; background: Hattusa stone walls and the Lion Gate
9. (row 3, column 3) Pericles (Athenian statesman, 5th century BC) as an attractive anime-style man: Classical Athenian attire: himation draped cloak, sandals; royal regalia; calm standing pose, soft lighting; background: Athenian marketplace with a long stoa and olive trees

Style for every cell: high-quality anime game card illustration, vertical 2:3, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character, no frame, no border. No religious symbols, no temples, no ziggurats, no gods, no idols, no ankh, no horned crowns, no winged figures, no crosses, no crescents. No text, no letters, no names, no numbers, no logos, no watermarks, no stars, no UI.

Remember: one image, 9 separate pictures in a 3x3 grid, in this exact order.
```

### E9 — Kronik kartları (9)
Çıkacaklar: Sokrates, Platon, Aristoteles, Kültigin, İlteriş Kağan, Konfüçyüs, Sun Tzu, Çin Şi Huang, Aşoka

```
Make ONE image that is a grid of 9 separate pictures: 3 rows × 3 columns, read left to right, top to bottom. Every cell is the same size (vertical 2:3), separated by thin plain white gutters. Each cell is its own complete picture; nothing crosses between cells. These are separate trading card illustrations of historical figures in anime style, historically inspired clothing.

1. (row 1, column 1) Socrates (philosopher, 5th century BC) as an attractive anime-style man: Classical Athenian attire: himation draped cloak, sandals; scroll or book, thoughtful look; calm standing pose, soft lighting; background: Athenian marketplace with a long stoa and olive trees
2. (row 1, column 2) Plato (philosopher, 4th century BC) as an attractive anime-style man: Classical Athenian attire: himation draped cloak, sandals; scroll or book, thoughtful look; calm standing pose, soft lighting; background: Athenian marketplace with a long stoa and olive trees
3. (row 1, column 3) Aristotle (philosopher, 4th century BC) as an attractive anime-style man: Classical Athenian attire: himation draped cloak, sandals; scroll or book, thoughtful look; calm standing pose, soft lighting; background: Athenian marketplace with a long stoa and olive trees
4. (row 2, column 1) Kul Tigin (Göktürk commander, 8th century) as an attractive anime-style man: Göktürk attire: long belted kaftan with fur trim, lamellar armor, braided hair, wolf-head standard; sword and armor; calm standing pose, soft lighting; background: Orkhon valley steppe, stone stele with Old Turkic runes in the distance
5. (row 2, column 2) Ilterish Qaghan (Göktürk qaghan, 7th century) as an attractive anime-style man: Göktürk attire: long belted kaftan with fur trim, lamellar armor, braided hair, wolf-head standard; fur-trimmed crown; calm standing pose, soft lighting; background: Orkhon valley steppe, stone stele with Old Turkic runes in the distance
6. (row 2, column 3) Confucius (thinker, 6th century BC) as an attractive anime-style man: ancient Chinese Zhou/Qin dynasty attire: layered silk hanfu, jade ornaments; bamboo scroll; calm standing pose, soft lighting; background: Chinese palace courtyard or bamboo grove
7. (row 3, column 1) Sun Tzu (master strategist, 6th century BC) as an attractive anime-style man: ancient Chinese Zhou/Qin dynasty attire: layered silk hanfu, jade ornaments; bamboo strips and a war map; calm standing pose, soft lighting; background: Chinese palace courtyard or bamboo grove
8. (row 3, column 2) Qin Shi Huang (first emperor of China, 3rd century BC) as an attractive anime-style man: ancient Chinese Zhou/Qin dynasty attire: layered silk hanfu, jade ornaments; imperial regalia; calm standing pose, soft lighting; background: Chinese palace courtyard or bamboo grove
9. (row 3, column 3) Ashoka (Maurya emperor, 3rd century BC) as an attractive anime-style man: Maurya-era Indian royal attire: draped silk, gold jewelry, turban; imperial regalia; calm standing pose, soft lighting; background: Indian palace with stone pillars and lotus pools

Style for every cell: high-quality anime game card illustration, vertical 2:3, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character, no frame, no border. No religious symbols, no temples, no ziggurats, no gods, no idols, no ankh, no horned crowns, no winged figures, no crosses, no crescents. No text, no letters, no names, no numbers, no logos, no watermarks, no stars, no UI.

Remember: one image, 9 separate pictures in a 3x3 grid, in this exact order.
```

### E10 — Kronik kartları (3)
Çıkacaklar: Çandragupta, Dido, VI. Mithridates

```
Make ONE image that is a grid of 3 separate pictures: 1 row × 3 columns, read left to right, top to bottom. Every cell is the same size (vertical 2:3), separated by thin plain white gutters. Each cell is its own complete picture; nothing crosses between cells. These are separate trading card illustrations of historical figures in anime style, historically inspired clothing.

1. (row 1, column 1) Chandragupta Maurya (founder of the Maurya empire, 4th century BC) as an attractive anime-style man: Maurya-era Indian royal attire: draped silk, gold jewelry, turban; crown and sword; calm standing pose, soft lighting; background: Indian palace with stone pillars and lotus pools
2. (row 1, column 2) Dido (founder queen of Carthage, 9th century BC) as an attractive anime-style woman: Carthaginian attire: purple-dyed robe or bronze armor, gold jewelry; royal crown and jewelry; calm standing pose, soft lighting; background: Mediterranean harbor of Carthage with ships
3. (row 1, column 3) Mithridates VI (king of Pontus, 1st century BC) as an attractive anime-style man: Hellenistic-Persian royal attire: diadem, rich cloak; crown and scepter; calm standing pose, soft lighting; background: Black Sea coastal fortress

Style for every cell: high-quality anime game card illustration, vertical 2:3, detailed painterly rendering, clean line art, soft cinematic lighting, character from the knees up, centered, background matches the character, no frame, no border. No religious symbols, no temples, no ziggurats, no gods, no idols, no ankh, no horned crowns, no winged figures, no crosses, no crescents. No text, no letters, no names, no numbers, no logos, no watermarks, no stars, no UI.

Remember: one image, 3 separate pictures in a 1x3 grid, in this exact order.
```
