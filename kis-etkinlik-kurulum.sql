-- =====================================================================
-- KIŞ ETKİNLİĞİ (kis-2026): sunucu görevleri + Kar Kristali + etkinlik mağazası
-- Tasarım notu:
--   * İlerleme tarayıcıdan gelmez; etkinlik süresindeki sunucu kayıtlarından sayılır:
--       giris   : giris_kayit (aylık takvimden alınan günler)
--       hikaye  : hikaye_okuma.bitti (ilk okuma ödülü alınan hikâyeler)
--       bonus   : gunluk_gorev_alim gorev='bonus' (günlük görev bonusu)
--       cekilis : kart_cek_gecmis (çekilen kart sayısı)
--   * Görev ödülü Kar Kristali (etkinlik jetonu). Her görev bir kez. Toplam 150.
--   * Mağaza: Nefertari kartı 80 (1 kez), 50 puan 20 (3 kez). Toplam harcama 140.
--   * etkinlik_kart_al artık mağaza üzerinden çalışır (eskiden görev kontrolü
--     tarayıcıdaydı). Kartı önceden alanlar "alındı" sayılır.
--   * Şans yok; her ödül kesin. Gerçek para yok.
-- =====================================================================

create table if not exists etkinlik_tanim (
  anahtar text primary key, ad text not null, bas timestamptz not null, bitis timestamptz not null);
create table if not exists etkinlik_gorev_tanim (
  etkinlik text not null references etkinlik_tanim(anahtar), id text not null, sira int not null,
  tur text not null check (tur in ('giris','hikaye','bonus','cekilis')), hedef int not null check (hedef > 0),
  jeton int not null check (jeton > 0), primary key (etkinlik, id));
create table if not exists etkinlik_urun_tanim (
  etkinlik text not null references etkinlik_tanim(anahtar), id text not null, sira int not null,
  tur text not null check (tur in ('kart','puan')), deger text not null, fiyat int not null check (fiyat > 0),
  sinir int not null check (sinir > 0), primary key (etkinlik, id));
create table if not exists etkinlik_gorev_alim (
  user_id uuid not null references auth.users(id) on delete cascade, etkinlik text not null, gorev text not null,
  created_at timestamptz not null default now(), primary key (user_id, etkinlik, gorev));
create table if not exists etkinlik_jeton (
  user_id uuid not null references auth.users(id) on delete cascade, etkinlik text not null,
  jeton int not null default 0 check (jeton >= 0), primary key (user_id, etkinlik));
create table if not exists etkinlik_urun_alim (
  user_id uuid not null references auth.users(id) on delete cascade, etkinlik text not null, urun text not null,
  adet int not null default 0, primary key (user_id, etkinlik, urun));

alter table etkinlik_tanim enable row level security;
alter table etkinlik_gorev_tanim enable row level security;
alter table etkinlik_urun_tanim enable row level security;
alter table etkinlik_gorev_alim enable row level security;
alter table etkinlik_jeton enable row level security;
alter table etkinlik_urun_alim enable row level security;
drop policy if exists et_tanim_oku on etkinlik_tanim;
create policy et_tanim_oku on etkinlik_tanim for select to anon, authenticated using (true);
drop policy if exists et_gt_oku on etkinlik_gorev_tanim;
create policy et_gt_oku on etkinlik_gorev_tanim for select to anon, authenticated using (true);
drop policy if exists et_ut_oku on etkinlik_urun_tanim;
create policy et_ut_oku on etkinlik_urun_tanim for select to anon, authenticated using (true);
drop policy if exists et_ga_kendi on etkinlik_gorev_alim;
create policy et_ga_kendi on etkinlik_gorev_alim for select to authenticated using (user_id = auth.uid());
drop policy if exists et_j_kendi on etkinlik_jeton;
create policy et_j_kendi on etkinlik_jeton for select to authenticated using (user_id = auth.uid());
drop policy if exists et_ua_kendi on etkinlik_urun_alim;
create policy et_ua_kendi on etkinlik_urun_alim for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on etkinlik_tanim, etkinlik_gorev_tanim, etkinlik_urun_tanim,
  etkinlik_gorev_alim, etkinlik_jeton, etkinlik_urun_alim from anon, authenticated;

insert into etkinlik_tanim values ('kis-2026', 'Kış Masalları', '2026-12-01 04:00+03', '2027-01-01 00:00+03')
  on conflict (anahtar) do update set ad = excluded.ad, bas = excluded.bas, bitis = excluded.bitis;
insert into etkinlik_gorev_tanim values
  ('kis-2026','giris3',1,'giris',3,20), ('kis-2026','giris7',2,'giris',7,30),
  ('kis-2026','hikaye1',3,'hikaye',1,20), ('kis-2026','hikaye3',4,'hikaye',3,30),
  ('kis-2026','bonus3',5,'bonus',3,30), ('kis-2026','cekilis10',6,'cekilis',10,20)
  on conflict (etkinlik, id) do update set sira = excluded.sira, tur = excluded.tur, hedef = excluded.hedef, jeton = excluded.jeton;
insert into etkinlik_urun_tanim values
  ('kis-2026','kart',1,'kart','ay-isiginda-soz--ela',80,1), ('kis-2026','puan50',2,'puan','50',20,3)
  on conflict (etkinlik, id) do update set sira = excluded.sira, tur = excluded.tur, deger = excluded.deger, fiyat = excluded.fiyat, sinir = excluded.sinir;

create or replace function _etkinlik_ilerleme(u uuid, p_tur text, p_bas timestamptz, p_bitis timestamptz)
returns int language sql security definer set search_path = public stable as $$
  select (case p_tur
    when 'giris'   then (select count(*) from giris_kayit where user_id = u and created_at >= p_bas and created_at < p_bitis)
    when 'hikaye'  then (select count(*) from hikaye_okuma where user_id = u and bitti >= p_bas and bitti < p_bitis)
    when 'bonus'   then (select count(*) from gunluk_gorev_alim where user_id = u and gorev = 'bonus' and created_at >= p_bas and created_at < p_bitis)
    when 'cekilis' then (select count(*) from kart_cek_gecmis where user_id = u and created_at >= p_bas and created_at < p_bitis)
    else 0 end)::int
$$;

create or replace function etkinlik_durum(p_etkinlik text)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare u uuid := auth.uid(); e etkinlik_tanim%rowtype;
begin
  if u is null then raise exception 'auth'; end if;
  select * into e from etkinlik_tanim where anahtar = p_etkinlik;
  if not found then raise exception 'invalid'; end if;
  return jsonb_build_object(
    'ad', e.ad, 'bas', e.bas, 'bitis', e.bitis, 'acik', now() >= e.bas and now() < e.bitis,
    'jeton', coalesce((select jeton from etkinlik_jeton where user_id = u and etkinlik = p_etkinlik), 0),
    'gorevler', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'tur', g.tur, 'hedef', g.hedef, 'jeton', g.jeton,
        'ilerleme', least(_etkinlik_ilerleme(u, g.tur, e.bas, e.bitis), g.hedef),
        'alindi', exists (select 1 from etkinlik_gorev_alim a where a.user_id = u and a.etkinlik = p_etkinlik and a.gorev = g.id))
        order by g.sira), '[]'::jsonb) from etkinlik_gorev_tanim g where g.etkinlik = p_etkinlik),
    'urunler', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'tur', t.tur, 'deger', t.deger, 'fiyat', t.fiyat, 'sinir', t.sinir,
        'alinan', case when t.tur = 'kart' and exists (select 1 from etkinlik_alim x where x.user_id = u and x.etkinlik = p_etkinlik) then t.sinir
                       else coalesce((select adet from etkinlik_urun_alim a where a.user_id = u and a.etkinlik = p_etkinlik and a.urun = t.id), 0) end)
        order by t.sira), '[]'::jsonb) from etkinlik_urun_tanim t where t.etkinlik = p_etkinlik));
end $$;

create or replace function etkinlik_gorev_al(p_etkinlik text, p_gorev text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e etkinlik_tanim%rowtype; g etkinlik_gorev_tanim%rowtype; j int;
begin
  if u is null then raise exception 'auth'; end if;
  select * into e from etkinlik_tanim where anahtar = p_etkinlik;
  if not found then raise exception 'invalid'; end if;
  if now() < e.bas or now() >= e.bitis then raise exception 'bitti'; end if;
  select * into g from etkinlik_gorev_tanim where etkinlik = p_etkinlik and id = p_gorev;
  if not found then raise exception 'invalid'; end if;
  insert into etkinlik_jeton (user_id, etkinlik) values (u, p_etkinlik) on conflict do nothing;
  perform 1 from etkinlik_jeton where user_id = u and etkinlik = p_etkinlik for update;
  if exists (select 1 from etkinlik_gorev_alim where user_id = u and etkinlik = p_etkinlik and gorev = p_gorev) then raise exception 'zaten_alindi'; end if;
  if _etkinlik_ilerleme(u, g.tur, e.bas, e.bitis) < g.hedef then raise exception 'hazir_degil'; end if;
  insert into etkinlik_gorev_alim (user_id, etkinlik, gorev) values (u, p_etkinlik, p_gorev);
  update etkinlik_jeton set jeton = jeton + g.jeton where user_id = u and etkinlik = p_etkinlik returning jeton into j;
  return jsonb_build_object('jeton', j, 'kazanilan', g.jeton);
end $$;

create or replace function etkinlik_magaza_al(p_etkinlik text, p_urun text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e etkinlik_tanim%rowtype; t etkinlik_urun_tanim%rowtype; j int; al int; b bigint; k kartlar%rowtype; yeni boolean;
begin
  if u is null then raise exception 'auth'; end if;
  select * into e from etkinlik_tanim where anahtar = p_etkinlik;
  if not found then raise exception 'invalid'; end if;
  if now() < e.bas or now() >= e.bitis then raise exception 'bitti'; end if;
  select * into t from etkinlik_urun_tanim where etkinlik = p_etkinlik and id = p_urun;
  if not found then raise exception 'invalid'; end if;
  insert into etkinlik_jeton (user_id, etkinlik) values (u, p_etkinlik) on conflict do nothing;
  select jeton into j from etkinlik_jeton where user_id = u and etkinlik = p_etkinlik for update;
  al := coalesce((select adet from etkinlik_urun_alim where user_id = u and etkinlik = p_etkinlik and urun = p_urun), 0);
  if t.tur = 'kart' and exists (select 1 from etkinlik_alim where user_id = u and etkinlik = p_etkinlik) then al := t.sinir; end if;
  if al >= t.sinir then raise exception 'sinir'; end if;
  if j < t.fiyat then raise exception 'insufficient'; end if;
  update etkinlik_jeton set jeton = jeton - t.fiyat where user_id = u and etkinlik = p_etkinlik returning jeton into j;
  insert into etkinlik_urun_alim (user_id, etkinlik, urun, adet) values (u, p_etkinlik, p_urun, 1)
    on conflict (user_id, etkinlik, urun) do update set adet = etkinlik_urun_alim.adet + 1;
  if t.tur = 'puan' then
    perform _wallet_ensure(u);
    update wallets set balance = balance + t.deger::int, updated_at = now() where user_id = u returning balance into b;
    insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', t.deger::int, 'Etkinlik mağazası: ' || e.ad);
    return jsonb_build_object('jeton', j, 'tur', 'puan', 'puan', t.deger::int, 'bakiye', b);
  end if;
  select * into k from kartlar where id = t.deger;
  yeni := not exists (select 1 from kart_sahip where user_id = u and kart_id = t.deger);
  insert into kart_sahip (user_id, kart_id) values (u, t.deger)
    on conflict (user_id, kart_id) do update set adet = kart_sahip.adet + 1, son = now();
  insert into etkinlik_alim (user_id, etkinlik, kart_id) values (u, p_etkinlik, t.deger) on conflict do nothing;
  return jsonb_build_object('jeton', j, 'tur', 'kart', 'kart', jsonb_build_object('id', k.id, 'ad', k.ad, 'rol', k.rol,
    'hikaye', k.hikaye, 'nadirlik', k.nadirlik, 'donem', k.donem, 'yeni', yeni));
end $$;

-- eski giriş noktası: artık mağazadan geçer (jeton gerekir)
create or replace function etkinlik_kart_al(p_etkinlik text)
returns json language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  r := etkinlik_magaza_al(p_etkinlik, 'kart');
  return (r->'kart')::json;
end $$;

revoke all on function _etkinlik_ilerleme(uuid, text, timestamptz, timestamptz) from public, anon, authenticated;
revoke all on function etkinlik_durum(text) from public, anon;
revoke all on function etkinlik_gorev_al(text, text) from public, anon;
revoke all on function etkinlik_magaza_al(text, text) from public, anon;
revoke all on function etkinlik_kart_al(text) from public, anon;
grant execute on function etkinlik_durum(text), etkinlik_gorev_al(text, text), etkinlik_magaza_al(text, text), etkinlik_kart_al(text) to authenticated;
