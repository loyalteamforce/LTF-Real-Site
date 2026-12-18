-- 002 · Envanter: biletler, malzemeler, etkinlik paraları, randevu bileti, formüller, unvanlar
-- Puan (wallets) ve Yıldız Tozu (toz_bakiye) olduğu gibi kalır; burada yalnız yeni eşyalar tutulur.

create table if not exists public.esya_tanim (
  id text primary key,
  ad_tr text not null, ad_en text not null,
  acik_tr text, acik_en text,
  tur text not null check (tur in ('bilet','malzeme','etkinlik','randevu','formul','oz','unvan','ad_karti')),
  yol text,                       -- LotM yolu (öz ve formül için)
  bitis timestamptz,              -- etkinlik parası: bu andan sonra puana döner
  puan_karsilik int not null default 0,   -- bitişte 1 adet = kaç puan
  sira int not null default 0,
  gorsel text
);
alter table public.esya_tanim enable row level security;
drop policy if exists esya_tanim_oku on public.esya_tanim;
create policy esya_tanim_oku on public.esya_tanim for select using (true);
grant select on public.esya_tanim to anon, authenticated;

create table if not exists public.envanter (
  user_id uuid not null references auth.users(id) on delete cascade,
  esya_id text not null references public.esya_tanim(id),
  adet bigint not null default 0 check (adet >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, esya_id)
);
alter table public.envanter enable row level security;
drop policy if exists envanter_kendi on public.envanter;
create policy envanter_kendi on public.envanter for select using (user_id = (select auth.uid()));
grant select on public.envanter to authenticated;

create table if not exists public.esya_kayit (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  esya_id text not null, miktar bigint not null, neden text, created_at timestamptz not null default now()
);
create index if not exists esya_kayit_user_idx on public.esya_kayit (user_id, created_at desc);
alter table public.esya_kayit enable row level security;
drop policy if exists esya_kayit_kendi on public.esya_kayit;
create policy esya_kayit_kendi on public.esya_kayit for select using (user_id = (select auth.uid()));
grant select on public.esya_kayit to authenticated;

insert into public.esya_tanim (id, ad_tr, ad_en, acik_tr, acik_en, tur, sira) values
  ('bilet-seyir', 'Seyir Bileti', 'Voyage Ticket', 'Kalıcı afişte 1 çekiliş.', 'One pull on the standard banner.', 'bilet', 1),
  ('bilet-isik', 'Işık Bileti', 'Lumen Ticket', 'Sınırlı ve ortak yapım afişlerinde 1 çekiliş.', 'One pull on limited and collab banners.', 'bilet', 2),
  ('ani', 'Anı Parçası', 'Memory Shard', 'Kart seviyesi yükseltir.', 'Levels up cards.', 'malzeme', 10),
  ('tas-1', 'Mühür Kırığı', 'Seal Fragment', 'Yükseliş 1–2 malzemesi.', 'Ascension 1–2 material.', 'malzeme', 11),
  ('tas-2', 'Mühür Taşı', 'Seal Stone', 'Yükseliş 3–4 malzemesi.', 'Ascension 3–4 material.', 'malzeme', 12),
  ('tas-3', 'Parlak Mühür', 'Radiant Seal', 'Yükseliş 5–6 malzemesi.', 'Ascension 5–6 material.', 'malzeme', 13),
  ('randevu', 'Randevu Bileti', 'Date Ticket', 'Date A Live randevusu için. Her gün 3 bilete tamamlanır.', 'For Date A Live dates. Refills to 3 every day.', 'randevu', 20)
on conflict (id) do nothing;

-- Etkinlik parası süresi dolunca puana çevir (tembel: durum çağrılarında çalışır, tekrar çalışırsa 0 iş yapar)
create or replace function public._esya_sure(u uuid) returns int
language plpgsql security definer set search_path = public as $$
declare r record; t int := 0;
begin
  for r in select e.esya_id, e.adet, d.puan_karsilik, d.ad_tr from envanter e join esya_tanim d on d.id = e.esya_id
           where e.user_id = u and e.adet > 0 and d.bitis is not null and d.bitis <= now() for update of e loop
    update envanter set adet = 0, updated_at = now() where user_id = u and esya_id = r.esya_id;
    insert into esya_kayit (user_id, esya_id, miktar, neden) values (u, r.esya_id, -r.adet, 'sure_doldu');
    if r.puan_karsilik > 0 then
      perform _wallet_ensure(u);
      update wallets set balance = balance + r.adet * r.puan_karsilik, updated_at = now() where user_id = u;
      insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', r.adet * r.puan_karsilik, left('Etkinlik parası dönüşümü: ' || r.ad_tr, 60));
      t := t + r.adet * r.puan_karsilik;
    end if;
  end loop;
  return t;
end $$;

create or replace function public._esya_ver(u uuid, p_id text, n bigint, p_neden text) returns bigint
language plpgsql security definer set search_path = public as $$
declare a bigint;
begin
  if n <= 0 then return coalesce((select adet from envanter where user_id = u and esya_id = p_id), 0); end if;
  insert into envanter (user_id, esya_id, adet) values (u, p_id, n)
    on conflict (user_id, esya_id) do update set adet = envanter.adet + excluded.adet, updated_at = now()
  returning adet into a;
  insert into esya_kayit (user_id, esya_id, miktar, neden) values (u, p_id, n, p_neden);
  return a;
end $$;

create or replace function public._esya_harca(u uuid, p_id text, n bigint, p_neden text) returns bigint
language plpgsql security definer set search_path = public as $$
declare a bigint;
begin
  if n <= 0 then raise exception 'invalid'; end if;
  update envanter set adet = adet - n, updated_at = now() where user_id = u and esya_id = p_id and adet >= n returning adet into a;
  if not found then raise exception 'insufficient'; end if;
  insert into esya_kayit (user_id, esya_id, miktar, neden) values (u, p_id, -n, p_neden);
  return a;
end $$;

create or replace function public._esya_adet(u uuid, p_id text) returns bigint
language sql stable security definer set search_path = public as
$$ select coalesce((select adet from envanter where user_id = u and esya_id = p_id), 0) $$;

-- Ortak ödül verici. o = {"t":"esya","id":..,"n":..} | {"t":"puan","n":..} | {"t":"toz","n":..}
--   | {"t":"kart","id":..} | {"t":"kaplama","id":..} | {"t":"magaza","id":..}
-- Döndürdüğü jsonb, arayüzde gösterilecek özet.
create or replace function public._odul_ver(u uuid, o jsonb, p_neden text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t text := o->>'t'; n bigint := coalesce((o->>'n')::bigint, 1); k record; yeni boolean; once int;
begin
  if t = 'esya' then
    perform _esya_ver(u, o->>'id', n, p_neden);
    return jsonb_build_object('t', 'esya', 'id', o->>'id', 'n', n);
  elsif t = 'puan' then
    perform _wallet_ensure(u);
    update wallets set balance = balance + n, updated_at = now() where user_id = u;
    insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', n, left(p_neden, 60));
    return jsonb_build_object('t', 'puan', 'n', n);
  elsif t = 'toz' then
    insert into toz_bakiye (user_id, toz) values (u, n) on conflict (user_id) do update set toz = toz_bakiye.toz + excluded.toz, updated_at = now();
    insert into toz_kayit (user_id, miktar, neden) values (u, n, left(p_neden, 40));
    return jsonb_build_object('t', 'toz', 'n', n);
  elsif t = 'kart' then
    select * into k from kartlar where id = o->>'id';
    if not found then raise exception 'invalid'; end if;
    select adet into once from kart_sahip where user_id = u and kart_id = k.id;
    yeni := once is null;
    insert into kart_sahip (user_id, kart_id) values (u, k.id)
      on conflict (user_id, kart_id) do update set adet = kart_sahip.adet + 1, son = now(),
        rutbe = case when k.seri = 'lotm' then kart_sahip.rutbe else least(6, kart_sahip.rutbe + 1) end;
    return jsonb_build_object('t', 'kart', 'id', k.id, 'ad', k.ad, 'nadirlik', k.nadirlik, 'yeni', yeni);
  elsif t = 'kaplama' then
    insert into kaplama_sahip (user_id, kaplama_id) values (u, o->>'id') on conflict do nothing;
    return jsonb_build_object('t', 'kaplama', 'id', o->>'id');
  elsif t = 'magaza' then
    insert into magaza_sahip (user_id, urun_id) values (u, o->>'id') on conflict do nothing;
    return jsonb_build_object('t', 'magaza', 'id', o->>'id');
  end if;
  raise exception 'invalid';
end $$;

create or replace function public.envanter_durum() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); c int;
begin
  if u is null then raise exception 'auth'; end if;
  c := _esya_sure(u);
  return jsonb_build_object(
    'puan', coalesce((select balance from wallets where user_id = u), 0),
    'toz', coalesce((select toz from toz_bakiye where user_id = u), 0),
    'donusen', c,
    'esya', coalesce((select jsonb_object_agg(esya_id, adet) from envanter where user_id = u and adet > 0), '{}'::jsonb));
end $$;
