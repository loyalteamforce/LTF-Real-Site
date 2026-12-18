-- 001 · Kart serileri + kart / sahiplik alanları
-- Var olan tablolar (kartlar, kart_sahip) GENİŞLETİLİR; hiçbir satır silinmez, taşınmaz.
-- 120 tarihî kart "Kronik" serisine, 12 ltf-- kartı "LTF Sınırlı" serisine bağlanır.
-- Sahiplik 1:1 aynı satırda kalır (adet, seviye, yükseliş aynen).

create table if not exists public.kart_seri (
  id text primary key,
  ad_tr text not null, ad_en text not null,
  tur text not null check (tur in ('kalici','sinirli','collab')),
  arka text,                         -- kart arkası görseli (assets/manifest.json id)
  tribute boolean not null default false,   -- hayran yapımı uyarısı gösterilsin mi
  sira int not null default 0
);
alter table public.kart_seri enable row level security;
drop policy if exists kart_seri_oku on public.kart_seri;
create policy kart_seri_oku on public.kart_seri for select using (true);
grant select on public.kart_seri to anon, authenticated;

insert into public.kart_seri (id, ad_tr, ad_en, tur, arka, tribute, sira) values
  ('kronik', 'Kronik', 'Chronicle', 'kalici', 'arka/kronik', false, 1),
  ('ltf', 'LTF Sınırlı', 'LTF Limited', 'sinirli', 'arka/ltf', false, 2),
  ('dal', 'Date A Live', 'Date A Live', 'collab', 'arka/dal', true, 3),
  ('lotm', 'Lord of the Mysteries', 'Lord of the Mysteries', 'collab', 'arka/lotm', true, 4)
on conflict (id) do nothing;

-- kartlar: yeni alanlar (hepsi boş bırakılabilir; eski sorgular etkilenmez)
alter table public.kartlar
  add column if not exists seri text not null default 'kronik' references public.kart_seri(id),
  add column if not exists unvan_tr text,
  add column if not exists unvan_en text,
  add column if not exists faksiyon text,
  add column if not exists yakinlik text,
  add column if not exists atk int, add column if not exists def int,
  add column if not exists hp int,  add column if not exists spd int,
  add column if not exists bio_tr text, add column if not exists bio_en text,
  add column if not exists soz_tr text, add column if not exists soz_en text,
  add column if not exists satirlar jsonb,          -- yükselişle açılan 6 hikâye satırı [{tr,en}]
  add column if not exists gorsel text,             -- manifest id (yoksa kart/<id>)
  add column if not exists yol text;                -- LotM: yol (pathway) anahtarı

do $$ begin
  alter table public.kartlar add constraint kartlar_yakinlik_chk
    check (yakinlik is null or yakinlik in ('alev','dalga','ruzgar','toprak','isik','golge','zaman'));
exception when duplicate_object then null; end $$;

update public.kartlar set seri = 'ltf' where id like 'ltf--%' and seri <> 'ltf';

-- Kronik + LTF: unvan = eski rol, faksiyon = dönem bölgesi (· öncesi), yakınlık ve değerler kimliğe göre sabit
update public.kartlar k set
  unvan_tr = coalesce(k.unvan_tr, k.rol),
  faksiyon = coalesce(k.faksiyon, case when k.seri = 'ltf' then 'LTF' else trim(split_part(coalesce(k.donem, ''), '·', 1)) end),
  yakinlik = coalesce(k.yakinlik, (array['alev','dalga','ruzgar','toprak','isik','golge','zaman'])[1 + abs(hashtext(k.id)) % 7]),
  atk = coalesce(k.atk, (array[0,0,0,520,610,700])[k.nadirlik + 1] + abs(hashtext(k.id || 'a')) % 60),
  def = coalesce(k.def, (array[0,0,0,300,360,420])[k.nadirlik + 1] + abs(hashtext(k.id || 'd')) % 45),
  hp  = coalesce(k.hp,  (array[0,0,0,9000,10400,12000])[k.nadirlik + 1] + abs(hashtext(k.id || 'h')) % 900),
  spd = coalesce(k.spd, 95 + abs(hashtext(k.id || 's')) % 16)
where k.seri in ('kronik','ltf');

-- kart_sahip: yeni ilerleme alanları
alter table public.kart_sahip
  add column if not exists rutbe int not null default 0,       -- R0–R6 (kopyalardan)
  add column if not exists kaplama text,                       -- seçili kaplama (skin)
  add column if not exists favori boolean not null default false,
  add column if not exists bag int not null default 0;         -- yakınlık / bağ puanı (0–100)

do $$ begin
  alter table public.kart_sahip add constraint kart_sahip_rutbe_chk check (rutbe between 0 and 6);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.kart_sahip add constraint kart_sahip_bag_chk check (bag between 0 and 100);
exception when duplicate_object then null; end $$;

-- Eşleme: eski "takımyıldız kristali" = adet - 1 (en çok 6). Yeni rütbe aynı değer → kimse kaybetmez.
update public.kart_sahip set rutbe = least(6, greatest(0, adet - 1)) where rutbe = 0 and adet > 1;

-- Yükseliş sınırları: 20 / 40 / 50 / 60 / 70 / 80 (eski 20 + 10·y'den her basamakta ≥)
create or replace function public._kart_sinir(y int) returns int
language sql immutable set search_path = public as
$$ select (array[20,40,50,60,70,80,80])[least(6, greatest(0, y)) + 1] $$;

-- İşlem kaydı (haftalık görevler ve geçmiş için)
create table if not exists public.kart_islem (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  tur text not null,          -- seviye / yukselis / rutbe / kaplama / sekans / randevu
  kart_id text, deger int, created_at timestamptz not null default now()
);
create index if not exists kart_islem_user_idx on public.kart_islem (user_id, created_at desc);
alter table public.kart_islem enable row level security;
drop policy if exists kart_islem_kendi on public.kart_islem;
create policy kart_islem_kendi on public.kart_islem for select using (user_id = (select auth.uid()));
grant select on public.kart_islem to authenticated;
