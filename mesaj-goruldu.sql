-- Sohbet "Görüldü": mesajın okunduğu zaman (Supabase'e uygulandı: migration mesaj_goruldu)
alter table public.messages add column if not exists read_at timestamptz;
create index if not exists messages_unread_idx on public.messages(receiver_id, sender_id) where read_at is null;
create or replace function public.mesaj_goruldu(p_peer uuid)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare t timestamptz := now();
begin
  if auth.uid() is null then return null; end if;
  update public.messages set read_at = t
   where receiver_id = auth.uid() and sender_id = p_peer and read_at is null;
  return t;
end $$;
revoke all on function public.mesaj_goruldu(uuid) from public, anon;
grant execute on function public.mesaj_goruldu(uuid) to authenticated;
