-- 008 · Lord of the Mysteries: Sekans ilerletme (iksir), Tingen Soruşturması
-- LotM kartlarında kopya rütbeyi kendiliğinden artırmaz; kopya "kullanılmamış" olarak birikir.
-- Sekans ilerletme = formül (tükenmez) + o yolun özü × (rütbe+1) + 2 yardımcı malzeme
--                    + 1 kullanılmamış kopya YA DA Yıldız Tozu (4★: 40, 5★: 90).
-- Başka yolun özü seçilirse sunucu reddeder ('yanlis_yol'). Görünen ad: Sekans 9 − rütbe.

create or replace function public.lotm_ilerle(p_kart text, p_oz text, p_kaynak text default 'kopya') returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); k kartlar%rowtype; s kart_sahip%rowtype; tz int; v_toz int;
begin
  if u is null then raise exception 'auth'; end if;
  if p_kaynak not in ('kopya','toz') then raise exception 'invalid'; end if;
  select * into k from kartlar where id = p_kart and seri = 'lotm';
  if not found then raise exception 'invalid'; end if;
  select * into s from kart_sahip where user_id = u and kart_id = p_kart for update;
  if not found then raise exception 'not_found'; end if;
  if s.rutbe >= 6 then raise exception 'max'; end if;
  if p_oz is distinct from ('oz-' || k.yol) then raise exception 'yanlis_yol'; end if;
  if _esya_adet(u, 'formul-' || k.yol) < 1 then raise exception 'formul'; end if;
  if p_kaynak = 'kopya' then
    if s.adet - 1 - s.rutbe < 1 then raise exception 'kopya'; end if;
  else
    tz := case when k.nadirlik = 5 then 90 else 40 end;
    update toz_bakiye set toz = toz - tz, updated_at = now() where user_id = u and toz >= tz returning toz into v_toz;
    if not found then raise exception 'insufficient'; end if;
    insert into toz_kayit (user_id, miktar, neden, kart_id) values (u, -tz, 'sekans', p_kart);
    -- tozla ilerlemede kopya sayısı da bir artar ki "kullanılmamış kopya" eksiye düşmesin
    update kart_sahip set adet = adet + 1 where user_id = u and kart_id = p_kart;
  end if;
  perform _esya_harca(u, p_oz, s.rutbe + 1, 'sekans:' || p_kart);
  perform _esya_harca(u, 'yardimci', 2, 'sekans:' || p_kart);
  update kart_sahip set rutbe = rutbe + 1 where user_id = u and kart_id = p_kart;
  insert into kart_islem (user_id, tur, kart_id, deger) values (u, 'sekans', p_kart, s.rutbe + 1);
  return jsonb_build_object('kart', p_kart, 'rutbe', s.rutbe + 1, 'sekans', 9 - (s.rutbe + 1),
    'oz', _esya_adet(u, p_oz), 'yardimci', _esya_adet(u, 'yardimci'),
    'toz', coalesce((select toz from toz_bakiye where user_id = u), 0));
end $$;

-- Tingen Soruşturması: yol sunucuda doğrulanır, her son bir kez ödül verir
create table if not exists public.tingen_kenar (
  den text not null, secim text not null, hedef text not null,
  primary key (den, secim)
);
alter table public.tingen_kenar enable row level security;

create table if not exists public.tingen_son (
  dugum text primary key, son text not null unique, odul jsonb not null
);
alter table public.tingen_son enable row level security;
drop policy if exists tingen_son_oku on public.tingen_son;
create policy tingen_son_oku on public.tingen_son for select using (true);
grant select on public.tingen_son to anon, authenticated;

create table if not exists public.tingen_kayit (
  user_id uuid not null references auth.users(id) on delete cascade,
  son text not null, created_at timestamptz not null default now(),
  primary key (user_id, son)
);
alter table public.tingen_kayit enable row level security;
drop policy if exists tingen_kayit_kendi on public.tingen_kayit;
create policy tingen_kayit_kendi on public.tingen_kayit for select using (user_id = (select auth.uid()));
grant select on public.tingen_kayit to authenticated;

create or replace function public.tingen_bitir(p_yol text[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); d text := 'bas'; x text; t tingen_son%rowtype; od jsonb := '[]'::jsonb; e jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  if p_yol is null or cardinality(p_yol) < 1 or cardinality(p_yol) > 12 then raise exception 'invalid'; end if;
  foreach x in array p_yol loop
    select hedef into d from tingen_kenar where den = d and secim = x;
    if not found then raise exception 'invalid'; end if;
  end loop;
  select * into t from tingen_son where dugum = d;
  if not found then raise exception 'invalid'; end if;
  insert into tingen_kayit (user_id, son) values (u, t.son) on conflict do nothing;
  if found then
    for e in select * from jsonb_array_elements(t.odul) loop od := od || _odul_ver(u, e, 'Tingen: ' || t.son); end loop;
  end if;
  return jsonb_build_object('son', t.son, 'yeni', jsonb_array_length(od) > 0, 'odul', od,
    'bitenler', (select jsonb_agg(son) from tingen_kayit where user_id = u));
end $$;

create or replace function public.lotm_durum() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth'; end if;
  return jsonb_build_object(
    'esya', coalesce((select jsonb_object_agg(e.esya_id, e.adet) from envanter e join esya_tanim d on d.id = e.esya_id
       where e.user_id = u and (d.tur in ('oz','formul') or d.id in ('yardimci','jeton-sis'))), '{}'::jsonb),
    'toz', coalesce((select toz from toz_bakiye where user_id = u), 0),
    'tingen', coalesce((select jsonb_agg(son) from tingen_kayit where user_id = u), '[]'::jsonb),
    'sahip', coalesce((select jsonb_object_agg(s.kart_id, jsonb_build_object('rutbe', s.rutbe, 'adet', s.adet))
        from kart_sahip s join kartlar k on k.id = s.kart_id where s.user_id = u and k.seri = 'lotm'), '{}'::jsonb));
end $$;
