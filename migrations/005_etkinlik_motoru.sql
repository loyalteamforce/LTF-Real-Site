-- 005 · Genel etkinlik motoru: günlük / haftalık görevler, ortak hedef kademeleri, etkinlik parası
-- "Uzay Sarsıntısı Alarmı" (DAL) ve "Gri Sisin Üstünde" Tarot toplantısı (LotM) bunu kullanır.
-- İlerleme yalnız sunucu kayıtlarından sayılır (giriş, çekiliş, randevu, kart işlemi, Tingen).

create table if not exists public.etk (
  id text primary key,
  ad_tr text not null, ad_en text not null,
  alt_tr text, alt_en text,
  seri text references public.kart_seri(id),
  para text references public.esya_tanim(id),     -- etkinlik parası
  bas timestamptz not null, bitis timestamptz not null,
  sira int not null default 0
);
alter table public.etk enable row level security;
drop policy if exists etk_oku on public.etk;
create policy etk_oku on public.etk for select using (true);
grant select on public.etk to anon, authenticated;

create table if not exists public.etk_gorev (
  etk text not null references public.etk(id) on delete cascade,
  id text not null,
  donem text not null check (donem in ('gun','hafta','tek')),
  tur text not null,            -- giris | cekilis | cekilis:<afis> | randevu | seviye | sekans | tingen | gorev
  hedef int not null default 1,
  odul jsonb not null,          -- _odul_ver biçimi
  ad_tr text not null, ad_en text not null,
  sira int not null default 0,
  primary key (etk, id)
);
alter table public.etk_gorev enable row level security;
drop policy if exists etk_gorev_oku on public.etk_gorev;
create policy etk_gorev_oku on public.etk_gorev for select using (true);
grant select on public.etk_gorev to anon, authenticated;

create table if not exists public.etk_alim (
  user_id uuid not null references auth.users(id) on delete cascade,
  etk text not null, gorev text not null, donem_key text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, etk, gorev, donem_key)
);
alter table public.etk_alim enable row level security;
drop policy if exists etk_alim_kendi on public.etk_alim;
create policy etk_alim_kendi on public.etk_alim for select using (user_id = (select auth.uid()));
grant select on public.etk_alim to authenticated;

-- Topluluk hedefi: haftada en az bir görev alan kişi sayısı
create table if not exists public.etk_ortak (
  etk text not null references public.etk(id) on delete cascade,
  kademe int not null, hedef int not null, odul jsonb not null,
  primary key (etk, kademe)
);
alter table public.etk_ortak enable row level security;
drop policy if exists etk_ortak_oku on public.etk_ortak;
create policy etk_ortak_oku on public.etk_ortak for select using (true);
grant select on public.etk_ortak to anon, authenticated;

create table if not exists public.etk_ortak_alim (
  user_id uuid not null references auth.users(id) on delete cascade,
  etk text not null, kademe int not null, hafta date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, etk, kademe, hafta)
);
alter table public.etk_ortak_alim enable row level security;
drop policy if exists etk_ortak_alim_kendi on public.etk_ortak_alim;
create policy etk_ortak_alim_kendi on public.etk_ortak_alim for select using (user_id = (select auth.uid()));
grant select on public.etk_ortak_alim to authenticated;

create or replace function public._etk_donem(d text) returns text
language sql stable set search_path = public as $$
  select case d when 'gun' then _oyun_gunu()::text
                when 'hafta' then (_oyun_hafta_basi() at time zone 'Europe/Istanbul')::date::text
                else 'tek' end
$$;

create or replace function public._etk_bas(d text, e etk) returns timestamptz
language sql stable set search_path = public as $$
  select greatest(e.bas, case d when 'gun' then _oyun_gun_basi() when 'hafta' then _oyun_hafta_basi() else e.bas end)
$$;

-- tur'a göre ilerleme (kayıtlardan)
create or replace function public._etk_ilerleme(u uuid, p_tur text, b timestamptz) returns int
language plpgsql stable security definer set search_path = public as $$
begin
  if p_tur = 'giris' then
    return (select count(*) from giris_kayit where user_id = u and created_at >= b);
  elsif p_tur = 'cekilis' then
    return (select count(*) from kart_cek_gecmis where user_id = u and created_at >= b);
  elsif p_tur like 'cekilis:%' then
    return (select count(*) from kart_cek_gecmis where user_id = u and created_at >= b and afis = substr(p_tur, 9));
  elsif p_tur = 'gorev' then
    return (select count(*) from gunluk_gorev_alim where user_id = u and created_at >= b);
  elsif p_tur in ('seviye','yukselis','sekans','randevu','kaplama') then
    return (select count(*) from kart_islem where user_id = u and tur = p_tur and created_at >= b);
  elsif p_tur = 'tingen' then
    return (select count(*) from tingen_kayit where user_id = u and created_at >= b);
  end if;
  return 0;
end $$;

create or replace function public.etk_durum(p_etk text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e etk%rowtype; v_hafta date := (_oyun_hafta_basi() at time zone 'Europe/Istanbul')::date; kat int;
begin
  select * into e from etk where id = p_etk;
  if not found then raise exception 'invalid'; end if;
  if u is not null then perform _esya_sure(u); end if;
  kat := (select count(distinct user_id) from etk_alim where etk = p_etk and created_at >= _oyun_hafta_basi());
  return jsonb_build_object(
    'etk', to_jsonb(e), 'acik', now() >= e.bas and now() < e.bitis, 'simdi', now(),
    'para', case when u is null or e.para is null then 0 else _esya_adet(u, e.para) end,
    'gorevler', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'donem', g.donem, 'tur', g.tur, 'hedef', g.hedef, 'odul', g.odul,
        'ad_tr', g.ad_tr, 'ad_en', g.ad_en,
        'ilerleme', case when u is null then 0 else least(g.hedef, _etk_ilerleme(u, g.tur, _etk_bas(g.donem, e))) end,
        'alindi', u is not null and exists (select 1 from etk_alim a where a.user_id = u and a.etk = p_etk and a.gorev = g.id and a.donem_key = _etk_donem(g.donem)))
      order by g.sira) from etk_gorev g where g.etk = p_etk), '[]'::jsonb),
    'ortak', jsonb_build_object('katilimci', kat,
      'kademeler', coalesce((select jsonb_agg(jsonb_build_object('kademe', o.kademe, 'hedef', o.hedef, 'odul', o.odul,
          'alindi', u is not null and exists (select 1 from etk_ortak_alim x where x.user_id = u and x.etk = p_etk and x.kademe = o.kademe and x.hafta = v_hafta))
        order by o.kademe) from etk_ortak o where o.etk = p_etk), '[]'::jsonb)));
end $$;

create or replace function public.etk_gorev_al(p_etk text, p_gorev text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e etk%rowtype; g etk_gorev%rowtype; k text; o jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  select * into e from etk where id = p_etk;
  if not found then raise exception 'invalid'; end if;
  if now() < e.bas or now() >= e.bitis then raise exception 'kapali'; end if;
  select * into g from etk_gorev where etk = p_etk and id = p_gorev;
  if not found then raise exception 'invalid'; end if;
  k := _etk_donem(g.donem);
  if _etk_ilerleme(u, g.tur, _etk_bas(g.donem, e)) < g.hedef then raise exception 'hazir_degil'; end if;
  insert into etk_alim (user_id, etk, gorev, donem_key) values (u, p_etk, p_gorev, k) on conflict do nothing;
  if not found then raise exception 'zaten_alindi'; end if;
  o := _odul_ver(u, g.odul, left('Etkinlik: ' || e.ad_tr, 60));
  return etk_durum(p_etk) || jsonb_build_object('odul', o);
end $$;

create or replace function public.etk_ortak_al(p_etk text, p_kademe int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e etk%rowtype; o etk_ortak%rowtype; v_hafta date := (_oyun_hafta_basi() at time zone 'Europe/Istanbul')::date; kat int; r jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  select * into e from etk where id = p_etk;
  if not found then raise exception 'invalid'; end if;
  if now() < e.bas or now() >= e.bitis then raise exception 'kapali'; end if;
  select * into o from etk_ortak where etk = p_etk and kademe = p_kademe;
  if not found then raise exception 'invalid'; end if;
  if not exists (select 1 from etk_alim where user_id = u and etk = p_etk and created_at >= _oyun_hafta_basi()) then raise exception 'katki'; end if;
  kat := (select count(distinct user_id) from etk_alim where etk = p_etk and created_at >= _oyun_hafta_basi());
  if kat < o.hedef then raise exception 'hedef'; end if;
  insert into etk_ortak_alim (user_id, etk, kademe, hafta) values (u, p_etk, p_kademe, v_hafta) on conflict do nothing;
  if not found then raise exception 'zaten_alindi'; end if;
  r := _odul_ver(u, o.odul, left('Ortak hedef: ' || e.ad_tr, 60));
  return etk_durum(p_etk) || jsonb_build_object('odul', r);
end $$;
