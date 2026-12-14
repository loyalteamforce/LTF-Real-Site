-- ============================================================
-- MACERA RÜTBESİ (hesap seviyesi) — taslak; onaydan sonra uygulanır.
--
-- - Macera XP yalnız sunucuda verilir, harcanmaz. Kaynaklar (şimdilik):
--     giriş takvimi ödülü +50, her günlük görev +100, Lefi'nin bonusu +200  (günde en fazla 650)
-- - Rütbe 1–60. n'den n+1'e geçmek için gereken XP: 150 + 50·n  (Rütbe 20 ≈ 19 gün, Rütbe 30 ≈ 40 gün)
-- - Rütbe ödülü: ulaşılan her rütbe 20 puan, her 5. rütbe 80 puan. rutbe_odul_al() bekleyenlerin hepsini bir kerede verir.
-- - XP veren fonksiyonlar (giris_al, gorev_al) aynı işlemde _macera_xp_ver çağırır: ödül alınmazsa XP de yazılmaz.
-- - Mevcut kayıtlar (bugünkü giriş ve görev alımları) bir kez XP'ye çevrilir.
-- ============================================================

begin;

create table if not exists public.hesap_seviye (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  xp         bigint not null default 0 check (xp >= 0),
  seviye     int    not null default 1 check (seviye between 1 and 60),
  odul_son   int    not null default 1,          -- ödülü alınmış en yüksek rütbe
  updated_at timestamptz not null default now()
);
alter table public.hesap_seviye enable row level security;
drop policy if exists hesap_seviye_okuma on public.hesap_seviye;
create policy hesap_seviye_okuma on public.hesap_seviye for select to authenticated using (true);   -- rütbe herkese görünür (profil, arkadaş listesi)
revoke insert, update, delete on public.hesap_seviye from anon, authenticated;

create table if not exists public.macera_xp_kayit (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  kaynak     text not null,
  xp         int  not null check (xp between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists macera_xp_kayit_kullanici on public.macera_xp_kayit (user_id, created_at desc);
alter table public.macera_xp_kayit enable row level security;
drop policy if exists macera_xp_kayit_kendi on public.macera_xp_kayit;
create policy macera_xp_kayit_kendi on public.macera_xp_kayit for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.macera_xp_kayit from anon, authenticated;

-- n'den n+1'e gereken XP
create or replace function public._rutbe_gerekli(n int) returns int
language sql immutable set search_path to 'public' as $$ select 150 + 50 * n; $$;

-- toplam XP -> rütbe
create or replace function public._rutbe_hesapla(p_xp bigint) returns int
language plpgsql immutable set search_path to 'public' as $$
declare n int := 1; kalan bigint := p_xp;
begin
  while n < 60 and kalan >= _rutbe_gerekli(n) loop kalan := kalan - _rutbe_gerekli(n); n := n + 1; end loop;
  return n;
end $$;

create or replace function public._rutbe_odul(n int) returns int
language sql immutable set search_path to 'public' as $$ select case when n % 5 = 0 then 80 else 20 end; $$;

-- yalnız diğer SECURITY DEFINER fonksiyonlar çağırır
create or replace function public._macera_xp_ver(u uuid, p_xp int, p_kaynak text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if u is null or p_xp is null or p_xp < 1 then return; end if;
  insert into macera_xp_kayit (user_id, kaynak, xp) values (u, p_kaynak, p_xp);
  insert into hesap_seviye (user_id, xp, seviye) values (u, p_xp, _rutbe_hesapla(p_xp))
  on conflict (user_id) do update set xp = hesap_seviye.xp + excluded.xp, seviye = _rutbe_hesapla(hesap_seviye.xp + excluded.xp), updated_at = now();
end $$;

create or replace function public.rutbe_durum() returns jsonb
language plpgsql stable security definer set search_path to 'public' as $function$
declare u uuid := auth.uid(); h hesap_seviye; once bigint := 0; i int;
begin
  if u is null then raise exception 'auth'; end if;
  select * into h from hesap_seviye where user_id = u;
  if not found then h.xp := 0; h.seviye := 1; h.odul_son := 1; end if;
  for i in 1 .. h.seviye - 1 loop once := once + _rutbe_gerekli(i); end loop;
  return jsonb_build_object('seviye', h.seviye, 'xp', h.xp, 'max', 60,
    'seviyede', h.xp - once, 'gerekli', case when h.seviye >= 60 then 0 else _rutbe_gerekli(h.seviye) end,
    'bekleyen', (select coalesce(jsonb_agg(jsonb_build_object('rutbe', r, 'puan', _rutbe_odul(r)) order by r), '[]'::jsonb)
                 from generate_series(h.odul_son + 1, h.seviye) r));
end $function$;

create or replace function public.rutbe_odul_al() returns jsonb
language plpgsql volatile security definer set search_path to 'public' as $function$
declare u uuid := auth.uid(); h hesap_seviye; b bigint; top int := 0; r int;
begin
  if u is null then raise exception 'auth'; end if;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;
  select * into h from hesap_seviye where user_id = u for update;
  if not found or h.odul_son >= h.seviye then raise exception 'yok'; end if;
  for r in h.odul_son + 1 .. h.seviye loop top := top + _rutbe_odul(r); end loop;
  update hesap_seviye set odul_son = h.seviye, updated_at = now() where user_id = u;
  update wallets set balance = balance + top, updated_at = now() where user_id = u returning balance into b;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', top, 'Rütbe ödülü: ' || (h.odul_son + 1) || '–' || h.seviye);
  return rutbe_durum() || jsonb_build_object('puan', top, 'bakiye', b);
end $function$;

-- giris_al: aynı, ödül verilince +50 XP
create or replace function public.giris_al() returns jsonb
language plpgsql volatile security definer set search_path to 'public' as $function$
declare
  u uuid := auth.uid(); g date := _oyun_gunu(); ay date := date_trunc('month', g)::date;
  b bigint; n int; s int; p int;
begin
  if u is null then raise exception 'auth'; end if;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;
  if exists (select 1 from giris_kayit where user_id = u and gun = g) then
    return giris_durum() || jsonb_build_object('yeni', false, 'bakiye', b);
  end if;
  select count(*) into n from giris_kayit where user_id = u and gun >= ay and gun < (ay + interval '1 month')::date;
  s := n + 1; p := _giris_odul(s);
  insert into giris_kayit (user_id, gun, sira, puan) values (u, g, s, p);
  update wallets set balance = balance + p, updated_at = now() where user_id = u returning balance into b;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', p, 'Giriş takvimi: ' || s || '. gün');
  perform _macera_xp_ver(u, 50, 'giris');
  return giris_durum() || jsonb_build_object('yeni', true, 'sira', s, 'puan', p, 'bakiye', b);
end $function$;

-- gorev_al: aynı, görev +100 XP, bonus +200 XP
create or replace function public.gorev_al(p_gorev text) returns jsonb
language plpgsql volatile security definer set search_path to 'public' as $function$
declare u uuid := auth.uid(); g date := _oyun_gunu(); b bigint; p int;
begin
  if u is null then raise exception 'auth'; end if;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;
  if p_gorev = 'bonus' then
    if (select count(*) from gunluk_gorev_alim where user_id = u and gun = g and gorev = any(_gunluk_gorevler(u, g))) < 4 then raise exception 'hazir_degil'; end if;
    p := 40;
  else
    if p_gorev is null or not (p_gorev = any(_gunluk_gorevler(u, g))) then raise exception 'invalid'; end if;
    if not _gunluk_gorev_bitti(u, p_gorev) then raise exception 'hazir_degil'; end if;
    p := 15;
  end if;
  if exists (select 1 from gunluk_gorev_alim where user_id = u and gun = g and gorev = p_gorev) then raise exception 'zaten_alindi'; end if;
  insert into gunluk_gorev_alim (user_id, gun, gorev, puan) values (u, g, p_gorev, p);
  update wallets set balance = balance + p, updated_at = now() where user_id = u returning balance into b;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', p, case when p_gorev = 'bonus' then 'Günlük görev bonusu' else 'Günlük görev: ' || p_gorev end);
  perform _macera_xp_ver(u, case when p_gorev = 'bonus' then 200 else 100 end, 'gorev:' || p_gorev);
  return gorev_durum() || jsonb_build_object('puan', p, 'bakiye', b);
end $function$;

revoke all on function public._macera_xp_ver(uuid, int, text), public._rutbe_hesapla(bigint), public._rutbe_gerekli(int), public._rutbe_odul(int),
  public.rutbe_durum(), public.rutbe_odul_al() from public, anon;
-- Supabase yeni fonksiyonlara authenticated'a da doğrudan izin verir; iç fonksiyonlardan ayrıca alınır (yoksa kullanıcı kendine XP yazabilir)
revoke all on function public._macera_xp_ver(uuid, int, text), public._rutbe_hesapla(bigint), public._rutbe_gerekli(int), public._rutbe_odul(int) from authenticated;
grant execute on function public.rutbe_durum(), public.rutbe_odul_al() to authenticated;
revoke all on function public.giris_al(), public.gorev_al(text) from public, anon;
grant execute on function public.giris_al(), public.gorev_al(text) to authenticated;

-- bugüne kadarki takvim ve görev alımları bir kez XP'ye çevrilir
select _macera_xp_ver(user_id, 50, 'giris (geçmiş)') from giris_kayit;
select _macera_xp_ver(user_id, case when gorev = 'bonus' then 200 else 100 end, 'gorev:' || gorev || ' (geçmiş)') from gunluk_gorev_alim;

commit;
