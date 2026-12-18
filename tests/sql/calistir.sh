#!/usr/bin/env bash
# Yerel test: taban + sahte veri + bütün migrasyonlar (tek işlem) + işlev / kötüye kullanım testleri.
# Kullanım: tests/sql/calistir.sh   (PG: -h /tmp -p 5499 -U postgres)
set -euo pipefail
cd "$(dirname "$0")/../.."
P="psql -h ${PGHOST:-/tmp} -p ${PGPORT:-5499} -U postgres -v ON_ERROR_STOP=1 -q"
$P -d postgres -c "drop database if exists ltf_test" -c "create database ltf_test" >/dev/null
$P -d ltf_test -f tests/sql/000_yerel_taban.sql >/dev/null
$P -d ltf_test -f tests/sql/001_yerel_tohum.sql >/dev/null
# prod komutuyla aynı: bütün migrasyonlar tek işlemde
cat migrations/0*.sql > /tmp/ltf_hepsi.sql
$P -d ltf_test --single-transaction -f /tmp/ltf_hepsi.sql 2>&1 | grep -v '^$' || true
$P -d ltf_test -f tests/sql/islev_testi.sql
