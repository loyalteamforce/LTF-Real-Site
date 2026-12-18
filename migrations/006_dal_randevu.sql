-- 006 · Date A Live: randevu sistemi (Mühür Seviyesi)
-- Her karakter için 3 randevu; her randevuda 3 seçim. Puanlar SUNUCUDA (randevu_secim).
-- Her oyun gününde Randevu Bileti 3'e tamamlanır (birikmez). Mağazadan günde en çok 2 ek bilet.
-- Mühür: 3 randevu bitti ve en iyi puanların toplamı ≥ 70 → Mühür Seviyesi (rütbe) +1,
--        randevu kaplaması, ad kartı ve "Ruh Mühürcüsü" unvanı (bir kez).

create table if not exists public.randevu_secim (
  kart_id text not null references public.kartlar(id) on delete cascade,
  no int not null check (no between 1 and 3),
  secim int not null check (secim between 1 and 3),
  puan int not null check (puan between 0 and 40),
  primary key (kart_id, no, secim)
);
alter table public.randevu_secim enable row level security;   -- puanlar istemciden gizli (politika yok)

create table if not exists public.randevu_kayit (
  user_id uuid not null references auth.users(id) on delete cascade,
  kart_id text not null references public.kartlar(id) on delete cascade,
  no int not null, en_iyi int not null default 0, deneme int not null default 0,
  son timestamptz not null default now(),
  primary key (user_id, kart_id, no)
);
alter table public.randevu_kayit enable row level security;
drop policy if exists randevu_kayit_kendi on public.randevu_kayit;
create policy randevu_kayit_kendi on public.randevu_kayit for select using (user_id = (select auth.uid()));
grant select on public.randevu_kayit to authenticated;

create table if not exists public.randevu_muhur (
  user_id uuid not null references auth.users(id) on delete cascade,
  kart_id text not null references public.kartlar(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, kart_id)
);
alter table public.randevu_muhur enable row level security;
drop policy if exists randevu_muhur_oku on public.randevu_muhur;
create policy randevu_muhur_oku on public.randevu_muhur for select using (true);
grant select on public.randevu_muhur to authenticated;

create table if not exists public.randevu_gun (
  user_id uuid not null references auth.users(id) on delete cascade,
  gun date not null,
  primary key (user_id, gun)
);
alter table public.randevu_gun enable row level security;

-- Günlük bilet tamamlama (aynı gün ikinci kez 0 iş yapar)
create or replace function public._randevu_bilet(u uuid) returns bigint
language plpgsql security definer set search_path = public as $$
declare a bigint;
begin
  insert into randevu_gun (user_id, gun) values (u, _oyun_gunu()) on conflict do nothing;
  if found then
    a := _esya_adet(u, 'randevu');
    if a < 3 then perform _esya_ver(u, 'randevu', 3 - a, 'gunluk'); end if;
  end if;
  return _esya_adet(u, 'randevu');
end $$;

create or replace function public.randevu_durum() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth'; end if;
  return jsonb_build_object(
    'bilet', _randevu_bilet(u), 'esik', 70,
    'kayit', coalesce((select jsonb_object_agg(kart_id, x) from (
        select kart_id, jsonb_object_agg(no, jsonb_build_object('en_iyi', en_iyi, 'deneme', deneme)) x
        from randevu_kayit where user_id = u group by kart_id) y), '{}'::jsonb),
    'muhur', coalesce((select jsonb_agg(kart_id) from randevu_muhur where user_id = u), '[]'::jsonb),
    'sahip', coalesce((select jsonb_object_agg(s.kart_id, jsonb_build_object('rutbe', s.rutbe, 'bag', s.bag))
        from kart_sahip s join kartlar k on k.id = s.kart_id where s.user_id = u and k.seri = 'dal'), '{}'::jsonb));
end $$;

create or replace function public.randevu_sec(p_kart text, p_no int, p_secim int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); p int; onceki int; top int; muhur boolean := false; yeni_muhur boolean := false; kap text;
begin
  if u is null then raise exception 'auth'; end if;
  perform pg_advisory_xact_lock(hashtextextended('randevu:' || u::text, 0));
  if not exists (select 1 from kart_sahip s join kartlar k on k.id = s.kart_id where s.user_id = u and s.kart_id = p_kart and k.seri = 'dal') then
    raise exception 'not_found';
  end if;
  select puan into p from randevu_secim where kart_id = p_kart and no = p_no and secim = p_secim;
  if not found then raise exception 'invalid'; end if;
  -- sıra: önceki randevu en az bir kez yapılmış olmalı
  if p_no > 1 and not exists (select 1 from randevu_kayit where user_id = u and kart_id = p_kart and no = p_no - 1) then
    raise exception 'sira';
  end if;
  perform _randevu_bilet(u);
  perform _esya_harca(u, 'randevu', 1, 'randevu:' || p_kart);
  select en_iyi into onceki from randevu_kayit where user_id = u and kart_id = p_kart and no = p_no;
  insert into randevu_kayit (user_id, kart_id, no, en_iyi, deneme) values (u, p_kart, p_no, p, 1)
    on conflict (user_id, kart_id, no) do update set en_iyi = greatest(randevu_kayit.en_iyi, excluded.en_iyi), deneme = randevu_kayit.deneme + 1, son = now();
  top := (select coalesce(sum(en_iyi), 0) from randevu_kayit where user_id = u and kart_id = p_kart);
  update kart_sahip set bag = least(100, greatest(bag, top)) where user_id = u and kart_id = p_kart;
  insert into kart_islem (user_id, tur, kart_id, deger) values (u, 'randevu', p_kart, p);
  muhur := exists (select 1 from randevu_muhur where user_id = u and kart_id = p_kart);
  if not muhur and top >= 70 and (select count(*) from randevu_kayit where user_id = u and kart_id = p_kart) = 3 then
    insert into randevu_muhur (user_id, kart_id) values (u, p_kart) on conflict do nothing;
    if found then
      yeni_muhur := true; muhur := true;
      update kart_sahip set rutbe = least(6, rutbe + 1) where user_id = u and kart_id = p_kart;
      kap := p_kart || '--randevu';
      if exists (select 1 from kart_kaplama where id = kap) then perform _odul_ver(u, jsonb_build_object('t', 'kaplama', 'id', kap), 'muhur'); end if;
      if exists (select 1 from esya_tanim where id = 'adk-' || p_kart) then perform _esya_ver(u, 'adk-' || p_kart, 1, 'muhur'); end if;
      if _esya_adet(u, 'unvan-muhurcu') = 0 then perform _esya_ver(u, 'unvan-muhurcu', 1, 'muhur'); end if;
    end if;
  end if;
  return randevu_durum() || jsonb_build_object('puan', p, 'onceki', coalesce(onceki, 0), 'toplam', top,
    'muhur', muhur, 'yeni_muhur', yeni_muhur);
end $$;
