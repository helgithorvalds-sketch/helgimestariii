# Inneignir í bæklingunum — hönnunarlýsing

*15. desember 2026. Staða: bíður samþykkis Helga.*

Merkingar: **(Helgi)** = Helgi sagði þetta. **(tillaga)** = mitt val, má breyta.

## Tilgangur

Fyrirtæki í bæklingunum þremur (foreldra-, fyrirtækja- og húseigendabæklingi) eiga að
geta boðið **inneign í krónum** í stað prósentuafsláttar. **(Helgi)**

Ástæðan: mörg fyrirtæki svöruðu „við erum aldrei með afslætti“ (ljósmyndarar,
Svefnráðgjöf, UltraForm o.fl.). Inneign lækkar ekki verðskrána og virkar eins og
gjafabréf. **(tillaga að túlkun)**

## Markmið

- Eitt kerfi sem virkar fyrir netverslun, verslun, bæði saman og þjónustu. **(Helgi)**
- Inneignin er eins og gjafabréf sem viðskiptavinurinn þarf að sækja sér sjálfur;
  ekki allir fá hana sjálfkrafa. **(Helgi)**
- Fyrirtækið þarf ekkert að gera fyrir hvern viðskiptavin. Enginn póstur á hverja
  virkjun, engin innskráning starfsfólks, engin þjálfun. Stórt fyrirtæki með 40
  starfsmenn (dæmi Helga: Ormsson) á að ráða við þetta án vandræða. **(Helgi)**
- Helgi sér hve margir skanna, virkja og nota hjá hverju fyrirtæki. **(tillaga)**

## Ekki markmið

- Engin tenging við kassakerfi eða netverslunarkerfi fyrirtækjanna.
- Engin greiðslumiðlun: peningar fara aldrei í gegnum kerfið. Fyrirtækið dregur
  inneignina sjálft frá.
- Ekkert app. Allt er vefsíða sem opnast úr QR-kóða.
- Engin innskráning fyrirtækja í fyrstu útgáfu.

## Það sem má ekki gerast

- Að inneign sé í raun ótakmarkaður frípeningur (sami kóði prentaður í öll eintök
  án skilyrða).
- Að fyrirtæki fái straum af póstum eða símtölum út af einstökum inneignum.
- Að símanúmer viðskiptavina séu lesanleg almenningi (sjá Skorður).

## Inneignarformið

Hvert fyrirtæki velur tölur í eitt fast form:

> **X kr. inneign upp í fyrstu viðskipti yfir Y kr.** Ein á viðskiptavin. Gildir til dd.mm.áááá.

Reitir á hverri inneign:

| Reitur | Skýring |
|---|---|
| Fyrirtæki | Tenging við röð í `companies` |
| Bæklingur | foreldra / fyrirtækja / húseigenda |
| Upphæð (X) | kr. |
| Lágmarksviðskipti (Y) | kr., má vera 0 |
| Gildir til | dagsetning |
| Þak | hámarksfjöldi virkjana, má vera ótakmarkað |
| Innlausn | netverslun / verslun / bæði / þjónusta |
| Netkóði | kóðinn sem fyrirtækið stillti í sinni netverslun (ef við á) |
| Leiðbeiningar | ein lína, t.d. „Nefndu kóðann þegar þú bókar“ |
| Virk | já/nei, svo hægt sé að slökkva strax |

Þumalputtaregla til fyrirtækja: inneign um 10% af dæmigerðum fyrstu viðskiptum,
lágmark 5–10 sinnum inneignin. **(tillaga)**

## Leið viðskiptavinarins

1. **Skanna.** QR-kóði við fyrirtækið í bæklingnum opnar síðu inneignarinnar:
   nafn fyrirtækis, upphæð, skilmálar og hnappurinn „Virkja inneign“.
2. **Virkja.** Viðskiptavinur slær inn símanúmer, fær sex stafa kóða í SMS og
   staðfestir. Ein virkjun á símanúmer á hverja inneign. Ef þakinu er náð sést
   „Inneignirnar eru búnar“ í stað hnappsins.
3. **Gjafabréfið.** Skjár sem sýnir upphæð, lágmark, gildistíma, einkvæmt númer
   gjafabréfsins og hvernig það er notað. SMS með hlekk á gjafabréfið fylgir svo
   hægt sé að opna það aftur seinna.
4. **Nota.** Fer eftir innlausn:

| Innlausn | Það sem viðskiptavinur sér | Það sem fyrirtækið gerir |
|---|---|---|
| Netverslun | Netkóðinn og hnappur „Afrita kóða“ | Stillir kóðann einu sinni í sínu kerfi: föst upphæð, lágmarkskaup, ein notkun á viðskiptavin |
| Verslun | Hnappurinn „Nota núna“. Eftir staðfestingu: grænn skjár með upphæð, nafni fyrirtækis, klukku og niðurteljara (10 mín.), síðan „Notað“ | Starfsmaður lítur á skjáinn og dregur upphæðina frá |
| Bæði | Báðir kostir á sama skjá | Bæði ofangreint |
| Þjónusta | Númer gjafabréfsins og leiðbeiningalínan; „Nota núna“ þegar greitt er | Dregur upphæðina frá á reikningi |

„Nota núna“ spyr „Ertu við kassann? Þetta er ekki hægt að afturkalla“ áður en
gjafabréfið er merkt notað. **(tillaga)**

5. **Áminning.** Eitt SMS 14 dögum fyrir gildislok ef gjafabréfið er ónotað. **(tillaga)**

## Það sem fyrirtækið fær

- Einn uppsetningarpóst frá Helga: formið, QR-kóðinn, og fyrir netverslanir hvaða
  kóða á að stilla og með hvaða skilyrðum.
- Eitt blað (PDF) til að hengja við kassann: „Svona lítur gild inneign út“ með mynd
  af græna skjánum. **(tillaga)**
- Yfirlit einu sinni í mánuði: skannanir, virkjanir, notað í verslun. Í fyrstu
  útgáfu sendir Helgi það sjálfur úr yfirlitinu sínu; sjálfvirk sending kemur
  seinna. **(tillaga)**

## Það sem Helgi fær

Ný síða í kerfinu, „Inneignir“:

- Listi yfir inneignir eftir bæklingi og fyrirtæki með tölum: skannað, virkjað,
  notað, eftir af þaki.
- Stofna og breyta inneign (reitirnir að ofan), kveikja og slökkva.
- Sækja QR-kóða sem mynd fyrir prentun (SVG og PNG).
- Afrita mánaðaryfirlit fyrirtækis sem texta til að líma í póst.

## Aðferðir sem voru skoðaðar

1. **Klippimiði og einn kóði á fyrirtæki, ekkert kerfi.** Ódýrast og tilbúið
   strax. Gefur engar tölur, enga „virkjun“ og ekkert þak. Helgi vildi kóða/QR og
   að ekki allir fengju inneign.
2. **Virkjun hjá Helga með QR og símanúmeri (valið).** Viðskiptavinurinn vinnur
   vinnuna, fyrirtækið gerir ekkert fyrir hvern og einn, Helgi fær tölur. Kostar
   smíði og SMS-gjöld.
3. **Einkvæmir einnota kóðar tengdir kerfum fyrirtækjanna.** Öruggast gegn
   misnotkun og gæfi nákvæmar netsölutölur, en krefst tengingar við hvert
   netverslunar- og kassakerfi. Óraunhæft fyrir hundruð ólíkra fyrirtækja.

Helgi valdi aðferð 2 í samtalinu 15.12.2026.

## Þekktir veikleikar (samþykktir með aðferð 2)

- Netkóðinn er sá sami fyrir alla sem virkja og getur lekið. Lágmarkskaup, ein
  notkun á viðskiptavin og heildarþak í kerfi fyrirtækisins takmarka tjónið.
- Notkun í netverslun sést ekki í kerfinu; aðeins virkjanir og „Nota núna“.
- Sami viðskiptavinur gæti notað inneign bæði á netinu og í verslun.
- Græni skjárinn er trúnaðaratriði milli viðskiptavinar og starfsmanns; hægt er að
  falsa skjámynd. Klukkan og niðurteljarinn gera það erfiðara.

## Skorður

- Kerfið er í sama verkefni: React + Vite + Supabase.
- Opnar síður viðskiptavina mega ekki sýna neitt úr sölukerfinu. Þær lesa og
  skrifa eingöngu í gegnum bakendaföll (edge functions), aldrei beint í töflur.
- Nýjar töflur með símanúmerum og gjafabréfum eru lokaðar almenningi (RLS án
  opinna reglna). Núverandi töflur eru með opnar „allow all“ reglur; það má ekki
  endurtaka fyrir þessi gögn.
- Símanúmer eru persónuupplýsingar: síðan þarf stuttan texta um að númerið sé
  aðeins notað til að staðfesta og minna á inneignina. Númerum er eytt 90 dögum
  eftir gildislok. **(tillaga)**
- SMS-þjónusta er ekki tengd enn. Sending SMS á að vera á einum stað í kóðanum
  svo hægt sé að skipta um þjónustu.
- Orðalag skilmála („kynningarinneign“, ekki keypt gjafabréf) þarf yfirlestur áður
  en prentað er; reglur um gildistíma gjafabréfa hafa ekki verið staðfestar.

## Ákvarðanir eftir yfirlestur (allt tillögur)

- **Skilmálar frystir við virkjun.** Gjafabréf geymir upphæð, lágmark og gildistíma
  eins og þau voru þegar það var virkjað. Breytingar á inneign gilda bara um nýjar
  virkjanir.
- **Tveir rofar.** „Virk = nei“ stöðvar nýjar virkjanir; gjafabréf sem þegar eru
  til gilda áfram. Sérstakur rofi, „Loka alveg“, stöðvar líka notkun og felur
  netkóðann (fyrir leka); gjafabréfið sýnir þá „Inneignin er ekki lengur í boði“.
- **Efni til fyrirtækja er handunnið í fyrstu útgáfu.** Kerfið býr til QR-kóðann og
  afritanlegan uppsetningartexta. Blaðið við kassann gerir Helgi sjálfur.
- **Áminning.** Gjafabréf fyrir netverslun fær hnappinn „Ég er búin(n) að nota
  hana“. Áminning fer aðeins á gjafabréf sem eru hvorki merkt notuð í verslun né
  með þessum hnappi.
- **Opnu síðurnar eru sér vefur.** Sér inngangur og sér útgáfa, aðskilin frá
  sölukerfinu, svo prentaða slóðin leiði aldrei inn í það. Sjá lið 3 hér að neðan.

## Opið fyrir Helga

1. **SMS-þjónusta.** Hvaða þjónustu á að nota og hver stofnar reikninginn? Án
   hennar er ekki hægt að staðfesta símanúmer.
2. **Slóð opnu síðnanna.** Á hvaða léni eiga QR-kóðarnir að opnast? Slóðin fer á
   prent og má ekki breytast eftir það.
3. **Sölukerfið er ólæst í dag.** Engin innskráning er á neinni síðu og töflurnar
   eru opnar öllum sem hafa slóðina. Síðan „Inneignir“ þarf innskráningu til að
   lokuðu töflurnar séu í raun lokaðar. Á að setja innskráningu á allt sölukerfið
   (mælt með) eða bara á Inneignir?

## Eftirlátið smiðnum

- Töfluskipan og nöfn, snið gjafabréfsnúmera, útlit síðna innan núverandi hönnunar.
- Vörn gegn misnotkun á SMS-sendingum (hraðatakmörk á númer og IP-tölu).
- Hvernig skannanir eru taldar.
- Prófanir: reglurnar (ein á númer, þak, gildistími, „Nota núna“ aðeins einu
  sinni) skulu prófaðar sjálfvirkt.
