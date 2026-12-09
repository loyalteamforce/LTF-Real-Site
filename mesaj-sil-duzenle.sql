-- Mesaj silme / düzenleme + küfür engeli (Supabase'de uygulandı)
alter table public.messages add column if not exists edited_at timestamptz;
-- public.kufur_var(text): Türkçe/İngilizce küfür kalıplarını yakalar (harf değişimleri, tekrarlar, noktalama hileleri dahil)
-- trigger mesaj_kufur: messages insert/update'te küfür varsa 'kufur' hatası verir
-- public.mesaj_sil(p_id bigint): sadece gönderen kendi mesajını siler
-- public.mesaj_duzenle(p_id bigint, p_body text): sadece gönderen düzenler, edited_at yazılır
-- Tam tanımlar için migration: mesaj_sil_duzenle_kufur, kufur_var_ince
