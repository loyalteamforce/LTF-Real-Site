-- 004 · Kart ilerlemesi: seviye (Anı Parçası ya da puan), yükseliş (malzeme), kaplama, favori, set bonusu
-- Eski kart_guclendir / kart_yukselt çağrıları çalışmaya devam eder (yeni sınırlarla).

create table if not exists public.kart_kaplama (
  id text primary key,
  kart_id text not null references public.kartlar(id) on delete cascade,
  ad_tr text not null, ad_en text not null,
  kaynak text not null default 'dukkan' check (kaynak in ('dukkan','randevu','etkinlik','afis')),
  gorsel text, sira int not null default 0
);
alter table public.kart_kaplama enable row level security;
drop policy if exists kart_kaplama_oku on public.kart_kaplama;
create policy kart_kaplama_oku on public.kart_kaplama for select using (true);
grant select on public.kart_kaplama to anon, authenticated;

create table if not exists public.kaplama_sahip (
  user_id uuid not null references auth.users(id) on delete cascade,
  kaplama_id text not null references public.kart_kaplama(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, kaplama_id)
);
alter table public.kaplama_sahip enable row level security;
drop policy if exists kaplama_sahip_oku on public.kaplama_sahip;
create policy kaplama_sahip_oku on public.kaplama_sahip for select using (true);
grant select on public.kaplama_sahip to authenticated;

-- Seviye bedeli: Anı Parçası = seviye × (nadirlik − 2); puanla eskisi gibi 5 × seviye × (nadirlik − 2)
create or replace function public.kart_seviye(p_kart text, p_adet int default 1, p_odeme text default 'ani')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); sv int; yk int; nad int; cap int; i int; c int; top int := 0; bal bigint; ani bigint;
begin
  if u is null then raise exception 'auth'; end if;
  if p_adet is null or p_adet < 1 or p_adet > 80 then raise exception 'invalid'; end if;
  if p_odeme not in ('ani','puan') then raise exception 'invalid'; end if;
  select s.seviye, s.yukselis, k.nadirlik into sv, yk, nad
    from kart_sahip s join kartlar k on k.id = s.kart_id where s.user_id = u and s.kart_id = p_kart for update of s;
  if not found then raise exception 'not_found'; end if;
  cap := _kart_sinir(yk);
  if sv >= cap then raise exception 'cap'; end if;
  for i in 0 .. least(p_adet, cap - sv) - 1 loop
    top := top + (sv + i) * (nad - 2) * case when p_odeme = 'puan' then 5 else 1 end;
  end loop;
  c := least(p_adet, cap - sv);
  if p_odeme = 'ani' then
    ani := _esya_harca(u, 'ani', top, 'seviye:' || p_kart);
  else
    perform _wallet_ensure(u);
    update wallets set balance = balance - top, updated_at = now() where user_id = u and balance >= top returning balance into bal;
    if not found then raise exception 'insufficient'; end if;
    insert into wallet_tx (user_id, kind, amount, note) values (u, 'spend', top, 'Kart güçlendirme');
  end if;
  update kart_sahip set seviye = seviye + c, bag = least(100, bag + c) where user_id = u and kart_id = p_kart;
  insert into kart_islem (user_id, tur, kart_id, deger) values (u, 'seviye', p_kart, sv + c);
  return jsonb_build_object('seviye', sv + c, 'yukselis', yk, 'sinir', cap, 'ucret', top, 'odeme', p_odeme,
    'ani', _esya_adet(u, 'ani'), 'bakiye', coalesce(bal, (select balance from wallets where user_id = u)));
end $$;

-- Yükseliş malzemesi: 1–2 Mühür Kırığı, 3–4 Mühür Taşı, 5–6 Parlak Mühür; adet = 2·(n−2)+basamak; artı puan
create or replace function public._yukselis_bedel(nad int, yk int) returns jsonb
language sql immutable set search_path = public as $$
  select jsonb_build_object(
    'esya', case when yk < 2 then 'tas-1' when yk < 4 then 'tas-2' else 'tas-3' end,
    'adet', 2 * (nad - 2) + (yk % 2),
    'puan', 75 * (yk + 1) * (nad - 2))
$$;

create or replace function public.kart_yuksel(p_kart text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); sv int; yk int; nad int; b jsonb; bal bigint;
begin
  if u is null then raise exception 'auth'; end if;
  select s.seviye, s.yukselis, k.nadirlik into sv, yk, nad
    from kart_sahip s join kartlar k on k.id = s.kart_id where s.user_id = u and s.kart_id = p_kart for update of s;
  if not found then raise exception 'not_found'; end if;
  if yk >= 6 then raise exception 'max'; end if;
  if sv < _kart_sinir(yk) then raise exception 'not_cap'; end if;
  b := _yukselis_bedel(nad, yk);
  perform _esya_harca(u, b->>'esya', (b->>'adet')::int, 'yukselis:' || p_kart);
  perform _wallet_ensure(u);
  update wallets set balance = balance - (b->>'puan')::int, updated_at = now() where user_id = u and balance >= (b->>'puan')::int returning balance into bal;
  if not found then raise exception 'insufficient'; end if;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'spend', (b->>'puan')::int, 'Kart yükseltme');
  update kart_sahip set yukselis = yukselis + 1, bag = least(100, bag + 5) where user_id = u and kart_id = p_kart;
  insert into kart_islem (user_id, tur, kart_id, deger) values (u, 'yukselis', p_kart, yk + 1);
  return jsonb_build_object('seviye', sv, 'yukselis', yk + 1, 'sinir', _kart_sinir(yk + 1), 'bakiye', bal, 'bedel', b);
end $$;

-- Eski çağrılar: aynı adlar, yeni sınırlar
create or replace function public.kart_guclendir(p_kart text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  r := kart_seviye(p_kart, 1, 'puan');
  return jsonb_build_object('seviye', r->'seviye', 'yukselis', r->'yukselis', 'bakiye', r->'bakiye', 'ucret', r->'ucret');
end $$;

create or replace function public.kart_yukselt(p_kart text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  return kart_yuksel(p_kart);
end $$;

create or replace function public.kart_kaplama_sec(p_kart text, p_kaplama text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth'; end if;
  if not exists (select 1 from kart_sahip where user_id = u and kart_id = p_kart) then raise exception 'not_found'; end if;
  if p_kaplama is not null and not exists (
      select 1 from kaplama_sahip s join kart_kaplama k on k.id = s.kaplama_id
      where s.user_id = u and s.kaplama_id = p_kaplama and k.kart_id = p_kart) then
    raise exception 'owned_required';
  end if;
  update kart_sahip set kaplama = p_kaplama where user_id = u and kart_id = p_kart;
  insert into kart_islem (user_id, tur, kart_id) values (u, 'kaplama', p_kart);
  return jsonb_build_object('kart', p_kart, 'kaplama', p_kaplama);
end $$;

create or replace function public.kart_favori(p_kart text, p_on boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth'; end if;
  update kart_sahip set favori = coalesce(p_on, false) where user_id = u and kart_id = p_kart;
  if not found then raise exception 'not_found'; end if;
  return jsonb_build_object('kart', p_kart, 'favori', coalesce(p_on, false));
end $$;

-- Koleksiyon özeti (kendi ya da başkasının): sahiplik + ilerleme + tamamlanma + set bonusu
create or replace function public.kart_koleksiyon(p_user uuid default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := coalesce(p_user, auth.uid());
begin
  if u is null then raise exception 'auth'; end if;
  return jsonb_build_object(
    'sahip', coalesce((select jsonb_object_agg(s.kart_id, jsonb_build_object('adet', s.adet, 'seviye', s.seviye, 'yukselis', s.yukselis,
        'rutbe', s.rutbe, 'kaplama', s.kaplama, 'favori', s.favori, 'bag', s.bag, 'ilk', s.ilk))
      from kart_sahip s where s.user_id = u), '{}'::jsonb),
    'kaplama', coalesce((select jsonb_agg(kaplama_id) from kaplama_sahip where user_id = u), '[]'::jsonb),
    'seri', coalesce((select jsonb_object_agg(seri, jsonb_build_object('toplam', t, 'sahip', o))
      from (select k.seri, count(*) t, count(s.kart_id) o from kartlar k left join kart_sahip s on s.kart_id = k.id and s.user_id = u
            where k.aktif group by k.seri) x), '{}'::jsonb),
    -- set bonusu: aynı faksiyondan 2 kart → +%5, 4 kart → +%12 (yalnız gösterim değerleri)
    'set', coalesce((select jsonb_object_agg(faksiyon, case when c >= 4 then 12 when c >= 2 then 5 else 0 end)
      from (select k.faksiyon, count(*) c from kart_sahip s join kartlar k on k.id = s.kart_id
            where s.user_id = u and k.faksiyon is not null group by k.faksiyon) y where c >= 2), '{}'::jsonb));
end $$;
