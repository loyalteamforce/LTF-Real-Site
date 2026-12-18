-- 010 · Yeni mağaza: shop_items / shop_stock / shop_rotation / shop_purchases / istek listesi
-- Tek satın alma kapısı: shop_buy(item, qty, istek, secim, alici). Atomik; aynı istek iki kez işlenmez;
-- adet sınırı satır kilidiyle korunur; dakikada en çok 20 satın alma; negatif / sıfır / 99 üstü adet reddedilir.
-- Eski magaza_sahip, toz_bakiye, wallets olduğu gibi kullanılır (kimse sahip olduğunu kaybetmez).

create table if not exists public.shop_items (
  id text primary key,
  sekme text not null check (sekme in ('one','cekilis','toz','dal','tingen','kaplama','malzeme','gunluk','paket')),
  ad_tr text not null, ad_en text not null,
  acik_tr text, acik_en text,
  para text not null,                    -- 'puan' | 'toz' | esya_tanim.id (etkinlik parası)
  fiyat int not null check (fiyat >= 0),
  eski_fiyat int,
  odul jsonb not null,                   -- _odul_ver biçiminde dizi; {"t":"kart_sec","nad":4} seçmeli kart
  sinir int,                             -- dönem başına en çok (null: sınırsız)
  donem text not null default 'yok' check (donem in ('gun','hafta','ay','tek','yok')),
  bas timestamptz, bitis timestamptz,
  aktif boolean not null default true,
  etiket text check (etiket is null or etiket in ('yeni','sinirli','indirim','populer')),
  sira int not null default 0,
  hediye boolean not null default false,
  gunluk_havuz boolean not null default false,
  gorsel text
);
alter table public.shop_items enable row level security;
drop policy if exists shop_items_oku on public.shop_items;
create policy shop_items_oku on public.shop_items for select using (true);
grant select on public.shop_items to anon, authenticated;

create table if not exists public.shop_stock (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.shop_items(id) on delete cascade,
  donem_key text not null,
  adet int not null default 0,
  primary key (user_id, item_id, donem_key)
);
alter table public.shop_stock enable row level security;
drop policy if exists shop_stock_kendi on public.shop_stock;
create policy shop_stock_kendi on public.shop_stock for select using (user_id = (select auth.uid()));
grant select on public.shop_stock to authenticated;

create table if not exists public.shop_rotation (
  gun date not null, slot int not null, item_id text not null references public.shop_items(id) on delete cascade,
  primary key (gun, slot)
);
alter table public.shop_rotation enable row level security;
drop policy if exists shop_rotation_oku on public.shop_rotation;
create policy shop_rotation_oku on public.shop_rotation for select using (true);
grant select on public.shop_rotation to anon, authenticated;

create table if not exists public.shop_purchases (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null, adet int not null, para text not null, toplam int not null,
  alici uuid references auth.users(id) on delete set null,
  istek uuid unique, sonuc jsonb,
  created_at timestamptz not null default now()
);
create index if not exists shop_purchases_user_idx on public.shop_purchases (user_id, created_at desc);
alter table public.shop_purchases enable row level security;
drop policy if exists shop_purchases_kendi on public.shop_purchases;
create policy shop_purchases_kendi on public.shop_purchases for select using (user_id = (select auth.uid()));
grant select on public.shop_purchases to authenticated;

create table if not exists public.shop_wishlist (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.shop_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table public.shop_wishlist enable row level security;
drop policy if exists shop_wishlist_kendi on public.shop_wishlist;
create policy shop_wishlist_kendi on public.shop_wishlist for select using (user_id = (select auth.uid()));
grant select on public.shop_wishlist to authenticated;

create or replace function public._shop_donem(d text) returns text
language sql stable set search_path = public as $$
  select case d when 'gun' then _oyun_gunu()::text
                when 'hafta' then (_oyun_hafta_basi() at time zone 'Europe/Istanbul')::date::text
                when 'ay' then to_char(now() at time zone 'Europe/Istanbul', 'YYYY-MM')
                when 'tek' then 'tek' else 'yok' end
$$;

-- Günlük fırsatlar: 04:00 TR'de 4 ürün, herkese aynı. İlk istekte yazılır, sonra sabit.
create or replace function public._shop_rotasyon() returns setof text
language plpgsql security definer set search_path = public as $$
declare g date := _oyun_gunu();
begin
  if not exists (select 1 from shop_rotation where gun = g) then
    insert into shop_rotation (gun, slot, item_id)
      select g, row_number() over (), id from (
        select id from shop_items where gunluk_havuz and aktif order by md5(g::text || id) limit 4) x
    on conflict do nothing;
    delete from shop_rotation where gun < g - 7;
  end if;
  return query select item_id from shop_rotation where gun = g order by slot;
end $$;

create or replace function public._shop_acik(i shop_items) returns boolean
language sql stable set search_path = public as $$
  select i.aktif and (i.bas is null or i.bas <= now()) and (i.bitis is null or i.bitis > now())
$$;

create or replace function public.shop_durum() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); rot text[];
begin
  if u is not null then perform _esya_sure(u); end if;
  rot := array(select _shop_rotasyon());
  return jsonb_build_object(
    'simdi', now(), 'gun', _oyun_gunu(),
    'yenilenme', (_oyun_gun_basi() + interval '1 day'),
    'rotasyon', to_jsonb(rot),
    'urunler', coalesce((select jsonb_agg(to_jsonb(i) || jsonb_build_object(
        'alinan', case when u is null or i.donem = 'yok' then 0 else coalesce((select adet from shop_stock s where s.user_id = u and s.item_id = i.id and s.donem_key = _shop_donem(i.donem)), 0) end,
        'sahip', case when u is null then false else exists (select 1 from jsonb_array_elements(i.odul) o where
            (o->>'t' = 'magaza' and exists (select 1 from magaza_sahip m where m.user_id = u and m.urun_id = o->>'id'))
         or (o->>'t' = 'kaplama' and exists (select 1 from kaplama_sahip m where m.user_id = u and m.kaplama_id = o->>'id'))) end)
      order by i.sekme, i.sira)
      from shop_items i where _shop_acik(i) and (not i.gunluk_havuz or i.id = any(rot) or i.sekme <> 'gunluk')), '[]'::jsonb),
    'istek', case when u is null then '[]'::jsonb else coalesce((select jsonb_agg(item_id) from shop_wishlist where user_id = u), '[]'::jsonb) end,
    'bakiye', case when u is null then '{}'::jsonb else jsonb_build_object(
        'puan', coalesce((select balance from wallets where user_id = u), 0),
        'toz', coalesce((select toz from toz_bakiye where user_id = u), 0),
        'esya', coalesce((select jsonb_object_agg(esya_id, adet) from envanter where user_id = u and adet > 0), '{}'::jsonb)) end);
end $$;

create or replace function public.shop_buy(p_item text, p_adet int default 1, p_istek uuid default null,
  p_secim text default null, p_alici uuid default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  u uuid := auth.uid(); i shop_items%rowtype; k text; al int; toplam int; bal bigint; o jsonb; e jsonb;
  ver jsonb := '[]'::jsonb; hedef uuid; kk kartlar%rowtype; eski jsonb; n int; pid bigint;
begin
  if u is null then raise exception 'auth'; end if;
  if p_adet is null or p_adet < 1 or p_adet > 99 then raise exception 'invalid'; end if;
  perform pg_advisory_xact_lock(hashtextextended('shop:' || u::text, 0));
  if p_istek is not null then
    select sonuc into eski from shop_purchases where istek = p_istek and user_id = u;
    if found then return eski || jsonb_build_object('tekrar', true); end if;
    if exists (select 1 from shop_purchases where istek = p_istek) then raise exception 'invalid'; end if;
  end if;
  if (select count(*) from shop_purchases where user_id = u and created_at > now() - interval '1 minute') >= 20 then raise exception 'yavas'; end if;
  select * into i from shop_items where id = p_item for share;
  if not found or not _shop_acik(i) then raise exception 'kapali'; end if;
  if i.gunluk_havuz and i.sekme = 'gunluk' and not (i.id = any(array(select _shop_rotasyon()))) then raise exception 'kapali'; end if;

  -- hediye: yalnız kabul edilmiş arkadaşa, hediye olabilen ürün, günde 3 hediye
  hedef := u;
  if p_alici is not null then
    if p_alici = u or not i.hediye then raise exception 'invalid'; end if;
    if not exists (select 1 from friendships where status = 'accepted'
         and ((requester_id = u and addressee_id = p_alici) or (requester_id = p_alici and addressee_id = u))) then raise exception 'arkadas'; end if;
    if (select count(*) from shop_purchases where user_id = u and alici is not null and created_at >= _oyun_gun_basi()) >= 3 then raise exception 'hediye_sinir'; end if;
    hedef := p_alici;
  end if;

  -- adet sınırı (alıcı için sayılır; hediye ederken de)
  if i.sinir is not null and i.donem <> 'yok' then
    k := _shop_donem(i.donem);
    insert into shop_stock (user_id, item_id, donem_key, adet) values (hedef, i.id, k, 0) on conflict do nothing;
    select adet into al from shop_stock where user_id = hedef and item_id = i.id and donem_key = k for update;
    if al + p_adet > i.sinir then raise exception 'sinir'; end if;
  end if;

  -- sahiplik: süs / kaplama yalnız bir kez
  for e in select * from jsonb_array_elements(i.odul) loop
    if (e->>'t' = 'magaza' and exists (select 1 from magaza_sahip where user_id = hedef and urun_id = e->>'id'))
       or (e->>'t' = 'kaplama' and exists (select 1 from kaplama_sahip where user_id = hedef and kaplama_id = e->>'id')) then
      raise exception 'owned';
    end if;
    if e->>'t' in ('magaza','kaplama') and p_adet > 1 then raise exception 'invalid'; end if;
    if e->>'t' = 'kart_sec' then
      select * into kk from kartlar where id = p_secim and aktif and nadirlik = (e->>'nad')::int and seri = 'kronik';
      if not found then raise exception 'secim'; end if;
    end if;
  end loop;

  toplam := i.fiyat * p_adet;
  if toplam > 0 then
    if i.para = 'puan' then
      perform _wallet_ensure(u);
      update wallets set balance = balance - toplam, updated_at = now() where user_id = u and balance >= toplam returning balance into bal;
      if not found then raise exception 'insufficient'; end if;
      insert into wallet_tx (user_id, kind, amount, note) values (u, 'spend', toplam, left('Mağaza: ' || i.ad_tr, 60));
    elsif i.para = 'toz' then
      update toz_bakiye set toz = toz - toplam, updated_at = now() where user_id = u and toz >= toplam;
      if not found then raise exception 'insufficient'; end if;
      insert into toz_kayit (user_id, miktar, neden, urun, kart_id) values (u, -toplam, 'magaza', i.id, p_secim);
    else
      perform _esya_sure(u);
      perform _esya_harca(u, i.para, toplam, 'magaza:' || i.id);
    end if;
  end if;

  if k is not null then update shop_stock set adet = adet + p_adet where user_id = hedef and item_id = i.id and donem_key = k; end if;

  if hedef = u then
    for n in 1..p_adet loop
      for e in select * from jsonb_array_elements(i.odul) loop
        if e->>'t' = 'kart_sec' then e := jsonb_build_object('t', 'kart', 'id', p_secim); end if;
        if e->>'t' in ('esya','puan','toz') and p_adet > 1 then
          if n = 1 then ver := ver || _odul_ver(u, e || jsonb_build_object('n', coalesce((e->>'n')::int, 1) * p_adet), 'Mağaza: ' || i.ad_tr); end if;
        else
          ver := ver || _odul_ver(u, e, 'Mağaza: ' || i.ad_tr);
        end if;
      end loop;
    end loop;
  else
    -- hediye posta ile gider (alıcı postadan alır)
    insert into posta (baslik, govde, gonderen, puan, hedef, ekler)
      values (left('Hediye: ' || i.ad_tr, 80), 'Bir arkadaşın sana mağazadan hediye gönderdi.',
              left(coalesce((select display_name from profiles where id = u), (select username from profiles where id = u), 'Arkadaşın'), 40),
              0, hedef, (select jsonb_agg(case when x->>'t' in ('esya','puan','toz') then x || jsonb_build_object('n', coalesce((x->>'n')::int, 1) * p_adet) else x end)
                         from jsonb_array_elements(i.odul) x));
    ver := jsonb_build_array(jsonb_build_object('t', 'hediye', 'alici', hedef));
  end if;

  o := jsonb_build_object('item', i.id, 'adet', p_adet, 'para', i.para, 'toplam', toplam, 'verilen', ver,
    'bakiye', jsonb_build_object('puan', coalesce((select balance from wallets where user_id = u), 0),
                                 'toz', coalesce((select toz from toz_bakiye where user_id = u), 0),
                                 'esya', coalesce((select jsonb_object_agg(esya_id, adet) from envanter where user_id = u and adet > 0), '{}'::jsonb)));
  insert into shop_purchases (user_id, item_id, adet, para, toplam, alici, istek, sonuc)
    values (u, i.id, p_adet, i.para, toplam, case when hedef <> u then hedef end, p_istek, o) returning id into pid;
  return o;
end $$;

create or replace function public.shop_istek(p_item text, p_on boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth'; end if;
  if p_on then
    if (select count(*) from shop_wishlist where user_id = u) >= 30 then raise exception 'sinir'; end if;
    insert into shop_wishlist (user_id, item_id) values (u, p_item) on conflict do nothing;
  else
    delete from shop_wishlist where user_id = u and item_id = p_item;
  end if;
  return coalesce((select jsonb_agg(item_id) from shop_wishlist where user_id = u), '[]'::jsonb);
end $$;

create or replace function public.shop_gecmis() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'item', p.item_id, 'ad_tr', i.ad_tr, 'ad_en', i.ad_en, 'adet', p.adet,
      'para', p.para, 'toplam', p.toplam, 'hediye', p.alici is not null, 'tarih', p.created_at) order by p.created_at desc), '[]'::jsonb)
  from (select * from shop_purchases where user_id = auth.uid() order by created_at desc limit 100) p left join shop_items i on i.id = p.item_id
$$;

-- Eski Yıldız Tozu mağazası çağrısı yeni kapıya yönlenir (aylık sınır tek yerde sayılır)
create or replace function public.toz_al(p_urun text, p_kart text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb; k kartlar%rowtype;
begin
  r := shop_buy('toz-' || p_urun, 1, null, p_kart, null);
  select * into k from kartlar where id = p_kart;
  return toz_durum() || jsonb_build_object('kart', jsonb_build_object('id', k.id, 'ad', k.ad, 'rol', k.rol, 'hikaye', k.hikaye, 'donem', k.donem, 'nadirlik', k.nadirlik,
    'yeni', coalesce((r->'verilen'->0->>'yeni')::boolean, false)));
end $$;

create or replace function public.toz_durum() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth'; end if;
  return jsonb_build_object(
    'toz', coalesce((select toz from toz_bakiye where user_id = u), 0),
    'urunler', jsonb_build_array(
      jsonb_build_object('id', 'kart4', 'nadirlik', 4, 'fiyat', 30, 'sinir', 5,
        'alinan', coalesce((select adet from shop_stock where user_id = u and item_id = 'toz-kart4' and donem_key = _shop_donem('ay')), 0)),
      jsonb_build_object('id', 'kart5', 'nadirlik', 5, 'fiyat', 180, 'sinir', 1,
        'alinan', coalesce((select adet from shop_stock where user_id = u and item_id = 'toz-kart5' and donem_key = _shop_donem('ay')), 0))),
    'yenilenme', (date_trunc('month', now() at time zone 'Europe/Istanbul') + interval '1 month') at time zone 'Europe/Istanbul');
end $$;

/* ---------------- ürünler ---------------- */
insert into public.shop_items (id, sekme, ad_tr, ad_en, acik_tr, acik_en, para, fiyat, eski_fiyat, odul, sinir, donem, etiket, sira, hediye, gunluk_havuz) values
  -- Çekiliş biletleri (puanla; gerçek para yok)
  ('bilet-seyir-1', 'cekilis', 'Seyir Bileti', 'Voyage Ticket', 'Kalıcı afişte 1 çekiliş.', 'One pull on the standard banner.', 'puan', 160, null, '[{"t":"esya","id":"bilet-seyir","n":1}]', null, 'yok', null, 1, true, false),
  ('bilet-isik-1', 'cekilis', 'Işık Bileti', 'Lumen Ticket', 'Sınırlı ve ortak yapım afişlerinde 1 çekiliş.', 'One pull on limited and collab banners.', 'puan', 160, null, '[{"t":"esya","id":"bilet-isik","n":1}]', null, 'yok', null, 2, true, false),
  ('bilet-isik-10', 'cekilis', '10 Işık Bileti', '10 Lumen Tickets', 'Sınırlı ve ortak yapım afişleri için.', 'For limited and collab banners.', 'puan', 1600, null, '[{"t":"esya","id":"bilet-isik","n":10}]', null, 'yok', null, 3, false, false),
  -- Yıldız Tozu takası (aylık)
  ('toz-kart4', 'toz', 'Seçmeli 4★ Kronik kartı', 'Selectable 4★ Chronicle card', 'Kronik serisinden istediğin 4★ kart.', 'Any 4★ card from the Chronicle series.', 'toz', 30, null, '[{"t":"kart_sec","nad":4}]', 5, 'ay', null, 1, false, false),
  ('toz-kart5', 'toz', 'Seçmeli 5★ Kronik kartı', 'Selectable 5★ Chronicle card', 'Kronik serisinden istediğin 5★ kart.', 'Any 5★ card from the Chronicle series.', 'toz', 180, null, '[{"t":"kart_sec","nad":5}]', 1, 'ay', null, 2, false, false),
  ('toz-seyir', 'toz', 'Seyir Bileti', 'Voyage Ticket', 'Aylık 5 adet.', '5 per month.', 'toz', 20, null, '[{"t":"esya","id":"bilet-seyir","n":1}]', 5, 'ay', null, 3, false, false),
  ('toz-isik', 'toz', 'Işık Bileti', 'Lumen Ticket', 'Aylık 5 adet.', '5 per month.', 'toz', 30, null, '[{"t":"esya","id":"bilet-isik","n":1}]', 5, 'ay', null, 4, false, false),
  ('toz-ani', 'toz', '40 Anı Parçası', '40 Memory Shards', 'Aylık 10 kez.', '10 times per month.', 'toz', 5, null, '[{"t":"esya","id":"ani","n":40}]', 10, 'ay', null, 5, false, false),
  -- Malzemeler (haftalık sınırlı, puanla)
  ('mal-ani-100', 'malzeme', '100 Anı Parçası', '100 Memory Shards', 'Kart seviyesi için.', 'For card levels.', 'puan', 120, null, '[{"t":"esya","id":"ani","n":100}]', 10, 'hafta', null, 1, true, false),
  ('mal-tas-1', 'malzeme', 'Mühür Kırığı', 'Seal Fragment', 'Yükseliş 1–2.', 'Ascension 1–2.', 'puan', 60, null, '[{"t":"esya","id":"tas-1","n":1}]', 10, 'hafta', null, 2, true, false),
  ('mal-tas-2', 'malzeme', 'Mühür Taşı', 'Seal Stone', 'Yükseliş 3–4.', 'Ascension 3–4.', 'puan', 150, null, '[{"t":"esya","id":"tas-2","n":1}]', 6, 'hafta', null, 3, true, false),
  ('mal-tas-3', 'malzeme', 'Parlak Mühür', 'Radiant Seal', 'Yükseliş 5–6.', 'Ascension 5–6.', 'puan', 320, null, '[{"t":"esya","id":"tas-3","n":1}]', 3, 'hafta', null, 4, true, false),
  ('mal-randevu', 'malzeme', 'Ek Randevu Bileti', 'Extra Date Ticket', 'Günde en çok 2.', 'Up to 2 per day.', 'puan', 80, null, '[{"t":"esya","id":"randevu","n":1}]', 2, 'gun', null, 5, false, false),
  -- Günlük fırsatlar havuzu (her gün 4'ü seçilir; her biri günde 1)
  ('gun-ani', 'gunluk', '60 Anı Parçası', '60 Memory Shards', 'Bugüne özel.', 'Today only.', 'puan', 40, 70, '[{"t":"esya","id":"ani","n":60}]', 1, 'gun', 'indirim', 1, false, true),
  ('gun-tas1', 'gunluk', '2 Mühür Kırığı', '2 Seal Fragments', 'Bugüne özel.', 'Today only.', 'puan', 80, 120, '[{"t":"esya","id":"tas-1","n":2}]', 1, 'gun', 'indirim', 2, false, true),
  ('gun-tas2', 'gunluk', 'Mühür Taşı', 'Seal Stone', 'Bugüne özel.', 'Today only.', 'puan', 110, 150, '[{"t":"esya","id":"tas-2","n":1}]', 1, 'gun', 'indirim', 3, false, true),
  ('gun-seyir', 'gunluk', 'Seyir Bileti', 'Voyage Ticket', 'Bugüne özel.', 'Today only.', 'puan', 130, 160, '[{"t":"esya","id":"bilet-seyir","n":1}]', 1, 'gun', 'indirim', 4, false, true),
  ('gun-isik', 'gunluk', 'Işık Bileti', 'Lumen Ticket', 'Bugüne özel.', 'Today only.', 'puan', 140, 160, '[{"t":"esya","id":"bilet-isik","n":1}]', 1, 'gun', 'indirim', 5, false, true),
  ('gun-yardimci', 'gunluk', '2 Yardımcı Malzeme', '2 Auxiliary Ingredients', 'Bugüne özel.', 'Today only.', 'puan', 50, 80, '[{"t":"esya","id":"yardimci","n":2}]', 1, 'gun', 'indirim', 6, false, true),
  ('gun-bedava', 'gunluk', 'Günün hediyesi', 'Daily gift', '20 Anı Parçası, ücretsiz.', '20 Memory Shards, free.', 'puan', 0, null, '[{"t":"esya","id":"ani","n":20}]', 1, 'gun', null, 0, false, false),
  -- Paketler
  ('paket-baslangic', 'paket', 'Yolcu Paketi', 'Traveler Bundle', '5 Işık Bileti + 200 Anı Parçası + 2 Mühür Taşı. Hesap başına bir kez.', '5 Lumen Tickets + 200 Memory Shards + 2 Seal Stones. Once per account.', 'puan', 900, 1240,
     '[{"t":"esya","id":"bilet-isik","n":5},{"t":"esya","id":"ani","n":200},{"t":"esya","id":"tas-2","n":2}]', 1, 'tek', 'populer', 1, false, false),
  ('paket-hafta', 'paket', 'Haftalık Malzeme Paketi', 'Weekly Material Bundle', '150 Anı + 2 Mühür Kırığı + 1 Mühür Taşı.', '150 Shards + 2 Fragments + 1 Seal Stone.', 'puan', 260, 390,
     '[{"t":"esya","id":"ani","n":150},{"t":"esya","id":"tas-1","n":2},{"t":"esya","id":"tas-2","n":1}]', 1, 'hafta', 'indirim', 2, false, false)
on conflict (id) do nothing;

-- Günlük bedava hediye her gün görünür (rotasyona girmez)
update public.shop_items set gunluk_havuz = false where id = 'gun-bedava';

-- Eski mağaza süsleri: aynı fiyat, aynı sahiplik tablosu (magaza_sahip)
insert into public.shop_items (id, sekme, ad_tr, ad_en, para, fiyat, odul, sinir, donem, sira, aktif)
select 'eski-' || m.id, 'kaplama', m.ad, m.ad, 'puan', m.fiyat, jsonb_build_array(jsonb_build_object('t', 'magaza', 'id', m.id)), 1, 'tek', 100 + m.sira, m.aktif
from public.magaza_urunler m where m.tur in ('rozet','tema','pcer')
on conflict (id) do nothing;

-- Bu ayki eski Yıldız Tozu alımları yeni sınıra sayılır (aynı ay iki kez almak olmasın)
insert into public.shop_stock (user_id, item_id, donem_key, adet)
select user_id, 'toz-' || urun, to_char(now() at time zone 'Europe/Istanbul', 'YYYY-MM'), count(*)
from public.toz_kayit where urun in ('kart4','kart5') and created_at >= _toz_ay_basi() group by user_id, urun
on conflict (user_id, item_id, donem_key) do update set adet = greatest(shop_stock.adet, excluded.adet);
