-- ============================================================
-- AD KARTLARI: sahip olunan karakter kartının görseli profil başlığında ve arkadaş listesinde
-- Tasarım notu:
--   - profiles.ad_karti = kartlar.id (null = yok). Herkes okuyabilir (profil gibi).
--   - Takmak için o karta sahip olmak gerekir (kart_sahip). Kontrol sunucuda, tetikleyicide;
--     tarayıcı ne yazarsa yazsın sahip değilse 'owned_required' hatası.
--   - Puan / cüzdan / çekiliş mantığına dokunulmaz. Yeni ödül yok, sadece görünüm.
-- ============================================================
alter table public.profiles add column if not exists ad_karti text;

create or replace function public.ad_karti_kontrol()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.ad_karti is not null and new.ad_karti is distinct from (case when tg_op = 'UPDATE' then old.ad_karti end) then
    if auth.uid() is null or public.is_admin() then return new; end if;
    if not exists (select 1 from public.kart_sahip where user_id = new.id and kart_id = new.ad_karti) then
      raise exception 'owned_required: bu karta sahip değilsin';
    end if;
  end if;
  return new;
end $$;
revoke all on function public.ad_karti_kontrol() from public, anon, authenticated;

drop trigger if exists ad_karti_kontrol on public.profiles;
create trigger ad_karti_kontrol before insert or update of ad_karti on public.profiles
  for each row execute function public.ad_karti_kontrol();

-- profiles sütun bazlı izinle çalışıyor: diğer görünüm sütunları (pf_tema vb.) gibi aç
grant select (ad_karti), update (ad_karti) on public.profiles to authenticated;
