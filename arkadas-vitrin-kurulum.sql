-- ============================================================
-- ARKADAŞLAR YENİLEME: 4 kartlık profil vitrini + günlük sınırlı arkadaş hediyesi
-- Tasarım notu:
--   Vitrin
--   - profiles.vitrin text[] (en fazla 4 kart id, sırası korunur). Herkes görür (profil gibi).
--   - Takmak için her karta sahip olmak gerekir (kart_sahip); tekrar ve boş eleman yok. Denetim tetikleyicide.
--   Hediye
--   - hediye_gonder(arkadaş): kabul edilmiş ve en az 1 günlük arkadaşlığa, her arkadaşa günde 1 kez.
--   - Gönderen günde en fazla 5 hediye gönderir; alan günde en fazla 5 hediye alır (fazlası 'alan_dolu').
--   - Hediye alıcının Posta'sına 5 puanlık kişisel mektup olarak düşer (7 gün geçerli); puanı mevcut
--     posta_al akışı verir. Gönderene puan yok (çift hesapla kasılmasın). Gün 04:00'te döner (_oyun_gunu).
--   - Puan/cüzdan/çekiliş mantığı değişmez. Gerçek para yok.
-- ============================================================

-- ---------- vitrin ----------
alter table public.profiles add column if not exists vitrin text[];

create or replace function public.vitrin_kontrol()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.vitrin is null or new.vitrin is not distinct from (case when tg_op = 'UPDATE' then old.vitrin end) then return new; end if;
  if cardinality(new.vitrin) = 0 then new.vitrin := null; return new; end if;
  if cardinality(new.vitrin) > 4 or array_position(new.vitrin, null) is not null
     or (select count(distinct x) from unnest(new.vitrin) x) <> cardinality(new.vitrin) then
    raise exception 'invalid: vitrin en fazla 4 farklı kart';
  end if;
  if auth.uid() is null or public.is_admin() then return new; end if;
  if exists (select 1 from unnest(new.vitrin) x where not exists (select 1 from public.kart_sahip k where k.user_id = new.id and k.kart_id = x)) then
    raise exception 'owned_required: bu karta sahip değilsin';
  end if;
  return new;
end $$;
revoke all on function public.vitrin_kontrol() from public, anon, authenticated;

drop trigger if exists vitrin_kontrol on public.profiles;
create trigger vitrin_kontrol before insert or update of vitrin on public.profiles
  for each row execute function public.vitrin_kontrol();

grant select (vitrin), update (vitrin) on public.profiles to authenticated;

-- ---------- hediye ----------
create table if not exists public.arkadas_hediye (
  gonderen uuid not null references auth.users(id) on delete cascade,
  alan uuid not null references auth.users(id) on delete cascade,
  gun date not null,
  created_at timestamptz not null default now(),
  primary key (gonderen, alan, gun)
);
create index if not exists arkadas_hediye_alan on public.arkadas_hediye (alan, gun);
alter table public.arkadas_hediye enable row level security;
drop policy if exists arkadas_hediye_oku on public.arkadas_hediye;
create policy arkadas_hediye_oku on public.arkadas_hediye for select to authenticated
  using (gonderen = (select auth.uid()) or alan = (select auth.uid()));
revoke insert, update, delete on public.arkadas_hediye from anon, authenticated;

create or replace function public.hediye_durum()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); g date := _oyun_gunu();
begin
  if u is null then raise exception 'auth'; end if;
  return jsonb_build_object('gun', g, 'sinir', 5,
    'gonderilen', coalesce((select jsonb_agg(alan) from arkadas_hediye where gonderen = u and gun = g), '[]'::jsonb),
    'alinan', (select count(*) from arkadas_hediye where alan = u and gun = g));
end $$;

create or replace function public.hediye_gonder(p_alan uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); g date := _oyun_gunu(); f record; ad text; n int;
begin
  if u is null then raise exception 'auth'; end if;
  if p_alan is null or p_alan = u then return jsonb_build_object('ok', false, 'hata', 'invalid'); end if;
  select * into f from friendships
    where status = 'accepted' and ((requester_id = u and addressee_id = p_alan) or (requester_id = p_alan and addressee_id = u)) limit 1;
  if not found then return jsonb_build_object('ok', false, 'hata', 'arkadas_degil'); end if;
  if coalesce(f.responded_at, f.created_at) > now() - interval '1 day' then return jsonb_build_object('ok', false, 'hata', 'yeni'); end if;
  -- aynı anda gelen istekler sınırları aşmasın: gönderen ve alan için sırayla kilit
  perform pg_advisory_xact_lock(hashtext('hediye:' || least(u, p_alan)::text));
  perform pg_advisory_xact_lock(hashtext('hediye:' || greatest(u, p_alan)::text));
  if exists (select 1 from arkadas_hediye where gonderen = u and alan = p_alan and gun = g) then return jsonb_build_object('ok', false, 'hata', 'zaten'); end if;
  select count(*) into n from arkadas_hediye where gonderen = u and gun = g;
  if n >= 5 then return jsonb_build_object('ok', false, 'hata', 'sinir'); end if;
  if (select count(*) from arkadas_hediye where alan = p_alan and gun = g) >= 5 then return jsonb_build_object('ok', false, 'hata', 'alan_dolu'); end if;
  insert into arkadas_hediye (gonderen, alan, gun) values (u, p_alan, g);
  select coalesce(nullif(display_name, ''), username, 'Bir arkadaşın') into ad from profiles where id = u;
  insert into posta (baslik, govde, gonderen, puan, onemli, hedef, bitis)
    values ('Arkadaş hediyesi', ad || ' sana bir hediye gönderdi.', ad, 5, false, p_alan, now() + interval '7 days');
  return jsonb_build_object('ok', true, 'kalan', 5 - n - 1);
end $$;

revoke all on function public.hediye_durum(), public.hediye_gonder(uuid) from public, anon;
grant execute on function public.hediye_durum(), public.hediye_gonder(uuid) to authenticated;
