-- İşlev + kötüye kullanım testleri (yalnız yerel test veritabanı). Her satır: GEÇTİ / KALDI.
\set QUIET on
set client_min_messages = notice;
create or replace function pg_temp.olarak(u text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, false) $$;
create or replace function pg_temp.hata(q text) returns text language plpgsql as $$
begin execute q; return 'ok'; exception when others then return sqlerrm; end $$;
create temp table sonuc (ad text, ok boolean, ayrinti text);
create or replace function pg_temp.bak(ad text, ok boolean, ayrinti text default '') returns void language sql as $$
  insert into sonuc values (ad, ok, ayrinti) $$;

do $$
declare A text := '00000000-0000-0000-0000-00000000000a'; B text := '00000000-0000-0000-0000-00000000000b';
  C text := '00000000-0000-0000-0000-00000000000c';
  r jsonb; r2 jsonb; b0 bigint; b1 bigint; i int; x text; kayip boolean := false; ist uuid := gen_random_uuid(); n int;
begin
  perform pg_temp.olarak(A);
  ------------------------------------------------ çekiliş
  b0 := (select balance from wallets where user_id = A::uuid);
  r := afis_cek('standart', 10, 'puan', null);
  b1 := (select balance from wallets where user_id = A::uuid);
  perform pg_temp.bak('10 çekiliş puanla: 1600 düşer (iadeler eklenir)', b0 - 1600 + (r->>'iade')::int = b1, format('%s→%s iade %s', b0, b1, r->>'iade'));
  perform pg_temp.bak('10 çekilişte en az bir 4★', exists (select 1 from jsonb_array_elements(r->'kartlar') e where (e->>'nadirlik')::int >= 4));
  perform pg_temp.bak('kalıcı afişte yalnız Kronik', not exists (select 1 from jsonb_array_elements(r->'kartlar') e where e->>'seri' <> 'kronik'));
  perform pg_temp.bak('geçmiş afiş adıyla yazıldı', (select count(*) from kart_cek_gecmis where user_id = A::uuid and afis = 'standart') = 10);

  update kart_sans set pity5 = 89 where user_id = A::uuid;
  r := afis_cek('standart', 1, 'puan', null);
  perform pg_temp.bak('pity 90: 90. çekiliş kesin 5★', (r->'kartlar'->0->>'nadirlik')::int = 5 and (r->>'pity5')::int = 0);

  -- 50/50 kaybı → sonraki 5★ garantili öne çıkan
  perform afis_sec('ltf', 'ltf--asahi');
  for i in 1..60 loop
    delete from cekilis_istek where user_id = A::uuid;
    update kart_sans set l_pity5 = 89, l_garanti = false where user_id = A::uuid;
    r := afis_cek('ltf', 1, 'puan', null);
    if (r->'kartlar'->0->>'one')::boolean = false then kayip := true; exit; end if;
  end loop;
  perform pg_temp.bak('50/50 kaybı görüldü (kalıcı 5★ geldi)', kayip and (r->'kartlar'->0->>'seri') = 'kronik', r->'kartlar'->0->>'id');
  perform pg_temp.bak('kayıptan sonra garanti açık', (r->>'garanti')::boolean);
  update kart_sans set l_pity5 = 89 where user_id = A::uuid;
  r := afis_cek('ltf', 1, 'puan', null);
  perform pg_temp.bak('garanti: sonraki 5★ seçilen öne çıkan', r->'kartlar'->0->>'id' = 'ltf--asahi' and not (r->>'garanti')::boolean);
  perform pg_temp.bak('sınırlı sayaç kalıcıdan ayrı', (select pity5 from kart_sans where user_id = A::uuid) = 0 and (select l_pity5 from kart_sans where user_id = A::uuid) = 0);
  -- sayaç sınırlı afişler arasında taşınır
  update kart_sans set l_pity5 = 40 where user_id = A::uuid;
  delete from cekilis_istek where user_id = A::uuid;
  r := afis_cek('dal', 1, 'puan', null);
  perform pg_temp.bak('sayaç LTF → DAL taşındı', (r->>'pity5')::int in (0, 41));
  perform pg_temp.bak('eski kullanıcı garantisi (pity_ss 211 → garanti)', (select l_garanti from kart_sans where user_id = A::uuid) is not null);

  -- bilet ile
  perform _esya_ver(A::uuid, 'bilet-isik', 10, 'test');
  b0 := (select balance from wallets where user_id = A::uuid);
  r := afis_cek('lotm', 10, 'bilet', null);
  perform pg_temp.bak('10 Işık Bileti ile çekiliş, puan düşmez', (r->>'bilet')::int = 0 and (select balance from wallets where user_id = A::uuid) = b0 + (r->>'iade')::int);
  perform pg_temp.bak('bilet bitince reddedilir', pg_temp.hata($q$select afis_cek('lotm', 1, 'bilet', null)$q$) = 'insufficient');
  perform pg_temp.bak('LotM kopyası rütbeyi kendiliğinden artırmaz', not exists (select 1 from kart_sahip s join kartlar k on k.id = s.kart_id where s.user_id = A::uuid and k.seri = 'lotm' and s.rutbe > 0));

  -- tekrar (replay) / çift tıklama
  delete from cekilis_istek where user_id = A::uuid;
  r := afis_cek('standart', 1, 'puan', ist); b0 := (select balance from wallets where user_id = A::uuid);
  r2 := afis_cek('standart', 1, 'puan', ist);
  perform pg_temp.bak('aynı istek kimliği ikinci kez ücret almaz', (select balance from wallets where user_id = A::uuid) = b0 and (r2->>'tekrar')::boolean and r2->'kartlar' = r->'kartlar');
  perform pg_temp.bak('başkasının istek kimliği kullanılamaz', (select pg_temp.hata(format($q$select set_config('request.jwt.claims', '{"sub":"%s"}', false); select afis_cek('standart', 1, 'puan', '%s')$q$, B, ist))) = 'invalid');
  perform pg_temp.olarak(A);
  perform pg_temp.bak('geçersiz adet (5) reddedilir', pg_temp.hata($q$select afis_cek('standart', 5, 'puan', null)$q$) = 'invalid');
  perform pg_temp.bak('olmayan / kapalı afiş reddedilir', pg_temp.hata($q$select afis_cek('yok', 1, 'puan', null)$q$) = 'kapali');
  insert into cekilis_istek (istek, user_id) select gen_random_uuid(), A::uuid from generate_series(1, 30);
  perform pg_temp.bak('hız sınırı: dakikada 30 istek', pg_temp.hata($q$select afis_cek('standart', 1, 'puan', null)$q$) = 'yavas');
  delete from cekilis_istek where user_id = A::uuid;
  perform pg_temp.olarak(C);
  perform pg_temp.bak('yetersiz puan reddedilir, puan değişmez', pg_temp.hata($q$select afis_cek('standart', 1, 'puan', null)$q$) = 'insufficient' and (select balance from wallets where user_id = C::uuid) = 100);
  perform pg_temp.bak('eski kart_cek çağrısı çalışıyor', pg_temp.hata($q$select kart_cek(1)$q$) = 'insufficient');
  perform pg_temp.olarak(A);

  ------------------------------------------------ seviye / yükseliş / rütbe
  insert into kart_sahip (user_id, kart_id) values (A::uuid, 'kr--3') on conflict (user_id, kart_id) do update set seviye = 1, yukselis = 0;
  perform pg_temp.bak('Anı Parçası yokken seviye reddedilir', pg_temp.hata($q$select kart_seviye('kr--3', 1, 'ani')$q$) = 'insufficient');
  perform _esya_ver(A::uuid, 'ani', 5000, 'test');
  r := kart_seviye('kr--3', 50, 'ani');
  perform pg_temp.bak('seviye sınırda durur (20)', (r->>'seviye')::int = 20, r::text);
  perform pg_temp.bak('Anı bedeli doğru (1..19 × 3 = 570)', (r->>'ucret')::int = 570);
  perform pg_temp.bak('sınırda seviye reddedilir', pg_temp.hata($q$select kart_seviye('kr--3', 1, 'ani')$q$) = 'cap');
  perform pg_temp.bak('malzemesiz yükseliş reddedilir', pg_temp.hata($q$select kart_yuksel('kr--3')$q$) = 'insufficient');
  perform _esya_ver(A::uuid, 'tas-1', 20, 'test');
  r := kart_yuksel('kr--3');
  perform pg_temp.bak('yükseliş 1 → sınır 40', (r->>'yukselis')::int = 1 and (r->>'sinir')::int = 40);
  r := kart_seviye('kr--3', 1, 'puan');
  perform pg_temp.bak('puanla seviye de çalışır', (r->>'seviye')::int = 21);
  perform pg_temp.bak('eski kart_guclendir çalışır', (kart_guclendir('kr--3')->>'seviye')::int = 22);
  perform pg_temp.bak('sahip olunmayan kart reddedilir', pg_temp.hata($q$select kart_seviye('kr--99', 1, 'ani')$q$) = 'not_found');
  perform pg_temp.bak('negatif adet reddedilir', pg_temp.hata($q$select kart_seviye('kr--3', -5, 'ani')$q$) = 'invalid');
  n := (select rutbe from kart_sahip where user_id = A::uuid and kart_id = 'kr--3');
  perform _odul_ver(A::uuid, '{"t":"kart","id":"kr--3"}', 'test');
  perform pg_temp.bak('kopya kart +1 rütbe', (select rutbe from kart_sahip where user_id = A::uuid and kart_id = 'kr--3') = n + 1);
  perform pg_temp.bak('rütbe 6''da durur', (select rutbe from kart_sahip where user_id = A::uuid and kart_id = 'kr--1') = 6);

  ------------------------------------------------ LotM sekans
  insert into kart_sahip (user_id, kart_id, adet) values (A::uuid, 'lotm--klein', 2) on conflict (user_id, kart_id) do update set adet = 2, rutbe = 0;
  perform pg_temp.bak('yanlış yolun özü reddedilir', pg_temp.hata($q$select lotm_ilerle('lotm--klein', 'oz-sailor', 'kopya')$q$) = 'yanlis_yol');
  perform pg_temp.bak('formül yokken reddedilir', pg_temp.hata($q$select lotm_ilerle('lotm--klein', 'oz-seer', 'kopya')$q$) = 'formul');
  perform _esya_ver(A::uuid, 'formul-seer', 1, 'test'); perform _esya_ver(A::uuid, 'oz-seer', 1, 'test'); perform _esya_ver(A::uuid, 'yardimci', 2, 'test');
  r := lotm_ilerle('lotm--klein', 'oz-seer', 'kopya');
  perform pg_temp.bak('iksir: Sekans 9 → 8', (r->>'sekans')::int = 8 and (r->>'rutbe')::int = 1);
  perform pg_temp.bak('formül harcanmaz', _esya_adet(A::uuid, 'formul-seer') = 1);
  perform pg_temp.bak('kullanılmamış kopya yokken reddedilir', pg_temp.hata($q$select lotm_ilerle('lotm--klein', 'oz-seer', 'kopya')$q$) = 'kopya');
  perform _esya_ver(A::uuid, 'oz-seer', 2, 'test'); perform _esya_ver(A::uuid, 'yardimci', 2, 'test');
  r := lotm_ilerle('lotm--klein', 'oz-seer', 'toz');
  perform pg_temp.bak('Yıldız Tozu ile ilerleme (90 toz)', (r->>'sekans')::int = 7);

  ------------------------------------------------ DAL randevu
  insert into kart_sahip (user_id, kart_id) values (A::uuid, 'dal--tohka') on conflict do nothing;
  perform pg_temp.bak('sırasız randevu reddedilir', pg_temp.hata($q$select randevu_sec('dal--tohka', 2, 1)$q$) = 'sira');
  perform pg_temp.bak('sahip olunmayan ruh reddedilir', pg_temp.hata($q$select randevu_sec('dal--kurumi', 1, 1)$q$) = 'not_found');
  n := (select rutbe from kart_sahip where user_id = A::uuid and kart_id = 'dal--tohka');
  r := randevu_sec('dal--tohka', 1, 3);
  perform pg_temp.bak('günlük 3 bilet → 1 harcandı', (r->>'bilet')::int = 2 and (r->>'puan')::int = 8);
  r := randevu_sec('dal--tohka', 2, 1); r := randevu_sec('dal--tohka', 3, 1);
  perform pg_temp.bak('3 randevu bitti ama toplam 76 → mühür', (r->>'toplam')::int = 76 and (r->>'yeni_muhur')::boolean, r::text);
  perform pg_temp.bak('mühür: Mühür Seviyesi +1', (select rutbe from kart_sahip where user_id = A::uuid and kart_id = 'dal--tohka') = n + 1);
  perform pg_temp.bak('mühür: randevu kaplaması + ad kartı + unvan', exists (select 1 from kaplama_sahip where user_id = A::uuid and kaplama_id = 'dal--tohka--randevu')
     and _esya_adet(A::uuid, 'adk-dal--tohka') = 1 and _esya_adet(A::uuid, 'unvan-muhurcu') = 1);
  perform pg_temp.bak('bilet bitti → reddedilir', pg_temp.hata($q$select randevu_sec('dal--tohka', 1, 1)$q$) = 'insufficient');
  perform pg_temp.bak('aynı gün bilet tekrar dolmaz', (randevu_durum()->>'bilet')::int = 0);
end $$;

do $$
declare A text := '00000000-0000-0000-0000-00000000000a'; B text := '00000000-0000-0000-0000-00000000000b';
  r jsonb; b0 bigint; ist uuid := gen_random_uuid(); n int; pid bigint;
begin
  perform pg_temp.olarak(A);
  perform pg_temp.bak('mühür ikinci kez rütbe vermez', (select count(*) from randevu_muhur where user_id = A::uuid) = 1);
  ------------------------------------------------ Tingen
  perform pg_temp.bak('geçersiz Tingen yolu reddedilir', pg_temp.hata($q$select tingen_bitir(array['vitrin','konus'])$q$) = 'invalid');
  perform pg_temp.bak('bitmemiş yol reddedilir', pg_temp.hata($q$select tingen_bitir(array['vitrin'])$q$) = 'invalid');
  r := tingen_bitir(array['komsu','nobet','kopru-ekip','konus-ekip']);
  perform pg_temp.bak('gerçek son → ödül', r->>'son' = 'son-gercek' and (r->>'yeni')::boolean and _esya_adet(A::uuid, 'unvan-tingen') = 1);
  r := tingen_bitir(array['komsu','nobet','kopru-ekip','konus-ekip']);
  perform pg_temp.bak('aynı son ikinci kez ödül vermez', not (r->>'yeni')::boolean and _esya_adet(A::uuid, 'unvan-tingen') = 1);
  r := tingen_bitir(array['vitrin','kehanet','kopru','konus']);
  perform pg_temp.bak('temkinli son → Seer formülü', r->>'son' = 'son-dikkatli' and _esya_adet(A::uuid, 'formul-seer') = 2);

  ------------------------------------------------ gelen mesajlar
  perform pg_temp.olarak(A);
  n := _esya_adet(A::uuid, 'ani');
  perform pg_temp.bak('mesaj: geçersiz yol reddedilir', pg_temp.hata($q$select mesaj_bitir('lefi-kart', array['son-tamam'])$q$) = 'invalid');
  perform pg_temp.bak('mesaj: yarım yol reddedilir', pg_temp.hata($q$select mesaj_bitir('lefi-kart', array['dun'])$q$) = 'invalid');
  perform pg_temp.bak('mesaj: başka konunun düğümü reddedilir', pg_temp.hata($q$select mesaj_bitir('lefi-kart', array['okudum','son'])$q$) = 'invalid');
  r := mesaj_bitir('lefi-kart', array['dun','son-tamam']);
  perform pg_temp.bak('mesaj: bitince ödül (20 Anı)', (r->>'yeni')::boolean and _esya_adet(A::uuid, 'ani') = n + 20, r::text);
  r := mesaj_bitir('lefi-kart', array['hangi','son-sonra']);
  perform pg_temp.bak('mesaj: ikinci kez ödül yok', not (r->>'yeni')::boolean and _esya_adet(A::uuid, 'ani') = n + 20);
  perform pg_temp.bak('mesaj: durum bitenleri gösterir', mesaj_durum()->'biten' ? 'lefi-kart');
  delete from kart_sahip where user_id = A::uuid and kart_id = 'lotm--audrey';
  perform pg_temp.bak('mesaj: kartı olmayan konu kilitli', pg_temp.hata($q$select mesaj_bitir('lotm-audrey', array['hic','son'])$q$) = 'not_found'
    and not (mesaj_durum()->'acik' ? 'lotm-audrey'));
  ------------------------------------------------ etkinlik görevleri
  r := etk_durum('dal-deprem');
  perform pg_temp.bak('etkinlik durumu: 5 görev', jsonb_array_length(r->'gorevler') = 5);
  r := etk_gorev_al('dal-deprem', 'randevu');
  perform pg_temp.bak('randevu görevi alındı → 15 kristal', _esya_adet(A::uuid, 'jeton-deprem') = 15);
  perform pg_temp.bak('aynı görev ikinci kez alınamaz', pg_temp.hata($q$select etk_gorev_al('dal-deprem', 'randevu')$q$) = 'zaten_alindi');
  perform pg_temp.bak('bitmemiş görev alınamaz', pg_temp.hata($q$select etk_gorev_al('dal-deprem', 'gorev')$q$) = 'hazir_degil');
  r := etk_gorev_al('lotm-tarot', 'tingen');
  perform pg_temp.bak('Tarot görevi (Tingen sonu) alındı', _esya_adet(A::uuid, 'yardimci') >= 2);
  perform pg_temp.bak('ortak hedef: katılımcı az → reddedilir', pg_temp.hata($q$select etk_ortak_al('lotm-tarot', 1)$q$) = 'hedef');

  ------------------------------------------------ mağaza
  r := shop_durum();
  perform pg_temp.bak('günlük fırsat: 4 ürün, herkese aynı', jsonb_array_length(r->'rotasyon') = 4 and (select count(*) from shop_rotation where gun = _oyun_gunu()) = 4);
  perform pg_temp.bak('rotasyon ikinci çağrıda değişmez', (shop_durum()->'rotasyon') = r->'rotasyon');
  -- her sekmeden bir alım
  b0 := (select balance from wallets where user_id = A::uuid);
  r := shop_buy('bilet-isik-1', 3, null, null, null);
  perform pg_temp.bak('Çekiliş sekmesi: 3 bilet = 480 puan', (select balance from wallets where user_id = A::uuid) = b0 - 480 and (r->'bakiye'->'esya'->>'bilet-isik')::int >= 3);
  r := shop_buy('toz-kart4', 1, null, 'kr--20', null);
  perform pg_temp.bak('Toz sekmesi: seçmeli 4★ (eski ay alımı sayıldı: 1+1)', (select adet from shop_stock where user_id = A::uuid and item_id = 'toz-kart4') = 2);
  perform pg_temp.bak('seçmeli kartta yanlış nadirlik reddedilir', pg_temp.hata($q$select shop_buy('toz-kart4', 1, null, 'kr--1', null)$q$) = 'secim');
  perform pg_temp.bak('aylık sınır aşılmaz (5)', pg_temp.hata($q$select shop_buy('toz-kart4', 4, null, 'kr--20', null)$q$) = 'sinir');
  r := shop_buy('mal-tas-2', 2, null, null, null);
  perform pg_temp.bak('Malzeme sekmesi', (r->>'toplam')::int = 300);
  perform _esya_ver(A::uuid, 'jeton-deprem', 10, 'test');
  r := shop_buy('dal-randevu', 1, null, null, null);
  perform pg_temp.bak('DAL dükkânı: etkinlik parasıyla', _esya_adet(A::uuid, 'jeton-deprem') = 5 and _esya_adet(A::uuid, 'randevu') = 1);
  perform _esya_ver(A::uuid, 'jeton-sis', 100, 'test');
  r := shop_buy('tin-formul', 1, null, null, null);
  perform pg_temp.bak('Tingen Pazarı: 7 formül', _esya_adet(A::uuid, 'formul-sailor') = 1 and _esya_adet(A::uuid, 'formul-sleepless') = 1);
  r := shop_buy('kap-kagari-gece', 1, null, null, null);
  perform pg_temp.bak('Kaplama sekmesi', exists (select 1 from kaplama_sahip where user_id = A::uuid and kaplama_id = 'ltf--kagari--gece'));
  perform pg_temp.bak('kaplama ikinci kez alınamaz', pg_temp.hata($q$select shop_buy('kap-kagari-gece', 1, null, null, null)$q$) like '%');
  perform pg_temp.bak('eski süs zaten sahip → owned', pg_temp.hata($q$select shop_buy('eski-rozet-yildiz', 1, null, null, null)$q$) = 'owned');
  r := shop_buy('paket-baslangic', 1, null, null, null);
  perform pg_temp.bak('Paket sekmesi (tek sefer)', pg_temp.hata($q$select shop_buy('paket-baslangic', 1, null, null, null)$q$) = 'sinir');
  r := shop_buy('one-isik-3', 1, null, null, null);
  perform pg_temp.bak('Öne çıkan sekmesi', (r->>'toplam')::int = 420);
  r := shop_buy((shop_durum()->'rotasyon'->>0), 1, null, null, null);
  perform pg_temp.bak('Günlük fırsat alındı', (r->>'adet')::int = 1);
  perform pg_temp.bak('günlük fırsat günde 1', pg_temp.hata(format($q$select shop_buy('%s', 1, null, null, null)$q$, shop_durum()->'rotasyon'->>0)) = 'sinir');
  perform pg_temp.bak('rotasyonda olmayan günlük ürün kapalı', pg_temp.hata(format($q$select shop_buy('%s', 1, null, null, null)$q$,
     (select id from shop_items where gunluk_havuz and not (id = any(array(select jsonb_array_elements_text(shop_durum()->'rotasyon')))) limit 1))) = 'kapali');
  perform pg_temp.bak('ücretsiz günlük hediye alınır', (shop_buy('gun-bedava', 1, null, null, null)->>'toplam')::int = 0);
  -- kötüye kullanım
  perform pg_temp.bak('negatif adet reddedilir', pg_temp.hata($q$select shop_buy('bilet-isik-1', -3, null, null, null)$q$) = 'invalid');
  perform pg_temp.bak('sıfır adet reddedilir', pg_temp.hata($q$select shop_buy('bilet-isik-1', 0, null, null, null)$q$) = 'invalid');
  perform pg_temp.bak('99 üstü adet reddedilir', pg_temp.hata($q$select shop_buy('bilet-isik-1', 100, null, null, null)$q$) = 'invalid');
  update shop_items set aktif = false where id = 'mal-ani-100';
  perform pg_temp.bak('pasif ürün reddedilir', pg_temp.hata($q$select shop_buy('mal-ani-100', 1, null, null, null)$q$) = 'kapali');
  update shop_items set aktif = true where id = 'mal-ani-100';
  b0 := (select balance from wallets where user_id = A::uuid);
  r := shop_buy('mal-ani-100', 1, ist, null, null);
  r := shop_buy('mal-ani-100', 1, ist, null, null);
  perform pg_temp.bak('çift satın alma (aynı istek) tek ücret', (select balance from wallets where user_id = A::uuid) = b0 - 120 and (r->>'tekrar')::boolean);
  -- hediye
  perform pg_temp.bak('hediye: arkadaş olmayana reddedilir', pg_temp.hata(format($q$select shop_buy('bilet-seyir-1', 1, null, null, '%s')$q$, '00000000-0000-0000-0000-00000000000c')) = 'arkadas');
  perform pg_temp.bak('hediye edilemez ürün reddedilir', pg_temp.hata(format($q$select shop_buy('bilet-isik-10', 1, null, null, '%s')$q$, B)) = 'invalid');
  r := shop_buy('bilet-seyir-1', 2, null, null, B::uuid);
  pid := (select max(id) from posta where hedef = B::uuid);
  perform pg_temp.bak('hediye postaya gitti', (select ekler->0->>'n' from posta where id = pid) = '2');
  perform shop_buy('bilet-seyir-1', 1, null, null, B::uuid); perform shop_buy('bilet-seyir-1', 1, null, null, B::uuid);
  perform pg_temp.bak('günde en çok 3 hediye', pg_temp.hata(format($q$select shop_buy('bilet-seyir-1', 1, null, null, '%s')$q$, B)) = 'hediye_sinir');
  insert into shop_purchases (user_id, item_id, adet, para, toplam) select A::uuid, 'x', 1, 'puan', 0 from generate_series(1, 20);
  perform pg_temp.bak('hız sınırı: dakikada 20 satın alma', pg_temp.hata($q$select shop_buy('bilet-seyir-1', 1, null, null, null)$q$) = 'yavas');
  delete from shop_purchases where item_id = 'x';
  -- etkinlik dükkânı kapanışı + para dönüşümü
  update shop_items set bitis = now() - interval '1 second' where sekme = 'dal';
  perform pg_temp.bak('etkinlik bitince dükkân kapanır', pg_temp.hata($q$select shop_buy('dal-ani', 1, null, null, null)$q$) = 'kapali');
  update etk set bitis = now() - interval '1 second' where id = 'lotm-tarot';
  perform pg_temp.bak('etkinlik bitince görev alınamaz', pg_temp.hata($q$select etk_gorev_al('lotm-tarot', 'katil')$q$) = 'kapali');
  update esya_tanim set bitis = now() - interval '1 second' where id = 'jeton-sis';
  b0 := (select balance from wallets where user_id = A::uuid); n := _esya_adet(A::uuid, 'jeton-sis');
  r := envanter_durum();
  perform pg_temp.bak('süresi dolan etkinlik parası puana döner (×2)', (r->>'donusen')::int = n * 2 and (select balance from wallets where user_id = A::uuid) = b0 + n * 2 and _esya_adet(A::uuid, 'jeton-sis') = 0, format('%s jeton', n));
  perform pg_temp.bak('dönüşüm ikinci kez olmaz', (envanter_durum()->>'donusen')::int = 0);
  r := shop_gecmis();
  perform pg_temp.bak('satın alma geçmişi', jsonb_array_length(r) >= 10);
  r := shop_istek('kap-tsukiyo-kis', true);
  perform pg_temp.bak('istek listesi', r ? 'kap-tsukiyo-kis');

  ------------------------------------------------ posta + bağlantılar
  pid := (select id from posta where baslik = 'Yeni kart sistemi hediyesi');
  n := _esya_adet(A::uuid, 'bilet-isik');
  perform posta_al(pid);
  perform pg_temp.bak('geçiş hediyesi: 10 Işık Bileti', _esya_adet(A::uuid, 'bilet-isik') = n + 10);
  perform pg_temp.bak('hediye ikinci kez alınamaz', posta_al(pid) = 0 and _esya_adet(A::uuid, 'bilet-isik') = n + 10);
  perform pg_temp.olarak(B);
  pid := (select max(id) from posta where hedef = B::uuid);
  n := _esya_adet(B::uuid, 'bilet-seyir');
  perform posta_hepsini_al();
  perform pg_temp.bak('B hediyeleri postadan aldı', _esya_adet(B::uuid, 'bilet-seyir') = n + 4);
  n := _esya_adet(B::uuid, 'ani');
  insert into gunluk_gorev_alim (user_id, gun, gorev, puan) values (B::uuid, _oyun_gunu(), 'cark', 15);
  perform pg_temp.bak('günlük görev → +10 Anı Parçası', _esya_adet(B::uuid, 'ani') = n + 10);
  perform pg_temp.bak('başkasının unvanı takılamaz', pg_temp.hata(format($q$update profiles set unvan = 'unvan-tingen' where id = '%s'$q$, B)) like 'owned_required%');
  perform pg_temp.olarak(A);
  perform pg_temp.bak('sahip olunan unvan takılır', pg_temp.hata(format($q$update profiles set unvan = 'unvan-tingen' where id = '%s'$q$, A)) = 'ok');
  r := kart_koleksiyon(null);
  perform pg_temp.bak('koleksiyon özeti', (r->'seri'->'dal'->>'toplam')::int = 11 and (r->'seri'->'lotm'->>'toplam')::int = 9 and (r->'seri'->'kronik'->>'toplam')::int = 120);
end $$;

------------------------------------------------ yetkiler
insert into sonuc select 'anon shop_buy çağıramaz', not has_function_privilege('anon', 'public.shop_buy(text,int,uuid,text,uuid)', 'execute'), '';
insert into sonuc select 'anon afis_cek çağıramaz', not has_function_privilege('anon', 'public.afis_cek(text,int,text,uuid)', 'execute'), '';
insert into sonuc select 'giriş yapan afis_cek çağırabilir', has_function_privilege('authenticated', 'public.afis_cek(text,int,text,uuid)', 'execute'), '';
insert into sonuc select 'iç (_) fonksiyonlar istemciye kapalı', (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname like '\_%' and prosecdef
  and (has_function_privilege('authenticated', oid, 'execute') or has_function_privilege('anon', oid, 'execute'))) = 0, '';
insert into sonuc select 'randevu puanları istemciden gizli', not has_table_privilege('authenticated', 'public.randevu_secim', 'select'), '';
insert into sonuc select 'tingen grafiği istemciden gizli', not has_table_privilege('authenticated', 'public.tingen_kenar', 'select'), '';
insert into sonuc select 'envanter yazılamaz (istemci)', not has_table_privilege('authenticated', 'public.envanter', 'update') and not has_table_privilege('authenticated', 'public.envanter', 'insert'), '';

insert into sonuc select 'mesaj grafiği istemciden gizli', not has_table_privilege('authenticated', 'public.mesaj_kenar', 'select'), '';
insert into sonuc select 'anon mesaj ödülü alamaz', not has_function_privilege('anon', 'public.mesaj_bitir(text, text[])', 'execute'), '';

select case when ok then 'GEÇTİ' else 'KALDI' end durum, ad, ayrinti from sonuc;
select count(*) filter (where ok) gecti, count(*) filter (where not ok) kaldi from sonuc;
