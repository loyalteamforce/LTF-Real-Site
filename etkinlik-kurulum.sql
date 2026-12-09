-- ============================================================
-- ETKİNLİK KART ÖDÜLÜ · Supabase SQL Editor'de bir kez çalıştır (tekrar çalıştırmak zararsız).
-- - etkinlik_alim: kim hangi etkinliğin kartını aldı (her etkinlik kişi başı bir kez).
-- - etkinlik_kart_al(p_etkinlik): etkinlik kartını koleksiyona ekler, kart bilgisini döndürür.
-- - Yeni etkinlik: aşağıdaki values listesine ('anahtar', 'kart_id', bitiş) satırı ekle,
--   etkinlik.js'teki ETK nesnesini de güncelle.
-- ============================================================
create table if not exists public.etkinlik_alim (
  user_id uuid not null references auth.users(id) on delete cascade,
  etkinlik text not null, kart_id text not null, alindi timestamptz not null default now(),
  primary key (user_id, etkinlik)
);
alter table public.etkinlik_alim enable row level security;
drop policy if exists etkinlik_alim_oku on public.etkinlik_alim;
create policy etkinlik_alim_oku on public.etkinlik_alim for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.etkinlik_alim from anon, authenticated;
grant select on public.etkinlik_alim to authenticated;

create or replace function public.etkinlik_kart_al(p_etkinlik text)
returns json language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_kart text; v_bitis timestamptz; v_yeni boolean; k public.kartlar;
begin
  if v_uid is null then raise exception 'oturum yok'; end if;
  select e.kart, e.bitis into v_kart, v_bitis from (values
    ('kis-2026'::text, 'ay-isiginda-soz--ela'::text, timestamptz '2027-01-01 00:00:00+03')
  ) as e(anahtar, kart, bitis) where e.anahtar = p_etkinlik;
  if v_kart is null then raise exception 'etkinlik yok'; end if;
  if now() > v_bitis then raise exception 'etkinlik bitti'; end if;
  if exists (select 1 from public.etkinlik_alim where user_id = v_uid and etkinlik = p_etkinlik) then raise exception 'zaten alindi'; end if;
  select * into k from public.kartlar where id = v_kart;
  v_yeni := not exists (select 1 from public.kart_sahip where user_id = v_uid and kart_id = v_kart);
  insert into public.kart_sahip (user_id, kart_id) values (v_uid, v_kart)
    on conflict (user_id, kart_id) do update set adet = kart_sahip.adet + 1, son = now();
  insert into public.etkinlik_alim (user_id, etkinlik, kart_id) values (v_uid, p_etkinlik, v_kart);
  return json_build_object('id', k.id, 'ad', k.ad, 'rol', k.rol, 'hikaye', k.hikaye, 'nadirlik', k.nadirlik, 'donem', k.donem, 'yeni', v_yeni);
end $$;
revoke all on function public.etkinlik_kart_al(text) from public, anon;
grant execute on function public.etkinlik_kart_al(text) to authenticated;
