# SVIF Foreldrabók: uppboð

Vefur þar sem fyrirtæki bjóða í einkarétt á sínum flokki í bók SVIF fyrir nýbakaða foreldra.
Sjálfstætt verkefni í þessari möppu. Það deilir engu með CRM-appinu í rót repósins, hvorki kóða né gagnagrunni.

**Staða: ekki komið í loftið.** Kóðinn og gagnagrunnsreglurnar eru tilbúin og prófuð á localhost.
Það sem vantar er talið upp neðst.

## Hvernig uppboðið virkar

- Síðan í bókinni kostar 48.000 kr. Boðið er í einkaréttinn ofan á það, frá byrjunarverði flokksins.
- Hvert boð þarf að vera minnst 2.500 kr. hærra en það síðasta og í heilum 500 kr. Boð eru bindandi.
- Fjórir fasar:

| Fasi | Hvenær | Hvað sést |
|---|---|---|
| Forskoðun | til mán. 7. des. kl. 09:00 | Flokkar og fjöldi áhugasamra. Verð falin. |
| Opið uppboð | 7. til 14. des. | Byrjunarverð, hæsta boð og boðsaga. |
| Lokuð boð | 14. til 16. des. | Verð falin. Hægt að bjóða og hækka blint. |
| Lokasprettur | 16. des. til fös. 18. des. kl. 12:00 | Verð aftur sýnileg. Síðasta tækifæri. |

- Jöfn boð úr lokaða fasanum: það fyrra vinnur.
- Boð á síðustu 10 mínútunum lengir þann flokk um 10 mínútur.
- Tímasetningar og upphæðir eru í töflunni `uppbod.stilling` og má breyta þar.

## Hver sér hvað

- Fyrirtæki kemst inn með persónulegum hlekk (`…/#k=<lykill>`) sem er sendur á netfangið sem er á skrá.
  Það er ekkert nýskráningarform, svo enginn getur þóst vera annað fyrirtæki.
- Lykillinn er tekinn úr slóðinni um leið og síðan opnast og geymdur í vafranum.
- Fyrirtæki sér eigin boð, hæsta boð, fjölda áhugasamra og boðsögu þar sem aðrir eru „Bjóðandi 1, 2…“.
  Nöfn annarra fyrirtækja fara aldrei úr gagnagrunninum til fyrirtækja.
- Stjórnsíðan (`/#stjorn`) sýnir allt með nöfnum og opnast með stjórnlyklinum úr `uppbod.stilling`.

## Öryggi í gagnagrunninum

- Allar töflur eru í skemanu `uppbod`, sem er ekki opið í gegnum API-ið. Opinberi lykillinn kemst ekki í þær.
- Vefurinn kallar bara á föllin `public.uppbod_*` í `db/02_functions.sql`. Hvert fall athugar lykil fyrirtækisins.
- Allar reglur (lágmarksboð, fasar, framlenging) eru í gagnagrunninum, ekki í vafranum.
- `db/test/test.sql` prófar reglurnar og réttindin: 95 atriði.

## Möppur

```
db/01_schema.sql      töflur
db/02_functions.sql   reglur og föll sem vefurinn kallar á
db/seed.py            býr til SQL með flokkum, fyrirtækjum og lyklum (úttakið fer ALDREI í git)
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
python3 db/seed.py data.json seed.sql hlekkir.csv http://localhost:5173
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

Sýnishorn án gagnagrunns, allt í einni HTML-skrá í `dist-demo/`:

```bash
npm run build:demo
```

## Koma í loftið

1. Búa til nýtt Supabase-verkefni (eða Lovable Cloud gagnagrunn) sem er bara fyrir uppboðið.
   Ekki nota gagnagrunn CRM-appsins.
2. Keyra `db/01_schema.sql` og `db/02_functions.sql` í SQL-ritlinum.
3. Keyra `db/seed.py` með réttri vefslóð og hlaða `seed.sql` inn. `hlekkir.csv` er listinn yfir persónulega hlekki.
4. Setja `VITE_SUPABASE_URL` og `VITE_SUPABASE_PUBLISHABLE_KEY` (sjá `.env.example`) og keyra `npm run build`.
5. Hýsa `dist/` (Vercel, Lovable eða annað). Rótarmappa verkefnisins er `uppbod`.

## Póstvaktin

Vefurinn sendir engan póst sjálfur. Hann setur póst í biðröð (`uppbod.postur`) og póstvakt sækir hann,
sendir úr Gmail og merkir sem sendan. Sama vakt les svör við fjöldapóstinum og skráir áhuga.
Vaktin notar þessi föll með stjórnlyklinum:

| Fall | Til hvers |
|---|---|
| `uppbod_stjorn_ahugi(lykill, netfang, true)` | Fyrirtæki svaraði „já“: áhugi skráður í öllum flokkum sem það passar í. Skilar hlekknum þess. |
| `uppbod_stjorn_postur(lykill)` | Póstur sem bíður: yfirboð, staðfesting á boði, týndur hlekkur, fasaskipti, umsóknir. |
| `uppbod_stjorn_postur_sent(lykill, ids)` | Merkir póst sem sendan. |
| `uppbod_stjorn_nytt_fyrirtaeki(...)` | Bætir við fyrirtæki sem sótti um aðgang og býr til hlekk. |

## Það sem vantar

- Gagnagrunnur og hýsing fyrir raunútgáfuna (skrefin hér að ofan).
- Póstvaktin er hönnuð en ekki sett upp. Texti póstanna er óskrifaður.
- Skilmálar: hvaða tímabil 48.000 kr. og einkarétturinn ná yfir, vsk., og hvað gerist ef enginn býður í flokk.
- Stjórnsíðan sýnir stöðuna en breytir engu nema að merkja umsóknir afgreiddar.
