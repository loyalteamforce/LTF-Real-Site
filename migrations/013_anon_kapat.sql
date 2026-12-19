-- 013 · Giriş yapmamış ziyaretçi (anon) bu fonksiyonları çağıramaz; giriş yapmış kullanıcılar çağırabilir.
-- İç fonksiyon _muhur_odul için arama yolu sabitlenir. (Supabase güvenlik denetimi önerisi.)
-- Canlıya 2026-12-19'da uygulandı.
revoke execute on function public.afis_durum() from public, anon;
revoke execute on function public.etk_durum(text) from public, anon;
revoke execute on function public.kart_koleksiyon(uuid) from public, anon;
revoke execute on function public.posta_gonder(text,text,integer,uuid,integer,jsonb) from public, anon;
revoke execute on function public.posta_listem() from public, anon;
revoke execute on function public.shop_durum() from public, anon;
grant execute on function public.afis_durum(), public.etk_durum(text), public.kart_koleksiyon(uuid),
  public.posta_gonder(text,text,integer,uuid,integer,jsonb), public.posta_listem(), public.shop_durum() to authenticated;
do $$ begin
  if to_regprocedure('public._muhur_odul(integer)') is not null then
    execute 'alter function public._muhur_odul(integer) set search_path = public';
  end if;
end $$;
