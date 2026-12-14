-- =====================================================================
-- HİKÂYE GÖREVLERİ: bölüm mühürleri + ilk okuma ödülü
-- Tasarım notu:
--   * Her hikâye bir "görev": 8 bölüm. Okuyucu bölüm başlığını geçtikçe
--     tarayıcı hikaye_bolum(hikaye, n) çağırır; sunucu SIRAYLA mühürler.
--   * Bölümler arası en az 20 sn (sunucu saati). Erken çağrı 'erken'
--     döner, ilerleme kaybolmaz; tarayıcı sonra tekrar dener.
--   * 8 bölüm mühürlenip son mühürden 20 sn geçince hikaye_bitir() ilk
--     okuma ödülünü verir: 40 puan + 150 macera XP. Hikâye başına bir kez.
--   * Günde en çok 3 hikâye ödülü (oyun günü 04:00). Sınır dolunca ödül
--     ertesi gün alınabilir; mühürler durur.
--   * Geçerli hikâyeler hikaye_liste tablosunda; tarayıcı bir şey veremez.
-- =====================================================================

create table if not exists hikaye_liste (
  hikaye text primary key,
  bolum smallint not null check (bolum between 1 and 15)
);
alter table hikaye_liste enable row level security;
drop policy if exists hikaye_liste_oku on hikaye_liste;
create policy hikaye_liste_oku on hikaye_liste for select to authenticated using (true);

insert into hikaye_liste (hikaye, bolum) values
('Kırmızı İplik',8),('Son Mektup',8),('Yağmurdan Sonra',8),('Veda Treni',8),('Gümüş Yüzük',8),('Yarım Kalan Şarkı',8),('Ay Işığında Söz',8),('Sakura Yağmuru',8),('Kalbimin Kapısı',8),('Gece Yarısı Buluşması',8),('Gölgelerin Hesabı',8),('Soğuk İntikam',8),('Kırık Ayna',8),('Küllerden Dönüş',8),('Siyah Kuğu',8),('Paslı Zincir',8),('Son Raunt',8),('Sessiz Tanık',8),('Zehirli Miras',8),('Enkaz',8),('Kunuri',8),('Kızıl Ufuk',8),('Sessiz Hendek',8),('Son Cephe',8),('Kar Altında',8),('İstiklal Yolu',8),('Sancak Altında',8),('Kurtuluş Vapuru',8),('Dicle''nin Kıyısında',8),('Zafer Şafağı',8)
on conflict (hikaye) do update set bolum = excluded.bolum;

create table if not exists hikaye_okuma (
  user_id uuid not null references auth.users(id) on delete cascade,
  hikaye text not null references hikaye_liste(hikaye) on update cascade,
  bolum smallint not null default 0,          -- mühürlenen bölüm sayısı (sırayla)
  basla timestamptz not null default now(),
  son timestamptz not null default now(),     -- son mühür
  bitti timestamptz,                           -- ödül alındı
  bitti_gun date,
  primary key (user_id, hikaye)
);
alter table hikaye_okuma enable row level security;
drop policy if exists hikaye_okuma_kendi on hikaye_okuma;
create policy hikaye_okuma_kendi on hikaye_okuma for select to authenticated using (user_id = auth.uid());
create index if not exists hikaye_okuma_gun on hikaye_okuma (user_id, bitti_gun);

create or replace function hikaye_durum()
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare u uuid := auth.uid(); g date := _oyun_gunu();
begin
  if u is null then raise exception 'auth'; end if;
  return jsonb_build_object(
    'liste', coalesce((select jsonb_agg(jsonb_build_object('h', o.hikaye, 'b', o.bolum, 'n', l.bolum, 'bitti', o.bitti is not null))
      from hikaye_okuma o join hikaye_liste l using (hikaye) where o.user_id = u), '[]'::jsonb),
    'bugun', (select count(*) from hikaye_okuma where user_id = u and bitti_gun = g),
    'sinir', 3, 'puan', 40, 'xp', 150, 'ara', 20);
end $$;

create or replace function hikaye_bolum(p_hikaye text, p_bolum int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); n int; r hikaye_okuma%rowtype; k int;
begin
  if u is null then raise exception 'auth'; end if;
  select bolum into n from hikaye_liste where hikaye = p_hikaye;
  if n is null or p_bolum is null or p_bolum < 1 or p_bolum > n then raise exception 'invalid'; end if;
  insert into hikaye_okuma (user_id, hikaye) values (u, p_hikaye) on conflict do nothing;
  select * into r from hikaye_okuma where user_id = u and hikaye = p_hikaye for update;
  if p_bolum <= r.bolum then
    return jsonb_build_object('ok', true, 'b', r.bolum, 'n', n);
  end if;
  if p_bolum > r.bolum + 1 then
    return jsonb_build_object('ok', false, 'hata', 'sira', 'b', r.bolum, 'n', n);
  end if;
  if r.bolum > 0 then
    k := ceil(20 - extract(epoch from (now() - r.son)));
    if k > 0 then return jsonb_build_object('ok', false, 'hata', 'erken', 'kalan', k, 'b', r.bolum, 'n', n); end if;
  end if;
  update hikaye_okuma set bolum = p_bolum, son = now(), basla = case when r.bolum = 0 then now() else basla end
    where user_id = u and hikaye = p_hikaye;
  return jsonb_build_object('ok', true, 'b', p_bolum, 'n', n, 'yeni', true);
end $$;

create or replace function hikaye_bitir(p_hikaye text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); g date := _oyun_gunu(); n int; r hikaye_okuma%rowtype; k int; b bigint;
begin
  if u is null then raise exception 'auth'; end if;
  select bolum into n from hikaye_liste where hikaye = p_hikaye;
  if n is null then raise exception 'invalid'; end if;
  select * into r from hikaye_okuma where user_id = u and hikaye = p_hikaye for update;
  if not found or r.bolum < n then return jsonb_build_object('ok', false, 'hata', 'eksik', 'b', coalesce(r.bolum, 0), 'n', n); end if;
  if r.bitti is not null then return jsonb_build_object('ok', false, 'hata', 'zaten'); end if;
  k := ceil(20 - extract(epoch from (now() - r.son)));
  if k > 0 then return jsonb_build_object('ok', false, 'hata', 'erken', 'kalan', k); end if;
  perform _wallet_ensure(u);
  select balance into b from wallets where user_id = u for update;
  if (select count(*) from hikaye_okuma where user_id = u and bitti_gun = g) >= 3 then
    return jsonb_build_object('ok', false, 'hata', 'sinir');
  end if;
  update hikaye_okuma set bitti = now(), bitti_gun = g where user_id = u and hikaye = p_hikaye;
  update wallets set balance = balance + 40, updated_at = now() where user_id = u returning balance into b;
  insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', 40, 'Hikâye: ' || p_hikaye);
  perform _macera_xp_ver(u, 150, 'hikaye:' || p_hikaye);
  return jsonb_build_object('ok', true, 'puan', 40, 'xp', 150, 'bakiye', b);
end $$;

revoke all on function hikaye_durum() from public, anon;
revoke all on function hikaye_bolum(text, int) from public, anon;
revoke all on function hikaye_bitir(text) from public, anon;
grant execute on function hikaye_durum() to authenticated;
grant execute on function hikaye_bolum(text, int) to authenticated;
grant execute on function hikaye_bitir(text) to authenticated;
revoke insert, update, delete on hikaye_okuma, hikaye_liste from anon, authenticated;
