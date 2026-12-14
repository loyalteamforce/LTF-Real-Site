-- ============================================================
-- YILDIZ TOZU + TOZ MAĞAZASI
--
-- - Takımyıldız (C1–C6) zaten kopya sayısından gelir: kristal = min(6, adet - 1). Değişmez.
-- - Kopya 4★ / 5★ kart çekilişte Yıldız Tozu da verir (puan iadesi AYNEN kalır):
--     4★ kopya +2 toz (kart zaten C6 ise +5), 5★ kopya +10 toz (C6 ise +25). 3★ toz vermez.
-- - kart_cek(): şans, garanti, fiyat, iade aynı. Eklenen: kopyanın önceki adedini okuma, toz toplama, sonunda toz yazma,
--   dönüşte 'toz' alanı. ("YENİ" yorumlu satırlar.)
-- - Toz mağazası: toz_al(p_urun, p_kart) seçilen KALICI havuz kartından bir kopya verir (Sınırlı Seri satılmaz):
--     'kart4' 4★ kart: 30 toz, ayda en fazla 5;  'kart5' 5★ kart: 180 toz, ayda en fazla 1. Ay İstanbul saatine göre.
-- - Geçmiş kopyalar bir kez toza çevrilir (aynı kurallarla).
-- ============================================================

begin;

create table if not exists public.toz_bakiye (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  toz        int not null default 0 check (toz >= 0),
  updated_at timestamptz not null default now()
);
alter table public.toz_bakiye enable row level security;
drop policy if exists toz_bakiye_kendi on public.toz_bakiye;
create policy toz_bakiye_kendi on public.toz_bakiye for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.toz_bakiye from anon, authenticated;

create table if not exists public.toz_kayit (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  miktar     int  not null,                 -- + kazanç, - harcama
  neden      text not null,
  urun       text,
  kart_id    text,
  created_at timestamptz not null default now()
);
create index if not exists toz_kayit_kullanici on public.toz_kayit (user_id, created_at desc);
alter table public.toz_kayit enable row level security;
drop policy if exists toz_kayit_kendi on public.toz_kayit;
create policy toz_kayit_kendi on public.toz_kayit for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.toz_kayit from anon, authenticated;

-- bir kopyanın verdiği toz (kopya_once: bu kopya gelmeden önceki adet)
create or replace function public._toz_kopya(nad int, adet_once int) returns int
language sql immutable set search_path to 'public' as $$
  select case when nad = 5 then case when adet_once >= 7 then 25 else 10 end
              when nad = 4 then case when adet_once >= 7 then 5 else 2 end
              else 0 end;
$$;

CREATE OR REPLACE FUNCTION public.kart_cek(p_adet integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_fiyat int := 160;
  v_bal bigint;
  s record;
  p5 int; p4 int; tp int; pss int;
  i int; r double precision; ch5 double precision; nad int;
  k record; yeni boolean; ltf boolean; ia int; v_iade int := 0;
  v_once int; v_toz int := 0;   -- YENİ: Yıldız Tozu
  sonuc jsonb := '[]'::jsonb;
begin
  if v_uid is null then raise exception 'auth'; end if;
  if p_adet not in (1, 10) then raise exception 'invalid'; end if;
  update public.wallets set balance = balance - v_fiyat * p_adet
   where user_id = v_uid and balance >= v_fiyat * p_adet
  returning balance into v_bal;
  if not found then raise exception 'insufficient'; end if;
  insert into public.kart_sans (user_id) values (v_uid) on conflict (user_id) do nothing;
  select * into s from public.kart_sans where user_id = v_uid for update;
  p5 := s.pity5; p4 := s.pity4; tp := s.toplam; pss := coalesce(s.pity_ss, 0);
  for i in 1..p_adet loop
    p5 := p5 + 1; p4 := p4 + 1; tp := tp + 1; pss := pss + 1;
    ch5 := 0.006 + greatest(0, p5 - 73) * 0.06;
    r := random();
    if p5 >= 90 or r < ch5 or pss >= 250 then nad := 5;
    elsif p4 >= 10 or r < ch5 + 0.051 then nad := 4;
    else nad := 3; end if;
    if nad = 5 then p5 := 0; p4 := 0; elsif nad = 4 then p4 := 0; end if;
    ltf := false;
    if nad = 5 and (pss >= 250 or random() < 0.08) then
      select * into k from public.kartlar where nadirlik = 5 and aktif and id like 'ltf--%' order by random() limit 1;
      ltf := found; if ltf then pss := 0; end if;
    end if;
    if not ltf then
      select * into k from public.kartlar where nadirlik = nad and aktif and id not like 'ltf--%' order by random() limit 1;
    end if;
    yeni := not exists (select 1 from public.kart_sahip where user_id = v_uid and kart_id = k.id);
    select adet into v_once from public.kart_sahip where user_id = v_uid and kart_id = k.id;   -- YENİ
    insert into public.kart_sahip (user_id, kart_id) values (v_uid, k.id)
      on conflict (user_id, kart_id) do update set adet = kart_sahip.adet + 1, son = now();
    insert into public.kart_cek_gecmis (user_id, kart_id, nadirlik) values (v_uid, k.id, nad);   -- YENİ: geçmiş kaydı
    -- Kopya kart puan iadesi: 3★ 5 · 4★ 40 · 5★ 160 (bir çekiliş)
    ia := case when yeni then 0 when nad = 5 then 160 when nad = 4 then 40 else 5 end;
    v_iade := v_iade + ia;
    if not yeni then v_toz := v_toz + _toz_kopya(nad, v_once); end if;   -- YENİ
    sonuc := sonuc || jsonb_build_object('id', k.id, 'ad', k.ad, 'rol', k.rol, 'hikaye', k.hikaye, 'donem', k.donem, 'nadirlik', nad, 'yeni', yeni, 'iade', ia,
      'toz', case when yeni then 0 else _toz_kopya(nad, v_once) end);   -- YENİ: 'toz'
  end loop;
  update public.kart_sans set pity5 = p5, pity4 = p4, toplam = tp, pity_ss = pss where user_id = v_uid;
  if v_iade > 0 then
    update public.wallets set balance = balance + v_iade, updated_at = now() where user_id = v_uid returning balance into v_bal;
  end if;
  if v_toz > 0 then   -- YENİ
    insert into public.toz_bakiye (user_id, toz) values (v_uid, v_toz)
      on conflict (user_id) do update set toz = toz_bakiye.toz + excluded.toz, updated_at = now();
    insert into public.toz_kayit (user_id, miktar, neden) values (v_uid, v_toz, 'kopya');
  end if;
  begin
    insert into public.wallet_tx (user_id, kind, amount, note) values (v_uid, 'spend', v_fiyat * p_adet, 'Kart çekilişi ×' || p_adet);
    if v_iade > 0 then insert into public.wallet_tx (user_id, kind, amount, note) values (v_uid, 'iade', v_iade, 'Kopya kart iadesi'); end if;
  exception when others then null;
  end;
  delete from public.kart_cek_gecmis where user_id = v_uid and created_at < now() - interval '6 months';   -- YENİ: eski geçmişi temizle
  return jsonb_build_object('bakiye', v_bal, 'pity5', p5, 'pity4', p4, 'pity_ss', pss, 'iade', v_iade, 'toz', v_toz, 'kartlar', sonuc);
end;
$function$;

-- İstanbul ayının başı
create or replace function public._toz_ay_basi() returns timestamptz
language sql stable set search_path to 'public' as $$
  select (date_trunc('month', now() at time zone 'Europe/Istanbul')) at time zone 'Europe/Istanbul';
$$;

create or replace function public.toz_durum() returns jsonb
language plpgsql stable security definer set search_path to 'public' as $function$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth'; end if;
  return jsonb_build_object(
    'toz', coalesce((select toz from toz_bakiye where user_id = u), 0),
    'urunler', jsonb_build_array(
      jsonb_build_object('id', 'kart4', 'nadirlik', 4, 'fiyat', 30, 'sinir', 5,
        'alinan', (select count(*) from toz_kayit where user_id = u and urun = 'kart4' and created_at >= _toz_ay_basi())),
      jsonb_build_object('id', 'kart5', 'nadirlik', 5, 'fiyat', 180, 'sinir', 1,
        'alinan', (select count(*) from toz_kayit where user_id = u and urun = 'kart5' and created_at >= _toz_ay_basi()))),
    'yenilenme', (date_trunc('month', now() at time zone 'Europe/Istanbul') + interval '1 month') at time zone 'Europe/Istanbul');
end $function$;

create or replace function public.toz_al(p_urun text, p_kart text) returns jsonb
language plpgsql volatile security definer set search_path to 'public' as $function$
declare u uuid := auth.uid(); v_nad int; v_fiyat int; v_sinir int; v_toz int; k record; yeni boolean;
begin
  if u is null then raise exception 'auth'; end if;
  if p_urun = 'kart4' then v_nad := 4; v_fiyat := 30; v_sinir := 5;
  elsif p_urun = 'kart5' then v_nad := 5; v_fiyat := 180; v_sinir := 1;
  else raise exception 'invalid'; end if;
  select * into k from kartlar where id = p_kart and aktif and nadirlik = v_nad and id not like 'ltf--%';
  if not found then raise exception 'invalid'; end if;
  insert into toz_bakiye (user_id) values (u) on conflict (user_id) do nothing;
  select toz into v_toz from toz_bakiye where user_id = u for update;   -- paralel istekler sıraya girer
  if (select count(*) from toz_kayit where user_id = u and urun = p_urun and created_at >= _toz_ay_basi()) >= v_sinir then raise exception 'sinir'; end if;
  if v_toz < v_fiyat then raise exception 'insufficient'; end if;
  update toz_bakiye set toz = toz - v_fiyat, updated_at = now() where user_id = u returning toz into v_toz;
  insert into toz_kayit (user_id, miktar, neden, urun, kart_id) values (u, -v_fiyat, 'magaza', p_urun, k.id);
  yeni := not exists (select 1 from kart_sahip where user_id = u and kart_id = k.id);
  insert into kart_sahip (user_id, kart_id) values (u, k.id)
    on conflict (user_id, kart_id) do update set adet = kart_sahip.adet + 1, son = now();
  return toz_durum() || jsonb_build_object('kart', jsonb_build_object('id', k.id, 'ad', k.ad, 'rol', k.rol, 'hikaye', k.hikaye, 'donem', k.donem, 'nadirlik', k.nadirlik, 'yeni', yeni));
end $function$;

revoke all on function public.kart_cek(integer), public.toz_durum(), public.toz_al(text, text) from public, anon;
grant execute on function public.kart_cek(integer), public.toz_durum(), public.toz_al(text, text) to authenticated;
-- Supabase yeni fonksiyonlara authenticated'a da doğrudan izin verir; iç fonksiyonlardan ayrıca alınır
revoke all on function public._toz_kopya(int, int), public._toz_ay_basi() from public, anon, authenticated;

-- geçmiş kopyalar bir kez toza çevrilir: n. kopya (adet_once = n) için _toz_kopya
with t as (
  select s.user_id, sum(_toz_kopya(k.nadirlik, n)) toz
  from kart_sahip s join kartlar k on k.id = s.kart_id, generate_series(1, s.adet - 1) n
  where k.nadirlik >= 4 and s.adet > 1 group by s.user_id)
, ins as (
  insert into toz_bakiye (user_id, toz) select user_id, toz from t where toz > 0
  on conflict (user_id) do update set toz = toz_bakiye.toz + excluded.toz, updated_at = now() returning user_id)
insert into toz_kayit (user_id, miktar, neden) select user_id, toz, 'gecmis kopyalar' from t where toz > 0;

commit;
