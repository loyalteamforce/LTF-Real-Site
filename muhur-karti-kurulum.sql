-- =====================================================================
-- MÜHÜR KARTI (ücretsiz sezon kartı)
-- Tasarım notu:
--   * Sezon: muhur_sezon tablosu. İlk sezon "Kış Mührü" 14 Aralık 2026 – 1 Şubat 2027.
--   * Mühür XP ayrı bir sayaç değildir: sezon süresince kazanılan macera XP'si
--     (macera_xp_kayit: giriş, günlük görevler, hikâye ödülü) Mühür XP sayılır.
--     Tarayıcı XP veremez; yalnız sunucudaki ödül fonksiyonları kayıt yazar.
--   * Seviye = 1 + XP / 1000, en çok 50. Her seviyenin kesin bir ödülü var:
--       normal 20 puan · 5'in katı 60 puan · 10'un katı 40 puan + 10 Yıldız Tozu
--       50. seviye 100 puan + 30 Yıldız Tozu   (toplam 1.360 puan, 70 toz)
--   * muhur_odul_al() açılmış ve alınmamış bütün seviyeleri bir kerede verir.
--     Sezon bittikten sonra 7 gün daha alınabilir. Gerçek para yok, şans yok.
-- =====================================================================

create table if not exists muhur_sezon (
  id text primary key, ad text not null, bas timestamptz not null, bitis timestamptz not null,
  seviye_xp int not null default 1000, max_seviye int not null default 50);
create table if not exists muhur_alim (
  user_id uuid not null references auth.users(id) on delete cascade, sezon text not null references muhur_sezon(id),
  son int not null default 0, updated_at timestamptz not null default now(), primary key (user_id, sezon));
alter table muhur_sezon enable row level security;
alter table muhur_alim enable row level security;
drop policy if exists muhur_sezon_oku on muhur_sezon;
create policy muhur_sezon_oku on muhur_sezon for select to anon, authenticated using (true);
drop policy if exists muhur_alim_kendi on muhur_alim;
create policy muhur_alim_kendi on muhur_alim for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on muhur_sezon, muhur_alim from anon, authenticated;

insert into muhur_sezon (id, ad, bas, bitis) values ('s1', 'Kış Mührü', '2026-12-14 04:00+03', '2027-02-01 04:00+03')
  on conflict (id) do update set ad = excluded.ad, bas = excluded.bas, bitis = excluded.bitis;

create or replace function _muhur_odul(n int, out puan int, out toz int)
language sql immutable as $$
  select case when n = 50 then 100 when n % 10 = 0 then 40 when n % 5 = 0 then 60 else 20 end,
         case when n = 50 then 30 when n % 10 = 0 then 10 else 0 end
$$;

create or replace function _muhur_aktif() returns muhur_sezon
language sql stable security definer set search_path = public as $$
  select * from muhur_sezon where now() >= bas and now() < bitis + interval '7 days' order by bas desc limit 1
$$;

create or replace function _muhur_xp(u uuid, s muhur_sezon) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(xp), 0)::int from macera_xp_kayit where user_id = u and created_at >= s.bas and created_at < s.bitis
$$;

create or replace function muhur_durum()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); s muhur_sezon; x int; lv int; son int;
begin
  if u is null then raise exception 'auth'; end if;
  s := _muhur_aktif();
  if s.id is null then return jsonb_build_object('sezon', null); end if;
  x := _muhur_xp(u, s);
  lv := least(s.max_seviye, 1 + x / s.seviye_xp);
  son := coalesce((select a.son from muhur_alim a where a.user_id = u and a.sezon = s.id), 0);
  return jsonb_build_object('sezon', s.id, 'ad', s.ad, 'bas', s.bas, 'bitis', s.bitis, 'acik', now() < s.bitis,
    'xp', x, 'seviye', lv, 'seviye_xp', s.seviye_xp, 'max', s.max_seviye,
    'seviyede', case when lv >= s.max_seviye then s.seviye_xp else x % s.seviye_xp end, 'son', son,
    'oduller', (select jsonb_agg(jsonb_build_object('n', n, 'puan', (_muhur_odul(n)).puan, 'toz', (_muhur_odul(n)).toz) order by n)
                from generate_series(1, s.max_seviye) n));
end $$;

create or replace function muhur_odul_al()
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); s muhur_sezon; x int; lv int; son int; p int := 0; t int := 0; b bigint; tz int;
begin
  if u is null then raise exception 'auth'; end if;
  s := _muhur_aktif();
  if s.id is null then raise exception 'bitti'; end if;
  insert into muhur_alim (user_id, sezon) values (u, s.id) on conflict do nothing;
  select a.son into son from muhur_alim a where a.user_id = u and a.sezon = s.id for update;
  x := _muhur_xp(u, s);
  lv := least(s.max_seviye, 1 + x / s.seviye_xp);
  if lv <= son then raise exception 'yok'; end if;
  select sum((_muhur_odul(n)).puan), sum((_muhur_odul(n)).toz) into p, t from generate_series(son + 1, lv) n;
  update muhur_alim set son = lv, updated_at = now() where user_id = u and sezon = s.id;
  perform _wallet_ensure(u);
  update wallets set balance = balance + p, updated_at = now() where user_id = u returning balance into b;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', p, 'Mühür Kartı: seviye ' || (son + 1) || '–' || lv);
  if t > 0 then
    insert into toz_bakiye (user_id, toz) values (u, t) on conflict (user_id) do update set toz = toz_bakiye.toz + excluded.toz, updated_at = now();
    insert into toz_kayit (user_id, miktar, neden) values (u, t, 'muhur');
  end if;
  select toz into tz from toz_bakiye where user_id = u;
  return jsonb_build_object('puan', p, 'toz', t, 'bakiye', b, 'toz_bakiye', coalesce(tz, 0), 'son', lv, 'adet', lv - son);
end $$;

revoke all on function _muhur_odul(int) from public, anon, authenticated;
revoke all on function _muhur_aktif() from public, anon, authenticated;
revoke all on function _muhur_xp(uuid, muhur_sezon) from public, anon, authenticated;
revoke all on function muhur_durum() from public, anon;
revoke all on function muhur_odul_al() from public, anon;
grant execute on function muhur_durum(), muhur_odul_al() to authenticated;
