-- ============================================================
-- KART ÇEKİLİŞİ · Supabase SQL Editor'de bir kez çalıştır (tekrar çalıştırmak zararsız).
-- - kartlar: hikâye karakterlerinden 120 kart (8 tane 5★, 22 tane 4★, 90 tane 3★).
-- - kart_sahip: kimde hangi kart, kaç tane (aynı kart tekrar çıkınca adet artar).
-- - kart_sans: her üyenin şans sayaçları (pity).
-- - kart_cek(p_adet 1 | 10): sunucuda çekiliş. Bir çekiliş 160 puan.
--   5★ temel şans %0,6; 74. çekilişten sonra her çekilişte +%6; en geç 90. çekilişte kesin 5★.
--   4★ şans %5,1; en geç her 10 çekilişte bir kesin 4★ ya da üstü.
--   Sonuç ve puan düşme işlemi tarayıcıda değiştirilemez.
-- ============================================================

create table if not exists public.kartlar (
  id text primary key, ad text not null, rol text not null default '', hikaye text not null default '',
  nadirlik int not null check (nadirlik in (3,4,5)), sira int not null default 0, aktif boolean not null default true
);
create table if not exists public.kart_sahip (
  user_id uuid not null references auth.users(id) on delete cascade,
  kart_id text not null references public.kartlar(id) on delete cascade,
  adet int not null default 1, ilk timestamptz not null default now(), son timestamptz not null default now(),
  primary key (user_id, kart_id)
);
create table if not exists public.kart_sans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  pity5 int not null default 0, pity4 int not null default 0, toplam int not null default 0
);

alter table public.kartlar enable row level security;
alter table public.kart_sahip enable row level security;
alter table public.kart_sans enable row level security;
drop policy if exists kartlar_oku on public.kartlar;
create policy kartlar_oku on public.kartlar for select using (true);
drop policy if exists kart_sahip_oku on public.kart_sahip;
create policy kart_sahip_oku on public.kart_sahip for select to authenticated using (true);   -- herkes başkasının koleksiyonunu görebilir
drop policy if exists kart_sans_oku on public.kart_sans;
create policy kart_sans_oku on public.kart_sans for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.kartlar, public.kart_sahip, public.kart_sans from anon, authenticated;
grant select on public.kartlar to anon, authenticated;
grant select on public.kart_sahip, public.kart_sans to authenticated;

create or replace function public.kart_cek(p_adet int)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_fiyat int := 160;
  v_bal bigint;
  s record;
  p5 int; p4 int; tp int;
  i int; r double precision; ch5 double precision; nad int;
  k record; yeni boolean;
  sonuc jsonb := '[]'::jsonb;
begin
  if v_uid is null then raise exception 'auth'; end if;
  if p_adet not in (1, 10) then raise exception 'invalid'; end if;

  update public.wallets set balance = balance - v_fiyat * p_adet
   where user_id = v_uid and balance >= v_fiyat * p_adet
  returning balance into v_bal;
  if not found then raise exception 'insufficient'; end if;

  insert into public.kart_sans (user_id) values (v_uid) on conflict (user_id) do nothing;
  select * into s from public.kart_sans where user_id = v_uid for update;
  p5 := s.pity5; p4 := s.pity4; tp := s.toplam;

  for i in 1..p_adet loop
    p5 := p5 + 1; p4 := p4 + 1; tp := tp + 1;
    ch5 := 0.006 + greatest(0, p5 - 73) * 0.06;
    r := random();
    if p5 >= 90 or r < ch5 then nad := 5;
    elsif p4 >= 10 or r < ch5 + 0.051 then nad := 4;
    else nad := 3; end if;
    if nad = 5 then p5 := 0; p4 := 0; elsif nad = 4 then p4 := 0; end if;

    select * into k from public.kartlar where nadirlik = nad and aktif order by random() limit 1;
    yeni := not exists (select 1 from public.kart_sahip where user_id = v_uid and kart_id = k.id);
    insert into public.kart_sahip (user_id, kart_id) values (v_uid, k.id)
      on conflict (user_id, kart_id) do update set adet = kart_sahip.adet + 1, son = now();
    sonuc := sonuc || jsonb_build_object('id', k.id, 'ad', k.ad, 'rol', k.rol, 'hikaye', k.hikaye, 'nadirlik', nad, 'yeni', yeni);
  end loop;

  update public.kart_sans set pity5 = p5, pity4 = p4, toplam = tp where user_id = v_uid;
  begin
    insert into public.wallet_tx (user_id, kind, amount, note) values (v_uid, 'spend', v_fiyat * p_adet, 'Kart çekilişi ×' || p_adet);
  exception when others then null;
  end;
  return jsonb_build_object('bakiye', v_bal, 'pity5', p5, 'pity4', p4, 'kartlar', sonuc);
end;
$$;
revoke all on function public.kart_cek(int) from public, anon;
grant execute on function public.kart_cek(int) to authenticated;

-- Kart listesi (hikâye karakterleri)
insert into public.kartlar (id, ad, rol, hikaye, nadirlik, sira) values
  ('kirmizi-iplik--mira', 'Mira', 'köy terzisi', 'Kırmızı İplik', 5, 0),
  ('kirmizi-iplik--doruk', 'Doruk', 'hafızasını yitiren asker', 'Kırmızı İplik', 3, 1),
  ('kirmizi-iplik--safiye-nine', 'Safiye Nine', 'köyün ebesi ve şifacısı', 'Kırmızı İplik', 3, 2),
  ('kirmizi-iplik--yuzbasi-aras', 'Yüzbaşı Aras', 'Doruk''un bölük komutanı', 'Kırmızı İplik', 3, 3),
  ('son-mektup--eren', 'Eren', 'genç postacı', 'Son Mektup', 4, 10),
  ('son-mektup--lale', 'Lale', 'kitapçı', 'Son Mektup', 3, 11),
  ('son-mektup--kemalettin-bey', 'Kemalettin Bey', 'eski belediye başkanı', 'Son Mektup', 3, 12),
  ('son-mektup--yasar-usta', 'Yaşar Usta', 'emekli posta şefi', 'Son Mektup', 3, 13),
  ('yagmurdan-sonra--selin', 'Selin', 'okul birincisi', 'Yağmurdan Sonra', 4, 20),
  ('yagmurdan-sonra--barkin', 'Barkın', 'okul ikincisi', 'Yağmurdan Sonra', 3, 21),
  ('yagmurdan-sonra--nermin-hoca', 'Nermin Hoca', 'burs komitesi başkanı', 'Yağmurdan Sonra', 3, 22),
  ('yagmurdan-sonra--cem', 'Cem', 'Barkın''ın en yakın arkadaşı', 'Yağmurdan Sonra', 3, 23),
  ('veda-treni--defne', 'Defne', 'illüstratör', 'Veda Treni', 4, 30),
  ('veda-treni--kuzey', 'Kuzey', 'deniz biyoloğu', 'Veda Treni', 3, 31),
  ('veda-treni--ilyas-amca', 'İlyas Amca', 'trenin emektar kondüktörü', 'Veda Treni', 3, 32),
  ('veda-treni--ada', 'Ada', 'Defne''nin küçük kız kardeşi', 'Veda Treni', 3, 33),
  ('gumus-yuzuk--zeynep', 'Zeynep', 'kuyumcu çırağı', 'Gümüş Yüzük', 4, 40),
  ('gumus-yuzuk--kaan', 'Kaan', 'varlıklı bir ailenin oğlu', 'Gümüş Yüzük', 3, 41),
  ('gumus-yuzuk--garbis-usta', 'Garbis Usta', 'Kapalıçarşı''nın en yaşlı kuyumcusu', 'Gümüş Yüzük', 3, 42),
  ('gumus-yuzuk--hulya-hanim', 'Hülya Hanım', 'Kaan''ın annesi', 'Gümüş Yüzük', 3, 43),
  ('yarim-kalan-sarki--deniz', 'Deniz', 'sesi yaralanan şarkıcı', 'Yarım Kalan Şarkı', 4, 50),
  ('yarim-kalan-sarki--arda', 'Arda', 'piyano öğretmeni', 'Yarım Kalan Şarkı', 3, 51),
  ('yarim-kalan-sarki--melis', 'Melis', 'Deniz''in menajeri', 'Yarım Kalan Şarkı', 3, 52),
  ('yarim-kalan-sarki--fikret-bey', 'Fikret Bey', 'apartman yöneticisi', 'Yarım Kalan Şarkı', 3, 53),
  ('ay-isiginda-soz--ela', 'Ela', 'balıkçı kızı', 'Ay Işığında Söz', 4, 60),
  ('ay-isiginda-soz--kerem', 'Kerem', 'Nusret mayın gemisinin bahriyelisi', 'Ay Işığında Söz', 3, 61),
  ('ay-isiginda-soz--hasan-reis', 'Hasan Reis', 'Ela''nın babası, Kilitbahirli balıkçı', 'Ay Işığında Söz', 3, 62),
  ('ay-isiginda-soz--binbasi-nazmi', 'Binbaşı Nazmi', 'Kilitbahir tabyalarından bir subay', 'Ay Işığında Söz', 3, 63),
  ('sakura-yagmuru--hana', 'Hana', 'Japon değişim öğrencisi', 'Sakura Yağmuru', 5, 70),
  ('sakura-yagmuru--emir', 'Emir', 'çay bahçesi işleten mimarlık öğrencisi', 'Sakura Yağmuru', 3, 71),
  ('sakura-yagmuru--nazmi-dede', 'Nazmi Dede', 'Emir''in dedesi, emekli gemi makinisti', 'Sakura Yağmuru', 3, 72),
  ('sakura-yagmuru--aiko', 'Aiko', 'Hana''nın Kyoto''daki en yakın arkadaşı', 'Sakura Yağmuru', 3, 73),
  ('kalbimin-kapisi--nehir', 'Nehir', 'fırıncı', 'Kalbimin Kapısı', 4, 80),
  ('kalbimin-kapisi--mert', 'Mert', 'unlu mamuller zincirinin varisi', 'Kalbimin Kapısı', 3, 81),
  ('kalbimin-kapisi--riza-usta', 'Rıza Usta', 'fırının yaşlı ustası', 'Kalbimin Kapısı', 3, 82),
  ('kalbimin-kapisi--selahattin-bey', 'Selahattin Bey', 'Mert''in babası', 'Kalbimin Kapısı', 3, 83),
  ('gece-yarisi-bulusmasi--su', 'Su', 'gece radyosu sunucusu', 'Gece Yarısı Buluşması', 4, 90),
  ('gece-yarisi-bulusmasi--mavi', 'Mavi', 'adını söylemeyen dinleyici', 'Gece Yarısı Buluşması', 3, 91),
  ('gece-yarisi-bulusmasi--tunc', 'Tunç', 'radyonun ses teknisyeni', 'Gece Yarısı Buluşması', 3, 92),
  ('gece-yarisi-bulusmasi--gulten-teyze', 'Gülten Teyze', 'programın en eski dinleyicisi', 'Gece Yarısı Buluşması', 3, 93),
  ('golgelerin-hesabi--derya', 'Derya', 'eski baş muhasebeci', 'Gölgelerin Hesabı', 4, 100),
  ('golgelerin-hesabi--kaan', 'Kaan', 'genç avukat', 'Gölgelerin Hesabı', 3, 101),
  ('golgelerin-hesabi--ferit-bey', 'Ferit Bey', 'holdingin patronu', 'Gölgelerin Hesabı', 3, 102),
  ('golgelerin-hesabi--nazli', 'Nazlı', 'Derya''nın kız kardeşi', 'Gölgelerin Hesabı', 3, 103),
  ('soguk-intikam--ruzgar', 'Rüzgâr', 'genç balıkçı', 'Soğuk İntikam', 5, 110),
  ('soguk-intikam--kaptan-hazar', 'Kaptan Hazar', 'kayıp gemi kaptanı', 'Soğuk İntikam', 3, 111),
  ('soguk-intikam--ayaz', 'Ayaz', 'Rüzgâr''ın küçük kardeşi', 'Soğuk İntikam', 3, 112),
  ('soguk-intikam--kezban-nine', 'Kezban Nine', 'limanın en yaşlı balıkçı karısı', 'Soğuk İntikam', 3, 113),
  ('kirik-ayna--ipek', 'İpek', 'tiyatro makyözü', 'Kırık Ayna', 4, 120),
  ('kirik-ayna--leyla-sezer', 'Leyla Sezer', 'saldırıya uğrayan oyuncu', 'Kırık Ayna', 3, 121),
  ('kirik-ayna--cagan', 'Çağan', 'yönetmen, İpek''in eski sevgilisi', 'Kırık Ayna', 3, 122),
  ('kirik-ayna--bora', 'Bora', 'yükselen genç oyuncu', 'Kırık Ayna', 3, 123),
  ('kullerden-donus--cemre', 'Cemre', 'kimliğini gizleyen mühendis', 'Küllerden Dönüş', 4, 130),
  ('kullerden-donus--tolga-arman', 'Tolga Arman', 'fabrikanın sahibi', 'Küllerden Dönüş', 3, 131),
  ('kullerden-donus--sinan', 'Sinan', 'sigorta eksperi', 'Küllerden Dönüş', 3, 132),
  ('kullerden-donus--melike', 'Melike', 'Cemre''nin eski iş arkadaşı', 'Küllerden Dönüş', 3, 133),
  ('siyah-kugu--asya', 'Asya', 'eski balerin, koreograf', 'Siyah Kuğu', 5, 140),
  ('siyah-kugu--mira', 'Mira', 'kumpanyanın baş balerini', 'Siyah Kuğu', 3, 141),
  ('siyah-kugu--efe', 'Efe', 'dansçı, Asya''nın eski partneri', 'Siyah Kuğu', 3, 142),
  ('siyah-kugu--renan-hanim', 'Renan Hanım', 'bale müdürü', 'Siyah Kuğu', 3, 143),
  ('pasli-zincir--yusuf', 'Yusuf', 'yirmi yıl hapis yatan adam', 'Paslı Zincir', 4, 150),
  ('pasli-zincir--savci-nurettin', 'Savcı Nurettin', 'davayı kuran eski savcı', 'Paslı Zincir', 3, 151),
  ('pasli-zincir--esra', 'Esra', 'Yusuf''un kızı, hukuk öğrencisi', 'Paslı Zincir', 3, 152),
  ('pasli-zincir--komiser-haldun', 'Komiser Haldun', 'emekli polis', 'Paslı Zincir', 3, 153),
  ('son-raunt--taran', 'Taran', 'eski boksör, antrenör', 'Son Raunt', 5, 160),
  ('son-raunt--selma', 'Selma', 'spor hekimi', 'Son Raunt', 3, 161),
  ('son-raunt--ilgaz', 'Ilgaz', 'boks kulübünün sahibi', 'Son Raunt', 3, 162),
  ('son-raunt--cira', 'Çıra', 'Tarlabaşı''ndan genç boksör', 'Son Raunt', 3, 163),
  ('sessiz-tanik--sedef', 'Sedef', 'işitme engelli işaret dili tercümanı', 'Sessiz Tanık', 4, 170),
  ('sessiz-tanik--orhan-usta', 'Orhan Usta', 'Sedef''i büyüten demirci', 'Sessiz Tanık', 3, 171),
  ('sessiz-tanik--karahan', 'Karahan', 'sanık iş insanı', 'Sessiz Tanık', 3, 172),
  ('sessiz-tanik--guvercin', 'Güvercin', 'Sedef''in öğrencisi, küçük kız', 'Sessiz Tanık', 3, 173),
  ('zehirli-miras--elif', 'Elif', 'eczacılık öğrencisi', 'Zehirli Miras', 4, 180),
  ('zehirli-miras--sungur-bey', 'Sungur Bey', 'şirket ortağı', 'Zehirli Miras', 3, 181),
  ('zehirli-miras--alkan', 'Alkan', 'Sungur''un oğlu', 'Zehirli Miras', 3, 182),
  ('zehirli-miras--hatice-hanim', 'Hatice Hanım', 'depodaki en eski çalışan', 'Zehirli Miras', 3, 183),
  ('enkaz--lal', 'Lâl', 'araştırmacı gazeteci', 'Enkaz', 4, 190),
  ('enkaz--kaya', 'Kaya', 'inşaat mühendisi', 'Enkaz', 3, 191),
  ('enkaz--drago-yapi', 'Drago Yapı', 'müteahhit firma', 'Enkaz', 3, 192),
  ('enkaz--doktor-aren', 'Doktor Aren', 'deprem bölgesinde gönüllü hekim', 'Enkaz', 3, 193),
  ('kunuri--kemal', 'Kemal', 'genç er', 'Kunuri', 5, 200),
  ('kunuri--umut', 'Umut', 'telsizci', 'Kunuri', 3, 201),
  ('kunuri--cavus-berk', 'Çavuş Berk', 'yaralı tim komutanı', 'Kunuri', 3, 202),
  ('kunuri--min-ji', 'Min-ji', 'Koreli bir köylü çocuk', 'Kunuri', 3, 203),
  ('kizil-ufuk--ayla', 'Ayla', 'Kızılay gönüllü hemşiresi', 'Kızıl Ufuk', 4, 210),
  ('kizil-ufuk--yuzbasi-orhan', 'Yüzbaşı Orhan', 'adaş yaralı subay', 'Kızıl Ufuk', 3, 211),
  ('kizil-ufuk--doktor-sevim', 'Doktor Sevim', 'hastanenin baş cerrahı', 'Kızıl Ufuk', 3, 212),
  ('kizil-ufuk--poyraz', 'Poyraz', 'hastanede çalışan yetim çocuk', 'Kızıl Ufuk', 3, 213),
  ('sessiz-hendek--hasan', 'Hasan', 'Mehmetçik, Bursalı öğretmen adayı', 'Sessiz Hendek', 4, 220),
  ('sessiz-hendek--tom', 'Tom', 'Avustralyalı er', 'Sessiz Hendek', 3, 221),
  ('sessiz-hendek--cavus-ates', 'Çavuş Ateş', 'Hasan''ın tim komutanı', 'Sessiz Hendek', 3, 222),
  ('sessiz-hendek--bulbul', 'Bülbül', 'siperde beslenen bir serçe', 'Sessiz Hendek', 3, 223),
  ('son-cephe--tegmen-ferda', 'Teğmen Ferda', 'süvari bölük komutanı', 'Son Cephe', 4, 230),
  ('son-cephe--bilal', 'Bilal', 'Lapsekili postacı çocuk', 'Son Cephe', 3, 231),
  ('son-cephe--onbasi-kerim', 'Onbaşı Kerim', 'yaşlı süvari', 'Son Cephe', 3, 232),
  ('son-cephe--yuzbasi-lorant', 'Yüzbaşı Lorant', 'karşı taraftaki İngiliz subay', 'Son Cephe', 3, 233),
  ('kar-altinda--yusuf', 'Yusuf', 'Erzurumlu er', 'Kar Altında', 4, 240),
  ('kar-altinda--ismail', 'İsmail', 'Yusuf''un küçük kardeşi', 'Kar Altında', 3, 241),
  ('kar-altinda--anna', 'Anna', 'dağ köyünde yaşayan Ermeni kadın', 'Kar Altında', 3, 242),
  ('kar-altinda--boluk-emini-riza', 'Bölük Emini Rıza', 'yaşlı subay', 'Kar Altında', 3, 243),
  ('istiklal-yolu--elif', 'Elif', 'kağnıcı genç kadın', 'İstiklal Yolu', 4, 250),
  ('istiklal-yolu--alp-efendi', 'Alp Efendi', 'kafileye eşlik eden yaşlı jandarma', 'İstiklal Yolu', 3, 251),
  ('istiklal-yolu--ozan', 'Ozan', 'haritacı öğretmen', 'İstiklal Yolu', 3, 252),
  ('istiklal-yolu--kuzgun', 'Kuzgun', 'kafileye sonradan katılan yabancı', 'İstiklal Yolu', 3, 253),
  ('sancak-altinda--emre', 'Emre', 'sancaktar', 'Sancak Altında', 4, 260),
  ('sancak-altinda--murat-bey', 'Murat Bey', 'alay komutanı', 'Sancak Altında', 3, 261),
  ('sancak-altinda--zara', 'Zara', 'Edirneli Yahudi bir öğretmen', 'Sancak Altında', 3, 262),
  ('sancak-altinda--yuzbasi-vidar', 'Yüzbaşı Vidar', 'Bulgar subayı', 'Sancak Altında', 3, 263),
  ('kurtulus-vapuru--deniz', 'Deniz', 'vapurun genç telsizcisi', 'Kurtuluş Vapuru', 5, 270),
  ('kurtulus-vapuru--eleni', 'Eleni', 'Pireli gönüllü hemşire', 'Kurtuluş Vapuru', 3, 271),
  ('kurtulus-vapuru--kaptan-cemal', 'Kaptan Cemal', 'vapurun kaptanı', 'Kurtuluş Vapuru', 3, 272),
  ('kurtulus-vapuru--nikos', 'Nikos', 'Eleni''nin küçük kardeşi', 'Kurtuluş Vapuru', 3, 273),
  ('dicle-nin-kiyisinda--kamil', 'Kâmil', 'tabip yüzbaşı', 'Dicle''nin Kıyısında', 4, 280),
  ('dicle-nin-kiyisinda--doktor-harris', 'Doktor Harris', 'kuşatılan İngiliz doktor', 'Dicle''nin Kıyısında', 3, 281),
  ('dicle-nin-kiyisinda--seyh-abbas', 'Şeyh Abbas', 'bölgenin Arap aşiret reisi', 'Dicle''nin Kıyısında', 3, 282),
  ('dicle-nin-kiyisinda--nuri', 'Nuri', 'Kâmil''in hastabakıcısı', 'Dicle''nin Kıyısında', 3, 283),
  ('zafer-safagi--yaren', 'Yaren', 'cephane taşıyan köylü kadın', 'Zafer Şafağı', 5, 290),
  ('zafer-safagi--kaya', 'Kaya', 'batarya nişancısı', 'Zafer Şafağı', 3, 291),
  ('zafer-safagi--usta-demirhan', 'Usta Demirhan', 'batarya çavuşu, eski demirci', 'Zafer Şafağı', 3, 292),
  ('zafer-safagi--doktor-aybike', 'Doktor Aybike', 'Kızılay gönüllüsü kadın hekim', 'Zafer Şafağı', 3, 293)
on conflict (id) do update set ad = excluded.ad, rol = excluded.rol, hikaye = excluded.hikaye, nadirlik = excluded.nadirlik, sira = excluded.sira;

-- ============================================================
-- KART SEVİYESİ (Güçlendir): her kart 1-20 seviye. Ücret: 20 × seviye × (nadirlik - 2) puan.
-- ============================================================
alter table public.kart_sahip add column if not exists seviye int not null default 1;
alter table public.kart_sahip drop constraint if exists kart_sahip_seviye_chk;
alter table public.kart_sahip add constraint kart_sahip_seviye_chk check (seviye between 1 and 20);

create or replace function public.kart_guclendir(p_kart text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_sev int; v_nad int; v_ucret int; v_bal bigint;
begin
  if v_uid is null then raise exception 'auth'; end if;
  select s.seviye, k.nadirlik into v_sev, v_nad
    from public.kart_sahip s join public.kartlar k on k.id = s.kart_id
   where s.user_id = v_uid and s.kart_id = p_kart for update of s;
  if not found then raise exception 'not_found'; end if;
  if v_sev >= 20 then raise exception 'max'; end if;
  v_ucret := 20 * v_sev * (v_nad - 2);
  update public.wallets set balance = balance - v_ucret
   where user_id = v_uid and balance >= v_ucret returning balance into v_bal;
  if not found then raise exception 'insufficient'; end if;
  update public.kart_sahip set seviye = seviye + 1 where user_id = v_uid and kart_id = p_kart;
  begin
    insert into public.wallet_tx (user_id, kind, amount, note) values (v_uid, 'spend', v_ucret, 'Kart güçlendirme');
  exception when others then null;
  end;
  return jsonb_build_object('seviye', v_sev + 1, 'bakiye', v_bal, 'ucret', v_ucret);
end;
$$;
revoke all on function public.kart_guclendir(text) from public, anon;
grant execute on function public.kart_guclendir(text) to authenticated;

-- ============================================================
-- KART YÜKSELİŞİ: seviye sınırı 20 + 10 × yükseliş (en fazla 6 yükseliş, Sv. 80).
-- Yükselt ücreti 150 × (yükseliş + 1) × (nadirlik - 2) puan. Supabase'e uygulandı (migration: kart_yukselis).
-- ============================================================
alter table public.kart_sahip add column if not exists yukselis int not null default 0;
alter table public.kart_sahip drop constraint if exists kart_sahip_seviye_chk;
alter table public.kart_sahip add constraint kart_sahip_seviye_chk check (seviye between 1 and 80);
alter table public.kart_sahip drop constraint if exists kart_sahip_yukselis_chk;
alter table public.kart_sahip add constraint kart_sahip_yukselis_chk check (yukselis between 0 and 6);
-- kart_guclendir artık 'cap' hatası verir (sınıra ulaşınca); kart_yukselt sınırı yükseltir.
-- Fonksiyonların tam hâli: Supabase > Database > Functions (kart_guclendir, kart_yukselt).
