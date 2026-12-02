#!/usr/bin/env bash
# Keyrir prófin, hverja skrá á tómum gagnagrunni. Þarf Postgres og notanda sem má búa til gagnagrunn.
#   PGHOST=127.0.0.1 PGUSER=dev PGPASSWORD=dev db/test/run.sh
set -euo pipefail
cd "$(dirname "$0")/.."
DB=uppbod_test
for skra in test/test.sql test/test_kaflar.sql; do
  psql -q -d postgres -c "drop database if exists $DB" -c "create database $DB"
  psql -q -d "$DB" -v ON_ERROR_STOP=1 -c "do \$\$ begin
    if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
    if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  end \$\$"
  psql -q -d "$DB" -v ON_ERROR_STOP=1 -f 01_schema.sql -f 02_functions.sql
  psql -d "$DB" -v ON_ERROR_STOP=1 -f "$skra" 2>&1 | grep -E "NOTICE|ERROR|FALL|STÓÐUST" | sed "s/^psql:[^ ]* NOTICE:  //"
done
