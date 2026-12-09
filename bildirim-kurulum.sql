-- Bildirimler: arkadaşlık ve puan değişiklikleri canlı gelsin (Supabase'e uygulandı: migration bildirim_realtime).
-- Satır güvenliği (RLS) geçerli: herkes sadece kendi satırlarının değişikliğini alır.
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename='friendships') then
    alter publication supabase_realtime add table public.friendships; end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename='wallet_tx') then
    alter publication supabase_realtime add table public.wallet_tx; end if;
end $$;
