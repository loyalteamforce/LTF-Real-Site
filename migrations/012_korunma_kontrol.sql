-- 012 · Koruma ölçümü (SONRA). 000 ile karşılaştırır; tek fark bile varsa hata → hepsi geri alınır.
do $$
declare r record; sonra numeric; fark int;
begin
  for r in select * from _korunma_once loop
    execute case r.k
      when 'kart_satir' then 'select count(*) from public.kart_sahip s join _korunma_kart o using (user_id, kart_id)'
      when 'kart_adet' then 'select coalesce(sum(s.adet),0) from public.kart_sahip s join _korunma_kart o using (user_id, kart_id)'
      when 'kart_seviye' then 'select coalesce(sum(s.seviye),0) from public.kart_sahip s join _korunma_kart o using (user_id, kart_id)'
      when 'kart_yukselis' then 'select coalesce(sum(s.yukselis),0) from public.kart_sahip s join _korunma_kart o using (user_id, kart_id)'
      when 'kart_kristal' then 'select coalesce(sum(s.rutbe),0) from public.kart_sahip s join _korunma_kart o using (user_id, kart_id)'
      when 'puan' then 'select coalesce(sum(balance),0) from public.wallets'
      when 'toz' then 'select coalesce(sum(toz),0) from public.toz_bakiye'
      when 'pity5' then 'select coalesce(sum(pity5),0) from public.kart_sans'
      when 'pity4' then 'select coalesce(sum(pity4),0) from public.kart_sans'
      when 'toplam_cekilis' then 'select coalesce(sum(toplam),0) from public.kart_sans'
      when 'pity_ss' then 'select coalesce(sum(pity_ss),0) from public.kart_sans'
      when 'magaza_sahip' then 'select count(*) from public.magaza_sahip'
      when 'cekilis_gecmis' then 'select count(*) from public.kart_cek_gecmis'
      when 'vitrin' then 'select count(*) from public.profiles where vitrin is not null'
      when 'ad_karti' then 'select count(*) from public.profiles where ad_karti is not null'
      when 'posta_durum' then 'select count(*) from public.posta_durum'
    end into sonra;
    if sonra is distinct from r.v then raise exception 'KORUNMA HATASI: % önce=% sonra=%', r.k, r.v, sonra; end if;
  end loop;
  -- kullanıcı/kart bazında: hiçbir satır kaybolmadı, adet/seviye/yükseliş aynı, rütbe ≥ eski kristal,
  -- seviye yeni sınırın içinde
  select count(*) into fark from _korunma_kart o left join public.kart_sahip s using (user_id, kart_id)
   where s.user_id is null or s.adet <> o.adet or s.seviye <> o.seviye or s.yukselis <> o.yukselis or s.rutbe < o.kristal
      or s.seviye > public._kart_sinir(s.yukselis);
  if fark > 0 then raise exception 'KORUNMA HATASI: % kart satırı farklı', fark; end if;
  -- yeni garanti: eski Sınırlı Seri sayacı ≥ 90 olan herkes garantili
  if exists (select 1 from public.kart_sans where coalesce(pity_ss, 0) >= 90 and not l_garanti) then
    raise exception 'KORUNMA HATASI: garanti eşlemesi eksik';
  end if;
  raise notice 'KORUNMA TAMAM: % ölçüm, % kart satırı birebir', (select count(*) from _korunma_once), (select count(*) from _korunma_kart);
end $$;
