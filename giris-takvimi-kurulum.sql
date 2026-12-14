-- ============================================================
-- AYLIK GİRİŞ TAKVİMİ (taslak — SAHİBİNİN ONAYI OLMADAN UYGULANMAZ)
-- Tasarım notu: belgeler/GIRIS-TAKVIMI.md
--
-- - Oyuncu her oyun gününde (Türkiye saatiyle 04:00'te başlar) takvimden bir kez ödül alır.
-- - Ayın kaçıncı girişi olduğuna bakılır (takvim tarihine değil): 1. giriş = 1. kutu.
--   Kaçırılan gün sonradan alınamaz; ay değişince sayı sıfırlanır.
-- - Ödül: her kutu 20 puan; 7., 14., 21. ve 28. kutu 60 puan.
-- - Ödülü yalnız sunucu verir: tutar, gün ve sıra burada hesaplanır; tarayıcı hiçbir değer göndermez.
-- - Aynı gün ikinci istek ödül vermez (birincil anahtar + cüzdan satırı FOR UPDATE kilidi).
-- - Eski otomatik "Günlük giriş" ödülü (55 puan) kaldırılır; yerini bu takvim alır.
-- ============================================================

begin;

create table if not exists public.giris_kayit (
  user_id    uuid not null references auth.users(id) on delete cascade,
  gun        date not null,                                   -- oyun günü (TR 04:00)
  sira       int  not null check (sira between 1 and 31),     -- ayın kaçıncı girişi
  puan       int  not null check (puan between 1 and 100),
  created_at timestamptz not null default now(),
  primary key (user_id, gun)
);
alter table public.giris_kayit enable row level security;
drop policy if exists giris_kayit_kendi on public.giris_kayit;
create policy giris_kayit_kendi on public.giris_kayit for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.giris_kayit from anon, authenticated;

-- Oyun günü: Türkiye saatiyle 04:00'te değişir
create or replace function public._oyun_gunu() returns date
language sql stable set search_path to 'public' as $$
  select ((now() at time zone 'Europe/Istanbul') - interval '4 hours')::date;
$$;

-- Kutu ödülü: 7'nin katları 60, diğerleri 20
create or replace function public._giris_odul(p_sira int) returns int
language sql immutable set search_path to 'public' as $$
  select case when p_sira % 7 = 0 then 60 else 20 end;
$$;

-- Takvimin durumu (yalnız okur)
create or replace function public.giris_durum() returns jsonb
language plpgsql stable security definer set search_path to 'public' as $function$
declare
  u uuid := auth.uid(); g date := _oyun_gunu(); ay date := date_trunc('month', g)::date;
  gs int := extract(day from (date_trunc('month', g) + interval '1 month - 1 day'))::int; n int; bugun boolean;
begin
  if u is null then raise exception 'auth'; end if;
  select count(*) into n from giris_kayit where user_id = u and gun >= ay and gun < (ay + interval '1 month')::date;
  bugun := exists (select 1 from giris_kayit where user_id = u and gun = g);
  return jsonb_build_object(
    'ay', ay, 'gun_sayisi', gs, 'alinan', n, 'bugun_alindi', bugun,
    'odul', (select jsonb_agg(_giris_odul(i) order by i) from generate_series(1, gs) i),
    'yenilenme', ((g + 1)::timestamp + interval '4 hours') at time zone 'Europe/Istanbul');
end $function$;

-- Bugünün ödülünü al (günde bir kez; ikinci istek ödül vermeden durumu döndürür)
create or replace function public.giris_al() returns jsonb
language plpgsql volatile security definer set search_path to 'public' as $function$
declare
  u uuid := auth.uid(); g date := _oyun_gunu(); ay date := date_trunc('month', g)::date;
  b bigint; n int; s int; p int;
begin
  if u is null then raise exception 'auth'; end if;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;   -- paralel istekler burada sıraya girer
  if exists (select 1 from giris_kayit where user_id = u and gun = g) then
    return giris_durum() || jsonb_build_object('yeni', false, 'bakiye', b);
  end if;
  select count(*) into n from giris_kayit where user_id = u and gun >= ay and gun < (ay + interval '1 month')::date;
  s := n + 1; p := _giris_odul(s);
  insert into giris_kayit (user_id, gun, sira, puan) values (u, g, s, p);
  update wallets set balance = balance + p, updated_at = now() where user_id = u returning balance into b;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', p, 'Giriş takvimi: ' || s || '. gün');
  return giris_durum() || jsonb_build_object('yeni', true, 'sira', s, 'puan', p, 'bakiye', b);
end $function$;

revoke all on function public.giris_durum(), public.giris_al(), public._oyun_gunu(), public._giris_odul(int) from public, anon;
grant execute on function public.giris_durum(), public.giris_al() to authenticated;

-- eski otomatik giriş ödülü kalkar (tarayıcı artık istemez; eski sürüm isterse 'invalid' alır)
delete from public.odul_kaynak where anahtar = 'Günlük giriş';

commit;
