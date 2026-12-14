-- ============================================================
-- PUAN GÜVENLİĞİ (taslak — SAHİBİNİN ONAYI OLMADAN UYGULANMAZ)
-- Tasarım notu: PUAN-GUVENLIGI.md
--
-- 1) wallet_earn: tutarı artık tarayıcı belirlemez.
--    - Her ödül kaynağı odul_kaynak tablosunda tanımlı (en fazla tutar + dönem).
--    - Tanımsız kaynak reddedilir ('invalid').
--    - 'gun' kaynakları günde bir, 'hafta' haftada bir, 'tek' hesap başına bir kez.
--    - 'oyun' grubundaki kaynaklar (Sınav, XO, Refleks) tekrar edilebilir ama grupça günde en fazla 60.
--    - Gün / hafta sınırı Türkiye saatiyle 04:00.
--    - Günlük toplam üst sınır (600) korunur.
--    - Fonksiyon adı ve parametreleri aynı: mevcut site kodu değişmeden çalışır.
-- 2) wallet_send: tek seferde en fazla 500, günde en fazla 3 gönderim ve toplam 1.000 puan.
--    Yönetici rolü (roles.is_admin) bu sınırlara takılmaz.
-- 3) Eski cihaz puanı tablosu lef_points: istemciden yazma kapatılır (tablo silinmez).
-- Tüm işlemler aynı kullanıcının satırını FOR UPDATE ile kilitler: paralel istekler sırayla işlenir.
-- ============================================================

begin;

create table if not exists public.odul_kaynak (
  anahtar  text primary key,
  en_fazla int  not null check (en_fazla between 1 and 250),
  donem    text not null check (donem in ('gun', 'hafta', 'tek')),
  grup     text
);
alter table public.odul_kaynak enable row level security;   -- politika yok: yalnız SECURITY DEFINER fonksiyonlar okur

insert into public.odul_kaynak (anahtar, en_fazla, donem, grup) values
  -- günlük giriş ve çark
  ('Günlük giriş', 55, 'gun', null),
  ('Çark', 100, 'gun', null),
  -- günlük görevler (gorevler.js)
  ('Sadık nöbetçi', 10, 'gun', null), ('Şansını dene', 10, 'gun', null), ('Bilgi yarışı', 10, 'gun', null),
  ('Mola zamanı', 10, 'gun', null), ('Sohbet zamanı', 10, 'gun', null),
  -- aktiflik sandıkları
  ('20 aktivite hediyesi', 10, 'gun', null), ('40 aktivite hediyesi', 10, 'gun', null), ('60 aktivite hediyesi', 20, 'gun', null),
  ('80 aktivite hediyesi', 20, 'gun', null), ('100 aktivite hediyesi', 40, 'gun', null),
  -- haftalık görevler
  ('Düzenli öğrenci', 40, 'hafta', null), ('Sınav haftası', 40, 'hafta', null), ('Oyun ustası', 40, 'hafta', null), ('Çark tutkunu', 40, 'hafta', null),
  -- meydan okumalar ve sınırlı görevler (tek sefer)
  ('Bir hafta durmadan', 60, 'tek', null), ('Yıldırım refleksi', 60, 'tek', null), ('Sohbet ustası', 60, 'tek', null),
  ('Sarsılmaz sadakat', 200, 'tek', null), ('Salona ilk adım', 40, 'tek', null), ('Kış masalları', 40, 'tek', null), ('Vitrin turu', 40, 'tek', null),
  -- etkinlik merkezi (etkinlik-merkezi.js)
  ('Işık Şöleni: Bugün siteye giriş yap', 10, 'gun', null), ('Işık Şöleni: Mağazayı ziyaret et', 10, 'gun', null),
  ('Işık Şöleni: Bugün 3 görev bitir', 30, 'gun', null), ('Işık Şöleni: Şölenin bütün görevlerini bitir', 60, 'gun', null),
  ('Uzun Yol: 1. gün', 10, 'tek', null), ('Uzun Yol: 2. gün', 15, 'tek', null), ('Uzun Yol: 3. gün', 20, 'tek', null), ('Uzun Yol: 4. gün', 25, 'tek', null), ('Uzun Yol: 5. gün', 30, 'tek', null), ('Uzun Yol: 6. gün', 40, 'tek', null), ('Uzun Yol: 7. gün', 80, 'tek', null),
  ('Sekiz Gün: 1. gün', 5, 'tek', null), ('Sekiz Gün: 2. gün', 10, 'tek', null), ('Sekiz Gün: 3. gün', 10, 'tek', null), ('Sekiz Gün: 4. gün', 15, 'tek', null), ('Sekiz Gün: 5. gün', 15, 'tek', null), ('Sekiz Gün: 6. gün', 20, 'tek', null), ('Sekiz Gün: 7. gün', 25, 'tek', null), ('Sekiz Gün: 8. gün', 60, 'tek', null),
  ('Takım ödülü: 250 puan', 10, 'hafta', null), ('Takım ödülü: 500 puan', 20, 'hafta', null), ('Takım ödülü: 1000 puan', 50, 'hafta', null),
  ('Puan dönüşümü: 1. kademe', 10, 'tek', null), ('Puan dönüşümü: 2. kademe', 30, 'tek', null), ('Puan dönüşümü: 3. kademe', 60, 'tek', null), ('Puan dönüşümü: 4. kademe', 120, 'tek', null), ('Puan dönüşümü: 5. kademe', 250, 'tek', null),
  ('Kart Vitrini: 1', 15, 'tek', null), ('Kart Vitrini: 2', 25, 'tek', null),
  -- mini oyunlar: tekrar edilebilir, grupça günde 60
  ('Sınav', 30, 'gun', 'oyun'), ('XO', 5, 'gun', 'oyun'), ('Refleks', 10, 'gun', 'oyun')
on conflict (anahtar) do update set en_fazla = excluded.en_fazla, donem = excluded.donem, grup = excluded.grup;

create index if not exists wallet_tx_kullanici_tur_zaman on public.wallet_tx (user_id, kind, created_at desc);

-- Türkiye saatiyle 04:00'te başlayan gün / hafta (Pazartesi)
create or replace function public._oyun_gun_basi() returns timestamptz
language sql stable set search_path to 'public' as $$
  select ((date_trunc('day', (now() at time zone 'Europe/Istanbul') - interval '4 hours') + interval '4 hours') at time zone 'Europe/Istanbul');
$$;
create or replace function public._oyun_hafta_basi() returns timestamptz
language sql stable set search_path to 'public' as $$
  select ((date_trunc('week', (now() at time zone 'Europe/Istanbul') - interval '4 hours') + interval '4 hours') at time zone 'Europe/Istanbul');
$$;

create or replace function public.wallet_earn(p_amount integer, p_reason text default '')
returns bigint language plpgsql security definer set search_path to 'public' as $function$
declare
  u uuid := auth.uid(); b bigint; today bigint; k public.odul_kaynak; miktar int; bas timestamptz; grup_top bigint;
begin
  if u is null then raise exception 'auth'; end if;
  select * into k from public.odul_kaynak where anahtar = p_reason;
  if not found then raise exception 'invalid'; end if;
  if p_amount is null or p_amount < 1 then raise exception 'invalid'; end if;
  miktar := least(p_amount, k.en_fazla);                       -- tarayıcı en fazla tanımlı tutarı alabilir

  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;   -- paralel istekler burada sıraya girer

  bas := case k.donem when 'gun' then _oyun_gun_basi() when 'hafta' then _oyun_hafta_basi() else '-infinity'::timestamptz end;
  if k.grup is null then
    if exists (select 1 from wallet_tx where user_id = u and kind = 'earn' and note = k.anahtar and created_at >= bas) then
      raise exception 'zaten_alindi';
    end if;
  else
    select coalesce(sum(t.amount), 0) into grup_top from wallet_tx t join odul_kaynak o on o.anahtar = t.note
      where t.user_id = u and t.kind = 'earn' and o.grup = k.grup and t.created_at >= _oyun_gun_basi();
    if grup_top >= 60 then raise exception 'limit'; end if;
    miktar := least(miktar, 60 - grup_top);
  end if;

  select coalesce(sum(amount), 0) into today from wallet_tx where user_id = u and kind = 'earn' and created_at >= _oyun_gun_basi();
  if today + miktar > 600 then raise exception 'limit'; end if;

  update wallets set balance = balance + miktar, updated_at = now() where user_id = u returning balance into b;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', miktar, k.anahtar);
  return b;
end $function$;

create or replace function public.wallet_send(p_to uuid, p_amount bigint, p_note text default '')
returns bigint language plpgsql security definer set search_path to 'public' as $function$
declare
  u uuid := auth.uid(); b bigint; n text := left(coalesce(p_note, ''), 60); yonetici boolean; adet int; toplam bigint;
begin
  if u is null then raise exception 'auth'; end if;
  if p_to is null or p_to = u then raise exception 'self'; end if;
  if p_amount is null or p_amount < 1 then raise exception 'invalid'; end if;
  if not exists (select 1 from profiles where id = p_to) then raise exception 'not_found'; end if;
  select coalesce(r.is_admin, false) into yonetici from profiles p left join roles r on r.key = p.role where p.id = u;
  yonetici := coalesce(yonetici, false);
  if not yonetici and p_amount > 500 then raise exception 'invalid'; end if;

  perform _wallet_ensure(u);
  perform _wallet_ensure(p_to);
  perform 1 from wallets where user_id in (u, p_to) order by user_id for update;   -- iki cüzdanı tutarlı sırayla kilitle

  if not yonetici then
    select count(*), coalesce(sum(amount), 0) into adet, toplam from wallet_tx
      where user_id = u and kind = 'send' and created_at >= _oyun_gun_basi();
    if adet >= 3 or toplam + p_amount > 1000 then raise exception 'limit'; end if;
  end if;

  select balance into b from wallets where user_id = u;
  if b < p_amount then raise exception 'insufficient'; end if;
  update wallets set balance = balance - p_amount, updated_at = now() where user_id = u returning balance into b;
  update wallets set balance = balance + p_amount, updated_at = now() where user_id = p_to;
  insert into wallet_tx (user_id, kind, amount, other_id, note) values (u,    'send',    p_amount, p_to, nullif(n, ''));
  insert into wallet_tx (user_id, kind, amount, other_id, note) values (p_to, 'receive', p_amount, u,    nullif(n, ''));
  return b;
end $function$;

-- eski cihaz puanı: istemci artık yazamaz (okuma politikaları olduğu gibi kalır)
revoke insert, update, delete on public.lef_points from anon, authenticated;

commit;
