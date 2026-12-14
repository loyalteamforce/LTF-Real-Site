-- ============================================================
-- ÇEKİLİŞ GEÇMİŞİ SUNUCUDA (önceden yalnız cihazda, localStorage 'ltfCekGecmis')
--
-- - kart_cek_gecmis: her çekilen kart bir satır (kim, hangi kart, kaç yıldız, ne zaman). Oyuncu yalnız kendi satırlarını okur.
-- - kart_cek(): şanslar, garantiler, fiyat ve iade AYNEN kalır. Tek fark: döngüde çekilen kart geçmişe yazılır
--   (aşağıda "YENİ" yorumlu tek satır).
-- - Geçmiş 6 aydan eski satırları tutmaz (kart_cek her çağrıda oyuncunun eski satırlarını siler).
-- ============================================================

begin;

create table if not exists public.kart_cek_gecmis (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  kart_id    text not null,
  nadirlik   smallint not null check (nadirlik between 3 and 5),
  created_at timestamptz not null default now()
);
create index if not exists kart_cek_gecmis_kullanici on public.kart_cek_gecmis (user_id, id desc);
alter table public.kart_cek_gecmis enable row level security;
drop policy if exists kart_cek_gecmis_kendi on public.kart_cek_gecmis;
create policy kart_cek_gecmis_kendi on public.kart_cek_gecmis for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.kart_cek_gecmis from anon, authenticated;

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
    insert into public.kart_sahip (user_id, kart_id) values (v_uid, k.id)
      on conflict (user_id, kart_id) do update set adet = kart_sahip.adet + 1, son = now();
    insert into public.kart_cek_gecmis (user_id, kart_id, nadirlik) values (v_uid, k.id, nad);   -- YENİ: geçmiş kaydı
    -- Kopya kart puan iadesi: 3★ 5 · 4★ 40 · 5★ 160 (bir çekiliş)
    ia := case when yeni then 0 when nad = 5 then 160 when nad = 4 then 40 else 5 end;
    v_iade := v_iade + ia;
    sonuc := sonuc || jsonb_build_object('id', k.id, 'ad', k.ad, 'rol', k.rol, 'hikaye', k.hikaye, 'donem', k.donem, 'nadirlik', nad, 'yeni', yeni, 'iade', ia);
  end loop;
  update public.kart_sans set pity5 = p5, pity4 = p4, toplam = tp, pity_ss = pss where user_id = v_uid;
  if v_iade > 0 then
    update public.wallets set balance = balance + v_iade, updated_at = now() where user_id = v_uid returning balance into v_bal;
  end if;
  begin
    insert into public.wallet_tx (user_id, kind, amount, note) values (v_uid, 'spend', v_fiyat * p_adet, 'Kart çekilişi ×' || p_adet);
    if v_iade > 0 then insert into public.wallet_tx (user_id, kind, amount, note) values (v_uid, 'iade', v_iade, 'Kopya kart iadesi'); end if;
  exception when others then null;
  end;
  delete from public.kart_cek_gecmis where user_id = v_uid and created_at < now() - interval '6 months';   -- YENİ: eski geçmişi temizle
  return jsonb_build_object('bakiye', v_bal, 'pity5', p5, 'pity4', p4, 'pity_ss', pss, 'iade', v_iade, 'kartlar', sonuc);
end;
$function$;

revoke all on function public.kart_cek(integer) from public, anon;
grant execute on function public.kart_cek(integer) to authenticated;

commit;
