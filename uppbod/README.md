# SVIF Foreldrabók: uppboð

Vefur þar sem fyrirtæki bjóða í einkarétt í bók SVIF fyrir nýbakaða foreldra: í stakan flokk eða heilan kafla.
Sjálfstætt verkefni í þessari möppu. Það deilir engu með CRM-appinu í rót repósins, hvorki kóða né gagnagrunni.

**Staða: ekki komið í loftið.** Kóðinn og gagnagrunnsreglurnar eru tilbúin og prófuð á localhost.
Það sem vantar er talið upp neðst.

## Hvernig uppboðið virkar

Bókin er 65 flokkar í 17 köflum, auk hóps stakra flokka. Hver kafli er það sem ein tegund fyrirtækis selur
(t.d. „Ljósmyndun“ eða „Barnavöruverslanir“) og í honum eru tveir til fjórir flokkar.

- Síðan í bókinni kostar 48.000 kr. Boðið er í einkaréttinn ofan á það.
- Hvert boð þarf að vera minnst 2.500 kr. hærra en það síðasta og í heilum 500 kr. Boð eru bindandi.
- Fjórir fasar:

| Fasi | Hvenær | Hvað sést |
|---|---|---|
| Forskoðun | til mán. 7. des. kl. 09:00 | Flokkar og fjöldi áhugasamra. Verð falin. |
| Opið uppboð | 7. til 14. des. | Byrjunarverð, hæsta boð og boðsaga. |
| Lokuð boð | 14. til 16. des. | Verð falin. Hægt að bjóða og hækka blint. |
| Lokasprettur | 16. des. til fös. 18. des. kl. 12:00 | Verð aftur sýnileg. Síðasta tækifæri. |

- Jöfn boð úr lokaða fasanum: það fyrra vinnur.
- Boð á síðustu 10 mínútunum lengir þann kafla um 10 mínútur.
- Tímasetningar og upphæðir eru í töflunni `uppbod.stilling` og má breyta þar.

### Tvenns konar boð

**Flokkaboð** er boð í einn flokk. Byrjunarverð hvers flokks er 10.000 til 40.000 kr.

**Kaflaboð** er boð í alla flokka kafla í einu. Sá sem á það fær eina síðu og er eina fyrirtækið í kaflanum.
Þetta er það sem við viljum helst selja.

- Byrjunarverð kaflans er dýrasti flokkurinn hans að fullu og fjórðungur af hinum: 25.000 til 65.000 kr.
  (`uppbod.kafli.byrjunarverd`, reiknað í gögnunum sem `db/seed.py` les). Kaflinn er því alltaf dýrasti kosturinn
  í sínum kafla, en miklu ódýrari en flokkarnir samanlagt.
- Kaflinn kostar aldrei minna en samanlögð hæstu boð í flokkana hans að viðbættum 2.500 kr.
  Hann hækkar því þegar flokkaboðin fara samanlagt yfir byrjunarverð hans.
- Kaflaboð **stendur** á meðan það er jafnt eða hærra en samanlögð hæstu boð í flokka kaflans.
  Á meðan það stendur gilda flokkaboðin ekki, en þau eru áfram leyfð og safnast upp á móti því.
- Fari flokkaboðin samanlagt yfir kaflaboðið **fellur** það og flokkarnir fara aftur til þeirra sem leiða þá.
- Í hópnum „Stakir flokkar“ (`uppbod.kafli.heild = false`) er ekki boðið í heild: þar á hver flokkur við sína
  tegund fyrirtækis.

Póstur fer í biðröð þegar staða einhvers versnar, alltaf með upphæðum:

| Atvik | Hver fær póst | Tegund |
|---|---|---|
| Hærra boð í flokk | Sá sem leiddi flokkinn | `yfirbodid` |
| Hærra boð í kafla | Sá sem átti kaflann | `yfirbodid` |
| Kafli tekinn í heild | Allir sem leiddu flokk í honum | `kafli_tekinn` |
| Flokkaboð fara yfir kaflaboð | Sá sem átti kaflann | `kafli_fallinn` |

## Hver sér hvað

- Fyrirtæki kemst inn með átta stafa kóða (t.d. `K7QF-2MXD`) sem það slær inn á forsíðunni.
  Hlekkur með kóðanum (`…/#kodi=K7QF2MXD`) skráir beint inn. Það er ekkert nýskráningarform.
- Kóðinn er skipt út fyrir langan lykil sem vafrinn geymir og sendir með hverju kalli.
- Eftir innskráningu sér fyrirtækið alla bókina, kafla fyrir kafla, með eigin flokka merkta.
- Það sér eigin boð, hæsta boð, fjölda áhugasamra og boðsögu þar sem aðrir eru „Bjóðandi 1, 2…“.
  Nöfn annarra fyrirtækja fara aldrei úr gagnagrunninum til fyrirtækja.
- Stjórnsíðan (`/#stjorn`) sýnir allt með nöfnum og kóðum og opnast með stjórnlyklinum úr `uppbod.stilling`.

## Öryggi í gagnagrunninum

- Allar töflur eru í skemanu `uppbod`, sem er ekki opið í gegnum API-ið. Opinberi lykillinn kemst ekki í þær.
- Vefurinn kallar bara á föllin `public.uppbod_*` í `db/02_functions.sql`. Hvert fall athugar lykil fyrirtækisins.
- Allar reglur (lágmarksboð, fasar, kaflaboð, framlenging) eru í gagnagrunninum, ekki í vafranum.
- Kóðarnir eru átta stafir úr 31 tákni (án 0, 1, I, L og O), svo ekki er raunhæft að giska á þá.
- `db/test/` prófar reglurnar og réttindin: 171 atriði.

## Möppur

```
db/01_schema.sql      töflur
db/02_functions.sql   reglur og föll sem vefurinn kallar á
db/seed.py            býr til SQL með köflum, flokkum, fyrirtækjum og kóðum (úttakið fer ALDREI í git)
db/test/              próf á reglunum
dev/server.mjs        staðgengill fyrir Supabase á localhost
src/                  vefurinn (React + TypeScript, engin UI-söfn)
src/demo.ts           sýnishornshamur með gervigögnum í minni
```

## Keyra á eigin vél

Þarf Node 20+ og Postgres.

```bash
npm install
```

```bash
PGHOST=127.0.0.1 PGUSER=dev PGPASSWORD=dev npm run test:db
```

Fylla þróunargagnagrunn (data.json kemur úr „Foreldrabók, þrengd“):

```bash
python3 db/seed.py data.json seed.sql kodar.csv http://localhost:5173
```

```bash
psql -d uppbod_dev -f db/01_schema.sql -f db/02_functions.sql -f seed.sql
```

```bash
npm run dev:db
```

```bash
npm run dev
```

Sýnishorn án gagnagrunns, allt í einni HTML-skrá í `dist-demo/`. Þar gildir hvaða kóði sem er:

```bash
npm run build:demo
```

## Koma í loftið

1. Búa til nýtt Supabase-verkefni (eða Lovable Cloud gagnagrunn) sem er bara fyrir uppboðið.
   Ekki nota gagnagrunn CRM-appsins.
2. Keyra `db/01_schema.sql` og `db/02_functions.sql` í SQL-ritlinum.
3. Keyra `db/seed.py` með réttri vefslóð og hlaða `seed.sql` inn. `kodar.csv` er listinn yfir kóða fyrirtækjanna.
4. Setja `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` og `VITE_SAMBAND` (sjá `.env.example`) og keyra `npm run build`.
5. Hýsa `dist/` (Vercel, Lovable eða annað). Rótarmappa verkefnisins er `uppbod`.
6. Tengja á vefinn frá svif.is með venjulegum hlekk. Forsíðan er með kóðareitinn.

## Póstvaktin

Vefurinn sendir engan póst sjálfur. Hann setur póst í biðröð (`uppbod.postur`) og póstvakt sækir hann,
sendir úr Gmail og merkir sem sendan. Sama vakt les svör við fjöldapóstinum og skráir áhuga.
Vaktin notar þessi föll með stjórnlyklinum:

| Fall | Til hvers |
|---|---|
| `uppbod_stjorn_ahugi(lykill, netfang, true)` | Fyrirtæki svaraði „já“: áhugi skráður í öllum flokkum sem það passar í. Skilar kóðanum þess. |
| `uppbod_stjorn_postur(lykill)` | Póstur sem bíður, með upphæðum: yfirboð, kafli tekinn, kafli fallinn, staðfesting á boði, týndur kóði, fasaskipti, umsóknir. |
| `uppbod_stjorn_postur_sent(lykill, ids)` | Merkir póst sem sendan. |
| `uppbod_stjorn_nytt_fyrirtaeki(...)` | Bætir við fyrirtæki sem sótti um aðgang og býr til kóða. |

## Það sem vantar

- Gagnagrunnur og hýsing fyrir raunútgáfuna (skrefin hér að ofan).
- Póstvaktin er hönnuð en ekki sett upp. Texti póstanna er óskrifaður.
- Skilmálar: hvaða tímabil 48.000 kr. og einkarétturinn ná yfir, vsk., hvað gerist ef enginn býður í flokk,
  og hvort sá sem tekur kafla fær eina síðu (þannig er það núna) eða fleiri.
- Kafli sem selst í heild gefur eina síðu. Seljist flokkarnir hans hver til síns fyrirtækis gefa þeir síðu hver,
  svo kaflasala getur skilað minna en stakir flokkar. Reglan tekur ekki tillit til þess.
- Þegar kaflaboð fellur fá flokkaleiðtogarnir ekki póst um að þeir leiði aftur. Þeir sjá það á vefnum.
- Stjórnsíðan sýnir stöðuna en breytir engu nema að merkja umsóknir afgreiddar.
