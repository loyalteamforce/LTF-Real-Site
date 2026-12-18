-- Yerel sahte kullanıcılar (gerçek kişi değil). Eski sistemdeki durumu taklit eder.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@test.local'), ('00000000-0000-0000-0000-00000000000b', 'b@test.local'),
  ('00000000-0000-0000-0000-00000000000c', 'c@test.local'), ('00000000-0000-0000-0000-00000000000d', 'd@test.local');
insert into public.profiles (id, username, display_name, vitrin, ad_karti) values
  ('00000000-0000-0000-0000-00000000000a', 'testa', 'Test A', array['kr--1','kr--40'], 'kr--1'),
  ('00000000-0000-0000-0000-00000000000b', 'testb', 'Test B', null, null),
  ('00000000-0000-0000-0000-00000000000c', 'testc', 'Test C', null, null),
  ('00000000-0000-0000-0000-00000000000d', 'testd', 'Test D', null, null);
insert into public.wallets values ('00000000-0000-0000-0000-00000000000a', 250000), ('00000000-0000-0000-0000-00000000000b', 5000),
  ('00000000-0000-0000-0000-00000000000c', 100), ('00000000-0000-0000-0000-00000000000d', 0);
insert into public.kart_sans values ('00000000-0000-0000-0000-00000000000a', 46, 9, 300, 211), ('00000000-0000-0000-0000-00000000000b', 53, 1, 80, 40);
insert into public.toz_bakiye values ('00000000-0000-0000-0000-00000000000a', 1000), ('00000000-0000-0000-0000-00000000000b', 224);
-- eski sınırlarla: seviye ≤ 20 + 10·yükseliş
insert into public.kart_sahip (user_id, kart_id, adet, seviye, yukselis) values
  ('00000000-0000-0000-0000-00000000000a', 'kr--1', 12, 30, 1), ('00000000-0000-0000-0000-00000000000a', 'kr--40', 1, 80, 6),
  ('00000000-0000-0000-0000-00000000000a', 'ltf--kagari', 3, 20, 0), ('00000000-0000-0000-0000-00000000000a', 'kr--10', 2, 40, 2),
  ('00000000-0000-0000-0000-00000000000b', 'kr--2', 7, 1, 0), ('00000000-0000-0000-0000-00000000000b', 'kr--50', 1, 1, 0);
insert into public.magaza_sahip values ('00000000-0000-0000-0000-00000000000a', 'rozet-yildiz', now()), ('00000000-0000-0000-0000-00000000000b', 'tema-gece', now());
insert into public.toz_kayit (user_id, miktar, neden, urun, kart_id) values ('00000000-0000-0000-0000-00000000000a', -30, 'magaza', 'kart4', 'kr--20');
insert into public.kart_cek_gecmis (user_id, kart_id, nadirlik) values ('00000000-0000-0000-0000-00000000000a', 'kr--1', 5);
insert into public.friendships (requester_id, addressee_id, status) values ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', 'accepted');
