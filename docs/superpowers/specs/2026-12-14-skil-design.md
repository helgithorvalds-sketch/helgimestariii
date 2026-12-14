# Skil: vsk, laun og skattskil með samþykki

## Tilgangur
Helgi á ekki að þurfa að muna eftir eða hugsa um vsk-skýrslur, launaskil og árleg skattskil.
Kerfið fylgist með, reiknar, lætur vita og hefur allt tilbúið. Helgi samþykkir alltaf sjálfur
áður en nokkuð telst skilað.

## Markmið
- Síðan „Skil" í appinu sýnir alla skiladaga framundan, upphæð sem stefnir í og stöðu.
- Áminning í tölvupósti viku fyrir skiladag og aftur tveimur dögum fyrir, með tölunum.
- Tölur koma sjálfkrafa úr Payday (reikningar, kostnaður, fjárhagur).
- Hvert skil fer í gegnum: óklárað → tilbúið til samþykkis → samþykkt → skilað.
- Kerfið flaggar frávik: mikil breyting frá fyrra tímabili, kostnaður án fylgiskjals, ógreiddir reikningar.

## Ekki markmið
- Senda inn til Skattsins sjálfvirkt. Payday-API býður ekki upp á að skila vsk-skýrslu eða keyra
  laun, og skil krefjast rafrænna skilríkja. Innsendingin sjálf er einn smellur hjá Helga í Payday
  (eða hjá bókara); kerfið sýnir nákvæmlega hvaða tölur eiga að standa þar og hlekk beint á staðinn.
- Ársreikningur og skattframtal félags. Kerfið minnir á og tekur saman gögn fyrir bókarann.
- Koma í stað bókhaldskerfis.

## Það sem má alls ekki gerast
- Skil merkt „skilað" án þess að Helgi hafi samþykkt.
- Rangar reglur (prósentur, dagsetningar) án þess að sjáist hvaðan þær koma.

## Leiðir sem voru skoðaðar
1. **Byggja ofan á Payday (valið).** Payday reiknar þegar laun og sendir vsk-skýrslur og skilagreinar
   til Skattsins. Við lesum gögnin, förum yfir þau, minnum á og höldum utan um samþykki.
   Minnst áhætta, minnst vinna, lögleg skil.
2. **Reikna og skila sjálf beint til Skattsins.** Krefst vottunar og skilríkja; ekki raunhæft.
3. **Bara dagatal með áminningum.** Einfalt en Helgi þyrfti samt að finna tölurnar sjálfur.

## Hönnun
**Gögn (Supabase)**
- `skil_reglur`: tegund skila, tíðni, gjalddagi/eindagi, prósentur, gildistími, heimild (hlekkur á skatturinn.is).
  Reglur eru staðfestar á skatturinn.is við smíði og eru gögn, ekki kóði, svo auðvelt sé að uppfæra.
- `skil`: eitt atriði á hvert tímabil (tegund, tímabil, eindagi, staða, reiknaðar tölur, frávik,
  samþykkt af/hvenær, skilað hvenær, athugasemd).
- `skil_stillingar`: rekstrarform (ehf. eða eigin kennitala), vsk-tíðni, hvort laun eru greidd, netfang áminninga.

**Tegundir skila í fyrstu útgáfu**
- Vsk-skýrsla (á tveggja mánaða fresti; ársskil ef við á): útskattur eftir þrepum, innskattur, til greiðslu.
- Launaskil mánaðarlega: staðgreiðsla, tryggingagjald, lífeyrissjóður, stéttarfélag.
- Árlegt: launamiðar/verktakamiðar, skattframtal, ársreikningur (bara áminning og gagnapakki).

**Bakendi (Supabase-föll)**
- `skil-sync`: keyrir daglega. Býr til komandi tímabil út frá reglum, sækir gögn úr Payday,
  reiknar tölur og frávik, uppfærir stöðu.
- `skil-aminning`: keyrir daglega. Sendir tölvupóst þegar 7 og 2 dagar eru í eindaga og skil ekki kláruð.
- Payday-lyklar (clientId/clientSecret) og tölvupóstlykill eru geymdir sem leyndarmál í Supabase, aldrei í kóða.

**Viðmót**
- Síðan „Skil": listi yfir næstu skil efst (dagar eftir, upphæð, staða), saga fyrir neðan.
- Smáatriði hvers skila: sundurliðun talna, frávik, „Samþykkja", svo „Merkja sem skilað" með hlekk á Payday.

## Ákvarðanir Claude (ekki staðfestar af Helga)
- Tölvupóstur sendur með Resend; krefst lykils.
- Launatölur: Payday hafnar aðgangi að bókhaldshlutanum (staðfest 14.12.2026), svo vsk er reiknaður úr sölureikningum og skráðum kostnaði og launaskil út frá mánaðarlaunum sem skráð eru í stillingum.
- Rekstrarform er stilling; sjálfgefið ehf.

## Það sem Helgi þarf að útvega
- Payday API-lykla (clientId og clientSecret, búnir til í stillingum Payday).
- Staðfestingu frá bókara á vsk-tíðni og hvaða launatengdu gjöld eiga við.
