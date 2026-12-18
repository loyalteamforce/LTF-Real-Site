#!/usr/bin/env bash
# Paralel kötüye kullanım testi: aynı kullanıcı aynı anda N bağlantıdan istek atar.
# calistir.sh sonrası çalıştır (ltf_test veritabanı hazır olmalı).
set -uo pipefail
P="psql -h ${PGHOST:-/tmp} -p ${PGPORT:-5499} -U postgres -d ltf_test -qtA"
D='00000000-0000-0000-0000-00000000000d'
J="select set_config('request.jwt.claims', '{\"sub\":\"$D\"}', false);"
$P -c "update wallets set balance = 1600 where user_id = '$D'; delete from cekilis_istek where user_id = '$D'; delete from shop_purchases where user_id = '$D';
       insert into kart_sans (user_id) values ('$D') on conflict do nothing;" >/dev/null
# 1) 20 paralel 10'lu çekiliş, puan yalnız bir 10'luya yetiyor
for i in $(seq 1 20); do $P -c "$J select afis_cek('standart', 10, 'puan', null)" >/dev/null 2>&1 & done; wait
$P -c "select 'paralel çekiliş: bakiye ' || balance || ' (≥0), çekiliş sayısı ' || (select count(*) from kart_cek_gecmis where user_id = '$D') || ' (beklenen 10)' from wallets where user_id = '$D'"
# 2) aynı istek kimliğiyle 20 paralel çekiliş → tek ücret
$P -c "update wallets set balance = 3200 where user_id = '$D'; delete from cekilis_istek where user_id = '$D';" >/dev/null
U=$(cat /proc/sys/kernel/random/uuid)
for i in $(seq 1 20); do $P -c "$J select afis_cek('standart', 10, 'puan', '$U')" >/dev/null 2>&1 & done; wait
$P -c "select 'paralel aynı istek: bakiye ' || balance || ' (beklenen 1600 + iade)' from wallets where user_id = '$D'"
# 3) günde 1 sınırlı ürünü 20 paralel alma → en çok 1
$P -c "update wallets set balance = 100000 where user_id = '$D';" >/dev/null
for i in $(seq 1 20); do $P -c "$J select shop_buy('gun-bedava', 1, null, null, null)" >/dev/null 2>&1 & done; wait
$P -c "select 'paralel günlük ücretsiz: ' || count(*) || ' alım (beklenen 1)' from shop_purchases where user_id = '$D' and item_id = 'gun-bedava'"
# 4) tek seferlik paket: 20 paralel → 1
for i in $(seq 1 20); do $P -c "$J select shop_buy('paket-baslangic', 1, null, null, null)" >/dev/null 2>&1 & done; wait
$P -c "select 'paralel tek seferlik paket: ' || count(*) || ' alım, bakiye ' || (select balance from wallets where user_id = '$D') || ' (beklenen 1 alım, 99100)' from shop_purchases where user_id = '$D' and item_id = 'paket-baslangic'"
# 5) posta hediyesini 20 paralel alma → 1 kez
PID=$($P -c "select id from posta where baslik = 'Yeni kart sistemi hediyesi'")
for i in $(seq 1 20); do $P -c "$J select posta_al($PID)" >/dev/null 2>&1 & done; wait
$P -c "select 'paralel posta alma: ' || coalesce((select adet from envanter where user_id = '$D' and esya_id = 'bilet-isik'),0) || ' Işık Bileti (beklenen paket 5 + posta 10 = 15)'"
# 6) etkinlik görevini 20 paralel alma → 1 kez
$P -c "insert into giris_kayit (user_id, gun, sira, puan) values ('$D', _oyun_gunu(), 1, 10) on conflict do nothing" >/dev/null
for i in $(seq 1 20); do $P -c "$J select etk_gorev_al('dal-deprem', 'giris')" >/dev/null 2>&1 & done; wait
$P -c "select 'paralel görev alma: ' || coalesce((select adet from envanter where user_id = '$D' and esya_id = 'jeton-deprem'),0) || ' kristal (beklenen 10)'"
# 7) mesaj ödülünü 20 paralel alma → 1 kez
$P -c "delete from mesaj_kayit where user_id = '$D'" >/dev/null
A0=$($P -c "select coalesce((select adet from envanter where user_id = '$D' and esya_id = 'bilet-seyir'),0)")
for i in $(seq 1 20); do $P -c "$J select mesaj_bitir('nehir-dukkan', array['okudum','son'])" >/dev/null 2>&1 & done; wait
$P -c "select 'paralel mesaj ödülü: +' || (coalesce((select adet from envanter where user_id = '$D' and esya_id = 'bilet-seyir'),0) - $A0) || ' Seyir Bileti (beklenen +1)'"
