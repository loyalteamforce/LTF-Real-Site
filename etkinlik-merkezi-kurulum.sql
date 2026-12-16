-- ============================================================
-- ETKİNLİK MERKEZİ: ödüller sunucuda (eskiden tarayıcıda localStorage + istemcinin söylediği puan)
-- Tasarım notu:
--   - Dönem: 2026-12-01 04:00 → 2027-01-15 04:00 (İstanbul). Oyun günü 04:00'te döner (_oyun_gunu).
--   - Her ödülün koşulu sunucudaki gerçek kayıtlardan sayılır; tarayıcı yalnızca "şunu al" der.
--       Uzun Yol (g7-0..6)    : dönemdeki giriş günü (giris_kayit) ≥ i+1      10/15/20/25/30/40/80
--       Sekiz Gün (g8-0..7)   : aynı sayaç ≥ i+1                               5/10/10/15/15/20/25/60
--       Işık Şöleni (günlük)  : giris (bugün giriş) 10, cekilis (bugün ≥1 çekiliş) 10,
--                               gorev (bugün ≥3 günlük görev) 30, hepsi (üçünü de bugün aldın) 60
--       Takım (haftalık)      : bu hafta giriş günü×150 + günlük görev×40 ≥ 250/500/1000 → 10/20/50
--       Puan kademesi         : dönemde kazanılan puan (earn+posta+kod) ≥ 300/800/1500/2500/4000 → 10/30/60/120/250
--       Kart Vitrini          : vitrin-0 dönemde ≥1 çekiliş 15, vitrin-1 ≥3 giriş günü 25
--   - Her anahtar bir kez (etkm_alim PK). Günlük/haftalık anahtarlar tarihi içerir, sunucu kendisi üretir.
--   - Şans / kura yok. Gerçek para yok. Puan/cüzdan/çekiliş mantığı değişmez; sadece yeni ödül yolu.
--   - etkm_eski: eski tarayıcı kayıtlarındaki (zaten puanı verilmiş) ödülleri 0 puanla "alındı" işaretler;
--     sadece kullanıcının kendi ödülünü azaltabilir, puan vermez.
-- ============================================================
create table if not exists public.etkm_alim (
  user_id uuid not null references auth.users(id) on delete cascade,
  anahtar text not null,
  miktar int not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, anahtar)
);
alter table public.etkm_alim enable row level security;
drop policy if exists etkm_alim_oku on public.etkm_alim;
create policy etkm_alim_oku on public.etkm_alim for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.etkm_alim from anon, authenticated;

-- dönem ve sayaçlar (iç)
create or replace function public._etkm_sayac(u uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare
  bas timestamptz := '2026-12-01 04:00+03'; son_ timestamptz := '2027-01-15 04:00+03';
  g date := _oyun_gunu();
  hb date := g - ((extract(isodow from g)::int) - 1);     -- bu haftanın pazartesisi
  gun_bas timestamptz := (g::timestamp + interval '4 hours') at time zone 'Europe/Istanbul';
  giris int; bg int; bc int; bgo int; hg int; hgo int; kaz bigint; cek int;
begin
  select count(*) into giris from giris_kayit where user_id = u and gun >= (bas at time zone 'Europe/Istanbul')::date and gun < (son_ at time zone 'Europe/Istanbul')::date;
  select count(*) into bg from giris_kayit where user_id = u and gun = g;
  select count(*) into bc from kart_cek_gecmis where user_id = u and created_at >= gun_bas and created_at < gun_bas + interval '1 day';
  select count(distinct gorev) into bgo from gunluk_gorev_alim where user_id = u and gun = g and gorev <> 'bonus';
  select count(*) into hg from giris_kayit where user_id = u and gun between hb and g;
  select count(*) into hgo from gunluk_gorev_alim where user_id = u and gun between hb and g and gorev <> 'bonus';
  select coalesce(sum(amount), 0) into kaz from wallet_tx where user_id = u and kind in ('earn', 'posta', 'kod') and amount > 0 and coalesce(note, '') not like 'Etkinlik Merkezi:%' and created_at >= bas and created_at < son_;
  select count(*) into cek from kart_cek_gecmis where user_id = u and created_at >= bas and created_at < son_;
  return jsonb_build_object('aktif', now() >= bas and now() < son_, 'bitis', son_, 'gun', g, 'hafta', hb,
    'giris', giris, 'b_giris', bg, 'b_cekilis', bc, 'b_gorev', bgo,
    'takim', least(1200, hg * 150 + hgo * 40), 'kazanc', kaz, 'cekilis', cek);
end $$;
revoke all on function public._etkm_sayac(uuid) from public, anon, authenticated;

-- anahtar → ödül (koşul sağlanmıyorsa null); günlük/haftalık anahtarlar bugünün tarihini taşımalı
create or replace function public._etkm_odul(s jsonb, k text, u uuid)
returns int language plpgsql stable security definer set search_path to 'public' as $$
declare
  G7 int[] := array[10,15,20,25,30,40,80];
  G8 int[] := array[5,10,10,15,15,20,25,60];
  KE int[] := array[300,800,1500,2500,4000]; KO int[] := array[10,30,60,120,250];
  TE int[] := array[250,500,1000]; TO_ int[] := array[10,20,50];
  i int; g text := s->>'gun'; h text := s->>'hafta';
begin
  if k ~ '^g7-[0-6]$' then i := substr(k, 4)::int; return case when (s->>'giris')::int >= i + 1 then G7[i + 1] end; end if;
  if k ~ '^g8-[0-7]$' then i := substr(k, 4)::int; return case when (s->>'giris')::int >= i + 1 then G8[i + 1] end; end if;
  if k ~ '^kademe-[0-4]$' then i := substr(k, 8)::int; return case when (s->>'kazanc')::bigint >= KE[i + 1] then KO[i + 1] end; end if;
  if k = 'vitrin-0' then return case when (s->>'cekilis')::int >= 1 then 15 end; end if;
  if k = 'vitrin-1' then return case when (s->>'giris')::int >= 3 then 25 end; end if;
  if k = 'isik-giris-' || g then return case when (s->>'b_giris')::int >= 1 then 10 end; end if;
  if k = 'isik-cekilis-' || g then return case when (s->>'b_cekilis')::int >= 1 then 10 end; end if;
  if k = 'isik-gorev-' || g then return case when (s->>'b_gorev')::int >= 3 then 30 end; end if;
  if k = 'isik-hepsi-' || g then
    return case when (select count(*) from etkm_alim where user_id = u and anahtar in ('isik-giris-' || g, 'isik-cekilis-' || g, 'isik-gorev-' || g)) = 3 then 60 end;
  end if;
  for i in 1..3 loop
    if k = 'takim-' || TE[i] || '-' || h then return case when (s->>'takim')::int >= TE[i] then TO_[i] end; end if;
  end loop;
  return null;
end $$;
revoke all on function public._etkm_odul(jsonb, text, uuid) from public, anon, authenticated;

create or replace function public.etkm_durum()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); s jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  s := _etkm_sayac(u);
  return s || jsonb_build_object('alinan', coalesce((select jsonb_agg(anahtar) from etkm_alim where user_id = u), '[]'::jsonb));
end $$;

create or replace function public.etkm_al(p_anahtar text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); s jsonb; p int; b bigint;
begin
  if u is null then raise exception 'auth'; end if;
  if p_anahtar is null or length(p_anahtar) > 40 then raise exception 'invalid'; end if;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;          -- aynı anda iki istek sıraya girer
  s := _etkm_sayac(u);
  if not (s->>'aktif')::boolean then return jsonb_build_object('ok', false, 'hata', 'bitti'); end if;
  if exists (select 1 from etkm_alim where user_id = u and anahtar = p_anahtar) then return jsonb_build_object('ok', false, 'hata', 'zaten'); end if;
  p := _etkm_odul(s, p_anahtar, u);
  if p is null then return jsonb_build_object('ok', false, 'hata', 'kosul'); end if;
  insert into etkm_alim (user_id, anahtar, miktar) values (u, p_anahtar, p);
  update wallets set balance = balance + p, updated_at = now() where user_id = u returning balance into b;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', p, 'Etkinlik Merkezi: ' || p_anahtar);
  return jsonb_build_object('ok', true, 'puan', p, 'bakiye', b);
end $$;

create or replace function public.etkm_eski(p_anahtarlar text[])
returns int language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); n int;
begin
  if u is null then raise exception 'auth'; end if;
  if coalesce(array_length(p_anahtarlar, 1), 0) > 30 then raise exception 'invalid'; end if;
  insert into etkm_alim (user_id, anahtar, miktar)
    select u, k, 0 from unnest(p_anahtarlar) k where k ~ '^(g7-[0-6]|g8-[0-7]|kademe-[0-4]|vitrin-[01])$'
    on conflict do nothing;
  get diagnostics n = row_count; return n;
end $$;

revoke all on function public.etkm_durum(), public.etkm_al(text), public.etkm_eski(text[]) from public, anon;
grant execute on function public.etkm_durum(), public.etkm_al(text), public.etkm_eski(text[]) to authenticated;
