-- 011 · Posta ekleri, etkinlik dükkânları, kaplamalar, görev bağlantıları, profil unvanı, geçiş hediyesi, yetki temizliği

/* ---------- posta ekleri ---------- */
alter table public.posta add column if not exists ekler jsonb not null default '[]'::jsonb;

create or replace function public._posta_al(u uuid, p_id bigint) returns integer
language plpgsql security definer set search_path = public as $$
declare p posta; d posta_durum; e jsonb;
begin
  select * into p from posta where id = p_id and (hedef is null or hedef = u);
  if not found or (p.puan <= 0 and jsonb_array_length(coalesce(p.ekler, '[]'::jsonb)) = 0)
     or (p.bitis is not null and p.bitis < now()) then return 0; end if;
  insert into posta_durum(user_id, posta_id) values (u, p_id) on conflict do nothing;
  select * into d from posta_durum where user_id = u and posta_id = p_id for update;
  if d.alindi_at is not null or d.silindi_at is not null then return 0; end if;
  update posta_durum set alindi_at = now(), okundu_at = coalesce(okundu_at, now()) where user_id = u and posta_id = p_id;
  if p.puan > 0 then
    perform _wallet_ensure(u);
    update wallets set balance = balance + p.puan, updated_at = now() where user_id = u;
    insert into wallet_tx(user_id, kind, amount, note) values (u, 'posta', p.puan, left('Posta: ' || p.baslik, 60));
  end if;
  for e in select * from jsonb_array_elements(coalesce(p.ekler, '[]'::jsonb)) loop
    perform _odul_ver(u, e, left('Posta: ' || p.baslik, 60));
  end loop;
  return greatest(p.puan, 1);   -- > 0: alındı
end $$;

drop function if exists public.posta_listem();
create function public.posta_listem()
returns table(id bigint, baslik text, govde text, gonderen text, puan integer, onemli boolean, bitis timestamptz, created_at timestamptz, okundu boolean, alindi boolean, ekler jsonb)
language sql stable security definer set search_path = public as $$
  select p.id, p.baslik, p.govde, p.gonderen, p.puan, p.onemli, p.bitis, p.created_at, d.okundu_at is not null, d.alindi_at is not null, p.ekler
  from posta p left join posta_durum d on d.posta_id = p.id and d.user_id = auth.uid()
  where auth.uid() is not null and (p.hedef is null or p.hedef = auth.uid())
    and d.silindi_at is null and p.created_at > now() - interval '90 days'
    and (p.bitis is null or p.bitis > now() or d.alindi_at is not null)
  order by p.onemli desc, p.created_at desc limit 100;
$$;
grant execute on function public.posta_listem() to authenticated;

create or replace function public.posta_hepsini_al() returns json
language plpgsql security definer set search_path = public as $$
declare r record; t int := 0; c int := 0; n int;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  for r in select l.id, l.puan from posta_listem() l where (l.puan > 0 or jsonb_array_length(l.ekler) > 0) and not l.alindi loop
    n := _posta_al(auth.uid(), r.id); if n > 0 then t := t + r.puan; c := c + 1; end if;
  end loop;
  return json_build_object('puan', t, 'adet', c, 'bakiye', (select balance from wallets where user_id = auth.uid()));
end $$;

create or replace function public.posta_gonder(p_baslik text, p_govde text, p_puan integer default 0, p_hedef uuid default null, p_gun integer default 30, p_ekler jsonb default '[]'::jsonb)
returns bigint language plpgsql security definer set search_path = public as $$
declare i bigint;
begin
  if not is_admin() then raise exception 'yetki'; end if;
  insert into posta(baslik, govde, puan, hedef, bitis, ekler) values (p_baslik, coalesce(p_govde,''), coalesce(p_puan,0), p_hedef,
    case when coalesce(p_gun,0) > 0 then now() + make_interval(days => p_gun) end, coalesce(p_ekler, '[]'::jsonb)) returning id into i;
  return i;
end $$;
drop function if exists public.posta_gonder(text, text, integer, uuid, integer);

/* ---------- kaplamalar (mağaza) ---------- */
insert into public.kart_kaplama (id, kart_id, ad_tr, ad_en, kaynak, sira) values
  ('ltf--kagari--gece', 'ltf--kagari', 'Gece Nöbeti', 'Night Watch', 'dukkan', 1),
  ('ltf--tsukiyo--kis', 'ltf--tsukiyo', 'Kış Sabahı', 'Winter Morning', 'dukkan', 2),
  ('lotm--klein--palto', 'lotm--klein', 'Sisli Palto', 'Foggy Overcoat', 'dukkan', 3),
  ('dal--tohka--okul', 'dal--tohka', 'Okul Günü', 'School Day', 'dukkan', 4)
on conflict (id) do nothing;

insert into public.shop_items (id, sekme, ad_tr, ad_en, acik_tr, acik_en, para, fiyat, odul, sinir, donem, etiket, sira, hediye) values
  ('kap-kagari-gece', 'kaplama', 'Kagari · Gece Nöbeti', 'Kagari · Night Watch', 'Kart kaplaması.', 'Card skin.', 'puan', 1200, '[{"t":"kaplama","id":"ltf--kagari--gece"}]', 1, 'tek', 'yeni', 1, true),
  ('kap-tsukiyo-kis', 'kaplama', 'Tsukiyo · Kış Sabahı', 'Tsukiyo · Winter Morning', 'Kart kaplaması.', 'Card skin.', 'puan', 1200, '[{"t":"kaplama","id":"ltf--tsukiyo--kis"}]', 1, 'tek', null, 2, true),
  ('kap-klein-palto', 'kaplama', 'Klein · Sisli Palto', 'Klein · Foggy Overcoat', 'Kart kaplaması.', 'Card skin.', 'puan', 1400, '[{"t":"kaplama","id":"lotm--klein--palto"}]', 1, 'tek', 'sinirli', 3, true),
  ('kap-tohka-okul', 'kaplama', 'Tohka · Okul Günü', 'Tohka · School Day', 'Kart kaplaması.', 'Card skin.', 'puan', 1400, '[{"t":"kaplama","id":"dal--tohka--okul"}]', 1, 'tek', 'sinirli', 4, true)
on conflict (id) do nothing;

/* ---------- etkinlik dükkânları (etkinlik bitince kapanır) ---------- */
insert into public.shop_items (id, sekme, ad_tr, ad_en, acik_tr, acik_en, para, fiyat, odul, sinir, donem, sira, bitis) values
  ('dal-isik', 'dal', 'Işık Bileti', 'Lumen Ticket', 'Etkinlik boyunca 5.', '5 during the event.', 'jeton-deprem', 60, '[{"t":"esya","id":"bilet-isik","n":1}]', 5, 'tek', 1, (select bitis from public.etk where id = 'dal-deprem')),
  ('dal-randevu', 'dal', 'Randevu Bileti', 'Date Ticket', 'Haftada 3.', '3 per week.', 'jeton-deprem', 20, '[{"t":"esya","id":"randevu","n":1}]', 3, 'hafta', 2, (select bitis from public.etk where id = 'dal-deprem')),
  ('dal-ani', 'dal', '80 Anı Parçası', '80 Memory Shards', 'Haftada 5.', '5 per week.', 'jeton-deprem', 15, '[{"t":"esya","id":"ani","n":80}]', 5, 'hafta', 3, (select bitis from public.etk where id = 'dal-deprem')),
  ('dal-tas2', 'dal', 'Mühür Taşı', 'Seal Stone', 'Etkinlik boyunca 6.', '6 during the event.', 'jeton-deprem', 30, '[{"t":"esya","id":"tas-2","n":1}]', 6, 'tek', 4, (select bitis from public.etk where id = 'dal-deprem')),
  ('dal-kotori', 'dal', 'Kotori Itsuka (4★)', 'Kotori Itsuka (4★)', 'Etkinlik kartı, bir kez.', 'Event card, once.', 'jeton-deprem', 300, '[{"t":"kart","id":"dal--kotori"}]', 1, 'tek', 5, (select bitis from public.etk where id = 'dal-deprem')),
  ('tin-isik', 'tingen', 'Işık Bileti', 'Lumen Ticket', 'Etkinlik boyunca 5.', '5 during the event.', 'jeton-sis', 60, '[{"t":"esya","id":"bilet-isik","n":1}]', 5, 'tek', 1, (select bitis from public.etk where id = 'lotm-tarot')),
  ('tin-yardimci', 'tingen', '2 Yardımcı Malzeme', '2 Auxiliary Ingredients', 'Haftada 5.', '5 per week.', 'jeton-sis', 10, '[{"t":"esya","id":"yardimci","n":2}]', 5, 'hafta', 2, (select bitis from public.etk where id = 'lotm-tarot')),
  ('tin-oz-seer', 'tingen', 'Kâhin özü', 'Seer essence', 'Haftada 6.', '6 per week.', 'jeton-sis', 12, '[{"t":"esya","id":"oz-seer","n":1}]', 6, 'hafta', 3, (select bitis from public.etk where id = 'lotm-tarot')),
  ('tin-oz-spectator', 'tingen', 'Seyirci özü', 'Spectator essence', 'Haftada 6.', '6 per week.', 'jeton-sis', 12, '[{"t":"esya","id":"oz-spectator","n":1}]', 6, 'hafta', 4, (select bitis from public.etk where id = 'lotm-tarot')),
  ('tin-oz-sailor', 'tingen', 'Denizci özü', 'Sailor essence', 'Haftada 6.', '6 per week.', 'jeton-sis', 10, '[{"t":"esya","id":"oz-sailor","n":1}]', 6, 'hafta', 5, (select bitis from public.etk where id = 'lotm-tarot')),
  ('tin-oz-bard', 'tingen', 'Ozan özü', 'Bard essence', 'Haftada 6.', '6 per week.', 'jeton-sis', 10, '[{"t":"esya","id":"oz-bard","n":1}]', 6, 'hafta', 6, (select bitis from public.etk where id = 'lotm-tarot')),
  ('tin-oz-apprentice', 'tingen', 'Çırak özü', 'Apprentice essence', 'Haftada 6.', '6 per week.', 'jeton-sis', 10, '[{"t":"esya","id":"oz-apprentice","n":1}]', 6, 'hafta', 7, (select bitis from public.etk where id = 'lotm-tarot')),
  ('tin-oz-mystery-pryer', 'tingen', 'Sır arayıcı özü', 'Pryer essence', 'Haftada 6.', '6 per week.', 'jeton-sis', 10, '[{"t":"esya","id":"oz-mystery-pryer","n":1}]', 6, 'hafta', 8, (select bitis from public.etk where id = 'lotm-tarot')),
  ('tin-oz-apothecary', 'tingen', 'Eczacı özü', 'Apothecary essence', 'Haftada 6.', '6 per week.', 'jeton-sis', 10, '[{"t":"esya","id":"oz-apothecary","n":1}]', 6, 'hafta', 9, (select bitis from public.etk where id = 'lotm-tarot')),
  ('tin-oz-sleepless', 'tingen', 'Uykusuz özü', 'Sleepless essence', 'Haftada 6.', '6 per week.', 'jeton-sis', 10, '[{"t":"esya","id":"oz-sleepless","n":1}]', 6, 'hafta', 10, (select bitis from public.etk where id = 'lotm-tarot')),
  ('tin-formul', 'tingen', 'Formül seçkisi', 'Formula set', 'Seer dışındaki 7 yolun formülü. Bir kez.', 'Formulas for the 7 non-Seer pathways. Once.', 'jeton-sis', 40,
     '[{"t":"esya","id":"formul-spectator","n":1},{"t":"esya","id":"formul-sailor","n":1},{"t":"esya","id":"formul-bard","n":1},{"t":"esya","id":"formul-apprentice","n":1},{"t":"esya","id":"formul-mystery-pryer","n":1},{"t":"esya","id":"formul-apothecary","n":1},{"t":"esya","id":"formul-sleepless","n":1}]',
     1, 'tek', 0, (select bitis from public.etk where id = 'lotm-tarot')),
  ('tin-seer-formul', 'tingen', 'Seer formülü', 'Seer formula', 'Tingen sonunu bulamayanlar için. Bir kez.', 'For those who haven''t found a Tingen ending. Once.', 'jeton-sis', 30, '[{"t":"esya","id":"formul-seer","n":1}]', 1, 'tek', 11, (select bitis from public.etk where id = 'lotm-tarot'))
on conflict (id) do nothing;

/* ---------- öne çıkanlar ---------- */
insert into public.shop_items (id, sekme, ad_tr, ad_en, acik_tr, acik_en, para, fiyat, odul, sinir, donem, etiket, sira) values
  ('one-isik-3', 'one', '3 Işık Bileti', '3 Lumen Tickets', 'Ortak yapım haftasına özel. Haftada bir.', 'Collab week special. Once a week.', 'puan', 420, '[{"t":"esya","id":"bilet-isik","n":3}]', 1, 'hafta', 'indirim', 1)
on conflict (id) do nothing;
update public.shop_items set eski_fiyat = 480 where id = 'one-isik-3';

/* ---------- yeni para birimleri görevlerden / başarımlardan ---------- */
create or replace function public._bag_gorev() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'gunluk_gorev_alim' then
    perform _esya_ver(new.user_id, 'ani', case when new.gorev = 'bonus' then 30 else 10 end, 'gorev:' || new.gorev);
    if new.gorev = 'bonus' then perform _esya_ver(new.user_id, 'tas-1', 1, 'gorev:bonus'); end if;
  elsif tg_table_name = 'basarim_alim' then
    perform _esya_ver(new.user_id, 'bilet-seyir', 1, 'basarim:' || new.anahtar);
  elsif tg_table_name = 'etkinlik_gorev_alim' then
    perform _esya_ver(new.user_id, 'ani', 15, 'etkinlik_gorev');
  elsif tg_table_name = 'ortak_hedef_alim' then
    if new.kademe >= 4 then perform _esya_ver(new.user_id, 'bilet-isik', 1, 'ortak_hedef'); end if;
  end if;
  return null;
end $$;
drop trigger if exists bag_gorev on public.gunluk_gorev_alim;
create trigger bag_gorev after insert on public.gunluk_gorev_alim for each row execute function public._bag_gorev();
drop trigger if exists bag_gorev on public.basarim_alim;
create trigger bag_gorev after insert on public.basarim_alim for each row execute function public._bag_gorev();
drop trigger if exists bag_gorev on public.etkinlik_gorev_alim;
create trigger bag_gorev after insert on public.etkinlik_gorev_alim for each row execute function public._bag_gorev();
drop trigger if exists bag_gorev on public.ortak_hedef_alim;
create trigger bag_gorev after insert on public.ortak_hedef_alim for each row execute function public._bag_gorev();

/* ---------- profil: unvan + mühür ad kartı ---------- */
alter table public.profiles add column if not exists unvan text;
grant update (unvan) on public.profiles to authenticated;

create or replace function public.unvan_kontrol() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.unvan is null or new.unvan is not distinct from (case when tg_op = 'UPDATE' then old.unvan end) then return new; end if;
  if auth.uid() is null or public.is_admin() then return new; end if;
  if not exists (select 1 from envanter e join esya_tanim d on d.id = e.esya_id
                 where e.user_id = new.id and e.esya_id = new.unvan and d.tur = 'unvan' and e.adet > 0) then
    raise exception 'owned_required: bu unvana sahip değilsin';
  end if;
  return new;
end $$;
drop trigger if exists unvan_kontrol on public.profiles;
create trigger unvan_kontrol before insert or update on public.profiles for each row execute function public.unvan_kontrol();

create or replace function public.ad_karti_kontrol() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.ad_karti is not null and new.ad_karti is distinct from (case when tg_op = 'UPDATE' then old.ad_karti end) then
    if auth.uid() is null or public.is_admin() then return new; end if;
    if new.ad_karti like 'adk-%' then
      if not exists (select 1 from envanter where user_id = new.id and esya_id = new.ad_karti and adet > 0) then
        raise exception 'owned_required: bu ad kartına sahip değilsin';
      end if;
    elsif not exists (select 1 from public.kart_sahip where user_id = new.id and kart_id = new.ad_karti) then
      raise exception 'owned_required: bu karta sahip değilsin';
    end if;
  end if;
  return new;
end $$;

/* ---------- geçiş hediyesi (herkese, 30 gün) ---------- */
insert into public.posta (baslik, govde, puan, onemli, ekler)
select 'Yeni kart sistemi hediyesi',
  'Kart sistemi ve mağaza yenilendi. Kartların, puanların, sayaçların ve süslerin aynen duruyor. Teşekkür olarak: 10 Işık Bileti, 300 Anı Parçası, 6 Mühür Kırığı ve 3 Mühür Taşı.',
  0, true,
  '[{"t":"esya","id":"bilet-isik","n":10},{"t":"esya","id":"ani","n":300},{"t":"esya","id":"tas-1","n":6},{"t":"esya","id":"tas-2","n":3}]'::jsonb
where not exists (select 1 from public.posta where baslik = 'Yeni kart sistemi hediyesi');

/* ---------- yetkiler: iç (_) fonksiyonlar istemciye kapalı ---------- */
do $$ declare f record; begin
  for f in select p.oid::regprocedure sig from pg_proc p
           where p.pronamespace = 'public'::regnamespace and p.proname like '\_%' and p.prosecdef loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
  end loop;
end $$;
revoke all on function public._kart_sinir(int), public._yukselis_bedel(int, int), public._etk_donem(text), public._shop_donem(text) from public, anon;
-- tetik fonksiyonları doğrudan çağrılamaz
revoke all on function public.unvan_kontrol() from public, anon, authenticated;
-- anonim kullanıcı yalnız okuma işlevlerini çağırabilir
revoke execute on function public.afis_cek(text, int, text, uuid), public.afis_sec(text, text), public.kart_seviye(text, int, text), public.kart_yuksel(text),
  public.kart_kaplama_sec(text, text), public.kart_favori(text, boolean), public.randevu_sec(text, int, int), public.randevu_durum(),
  public.lotm_ilerle(text, text, text), public.lotm_durum(), public.tingen_bitir(text[]), public.etk_gorev_al(text, text), public.etk_ortak_al(text, int),
  public.shop_buy(text, int, uuid, text, uuid), public.shop_istek(text, boolean), public.shop_gecmis(), public.envanter_durum() from public, anon;
