-- 000 · Koruma ölçümü (ÖNCE). Bütün migrasyonlar TEK işlemde çalıştırılır (psql --single-transaction).
-- Burada sahip olunan her şeyin sayısı alınır; 012 aynı sayıları yeniden alır ve en küçük fark varsa
-- hata verir → işlemin tamamı geri alınır, prod hiç değişmez.
create temp table _korunma_once on commit drop as
select 'kart_satir' k, count(*)::numeric v from public.kart_sahip
union all select 'kart_adet', coalesce(sum(adet), 0) from public.kart_sahip
union all select 'kart_seviye', coalesce(sum(seviye), 0) from public.kart_sahip
union all select 'kart_yukselis', coalesce(sum(yukselis), 0) from public.kart_sahip
union all select 'kart_kristal', coalesce(sum(least(6, greatest(0, adet - 1))), 0) from public.kart_sahip
union all select 'puan', coalesce(sum(balance), 0) from public.wallets
union all select 'toz', coalesce(sum(toz), 0) from public.toz_bakiye
union all select 'pity5', coalesce(sum(pity5), 0) from public.kart_sans
union all select 'pity4', coalesce(sum(pity4), 0) from public.kart_sans
union all select 'toplam_cekilis', coalesce(sum(toplam), 0) from public.kart_sans
union all select 'pity_ss', coalesce(sum(pity_ss), 0) from public.kart_sans
union all select 'magaza_sahip', count(*) from public.magaza_sahip
union all select 'cekilis_gecmis', count(*) from public.kart_cek_gecmis
union all select 'vitrin', count(*) from public.profiles where vitrin is not null
union all select 'ad_karti', count(*) from public.profiles where ad_karti is not null
union all select 'posta_durum', count(*) from public.posta_durum;
-- kullanıcı başına kart parmak izi (her kullanıcının her kartı aynı adet/seviye/yükselişte kalmalı)
create temp table _korunma_kart on commit drop as
select user_id, kart_id, adet, seviye, yukselis, least(6, greatest(0, adet - 1)) kristal from public.kart_sahip;
