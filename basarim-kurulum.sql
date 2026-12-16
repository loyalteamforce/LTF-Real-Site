-- ============================================================
-- BAŞARIMLAR (yol haritası madde 12)
--   - basarim_tanim: başarım listesi (herkes okur, yalnız yönetici değiştirir)
--   - basarim_alim: kim hangi başarımın ödülünü aldı (tek sefer)
--   - İlerleme tarayıcıdan gelmez: _basarim_olc(u) sunucudaki tablolardan sayar
--     (giriş günleri, en uzun seri, görevler, rütbe, çekiliş, kartlar, arkadaş, hediye, mesaj, okuma, sınav, profil).
--   - basarim_durum(): liste + ilerleme + alındı mı.  basarim_al(anahtar) / basarim_hepsini_al(): puanı verir.
--   - Ödüller 5–50 puan, her biri bir kez (ECONOMY.md).
-- ============================================================

create table if not exists public.basarim_tanim (
  anahtar text primary key,
  kategori text not null check (kategori in ('yolculuk','koleksiyon','topluluk','okuma','profil')),
  sira int not null,
  ad text not null,
  aciklama text not null,
  olcut text not null,
  hedef int not null check (hedef > 0),
  puan int not null check (puan between 5 and 50)
);
alter table public.basarim_tanim enable row level security;
drop policy if exists basarim_tanim_oku on public.basarim_tanim;
create policy basarim_tanim_oku on public.basarim_tanim for select to authenticated using (true);
revoke insert, update, delete on public.basarim_tanim from anon, authenticated;

create table if not exists public.basarim_alim (
  user_id uuid not null references auth.users(id) on delete cascade,
  anahtar text not null references public.basarim_tanim(anahtar),
  puan int not null,
  created_at timestamptz not null default now(),
  primary key (user_id, anahtar)
);
alter table public.basarim_alim enable row level security;
drop policy if exists basarim_alim_kendi on public.basarim_alim;
create policy basarim_alim_kendi on public.basarim_alim for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.basarim_alim from anon, authenticated;

insert into public.basarim_tanim (anahtar, kategori, sira, ad, aciklama, olcut, hedef, puan) values
  ('giris-3',   'yolculuk', 1, 'İlk adımlar',        '3 gün giriş yap',                     'giris',   3,   5),
  ('giris-30',  'yolculuk', 2, 'Müdavim',            '30 gün giriş yap',                    'giris',   30,  20),
  ('giris-100', 'yolculuk', 3, 'Salonun demirbaşı',  '100 gün giriş yap',                   'giris',   100, 50),
  ('seri-7',    'yolculuk', 4, 'Kesintisiz hafta',   '7 gün üst üste giriş yap',            'seri',    7,   15),
  ('seri-30',   'yolculuk', 5, 'Demir irade',        '30 gün üst üste giriş yap',           'seri',    30,  50),
  ('gorev-10',  'yolculuk', 6, 'Görev bilinci',      '10 günlük görev tamamla',             'gorev',   10,  10),
  ('gorev-100', 'yolculuk', 7, 'Görev ustası',       '100 günlük görev tamamla',            'gorev',   100, 30),
  ('rutbe-10',  'yolculuk', 8, 'Yükselen',           'Rütbe 10''a ulaş',                    'rutbe',   10,  20),
  ('rutbe-25',  'yolculuk', 9, 'Kıdemli',            'Rütbe 25''e ulaş',                    'rutbe',   25,  40),
  ('cek-1',     'koleksiyon', 1, 'İlk çekiliş',      'İlk çekilişini yap',                  'cekilis', 1,   5),
  ('cek-50',    'koleksiyon', 2, 'Kararlı',          '50 çekiliş yap',                      'cekilis', 50,  20),
  ('cek-200',   'koleksiyon', 3, 'Sabır taşı',       '200 çekiliş yap',                     'cekilis', 200, 40),
  ('kart-10',   'koleksiyon', 4, 'Arşiv',            '10 farklı kart topla',                'kart',    10,  10),
  ('kart-30',   'koleksiyon', 5, 'Kütüphane',        '30 farklı kart topla',                'kart',    30,  30),
  ('k5-1',      'koleksiyon', 6, 'Altın ışık',       'İlk 5 yıldızlı kartını al',           'kart5',   1,   20),
  ('k5-5',      'koleksiyon', 7, 'Altın koleksiyon', '5 farklı 5 yıldızlı kart topla',      'kart5',   5,   50),
  ('svy-20',    'koleksiyon', 8, 'Eğitmen',          'Bir kartı seviye 20''ye çıkar',       'seviye',  20,  15),
  ('svy-50',    'koleksiyon', 9, 'Usta eğitmen',     'Bir kartı seviye 50''ye çıkar',       'seviye',  50,  40),
  ('ark-1',     'topluluk', 1, 'Yoldaş',             'İlk arkadaşını ekle',                 'arkadas', 1,   5),
  ('ark-10',    'topluluk', 2, 'Birlik',             '10 arkadaş edin',                     'arkadas', 10,  20),
  ('hed-1',     'topluluk', 3, 'İlk hediye',         'Bir arkadaşına hediye gönder',        'hediye',  1,   5),
  ('hed-30',    'topluluk', 4, 'Cömert',             'Arkadaşlarına 30 hediye gönder',      'hediye',  30,  25),
  ('msj-50',    'topluluk', 5, 'Söz ustası',         '50 mesaj gönder',                     'mesaj',   50,  10),
  ('bol-1',     'okuma', 1, 'Okur',                  'Bir hikâye bölümünü bitir',           'bolum',   1,   5),
  ('bol-24',    'okuma', 2, 'Kitap kurdu',           '24 hikâye bölümü bitir',              'bolum',   24,  20),
  ('bol-80',    'okuma', 3, 'Hikâye avcısı',         '80 hikâye bölümü bitir',              'bolum',   80,  40),
  ('snv-1',     'okuma', 4, 'İlk sınav',             'Bir sınavı tamamla',                  'sinav',   1,   5),
  ('snv-10',    'okuma', 5, 'Sınav kurdu',           '10 sınav tamamla',                    'sinav',   10,  25),
  ('pf-foto',   'profil', 1, 'Yüzün belli',          'Profil fotoğrafı ekle',               'foto',    1,   5),
  ('pf-bio',    'profil', 2, 'Kendini anlat',        'Biyografini yaz',                     'bio',     1,   5),
  ('pf-vitrin', 'profil', 3, 'Vitrin hazır',         'Vitrine bir kart koy',                'vitrin',  1,   5),
  ('pf-adkart', 'profil', 4, 'Ad kartı',             'Bir ad kartı tak',                    'adkart',  1,   5),
  ('pf-magaza', 'profil', 5, 'İlk alışveriş',        'Mağazadan bir ürün al',               'magaza',  1,   10)
on conflict (anahtar) do update set kategori = excluded.kategori, sira = excluded.sira, ad = excluded.ad,
  aciklama = excluded.aciklama, olcut = excluded.olcut, hedef = excluded.hedef, puan = excluded.puan;

-- ilerleme: yalnız sunucudaki kayıtlardan
create or replace function public._basarim_olc(u uuid)
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object(
    'giris',   (select count(distinct gun) from giris_kayit where user_id = u),
    'seri',    coalesce((select max(n) from (select count(*) n from (
                  select gun - (row_number() over (order by gun))::int g from (select distinct gun from giris_kayit where user_id = u) d
                ) x group by g) y), 0),
    'gorev',   (select count(*) from gunluk_gorev_alim where user_id = u),
    'rutbe',   coalesce((select seviye from hesap_seviye where user_id = u), 1),
    'cekilis', (select count(*) from kart_cek_gecmis where user_id = u),
    'kart',    (select count(*) from kart_sahip where user_id = u),
    'kart5',   (select count(*) from kart_sahip s join kartlar k on k.id = s.kart_id where s.user_id = u and k.nadirlik = 5),
    'seviye',  coalesce((select max(seviye) from kart_sahip where user_id = u), 0),
    'arkadas', (select count(*) from friendships where status = 'accepted' and (requester_id = u or addressee_id = u)),
    'hediye',  (select count(*) from arkadas_hediye where gonderen = u),
    'mesaj',   (select count(*) from messages where sender_id = u),
    'bolum',   (select count(*) from hikaye_okuma where user_id = u and bitti is not null),
    'sinav',   (select count(*) from exam_results where user_id = u and submitted_at is not null),
    'foto',    (select case when coalesce(avatar_url, '') <> '' then 1 else 0 end from profiles where id = u),
    'bio',     (select case when length(trim(coalesce(bio, ''))) > 0 then 1 else 0 end from profiles where id = u),
    'vitrin',  (select case when coalesce(cardinality(vitrin), 0) > 0 then 1 else 0 end from profiles where id = u),
    'adkart',  (select case when ad_karti is not null then 1 else 0 end from profiles where id = u),
    'magaza',  (select count(*) from magaza_sahip where user_id = u)
  );
$$;
revoke all on function public._basarim_olc(uuid) from public, anon, authenticated;

create or replace function public.basarim_durum()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); o jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  o := _basarim_olc(u);
  return coalesce((select jsonb_agg(jsonb_build_object(
      'anahtar', t.anahtar, 'kategori', t.kategori, 'ad', t.ad, 'aciklama', t.aciklama,
      'hedef', t.hedef, 'puan', t.puan, 'deger', least(coalesce((o->>t.olcut)::bigint, 0), t.hedef),
      'alindi', a.anahtar is not null) order by t.kategori, t.sira)
    from basarim_tanim t left join basarim_alim a on a.user_id = u and a.anahtar = t.anahtar), '[]'::jsonb);
end $$;

create or replace function public._basarim_ver(u uuid, p_anahtar text, o jsonb)
returns int language plpgsql security definer set search_path to 'public' as $$
declare t basarim_tanim;
begin
  select * into t from basarim_tanim where anahtar = p_anahtar;
  if not found then return -1; end if;
  if exists (select 1 from basarim_alim where user_id = u and anahtar = p_anahtar) then return -2; end if;
  if coalesce((o->>t.olcut)::bigint, 0) < t.hedef then return -3; end if;
  insert into basarim_alim (user_id, anahtar, puan) values (u, p_anahtar, t.puan);
  update wallets set balance = balance + t.puan, updated_at = now() where user_id = u;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', t.puan, 'Başarım: ' || t.ad);
  return t.puan;
end $$;
revoke all on function public._basarim_ver(uuid, text, jsonb) from public, anon, authenticated;

create or replace function public.basarim_al(p_anahtar text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); p int; b bigint;
begin
  if u is null then raise exception 'auth'; end if;
  if p_anahtar is null or length(p_anahtar) > 30 then return jsonb_build_object('ok', false, 'hata', 'invalid'); end if;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;          -- aynı anda iki istek sıraya girer
  p := _basarim_ver(u, p_anahtar, _basarim_olc(u));
  if p = -1 then return jsonb_build_object('ok', false, 'hata', 'invalid'); end if;
  if p = -2 then return jsonb_build_object('ok', false, 'hata', 'zaten'); end if;
  if p = -3 then return jsonb_build_object('ok', false, 'hata', 'kosul'); end if;
  select balance into b from wallets where user_id = u;
  return jsonb_build_object('ok', true, 'puan', p, 'bakiye', b);
end $$;

create or replace function public.basarim_hepsini_al()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); b bigint; r record; p int; top int := 0; n int := 0; o jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;
  o := _basarim_olc(u);
  for r in select anahtar from basarim_tanim t
           where not exists (select 1 from basarim_alim a where a.user_id = u and a.anahtar = t.anahtar)
           order by kategori, sira loop
    p := _basarim_ver(u, r.anahtar, o);
    if p > 0 then top := top + p; n := n + 1; end if;
  end loop;
  select balance into b from wallets where user_id = u;
  return jsonb_build_object('ok', n > 0, 'adet', n, 'puan', top, 'bakiye', b);
end $$;

revoke all on function public.basarim_durum(), public.basarim_al(text), public.basarim_hepsini_al() from public, anon;
grant execute on function public.basarim_durum(), public.basarim_al(text), public.basarim_hepsini_al() to authenticated;
