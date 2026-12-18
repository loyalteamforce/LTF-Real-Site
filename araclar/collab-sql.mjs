// data/collabs/*.json → migrations/007_dal_tohum.sql ve migrations/009_lotm_tohum.sql
// Çalıştır: node araclar/collab-sql.mjs   (JSON değişince yeniden üret)
import { readFileSync, writeFileSync } from 'node:fs';
const kok = new URL('..', import.meta.url);
const oku = p => JSON.parse(readFileSync(new URL(p, kok), 'utf8'));
const q = s => s == null ? 'null' : "'" + String(s).replace(/'/g, "''") + "'";
const j = o => q(JSON.stringify(o)) + '::jsonb';

function kartSql(veri, seri, donem, sira0) {
  return veri.kartlar.map((k, i) => {
    const fak = seri === 'lotm' ? veri.yollar[k.yol].en : k.faksiyon;
    const sat = k.satirlar.map(([tr, en]) => ({ tr, en }));
    return `insert into public.kartlar (id, ad, rol, hikaye, nadirlik, sira, aktif, donem, seri, unvan_tr, unvan_en, faksiyon, yakinlik, atk, def, hp, spd, bio_tr, bio_en, soz_tr, soz_en, satirlar, yol)
values (${q(k.id)}, ${q(k.ad)}, ${q(k.unvan_tr)}, ${q(donem)}, ${k.nadirlik}, ${sira0 + i}, true, ${q(donem + ' · hayran yapımı')}, ${q(seri)}, ${q(k.unvan_tr)}, ${q(k.unvan_en)}, ${q(fak)}, ${q(k.yakinlik)}, ${k.atk}, ${k.def}, ${k.hp}, ${k.spd}, ${q(k.bio_tr)}, ${q(k.bio_en)}, ${q(k.soz_tr)}, ${q(k.soz_en)}, ${j(sat)}, ${q(k.yol || null)})
on conflict (id) do update set unvan_tr = excluded.unvan_tr, unvan_en = excluded.unvan_en, faksiyon = excluded.faksiyon, yakinlik = excluded.yakinlik,
  atk = excluded.atk, def = excluded.def, hp = excluded.hp, spd = excluded.spd, bio_tr = excluded.bio_tr, bio_en = excluded.bio_en,
  soz_tr = excluded.soz_tr, soz_en = excluded.soz_en, satirlar = excluded.satirlar, yol = excluded.yol, seri = excluded.seri;`;
  }).join('\n');
}

/* ---------- DAL ---------- */
const dal = oku('data/collabs/dal-kartlar.json'), dates = oku('data/collabs/dal-dates.json');
const d5 = dal.kartlar.filter(k => k.nadirlik === 5).map(k => k.id), d4 = dal.kartlar.filter(k => k.nadirlik === 4).map(k => k.id);
let s = `-- 007 · Date A Live tohumu (araclar/collab-sql.mjs üretir; elle düzenleme — JSON'u düzenle)
-- Hayran yapımı saygı içeriği. Resmî görsel / metin yok; kart görselleri yalnız assets/manifest.json'dan.
${kartSql(dal, 'dal', 'Date A Live', 300)}

-- Randevu kaplamaları + ad kartları + unvan + etkinlik parası
${dal.kartlar.map(k => `insert into public.kart_kaplama (id, kart_id, ad_tr, ad_en, kaynak) values (${q(k.id + '--randevu')}, ${q(k.id)}, 'Randevu Kıyafeti', 'Date Outfit', 'randevu') on conflict (id) do nothing;
insert into public.esya_tanim (id, ad_tr, ad_en, acik_tr, acik_en, tur, sira) values (${q('adk-' + k.id)}, ${q(k.ad + ' · Mühür Ad Kartı')}, ${q(k.ad + ' · Seal Namecard')}, 'Randevu mühründen.', 'From a sealed date.', 'ad_karti', 60) on conflict (id) do nothing;`).join('\n')}
insert into public.esya_tanim (id, ad_tr, ad_en, acik_tr, acik_en, tur, sira) values
  ('unvan-muhurcu', 'Ruh Mühürcüsü', 'Spirit Sealer', 'Bir ruhun randevusunu mühürle.', 'Seal a spirit''s dates.', 'unvan', 70)
on conflict (id) do nothing;
insert into public.esya_tanim (id, ad_tr, ad_en, acik_tr, acik_en, tur, puan_karsilik, sira) values
  ('jeton-deprem', 'Sarsıntı Kristali', 'Quake Crystal', 'Uzay Sarsıntısı Alarmı etkinlik parası. Etkinlik bitince her biri 2 puana döner.', 'Spatial Quake Alert event currency. Converts to 2 points each when the event ends.', 'etkinlik', 2, 30)
on conflict (id) do nothing;

-- Randevu puanları (istemci görmez)
${Object.entries(dates.randevular).flatMap(([kid, list]) => list.flatMap((r, ni) => r.secim.map((c, si) =>
  `insert into public.randevu_secim (kart_id, no, secim, puan) values (${q(kid)}, ${ni + 1}, ${si + 1}, ${c[4]}) on conflict (kart_id, no, secim) do update set puan = excluded.puan;`))).join('\n')}

-- Ortak yapım afişi
insert into public.afis (id, tur, seri, ad_tr, ad_en, alt_tr, alt_en, one5, one4, bilet, bitis, sira) values
  ('dal', 'collab', 'dal', 'Ruh Sarsıntısı', 'Spirit Quake', 'Date A Live · öne çıkan 5★ kartı sen seç', 'Date A Live · pick the featured 5★',
   array[${d5.map(q).join(',')}], array[${d4.map(q).join(',')}], 'bilet-isik', now() + interval '42 days', 2)
on conflict (id) do update set one5 = excluded.one5, one4 = excluded.one4;

-- Etkinlik: Uzay Sarsıntısı Alarmı (6 hafta)
insert into public.etk (id, ad_tr, ad_en, alt_tr, alt_en, seri, para, bas, bitis, sira) values
  ('dal-deprem', 'Uzay Sarsıntısı Alarmı', 'Spatial Quake Alert', 'Günlük görevlerle Sarsıntı Kristali topla.', 'Collect Quake Crystals from daily missions.', 'dal', 'jeton-deprem', now(), now() + interval '42 days', 1)
on conflict (id) do nothing;
update public.esya_tanim set bitis = (select bitis from public.etk where id = 'dal-deprem') where id = 'jeton-deprem';
insert into public.etk_gorev (etk, id, donem, tur, hedef, odul, ad_tr, ad_en, sira) values
  ('dal-deprem', 'giris', 'gun', 'giris', 1, '{"t":"esya","id":"jeton-deprem","n":10}', 'Bugün giriş ödülünü al', 'Claim today''s login reward', 1),
  ('dal-deprem', 'randevu', 'gun', 'randevu', 1, '{"t":"esya","id":"jeton-deprem","n":15}', 'Bir randevuya çık', 'Go on a date', 2),
  ('dal-deprem', 'cekilis', 'gun', 'cekilis:dal', 1, '{"t":"esya","id":"jeton-deprem","n":10}', 'Ruh Sarsıntısı afişinde 1 çekiliş', '1 pull on Spirit Quake', 3),
  ('dal-deprem', 'gorev', 'gun', 'gorev', 3, '{"t":"esya","id":"jeton-deprem","n":15}', '3 günlük görev bitir', 'Finish 3 daily missions', 4),
  ('dal-deprem', 'muhur', 'tek', 'randevu', 9, '{"t":"esya","id":"bilet-isik","n":1}', 'Toplam 9 randevu', '9 dates in total', 5)
on conflict (etk, id) do nothing;
`;
writeFileSync(new URL('migrations/007_dal_tohum.sql', kok), s);

/* ---------- LotM ---------- */
const lotm = oku('data/collabs/lotm-kartlar.json'), tin = oku('data/collabs/lotm-tingen.json');
const l5 = lotm.kartlar.filter(k => k.nadirlik === 5).map(k => k.id), l4 = lotm.kartlar.filter(k => k.nadirlik === 4).map(k => k.id);
const kenar = [];
Object.entries(tin.dugum).forEach(([id, d]) => (d.secim || []).forEach(([h]) => kenar.push([id, h, h])));
const sonOdul = {
  'son-sis': [{ t: 'esya', id: 'jeton-sis', n: 8 }],
  'son-dikkatli': [{ t: 'esya', id: 'jeton-sis', n: 15 }, { t: 'esya', id: 'formul-seer', n: 1 }],
  'son-gercek': [{ t: 'esya', id: 'jeton-sis', n: 25 }, { t: 'esya', id: 'unvan-tingen', n: 1 }]
};
s = `-- 009 · Lord of the Mysteries tohumu (araclar/collab-sql.mjs üretir; JSON'u düzenle)
-- Hayran yapımı saygı içeriği. Resmî görsel / metin yok.
${kartSql(lotm, 'lotm', 'Lord of the Mysteries', 400)}

-- Yol özleri, formüller, yardımcı malzeme, etkinlik parası, unvan
${Object.entries(lotm.yollar).map(([y, v], i) => `insert into public.esya_tanim (id, ad_tr, ad_en, acik_tr, acik_en, tur, yol, sira) values
  (${q('oz-' + y)}, ${q(v.oz_tr)}, ${q(v.oz_en)}, ${q(v.tr + ' için Beyonder malzemesi.')}, ${q('Beyonder ingredient for the ' + v.en + '.')}, 'oz', ${q(y)}, ${40 + i}),
  (${q('formul-' + y)}, ${q(v.tr + ' formülü')}, ${q(v.en + ' formula')}, 'İksir tarifi. Harcanmaz.', 'Potion recipe. Not consumed.', 'formul', ${q(y)}, ${50 + i})
on conflict (id) do nothing;`).join('\n')}
insert into public.esya_tanim (id, ad_tr, ad_en, acik_tr, acik_en, tur, puan_karsilik, sira) values
  ('yardimci', 'Yardımcı Malzeme', 'Auxiliary Ingredient', 'Her iksirde 2 tane gerekir.', 'Every potion needs 2.', 'malzeme', 0, 39),
  ('jeton-sis', 'Sis Jetonu', 'Fog Token', 'Tingen Pazarı parası. Etkinlik bitince her biri 2 puana döner.', 'Tingen Market currency. Converts to 2 points each when the event ends.', 'etkinlik', 2, 31),
  ('unvan-tingen', 'Tingen Gözcüsü', 'Tingen Watcher', 'Tingen Soruşturmasının gerçek sonu.', 'The true ending of the Tingen Investigation.', 'unvan', 0, 71)
on conflict (id) do nothing;
-- İlk formül herkese açık olsun diye: Seer formülü Tingen'in "temkinli" sonundan, diğerleri Tingen Pazarı'ndan.

insert into public.afis (id, tur, seri, ad_tr, ad_en, alt_tr, alt_en, one5, one4, bilet, bitis, sira) values
  ('lotm', 'collab', 'lotm', 'Gri Sisin Çağrısı', 'Call of the Gray Fog', 'Lord of the Mysteries · öne çıkan 5★ kartı sen seç', 'Lord of the Mysteries · pick the featured 5★',
   array[${l5.map(q).join(',')}], array[${l4.map(q).join(',')}], 'bilet-isik', now() + interval '42 days', 3)
on conflict (id) do update set one5 = excluded.one5, one4 = excluded.one4;

-- Haftalık Tarot toplantısı: "Gri Sisin Üstünde"
insert into public.etk (id, ad_tr, ad_en, alt_tr, alt_en, seri, para, bas, bitis, sira) values
  ('lotm-tarot', 'Gri Sisin Üstünde', 'Above the Gray Fog', 'Haftalık Tarot toplantısı: görevler ve ortak hedef.', 'Weekly Tarot gathering: missions and a shared goal.', 'lotm', 'jeton-sis', now(), now() + interval '42 days', 2)
on conflict (id) do nothing;
update public.esya_tanim set bitis = (select bitis from public.etk where id = 'lotm-tarot') where id = 'jeton-sis';
insert into public.etk_gorev (etk, id, donem, tur, hedef, odul, ad_tr, ad_en, sira) values
  ('lotm-tarot', 'katil', 'hafta', 'giris', 3, '{"t":"esya","id":"jeton-sis","n":15}', 'Bu hafta 3 gün giriş yap', 'Log in on 3 days this week', 1),
  ('lotm-tarot', 'cekilis', 'hafta', 'cekilis:lotm', 5, '{"t":"esya","id":"yardimci","n":4}', 'Gri Sisin Çağrısı afişinde 5 çekiliş', '5 pulls on Call of the Gray Fog', 2),
  ('lotm-tarot', 'seviye', 'hafta', 'seviye', 3, '{"t":"esya","id":"jeton-sis","n":15}', 'Kartlarını 3 kez güçlendir', 'Level up cards 3 times', 3),
  ('lotm-tarot', 'tingen', 'hafta', 'tingen', 1, '{"t":"esya","id":"yardimci","n":2}', 'Tingen Soruşturmasında bir son bul', 'Reach an ending in the Tingen Investigation', 4)
on conflict (etk, id) do nothing;
insert into public.etk_ortak (etk, kademe, hedef, odul) values
  ('lotm-tarot', 1, 3, '{"t":"esya","id":"jeton-sis","n":10}'),
  ('lotm-tarot', 2, 6, '{"t":"esya","id":"yardimci","n":4}'),
  ('lotm-tarot', 3, 10, '{"t":"esya","id":"bilet-isik","n":1}')
on conflict (etk, kademe) do nothing;

-- Tingen Soruşturması grafiği (data/collabs/lotm-tingen.json)
${kenar.map(([d, sc, h]) => `insert into public.tingen_kenar (den, secim, hedef) values (${q(d)}, ${q(sc)}, ${q(h)}) on conflict (den, secim) do update set hedef = excluded.hedef;`).join('\n')}
${Object.entries(tin.dugum).filter(([, d]) => d.son).map(([id, d]) => `insert into public.tingen_son (dugum, son, odul) values (${q(id)}, ${q(d.son)}, ${j(sonOdul[d.son])}) on conflict (dugum) do update set odul = excluded.odul;`).join('\n')}
`;
writeFileSync(new URL('migrations/009_lotm_tohum.sql', kok), s);
console.log('007 ve 009 yazıldı');
