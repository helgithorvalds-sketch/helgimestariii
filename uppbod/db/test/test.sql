-- Próf á uppboðsreglunum. Keyrt með db/test/run.sh á tómum gagnagrunni.
\set ON_ERROR_STOP on
\set QUIET on
set client_min_messages = warning;

create schema if not exists t;
grant usage on schema t to anon;

-- Keyrir SQL og skilar villuboðunum (eða null ef allt gekk).
create function t.villa(p_sql text) returns text language plpgsql as $$
begin execute p_sql; return null; exception when others then return sqlerrm; end $$;

-- Færir tímasetningarnar þannig að "núna" lendi í tilteknum fasa.
create function t.fasi(p text) returns void language plpgsql as $$
declare
  n timestamptz := clock_timestamp();
  d interval := interval '1 day';
begin
  update uppbod.kafli set lokar_framlengt = null;
  if p = 'forskodun' then
    update uppbod.stilling set verd_birtast = n + d, verd_hverfa = n + 2*d, verd_aftur = n + 3*d, lokar = n + 4*d;
  elsif p = 'opid' then
    update uppbod.stilling set verd_birtast = n - d, verd_hverfa = n + 2*d, verd_aftur = n + 3*d, lokar = n + 4*d;
  elsif p = 'lokad' then
    update uppbod.stilling set verd_birtast = n - 2*d, verd_hverfa = n - d, verd_aftur = n + 3*d, lokar = n + 4*d;
  elsif p = 'lokasprettur' then
    update uppbod.stilling set verd_birtast = n - 3*d, verd_hverfa = n - 2*d, verd_aftur = n - d, lokar = n + 4*d;
  elsif p = 'buid' then
    update uppbod.stilling set verd_birtast = n - 4*d, verd_hverfa = n - 3*d, verd_aftur = n - 2*d, lokar = n - d;
  else
    raise exception 'óþekktur fasi %', p;
  end if;
end $$;

-- Flokkur n úr stöðu fyrirtækis.
create function t.fl(p_lykill text, p_id int) returns jsonb language sql as $$
  select x from jsonb_array_elements(public.uppbod_stada(p_lykill)->'flokkar') x where (x->>'id')::int = p_id
$$;

create function t.ok(p_cond boolean, p_msg text) returns void language plpgsql as $$
begin
  if p_cond is not true then raise exception 'FALL: %', p_msg; end if;
  raise notice 'ok   %', p_msg;
end $$;

set client_min_messages = notice;

-- ───────── Gögn ─────────
insert into uppbod.stilling (verd_birtast, verd_hverfa, verd_aftur, lokar, stjorn_lykill)
values ('2026-12-07 09:00+00', '2026-12-14 09:00+00', '2026-12-16 09:00+00', '2026-12-18 12:00+00', repeat('s', 64));

insert into uppbod.kafli (rod, nafn, byrjunarverd) values (1, 'Vagnar', 60000), (2, 'Svefn', 15000);

insert into uppbod.flokkur (id, kafli_rod, rod, nafn, lysing, byrjunarverd) values
  (1, 1, 1, 'Barnavagnar og kerrur', 'Stærstu kaupin', 40000),
  (2, 1, 2, 'Bílstólar', 'Skylda', 40000),
  (3, 2, 1, 'Svefnráðgjöf', 'Barnið sefur illa', 15000);

insert into uppbod.fyrirtaeki (id, nafn, netfang, kodi, lykill) values
  ('00000000-0000-0000-0000-00000000000a', 'Alfa ehf.', 'alfa@alfa.is', 'AAAAAAAA', repeat('a', 64)),
  ('00000000-0000-0000-0000-00000000000b', 'Beta ehf.', 'Beta@beta.is', 'BBBBBBBB', repeat('b', 64)),
  ('00000000-0000-0000-0000-00000000000c', 'Gamma ehf.', 'gamma@gamma.is', 'CCCCCCCC', repeat('c', 64));

insert into uppbod.ahugi (fyrirtaeki_id, flokkur_id, passar) values
  ('00000000-0000-0000-0000-00000000000a', 1, true),
  ('00000000-0000-0000-0000-00000000000a', 2, true),
  ('00000000-0000-0000-0000-00000000000b', 1, true),
  ('00000000-0000-0000-0000-00000000000c', 1, true),
  ('00000000-0000-0000-0000-00000000000c', 3, true);

\set A '''aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'''
\set B '''bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'''
\set C '''cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc'''
\set S '''ssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssss'''

-- ───────── Aðgangur ─────────
select t.ok(t.villa($$select public.uppbod_stada('rangur-lykill')$$) = 'UPPBOD:olykill', 'rangur lykill kemst ekki inn');
select t.ok(t.villa($$select public.uppbod_stada(null)$$) = 'UPPBOD:olykill', 'tómur lykill kemst ekki inn');
select t.ok(public.uppbod_stada(:A)->'fyrirtaeki'->>'nafn' = 'Alfa ehf.', 'réttur lykill sér sitt fyrirtæki');
select t.ok((select sidast_inni is not null from uppbod.fyrirtaeki where nafn = 'Alfa ehf.'), 'innskráning er skráð');

-- ───────── Forskoðun ─────────
select t.fasi('forskodun');
select t.ok(public.uppbod_stada(:A)->>'fasi' = 'forskodun', 'fasi er forskoðun');
select t.ok(t.fl(:A, 1)->'byrjunarverd' = 'null', 'byrjunarverð er falið í forskoðun');
select t.ok((t.fl(:A, 1)->>'passar')::boolean and not (t.fl(:A, 3)->>'passar')::boolean, 'passar kemur úr rannsókninni');
select t.ok(t.villa(format('select public.uppbod_bjoda(%L, 1, 40000)', :A)) = 'UPPBOD:ostadfest', 'ekki hægt að bjóða fyrr en flokkar eru staðfestir');

select public.uppbod_stadfesta(:A, array[1, 2]) \gset x_
select t.ok((public.uppbod_stada(:A)->'fyrirtaeki'->>'stadfest')::boolean, 'staðfesting skráist');
select t.ok((t.fl(:A, 1)->>'ahugi')::boolean and (t.fl(:A, 1)->>'ahugasamir')::int = 1, 'áhugi telst eftir staðfestingu');
select t.ok(t.villa(format('select public.uppbod_bjoda(%L, 1, 40000)', :A)) = 'UPPBOD:ekki_hafid', 'ekki hægt að bjóða í forskoðun');
select t.ok(t.villa(format('select public.uppbod_stadfesta(%L, array[1, 99])', :B)) = 'UPPBOD:flokkur_ekki_til', 'óþekktur flokkur í staðfestingu');
select public.uppbod_stadfesta(:B, array[1]) \gset x_
select public.uppbod_stadfesta(:C, array[1, 3]) \gset x_
select t.ok((t.fl(:A, 1)->>'ahugasamir')::int = 3, 'þrjú fyrirtæki hafa áhuga á flokki 1');

-- ───────── Opið uppboð ─────────
select t.fasi('opid');
select t.ok((t.fl(:A, 1)->>'byrjunarverd')::int = 40000 and t.fl(:A, 1)->'haesta' = 'null', 'byrjunarverð sést, ekkert boð komið');
select t.ok((t.fl(:A, 1)->>'lagmark')::int = 40000, 'fyrsta boð má vera byrjunarverðið');
select t.ok(t.villa(format('select public.uppbod_bjoda(%L, 1, 39500)', :A)) = 'UPPBOD:of_lagt', 'boð undir byrjunarverði hafnað');
select t.ok(t.villa(format('select public.uppbod_bjoda(%L, 1, 40250)', :A)) = 'UPPBOD:ogild_upphaed', 'boð verður að vera í heilum 500 kr.');
select t.ok(t.villa(format('select public.uppbod_bjoda(%L, 1, 5000000)', :A)) = 'UPPBOD:of_hatt', 'augljós innsláttarvilla er stöðvuð');
select t.ok(t.villa(format('select public.uppbod_bjoda(%L, 99, 40000)', :A)) = 'UPPBOD:flokkur_ekki_til', 'óþekktur flokkur');
select public.uppbod_bjoda(:A, 1, 40000) \gset x_
select t.ok(t.fl(:A, 1)->>'stada' = 'leidir' and (t.fl(:A, 1)->>'mitt')::int = 40000, 'A leiðir eftir fyrsta boð');
select t.ok((t.fl(:B, 1)->>'haesta')::int = 40000 and t.fl(:B, 1)->'stada' = 'null', 'B sér hæsta boð en hefur ekki boðið');
select t.ok((t.fl(:B, 1)->>'lagmark')::int = 42500, 'næsta boð þarf að vera 2.500 kr. hærra');
select t.ok(t.villa(format('select public.uppbod_bjoda(%L, 1, 42000)', :B)) = 'UPPBOD:of_lagt', 'of lítil hækkun hafnað');
select t.ok((select count(*) from uppbod.postur where tegund = 'yfirbodid') = 0, 'enginn yfirboðspóstur enn');

select public.uppbod_bjoda(:B, 1, 42500) \gset x_
select t.ok(t.fl(:B, 1)->>'stada' = 'leidir' and t.fl(:A, 1)->>'stada' = 'undir', 'B yfirbýður A');
select t.ok((select count(*) from uppbod.postur p join uppbod.fyrirtaeki f on f.id = p.fyrirtaeki_id
             where p.tegund = 'yfirbodid' and f.nafn = 'Alfa ehf.' and p.sent_at is null) = 1, 'A fær yfirboðspóst');
select t.ok((select count(*) from uppbod.postur p join uppbod.fyrirtaeki f on f.id = p.fyrirtaeki_id
             where p.tegund = 'yfirbodid' and f.nafn = 'Beta ehf.') = 0, 'B fær engan yfirboðspóst');

select public.uppbod_bjoda(:A, 1, 45000) \gset x_
select public.uppbod_bjoda(:B, 1, 47500) \gset x_
select t.ok((select count(*) from uppbod.postur p join uppbod.fyrirtaeki f on f.id = p.fyrirtaeki_id
             where p.tegund = 'yfirbodid' and f.nafn = 'Alfa ehf.' and p.sent_at is null) = 1, 'ósendur yfirboðspóstur er uppfærður, ekki tvöfaldaður');
select t.ok((select (gogn->>'haesta')::int = 47500 and (gogn->>'mitt')::int = 45000 and (gogn->>'munur')::int = 2500
             from uppbod.postur p join uppbod.fyrirtaeki f on f.id = p.fyrirtaeki_id
             where p.tegund = 'yfirbodid' and f.nafn = 'Alfa ehf.' and p.sent_at is null), 'yfirboðspóstur ber nýjasta verðið, eigið boð og muninn');
select t.ok(t.villa(format('select public.uppbod_bjoda(%L, 1, 48000)', :B)) = 'UPPBOD:of_lagt', 'sá sem leiðir þarf líka að hækka um 2.500 kr.');
select public.uppbod_bjoda(:B, 1, 50000) \gset x_
select t.ok((t.fl(:B, 1)->>'mitt')::int = 50000, 'sá sem leiðir getur hækkað eigið boð');

-- Nafnleynd: staða B má ekki innihalda nöfn annarra, netföng eða lykla.
select t.ok(public.uppbod_stada(:B)::text !~* 'alfa|gamma|aaaaaaaa|cccccccc|@', 'staða fyrirtækis lekur engu um önnur fyrirtæki');
select t.ok(jsonb_array_length(t.fl(:C, 1)->'saga') = 5, 'boðsagan sýnir öll boð í flokknum');
select t.ok((select count(distinct x->>'bjodandi') from jsonb_array_elements(t.fl(:C, 1)->'saga') x) = 2, 'tveir nafnlausir bjóðendur í sögunni');
select t.ok((select bool_and(not (x->>'eg')::boolean) from jsonb_array_elements(t.fl(:C, 1)->'saga') x), 'C á ekkert boð í sögunni');
select t.ok((select count(*) from jsonb_array_elements(t.fl(:B, 1)->'saga') x where (x->>'eg')::boolean) = 3, 'B sér sín þrjú boð merkt');

-- Áhugi
select t.ok(t.villa(format('select public.uppbod_ahugi(%L, 1, false)', :A)) = 'UPPBOD:bod_til', 'ekki hægt að afskrá áhuga með boð í flokknum');
select public.uppbod_ahugi(:A, 2, false) \gset x_
select t.ok(not (t.fl(:A, 2)->>'ahugi')::boolean and (t.fl(:A, 2)->>'ahugasamir')::int = 0, 'áhugi afskráður án boðs');
select public.uppbod_ahugi(:A, 3, true) \gset x_
select t.ok((t.fl(:A, 3)->>'ahugi')::boolean and (t.fl(:A, 3)->>'ahugasamir')::int = 2, 'fyrirtæki getur bætt við flokki');
select public.uppbod_stadfesta(:A, array[2]) \gset x_
select t.ok((t.fl(:A, 1)->>'ahugi')::boolean, 'staðfesting fjarlægir ekki flokk þar sem boð er til');
select t.ok(not (t.fl(:A, 3)->>'ahugi')::boolean and (t.fl(:A, 2)->>'ahugi')::boolean, 'staðfesting uppfærir hina flokkana');

-- ───────── Lokuð boð ─────────
select t.fasi('lokad');
delete from uppbod.postur;
select t.ok(t.fl(:A, 1)->'haesta' = 'null' and t.fl(:A, 1)->'stada' = 'null' and t.fl(:A, 1)->'fjoldi_boda' = 'null', 'verð og staða falin í lokuðum fasa');
select t.ok((t.fl(:A, 1)->>'byrjunarverd')::int = 40000, 'byrjunarverð sést áfram');
select t.ok((select bool_and((x->>'eg')::boolean) from jsonb_array_elements(t.fl(:A, 1)->'saga') x)
            and jsonb_array_length(t.fl(:A, 1)->'saga') = 2, 'í lokuðum fasa sést bara eigin saga');
select t.ok(jsonb_array_length(t.fl(:C, 1)->'saga') = 0, 'sá sem hefur ekki boðið sér enga sögu');
select t.ok((t.fl(:C, 1)->>'lagmark')::int = 40000, 'lágmark í lokuðum fasa er byrjunarverð');
select public.uppbod_bjoda(:C, 1, 41000) \gset x_
select t.ok((t.fl(:C, 1)->>'mitt')::int = 41000, 'lokað boð undir hæsta boði er tekið gilt');
select t.ok((t.fl(:A, 1)->>'lagmark')::int = 47500, 'eigin hækkun í lokuðum fasa: eigið boð + 2.500');
select t.ok(t.villa(format('select public.uppbod_bjoda(%L, 1, 46000)', :A)) = 'UPPBOD:of_lagt', 'ekki hægt að lækka eigið boð');
select public.uppbod_bjoda(:A, 1, 60000) \gset x_
select public.uppbod_bjoda(:C, 1, 60000) \gset x_
select t.ok((select count(*) from uppbod.postur where tegund = 'yfirbodid') = 0, 'enginn yfirboðspóstur í lokuðum fasa');
select t.ok((select count(*) from uppbod.postur where tegund = 'bod_mottekid' and sent_at is null) = 2, 'bjóðendur fá staðfestingu á boði');

-- ───────── Lokasprettur ─────────
select t.fasi('lokasprettur');
select t.ok((t.fl(:B, 1)->>'haesta')::int = 60000, 'hæsta boð birtist aftur með lokuðu boðunum');
select t.ok(t.fl(:A, 1)->>'stada' = 'leidir' and t.fl(:C, 1)->>'stada' = 'undir', 'jöfn boð: það fyrra vinnur');
select t.ok(t.fl(:B, 1)->>'stada' = 'undir' and (t.fl(:B, 1)->>'lagmark')::int = 62500, 'B er undir og þarf 62.500');
select t.ok((t.fl(:B, 1)->>'fjoldi_boda')::int = 8, 'fjöldi boða sést aftur');

-- Framlenging: boð á síðustu mínútunum lengir flokkinn.
update uppbod.stilling set lokar = clock_timestamp() + interval '5 minutes';
select public.uppbod_bjoda(:B, 1, 62500) \gset x_
select t.ok((select lokar_framlengt between clock_timestamp() + interval '9 minutes' and clock_timestamp() + interval '11 minutes'
             from uppbod.kafli where rod = 1), 'boð á síðustu mínútunum framlengir kaflann um 10 mínútur');
select t.ok((select lokar_framlengt is null from uppbod.kafli where rod = 2), 'aðrir kaflar framlengjast ekki');
update uppbod.stilling set lokar = clock_timestamp() - interval '1 second';
select t.ok(t.fl(:A, 1)->>'fasi' = 'lokasprettur' and t.fl(:A, 2)->>'fasi' = 'lokasprettur' and t.fl(:A, 3)->>'fasi' = 'buid', 'framlengdur kafli er opinn, hinir lokaðir');
select t.ok(t.villa(format('select public.uppbod_bjoda(%L, 3, 15000)', :C)) = 'UPPBOD:lokid', 'ekki hægt að bjóða í lokaðan flokk');
select public.uppbod_bjoda(:A, 1, 65000) \gset x_
select t.ok(t.fl(:A, 1)->>'stada' = 'leidir', 'hægt að bjóða í framlengdan flokk');

-- ───────── Lokið ─────────
select t.fasi('buid');
select t.ok(public.uppbod_stada(:A)->>'fasi' = 'buid', 'uppboði lokið');
select t.ok(t.fl(:A, 1)->>'stada' = 'leidir' and (t.fl(:B, 1)->>'haesta')::int = 65000, 'úrslit sjást');
select t.ok(t.villa(format('select public.uppbod_bjoda(%L, 1, 70000)', :B)) = 'UPPBOD:lokid', 'ekki hægt að bjóða eftir lok');
select t.ok(t.fl(:B, 1)->'lagmark' = 'null', 'ekkert lágmark eftir lok');

-- ───────── Týndur hlekkur og umsókn ─────────
delete from uppbod.postur;
select t.ok(public.uppbod_tyndur_hlekkur('  BETA@beta.is '), 'týndur hlekkur skilar alltaf true');
select t.ok(public.uppbod_tyndur_hlekkur('beta@beta.is'), 'aftur');
select t.ok((select count(*) from uppbod.postur where tegund = 'hlekkur') = 1, 'hlekkur fer bara einu sinni í biðröð á klukkustund');
select t.ok(public.uppbod_tyndur_hlekkur('enginn@hvergi.is'), 'óþekkt netfang skilar líka true');
select t.ok((select count(*) from uppbod.postur where tegund = 'hlekkur') = 1, 'óþekkt netfang býr ekki til póst');
select t.ok(t.villa($$select public.uppbod_umsokn('X', 'ekki-netfang', null, null)$$) = 'UPPBOD:ogilt', 'umsókn með ógilt netfang hafnað');
select t.ok(public.uppbod_umsokn('Nýtt ehf.', 'nytt@nytt.is', '555 1234', 'Viljum vera með'), 'umsókn tekin');
select t.ok((select count(*) from uppbod.umsokn) = 1 and (select count(*) from uppbod.postur where tegund = 'umsokn') = 1, 'umsókn skráð og SVIF látið vita');

-- ───────── Opin forsíða ─────────
select t.ok((public.uppbod_inngangur()->>'fjoldi_flokka')::int = 3, 'forsíða sýnir fjölda flokka');
select t.ok(public.uppbod_inngangur()::text !~* 'alfa|beta|gamma|40000|15000', 'forsíða sýnir hvorki nöfn né verð');

-- ───────── Stjórn ─────────
select t.ok(t.villa($$select public.uppbod_stjorn('rangt')$$) = 'UPPBOD:olykill', 'stjórnsíða krefst stjórnlykils');
select t.ok(t.villa(format('select public.uppbod_stjorn(%L)', :A)) = 'UPPBOD:olykill', 'lykill fyrirtækis opnar ekki stjórnsíðu');
select t.ok(public.uppbod_stjorn(:S)::text ~ 'Alfa ehf.', 'stjórnsíða sýnir nöfn');
select t.ok((public.uppbod_stjorn(:S)->'samtals'->>'bod')::int = 10, 'stjórnsíða telur boð');

select t.fasi('forskodun');
update uppbod.ahugi set ahugi = false, heimild = null, ahugi_at = null
  where fyrirtaeki_id = '00000000-0000-0000-0000-00000000000c' and flokkur_id = 3;
select t.ok((public.uppbod_stjorn_ahugi(:S, 'GAMMA@gamma.is', true)->>'fannst')::boolean, 'áhugi skráður eftir svar í pósti');
select t.ok((select ahugi and heimild = 'postur' from uppbod.ahugi
             where fyrirtaeki_id = '00000000-0000-0000-0000-00000000000c' and flokkur_id = 3), 'áhugi úr pósti merktur sem slíkur');
select t.ok(not (public.uppbod_stjorn_ahugi(:S, 'enginn@hvergi.is', true)->>'fannst')::boolean, 'óþekkt netfang finnst ekki');
select public.uppbod_stjorn_ahugi(:S, 'gamma@gamma.is', false) \gset x_
select t.ok((select ahugi from uppbod.ahugi where fyrirtaeki_id = '00000000-0000-0000-0000-00000000000c' and flokkur_id = 1), 'afskráning úr pósti heldur flokki þar sem boð er til');
select t.ok((select not ahugi from uppbod.ahugi where fyrirtaeki_id = '00000000-0000-0000-0000-00000000000c' and flokkur_id = 3), 'afskráning úr pósti tekur hina');

select t.ok(jsonb_array_length(public.uppbod_stjorn_postur(:S)) = 2, 'póstvaktin sér það sem bíður');
select t.ok(public.uppbod_stjorn_postur(:S)::text ~* 'beta@beta.is', 'pósturinn ber netfang viðtakanda');
select public.uppbod_stjorn_postur_sent(:S, (select array_agg(id) from uppbod.postur)) \gset x_
select t.ok(jsonb_array_length(public.uppbod_stjorn_postur(:S)) = 0, 'sendur póstur hverfur úr biðröð');

select t.fasi('opid');
select t.ok((select count(*) from jsonb_array_elements(public.uppbod_stjorn_postur(:S)) x where x->>'tegund' = 'fasi') = 3, 'fasapóstur fer til allra með áhuga þegar fasi breytist');
select t.ok((select count(*) from jsonb_array_elements(public.uppbod_stjorn_postur(:S)) x where x->>'tegund' = 'fasi') = 3, 'fasapóstur er ekki tvöfaldaður');

select (public.uppbod_stjorn_nytt_fyrirtaeki(:S, 'Delta ehf.', 'delta@delta.is', null, array[3])->>'lykill') as d \gset
select t.ok(public.uppbod_stada(:'d')->'fyrirtaeki'->>'nafn' = 'Delta ehf.', 'nýtt fyrirtæki fær virkan lykil');
select t.ok(length(:'d') >= 60, 'nýr lykill er langur');
select t.ok(t.villa(format('select public.uppbod_stjorn_nytt_fyrirtaeki(%L, %L, %L, null, array[3])', :S, 'Delta 2', 'DELTA@delta.is')) = 'UPPBOD:netfang_til', 'sama netfang fær ekki tvo aðganga');

-- ───────── Réttindi ─────────
set role anon;
select t.ok(t.villa('select * from uppbod.bod') ~ 'permission denied', 'anon kemst ekki í töflurnar');
select t.ok(t.villa('select * from uppbod.fyrirtaeki') ~ 'permission denied', 'anon kemst ekki í fyrirtækin');
select t.ok(t.villa($$select uppbod._stjorn('x')$$) ~ 'permission denied', 'anon kemst ekki í innri föll');
select t.ok(public.uppbod_inngangur() is not null, 'anon getur kallað á opnu föllin');
reset role;

select 'ÖLL PRÓF STÓÐUST' as nidurstada;
