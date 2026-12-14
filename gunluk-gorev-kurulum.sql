-- ============================================================
-- GÜNLÜK GÖREVLER (sunucuda) — taslak; onaydan sonra uygulanır.
--
-- - Her oyuncuya her oyun günü (TR 04:00) 4 görev: "Giriş takvimi ödülünü al" her gün sabit,
--   kalan 3'ü havuzdan (çark, sınav, mini oyun, mesaj) oyuncuya ve güne göre sabit sırayla seçilir.
-- - Görevin bitip bitmediğine sunucu kendi kayıtlarından bakar (tarayıcı "bitti" diyemez):
--     giris  -> giris_kayit'ta bugünün satırı
--     cark   -> wallet_tx'te bugün 'Çark' kazancı
--     sinav  -> wallet_tx'te bugün 'Sınav' kazancı
--     oyun   -> wallet_tx'te bugün 'XO' ya da 'Refleks' kazancı
--     mesaj  -> messages'ta bugün gönderilmiş mesaj
-- - Her görev 15 puan; 4'ü de alınınca Lefi'nin bonusu 40 puan. Günde en fazla 100 puan.
-- - Aynı ödül ikinci kez alınamaz (birincil anahtar + cüzdan satırı FOR UPDATE).
-- - Eski tarayıcı tarafı günlük görev ve aktiflik sandığı ödülleri odul_kaynak'tan kalkar
--   (ayrı adımda, yeni istemci yayına girdikten sonra).
-- ============================================================

begin;

create table if not exists public.gunluk_gorev_alim (
  user_id    uuid not null references auth.users(id) on delete cascade,
  gun        date not null,
  gorev      text not null check (gorev in ('giris', 'cark', 'sinav', 'oyun', 'mesaj', 'bonus')),
  puan       int  not null check (puan between 1 and 100),
  created_at timestamptz not null default now(),
  primary key (user_id, gun, gorev)
);
alter table public.gunluk_gorev_alim enable row level security;
drop policy if exists gunluk_gorev_alim_kendi on public.gunluk_gorev_alim;
create policy gunluk_gorev_alim_kendi on public.gunluk_gorev_alim for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.gunluk_gorev_alim from anon, authenticated;

create index if not exists messages_gonderen_zaman on public.messages (sender_id, created_at desc);

-- Bugünün 4 görevi (oyuncu + gün için hep aynı)
create or replace function public._gunluk_gorevler(u uuid, g date) returns text[]
language sql stable set search_path to 'public' as $$
  select array['giris'] || array(select x from unnest(array['cark', 'sinav', 'oyun', 'mesaj']) x order by md5(u::text || g::text || x) limit 3);
$$;

-- Görev bugün yapıldı mı (yalnız sunucu kayıtlarına bakar)
create or replace function public._gunluk_gorev_bitti(u uuid, p text) returns boolean
language sql stable set search_path to 'public' as $$
  select case p
    when 'giris' then exists (select 1 from giris_kayit where user_id = u and gun = _oyun_gunu())
    when 'cark'  then exists (select 1 from wallet_tx where user_id = u and kind = 'earn' and note = 'Çark' and created_at >= _oyun_gun_basi())
    when 'sinav' then exists (select 1 from wallet_tx where user_id = u and kind = 'earn' and note = 'Sınav' and created_at >= _oyun_gun_basi())
    when 'oyun'  then exists (select 1 from wallet_tx where user_id = u and kind = 'earn' and note in ('XO', 'Refleks') and created_at >= _oyun_gun_basi())
    when 'mesaj' then exists (select 1 from messages where sender_id = u and created_at >= _oyun_gun_basi())
    else false end;
$$;

create or replace function public.gorev_durum() returns jsonb
language plpgsql stable security definer set search_path to 'public' as $function$
declare u uuid := auth.uid(); g date := _oyun_gunu(); liste text[]; alinan text[]; dizi jsonb := '[]'::jsonb; x text;
begin
  if u is null then raise exception 'auth'; end if;
  liste := _gunluk_gorevler(u, g);
  select coalesce(array_agg(gorev), '{}') into alinan from gunluk_gorev_alim where user_id = u and gun = g;
  foreach x in array liste loop
    dizi := dizi || jsonb_build_object('id', x, 'puan', 15, 'bitti', _gunluk_gorev_bitti(u, x), 'alindi', x = any(alinan));
  end loop;
  return jsonb_build_object('gun', g, 'gorevler', dizi,
    'bonus', jsonb_build_object('puan', 40, 'alindi', 'bonus' = any(alinan),
      'hazir', (select count(*) from unnest(liste) y where y = any(alinan)) = 4),
    'yenilenme', ((g + 1)::timestamp + interval '4 hours') at time zone 'Europe/Istanbul');
end $function$;

create or replace function public.gorev_al(p_gorev text) returns jsonb
language plpgsql volatile security definer set search_path to 'public' as $function$
declare u uuid := auth.uid(); g date := _oyun_gunu(); b bigint; p int;
begin
  if u is null then raise exception 'auth'; end if;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;   -- paralel istekler sıraya girer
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
  return gorev_durum() || jsonb_build_object('puan', p, 'bakiye', b);
end $function$;

revoke all on function public.gorev_durum(), public.gorev_al(text), public._gunluk_gorevler(uuid, date), public._gunluk_gorev_bitti(uuid, text) from public, anon;
grant execute on function public.gorev_durum(), public.gorev_al(text) to authenticated;

commit;

-- ---- 2. adım: yeni istemci yayına girdikten sonra ----
-- delete from public.odul_kaynak where anahtar in ('Sadık nöbetçi', 'Şansını dene', 'Bilgi yarışı', 'Mola zamanı', 'Sohbet zamanı',
--   '20 aktivite hediyesi', '40 aktivite hediyesi', '60 aktivite hediyesi', '80 aktivite hediyesi', '100 aktivite hediyesi');
