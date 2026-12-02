-- Próf á kóðum og kaflaboðum. Keyrt með db/test/run.sh á tómum gagnagrunni.
\set ON_ERROR_STOP on
\set QUIET on
set client_min_messages = warning;

create schema if not exists t;
grant usage on schema t to anon;

create function t.villa(p_sql text) returns text language plpgsql as $$
begin execute p_sql; return null; exception when others then return sqlerrm; end $$;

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
  else
    raise exception 'óþekktur fasi %', p;
  end if;
end $$;

-- Flokkur og kafli úr stöðu fyrirtækis.
create function t.fl(p_lykill text, p_id int) returns jsonb language sql as $$
  select x from jsonb_array_elements(public.uppbod_stada(p_lykill)->'flokkar') x where (x->>'id')::int = p_id
$$;
create function t.ka(p_lykill text, p_rod int) returns jsonb language sql as $$
  select x from jsonb_array_elements(public.uppbod_stada(p_lykill)->'kaflar') x where (x->>'rod')::int = p_rod
$$;
-- Ósendur póstur af tiltekinni tegund til fyrirtækis.
create function t.po(p_nafn text, p_tegund text) returns jsonb language sql as $$
  select p.gogn from uppbod.postur p join uppbod.fyrirtaeki f on f.id = p.fyrirtaeki_id
  where f.nafn = p_nafn and p.tegund = p_tegund and p.sent_at is null order by p.id desc limit 1
$$;

create function t.ok(p_cond boolean, p_msg text) returns void language plpgsql as $$
begin
  if p_cond is not true then raise exception 'FALL: %', p_msg; end if;
  raise notice 'ok   %', p_msg;
end $$;

set client_min_messages = notice;

-- ───────── Gögn ─────────
-- Kafli 1: byrjunarverð 60.000, flokkar á 40.000 + 40.000 + 15.000
-- Kafli 2: byrjunarverð 35.000, flokkar á 15.000 + 30.000
-- Kafli 3: stakir flokkar, ekki boðið í heild
insert into uppbod.stilling (verd_birtast, verd_hverfa, verd_aftur, lokar, stjorn_lykill)
values ('2026-12-07 09:00+00', '2026-12-14 09:00+00', '2026-12-16 09:00+00', '2026-12-18 12:00+00', repeat('s', 64));

insert into uppbod.kafli (rod, nafn, heild, byrjunarverd) values
  (1, 'Barnavöruverslanir', true, 60000), (2, 'Svefn', true, 35000), (3, 'Stakir flokkar', false, null);
insert into uppbod.flokkur (id, kafli_rod, rod, nafn, lysing, byrjunarverd) values
  (1, 1, 1, 'Barnavagnar og kerrur', 'Stærstu kaupin', 40000),
  (2, 1, 2, 'Bílstólar', 'Skylda', 40000),
  (3, 1, 3, 'Burðarpokar', 'Frjálsar hendur', 15000),
  (4, 2, 1, 'Svefnráðgjöf', 'Barnið sefur illa', 15000),
  (5, 2, 2, 'Barnarúm', 'Hvar á barnið að sofa', 30000),
  (6, 3, 1, 'Notaðar barnavörur', 'Endursala', 20000);

insert into uppbod.fyrirtaeki (nafn, netfang, kodi, lykill) values
  ('Alfa ehf.', 'alfa@alfa.is', 'AAAA2222', repeat('a', 64)),
  ('Beta ehf.', 'beta@beta.is', 'BBBB3333', repeat('b', 64)),
  ('Gamma ehf.', 'gamma@gamma.is', 'CCCC4444', repeat('c', 64)),
  ('Delta ehf.', 'delta@delta.is', 'DDDD5555', repeat('d', 64));

select repeat('a', 64) as "A", repeat('b', 64) as "B", repeat('c', 64) as "C", repeat('d', 64) as "D", repeat('s', 64) as "S" \gset

-- ───────── Kóðar ─────────
select t.ok(public.uppbod_innskra('AAAA2222')->>'lykill' = repeat('a', 64), 'réttur kóði skilar lykli fyrirtækisins');
select t.ok(public.uppbod_innskra(' aaaa-2222 ')->>'nafn' = 'Alfa ehf.', 'kóði má vera með bandstriki, bilum og litlum stöfum');
select t.ok(t.villa($$select public.uppbod_innskra('AAAA2223')$$) = 'UPPBOD:okodi', 'rangur kóði kemst ekki inn');
select t.ok(t.villa($$select public.uppbod_innskra('AAAA')$$) = 'UPPBOD:okodi', 'of stuttur kóði kemst ekki inn');
select t.ok(t.villa($$select public.uppbod_innskra(null)$$) = 'UPPBOD:okodi', 'tómur kóði kemst ekki inn');
update uppbod.fyrirtaeki set virkt = false where nafn = 'Delta ehf.';
select t.ok(t.villa($$select public.uppbod_innskra('DDDD5555')$$) = 'UPPBOD:okodi', 'óvirkt fyrirtæki kemst ekki inn');
update uppbod.fyrirtaeki set virkt = true where nafn = 'Delta ehf.';
select t.ok((select bool_and(uppbod._nyr_kodi() ~ '^[A-HJKMNP-Z2-9]{8}$') from generate_series(1, 200)), 'nýir kóðar eru átta stafir án 0, 1, I, L og O');
select t.ok(public.uppbod_stjorn(:'S')::text ~ 'AAAA2222', 'stjórnsíða sýnir kóða fyrirtækja');

select public.uppbod_stadfesta(:'A', array[1, 2]) \gset x_
select public.uppbod_stadfesta(:'B', array[1, 3]) \gset x_
select public.uppbod_stadfesta(:'C', array[]::int[]) \gset x_
select public.uppbod_stadfesta(:'D', array[]::int[]) \gset x_

-- ───────── Forskoðun ─────────
select t.fasi('forskodun');
select t.ok(jsonb_array_length(public.uppbod_stada(:'A')->'kaflar') = 3, 'staðan inniheldur kaflana');
select t.ok((t.ka(:'A', 1)->>'fjoldi')::int = 3 and t.ka(:'A', 1)->'byrjunarverd' = 'null', 'kaflaverð er falið í forskoðun');
select t.ok(t.villa(format('select public.uppbod_bjoda_kafla(%L, 1, 60000)', :'C')) = 'UPPBOD:ekki_hafid', 'ekki hægt að bjóða í kafla í forskoðun');

-- ───────── Opið uppboð ─────────
select t.fasi('opid');
select t.ok((t.ka(:'A', 1)->>'byrjunarverd')::int = 60000 and (t.ka(:'A', 2)->>'byrjunarverd')::int = 35000, 'hver kafli hefur sitt byrjunarverð');
select t.ok((t.ka(:'A', 1)->>'kaflaverd')::int = 60000 and (t.ka(:'A', 1)->>'lagmark')::int = 60000, 'kaflinn kostar byrjunarverðið á meðan ekkert er boðið');
select t.ok(t.ka(:'A', 1)->'haesta' = 'null' and not (t.ka(:'A', 1)->>'heldur')::boolean, 'enginn á kaflann í upphafi');
select t.ok((t.ka(:'A', 1)->>'byrjunarverd')::int < 40000 + 40000 + 15000, 'kaflinn er ódýrari en flokkarnir hans samanlagt');

-- Stakir flokkar: ekki boðið í hópinn í heild, en hver flokkur virkar eins og venjulega.
select t.ok(not (t.ka(:'A', 3)->>'heild')::boolean and t.ka(:'A', 3)->'lagmark' = 'null' and t.ka(:'A', 3)->'kaflaverd' = 'null', 'hópur stakra flokka er ekki í boði í heild');
select t.ok(t.villa(format('select public.uppbod_bjoda_kafla(%L, 3, 60000)', :'C')) = 'UPPBOD:kafli_ekki_i_bodi', 'kaflaboð í staka flokka hafnað');
select public.uppbod_bjoda(:'C', 6, 20000) \gset x_
select t.ok(t.fl(:'C', 6)->>'stada' = 'leidir', 'stakur flokkur tekur við boðum');

select public.uppbod_bjoda(:'A', 1, 40000) \gset x_
select public.uppbod_bjoda(:'B', 1, 42500) \gset x_
select t.ok((t.po('Alfa ehf.', 'yfirbodid')->>'munur')::int = 2500 and (t.po('Alfa ehf.', 'yfirbodid')->>'mitt')::int = 40000, 'yfirboðspóstur segir um hve mikið var yfirboðið');
select t.ok((t.ka(:'C', 1)->>'kaflaverd')::int = 60000 and (t.ka(:'C', 1)->>'flokkabod')::int = 42500, 'boð í einn flokk undir byrjunarverði kaflans hækkar hann ekki');
select public.uppbod_bjoda(:'A', 2, 40000) \gset x_
-- Flokkaboð samanlagt 42.500 + 40.000 = 82.500: kaflinn kostar nú 85.000
select t.ok((t.ka(:'C', 1)->>'kaflaverd')::int = 85000 and (t.ka(:'C', 1)->>'flokkabod')::int = 82500, 'kaflinn hækkar þegar flokkaboðin fara samanlagt yfir byrjunarverð hans');
select t.ok((t.ka(:'C', 2)->>'kaflaverd')::int = 35000, 'aðrir kaflar hækka ekki');

select t.ok(t.villa(format('select public.uppbod_bjoda_kafla(%L, 1, 60000)', :'C')) = 'UPPBOD:of_lagt', 'kaflaboð undir núverandi kaflaverði hafnað');
select t.ok(t.villa(format('select public.uppbod_bjoda_kafla(%L, 1, 85250)', :'C')) = 'UPPBOD:ogild_upphaed', 'kaflaboð þarf að vera í heilum 500 kr.');
select t.ok(t.villa(format('select public.uppbod_bjoda_kafla(%L, 9, 85000)', :'C')) = 'UPPBOD:kafli_ekki_til', 'óþekktur kafli');
delete from uppbod.postur;
select public.uppbod_bjoda_kafla(:'C', 1, 85000) \gset x_

select t.ok((t.ka(:'C', 1)->>'heldur')::boolean and t.ka(:'C', 1)->>'stada' = 'leidir' and (t.ka(:'C', 1)->>'mitt')::int = 85000, 'C á kaflann');
select t.ok(t.fl(:'C', 1)->>'stada' = 'leidir' and t.fl(:'C', 2)->>'stada' = 'leidir' and t.fl(:'C', 3)->>'stada' = 'leidir', 'sá sem á kaflann leiðir alla flokka hans');
select t.ok(t.fl(:'B', 1)->>'stada' = 'undir' and t.fl(:'B', 1)->>'astaeda' = 'kafli', 'sá sem leiddi flokk er undir þegar kaflinn er tekinn');
select t.ok(t.fl(:'A', 1)->>'stada' = 'undir' and t.fl(:'A', 2)->>'astaeda' = 'kafli', 'aðrir bjóðendur í kaflanum eru líka undir vegna kaflans');
select t.ok(t.fl(:'D', 1)->'stada' = 'null' and (t.fl(:'D', 1)->>'kafli_heldur')::boolean, 'sá sem hefur ekki boðið sér að kaflinn er tekinn en hefur enga stöðu');
select t.ok(t.fl(:'B', 4)->'stada' = 'null' and not (t.fl(:'B', 4)->>'kafli_heldur')::boolean, 'flokkar í öðrum kafla breytast ekki');
select t.ok((t.fl(:'C', 2)->>'ahugi')::boolean and (t.fl(:'C', 3)->>'ahugasamir')::int = 2, 'kaflaboð skráir áhuga á öllum flokkum kaflans');
select t.ok(t.villa(format('select public.uppbod_ahugi(%L, 2, false)', :'C')) = 'UPPBOD:bod_til', 'ekki hægt að afskrá flokk sem kaflaboð nær yfir');

select t.ok((t.po('Beta ehf.', 'kafli_tekinn')->>'upphaed')::int = 85000 and (t.po('Beta ehf.', 'kafli_tekinn')->>'flokkabod')::int = 82500
            and (t.po('Beta ehf.', 'kafli_tekinn')->>'mitt')::int = 42500, 'sá sem leiddi flokk fær póst um að kaflinn sé tekinn, með upphæðum');
select t.ok(t.po('Beta ehf.', 'kafli_tekinn')->'flokkar' = '["Barnavagnar og kerrur"]'::jsonb and t.po('Alfa ehf.', 'kafli_tekinn')->'flokkar' = '["Bílstólar"]'::jsonb,
            'pósturinn telur upp flokkana sem viðkomandi leiddi');
select t.ok(t.po('Delta ehf.', 'kafli_tekinn') is null, 'sá sem leiddi engan flokk fær ekki þann póst');
select t.ok(t.po('Gamma ehf.', 'kafli_tekinn') is null and (t.po('Gamma ehf.', 'bod_mottekid')->>'kafli')::int = 1, 'bjóðandinn fær staðfestingu, ekki viðvörun');

-- Flokkaboð eru áfram leyfð og safnast upp á móti kaflaboðinu. Jafnt stendur.
select t.ok((t.fl(:'B', 1)->>'lagmark')::int = 45000, 'sá sem leiðir flokkinn getur hækkað');
select public.uppbod_bjoda(:'B', 1, 45000) \gset x_
select t.ok((t.ka(:'B', 1)->>'flokkabod')::int = 85000 and (t.ka(:'B', 1)->>'heldur')::boolean and t.fl(:'B', 1)->>'stada' = 'undir', 'kaflaboð jafnt flokkaboðunum stendur');
select t.ok(t.ka(:'C', 1)->>'stada' = 'leidir' and (t.ka(:'C', 1)->>'lagmark')::int = 87500, 'sá sem á kaflann hækkar um lágmarkshækkun');
select t.ok((t.ka(:'D', 1)->>'lagmark')::int = 87500 and (t.ka(:'D', 1)->>'haesta')::int = 85000, 'annar bjóðandi sér hæsta kaflaboð og lágmarkið');

delete from uppbod.postur;
select public.uppbod_bjoda_kafla(:'D', 1, 87500) \gset x_
select t.ok(t.ka(:'D', 1)->>'stada' = 'leidir' and t.ka(:'C', 1)->>'stada' = 'undir', 'D yfirbýður C í kaflann');
select t.ok((t.po('Gamma ehf.', 'yfirbodid')->>'kafli')::int = 1 and (t.po('Gamma ehf.', 'yfirbodid')->>'munur')::int = 2500
            and (t.po('Gamma ehf.', 'yfirbodid')->>'mitt')::int = 85000, 'fyrri eigandi kaflans fær yfirboðspóst með muninum');
select t.ok(t.po('Beta ehf.', 'kafli_tekinn') is null, 'flokkabjóðendur fá ekki annan póst þegar kaflinn skiptir um hendur');
select t.ok(t.fl(:'C', 2)->>'stada' = 'undir' and t.fl(:'C', 2)->>'astaeda' = 'kafli', 'fyrri eigandi er undir í flokkunum');
select t.ok(jsonb_array_length(t.ka(:'A', 1)->'saga') = 2 and (select count(distinct x->>'bjodandi') from jsonb_array_elements(t.ka(:'A', 1)->'saga') x) = 2,
            'saga kaflans sýnir tvo nafnlausa bjóðendur');
select t.ok(public.uppbod_stada(:'B')::text !~* 'alfa|gamma|delta|aaaa|cccc|dddd|@', 'staðan lekur engum nöfnum, kóðum eða netföngum');

-- Flokkaboðin fara samanlagt yfir kaflaboðið: kaflinn fellur og flokkarnir gilda aftur.
select t.ok((t.ka(:'A', 1)->>'flokkabod')::int = 85000 and (t.ka(:'A', 1)->>'heldur')::boolean, 'flokkaboð upp á 85.000 duga ekki á móti 87.500');
delete from uppbod.postur;
select public.uppbod_bjoda(:'B', 3, 15000) \gset x_
select t.ok((t.ka(:'A', 1)->>'flokkabod')::int = 100000 and not (t.ka(:'A', 1)->>'heldur')::boolean, 'flokkaboð upp á 100.000 fella kaflaboðið');
select t.ok(t.fl(:'A', 2)->>'stada' = 'leidir' and t.fl(:'B', 1)->>'stada' = 'leidir' and t.fl(:'B', 3)->>'stada' = 'leidir', 'flokkarnir fara aftur til þeirra sem leiða þá');
select t.ok(t.ka(:'D', 1)->>'stada' = 'undir' and t.fl(:'D', 1)->'stada' = 'null', 'sá sem átti kaflann er undir');
select t.ok((t.po('Delta ehf.', 'kafli_fallinn')->>'flokkabod')::int = 100000 and (t.po('Delta ehf.', 'kafli_fallinn')->>'mitt')::int = 87500
            and (t.po('Delta ehf.', 'kafli_fallinn')->>'munur')::int = 12500 and (t.po('Delta ehf.', 'kafli_fallinn')->>'lagmark')::int = 102500,
            'eigandi kaflans fær póst um að kaflinn sé fallinn, með muninum og nýju lágmarki');
select t.ok((t.ka(:'D', 1)->>'lagmark')::int = 102500 and (t.ka(:'D', 1)->>'kaflaverd')::int = 102500, 'til að ná kaflanum aftur þarf að fara yfir flokkaboðin');
select t.ok(t.villa(format('select public.uppbod_bjoda_kafla(%L, 1, 90000)', :'D')) = 'UPPBOD:of_lagt', 'lítil hækkun dugar ekki eftir að kaflinn féll');

delete from uppbod.postur;
select public.uppbod_bjoda_kafla(:'D', 1, 102500) \gset x_
select t.ok((t.ka(:'D', 1)->>'heldur')::boolean and t.ka(:'D', 1)->>'stada' = 'leidir', 'D tekur kaflann aftur');
select t.ok((t.po('Alfa ehf.', 'kafli_tekinn')->>'mitt')::int = 40000 and (t.po('Beta ehf.', 'kafli_tekinn')->>'mitt')::int = 60000,
            'báðir flokkaleiðtogar fá póst með samtölu eigin boða');
select t.ok(t.po('Beta ehf.', 'kafli_tekinn')->'flokkar' = '["Barnavagnar og kerrur", "Burðarpokar"]'::jsonb, 'B leiddi tvo flokka');

-- Kafli 2 er óháður kafla 1.
select public.uppbod_bjoda_kafla(:'A', 2, 35000) \gset x_
select t.ok(t.ka(:'A', 2)->>'stada' = 'leidir' and t.fl(:'A', 4)->>'stada' = 'leidir' and (t.ka(:'A', 1)->>'haesta')::int = 102500, 'kaflaboð í einum kafla snertir ekki annan');
select t.ok(t.villa(format('select public.uppbod_bjoda_kafla(%L, 2, 36000)', :'A')) = 'UPPBOD:of_lagt', 'eigin hækkun á kaflaboði þarf 2.500 kr.');

-- Stjórnsíða: kaflaboðin sem standa og 20.000 kr. boðið í staka flokkinn. Ein síða á kafla, ein á stakan flokk.
select t.ok((public.uppbod_stjorn(:'S')->'samtals'->>'einkarettur')::int = 102500 + 35000 + 20000, 'stjórnsíða telur það sem stendur');
select t.ok((public.uppbod_stjorn(:'S')->'samtals'->>'sidur')::int = 3 and (public.uppbod_stjorn(:'S')->'samtals'->>'kaflabod')::int = 4, 'sá sem á kafla fær eina síðu');
select t.ok(public.uppbod_stjorn(:'S')->'kaflar'->0->'bod'->0->>'nafn' = 'Delta ehf.', 'stjórnsíða sýnir hver á kaflann');
select t.ok((public.uppbod_inngangur()->'sidur')::text = '[2, 2, 2, 2, 2, 2]', 'forsíðan sýnir allar síður með boði sem teknar');

-- ───────── Lokuð boð ─────────
select t.fasi('lokad');
delete from uppbod.postur;
select t.ok(t.ka(:'B', 1)->'haesta' = 'null' and t.ka(:'B', 1)->'kaflaverd' = 'null' and t.ka(:'B', 1)->'heldur' = 'null' and t.ka(:'B', 1)->'flokkabod' = 'null',
            'kaflaverð og staða falin í lokuðum fasa');
select t.ok((t.ka(:'B', 1)->>'byrjunarverd')::int = 60000 and (t.ka(:'B', 1)->>'lagmark')::int = 60000, 'lágmark í lokuðum fasa er byrjunarverð kaflans');
select t.ok(t.fl(:'B', 1)->'stada' = 'null' and t.fl(:'B', 1)->'kafli_heldur' = 'null', 'flokkastaða falin');
select t.ok(jsonb_array_length(t.ka(:'B', 1)->'saga') = 0 and jsonb_array_length(t.ka(:'D', 1)->'saga') = 2, 'í lokuðum fasa sést bara eigin kaflasaga');
select public.uppbod_bjoda_kafla(:'B', 1, 60000) \gset x_
select t.ok((t.ka(:'B', 1)->>'mitt')::int = 60000, 'lokað kaflaboð undir hæsta boði er tekið gilt');
select t.ok((t.ka(:'D', 1)->>'lagmark')::int = 105000, 'eigin hækkun í lokuðum fasa: eigið kaflaboð + 2.500');
select t.ok((select count(*) from uppbod.postur where tegund in ('yfirbodid', 'kafli_tekinn', 'kafli_fallinn')) = 0, 'enginn viðvörunarpóstur í lokuðum fasa');

-- ───────── Lokasprettur ─────────
select t.fasi('lokasprettur');
select t.ok(t.ka(:'B', 1)->>'stada' = 'undir' and t.ka(:'D', 1)->>'stada' = 'leidir', 'hærra kaflaboðið vinnur þegar verðin birtast aftur');
update uppbod.stilling set lokar = clock_timestamp() + interval '5 minutes';
select public.uppbod_bjoda_kafla(:'D', 1, 105000) \gset x_
select t.ok((select lokar_framlengt between clock_timestamp() + interval '9 minutes' and clock_timestamp() + interval '11 minutes'
             from uppbod.kafli where rod = 1), 'kaflaboð á síðustu mínútunum framlengir kaflann');
select t.ok((select lokar_framlengt is null from uppbod.kafli where rod = 2), 'hinn kaflinn framlengist ekki');

-- ───────── Réttindi ─────────
set role anon;
select t.ok(t.villa('select * from uppbod.kaflabod') ~ 'permission denied', 'anon kemst ekki í kaflaboðin');
select t.ok(t.villa($$select uppbod._kaflastada(1)$$) ~ 'permission denied', 'anon kemst ekki í innri kaflaföll');
select t.ok(public.uppbod_innskra('AAAA2222') is not null, 'anon getur skráð sig inn með kóða');
reset role;

select 'ÖLL KAFLAPRÓF STÓÐUST' as nidurstada;
