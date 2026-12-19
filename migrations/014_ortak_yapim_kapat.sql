-- 014: Date A Live ve Lord of the Mysteries ortak yapımını kapat (telif riski).
-- Hiçbir satır silinmez; yalnız kapatılır. Geri açmak için aktif = true / bitis ileri tarih.
begin;
update public.afis set aktif = false where seri in ('dal', 'lotm');
update public.etk set bitis = least(bitis, now()) where seri in ('dal', 'lotm');
update public.kartlar set aktif = false where seri in ('dal', 'lotm');
update public.shop_items set aktif = false
  where sekme in ('dal', 'tingen')
     or id in ('mal-randevu', 'kap-klein-palto', 'kap-tohka-okul')
     or odul::text ~ '(dal--|lotm--|"oz-|"formul-|"randevu")';
commit;
