-- 003 · Afişler (banner) + 50/50 + garanti, bilet ya da puanla çekiliş, tekrar/çift istek koruması
-- Şanslar DEĞİŞMEZ: 5★ %0,6 · 74'ten sonra her çekilişte +%6 · 90'da kesin · 4★ %5,1 · her 10'da bir kesin.
-- Yeni: sınırlı / ortak yapım afişlerinde öne çıkan 5★ için 50/50; kaybedilirse sonraki 5★ öne çıkan kesin.
-- Sınırlı afişlerin sayacı ortak (LTF + DAL + LotM birbirine taşınır); kalıcı afişin sayacı ayrı.

create table if not exists public.afis (
  id text primary key,
  tur text not null check (tur in ('standart','sinirli','collab')),
  seri text references public.kart_seri(id),
  ad_tr text not null, ad_en text not null,
  alt_tr text, alt_en text,
  one5 text[] not null default '{}',     -- seçilebilir öne çıkan 5★'lar (ilki varsayılan)
  one4 text[] not null default '{}',     -- öne çıkan 4★'lar (4★'ların yarısı bunlardan)
  bilet text not null references public.esya_tanim(id),
  bas timestamptz not null default now(), bitis timestamptz,
  aktif boolean not null default true,
  sira int not null default 0,
  gorsel text
);
alter table public.afis enable row level security;
drop policy if exists afis_oku on public.afis;
create policy afis_oku on public.afis for select using (true);
grant select on public.afis to anon, authenticated;

-- Kullanıcının sınırlı afişlerdeki sayaçları + seçtiği öne çıkan kart
alter table public.kart_sans
  add column if not exists l_pity5 int not null default 0,
  add column if not exists l_pity4 int not null default 0,
  add column if not exists l_garanti boolean not null default false,
  add column if not exists secim jsonb not null default '{}'::jsonb;   -- {afis_id: kart_id}

-- Eşleme: eski "Sınırlı Seri garanti sayacı" (pity_ss, 250'de kesin) 90 ve üstündeyse
-- yeni sistemde bir sonraki 5★ kesin öne çıkan olur. Eski sayaç sütunu silinmez.
update public.kart_sans set l_garanti = true where coalesce(pity_ss, 0) >= 90 and not l_garanti;

alter table public.kart_cek_gecmis
  add column if not exists afis text,
  add column if not exists one boolean;     -- 5★ öne çıkan mıydı (50/50 kazanıldı/garanti)

-- Tekrar / çift tıklama koruması: aynı istek kimliği ikinci kez gelirse ilk sonuç döner
create table if not exists public.cekilis_istek (
  istek uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  sonuc jsonb, created_at timestamptz not null default now()
);
create index if not exists cekilis_istek_user_idx on public.cekilis_istek (user_id, created_at desc);
alter table public.cekilis_istek enable row level security;   -- politika yok: yalnız fonksiyonlar

create or replace function public._cek_havuz(nad int, ser text[], ozel text[]) returns public.kartlar
language plpgsql security definer set search_path = public as $$
declare k kartlar%rowtype;
begin
  if ozel is not null and cardinality(ozel) > 0 then
    select * into k from kartlar where id = any(ozel) and aktif and nadirlik = nad order by random() limit 1;
    if found then return k; end if;
  end if;
  select * into k from kartlar where aktif and nadirlik = nad and seri = any(ser) order by random() limit 1;
  return k;
end $$;

create or replace function public.afis_cek(p_afis text, p_adet int, p_odeme text default 'puan', p_istek uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  u uuid := auth.uid(); a afis%rowtype; s kart_sans%rowtype;
  fiyat constant int := 160; bal bigint; bil bigint;
  lim boolean; p5 int; p4 int; gar boolean; tp int;
  i int; r double precision; ch5 double precision; nad int; one boolean; hedef5 text;
  k record; yeni boolean; once int; ia int; v_iade int := 0; tz int; v_toz int := 0; rb int;
  v_kartlar jsonb := '[]'::jsonb; out jsonb; eski jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  if p_adet not in (1, 10) then raise exception 'invalid'; end if;
  if p_odeme not in ('puan','bilet') then raise exception 'invalid'; end if;
  -- aynı kullanıcının çekilişleri sırayla işlenir (paralel istek yarışına karşı)
  perform pg_advisory_xact_lock(hashtextextended('cek:' || u::text, 0));
  if p_istek is not null then
    select sonuc into eski from cekilis_istek where istek = p_istek and user_id = u;
    if found then return eski || jsonb_build_object('tekrar', true); end if;
    if exists (select 1 from cekilis_istek where istek = p_istek) then raise exception 'invalid'; end if;
  end if;
  if (select count(*) from cekilis_istek where user_id = u and created_at > now() - interval '1 minute') >= 30 then
    raise exception 'yavas';
  end if;
  select * into a from afis where id = p_afis and aktif and bas <= now() and (bitis is null or bitis > now());
  if not found then raise exception 'kapali'; end if;
  lim := a.tur <> 'standart';

  if p_odeme = 'puan' then
    perform _wallet_ensure(u);
    update wallets set balance = balance - fiyat * p_adet, updated_at = now()
      where user_id = u and balance >= fiyat * p_adet returning balance into bal;
    if not found then raise exception 'insufficient'; end if;
    insert into wallet_tx (user_id, kind, amount, note) values (u, 'spend', fiyat * p_adet, left('Çekiliş: ' || a.ad_tr || ' ×' || p_adet, 60));
  else
    bil := _esya_harca(u, a.bilet, p_adet, 'cekilis:' || a.id);
    bal := coalesce((select balance from wallets where user_id = u), 0);
  end if;

  insert into kart_sans (user_id) values (u) on conflict (user_id) do nothing;
  select * into s from kart_sans where user_id = u for update;
  if lim then p5 := s.l_pity5; p4 := s.l_pity4; else p5 := s.pity5; p4 := s.pity4; end if;
  gar := s.l_garanti; tp := s.toplam;
  hedef5 := coalesce(s.secim->>a.id, a.one5[1]);
  if hedef5 is not null and not (hedef5 = any(a.one5)) then hedef5 := a.one5[1]; end if;

  for i in 1..p_adet loop
    p5 := p5 + 1; p4 := p4 + 1; tp := tp + 1;
    ch5 := 0.006 + greatest(0, p5 - 73) * 0.06;
    r := random();
    if p5 >= 90 or r < ch5 then nad := 5;
    elsif p4 >= 10 or r < ch5 + 0.051 then nad := 4;
    else nad := 3; end if;
    if nad = 5 then p5 := 0; p4 := 0; elsif nad = 4 then p4 := 0; end if;
    one := null;
    if nad = 5 and lim and hedef5 is not null then
      if gar or random() < 0.5 then
        select * into k from kartlar where id = hedef5; one := true; gar := false;
      else
        k := _cek_havuz(5, array['kronik'], null); one := false; gar := true;
      end if;
    elsif nad = 5 then
      k := _cek_havuz(5, array['kronik'], null);
    elsif nad = 4 and lim and cardinality(a.one4) > 0 and random() < 0.5 then
      k := _cek_havuz(4, array['kronik'], a.one4);
    else
      k := _cek_havuz(nad, array['kronik'], null);
    end if;

    select adet, rutbe into once, rb from kart_sahip where user_id = u and kart_id = k.id;
    yeni := once is null;
    insert into kart_sahip (user_id, kart_id) values (u, k.id)
      on conflict (user_id, kart_id) do update set adet = kart_sahip.adet + 1, son = now(),
        rutbe = case when k.seri = 'lotm' then kart_sahip.rutbe else least(6, kart_sahip.rutbe + 1) end;
    insert into kart_cek_gecmis (user_id, kart_id, nadirlik, afis, one) values (u, k.id, nad, a.id, one);
    -- kopya: puan iadesi (eskisi gibi) + Yıldız Tozu (en yüksek rütbede daha çok)
    ia := case when yeni then 0 when nad = 5 then 160 when nad = 4 then 40 else 5 end;
    tz := case when yeni then 0 else _toz_kopya(nad, case when coalesce(rb, 0) >= 6 then 7 else coalesce(once, 0) end) end;
    v_iade := v_iade + ia; v_toz := v_toz + tz;
    v_kartlar := v_kartlar || jsonb_build_object('id', k.id, 'ad', k.ad, 'rol', k.rol, 'hikaye', k.hikaye, 'donem', k.donem,
      'seri', k.seri, 'nadirlik', nad, 'yeni', yeni, 'iade', ia, 'toz', tz, 'one', one);
  end loop;

  if lim then update kart_sans set l_pity5 = p5, l_pity4 = p4, l_garanti = gar, toplam = tp where user_id = u;
  else update kart_sans set pity5 = p5, pity4 = p4, toplam = tp, l_garanti = gar where user_id = u; end if;
  if v_iade > 0 then
    perform _wallet_ensure(u);
    update wallets set balance = balance + v_iade, updated_at = now() where user_id = u returning balance into bal;
    insert into wallet_tx (user_id, kind, amount, note) values (u, 'earn', v_iade, 'Kopya kart iadesi');
  end if;
  if v_toz > 0 then
    insert into toz_bakiye (user_id, toz) values (u, v_toz) on conflict (user_id) do update set toz = toz_bakiye.toz + excluded.toz, updated_at = now();
    insert into toz_kayit (user_id, miktar, neden) values (u, v_toz, 'kopya');
  end if;
  delete from kart_cek_gecmis where user_id = u and created_at < now() - interval '6 months';
  delete from cekilis_istek where user_id = u and created_at < now() - interval '2 days';
  out := jsonb_build_object('afis', a.id, 'bakiye', bal, 'bilet', _esya_adet(u, a.bilet),
    'pity5', p5, 'pity4', p4, 'garanti', gar, 'iade', v_iade, 'toz', v_toz, 'kartlar', v_kartlar,
    -- eski istemciler için
    'pity_ss', 0);
  insert into cekilis_istek (istek, user_id, sonuc) values (coalesce(p_istek, gen_random_uuid()), u, out);
  return out;
end $$;

-- Eski istemci uyumu: kart_cek → kalıcı afiş, puanla
create or replace function public.kart_cek(p_adet integer) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  return afis_cek('standart', p_adet, 'puan', null);
end $$;

create or replace function public.afis_sec(p_afis text, p_kart text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); a afis%rowtype;
begin
  if u is null then raise exception 'auth'; end if;
  select * into a from afis where id = p_afis and aktif;
  if not found or not (p_kart = any(a.one5)) then raise exception 'invalid'; end if;
  insert into kart_sans (user_id) values (u) on conflict (user_id) do nothing;
  update kart_sans set secim = secim || jsonb_build_object(p_afis, p_kart) where user_id = u;
  return jsonb_build_object('afis', p_afis, 'kart', p_kart);
end $$;

create or replace function public.afis_durum() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); s kart_sans%rowtype;
begin
  if u is not null then select * into s from kart_sans where user_id = u; end if;
  return jsonb_build_object(
    'afisler', coalesce((select jsonb_agg(to_jsonb(a) order by a.sira) from afis a
       where a.aktif and a.bas <= now() and (a.bitis is null or a.bitis > now())), '[]'::jsonb),
    'sayac', jsonb_build_object(
       'standart', jsonb_build_object('pity5', coalesce(s.pity5, 0), 'pity4', coalesce(s.pity4, 0)),
       'sinirli', jsonb_build_object('pity5', coalesce(s.l_pity5, 0), 'pity4', coalesce(s.l_pity4, 0), 'garanti', coalesce(s.l_garanti, false))),
    'secim', coalesce(s.secim, '{}'::jsonb),
    'oran', jsonb_build_object('t5', 0.006, 't4', 0.051, 'yumusak', 74, 'kesin', 90, 'kesin4', 10, 'adim', 0.06, 'one', 0.5),
    'bilet', case when u is null then '{}'::jsonb else jsonb_build_object(
       'bilet-seyir', _esya_adet(u, 'bilet-seyir'), 'bilet-isik', _esya_adet(u, 'bilet-isik')) end,
    'puan', case when u is null then 0 else coalesce((select balance from wallets where user_id = u), 0) end);
end $$;

-- Afiş kayıtları (kart listesi 005/006'da eklenir; one5/one4 orada güncellenir)
insert into public.afis (id, tur, seri, ad_tr, ad_en, alt_tr, alt_en, one5, one4, bilet, sira) values
  ('standart', 'standart', 'kronik', 'Yıldız Çekilişi', 'Starlight Draw', 'Kalıcı · Kronik kartları', 'Standard · Chronicle cards', '{}', '{}', 'bilet-seyir', 9),
  ('ltf', 'sinirli', 'ltf', 'Sınırlı Seri', 'Limited Series', 'Öne çıkan 5★ kartı sen seç', 'Pick the featured 5★',
    array['ltf--kagari','ltf--tsukiyo','ltf--asahi','ltf--hoshina','ltf--hanami','ltf--hakari','ltf--ruri','ltf--rin','ltf--mamori','ltf--yuzuki','ltf--konoha','ltf--kikyou'],
    '{}', 'bilet-isik', 1)
on conflict (id) do nothing;
