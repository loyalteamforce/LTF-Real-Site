-- ============================================================
-- KEŞİF (yol haritası madde 17)
--   - Bir kartını bir yere keşfe gönderirsin; süre dolunca puanı toplarsın.
--   - Süre / ödül: 4 saat 20, 8 saat 35, 20 saat 60 puan (ECONOMY.md).
--   - Bitiş zamanını sunucu yazar (now() + süre); süre dolmadan toplama reddedilir.
--   - Yuva: 2 (Rütbe 20'de 3). Aynı kart aynı anda iki keşifte olamaz. Sahip olmadığın kart gönderilemez.
--   - Günde (04:00 Türkiye) en çok yuva sayısı kadar keşif başlatılır; iptal hakkı geri vermez.
--   - İptal: puan yok, yuva boşalır.
--   - Şans / kura yok. Puanı yalnız kesif_topla verir.
-- ============================================================

create table if not exists public.kesif_yer (
  id text primary key,
  ad text not null,
  aciklama text not null,
  x numeric not null,          -- harita resmi gelince iğne konumu (yüzde)
  y numeric not null,
  sira int not null
);
alter table public.kesif_yer enable row level security;
drop policy if exists kesif_yer_oku on public.kesif_yer;
create policy kesif_yer_oku on public.kesif_yer for select to authenticated using (true);
revoke insert, update, delete on public.kesif_yer from anon, authenticated;

insert into public.kesif_yer (id, ad, aciklama, x, y, sira) values
  ('liman',     'Liman Çarşısı',   'Gemilerin yükünü boşalttığı kalabalık çarşı. Haber ve ticaret burada döner.', 22, 64, 1),
  ('kutuphane', 'Eski Kütüphane',  'Tozlu raflarda unutulmuş kayıtlar ve yarım kalmış haritalar.',               48, 38, 2),
  ('gecit',     'Kuzey Geçidi',    'Karla kaplı dar yol. Yalnız sabırlı yolcular karşıya geçer.',                 70, 18, 3),
  ('orman',     'Gölge Ormanı',    'Güneşin zor ulaştığı sık orman. İçinde eski bir yol izi var.',                30, 30, 4),
  ('tapinak',   'Kum Tapınağı',    'Çölün ortasında yarısı gömülü taş tapınak.',                                  76, 70, 5)
on conflict (id) do update set ad = excluded.ad, aciklama = excluded.aciklama, x = excluded.x, y = excluded.y, sira = excluded.sira;

create table if not exists public.kesif (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  yer text not null references public.kesif_yer(id),
  kart_id text not null,
  saat int not null check (saat in (4, 8, 20)),
  puan int not null,
  bas timestamptz not null default now(),
  bitis timestamptz not null,
  gun date not null,
  durum text not null default 'yolda' check (durum in ('yolda', 'toplandi', 'iptal')),
  kapanis timestamptz
);
create index if not exists kesif_kullanici_durum on public.kesif (user_id, durum);
create index if not exists kesif_kullanici_gun on public.kesif (user_id, gun);
create unique index if not exists kesif_kart_tek on public.kesif (user_id, kart_id) where durum = 'yolda';
alter table public.kesif enable row level security;
drop policy if exists kesif_kendi on public.kesif;
create policy kesif_kendi on public.kesif for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.kesif from anon, authenticated;

insert into public.odul_kaynak (anahtar, en_fazla, donem, grup) values ('Keşif', 180, 'gun', null)
on conflict do nothing;

create or replace function public._kesif_yuva(u uuid)
returns int language sql stable security definer set search_path to 'public' as $$
  select case when coalesce((select seviye from hesap_seviye where user_id = u), 1) >= 20 then 3 else 2 end;
$$;
revoke all on function public._kesif_yuva(uuid) from public, anon, authenticated;

create or replace function public.kesif_durum()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); g date := _oyun_gunu();
begin
  if u is null then raise exception 'auth'; end if;
  return jsonb_build_object(
    'simdi', now(),
    'yuva', _kesif_yuva(u),
    'bugun', (select count(*) from kesif where user_id = u and gun = g),
    'aktif', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'yer', yer, 'kart_id', kart_id, 'saat', saat, 'puan', puan,
                 'bas', bas, 'bitis', bitis, 'bitti', bitis <= now()) order by bas)
               from kesif where user_id = u and durum = 'yolda'), '[]'::jsonb),
    'toplam', (select count(*) from kesif where user_id = u and durum = 'toplandi')
  );
end $$;

create or replace function public.kesif_basla(p_yer text, p_kart text, p_saat int)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); g date := _oyun_gunu(); y int; p int; b bigint; r kesif;
begin
  if u is null then raise exception 'auth'; end if;
  if p_saat not in (4, 8, 20) then return jsonb_build_object('ok', false, 'hata', 'sure'); end if;
  if not exists (select 1 from kesif_yer where id = p_yer) then return jsonb_build_object('ok', false, 'hata', 'yer'); end if;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;          -- aynı anda iki istek sıraya girer
  if not exists (select 1 from kart_sahip where user_id = u and kart_id = p_kart) then return jsonb_build_object('ok', false, 'hata', 'kart'); end if;
  if exists (select 1 from kesif where user_id = u and kart_id = p_kart and durum = 'yolda') then return jsonb_build_object('ok', false, 'hata', 'kart_yolda'); end if;
  y := _kesif_yuva(u);
  if (select count(*) from kesif where user_id = u and durum = 'yolda') >= y then return jsonb_build_object('ok', false, 'hata', 'yuva'); end if;
  if (select count(*) from kesif where user_id = u and gun = g) >= y then return jsonb_build_object('ok', false, 'hata', 'gunluk'); end if;
  p := case p_saat when 4 then 20 when 8 then 35 else 60 end;
  insert into kesif (user_id, yer, kart_id, saat, puan, bitis, gun)
    values (u, p_yer, p_kart, p_saat, p, now() + make_interval(hours => p_saat), g) returning * into r;
  return jsonb_build_object('ok', true, 'id', r.id, 'bitis', r.bitis);
end $$;

create or replace function public.kesif_topla(p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); r kesif; b bigint; ad text;
begin
  if u is null then raise exception 'auth'; end if;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;
  select * into r from kesif where id = p_id and user_id = u for update;
  if not found then return jsonb_build_object('ok', false, 'hata', 'yok'); end if;
  if r.durum <> 'yolda' then return jsonb_build_object('ok', false, 'hata', 'zaten'); end if;
  if r.bitis > now() then return jsonb_build_object('ok', false, 'hata', 'erken', 'bitis', r.bitis); end if;
  update kesif set durum = 'toplandi', kapanis = now() where id = r.id;
  select k.ad into ad from kesif_yer k where k.id = r.yer;
  update wallets set balance = balance + r.puan, updated_at = now() where user_id = u returning balance into b;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', r.puan, 'Keşif: ' || coalesce(ad, r.yer));
  return jsonb_build_object('ok', true, 'puan', r.puan, 'bakiye', b);
end $$;

create or replace function public.kesif_iptal(p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); n int;
begin
  if u is null then raise exception 'auth'; end if;
  update kesif set durum = 'iptal', kapanis = now() where id = p_id and user_id = u and durum = 'yolda';
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n = 1, 'hata', case when n = 1 then null else 'yok' end);
end $$;

revoke all on function public.kesif_durum(), public.kesif_basla(text, text, int), public.kesif_topla(bigint), public.kesif_iptal(bigint) from public, anon;
grant execute on function public.kesif_durum(), public.kesif_basla(text, text, int), public.kesif_topla(bigint), public.kesif_iptal(bigint) to authenticated;
