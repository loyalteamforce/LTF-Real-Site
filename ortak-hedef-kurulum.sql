-- ============================================================
-- ORTAK HEDEF (yol haritası madde 19)
--   - Haftalık topluluk sayacı. Hafta pazartesi 04:00 (Türkiye) başlar.
--   - Katkı puanı sunucuda, mevcut kayıtlardan hesaplanır (ayrı sayaç yok, tarayıcı bir şey yazmaz):
--       giriş günü 1, günlük görev 1, keşif toplama 2, çekiliş 1 (kişi başı haftada en çok 10).
--   - Topluluk toplamı 4 kademeyi geçtikçe ödül açılır: 60 → 10, 150 → 15, 300 → 25, 500 → 40 puan.
--   - Almak için o hafta en az 3 kendi katkın olmalı. Her kademe haftada bir kez alınır.
--   - Şans / kura yok.
-- ============================================================

create table if not exists public.ortak_hedef_alim (
  user_id uuid not null references auth.users(id) on delete cascade,
  hafta date not null,
  kademe int not null,
  puan int not null,
  created_at timestamptz not null default now(),
  primary key (user_id, hafta, kademe)
);
alter table public.ortak_hedef_alim enable row level security;
drop policy if exists ortak_hedef_kendi on public.ortak_hedef_alim;
create policy ortak_hedef_kendi on public.ortak_hedef_alim for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.ortak_hedef_alim from anon, authenticated;

-- haftalık sorgular için
create index if not exists giris_kayit_gun on public.giris_kayit (gun);
create index if not exists gunluk_gorev_alim_gun on public.gunluk_gorev_alim (gun);
create index if not exists kart_cek_gecmis_zaman on public.kart_cek_gecmis (created_at);
create index if not exists kesif_kapanis on public.kesif (kapanis) where durum = 'toplandi';

insert into public.odul_kaynak (anahtar, en_fazla, donem, grup) values ('Ortak hedef', 90, 'hafta', null)
on conflict do nothing;

create or replace function public._ortak_kademe()
returns jsonb language sql immutable set search_path to 'public' as $$
  select '[{"k":1,"hedef":60,"puan":10},{"k":2,"hedef":150,"puan":15},{"k":3,"hedef":300,"puan":25},{"k":4,"hedef":500,"puan":40}]'::jsonb;
$$;

-- kişi başı katkı satırları (bu hafta)
create or replace function public._ortak_katki(h date)
returns table (user_id uuid, giris int, gorev int, kesif int, cekilis int, toplam int)
language sql stable security definer set search_path to 'public' as $$
  with sinir as (
    select (h::timestamp + interval '4 hours') at time zone 'Europe/Istanbul' as bas,
           ((h + 7)::timestamp + interval '4 hours') at time zone 'Europe/Istanbul' as son
  ), a as (
    select g.user_id, 1 as giris, 0 as gorev, 0 as kesif, 0 as cekilis from giris_kayit g where g.gun >= h and g.gun < h + 7
    union all
    select r.user_id, 0, 1, 0, 0 from gunluk_gorev_alim r where r.gun >= h and r.gun < h + 7
    union all
    select k.user_id, 0, 0, 1, 0 from kesif k, sinir s where k.durum = 'toplandi' and k.kapanis >= s.bas and k.kapanis < s.son
    union all
    select c.user_id, 0, 0, 0, 1 from kart_cek_gecmis c, sinir s where c.created_at >= s.bas and c.created_at < s.son
  ), t as (
    select a.user_id, sum(a.giris)::int giris, sum(a.gorev)::int gorev, sum(a.kesif)::int kesif, least(sum(a.cekilis), 10)::int cekilis
    from a group by a.user_id
  )
  select t.user_id, t.giris, t.gorev, t.kesif, t.cekilis, t.giris + t.gorev + 2 * t.kesif + t.cekilis from t;
$$;

create or replace function public.ortak_hedef_durum()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); h date; toplam int; kisi int; ben record; al jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  h := date_trunc('week', _oyun_gunu())::date;
  select coalesce(sum(x.toplam), 0)::int, count(*)::int into toplam, kisi from _ortak_katki(h) x;
  select * into ben from _ortak_katki(h) x where x.user_id = u;
  select coalesce(jsonb_agg(kademe), '[]'::jsonb) into al from ortak_hedef_alim where user_id = u and hafta = h;
  return jsonb_build_object(
    'hafta', h,
    'bitis', ((h + 7)::timestamp + interval '4 hours') at time zone 'Europe/Istanbul',
    'simdi', now(),
    'toplam', toplam,
    'kisi', kisi,
    'esik', 3,
    'ben', jsonb_build_object('toplam', coalesce(ben.toplam, 0), 'giris', coalesce(ben.giris, 0), 'gorev', coalesce(ben.gorev, 0),
                              'kesif', coalesce(ben.kesif, 0), 'cekilis', coalesce(ben.cekilis, 0)),
    'kademe', (select jsonb_agg(k || jsonb_build_object('alindi', al @> to_jsonb((k->>'k')::int))) from jsonb_array_elements(_ortak_kademe()) k)
  );
end $$;

create or replace function public._ortak_ver(u uuid, h date, p_k int)
returns int language plpgsql security definer set search_path to 'public' as $$
-- dönüş: puan; -1 geçersiz, -2 zaten, -3 hedefe ulaşılmadı, -4 katkı yetersiz
declare k jsonb; toplam int; benim int; b bigint;
begin
  select x into k from jsonb_array_elements(_ortak_kademe()) x where (x->>'k')::int = p_k;
  if k is null then return -1; end if;
  if exists (select 1 from ortak_hedef_alim where user_id = u and hafta = h and kademe = p_k) then return -2; end if;
  select coalesce(sum(x.toplam), 0)::int into toplam from _ortak_katki(h) x;
  if toplam < (k->>'hedef')::int then return -3; end if;
  select coalesce(x.toplam, 0) into benim from _ortak_katki(h) x where x.user_id = u;
  if coalesce(benim, 0) < 3 then return -4; end if;
  insert into ortak_hedef_alim (user_id, hafta, kademe, puan) values (u, h, p_k, (k->>'puan')::int);
  update wallets set balance = balance + (k->>'puan')::int, updated_at = now() where user_id = u returning balance into b;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', (k->>'puan')::int, 'Ortak hedef: ' || p_k || '. kademe');
  return (k->>'puan')::int;
end $$;

create or replace function public.ortak_hedef_al(p_kademe int)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); h date; r int; b bigint;
begin
  if u is null then raise exception 'auth'; end if;
  h := date_trunc('week', _oyun_gunu())::date;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;
  r := _ortak_ver(u, h, p_kademe);
  if r < 0 then
    return jsonb_build_object('ok', false, 'hata', case r when -1 then 'gecersiz' when -2 then 'zaten' when -3 then 'hedef' else 'katki' end);
  end if;
  select balance into b from wallets where user_id = u;
  return jsonb_build_object('ok', true, 'puan', r, 'bakiye', b);
end $$;

create or replace function public.ortak_hedef_hepsini_al()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); h date; r int; t int := 0; n int := 0; b bigint; i int;
begin
  if u is null then raise exception 'auth'; end if;
  h := date_trunc('week', _oyun_gunu())::date;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;
  for i in 1..4 loop
    r := _ortak_ver(u, h, i);
    if r > 0 then t := t + r; n := n + 1; end if;
  end loop;
  select balance into b from wallets where user_id = u;
  return jsonb_build_object('ok', n > 0, 'adet', n, 'puan', t, 'bakiye', b);
end $$;

revoke all on function public._ortak_katki(date), public._ortak_ver(uuid, date, int), public._ortak_kademe() from public, anon, authenticated;
revoke all on function public.ortak_hedef_durum(), public.ortak_hedef_al(int), public.ortak_hedef_hepsini_al() from public, anon;
grant execute on function public.ortak_hedef_durum(), public.ortak_hedef_al(int), public.ortak_hedef_hepsini_al() to authenticated;
