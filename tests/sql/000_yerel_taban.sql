-- YEREL TEST TABANI — yalnız yerel Postgres içindir, prod'a UYGULANMAZ.
-- Supabase'in auth şeması ve rollerinin küçük bir taklidi + prod'daki ilgili tabloların yapısı (veri yok).
-- Yapı prod'dan salt-okuma sorgularıyla çıkarıldı (information_schema / pg_get_functiondef), 2026-12-18.

create extension if not exists pgcrypto;
do $$ begin
  create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin
  create role authenticated nologin; exception when duplicate_object then null; end $$;
do $$ begin
  create role service_role nologin bypassrls; exception when duplicate_object then null; end $$;

create schema if not exists auth;
create table if not exists auth.users (id uuid primary key default gen_random_uuid(), email text, created_at timestamptz default now());
create or replace function auth.uid() returns uuid language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
                  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid
$$;
grant usage on schema auth to anon, authenticated;
grant usage on schema public to anon, authenticated;
-- Supabase gibi: yeni fonksiyonlar varsayılan olarak herkese açık
alter default privileges in schema public grant execute on functions to anon, authenticated;

create table public.roles (key text primary key, is_admin boolean default false);
insert into public.roles values ('member', false), ('admin', true);
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade, username text unique, display_name text,
  role text default 'member', points bigint default 0, avatar_url text, rozet text, pf_tema text, pf_cerceve text,
  ad_karti text, vitrin text[], created_at timestamptz default now(), updated_at timestamptz default now());
alter table public.profiles enable row level security;
create policy profiles_oku on public.profiles for select using (true);
grant select on public.profiles to anon, authenticated;

create table public.wallets (user_id uuid primary key references auth.users(id) on delete cascade, balance bigint not null default 0, updated_at timestamptz default now());
create sequence public.wallet_tx_id_seq;
create table public.wallet_tx (id bigint primary key default nextval('wallet_tx_id_seq'), user_id uuid references auth.users(id) on delete cascade,
  kind text check (kind = any (array['earn','send','receive','spend','kod','posta'])), amount bigint check (amount > 0), other_id uuid, note text, created_at timestamptz default now());
create table public.kartlar (id text primary key, ad text not null, rol text, hikaye text, nadirlik int check (nadirlik = any (array[3,4,5])), sira int, aktif boolean default true, donem text);
alter table public.kartlar enable row level security;
create policy kartlar_oku on public.kartlar for select using (true);
grant select on public.kartlar to anon, authenticated;
create table public.kart_sahip (user_id uuid references auth.users(id) on delete cascade, kart_id text references public.kartlar(id) on delete cascade,
  adet int default 1, ilk timestamptz default now(), son timestamptz default now(), seviye int default 1, yukselis int default 0,
  primary key (user_id, kart_id), constraint kart_sahip_seviye_chk check (seviye between 1 and 80), constraint kart_sahip_yukselis_chk check (yukselis between 0 and 6));
alter table public.kart_sahip enable row level security;
create policy kart_sahip_oku on public.kart_sahip for select using (true);
grant select on public.kart_sahip to anon, authenticated;
create table public.kart_sans (user_id uuid primary key references auth.users(id) on delete cascade, pity5 int default 0, pity4 int default 0, toplam int default 0, pity_ss int default 0);
alter table public.kart_sans enable row level security;
create policy kart_sans_oku on public.kart_sans for select using (user_id = (select auth.uid()));
grant select on public.kart_sans to authenticated;
create table public.kart_cek_gecmis (id bigint generated always as identity primary key, user_id uuid references auth.users(id) on delete cascade, kart_id text,
  nadirlik smallint check (nadirlik between 3 and 5), created_at timestamptz default now());
alter table public.kart_cek_gecmis enable row level security;
create policy kcg_oku on public.kart_cek_gecmis for select using (user_id = (select auth.uid()));
grant select on public.kart_cek_gecmis to anon, authenticated;   -- prod ile aynı
create table public.toz_bakiye (user_id uuid primary key references auth.users(id) on delete cascade, toz int not null default 0, updated_at timestamptz default now());
create table public.toz_kayit (id bigint generated always as identity primary key, user_id uuid references auth.users(id) on delete cascade, miktar int, neden text, urun text, kart_id text, created_at timestamptz default now());
create table public.magaza_urunler (id text primary key, tur text, ad text, fiyat int, aciklama text, sira int, aktif boolean default true);
create table public.magaza_sahip (user_id uuid references auth.users(id) on delete cascade, urun_id text, created_at timestamptz default now(), primary key (user_id, urun_id));
create table public.posta (id bigint generated always as identity primary key, baslik text check (char_length(baslik) between 1 and 80), govde text default '' check (char_length(govde) <= 2000),
  gonderen text default 'LTF Yönetimi' check (char_length(gonderen) <= 40), puan int default 0 check (puan between 0 and 5000), onemli boolean default false,
  hedef uuid references auth.users(id) on delete cascade, bitis timestamptz default now() + interval '30 days', created_at timestamptz default now());
create table public.posta_durum (user_id uuid references auth.users(id) on delete cascade, posta_id bigint references public.posta(id) on delete cascade,
  okundu_at timestamptz, alindi_at timestamptz, silindi_at timestamptz, primary key (user_id, posta_id));
create table public.friendships (id uuid primary key default gen_random_uuid(), requester_id uuid, addressee_id uuid, status text default 'pending', created_at timestamptz default now(), responded_at timestamptz);
create table public.giris_kayit (user_id uuid, gun date, sira int, puan int check (puan >= 1), created_at timestamptz default now(), primary key (user_id, gun));
create table public.gunluk_gorev_alim (user_id uuid, gun date, gorev text, puan int, created_at timestamptz default now(), primary key (user_id, gun, gorev));
create table public.basarim_alim (user_id uuid, anahtar text, puan int, created_at timestamptz default now(), primary key (user_id, anahtar));
create table public.etkinlik_gorev_alim (user_id uuid, etkinlik text, gorev text, created_at timestamptz default now());
create table public.ortak_hedef_alim (user_id uuid, hafta date, kademe int, puan int, primary key (user_id, hafta, kademe));

-- prod fonksiyonları (birebir)
create or replace function public._oyun_gunu() returns date language sql stable set search_path to 'public' as $$ select ((now() at time zone 'Europe/Istanbul') - interval '4 hours')::date; $$;
create or replace function public._oyun_gun_basi() returns timestamptz language sql stable set search_path to 'public' as $$
  select ((date_trunc('day', (now() at time zone 'Europe/Istanbul') - interval '4 hours') + interval '4 hours') at time zone 'Europe/Istanbul'); $$;
create or replace function public._oyun_hafta_basi() returns timestamptz language sql stable set search_path to 'public' as $$
  select ((date_trunc('week', (now() at time zone 'Europe/Istanbul') - interval '4 hours') + interval '4 hours') at time zone 'Europe/Istanbul'); $$;
create or replace function public._toz_ay_basi() returns timestamptz language sql stable set search_path to 'public' as $$
  select (date_trunc('month', now() at time zone 'Europe/Istanbul')) at time zone 'Europe/Istanbul'; $$;
create or replace function public._toz_kopya(nad integer, adet_once integer) returns integer language sql immutable set search_path to 'public' as $$
  select case when nad = 5 then case when adet_once >= 7 then 25 else 10 end when nad = 4 then case when adet_once >= 7 then 5 else 2 end else 0 end; $$;
create or replace function public._wallet_ensure(p uuid) returns void language plpgsql security definer set search_path to 'public' as $$
begin insert into wallets (user_id, balance) values (p, 0) on conflict do nothing; end $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path to 'public' as $$
  select coalesce((select r.is_admin from public.profiles p join public.roles r on r.key = p.role where p.id = auth.uid()), false); $$;
create or replace function public.posta_gonder(p_baslik text, p_govde text, p_puan integer default 0, p_hedef uuid default null, p_gun integer default 30) returns bigint
language plpgsql security definer set search_path to 'public' as $$
declare i bigint; begin if not is_admin() then raise exception 'yetki'; end if;
  insert into posta(baslik, govde, puan, hedef, bitis) values (p_baslik, coalesce(p_govde,''), coalesce(p_puan,0), p_hedef,
    case when coalesce(p_gun,0) > 0 then now() + make_interval(days => p_gun) end) returning id into i; return i; end $$;
create or replace function public.posta_listem() returns table(id bigint, baslik text, govde text, gonderen text, puan integer, onemli boolean, bitis timestamptz, created_at timestamptz, okundu boolean, alindi boolean)
language sql stable security definer set search_path to 'public' as $$
  select p.id, p.baslik, p.govde, p.gonderen, p.puan, p.onemli, p.bitis, p.created_at, d.okundu_at is not null, d.alindi_at is not null
  from posta p left join posta_durum d on d.posta_id = p.id and d.user_id = auth.uid()
  where auth.uid() is not null and (p.hedef is null or p.hedef = auth.uid()) and d.silindi_at is null and p.created_at > now() - interval '90 days'
    and (p.bitis is null or p.bitis > now() or d.alindi_at is not null) order by p.onemli desc, p.created_at desc limit 100; $$;
create or replace function public.posta_al(p_id bigint) returns int language plpgsql security definer set search_path to 'public' as $$
begin if auth.uid() is null then raise exception 'auth'; end if; return _posta_al(auth.uid(), p_id); end $$;
create or replace function public.ad_karti_kontrol() returns trigger language plpgsql security definer set search_path to 'public' as $$ begin return new; end $$;
create trigger ad_karti_kontrol before insert or update on public.profiles for each row execute function public.ad_karti_kontrol();

-- Katalog: 120 Kronik (sahte adlar, gerçek dağılım 3★ 89 / 4★ 23 / 5★ 8) + 12 gerçek ltf-- kimliği
insert into public.kartlar (id, ad, rol, hikaye, nadirlik, sira, aktif, donem)
select 'kr--' || g, 'Kronik ' || g, 'Rol ' || g, 'Hikâye', case when g <= 8 then 5 when g <= 31 then 4 else 3 end, g, true,
       (array['Eski Mısır · MÖ 14. yy','Roma · 1. yy','Göktürk · 8. yy','Sümer · MÖ 26. yy'])[1 + g % 4]
from generate_series(1, 120) g;
insert into public.kartlar (id, ad, rol, hikaye, nadirlik, sira, aktif, donem)
select 'ltf--' || x, initcap(x), 'LTF', 'LTF', 5, 200 + row_number() over (), true, 'Sınırlı Seri'
from unnest(array['yuzuki','konoha','rin','kikyou','ruri','mamori','tsukiyo','hoshina','hanami','kagari','hakari','asahi']) x;
insert into public.magaza_urunler values ('rozet-yildiz','rozet','Yıldız rozeti',600,'',1,true),('tema-gece','tema','Gece',800,'',2,true),('cerceve-beyaz','cerceve','Beyaz',300,'',3,false);
