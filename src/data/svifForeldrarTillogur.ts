/**
 * Tillögur að fyrirtækjum í lausu flokkana í foreldrabæklingnum (rannsókn 7.12.2026).
 * Allt eru fyrirtæki sem hafa EKKI svarað póstinum. Hver tillaga hefur tengilið (eiganda eða
 * stjórnanda), síma, hlekk á vöruna sem á við flokkinn og rök fyrir því af hverju hún passar.
 * simaTegund: „beint“ = farsími/beint númer tengiliðs, „adalnumer“ = aðalnúmer fyrirtækisins.
 * Hlaðið sér (stór skrá) í SvifForeldrar.tsx.
 */
export type SimaTegund = "beint" | "adalnumer" | "ekkert";
export type Tillaga = {
  nafn: string; vefur: string; tengilidur: string; titill: string; heimild: string;
  simi: string; simaTegund: SimaTegund; netfang: string; vara: string; rok: string;
};
export type FlokksTillogur = { heiti: string; athugasemd: string; fyrirtaeki: Tillaga[] };

export const TILLOGUR: Record<string, FlokksTillogur> = {
  "G1-01": {
    "heiti": "G1-01 · Meðgöngufatnaður",
    "athugasemd": "Fann aðeins tvö sterk íslensk fyrirtæki sem ekki hafa svarað. H verslun (Nike-meðgöngufatnaður) er í eigu Icepharma, sem hefur svarað. Kubuneh er sjálfboðaliðaverslun með notuð föt í Vestmannaeyjum, og meðgöngulína Kjólaleigu var tóm. Lindex á Íslandi (LDX 19) gæti selt MOM-línuna en það fékkst ekki staðfest (vefurinn svaraði ekki).",
    "fyrirtaeki": [
      {
        "nafn": "Tvö Líf",
        "vefur": "https://tvolif.is",
        "tengilidur": "Ásdís Birta Gunnarsdóttir",
        "titill": "Eigandi / stjórnarmaður Tvö Líf ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins (Tvö Líf ehf., kt. 650105-0360) + ja.is (persónuskráning með netfangi asdis@tvolif.is)",
        "simi": "663 1313",
        "simaTegund": "beint",
        "netfang": "asdis@tvolif.is",
        "vara": "https://tvolif.is/product-category/fatnadur/",
        "rok": "Eina sérverslun landsins sem byggir alfarið á meðgöngu- og brjóstagjafafatnaði (Noppies, Mamalicious, Bravado, Carriwell o.fl.), með verslun í Glæsibæ og vefverslun síðan 2005. Meðgöngufatnaður er kjarnavaran, svo foreldrabæklingur hittir nákvæmlega markhópinn þeirra."
      },
      {
        "nafn": "Mía",
        "vefur": "https://miaverslun.is",
        "tengilidur": "Alexandra Helga Ívarsdóttir",
        "titill": "Eigandi (stjórnarmaður Móa&Mía ehf.)",
        "heimild": "Síðan Um Mía (miaverslun.is/pages/um-okkur) + fyrirtækjaskrá Skattsins (kt. 540322-1630) + ja.is",
        "simi": "863 2539",
        "simaTegund": "beint",
        "netfang": "info@miaverslun.is",
        "vara": "https://miaverslun.is/collections/medgongu-fatnadur",
        "rok": "Barnavöruverslun í Ármúla 40 og á netinu með sérstaka meðgöngudeild (HATCH-meðgöngufatnaður, meðgöngupúðar, brjóstagjafavörur). Hún er ung og í vexti, og eigandinn tekur sjálf ákvarðanir um markaðsmál."
      }
    ]
  },
  "G1-04": {
    "heiti": "G1-04 · Meðgöngujóga og meðgönguleikfimi",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Yogaljós",
        "vefur": "https://yogaljos.is",
        "tengilidur": "Halla Björg Lárusdóttir",
        "titill": "Stofnandi og eigandi, ljósmóðir og jógakennari",
        "heimild": "Um okkur á yogaljos.is; númerið kemur fram á vefnum og á ja.is á hennar nafni",
        "simi": "615 2695",
        "simaTegund": "beint",
        "netfang": "info@yogaljos.is",
        "vara": "https://yogaljos.is/medgonguyoga/",
        "rok": "Meðgöngujóga og mömmujóga sem ljósmóðir kennir í sal Fæðingarheimilis Reykjavíkur, með fræðslu um fæðingu fléttaðri inn í tímana; nýtt námskeið hefst 4. janúar 2027. Meðgöngujóga er aðalstarfsemin og eigandinn ákveður sjálf."
      },
      {
        "nafn": "Jógasetrið",
        "vefur": "https://jogasetrid.is",
        "tengilidur": "Auður Bjarnadóttir",
        "titill": "Eigandi og stjórnarmaður Jógasetursins ehf., kennir meðgöngujóga",
        "heimild": "Fyrirtækjaskrá Skattsins (kt. 650106-2880) + starfsfólkssíða jogasetrid.is. Ekki tókst að staðfesta beint númer hennar á ja.is (margar með sama nafni)",
        "simi": "778 1000",
        "simaTegund": "adalnumer",
        "netfang": "jogasetrid@jogasetrid.is",
        "vara": "https://jogasetrid.is/jogatimar/medgongujoga/",
        "rok": "Rótgróið jógastúdíó í Skipholti (frá 2006) með meðgöngujóga á staðnum og á netinu, paranámskeið og mömmujóga. Auður hefur kennt meðgöngujóga í aldarfjórðung og er þekktasta nafnið á þessu sviði í Reykjavík."
      },
      {
        "nafn": "Meðgöngusund",
        "vefur": "https://medgongusund.is",
        "tengilidur": "Sólrún Sverrisdóttir",
        "titill": "Eigandi, sjúkraþjálfari",
        "heimild": "Forsíða medgongusund.is (\"eigandi Meðgöngusunds\") + ja.is (Meðgöngusund sf - Sólrún Sverrisdóttir)",
        "simi": "861 6252",
        "simaTegund": "beint",
        "netfang": "medgongusund@medgongusund.is",
        "vara": "https://medgongusund.is/timarnir/",
        "rok": "Meðgönguleikfimi í Grensáslaug undir stjórn sjúkraþjálfara síðan 2001, með hádegis- og kvöldtímum allt árið. Þetta er eina starfsemi fyrirtækisins og biðlistar sýna að þjónustan er eftirsótt."
      }
    ]
  },
  "G1-06": {
    "heiti": "G1-06 · Einkareknar ljósmæður og heimafæðingar",
    "athugasemd": "Einu fyrirtækin sem bjóða heimafæðingar eru Björkin og Fæðingarheimili Reykjavíkur, og bæði hafa svarað. Annars eru það einstakar ljósmæður á lista Ljósmæðrafélagsins (ljosmaedrafelag.is/heimaþjonusta), en þær eru ekki fyrirtæki með markaðsstarf. Því eru Ljósa og 9 mánuðir valin bæði hér og í G1-08, þar sem þau eru bestu einkareknu ljósmæðrafyrirtækin sem eftir eru. Þriðja fyrirtækið fannst ekki.",
    "fyrirtaeki": [
      {
        "nafn": "Ljósa – alhliða ljósmæðraþjónusta",
        "vefur": "https://www.ljosa.is",
        "tengilidur": "Helga Reynisdóttir",
        "titill": "Stofnandi og framkvæmdastjóri, ljósmóðir og IBCLC-brjóstagjafaráðgjafi",
        "heimild": "Síðan Um Ljósu (ljosa.is/umljosu); farsíminn er af ja.is. Ljósa er líka með 652 3845 í gagnagrunni Helga (af vefnum)",
        "simi": "821 4229",
        "simaTegund": "beint",
        "netfang": "helgareynisdottir@gmail.com",
        "vara": "https://www.ljosa.is/",
        "rok": "Fyrirtæki í Hafnarfirði sem ljósmæður reka, með fæðingarfræðslu á staðnum og á netinu, úrvinnslu fæðingar, bumbuhittinga, foreldramorgna og sónar. Ljósmæður þess sinna líka heimaþjónustu, svo það er næst því að vera einkarekin ljósmæðrastofa af þeim sem ekki hafa svarað. Er einnig valið í G1-08."
      },
      {
        "nafn": "9 mánuðir",
        "vefur": "https://9manudir.is",
        "tengilidur": "Elín Arna Gunnarsdóttir",
        "titill": "Eigandi, ljósmóðir",
        "heimild": "Síðan Um okkur á 9manudir.is (starfsmannalisti með beinu númeri)",
        "simi": "842 5456",
        "simaTegund": "beint",
        "netfang": "elinarna@9manudir.is",
        "vara": "https://9manudir.is/um-okkur/",
        "rok": "Sjálfstætt starfandi heilsumiðstöð í Hlíðasmára í Kópavogi, rekin af ljósmæðrum frá 2001, með yfir tíu ljósmæður í fæðingar- og brjóstagjafafræðslu, tvíburanámskeiðum og sónar. Þetta er stærsta einkarekna ljósmæðrastarfsemin utan fæðingarheimilanna. Er einnig valið í G1-08."
      }
    ]
  },
  "G1-07": {
    "heiti": "G1-07 · Doula og fæðingarstuðningur",
    "athugasemd": "Doulumarkaðurinn er mjög lítill. Móðurafl og Fæðingarheimilið (Paulina doula) hafa svarað. Vefur Helgu Árnadóttur doulu (helgadoula.github.io) er frá 2017 og virðist óvirkur. Sindija Tabaka er doula á Selfossi, utan svæðisins, og vefurinn hennar lokar á sjálfvirkan lestur. Guðný Rós er aðeins skráð á ja.is og hefur engan vef.",
    "fyrirtaeki": [
      {
        "nafn": "Hönd í hönd doula (Hönd í hönd ráðgjöf ehf.)",
        "vefur": "https://www.doula.is",
        "tengilidur": "Soffía Bæringsdóttir",
        "titill": "Stofnandi, doula síðan 2008 og fjölskyldufræðingur",
        "heimild": "Fyrirtækjaskrá Skattsins (b.t. Soffía Bæringsdóttir) + ja.is (sama númer á henni og fyrirtækinu) + doula.is/um-okkur",
        "simi": "862 4804",
        "simaTegund": "beint",
        "netfang": "soffia@hondihond.is",
        "vara": "https://www.doula.is/doulutjonusta",
        "rok": "Stærsta og elsta doulustofan á landinu (yfir 15 ár), með fæðingarfylgd, bráðavitjun á lokametrunum, hypnobirthing-fræðslu, rebozo og sængurleguþjónustu. Hún menntar líka nýjar doulur, svo Soffía er miðpunktur doulusamfélagsins. Er einnig valin í G1-09."
      },
      {
        "nafn": "Guðný Rós Vilhjálmsdóttir – doula",
        "vefur": "",
        "tengilidur": "Guðný Rós Vilhjálmsdóttir",
        "titill": "Doula, fæðingar- og meðgöngustuðningur",
        "heimild": "ja.is (skráð sem „doula, fæðingar- og meðgöngustuðningur“)",
        "simi": "788 7188",
        "simaTegund": "beint",
        "netfang": "gudnyrv@gmail.com",
        "vara": "https://ja.is/e/85Nk1/",
        "rok": "Sjálfstætt starfandi doula sem skráir sig opinberlega sem fæðingar- og meðgöngustuðning á já.is. Hún er minni aðili, en auglýsing í bæklingnum væri helsta leið hennar til að ná til verðandi foreldra."
      }
    ]
  },
  "G1-08": {
    "heiti": "G1-08 · Sónar og fósturgreining á einkastofum",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Lífsins Tré",
        "vefur": "https://www.lifsinstre.is",
        "tengilidur": "Margrét Elísabet Knútsdóttir (Höiriis)",
        "titill": "Eigandi, hjúkrunarfræðingur og ljósmóðir",
        "heimild": "Vefur lifsinstre.is + fyrirtækjaskrá Skattsins (Lífsins Tré-Ráðgjöf og með ehf., kt. 530114-0900) + ja.is (sama númer)",
        "simi": "867 3166",
        "simaTegund": "beint",
        "netfang": "sonar@lifsinstre.is",
        "vara": "https://www.lifsinstre.is/",
        "rok": "Eina einkarekna sónarstofan á Suðurnesjum (Aðalgata 60, Keflavík), með kynjasónar, 2D og 3D/4D/5D sónar á lægra verði en í Reykjavík. Hún hentar fullkomlega fyrir dreifingu bæklingsins á Suðurnesjum."
      },
      {
        "nafn": "9 mánuðir",
        "vefur": "https://9manudir.is",
        "tengilidur": "Elín Arna Gunnarsdóttir",
        "titill": "Eigandi, ljósmóðir",
        "heimild": "Síðan Um okkur á 9manudir.is (beint númer og netfang)",
        "simi": "842 5456",
        "simaTegund": "beint",
        "netfang": "elinarna@9manudir.is",
        "vara": "https://9manudir.is/sonar/",
        "rok": "Elsta og stærsta valfrjálsa sónarstofan (síðan 2006), með tvö GE Voluson-tæki og snemmsónar frá 7. viku upp í 3D/5D sónar í Kópavogi. Sónar er aðaltekjulindin. Er einnig valið í G1-06."
      },
      {
        "nafn": "Ljósa",
        "vefur": "https://www.ljosa.is",
        "tengilidur": "Helga Reynisdóttir",
        "titill": "Stofnandi og framkvæmdastjóri, ljósmóðir",
        "heimild": "Síðan Um Ljósu (ljosa.is/umljosu); farsíminn er af ja.is, og 652 3845 er á vef Ljósu samkvæmt gagnagrunni Helga",
        "simi": "821 4229",
        "simaTegund": "beint",
        "netfang": "helgareynisdottir@gmail.com",
        "vara": "https://www.ljosa.is/s%C3%B3nar",
        "rok": "Ljósmæðrastofa í Hafnarfirði með nýju Mindray-sónartæki: 2D frá 9. viku, kynjasónar og 3D/4D/5D, og myndir sendar beint í símann. Hún er í beinni samkeppni við 9 mánuði og hefur því hag af sýnileika. Er einnig valin í G1-06."
      }
    ]
  },
  "G1-09": {
    "heiti": "G1-09 · Heimaþjónusta eftir fæðingu",
    "athugasemd": "Aðeins eitt fyrirtæki fannst. Heimaþjónusta ljósmæðra er greidd af Sjúkratryggingum og veitt af einstökum ljósmæðrum, Björkinni og Fæðingarheimilinu (þau síðarnefndu hafa svarað). Heimilisþrif hefur líka svarað. Engin næturfóstru- eða sængurlegudoulufyrirtæki fundust á höfuðborgarsvæðinu; Sindija Tabaka (sængurlegudoula) starfar á Selfossi og fannst ekki með símanúmeri.",
    "fyrirtaeki": [
      {
        "nafn": "Hönd í hönd doula (Hönd í hönd ráðgjöf ehf.)",
        "vefur": "https://www.doula.is",
        "tengilidur": "Soffía Bæringsdóttir",
        "titill": "Stofnandi, doula og fjölskyldufræðingur",
        "heimild": "Fyrirtækjaskrá Skattsins + ja.is + doula.is/um-okkur",
        "simi": "862 4804",
        "simaTegund": "beint",
        "netfang": "soffia@hondihond.is",
        "vara": "https://www.doula.is/saengurleguthjonusta",
        "rok": "Býður sérstaka sængurleguþjónustu: kemur heim, hjálpar með barnið og létt heimilisverk og hjálpar systkinum að aðlagast. Þetta er eina einkarekna heimaþjónustan eftir fæðingu sem fannst og hefur ekki svarað, og hún er því best í bæði G1-07 og G1-09."
      }
    ]
  },
  "G1-N1": {
    "heiti": "G1-N1 · Meðgönguvítamín og bætiefni",
    "athugasemd": "Apótekarinn er ekki valinn: hann er í eigu Lyfja og heilsu, sem rekur líka Garðs Apótek, og það hefur svarað. Pregnacare er hjá Icepharma, sem hefur líka svarað. Lyfja er sterkur kostur hér líka (flokkurinn „Meðganga & brjóstagjöf“) en er valin í G2-02.",
    "fyrirtaeki": [
      {
        "nafn": "Venja",
        "vefur": "https://venja.is",
        "tengilidur": "Rakel Guðmundsdóttir",
        "titill": "Annar stofnenda og stjórnarformaður Venju bætiefna ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins (kt. 420720-0920) + síðan „Stofnað af konum fyrir konur“ (Sirrý og Rakel). Ja.is: sama heimilisfang og lögheimili félagsins",
        "simi": "867 4181",
        "simaTegund": "beint",
        "netfang": "venja@venja.is",
        "vara": "https://venja.is/collections/your-pregnancy-journey",
        "rok": "Íslenskt bætiefnamerki með heila vörulínu fyrir barneignaferlið: Prepare (fyrir getnað og viku 0–13), Create (frá 14. viku) og Nurture (brjóstagjöf), selt í áskrift. Meðgönguvítamín eru kjarnavara, og sem ungt fyrirtæki í vexti er það líklegt til að kaupa auglýsingar."
      },
      {
        "nafn": "Mamma veit best",
        "vefur": "https://mammaveitbest.is",
        "tengilidur": "Rúnar Páll Gígja",
        "titill": "Stjórnarmaður Mamma veit best ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins (kt. 520110-0700). Beint númer fannst ekki á ja.is",
        "simi": "445 8828",
        "simaTegund": "adalnumer",
        "netfang": "info@mammaveitbest.is",
        "vara": "https://mammaveitbest.is/voruflokkur/baetiefni/medgonguvitamin/",
        "rok": "Heilsuverslun og heildsala í Dalbrekku í Kópavogi með sérstakan flokk fyrir meðgönguvítamín (t.d. lífræn meðgöngufjölvítamín og Prenatal) og heimsendingu. Nafnið og vöruúrvalið höfða beint til mæðra."
      },
      {
        "nafn": "Systrasamlagið",
        "vefur": "https://www.systrasamlagid.is",
        "tengilidur": "Jóhanna Kristjánsdóttir",
        "titill": "Stjórnarformaður, önnur systranna sem eiga búðina",
        "heimild": "Fyrirtækjaskrá Skattsins (Systrasamlagið ehf., kt. 580413-2260). Beint númer ekki staðfest (margar með sama nafni á ja.is)",
        "simi": "511 6367",
        "simaTegund": "adalnumer",
        "netfang": "systrasamlagid@systrasamlagid.is",
        "vara": "https://www.systrasamlagid.is/voruflokkur/barnshafandi",
        "rok": "Heilsubúð og kaffihús á Óðinsgötu í Reykjavík með flokkinn „Barnshafandi“ (Viridian o.fl.) og fría heimsendingu yfir 18.000 kr. Hún er vinsæl hjá markhópnum, ungum heilsumeðvituðum konum í 101."
      }
    ]
  },
  "G2-02": {
    "heiti": "G2-02 · Brjóstapumpur til sölu",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Móðurást",
        "vefur": "https://modurast.is",
        "tengilidur": "Guðrún Jónasdóttir",
        "titill": "Stjórnarmaður Móðurástar ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins (kt. 440414-0440). Beint númer ekki staðfest (margar með sama nafni á ja.is)",
        "simi": "564 1451",
        "simaTegund": "adalnumer",
        "netfang": "modurast@modurast.is",
        "vara": "https://modurast.is/brjostapumpuleiga",
        "rok": "Frumkvöðull í brjóstapumpum á Íslandi: hefur leigt Medela Symphony og Ardo-pumpur í áratugi og selur pumpur, pumpusett, brjóstaskildi (17–36 mm) og fylgihluti á Laugavegi 178. Pumpur eru sérgrein verslunarinnar."
      },
      {
        "nafn": "Lyfja",
        "vefur": "https://www.lyfja.is",
        "tengilidur": "Karen Ósk Gylfadóttir",
        "titill": "Framkvæmdastjóri Lyfju (áður forstöðumaður vöru- og markaðssviðs)",
        "heimild": "Tilkynning Festi 11.10.2024 (GlobeNewswire). Tvær með þessu nafni eru á ja.is og því var ekkert beint númer tilgreint",
        "simi": "530 3800",
        "simaTegund": "adalnumer",
        "netfang": "lyfja@lyfja.is",
        "vara": "https://www.lyfja.is/verslun/modir-og-barn/brjostagjof/brjostapumpur/",
        "rok": "Stærsta apótekskeðja landsins, með útibú um allt höfuðborgarsvæðið og á Suðurnesjum, og breiðasta úrval brjóstapumpa (Medela, Lansinoh, MAM, Chicco; 4.900–39.400 kr.) í búð og vefverslun. Framkvæmdastjórinn kemur úr markaðsmálum."
      },
      {
        "nafn": "Dótabúðin (Chicco á Íslandi)",
        "vefur": "https://dotabudin.is",
        "tengilidur": "Elísabet Ingvarsdóttir",
        "titill": "Stjórnarmaður Gullskóga ehf. (rekur Dótabúðina)",
        "heimild": "Ja.is (Dótabúðin - Gullskógar ehf., kt. 701202-2790) + fyrirtækjaskrá Skattsins. Ekkert símanúmer er skráð á hana á ja.is",
        "simi": "412 9900",
        "simaTegund": "adalnumer",
        "netfang": "dotabudin@dotabudin.is",
        "vara": "https://dotabudin.is/products/chicco-stimolatte-rafmagnspumpa",
        "rok": "Umboðs- og söluaðili Chicco á Íslandi (chicco.is vísar þangað), með Chicco-handpumpur, rafmagnspumpur og þráðlausar tvöfaldar pumpur, ásamt brjóstagjafavörum, í Grænatúni í Kópavogi og á netinu. Sem umboðsaðili hefur hún hag af að kynna vörumerkið."
      }
    ]
  },
  "G2-06": {
    "heiti": "G2-06 · Ungbarnablöndur og þurrmjólk",
    "athugasemd": "Icepharma (umboð Semper) og Nathan hafa svarað. Hagkaup er góður varakostur: Eva Laufey Hermannsdóttir, markaðs- og upplifunarstjóri, evalaufey@hagkaup.is, s. 563 5000 (hagkaup.is/skrifstofa).",
    "fyrirtaeki": [
      {
        "nafn": "Danól (umboð Nestlé / NAN)",
        "vefur": "https://www.danol.is",
        "tengilidur": "Jón Þorsteinn Oddleifsson",
        "titill": "Stjórnarmaður Danóls ehf. (biðja um vörumerkjastjóra Nestlé/NAN)",
        "heimild": "Fyrirtækjaskrá Skattsins (kt. 530802-2640). Innköllunartilkynning MAST/HER 9.1.2026 staðfestir að Danól flytur inn NAN. Enginn markaðsstjóri fannst nafngreindur",
        "simi": "595 8000",
        "simaTegund": "adalnumer",
        "netfang": "danol@danol.is",
        "vara": "https://www.mast.is/static/files/ft02_mher_danol_nan_09012026.pdf",
        "rok": "Innflytjandi Nestlé NAN-þurrmjólkur, sem er mest selda ungbarnablandan á Íslandi og fæst í Bónus, Hagkaup, Krónunni, Costco, Samkaupum og apótekum. Eftir innköllunina í janúar 2026 hafa þau sérstaka ástæðu til að byggja aftur upp traust foreldra."
      },
      {
        "nafn": "Ó. Johnson & Kaaber – ÍSAM (umboð HiPP)",
        "vefur": "https://ojk-isam.is",
        "tengilidur": "Anton Gylfi Pálsson",
        "titill": "Sölustjóri HiPP á Íslandi",
        "heimild": "Frétt á Vísi 20.5.2025 („sölustjóri Hipp á Íslandi“) + ja.is",
        "simi": "856 2706",
        "simaTegund": "beint",
        "netfang": "ojk-isam@ojk-isam.is",
        "vara": "https://www.visir.is/g/20252728228d/studla-ad-heilbrigdi-med-lifraenum-barnamat",
        "rok": "Tók nýlega við dreifingu HiPP, þar á meðal HiPP Organic COMBIOTIK-ungbarnaþurrmjólkur, sem fæst í öllum matvöruverslunum. Sölustjórinn er að byggja vörumerkið upp á Íslandi og er því líklegur kaupandi að auglýsingu fyrir nýbakaða foreldra."
      },
      {
        "nafn": "Krónan",
        "vefur": "https://www.kronan.is",
        "tengilidur": "Guðrún Aðalsteinsdóttir",
        "titill": "Framkvæmdastjóri Krónunnar",
        "heimild": "Tilkynning Festi (2022) og MarketScreener. Markaðsstjóri fannst ekki nafngreindur",
        "simi": "585 7000",
        "simaTegund": "adalnumer",
        "netfang": "kronan@kronan.is",
        "vara": "https://www.kronan.is/voruurval/17-00-00-bornin/17-01-00-barnamatur/17-01-03-thurrmjolk",
        "rok": "Matvörukeðja með sérstakan vöruflokk fyrir þurrmjólk í deildinni „Börnin“, og Snjallverslunin sendir heim um allt höfuðborgarsvæðið. Hún er með verslanir á Suðurnesjum og er sjálfsagður staður til að kaupa ungbarnablöndu."
      }
    ]
  },
  "G2-07": {
    "heiti": "G2-07 · Pelar, túttur og sótthreinsun",
    "athugasemd": "Tvö Líf er líka valin í G1-01 vegna þess að hún er sterkust í báðum flokkum. Yrja er ekki valin, þar sem pelaflokkurinn hennar var tómur, og Dótabúðin (Chicco-pelar og -sótthreinsitæki) er notuð í G2-02. Lyfja (125 vörur í pelum og snuðum) er einnig góður varakostur.",
    "fyrirtaeki": [
      {
        "nafn": "Fífa barnavöruverslun",
        "vefur": "https://fifa.is",
        "tengilidur": "Jón Pétur Jónsson",
        "titill": "Stjórnarmaður Örninn Hjól ehf. (rekstraraðili Fífu, kt. 480904-2730)",
        "heimild": "Ja.is (FÍFA barnavöruverslun, kt. 480904-2730) + fyrirtækjaskrá Skattsins. Á ja.is er Jón Pétur Jónsson verslunarmaður með 892 7978, en það var ekki staðfest að það sé sami maður",
        "simi": "562 6500",
        "simaTegund": "adalnumer",
        "netfang": "fifa@fifa.is",
        "vara": "https://fifa.is/products/peli-options-120ml-nn",
        "rok": "Rótgróin barnavöruverslun í Faxafeni með Dr. Brown's Options+ pela og túttur, pelabursta og stútkrúsir, og heimsendingu um allt land. Hún er ein þekktasta barnavöruverslun Reykjavíkur."
      },
      {
        "nafn": "Nine Kids",
        "vefur": "https://www.ninekids.is",
        "tengilidur": "Sigríður Rún Siggeirsdóttir",
        "titill": "Stjórnarmaður / eigandi NineKids ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins (kt. 640818-0770) + ja.is (persónunúmer)",
        "simi": "787 3373",
        "simaTegund": "beint",
        "netfang": "ninekids@ninekids.is",
        "vara": "https://www.ninekids.is/products/peli-natural-s-peli-pistachio",
        "rok": "Barnavöruverslun í Bæjarlind í Kópavogi og á netinu með 17 vörur í pelaflokknum (Natural S-pelar, Mammafeel-pelar og -túttur, pelauppþvottalög). Eigandinn er sjálf í brúnni og ákveður markaðsmál."
      },
      {
        "nafn": "Tvö Líf",
        "vefur": "https://tvolif.is",
        "tengilidur": "Ásdís Birta Gunnarsdóttir",
        "titill": "Eigandi / stjórnarmaður Tvö Líf ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins + ja.is (asdis@tvolif.is)",
        "simi": "663 1313",
        "simaTegund": "beint",
        "netfang": "asdis@tvolif.is",
        "vara": "https://tvolif.is/product-category/barnavorur/pelar/",
        "rok": "Tvö Líf er með breiðasta pelaúrvalið hjá sérverslun: sérflokka fyrir pela og aukahluti, pelahitara, pelavélar og sótthreinsi- og uppþvottavélar (Difrax o.fl.) í Glæsibæ og á netinu. Hún er því best hér líka, auk G1-01."
      }
    ]
  },
  "G2-08": {
    "heiti": "G2-08 · Snuð, bitleikföng og tanntökuvörur",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Lyfja",
        "vefur": "https://www.lyfja.is",
        "tengilidur": "Arnheiður Leifsdóttir",
        "titill": "Forstöðumaður markaðs- og vefmála",
        "heimild": "lyfja.is/um-lyfju/vinnustadurinn/framkvaemdastjorn (einnig Karen Ósk Gylfadóttir framkvæmdastjóri, karenosk@lyfja.is)",
        "simi": "530 3800",
        "simaTegund": "adalnumer",
        "netfang": "arnheidur@lyfja.is",
        "vara": "https://www.lyfja.is/verslun/modir-og-barn/snud/",
        "rok": "Stærsta apótekskeðja landsins með sérflokk fyrir snuð (MAM, BIBS) og tanntöku/naghringi, með apótek um allt höfuðborgarsvæðið og í Reykjanesbæ; gefur líka Vöggugjöf til nýbakaðra foreldra og er því vön að ná til þeirra."
      },
      {
        "nafn": "Krílin",
        "vefur": "https://krilin.is",
        "tengilidur": "Olga Ingrid Heiðarsdóttir",
        "titill": "Stjórnarformaður Krílin ehf. (kt. 521020-0830)",
        "heimild": "Skatturinn fyrirtækjaskrá",
        "simi": "",
        "simaTegund": "ekkert",
        "netfang": "krilin@krilin.is",
        "vara": "https://krilin.is/snud-nagdot/",
        "rok": "Íslensk sérverslun með ungbarnavörur sem er með eigin flokk fyrir snuð og nagdót (m.a. Elodie Details snuð) og flytur sjálf inn; lítil, vaxandi vefverslun í Skeifunni sem sendir um allt land. Ekkert símanúmer birt á vefnum, hafa samband á netfang."
      },
      {
        "nafn": "Yrja barnavöruverslun",
        "vefur": "https://yrjaverslun.is",
        "tengilidur": "Kristján Bergsteinsson",
        "titill": "Stjórnarformaður Yrja verslun ehf. (kt. 510820-1180)",
        "heimild": "Skatturinn fyrirtækjaskrá",
        "simi": "780 5500",
        "simaTegund": "adalnumer",
        "netfang": "fyrirspurn@yrjaverslun.is",
        "vara": "https://yrjaverslun.is/vorur/barnavorur/hattatimi/snud/",
        "rok": "Vefverslun sem selur BIBS snuð, sérflokk fyrir fæðusnuð og nagdót, þ.e. akkúrat þessa vörulínu; aðsetur á Selfossi en sendir um allt land, svo auglýsing á höfuðborgarsvæðinu og Suðurnesjum er leið hennar til nýrra foreldra. (Sími af já.is skv. gagnagrunni; 1819 sýnir 780 2200.)"
      }
    ]
  },
  "G2-09": {
    "heiti": "G2-09 · Barnamatur í krukkum og pokum",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Krónan",
        "vefur": "https://www.kronan.is",
        "tengilidur": "Guðrún Aðalsteinsdóttir",
        "titill": "Framkvæmdastjóri Krónunnar",
        "heimild": "kronan.is/frettir (fréttatilkynningar 2025–2026). Markaðsstjóri var Hjördís Elsa Ásgeirsdóttir skv. frétt frá 2020, óstaðfest hvort hún gegnir enn starfinu.",
        "simi": "585 7000",
        "simaTegund": "adalnumer",
        "netfang": "kronan@kronan.is",
        "vara": "https://www.kronan.is/voruurval/17-00-00-bornin/17-01-00-barnamatur/17-01-04-barnamatur-i-krukku",
        "rok": "Matvörukeðja með heila barnamatardeild í vefverslun (skvísur, grautar, barnamatur í krukku, þurrmjólk, millimál) og verslanir um allt höfuðborgarsvæðið og í Reykjanesbæ; einn stærsti sölustaður barnamatar á landinu."
      },
      {
        "nafn": "Hagkaup",
        "vefur": "https://www.hagkaup.is",
        "tengilidur": "Eva Laufey Hermannsdóttir",
        "titill": "Markaðs- og upplifunarstjóri",
        "heimild": "hagkaup.is/skrifstofa (framkvæmdastjóri er Sigurður Reynaldsson, sr@hagkaup.is)",
        "simi": "563 5000",
        "simaTegund": "adalnumer",
        "netfang": "evalaufey@hagkaup.is",
        "vara": "https://www.hagkaup.is",
        "rok": "Stórmarkaður með barnamatarhillur (Semper, Ella's Kitchen, Organix skvísur) í verslunum í Skeifunni, Garðabæ, Spönginni og víðar á höfuðborgarsvæðinu, auk Wolt-heimsendingar. Vefverslun Hagkaups selur ekki matvöru, svo enginn vöruhlekkur er til fyrir barnamatinn."
      },
      {
        "nafn": "Innnes",
        "vefur": "https://innnes.is",
        "tengilidur": "Magnús Óli Ólafsson",
        "titill": "Forstjóri (óstaðfest)",
        "heimild": "prospeo.io (þriðja aðila gagnagrunnur, óstaðfest); Skatturinn sýnir Baldvin Valtýsson stjórnarformann Innnes ehf.",
        "simi": "530 4000",
        "simaTegund": "adalnumer",
        "netfang": "innnes@innnes.is",
        "vara": "https://innnes.is/millimal-orkustangir-og-barnavorur/barnavorur/",
        "rok": "Einn stærsti matvöruheildsali landsins og umboðsaðili Organix (skvísur og hrískökur fyrir ungbörn) sem selur í allar matvöruverslanir; sem birgir hefur hann hag af því að vörumerkið nái beint til foreldra."
      }
    ]
  },
  "G2-12": {
    "heiti": "G2-12 · Matarstólar og barnastólar",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Epal",
        "vefur": "https://www.epal.is",
        "tengilidur": "Kjartan Páll Eyjólfsson",
        "titill": "Framkvæmdastjóri",
        "heimild": "epal.is/pages/starfsfolk",
        "simi": "520 4949",
        "simaTegund": "beint",
        "netfang": "kpe@epal.is",
        "vara": "https://www.epal.is/collections/tripp-trapp-barnastoll",
        "rok": "Rótgróin hönnunarverslun og helsti söluaðili Stokke Tripp Trapp, sem er þekktasti matarstóll landsins, með verslanir í Skeifunni, Kringlunni, Smáralind og á Laugavegi; Tripp Trapp-síðan sýnir að stóllinn er aðalvara í barnadeildinni."
      },
      {
        "nafn": "IKEA Ísland",
        "vefur": "https://www.ikea.is",
        "tengilidur": "Guðný Camilla Aradóttir",
        "titill": "Markaðs- og samskiptastjóri",
        "heimild": "ikea.is/is/starfsfolk",
        "simi": "520 2500",
        "simaTegund": "adalnumer",
        "netfang": "gudny.camilla@ikea.is",
        "vara": "https://www.ikea.is/is/products/barna-ikea/husgogn-fyrir-born/barnastolar-og-bordbunadur",
        "rok": "Selur ANTILOP, sem er líklega algengasti matarstóllinn á íslenskum heimilum, ásamt barnadiskum og -borðbúnaði; stór verslun í Kauptúni í Garðabæ sem nær til allra foreldra á höfuðborgarsvæðinu og Suðurnesjum. Valið líka í G4-02 þar sem IKEA er augljós söluaðili í báðum flokkum."
      },
      {
        "nafn": "I AM HAPPY barnavöruverslun",
        "vefur": "https://iamhappy.is",
        "tengilidur": "Herdís Elísabet Kristinsdóttir",
        "titill": "Stjórnarmaður I am Happy slf. (kt. 541112-0730)",
        "heimild": "Skatturinn fyrirtækjaskrá",
        "simi": "780 5900",
        "simaTegund": "adalnumer",
        "netfang": "iamhappy@iamhappy.is",
        "vara": "https://iamhappy.is/products/silver-cross-eat-play-matarstoll",
        "rok": "Sérverslun í Garðabæ, söluaðili Silver Cross, sem selur Eat&Play 4-í-1 matarstólinn ásamt vögnum og bílstólum; lítil sérverslun sem nær best til nýrra foreldra með auglýsingu. Einnig valin í G3-01 (vagnar), þar sem hún er sterkari. (Sími af já.is skv. gagnagrunni.)"
      }
    ]
  },
  "G2-16": {
    "heiti": "G2-16 · D-vítamín, lýsi og bætiefni fyrir börn",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Lýsi hf.",
        "vefur": "https://www.lysi.com/is",
        "tengilidur": "Páll A. Erlingsson",
        "titill": "Sölustjóri innanlandssölu",
        "heimild": "lysi.com/is/company/personnel (einnig Ottó Ingi Þórisson, yfirmaður neytendavöru, otto@lysi.is; aðalnúmer 525 8100)",
        "simi": "695 8119",
        "simaTegund": "beint",
        "netfang": "pall@lysi.is",
        "vara": "https://www.lysi.com/is/consumer-products/childrens-cod-liver-oil",
        "rok": "Íslenski lýsisframleiðandinn sem býr til Krakkalýsi og Krakka Omega með D-vítamíni, vörurnar sem ung- og smábarnavernd mælir með; þekktasta vörumerkið í flokknum og framleitt í Reykjavík."
      },
      {
        "nafn": "Artasan (Velvera.is)",
        "vefur": "https://www.velvera.is",
        "tengilidur": "Brynjúlfur Guðmundsson",
        "titill": "Framkvæmdastjóri",
        "heimild": "artasan.is/um-artasan/stjornendur-og-stjorn",
        "simi": "414 9200",
        "simaTegund": "adalnumer",
        "netfang": "artasan@artasan.is",
        "vara": "https://www.velvera.is/barnavorur/vitamin-og-naering/better-you-d400-infant-munnsprey-born-undir-3-ara/",
        "rok": "Heildsala í Garðabæ, umboðsaðili BetterYou, og selur D400 Infant D-vítamínúða fyrir börn undir 3 ára í apótek og á Velvera.is, auk breiðs barnavöruúrvals; framkvæmdastjórinn er fyrrum markaðsstjóri, svo líklegt er að hann ákveði auglýsingar sjálfur."
      },
      {
        "nafn": "Mamma veit best",
        "vefur": "https://mammaveitbest.is",
        "tengilidur": "Rúnar Páll Gígja",
        "titill": "Stjórnarmaður Mamma veit best ehf. (kt. 520110-0700)",
        "heimild": "Skatturinn fyrirtækjaskrá",
        "simi": "445 8828",
        "simaTegund": "adalnumer",
        "netfang": "info@mammaveitbest.is",
        "vara": "https://mammaveitbest.is/voruflokkur/barna-vitamin/",
        "rok": "Heilsuvöruverslun og heildsala í Kópavogi með sérflokk fyrir barnavítamín (m.a. Dropi þorskalýsi og Mercola barnavítamín), selur í eigin verslun, vefverslun og í Krónuna. Minni aðili en hin tvö, en sjálfstæð verslun sem treystir á beina markaðssetningu."
      }
    ]
  },
  "G3-01": {
    "heiti": "G3-01 · Barnavagnar",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "I AM HAPPY barnavöruverslun",
        "vefur": "https://iamhappy.is",
        "tengilidur": "Herdís Elísabet Kristinsdóttir",
        "titill": "Stjórnarmaður I am Happy slf. (kt. 541112-0730)",
        "heimild": "Skatturinn fyrirtækjaskrá",
        "simi": "780 5900",
        "simaTegund": "adalnumer",
        "netfang": "iamhappy@iamhappy.is",
        "vara": "https://iamhappy.is/collections/barnavagnar",
        "rok": "Sérverslun með Silver Cross barnavagna (Cove ferðakerfi, Nia, Reef), vagnstykki og fylgihluti, staðsett í Garðabæ; vagnar eru aðalvaran og því beint markmið fyrir auglýsingu til verðandi foreldra. (Sími af já.is skv. gagnagrunni.)"
      },
      {
        "nafn": "MiniPlay",
        "vefur": "https://miniplay.is",
        "tengilidur": "Sigrún Kjartansdóttir",
        "titill": "Stjórnarmaður Vitta ehf. (rekstraraðili MiniPlay, kt. 490184-1559)",
        "heimild": "Skatturinn fyrirtækjaskrá + skilmálar miniplay.is",
        "simi": "519 7711",
        "simaTegund": "adalnumer",
        "netfang": "miniplay@miniplay.is",
        "vara": "https://miniplay.is/collections/barnavagnar",
        "rok": "Fjölskyldufyrirtæki í Kópavogi (Tónahvarf 10), stofnað 2022, sem er söluaðili Anex barnavagna (Flo, IQ, Modu, Air-Q) með verslun og vefverslun; ungt fyrirtæki í vexti sem þarf að kynna sig fyrir nýjum foreldrum."
      },
      {
        "nafn": "Móðurást",
        "vefur": "https://www.modurast.is",
        "tengilidur": "Guðrún Jónasdóttir",
        "titill": "Stjórnarmaður Móðurást ehf. (kt. 440414-0440)",
        "heimild": "Skatturinn fyrirtækjaskrá",
        "simi": "564 1451",
        "simaTegund": "adalnumer",
        "netfang": "modurast@modurast.is",
        "vara": "https://www.modurast.is/verslun/vagnar-og-kerrur/silver-cross-cove-2",
        "rok": "Gamalgróin barnavöruverslun á Laugavegi 178 sem selur Silver Cross vagna (Cove) og kerrur ásamt brjóstapumpuleigu, og hefur þjónað nýbökuðum foreldrum í Reykjavík í áratugi."
      }
    ]
  },
  "G3-03": {
    "heiti": "G3-03 · Tvíburavagnar og systkinakerrur",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Nine Kids",
        "vefur": "https://www.ninekids.is",
        "tengilidur": "Sigríður Rún Siggeirsdóttir",
        "titill": "Stjórnarmaður NineKids ehf. (kt. 640818-0770)",
        "heimild": "Skatturinn fyrirtækjaskrá",
        "simi": "775 5999",
        "simaTegund": "adalnumer",
        "netfang": "ninekids@ninekids.is",
        "vara": "https://www.ninekids.is/products/cybex-gazelle-s",
        "rok": "Cybex-söluaðili í Bæjarlind í Kópavogi með Cybex Gazelle S systkinakerru (og rafdrifna e-Gazelle S) ásamt aukasæti og systkinapalli, skýrasta tvíbura/systkinalausn sem fæst í íslenskri verslun. Valin líka í G3-09 (burðarpokar) þar sem hún er einnig sterkust."
      },
      {
        "nafn": "Coolshop Ísland",
        "vefur": "https://www.coolshop.is",
        "tengilidur": "",
        "titill": "Ekkert íslenskt nafn birt (dönsk vefverslun, Coolshop A/S í Óðinsvéum)",
        "heimild": "coolshop.is/pages/about",
        "simi": "519 3590",
        "simaTegund": "adalnumer",
        "netfang": "info@coolshop.is",
        "vara": "https://www.coolshop.is/ungboern-boern/kerrur-kerruvagnar-aukahlutir/systkinakerrur-tviburakerrur/",
        "rok": "Íslensk vefverslun með sérstakan flokk fyrir systkina- og tvíburakerrur (m.a. Bumbleride Indie Twin, Babytrold OS2 Twin), langstærsta úrval tvíburakerra á íslensku. Hún er hins vegar í danskri eigu og ekki með íslenskan tengilið, svo ákvörðun fer líklega í gegnum Danmörku. Einnig valin í G3-06."
      },
      {
        "nafn": "Barnið okkar",
        "vefur": "https://barnidokkar.is",
        "tengilidur": "Sigurður Jónsson",
        "titill": "Stjórnarmaður Tredecim ehf. (rekstraraðili Barnið okkar, kt. 521114-0370)",
        "heimild": "Skatturinn fyrirtækjaskrá + skilmálar barnidokkar.is",
        "simi": "553 8313",
        "simaTegund": "adalnumer",
        "netfang": "info@barnidokkar.is",
        "vara": "https://barnidokkar.is/verslun/twin-connector-leclerc/",
        "rok": "Vefverslun og heildsala með vagna og kerrur (Bass Next, Leclerc) sem selur Leclerc Twin Connector til að tengja tvær kerrur og systkinapall; félagið er skráð í Reykjanesbæ og því heimafyrirtæki á Suðurnesjum. Einnig valin í G3-09. Verslunin í Hlíðasmára er að loka en vefverslunin heldur áfram."
      }
    ]
  },
  "G3-04": {
    "heiti": "G3-04 · Hlaupakerrur og útivistarkerrur",
    "athugasemd": "Aðeins tvö fyrirtæki fundust sem selja hlaupa-/útivistarkerrur sem aðalvöru. Margt & Mikið (Thule Chariot) vísar nú á penninn.is og selur ekki lengur kerrur, Coolshop er ekki með slíkar kerrur í leit og Fífa er rekin af sama félagi og Örninn. Ef þriðja nafnið vantar má nefna Nine Kids (Cybex Avi Spin útivistarkerra), en hún er þegar valin í G3-03 og G3-09.",
    "fyrirtaeki": [
      {
        "nafn": "Örninn",
        "vefur": "https://orninn.is",
        "tengilidur": "Jón Pétur Jónsson",
        "titill": "Framkvæmdastjóri Örninn hjól ehf.",
        "heimild": "mbl.is Framúrskarandi fyrirtæki 2020 + Skatturinn fyrirtækjaskrá (stjórnarmaður Örninn Hjól ehf., kt. 480904-2730)",
        "simi": "588 9890",
        "simaTegund": "adalnumer",
        "netfang": "orninn@orninn.is",
        "vara": "https://orninn.is/products/0100652417-thule-chariot-cross-2-single",
        "rok": "Rótgróin reiðhjólaverslun í Faxafeni og umboðsaðili Thule Chariot (Cross, Lite, Sport, einföld og tvöföld), fjölnota kerra sem breytist í hlaupakerru, hjólavagn og skíðasleða, ásamt Burley jogger-settum. Sama félag rekur Fífu (sjá G3-06), svo eitt símtal nær yfir báða flokka."
      },
      {
        "nafn": "TRI verslun",
        "vefur": "https://tri.is",
        "tengilidur": "Bergþór Jóhannsson",
        "titill": "Stjórnarformaður (kt. 520911-1540)",
        "heimild": "Skatturinn fyrirtækjaskrá + vefur tri.is",
        "simi": "571 8111",
        "simaTegund": "adalnumer",
        "netfang": "info@tri.is",
        "vara": "https://tri.is/vara/12847-cube-jogger-kit-for-kids-trailer-double",
        "rok": "Þríþrautar- og reiðhjólaverslun á Suðurlandsbraut sem selur Cube barnavagna (einfalda og tvöfalda) með hlaupasetti (jogger kit), og nær því beint til virkra foreldra sem vilja hlaupa eða hjóla með barnið."
      }
    ]
  },
  "G3-06": {
    "heiti": "G3-06 · Barnabílstólar fyrir ungbörn",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Fífa barnavöruverslun",
        "vefur": "https://fifa.is",
        "tengilidur": "Jón Pétur Jónsson",
        "titill": "Framkvæmdastjóri Örninn hjól ehf. (rekstraraðili Fífu)",
        "heimild": "Skilmálar fifa.is (rekstraraðili Örninn hjól ehf.) + mbl.is Framúrskarandi 2020 + Skatturinn fyrirtækjaskrá",
        "simi": "562 6500",
        "simaTegund": "adalnumer",
        "netfang": "fifa@fifa.is",
        "vara": "https://fifa.is/categories/billinn/bilstolar",
        "rok": "Ein stærsta sérverslun landsins með barnavörur (Faxafeni 8), með stóran bílstólaflokk (Maxi-Cosi, Britax o.fl.), bílstólamátun og samstarf við tryggingafélög; þangað fara foreldrar sem leita að fyrsta bílstólnum. ATH: sama félag og Örninn (G3-04), en Fífa er augljóst val í þessum flokki."
      },
      {
        "nafn": "Bílasmiðurinn hf.",
        "vefur": "https://bilasmidurinn.is",
        "tengilidur": "Páll Þ. Leifsson",
        "titill": "Framkvæmdastjórn, innkaup, ráðgjöf og sala",
        "heimild": "bilasmidurinn.is/starfsmenn (einnig Erla Leifsdóttir framkvæmdarstýra; Skatturinn: Leifur Þorleifsson stjórnarformaður)",
        "simi": "567 2330",
        "simaTegund": "adalnumer",
        "netfang": "bilasmidurinn@bilasmidurinn.is",
        "vara": "https://bilasmidurinn.is/birgjar/recaro-kids/",
        "rok": "Umboðsaðili Recaro Kids á Íslandi (Bíldshöfða 16) með ungbarnabílstóla (t.d. Avan/Kio með isofix-base) og stóla fyrir eldri börn, ásamt ráðgjöf. Fjölskyldufyrirtæki sem selur líka annan bílabúnað, en sem innflytjandi Recaro hefur það skýran hag af því að ná til nýrra foreldra."
      },
      {
        "nafn": "Coolshop Ísland",
        "vefur": "https://www.coolshop.is",
        "tengilidur": "",
        "titill": "Ekkert íslenskt nafn birt (dönsk vefverslun, Coolshop A/S)",
        "heimild": "coolshop.is/pages/about",
        "simi": "519 3590",
        "simaTegund": "adalnumer",
        "netfang": "info@coolshop.is",
        "vara": "https://www.coolshop.is/ungboern-boern/bilstolar-aukahlutir/",
        "rok": "Íslensk vefverslun með stóran bílstólaflokk, m.a. Maxi-Cosi ungbarnastóla (CabrioFix i-Size með base), og sendir um allt land. Er í danskri eigu og án íslensks tengiliðs; einnig valin í G3-03."
      }
    ]
  },
  "G3-09": {
    "heiti": "G3-09 · Burðarpokar og burðarsjöl",
    "athugasemd": "Fá íslensk fyrirtæki eru með burðarpoka sem aðalvöru. Aha.is/Sóley úr gagnagrunninum er ekki hægt að staðfesta (vefurinn lokaður fyrir sjálfvirkri skoðun) og BabyBjörn-söluaðili fannst ekki. Nine Kids og Barnið okkar eru einnig valin í G3-03.",
    "fyrirtaeki": [
      {
        "nafn": "Nine Kids",
        "vefur": "https://www.ninekids.is",
        "tengilidur": "Sigríður Rún Siggeirsdóttir",
        "titill": "Stjórnarmaður NineKids ehf. (kt. 640818-0770)",
        "heimild": "Skatturinn fyrirtækjaskrá",
        "simi": "775 5999",
        "simaTegund": "adalnumer",
        "netfang": "ninekids@ninekids.is",
        "vara": "https://www.ninekids.is/products/coya-carrier-burdarpoki",
        "rok": "Mesta úrval burðarpoka í íslenskri sérverslun: Cybex Coya, Laya og Amya auk Wildride, með sérstaka Cybex-burðarpokasíðu; verslun í Bæjarlind í Kópavogi og vefverslun."
      },
      {
        "nafn": "Barnið okkar",
        "vefur": "https://barnidokkar.is",
        "tengilidur": "Sigurður Jónsson",
        "titill": "Stjórnarmaður Tredecim ehf. (kt. 521114-0370)",
        "heimild": "Skatturinn fyrirtækjaskrá",
        "simi": "553 8313",
        "simaTegund": "adalnumer",
        "netfang": "info@barnidokkar.is",
        "vara": "https://barnidokkar.is/voruflokkur/heimilid/burdarpoki-magapoki/",
        "rok": "Er með sérflokk fyrir burðarpoka og magapoka (Lionelo Margareet o.fl.) ásamt Tula-vörum; heildsala og vefverslun skráð í Reykjanesbæ, og nær því til Suðurnesja sem heimafyrirtæki."
      },
      {
        "nafn": "Káti Fíllinn",
        "vefur": "https://katifillinn.is",
        "tengilidur": "Heidi Lupnaav",
        "titill": "Stofnandi og eigandi",
        "heimild": "katifillinn.is/pages/about-us",
        "simi": "",
        "simaTegund": "ekkert",
        "netfang": "heidi@katifillinn.is",
        "vara": "https://katifillinn.is/products/teygjanlegt-sjal-ur-lifraenum-bomull",
        "rok": "Íslenskt smáfyrirtæki sem hóf rekstur 2008 sem „Jökull Sling“ og saumaði burðarpoka; selur enn burðarsjal úr lífrænni bómull ásamt taubleyjum. Það er lítið og ekkert símanúmer birt, svo hafa þarf samband á netfang."
      }
    ]
  },
  "G4-02": {
    "heiti": "G4-02 · Barnarúm, vöggur og ferðarúm",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "La Boutique Design",
        "vefur": "https://www.laboutiquedesign.is",
        "tengilidur": "Maxime Sauvageon",
        "titill": "Stjórnarmaður Kauptu Betur ehf. (eigandi La Boutique Design, kt. 701118-0140)",
        "heimild": "Skatturinn fyrirtækjaskrá + skilmálar laboutiquedesign.is",
        "simi": "762 2466",
        "simaTegund": "adalnumer",
        "netfang": "contact@laboutiquedesign.is",
        "vara": "https://www.laboutiquedesign.is/products/mathy-by-bols-co-sleeping-crib-asymetry-pine-wood",
        "rok": "Hönnunarverslun á Mýrargötu með sérstakan barnaherbergisflokk: hliðarvöggur (co-sleeping), tvöfaldar hliðarvöggur og barnarúm frá Mathy by Bols; sérhæft og dýrara úrval sem hentar vel til auglýsingar til verðandi foreldra."
      },
      {
        "nafn": "Dótabúðin (Chicco)",
        "vefur": "https://dotabudin.is",
        "tengilidur": "Elísabet Ingvarsdóttir",
        "titill": "Stjórnarmaður Gullskógar ehf. (rekstraraðili Dótabúðarinnar, kt. 701202-2790)",
        "heimild": "Skatturinn fyrirtækjaskrá + fótur dotabudin.is",
        "simi": "412 9900",
        "simaTegund": "adalnumer",
        "netfang": "dotabudin@dotabudin.is",
        "vara": "https://dotabudin.is/products/chicco-next2me-magic-evo-beige",
        "rok": "Umboðsaðili Chicco á Íslandi (Grænatúni 1, Kópavogi) og selur Next2Me hliðarrúm (líka tvíburaútgáfu) og Chicco ferðarúm, vinsælustu hliðarvöggur landsins."
      },
      {
        "nafn": "IKEA Ísland",
        "vefur": "https://www.ikea.is",
        "tengilidur": "Guðný Camilla Aradóttir",
        "titill": "Markaðs- og samskiptastjóri",
        "heimild": "ikea.is/is/starfsfolk",
        "simi": "520 2500",
        "simaTegund": "adalnumer",
        "netfang": "gudny.camilla@ikea.is",
        "vara": "https://www.ikea.is/is/products/barna-ikea/svefn-barna",
        "rok": "Augljósasti söluaðili ódýrra barnarúma og rimlarúma (svefnlína Barna IKEA) með stóra verslun í Kauptúni; nær til nánast allra nýrra foreldra á svæðinu. Valið líka í G2-12."
      }
    ]
  },
  "G4-04": {
    "heiti": "G4-04 · Svefnpokar og reifar",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Nine Kids",
        "vefur": "https://www.ninekids.is",
        "tengilidur": "Helga Sigurðardóttir og Sigríður Rún Siggeirsdóttir",
        "titill": "Eigendur (50% hvor), NineKids ehf.",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); kt. 640818-0770 af skilmálasíðu ninekids.is",
        "simi": "775 5999",
        "simaTegund": "adalnumer",
        "netfang": "ninekids@ninekids.is",
        "vara": "https://www.ninekids.is/collections/svefnpokar",
        "rok": "Barnavöruverslun í Bæjarlind í Kópavogi með heilan flokk af Ergo Pouch svefnpokum og Cocoon Swaddle reifapokum (2.5 TOG o.fl.) auk svefnþjálfa. Svefnpokarnir eru meginlína hjá versluninni."
      },
      {
        "nafn": "Tvö Líf",
        "vefur": "https://tvolif.is",
        "tengilidur": "Ásdís Birta Gunnarsdóttir",
        "titill": "Eigandi (100%), Tvö Líf ehf.",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); kt. 650105-0360 á tvolif.is",
        "simi": "517 8500",
        "simaTegund": "adalnumer",
        "netfang": "tvolif@tvolif.is",
        "vara": "https://tvolif.is/product-category/svefninn/svefnpokar/",
        "rok": "Verslun fyrir verðandi og nýbakaðar mæður í Glæsibæ sem hefur sérstakan Ergo Pouch flokk í aðalvalmynd (svefnpokar, reifapokar, náttföt, white noise). Nær nákvæmlega til foreldra á meðgöngu og fyrstu mánuðina."
      },
      {
        "nafn": "Minimo",
        "vefur": "https://minimo.is",
        "tengilidur": "Hanna Ólafsdóttir og Birgir Guðjónsson",
        "titill": "Eigendur (50% hvort), Fatura ehf. sem rekur Minimo",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); Fatura ehf. kt. 431114-0620 á minimo.is/pages/skilmalar",
        "simi": "551 1411",
        "simaTegund": "adalnumer",
        "netfang": "minimo@minimo.is",
        "vara": "https://minimo.is/collections/svefn",
        "rok": "Barnavöruverslun í Faxafeni 10 með svefnflokk: Mushie muslin-svefnpoka, That's Mine ungbarnasvefnpoka og reifateppi (Mushie Swaddle, SwaddleMe). Sterk í mjúku svefnvörunum fyrir nýbura. (Símanúmer úr gagnagrunni Helga, ekki birt á vefnum.)"
      }
    ]
  },
  "G4-06": {
    "heiti": "G4-06 · Myrkvunargardínur og rúllugardínur",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Myrkvun",
        "vefur": "https://www.myrkvun.is",
        "tengilidur": "Bjarni Dagur Svansson (60%) / Svanur Kristjánsson (40%)",
        "titill": "Eigendur, Myrkvun ehf.",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur) (Myrkvun ehf. kt. 480615-2710)",
        "simi": "564 2000",
        "simaTegund": "adalnumer",
        "netfang": "myrkvun@myrkvun.is",
        "vara": "https://www.myrkvun.is/is/blind-screen",
        "rok": "Sérhæft í myrkvun: viðurkenndur umboðsaðili Blind Screen á Íslandi, sérsmíðuð gluggatjöld sem tryggja algjört myrkur fyrir góðan svefn, auk rúllu-, rimla- og plíseragardína. Verslun á Smiðjuvegi í Kópavogi og máltaka á höfuðborgarsvæðinu."
      },
      {
        "nafn": "Z-brautir & gluggatjöld",
        "vefur": "https://www.z.is",
        "tengilidur": "Guðrún Helga Theodórsdóttir og Jón Hilmarsson",
        "titill": "Eigendur og rekstraraðilar",
        "heimild": "Síðan Um okkur á z.is",
        "simi": "525 8200",
        "simaTegund": "adalnumer",
        "netfang": "verslun@z.is",
        "vara": "https://www.z.is/myrkvunargardinur/",
        "rok": "Rótgróin gluggatjaldaverslun (frá 1966) í Faxafeni 14 með sérsíðu fyrir myrkvunargardínur eftir máli: rúllugardínur með 100% myrkvun, máltaka og uppsetning. Stór og þekktur aðili á höfuðborgarsvæðinu."
      },
      {
        "nafn": "Álnabær",
        "vefur": "https://alnabaer.is",
        "tengilidur": "Unnur M. Magnadóttir",
        "titill": "Framkvæmda- og fjármálastjóri (Íris Einarsdóttir er sölustjóri; markaðsstjóri, Karen Eva Kristjánsdóttir, er í fæðingarorlofi)",
        "heimild": "Síðan Fyrirtækið (alnabaer.is/about)",
        "simi": "421 2061 (verslun í Keflavík) / 588 5900 (Reykjavík)",
        "simaTegund": "adalnumer",
        "netfang": "unnur@alnabaer.is",
        "vara": "https://alnabaer.is/category/rullugardinur",
        "rok": "Eitt stærsta gluggatjaldafyrirtæki landsins, með myrkvunarrúllugardínur (Myrkva-L/SL) og Twinlight eftir máli með verðreiknivél á vefnum. Rekur verslun og saumastofu í Keflavík og verslun í Síðumúla, svo það nær bæði til Suðurnesja og höfuðborgarsvæðisins."
      }
    ]
  },
  "G4-08": {
    "heiti": "G4-08 · Veggskraut og barnaherbergisskreytingar",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "DIMM",
        "vefur": "https://dimm.is",
        "tengilidur": "Anna Birna Helgadóttir, Erla Björk Guðnýjardóttir, Baldur Már Helgason og Skarphéðinn Kristjánsson",
        "titill": "Eigendur (25% hvert), Oscuro ehf. sem rekur DIMM",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); Oscuro ehf. kt. 500317-1670 á dimm.is/pages/skilmalar",
        "simi": "519 4251",
        "simaTegund": "adalnumer",
        "netfang": "dimm@dimm.is",
        "vara": "https://dimm.is/collections/barnamyndir",
        "rok": "Hönnunarverslun í Ármúla 44 með sérstakan barnaherbergisflokk og flokkinn Barnamyndir: veggspjöld fyrir barnaherbergið (Watercolor by Ruth, Krot dagsins, Poster and Frame), veggskraut, óróa og ljós. Meðal sterkustu verslana í barnaherbergjaskrauti."
      },
      {
        "nafn": "Bella Baby",
        "vefur": "https://bellababy.is",
        "tengilidur": "Helga Björg Loftsdóttir",
        "titill": "Eigandi (100%), HBL22 ehf. sem rekur Bella Baby",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); rekstraraðili HBL 22 ehf. skv. skilmálum bellababy.is",
        "simi": "864 7273",
        "simaTegund": "adalnumer",
        "netfang": "bellababy@bellababy.is",
        "vara": "https://bellababy.is/voruflokkur/barnaherbergid/",
        "rok": "Íslensk netverslun með barnavörur sem hefur sérflokkinn Barnaherbergið: stafaplaköt (íslenskir stafir) og loftbelgi til skrauts. Lítið fyrirtæki þar sem barnaherbergisskraut er áberandi lína. (Eina símanúmerið á vefnum er farsími.)"
      },
      {
        "nafn": "Epal",
        "vefur": "https://www.epal.is",
        "tengilidur": "Kjartan Páll Eyjólfsson",
        "titill": "Framkvæmdastjóri",
        "heimild": "Starfsmannasíða epal.is/pages/starfsfolk",
        "simi": "520 4949",
        "simaTegund": "beint",
        "netfang": "kpe@epal.is",
        "vara": "https://www.epal.is/vorur/barnavorur/barnaherbergi/",
        "rok": "Stærsta hönnunarverslunin (Skeifan, Kringlan, Smáralind, Laugavegur) með heila deild fyrir barnaherbergið: plaköt, barnalampa, trédýr, mottur og geymslubox. Augljós söluaðili barnaherbergisskreytinga á höfuðborgarsvæðinu."
      }
    ]
  },
  "G5-01": {
    "heiti": "G5-01 · Nýburaföt og heimferðarsett",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Mayoral á Íslandi",
        "vefur": "https://mayoraliceland.is",
        "tengilidur": "Albert Þór Magnússon og Lóa Dagbjört Kristjánsdóttir",
        "titill": "Eigendur (50% hvort), Sagas19 ehf. sem rekur Mayoral á Íslandi",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); Sagas19 ehf. kt. 410708-1160 í skilmálum mayoraliceland.is",
        "simi": "591 9095",
        "simaTegund": "adalnumer",
        "netfang": "netverslun@mayoraliceland.is",
        "vara": "https://mayoraliceland.is/collections/ungborn-strakar-0-18-manada",
        "rok": "Barnafataverslun með heilar línur fyrir ungbörn 0-18 mánaða (samfellur, fatasett, heilgalla, sparifót) og gjafaflokk fyrir barn í bumbu. Vefurinn vísar markaðsmálum beint á skrifstofuna í 591 9095."
      },
      {
        "nafn": "Polarn O. Pyret",
        "vefur": "https://polarnopyret.is",
        "tengilidur": "Kristín Björg Jónsdóttir",
        "titill": "Eigandi (100%), POP Retail ehf.",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); kt. 660514-1550 á polarnopyret.is/pages/skilmalar",
        "simi": "568 1822 (einnig 854 1822 á vefnum)",
        "simaTegund": "adalnumer",
        "netfang": "info@polarnopyret.is",
        "vara": "https://polarnopyret.is/collections/samfellur-og-heilgallar-0-1-ars",
        "rok": "Sænsk lífræn ungbarna- og barnafatamerki með verslun í Kringlunni og stórum 0-1 árs flokki: samfellur, heilgallar, náttgallar, sett og ullarföt. Ungbarnafötin eru kjarninn í vörumerkinu."
      },
      {
        "nafn": "As We Grow",
        "vefur": "https://aswegrowiceland.com",
        "tengilidur": "Margrét Arna Hlöðversdóttir",
        "titill": "Eigandi (95%), As We Grow ehf.",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); kt. 450912-3010 í skilmálum á aswegrowiceland.com",
        "simi": "519 3100",
        "simaTegund": "adalnumer",
        "netfang": "info@aswegrow.is",
        "vara": "https://aswegrowiceland.com/collections/ungborn",
        "rok": "Íslensk barnafatahönnun úr alpakka og náttúrulegum efnum, með sérflokk fyrir ungbörn (peysur, buxur, heilgalla og barnasett). Vinsæl sængur- og heimferðargjöf og íslenskt merki sem passar vel í bæklinginn."
      }
    ]
  },
  "G6-04": {
    "heiti": "G6-04 · Blautþurrkur og skiptivörur",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Taubleyjur.is",
        "vefur": "https://taubleyjur.is",
        "tengilidur": "Auður Friðgerður Th. Halldórsdóttir (40%); Kristín Anna Th. Jensdóttir og Auður Ebba Th. Jensdóttir (30% hvor)",
        "titill": "Eigendur, Bláfjóla ehf. (rekur einnig Noah Nappies)",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); Bláfjóla ehf. kt. 640123-0950 í skilmálum taubleyjur.is",
        "simi": "780 5854",
        "simaTegund": "adalnumer",
        "netfang": "taubleyjur@taubleyjur.is",
        "vara": "https://taubleyjur.is/collections/thurrkur-wipes",
        "rok": "Sérverslun í Glæsibæ og á netinu með margnota bambusþurrkur, blautpoka, skiptimottur og skiptitöskur; rekur einnig íslenska merkið Noah Nappies. Skiptivörur eru kjarnalína fyrirtækisins."
      },
      {
        "nafn": "Krónan",
        "vefur": "https://kronan.is",
        "tengilidur": "Guðrún Aðalsteinsdóttir",
        "titill": "Framkvæmdastjóri Krónunnar",
        "heimild": "Tilkynning Festi hf. um ráðningu (sept. 2022), staðfest í fréttum 2024",
        "simi": "585 7000",
        "simaTegund": "adalnumer",
        "netfang": "kronan@kronan.is",
        "vara": "https://kronan.is/svansvottadar-bleiur",
        "rok": "Matvörukeðja með verslanir um allt höfuðborgarsvæðið og í Reykjanesbæ, og sérsíðu fyrir svansvottaðar barnavörur (Grön Balance blautklútar og bleyjur). Þar kaupa flestir foreldrar blautþurrkur vikulega."
      },
      {
        "nafn": "Fífa",
        "vefur": "https://fifa.is",
        "tengilidur": "Jón Pétur Jónsson",
        "titill": "Aðaleigandi (70%) Örninn hjól ehf., rekstraraðila Fífu",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); rekstraraðili og kt. 480904-2730 á fifa.is/legal/skilmalar",
        "simi": "562 6500",
        "simaTegund": "adalnumer",
        "netfang": "fifa@fifa.is",
        "vara": "https://fifa.is/categories/heimilid/herbergid/skiptibord-dynur",
        "rok": "Ein stærsta sérverslun barnavara (Faxafen 8) með flokka fyrir skiptiborð og skiptidýnur, skiptitöskur, bleyjufötur og hreinlætisvörur. Sendir um land allt."
      }
    ]
  },
  "G6-05": {
    "heiti": "G6-05 · Barnahúðvörur og krem",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "CU2 heildsala (Childs Farm)",
        "vefur": "https://cu2.is",
        "tengilidur": "Karen Elva Smáradóttir",
        "titill": "Markaðsstýra (Þóra Ísaksen er framkvæmdastýra)",
        "heimild": "Starfsmannasíða cu2.is/um-okkur",
        "simi": "533 6333",
        "simaTegund": "adalnumer",
        "netfang": "cu2@cu2.is",
        "vara": "https://cu2.is/childs-farm/",
        "rok": "Innflytjandi Childs Farm, þekktasta barnahúðvörumerkisins í íslenskum verslunum (bossakrem, barnakrem, sjampó og baðvörur fyrir viðkvæma húð), sem dreift er á yfir 100 sölustaði. Hefur eigin markaðsstýru sem tekur ákvörðun um auglýsingar."
      },
      {
        "nafn": "Lyfja",
        "vefur": "https://www.lyfja.is",
        "tengilidur": "Karen Ósk Gylfadóttir",
        "titill": "Framkvæmdastjóri Lyfju (áður forstöðumaður vöru, markaðsmála og stafrænnar þróunar)",
        "heimild": "Tilkynning Festi hf. um breytingar á framkvæmdastjórn (okt. 2024)",
        "simi": "530 3800",
        "simaTegund": "adalnumer",
        "netfang": "anita@lyfja.is (úr gagnagrunni Helga; óvíst hver)",
        "vara": "https://www.lyfja.is/verslun/modir-og-barn/hudvorur/",
        "rok": "Stærsta apótekakeðjan, með apótek á höfuðborgarsvæðinu og í Reykjanesbæ, og stóran flokk barnahúðvara: barnakrem, barnaolíur, bossakrem og eigin línu. Foreldrar leita fyrst í apótek vegna húðvandamála ungbarna."
      },
      {
        "nafn": "Urtasmiðjan",
        "vefur": "https://urtasmidjan.is",
        "tengilidur": "Bylgja Sveinbjörnsdóttir",
        "titill": "Eigandi/rekstraraðili frá 2020",
        "heimild": "Síðan Um Urtasmiðjuna (urtasmidjan.is/pages/um-urtasmidjuna)",
        "simi": "863 1315",
        "simaTegund": "adalnumer",
        "netfang": "urtasmidjan@urtasmidjan.is",
        "vara": "https://urtasmidjan.is/collections/barnavorur",
        "rok": "Íslenskur framleiðandi jurtahúðvara (frá 1990) með barnalínu: Mömmu- og barnasalva sem er notaður á bleyjusvæði og Móðir og barn nuddolíu. Selur á netinu og í gegnum sölustaði um land allt; fyrirtækið er í Eyjafirði. (Eina símanúmerið er farsími.)"
      }
    ]
  },
  "G6-08": {
    "heiti": "G6-08 · Mild þvottaefni og svansmerktar hreinlætisvörur",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Danól (MILT)",
        "vefur": "https://danol.is",
        "tengilidur": "Ekki fannst nafngreindur markaðs- eða vörumerkjastjóri",
        "titill": "Danól ehf. (systurfélag Ölgerðarinnar); spyrja um vörumerkjastjóra sérvöru / MILT",
        "heimild": "Vefur Danól (starfsfólkssíða ekki aðgengileg); Skatturinn sýnir aðeins stjórnun samstæðunnar",
        "simi": "595 8000",
        "simaTegund": "adalnumer",
        "netfang": "vefverslun@danol.is",
        "vara": "https://vefverslun.danol.is/matvoruverslanir-gamla/vorumerki/servorur/milt?ProductID=491008_dan",
        "rok": "Dreifir MILT, svansvottuðu þvottaefni sem er sérstaklega ætlað viðkvæmri húð og litlum börnum og viðurkennt af dönsku astma- og ofnæmissamtökunum. Fæst í helstu matvöruverslunum og er nákvæmlega varan sem þessi flokkur fjallar um."
      },
      {
        "nafn": "EKOhúsið",
        "vefur": "https://ekohusid.is",
        "tengilidur": "Þuríður Hannesdóttir, Margrét Ólöf Ólafsdóttir og Hafrún Ósk Pálsdóttir",
        "titill": "Eigendur (1/3 hver), Ekohúsið verslun ehf.",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur) (kt. 490920-0720)",
        "simi": "773 1111",
        "simaTegund": "adalnumer",
        "netfang": "ekohusid@ekohusid.is",
        "vara": "https://ekohusid.is/products/thvottaefni-sensitive",
        "rok": "Vistvæn verslun í Síðumúla 37 sem selur Sonett þvottaefni fyrir viðkvæma húð, ullarsápu og blettasápu, og einnig taubleyjur, þjálfunarnærbuxur og barnavörur. Viðskiptavinahópurinn eru umhverfismeðvitaðir foreldrar."
      },
      {
        "nafn": "Dekra Innflutningur (Byoms)",
        "vefur": "https://dekra.is",
        "tengilidur": "Helgi Sigursteinn Ólafsson",
        "titill": "Raunverulegur eigandi (100%, óbeint), Dekra Innflutningur ehf.",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur) (kt. 410720-0510)",
        "simi": "867 0131",
        "simaTegund": "adalnumer",
        "netfang": "dekra@dekra.is",
        "vara": "https://dekra.is/vorur/byoms-godgerla-vidkvaemt-thvottaefni-neutral/",
        "rok": "Innflytjandi Byoms góðgerlaþvottaefnis án ilmefna, ensíma og litarefna, ofnæmis- og húðprófaðs og markaðssetts fyrir alla fjölskylduna. Byoms er hliðarlína hjá Dekra (aðallega naglalökk), en innflytjandinn hefur hag af því að kynna vöruna foreldrum."
      }
    ]
  },
  "G6-09": {
    "heiti": "G6-09 · Koppar og klósettþjálfun",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Móðurást",
        "vefur": "https://www.modurast.is",
        "tengilidur": "Guðrún Jónasdóttir",
        "titill": "Eigandi (100%), Móðurást ehf.",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); kt. 440414-0440 á modurast.is",
        "simi": "564 1451",
        "simaTegund": "adalnumer",
        "netfang": "modurast@modurast.is",
        "vara": "https://www.modurast.is/verslun/bleyjur-koppar-og-bleyjufotur",
        "rok": "Rótgróin barnavöruverslun með sérflokkinn Bleyjur, koppar og bleyjufötur, auk brjóstapumpuleigu og annarra vara fyrir ung börn. Foreldrar þekkja verslunina vel."
      },
      {
        "nafn": "MiniPlay",
        "vefur": "https://miniplay.is",
        "tengilidur": "Sigrún Kjartansdóttir",
        "titill": "Eigandi (100%), Vitta ehf. sem rekur MiniPlay",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); Vitta ehf. kt. 490184-1559 í skilmálum miniplay.is",
        "simi": "519 7711",
        "simaTegund": "adalnumer",
        "netfang": "miniplay@miniplay.is",
        "vara": "https://miniplay.is/collections/bleyjutunnur-og-koppar",
        "rok": "Barnavöru- og leikfangaverslun í Tónahvarfi í Kópavogi og á netinu, með sérflokk fyrir bleyjutunnur og koppa (t.d. Nattou 3-í-1 koppur sem er líka skemill og klósettseta)."
      },
      {
        "nafn": "Hagkaup",
        "vefur": "https://www.hagkaup.is",
        "tengilidur": "Eva Laufey Hermannsdóttir",
        "titill": "Markaðs- og upplifunarstjóri (framkvæmdastjóri er Sigurður Reynaldsson, sr@hagkaup.is)",
        "heimild": "Skrifstofusíða hagkaup.is/skrifstofa",
        "simi": "563 5000",
        "simaTegund": "adalnumer",
        "netfang": "evalaufey@hagkaup.is",
        "vara": "https://www.hagkaup.is/servara/heimili-og-lifsstill/ungbarnavorur/koppar-og-badvorur",
        "rok": "Stórverslun með verslanir á höfuðborgarsvæðinu og ungbarnadeild með flokkinn Koppar og baðvörur. Mikil umferð foreldra og þarna kaupa flestir sinn fyrsta kopp."
      }
    ]
  },
  "G7-01": {
    "heiti": "G7-01 · Barnalæknar á einkastofum",
    "athugasemd": "Fáar einkastofur barnalækna eru til á svæðinu; Domus barnalæknar eru langstærstir (um 35 barnalæknar). Læknastöðin er með barnalækni og barnaskurðlækni, en Heilsuklasinn aðeins með barnahjartalækni og er því veikasti kosturinn. Domus er einnig valið í G7-02 af því að það er augljóslega best í báðum flokkum (þar er vaktþjónusta barnalækna).",
    "fyrirtaeki": [
      {
        "nafn": "Domus barnalæknar",
        "vefur": "https://barnalaeknardomus.is",
        "tengilidur": "Hanna Lára Sveinsdóttir",
        "titill": "Framkvæmdastjóri",
        "heimild": "Síðan barnalaeknardomus.is/um-okkur/framkvaemdastjori/",
        "simi": "563 1030",
        "simaTegund": "beint",
        "netfang": "hanna@domusbarnalaeknar.is",
        "vara": "https://barnalaeknardomus.is/serfraedilaeknar/",
        "rok": "Stærsta læknastöð fyrir börn á landinu (Urðarhvarfi 8, Kópavogi) með um 35 barnalækna í almennum barnalækningum og undirsérgreinum, opin alla daga ársins. Augljósasti kosturinn fyrir foreldra sem leita barnalæknis."
      },
      {
        "nafn": "Læknastöðin Glæsibæ",
        "vefur": "https://laeknastodin.is",
        "tengilidur": "Úlfar Þórðarson",
        "titill": "Framkvæmdastjóri",
        "heimild": "Starfsmannasíða laeknastodin.is/starfsfolk/",
        "simi": "535 6800",
        "simaTegund": "adalnumer",
        "netfang": "ulfar@laeknastodin.is",
        "vara": "https://laeknastodin.is/laeknar/",
        "rok": "Einkarekin sérfræðilæknastöð í Álfheimum 74 með um 40 sérfræðinga, þar á meðal barnalækni (smitsjúkdómar barna), barnaskurðlækni og háls-, nef- og eyrnalækna. Leggur sérstaka áherslu á þjónustu við barnafjölskyldur."
      },
      {
        "nafn": "Heilsuklasinn – sérfræðilæknar",
        "vefur": "https://klasinn.is",
        "tengilidur": "Gunnar Örn Jóhannsson",
        "titill": "Fer með stjórnun (raunverulegur eigandi skv. fyrirtækjaskrá), Heilsuklasinn ehf.",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur) (kt. 650220-0640)",
        "simi": "599 1600",
        "simaTegund": "adalnumer",
        "netfang": "mottaka@klasinn.is",
        "vara": "https://klasinn.is/serfraedilaeknar/",
        "rok": "Heilsuklasi á Bíldshöfða með sérfræðilækna, þar á meðal barnahjartalækni, og rekur Heilsugæsluna Höfða með ung- og smábarnavernd, meðal annars á Suðurnesjum. Nær bæði til höfuðborgarsvæðisins og Suðurnesja."
      }
    ]
  },
  "G7-02": {
    "heiti": "G7-02 · Læknavakt og kvöld- og helgarþjónusta",
    "athugasemd": "Domus barnalæknar eru einnig í G7-01, en vaktþjónusta barnalækna er sérstakt þjónustuframboð og er augljóslega best í báðum flokkum. Tannlæknavaktin er þriðja val, fyrir tannáverka barna á kvöldin og um helgar, því önnur einkarekin kvöld- og helgarþjónusta fyrir börn fannst ekki.",
    "fyrirtaeki": [
      {
        "nafn": "Domus barnalæknar – bráða- og vaktþjónusta",
        "vefur": "https://barnalaeknardomus.is",
        "tengilidur": "Hanna Lára Sveinsdóttir",
        "titill": "Framkvæmdastjóri",
        "heimild": "Síðan barnalaeknardomus.is/um-okkur/framkvaemdastjori/",
        "simi": "563 1030",
        "simaTegund": "beint",
        "netfang": "hanna@domusbarnalaeknar.is",
        "vara": "https://barnalaeknardomus.is/vaktthjonusta/",
        "rok": "Eina vaktþjónusta barnalækna utan spítala: veik börn eru skoðuð á virkum kvöldum kl. 17-21 og um helgar (opið alla daga ársins). Bráða- og vaktþjónusta sérgreinalækna er gjaldfrjáls fyrir börn 2-17 ára."
      },
      {
        "nafn": "Læknavaktin",
        "vefur": "https://laeknavaktin.is",
        "tengilidur": "Gunnlaugur Sigurjónsson",
        "titill": "Stjórnarformaður og framkvæmdastjóri lækninga; fer með stjórnun Læknavaktarinnar ehf.",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur) (kt. 631298-2069) og Læknablaðið 2022",
        "simi": "544 4114",
        "simaTegund": "adalnumer",
        "netfang": "laeknavaktin@laeknavaktin.is",
        "vara": "https://laeknavaktin.is/",
        "rok": "Kvöld- og helgarlæknaþjónusta fyrir höfuðborgarsvæðið, með móttöku og vitjanaþjónustu (heimavitjanir kl. 17-23:30 virka daga og 8-23:30 um helgar). Þangað leita foreldrar fyrst þegar barn veikist utan opnunartíma heilsugæslu. (Vefurinn lokaði á sjálfvirka sókn, svo símanúmer og netfang eru úr gagnagrunni Helga.)"
      },
      {
        "nafn": "Tannlæknavaktin",
        "vefur": "https://tannlaeknavaktin.is",
        "tengilidur": "Kjartan Örn Þorgeirsson, Theódór Friðjónsson, Stefán Pálmason og Stefán Hallur Jónsson",
        "titill": "Eigendur (25% hver), Tannlæknavaktin ehf.",
        "heimild": "fyrirtækjaskrá Skattsins (raunverulegir eigendur); kt. 521112-1230 á tannlaeknavaktin.is",
        "simi": "426 8000",
        "simaTegund": "adalnumer",
        "netfang": "tannlaeknavaktin@gmail.com",
        "vara": "https://tannlaeknavaktin.is/",
        "rok": "Bráðaþjónusta tannlækna í Reykjavík, opin á kvöldin (til kl. 22 mán.-fim.) og um helgar kl. 10-20, sem sinnir tannáverkum og tannpínu. Á við þegar barn dettur og brýtur eða missir tönn utan opnunartíma."
      }
    ]
  },
  "G7-13": {
    "heiti": "G7-13 · Iðjuþjálfun og sjúkraþjálfun barna",
    "athugasemd": "Osteonordic er osteópatía, ekki löggilt sjúkra-/iðjuþjálfun, en ungbarnanámskeiðið passar beint við vandann. Varakostur í iðjuþjálfun: Heimastyrkur (Guðrún Jóhanna Hallgrímsdóttir iðjuþjálfi, St. Jó Hafnarfirði, heimastyrkur@heimastyrkur.is, skynúrvinnslumat barna; sími fannst ekki).",
    "fyrirtaeki": [
      {
        "nafn": "Gló Æfingastöð",
        "vefur": "https://glofelag.is/aefingastod",
        "tengilidur": "Kristín Dagmar Jóhannesdóttir",
        "titill": "Markaðs- og fjáröflunarstjóri Gló (yfirsjúkraþjálfari: Kolbrún Kristínardóttir; yfiriðjuþjálfi: Gunnhildur Jakobsdóttir; framkvæmdastjóri: Bergljót Borg)",
        "heimild": "glofelag.is/studningsfelag/folkid-okkar/starfsfolk",
        "simi": "535 0900",
        "simaTegund": "adalnumer",
        "netfang": "aefingastod@glofelag.is",
        "vara": "https://glofelag.is/aefingastod/um-aefingastod/idjuthjalfun",
        "rok": "Helsta sérhæfða miðstöð landsins í sjúkra- og iðjuþjálfun barna (áður Æfingastöðin), í Háaleitisbraut 13 í Reykjavík. Rekin án hagnaðarsjónarmiða en er með eigin markaðs- og fjáröflunarstjóra sem er rétti viðmælandinn."
      },
      {
        "nafn": "AFL Sjúkraþjálfun",
        "vefur": "https://aflid.is/",
        "tengilidur": "Rúnar Marinó Ragnarsson",
        "titill": "Sjúkraþjálfari og stjórnarformaður Sjúkraþjálfunar Afls ehf.",
        "heimild": "Skatturinn fyrirtækjaskrá (kt. 700699-2189) og starfsmannalisti á aflid.is/um-okkur",
        "simi": "511 4111",
        "simaTegund": "adalnumer",
        "netfang": "afl@aflid.is",
        "vara": "https://aflid.is/thjonusta/barna-og-unglingathjalfun-2/",
        "rok": "Stór stofa í Borgartúni með 14 sjúkraþjálfurum og sérstakri barna- og unglingaþjálfun frá 0 ára (seinkaður hreyfiþroski, hreyfihömlun). Engin tilvísun þarf lengur, svo foreldrar geta bókað beint."
      },
      {
        "nafn": "Osteonordic Ísland",
        "vefur": "https://osteonordic.is/",
        "tengilidur": "Ívar Dagsson",
        "titill": "Stjórnarmaður Osteonordic Iceland ehf. (skrifar einnig síðuna um hreyfiþjálfun ungbarna)",
        "heimild": "Skatturinn fyrirtækjaskrá (kt. 490425-0710) og osteonordic.is",
        "simi": "539 5003",
        "simaTegund": "adalnumer",
        "netfang": "info@osteonordic.is",
        "vara": "https://osteonordic.is/thjonusta/hreyfithjalfun-fyrir-ungaborn/",
        "rok": "Býður sérstakt 5 vikna hreyfiþjálfunarnámskeið fyrir ungbörn 3–24 mánaða í Reykjavík (Suðurlandsbraut 22). Hluti af stórri norrænni keðju sem opnaði hér 2025 og er að byggja upp markaðinn, svo líkleg til að auglýsa."
      }
    ]
  },
  "G7-14": {
    "heiti": "G7-14 · Barnasálfræðingar og atferlisráðgjöf",
    "athugasemd": "Sálfræðistofa Suðurnesja birtir ekkert símanúmer (á ja.is stendur að fyrirspurnir fari í gegnum netfang). Þarf því að hafa samband með tölvupósti. Varakostur með síma: Sálfræðistofan Höfðabakka, 527 7600 (en hún er valin í G8-08).",
    "fyrirtaeki": [
      {
        "nafn": "Sálstofan",
        "vefur": "https://salstofan.is/",
        "tengilidur": "Berglind Brynjólfsdóttir",
        "titill": "Sálfræðingur og stjórnarformaður Sálstofunnar ehf.",
        "heimild": "Skatturinn fyrirtækjaskrá (kt. 520410-0230) og salstofan.is/starfsfolk",
        "simi": "519 2211",
        "simaTegund": "adalnumer",
        "netfang": "berglind@salstofan.is (ritari@salstofan.is)",
        "vara": "https://salstofan.is/einstaklingar/",
        "rok": "Sálfræðistofa eingöngu fyrir börn, unglinga og foreldra þeirra í Kópavogi, með 12 sálfræðinga. Sinnir hegðunarvanda, kvíða og svefnvanda og heldur foreldranámskeið (PMT-O, Klókir krakkar)."
      },
      {
        "nafn": "Litla Kvíðameðferðarstöðin (Litla KMS)",
        "vefur": "https://www.litlakms.is/",
        "tengilidur": "Inga Wessman",
        "titill": "Sálfræðingur, meðeigandi og sér um rekstur Litlu KMS",
        "heimild": "litlakms.is/starfsfolk (um okkur)",
        "simi": "571 6110",
        "simaTegund": "adalnumer",
        "netfang": "litlakms@litlakms.is",
        "vara": "https://www.litlakms.is/",
        "rok": "Sérhæfð sálfræði- og ráðgjafaþjónusta fyrir börn og aðstandendur þeirra í Síðumúla 13 síðan 2016. Vinnur líka með svefnvanda og heldur uppeldisnámskeið fyrir foreldra (Hegðun 101)."
      },
      {
        "nafn": "Sálfræðistofa Suðurnesja",
        "vefur": "https://salsud.is/",
        "tengilidur": "Hulda Sævarsdóttir",
        "titill": "Sálfræðingur, meðeigandi og stjórnarformaður (Sigurður Þ. Þorsteinsson meðeigandi sinnir börnum)",
        "heimild": "Skatturinn fyrirtækjaskrá (kt. 460522-0990) og salsud.is/um-okkur",
        "simi": "",
        "simaTegund": "ekkert",
        "netfang": "salsud@salsud.is",
        "vara": "https://salsud.is/born-og-unglingar/",
        "rok": "Eina sálfræðistofan á Suðurnesjum (Tjarnargötu 2, Reykjanesbæ), með greiningu og meðferð barna án tilvísunar. Nær beint til foreldra á Suðurnesjum, þar sem bæklingnum er dreift."
      }
    ]
  },
  "G7-17": {
    "heiti": "G7-17 · Skyndihjálp og slysavarnir barna",
    "athugasemd": "Í gagnagrunni Helga er Sjóvá merkt sem núverandi styrktaraðili á þessu sviði („frekar keppinautur en kaupandi“). Samt má hringja, þar sem tryggingafélögin eru einu stóru aðilarnir sem markaðssetja slysavarnir barna til foreldra. Rauði krossinn er ekki rekinn í hagnaðarskyni og var því ekki valinn.",
    "fyrirtaeki": [
      {
        "nafn": "Bráðaskólinn",
        "vefur": "https://www.bradaskolinn.is/",
        "tengilidur": "Ásgeir Valur Snorrason",
        "titill": "Stofnandi (svæfingahjúkrunarfræðingur); meðstofnandi Sesselja Haukdal Friðþjófsdóttir. Í fyrirtækjaskrá er Guðrún Ingibjörg Þorgeirsdóttir stjórnarformaður",
        "heimild": "bradaskolinn.is/pages/um-okkur; Skatturinn fyrirtækjaskrá (Bráðaskólinn sf., kt. 500311-0960)",
        "simi": "763 5331",
        "simaTegund": "adalnumer",
        "netfang": "bradaskolinn@bradaskolinn.is",
        "vara": "https://www.bradaskolinn.is/products/skyndihjalp-og-brad-veikindi-barna",
        "rok": "Helsti einkarekni skyndihjálparskólinn fyrir ungbarnaforeldra: 4 klst. námskeið um skyndihjálp og bráð veikindi ungbarna (13.600 kr.), haldið reglulega í Reykjavík. Kennir líka fyrir VÍS. Annað númer á ja.is: 895 5764."
      },
      {
        "nafn": "Sjóvá",
        "vefur": "https://www.sjova.is/",
        "tengilidur": "Lára Hrafnsdóttir",
        "titill": "Markaðsstjóri Sjóvár",
        "heimild": "Frétt á sjova.is (Nýir stjórnendur hjá Sjóvá, 2025), vb.is og LinkedIn",
        "simi": "440 2000",
        "simaTegund": "adalnumer",
        "netfang": "markadsdeild@sjova.is",
        "vara": "https://www.sjova.is/forvarnir/heimilin/slysavarnir-barna",
        "rok": "Býður foreldrum barna 0–4 ára ókeypis námskeiðið „Öryggi ungra barna á heimilinu“ með Miðstöð slysavarna barna (og IKEA) og gefur út gátlista um slysavarnir. Stórt tryggingafélag sem auglýsir barnatryggingar til foreldra."
      },
      {
        "nafn": "VÍS",
        "vefur": "https://vis.is/",
        "tengilidur": "Ingibjörg Ásdís Ragnarsdóttir",
        "titill": "Framkvæmdastjóri sölu og þjónustu (áður forstöðumaður markaðsmála VÍS)",
        "heimild": "vis.is (framkvæmdastjórn)",
        "simi": "560 5000",
        "simaTegund": "adalnumer",
        "netfang": "",
        "vara": "https://vis.is/skyndihjalparnamskeid-vis/",
        "rok": "Býður viðskiptavinum ókeypis skyndihjálparnámskeið fyrir ungbörn og börn með Bráðaskólanum, auk ráða um öryggi barna á heimilinu. Stórt tryggingafélag með markaðsfé sem keppir um barnafjölskyldur."
      }
    ]
  },
  "G8-01": {
    "heiti": "G8-01 · Grindarbotnsþjálfun og endurhæfing eftir fæðingu",
    "athugasemd": "Helga Reynisdóttir rekur líka Ljósu (ljosa.is, 652 3845). Í gagnagrunni er 821 4229 skráð fyrir Partera, en á vefnum stendur nú 517 4200.",
    "fyrirtaeki": [
      {
        "nafn": "TÁP sjúkraþjálfun",
        "vefur": "https://tap.is/",
        "tengilidur": "Þorgerður Sigurðardóttir",
        "titill": "Sjúkraþjálfari, PhD, sérfræðingur í kvensjúkdóma- og fæðingarsjúkraþjálfun, meðeigandi (aðrir eigendur: Joost van Erven og Unnur Sandholt)",
        "heimild": "tap.is/fyrirtaekid og tap.is/thorgerdur-sigurdardottir",
        "simi": "564 5442",
        "simaTegund": "adalnumer",
        "netfang": "tap@tap.is",
        "vara": "https://tap.is/thvagleki-eftir-faedingu-veikur-grindarbotn/",
        "rok": "Rótgróin stofa í Holtasmára í Kópavogi með sterka áherslu á kvenheilsu. Meðeigandinn er sérfræðingur í grindarbotni og kennir öðrum sjúkraþjálfurum, og stofan er með efni um þvagleka eftir fæðingu."
      },
      {
        "nafn": "Gáski sjúkraþjálfun",
        "vefur": "https://gaski.is/",
        "tengilidur": "Ágúst Hilmisson",
        "titill": "Stjórnarformaður Gáska ehf.",
        "heimild": "Skatturinn fyrirtækjaskrá (kt. 490994-2389)",
        "simi": "568 9009",
        "simaTegund": "adalnumer",
        "netfang": "afgreidsla@gaski.is",
        "vara": "https://gaski.is/thjonusta/medgongutengd-vandamal-grindarbotn/",
        "rok": "Ein stærsta sjúkraþjálfunin í Reykjavík (um 30 sjúkraþjálfarar í Bolholti og Mjódd) með sjúkraþjálfara sem sérhæfa sig í meðgöngu, grindarbotni og kvillum eftir fæðingu. Tengist líka Meðgöngusundi."
      },
      {
        "nafn": "Partera",
        "vefur": "https://www.partera.is/",
        "tengilidur": "Helga Reynisdóttir",
        "titill": "Ljósmóðir, stendur að Partera (stjórnarmaður Partera ehf.)",
        "heimild": "Skatturinn fyrirtækjaskrá (kt. 620921-0250) og skráning á vagga.is",
        "simi": "517 4200",
        "simaTegund": "adalnumer",
        "netfang": "partera@partera.is",
        "vara": "https://www.partera.is/pelvic-health/for-women",
        "rok": "Sérhæfð grindarbotnsþjálfun með HIFEM-tækni fyrir konur eftir meðgöngu og fæðingu, í Lífsgæðasetri St. Jó í Hafnarfirði. Grindarbotninn er aðalvaran og því mikil ástæða til að auglýsa."
      }
    ]
  },
  "G8-03": {
    "heiti": "G8-03 · Mömmuleikfimi og líkamsrækt með barn",
    "athugasemd": "583 5550 er bókunarsími sjúkraþjálfarans hjá Sigmu (kl. 8–16); við Karitas sjálfa er best að hafa samband á karitas@sigmaheilsa.is. Sterkur varakostur er Afrek (Afreksmömmur, Skógarhlíð 10, umsjón Hildur Karen; Afrek ehf., stjórnarformaður Gústaf Halldór Gústafsson), en ekkert staðfest símanúmer fannst og vefurinn lokar á sjálfvirka lesningu.",
    "fyrirtaeki": [
      {
        "nafn": "World Class (WorldFit Mömmur / Pilates Mömmur)",
        "vefur": "https://www.worldclass.is/",
        "tengilidur": "Anna Bergmann",
        "titill": "Markaðsstjóri World Class og Lauga Spa (frá mars 2026)",
        "heimild": "worldclass.is/um-world-class; vb.is og mbl.is",
        "simi": "553 0000",
        "simaTegund": "adalnumer",
        "netfang": "worldclass@worldclass.is",
        "vara": "https://www.worldclass.is/klubbar/worldfit/mommur",
        "rok": "Stærsta líkamsræktarkeðja landsins. Býður WorldFit Mömmur og Pilates Mömmur fyrir verðandi og nýbakaðar mæður, með börnin í salnum, í Laugum, á Tjarnarvöllum í Hafnarfirði og víðar. Augljós söluaðili á svæðinu."
      },
      {
        "nafn": "Vivus",
        "vefur": "https://vivus.is/",
        "tengilidur": "Valgerður Tryggvadóttir",
        "titill": "Stjórnarformaður Vivus ehf. (sjúkraþjálfari á meðgöngu: Sara Lind Brynjólfsdóttir)",
        "heimild": "Skatturinn fyrirtækjaskrá (kt. 690921-0140) og vivus.is/um",
        "simi": "888 8747",
        "simaTegund": "adalnumer",
        "netfang": "vivus@vivus.is",
        "vara": "https://vivus.is/vöruflokkur/mommuthrek/",
        "rok": "Æfingastöð stofnuð af sjúkraþjálfurum á Langholtsvegi. Selur Mömmuþrek (grunn- og framhaldsnámskeið og áskrift) og styrktarþjálfun fyrir mömmur, sem eru meginvörur stöðvarinnar. Símanúmerið er af ja.is, því á vefnum stendur gervinúmerið 555 5555."
      },
      {
        "nafn": "Sigma heilsa",
        "vefur": "https://sigmaheilsa.is/",
        "tengilidur": "Karitas Óskarsdóttir",
        "titill": "Eigandi og þjálfari Mömmuþjálfunar (meðeigandi Unnar Már Unnarsson osteópati)",
        "heimild": "sigmaheilsa.is (um okkur) og vagga.is",
        "simi": "583 5550",
        "simaTegund": "adalnumer",
        "netfang": "karitas@sigmaheilsa.is",
        "vara": "https://sigmaheilsa.is/",
        "rok": "Heilsumiðstöð í Urriðaholti í Garðabæ með Mömmuþjálfun þrisvar í viku (23.990 kr./mán.) og sjúkraþjálfun og osteópatíu fyrir konur á meðgöngu og eftir fæðingu. Eigandinn þjálfar sjálf og ræður markaðsmálunum."
      }
    ]
  },
  "G8-08": {
    "heiti": "G8-08 · Uppeldisráðgjöf og foreldranámskeið",
    "athugasemd": "Foreldrafræðsla og Sentia birta engin símanúmer (hvorki á vef né ja.is), svo hafa þarf samband með tölvupósti. Samskiptastöðin („Að verða foreldri“) var ekki valin: vefurinn svaraði ekki og námskeiðssíðan vísar enn í haustið 2022. Tengslamat var ekki valið því ungbarnanámskeiðið þeirra var síðast auglýst 2023.",
    "fyrirtaeki": [
      {
        "nafn": "Sálfræðistofan Höfðabakka",
        "vefur": "https://www.salfraedistofan.is/",
        "tengilidur": "Þórdís Rúnarsdóttir",
        "titill": "Stjórnarformaður Sálfræðistofunnar Höfðabakka sf.",
        "heimild": "Skatturinn fyrirtækjaskrá (kt. 640320-1920)",
        "simi": "527 7600",
        "simaTegund": "adalnumer",
        "netfang": "mottaka@salfraedistofan.is",
        "vara": "https://www.salfraedistofan.is/thjonusta/medferd-barna-og-unglinga-uppeldisradgjof/",
        "rok": "Stór sálfræðistofa í Reykjavík með yfir 25 sálfræðinga. Veitir uppeldisráðgjöf til foreldra, meðferð barna og fjölskyldumeðferð og heldur námskeið."
      },
      {
        "nafn": "Foreldrafræðsla",
        "vefur": "https://foreldrafraedsla.is/",
        "tengilidur": "Helena Rut Sigurðardóttir og Rakel Guðbjörnsdóttir",
        "titill": "Eigendur, foreldra- og uppeldisfræðingar (Helena stjórnarformaður)",
        "heimild": "foreldrafraedsla.is/starfsmenn og Skatturinn fyrirtækjaskrá (kt. 650122-0540)",
        "simi": "",
        "simaTegund": "ekkert",
        "netfang": "info@foreldrafraedsla.is (helena@ / rakel@foreldrafraedsla.is)",
        "vara": "https://foreldrafraedsla.is/",
        "rok": "Eina fyrirtækið sem sérhæfir sig eingöngu í uppeldisráðgjöf og foreldranámskeiðum. Bjóða einkaráðgjöf, námskeið og netnámskeið um samskipti foreldra og barna. Lítið fyrirtæki í Kópavogi sem er að byggja upp nafn."
      },
      {
        "nafn": "Sentia sálfræðistofa",
        "vefur": "https://www.sentia.is/",
        "tengilidur": "Soffía Elín Sigurðardóttir",
        "titill": "Sálfræðingur og eigandi",
        "heimild": "Skatturinn fyrirtækjaskrá (Sentia sálfræðistofa slf., kt. 490315-2090) og ja.is",
        "simi": "",
        "simaTegund": "ekkert",
        "netfang": "sentia@sentia.is",
        "vara": "https://www.sentia.is/uppeldi",
        "rok": "Sálfræðistofa í Sundagörðum sem sérhæfir sig í börnum. Býður PMT-uppeldisráðgjöf við reiðiköstum, svefnvanda, matarvanda og koppaþjálfun, sem eru dæmigerð vandamál foreldra smábarna."
      }
    ]
  },
  "G8-10": {
    "heiti": "G8-10 · Nudd, heilsulindir og dekur",
    "athugasemd": "Laugar Spa var ekki valin því markaðsstjóri hennar (Anna Bergmann) er sá sami og hjá World Class, sem er valið í G8-03.",
    "fyrirtaeki": [
      {
        "nafn": "9 mánuðir",
        "vefur": "https://9manudir.is/",
        "tengilidur": "Elín Arna Gunnarsdóttir",
        "titill": "Ljósmóðir og eini eigandi",
        "heimild": "9manudir.is/um-okkur",
        "simi": "899 5433",
        "simaTegund": "adalnumer",
        "netfang": "info@9manudir.is",
        "vara": "https://9manudir.is/thjonusta/nudd",
        "rok": "Heilsumiðstöð fyrir verðandi og nýbakaða foreldra í Hlíðasmára í Kópavogi með fjórum nuddurum, meðgöngunuddi og nálastungum. Viðskiptavinirnir eru nákvæmlega markhópur bæklingsins."
      },
      {
        "nafn": "Hreyfing Spa",
        "vefur": "https://www.hreyfing.is/hreyfing-spa/",
        "tengilidur": "Haraldur Hugosson",
        "titill": "Forstöðumaður sölu-, markaðs- og tæknimála (framkvæmdastjóri: Ágústa Johnson)",
        "heimild": "hreyfing.is/um-hreyfingu/starfsfolk",
        "simi": "414 4004",
        "simaTegund": "adalnumer",
        "netfang": "haraldur@hreyfing.is",
        "vara": "https://www.hreyfing.is/hreyfing-spa/medferdir/nudd-spamedferdir/",
        "rok": "Stór heilsulind í Glæsibæ með fjölbreyttum nudd- og spameðferðum, þar á meðal meðgöngunuddi, og gjafakortum. Er með markaðsdeild."
      },
      {
        "nafn": "Sky Lagoon",
        "vefur": "https://www.skylagoon.com/is/",
        "tengilidur": "Ragnheiður Harpa Haraldsdóttir",
        "titill": "Tekju- og vörumerkjastjóri Sky Lagoon",
        "heimild": "Frétt Markaðsstofu höfuðborgarsvæðisins (Höfuðkraftur 2026)",
        "simi": "527 6800",
        "simaTegund": "adalnumer",
        "netfang": "info@skylagoon.is",
        "vara": "https://www.skylagoon.com/is/",
        "rok": "Þekktasta heilsulindin á höfuðborgarsvæðinu (Kársnesi í Kópavogi), vinsæl sem dekur- og gjafaupplifun fyrir þreytta foreldra. Stór auglýsandi með vörumerkjastjóra."
      }
    ]
  },
  "G10-05": {
    "heiti": "G10-05 · Heimilisþrif og ræstingaþjónusta",
    "athugasemd": "Heimilisþrif (heimilisthrif.is) var sleppt því það svaraði pósti Helga. Varakostur: JáÞrif (Já Þrif ehf., stjórnarformaður Kári Björnsson, 790 0600, jathrif@jathrif.is).",
    "fyrirtaeki": [
      {
        "nafn": "Þriffélagið",
        "vefur": "https://thriffelagid.is/",
        "tengilidur": "Gjorgji Dzolev",
        "titill": "Stjórnarmaður Claudia Þrif ehf., sem rekur Þriffélagið",
        "heimild": "Skatturinn fyrirtækjaskrá (kt. 670115-0540, kennitalan er í fæti vefsins)",
        "simi": "571 0040",
        "simaTegund": "adalnumer",
        "netfang": "thriffelagid@thriffelagid.is",
        "vara": "https://thriffelagid.is/",
        "rok": "Sérhæfir sig í heimilisþrifum á föstu verði eftir fermetrum (frá 21.800 kr.), með netbókun og 10–20% afslætti af reglulegum þrifum. Einföld lausn fyrir upptekna foreldra. Með aðsetur á Seltjarnarnesi."
      },
      {
        "nafn": "Hrein Snilld",
        "vefur": "https://www.hreinsnilld.is/",
        "tengilidur": "María Guadalupe Palma Rocha",
        "titill": "Stofnandi (stjórnarformaður er Suzanna Sofía Palma Rocha, fjölskyldufyrirtæki)",
        "heimild": "hreinsnilld.is/um-okkur og Skatturinn fyrirtækjaskrá (kt. 480721-0470)",
        "simi": "546 0190",
        "simaTegund": "adalnumer",
        "netfang": "hreinsnilld@hreinsnilld.is",
        "vara": "https://www.hreinsnilld.is/heimilisthrif",
        "rok": "Býður einstaklingum regluleg heimilisþrif, frá vikulegum til mánaðarlegra, og rekur eigið þvottahús síðan 2025. Þvottaþjónusta er sérlega gagnleg fyrir barnafjölskyldur. Reykjavík (Hverfisgata 82)."
      },
      {
        "nafn": "Okkar Þrif",
        "vefur": "https://www.okkar-thrif.is/",
        "tengilidur": "Emilía Jenna Húnfjörð",
        "titill": "Stjórnarmaður Okkar Þrifa ehf.",
        "heimild": "Skatturinn fyrirtækjaskrá (kt. 421224-0130); sími frá ja.is",
        "simi": "760 7544",
        "simaTegund": "adalnumer",
        "netfang": "okkar@okkar-thrif.is",
        "vara": "https://www.okkar-thrif.is/heimilisthrif",
        "rok": "Heimilisþrif í áskrift þar sem sama starfsfólkið kemur alltaf, sem skiptir foreldra ungbarna máli. Ungt og vaxandi fyrirtæki (stofnað 2024) í Reykjavík."
      }
    ]
  },
  "G10-07": {
    "heiti": "G10-07 · Heimilishjálp fyrir foreldra",
    "athugasemd": "Aðeins tvö fyrirtæki fundust sem passa vel. Nínukot (au pair) er sleppt því það svaraði. Fæðingarheimilið (heimaþjónusta ljósmæðra) svaraði líka. Sinnum heimaþjónusta þjónar aðallega eldra fólki og CuroHelp er erlend SEO-síða. Allt Mitt birtir ekkert símanúmer, svo hafa þarf samband með tölvupósti.",
    "fyrirtaeki": [
      {
        "nafn": "Hönd í hönd doula",
        "vefur": "https://www.doula.is/",
        "tengilidur": "Soffía Bæringsdóttir",
        "titill": "Doula og doululeiðbeinandi, í forsvari fyrir Hönd í hönd ráðgjöf ehf. (meðdoula: Guðrún Björnsdóttir, 846 1296)",
        "heimild": "doula.is/hafa-samband og doula.is/um-okkur; Skatturinn fyrirtækjaskrá (kt. 670820-0760)",
        "simi": "862 4804",
        "simaTegund": "beint",
        "netfang": "soffia@hondihond.is",
        "vara": "https://www.doula.is/saengurleguthjonusta",
        "rok": "Býður sængurleguþjónustu heima: hjálp við umönnun nýburans, létt heimilisverk, næturgæslu og stuðning við brjóstagjöf. Þetta er nákvæmlega heimilishjálp fyrir nýbakaða foreldra, og fyrirtækið hefur starfað í meira en áratug (St. Jó, Hafnarfirði)."
      },
      {
        "nafn": "Allt Mitt Barnapössun (babysitting.is)",
        "vefur": "https://babysitting.is/",
        "tengilidur": "Elísabet Lúðvíksdóttir",
        "titill": "Eigandi og rekstraraðili (hjúkrunarfræðingur)",
        "heimild": "babysitting.is (Smá um mig) og Skatturinn fyrirtækjaskrá (Allt Mitt ehf., kt. 480523-0750)",
        "simi": "",
        "simaTegund": "ekkert",
        "netfang": "babysitting@babysitting.is",
        "vara": "https://babysitting.is/",
        "rok": "Fyrsta barnapössunarmiðlunin á landinu. Útvegar foreldrum á höfuðborgarsvæðinu barnapíur sem hafa farið í gegnum viðtal og hæfnismat, fyrir kvöld- og helgarpössun."
      }
    ]
  },
  "G14-01": {
    "heiti": "G14-01 · Dagforeldrar",
    "athugasemd": "Í þessum flokki eru fá eiginleg fyrirtæki: dagforeldrar eru einyrkjar, og skrár sveitarfélaganna (Reykjavík, Akureyri) eru opinberar. Nanna og Barnið eru ekki með staðfest símanúmer. 535 5600, sem er skráð á Barnið í gagnagrunni, fannst hvergi staðfest. Dagforeldri.is var ekki valið því rekstraraðili er óþekktur og vefurinn er á bak við vélmennapróf.",
    "fyrirtaeki": [
      {
        "nafn": "Dagmamma.is",
        "vefur": "https://dagmamma.is/",
        "tengilidur": "Söludeild dagmamma.is (nafn ekki gefið upp)",
        "titill": "Söludeild / auglýsingasala",
        "heimild": "dagmamma.is/auglysa-hja-dagmamma-is",
        "simi": "868 3596",
        "simaTegund": "adalnumer",
        "netfang": "dagmamma@dagmamma.is",
        "vara": "https://dagmamma.is/",
        "rok": "Rótgróinn landsvefur þar sem dagforeldrar auglýsa ókeypis, eftir landshlutum (líka Reykjanes og Suðurnes), með fréttum fyrir foreldra sem enn eru uppfærðar (des. 2026). Vefurinn lifir á auglýsingum til foreldra og er líka hugsanlegur keppinautur um auglýsingafé."
      },
      {
        "nafn": "Nanna (dagnanna.is)",
        "vefur": "https://dagnanna.is/",
        "tengilidur": "Marteinn Guðmundsson",
        "titill": "Stofnandi (tölvunarfræðingur, bjó vefinn til í fæðingarorlofi)",
        "heimild": "Vísir, 10. maí 2025 („Tók málin í eigin hendur og opnar dagforeldravef“)",
        "simi": "",
        "simaTegund": "ekkert",
        "netfang": "nanna@dagnanna.is",
        "vara": "https://dagnanna.is/daycares?view=map",
        "rok": "Nýr vettvangur (2025) með korti af lausum plássum hjá dagforeldrum, umsóknum á netinu og dagbók í símann. Þarf að ná til foreldra ungbarna áður en þeir fara að leita að plássi, svo bæklingurinn hentar vel."
      },
      {
        "nafn": "Barnið – félag dagforeldra í Reykjavík",
        "vefur": "",
        "tengilidur": "Halldóra Björk Þórarinsdóttir",
        "titill": "Stjórnarformaður",
        "heimild": "Skatturinn fyrirtækjaskrá (kt. 630211-0930)",
        "simi": "",
        "simaTegund": "ekkert",
        "netfang": "",
        "vara": "https://www.facebook.com/groups/1674822782764401/",
        "rok": "Félag sjálfstætt starfandi dagforeldra í Reykjavík. Gæti keypt sameiginlegt pláss fyrir félagsmenn til að kynna dagforeldra sem kost fyrir foreldra ungbarna."
      }
    ]
  },
  "G14-04": {
    "heiti": "G14-04 · Barnapíur og kvöldpössun",
    "athugasemd": "Fáir íslenskir aðilar selja barnapössun. Nínukot (au pair) hefur svarað og er því undanskilið. Babysits er erlendur vettvangur og veikur kostur sem auglýsandi. Ekkert símanúmer fannst hjá neinum þessara þriggja.",
    "fyrirtaeki": [
      {
        "nafn": "Babysitting.is (Allt Mitt barnapössun)",
        "vefur": "https://babysitting.is/",
        "tengilidur": "Elísabet Lúðvíksdóttir",
        "titill": "Stjórnarmaður Allt Mitt ehf. (kt. 480523-0750)",
        "heimild": "Fyrirtækjaskrá Skattsins (Allt Mitt ehf.); vefurinn segir rekstraraðila vera Allt mitt ehf.",
        "simi": "",
        "simaTegund": "ekkert",
        "netfang": "babysitting@babysitting.is",
        "vara": "https://babysitting.is/verdskra/",
        "rok": "Eina íslenska barnapíumiðlunin sem fannst: hún útvegar foreldrum barnapíur með samningi og eftir viðtal, fyrir kvöld, helgar, hótel og viðburði (3.000–4.000 kr./klst.). Rekstur er virkur (2026) og þetta er öll starfsemi fyrirtækisins, svo auglýsing hittir beint í mark. Ekkert símanúmer er birt; netfangið er eina leiðin."
      },
      {
        "nafn": "babysitter.is",
        "vefur": "https://babysitter.is/",
        "tengilidur": "",
        "titill": "Ekki fannst nafn rekstraraðila",
        "heimild": "Vefur (snertisíða): aðeins netfang birt",
        "simi": "",
        "simaTegund": "ekkert",
        "netfang": "halo@babysitter.is",
        "vara": "https://babysitter.is/",
        "rok": "Nýr íslenskur vettvangur („Finndu pössun sem þú treystir“) þar sem foreldrar finna og bóka barnapíu, með aðgangi fyrir bæði foreldra og barnapíur. Ungur sproti sem þarf að ná til foreldra og ætti því að hafa hag af auglýsingu. Ekkert símanúmer eða nafn eiganda fannst."
      },
      {
        "nafn": "Babysits (babysits.is)",
        "vefur": "https://en.babysits.is/",
        "tengilidur": "Peter van Soldt",
        "titill": "Stofnandi (Babysits B.V., Rotterdam)",
        "heimild": "babysits.is/about-us og opinberar fyrirtækjasíður Babysits",
        "simi": "",
        "simaTegund": "ekkert",
        "netfang": "",
        "vara": "https://en.babysits.is/",
        "rok": "Alþjóðlegur barnapíuvettvangur með sérstakan íslenskan vef og barnapíur í Reykjavík, Kópavogi, Hafnarfirði og Reykjanesbæ. Hann hentar foreldrum á svæðinu en ólíklegri auglýsandi þar sem fyrirtækið er erlent. Engin símaþjónusta er í boði, aðeins snertiform á vefnum."
      }
    ]
  },
  "G15-02": {
    "heiti": "G15-02 · Ungbarnanudd og ungbarnajóga",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Nálastungur & nudd (ungbarnanudd)",
        "vefur": "https://www.nalarognudd.is/",
        "tengilidur": "Hrönn Guðjónsdóttir",
        "titill": "Eigandi, heilsunuddari og ungbarnanuddkennari",
        "heimild": "nalarognudd.is/um-mig",
        "simi": "699 1299",
        "simaTegund": "beint",
        "netfang": "hronn@nalarognudd.is",
        "vara": "https://www.nalarognudd.is/ungbarnanudd",
        "rok": "Hrönn hefur kennt ungbarnanudd frá 2001 (Vimala McClure-aðferðin) með hópnámskeiðum og einkatímum í Dugguvogi 50, í heimahúsum og í fjarkennslu. Hún er sá sérhæfðasti í ungbarnanuddi sem fannst á höfuðborgarsvæðinu."
      },
      {
        "nafn": "Jógasetrið",
        "vefur": "https://jogasetrid.is/",
        "tengilidur": "Auður Bjarnadóttir",
        "titill": "Stofnandi og eigandi, jógakennari",
        "heimild": "jogasetrid.is (Jógasetrið / Auður Bjarnadóttir, Kennarar og starfsfólk)",
        "simi": "778 1000",
        "simaTegund": "adalnumer",
        "netfang": "jogasetrid@jogasetrid.is",
        "vara": "https://jogasetrid.is/jogatimar/mommujoga/",
        "rok": "Rótgróin jógastöð í Reykjavík með mömmujóganámskeið tvisvar í viku fyrir mæður með börn frá 6–8 vikna til um 1 árs, auk meðgöngujóga. Hún er þekkt og stór í mömmu- og meðgöngujóga."
      },
      {
        "nafn": "Yogaljós",
        "vefur": "https://yogaljos.is/",
        "tengilidur": "Halla Björg Lárusdóttir",
        "titill": "Eigandi og stofnandi, ljósmóðir og jógakennari",
        "heimild": "yogaljos.is/um-okkur",
        "simi": "615 2695",
        "simaTegund": "beint",
        "netfang": "info@yogaljos.is",
        "vara": "https://yogaljos.is/mommujoga/",
        "rok": "Býður mömmujóganámskeið (6 skipti, 12.000 kr.) og meðgöngujóga, kennt af ljósmóður. Kennir í sal Fæðingarheimilis Reykjavíkur á Hlíðarfæti en er sjálfstætt félag (Yogaljós ehf.). Athugið að Fæðingarheimilið sjálft hefur svarað Helga."
      }
    ]
  },
  "G15-04": {
    "heiti": "G15-04 · Krílaleikfimi og hreyfinámskeið",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Hreyfiland",
        "vefur": "https://hreyfiland.is/",
        "tengilidur": "Krisztina G. Agueda",
        "titill": "Stofnandi, TSMT-hreyfiþjálfari",
        "heimild": "hreyfiland.is/meet-the-founder",
        "simi": "868 0863",
        "simaTegund": "beint",
        "netfang": "hreyfiland@hreyfiland.is",
        "vara": "https://hreyfiland.is/classes/",
        "rok": "Fjölskyldusalur í Reykjavík sem sérhæfir sig í hreyfiþroskanámskeiðum fyrir ungbörn, smábörn og leikskólabörn með foreldrum, auk mæðrafimi. Þetta er kjarnastarfsemin, svo fyrirtækið passar fullkomlega í flokkinn."
      },
      {
        "nafn": "Gerpla – Kríli og Bangsar",
        "vefur": "https://www.gerpla.is/",
        "tengilidur": "Agnes Suto",
        "titill": "Markaðsstjóri",
        "heimild": "gerpla.is/um/starfsfolk (Olga Bjarnadóttir framkvæmdastjóri, olgab@gerpla.is, 513 8801; Rósa Benediktsdóttir deildarstjóri almennrar deildar, 513 8806)",
        "simi": "513 8800",
        "simaTegund": "adalnumer",
        "netfang": "agnes@gerpla.is",
        "vara": "https://www.gerpla.is/deildir/krili-og-bangsar/",
        "rok": "Stærsta fimleikafélag landsins (Kópavogi) með foreldra- og barnatíma fyrir börn frá 18 mánaða til 5 ára (Bangsar og Kríli). Félagið hefur markaðsstjóra og fyllir hópa á hverri önn."
      },
      {
        "nafn": "DansKompaní",
        "vefur": "https://www.danskompani.is/",
        "tengilidur": "Helga Ásta Ólafsdóttir",
        "titill": "Skólastjóri og eigandi (Dansnám slf.)",
        "heimild": "danskompani.is/starfsfolk og fyrirtækjaskrá Skattsins (Dansnám slf.)",
        "simi": "454 0100",
        "simaTegund": "adalnumer",
        "netfang": "danskompani@danskompani.is",
        "vara": "https://www.danskompani.is/copy-of-a-hopar-4-5-ara",
        "rok": "Dansskóli í Reykjanesbæ með Ævintýrahópa fyrir 2–3 ára börn (fædd 2023–2024) sem þjálfa takt, jafnvægi og samhæfingu. Hann er sterkasti kosturinn á Suðurnesjum og einkarekinn."
      }
    ]
  },
  "G15-07": {
    "heiti": "G15-07 · Leikgrindur, leikmottur og þroskamottur",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "MiniPlay",
        "vefur": "https://miniplay.is/",
        "tengilidur": "Sigrún Kjartansdóttir",
        "titill": "Stjórnarmaður Vitta ehf. (rekstraraðili MiniPlay)",
        "heimild": "Skilmálar miniplay.is (Vitta ehf., kt. 490184-1559) og fyrirtækjaskrá Skattsins",
        "simi": "519 7711",
        "simaTegund": "adalnumer",
        "netfang": "miniplay@miniplay.is",
        "vara": "https://miniplay.is/collections/leikgrind",
        "rok": "Fjölskyldufyrirtæki í Kópavogi (Tónahvarfi 10) sem selur þroskaleikföng og hefur sérstakan flokk fyrir leikgrindur og leikmottur. Það sendir um land allt með Dropp."
      },
      {
        "nafn": "Fífa barnavöruverslun",
        "vefur": "https://fifa.is/",
        "tengilidur": "Jón Pétur Jónsson",
        "titill": "Framkvæmdastjóri og aðaleigandi Örninn Hjól ehf. (rekur Fífu)",
        "heimild": "Skilmálar fifa.is (Örninn hjól ehf.), fyrirtækjaskrá Skattsins og mbl.is",
        "simi": "562 6500",
        "simaTegund": "adalnumer",
        "netfang": "fifa@fifa.is",
        "vara": "https://fifa.is/categories/heimilid/leiktiminn",
        "rok": "Ein stærsta sérverslun landsins fyrir barnavörur (Faxafeni). Í flokknum Leiktíminn eru leikteppi, Activity Play Mat, leikflísar og tummy time-vörur. Búðin er rótgróin og með breiða línu fyrir nýbakaða foreldra."
      },
      {
        "nafn": "Barnið okkar",
        "vefur": "https://barnidokkar.is/",
        "tengilidur": "Sigurður Jónsson",
        "titill": "Eigandi og stjórnarmaður Tredecim ehf.",
        "heimild": "Skilmálar barnidokkar.is (Tredecim ehf.) og fyrirtækjaskrá Skattsins",
        "simi": "553 8313",
        "simaTegund": "adalnumer",
        "netfang": "info@barnidokkar.is",
        "vara": "https://barnidokkar.is/voruflokkur/heimilid/leikgrindur/",
        "rok": "Barnavöruverslun frá 2014 með sérstakan vöruflokk fyrir leikgrindur. Eigandafélagið er skráð í Reykjanesbæ. Athugið að hún heldur sameiginlega kynningu með BíumBíum, sem hefur svarað Helga, en er sjálfstætt félag."
      }
    ]
  },
  "G17-02": {
    "heiti": "G17-02 · Meðgöngu- og bumbumyndatökur",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Helga Dögg Ljósmyndir",
        "vefur": "https://www.helgadogg.is/",
        "tengilidur": "Helga Dögg",
        "titill": "Ljósmyndari og eigandi (eftirnafn ekki birt)",
        "heimild": "helgadogg.is",
        "simi": "697 7440",
        "simaTegund": "beint",
        "netfang": "helgadoggljosmyndir@gmail.com",
        "vara": "https://www.helgadogg.is/medganga",
        "rok": "Hún sérhæfir sig í myndatökum frá meðgöngu fram að eins árs aldri í eigin stúdíói á Seljavegi 2 (Granda) og hefur 15 ára reynslu. Meðgöngumyndataka er kjarnavara hjá henni."
      },
      {
        "nafn": "Elín Björg ljósmyndari",
        "vefur": "https://www.elinbjorg.com/",
        "tengilidur": "Elín Björg",
        "titill": "Ljósmyndari og eigandi (eftirnafn ekki birt)",
        "heimild": "elinbjorg.com",
        "simi": "862 9272",
        "simaTegund": "beint",
        "netfang": "elin@elinbjorg.com",
        "vara": "https://www.elinbjorg.com/services",
        "rok": "Ljósmyndari í Ármúla 19 sem kynnir sig sem óléttu- og ungbarnaljósmyndara (bumbumyndir og nýburar). Hún er miðsvæðis í Reykjavík og með skýra áherslu á verðandi foreldra."
      },
      {
        "nafn": "Eiríkur Ingi Photography",
        "vefur": "https://www.eirikuringi.is/",
        "tengilidur": "Eiríkur Ingi",
        "titill": "Ljósmyndari og eigandi (eftirnafn ekki birt)",
        "heimild": "eirikuringi.is/thjonustur",
        "simi": "666 6656",
        "simaTegund": "beint",
        "netfang": "eirikur@eirikuringi.is",
        "vara": "https://www.eirikuringi.is/nybura",
        "rok": "Stúdíó í Grafarvogi með sérstakan pakka fyrir meðgöngumyndir (í stúdíói eða úti, á 33.–35. viku, 47.000 kr.), auk nýburamynda. Hann er virkur og með verðskrá á vefnum."
      }
    ]
  },
  "G17-03": {
    "heiti": "G17-03 · Fjölskyldumyndatökur",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Superstudio / Jón Páll ljósmyndari",
        "vefur": "https://www.jonpall.is/",
        "tengilidur": "Jón Páll Vilhelmsson",
        "titill": "Ljósmyndari og eigandi (Superstofan ehf.)",
        "heimild": "jonpall.is/um-okkur; sími og netfang úr skipulögðum gögnum vefsins",
        "simi": "848 9870",
        "simaTegund": "beint",
        "netfang": "mynd@superstudio.is",
        "vara": "https://www.jonpall.is/fjolskyldumyndir",
        "rok": "Atvinnuljósmyndari í 25 ár með stúdíó í 105 Reykjavík. Hann segist hafa unnið yfir 2.000 fjölskyldumyndatökur og býður barna-, fjölskyldu- og stórfjölskyldumyndir, ásamt prentun og strigaverkum."
      },
      {
        "nafn": "Hulda Margrét ljósmyndari",
        "vefur": "https://huldamargret.is/",
        "tengilidur": "Hulda Margrét Óladóttir",
        "titill": "Ljósmyndari og stjórnarformaður KOP ehf.",
        "heimild": "huldamargret.is (KOP ehf., kt. 660111-0690) og fyrirtækjaskrá Skattsins",
        "simi": "897 0250",
        "simaTegund": "beint",
        "netfang": "hulda@huldamargret.is",
        "vara": "https://huldamargret.is/einstaklingar/fjolskyldumyndataka/",
        "rok": "Faglærður ljósmyndari í Hafnarfirði með meistarapróf. Hún býður fjölskyldumyndatökur á öllu höfuðborgarsvæðinu (35.000 kr. auk mynda), hefur bakgrunn í markaðsmálum og er því líkleg til að skilja auglýsingagildi."
      },
      {
        "nafn": "SteinaMatt (Portrett studio ehf.)",
        "vefur": "https://www.steinamatt.com/",
        "tengilidur": "Steinunn Matthíasdóttir",
        "titill": "Ljósmyndari og eigandi",
        "heimild": "steinamatt.com/verdskra",
        "simi": "865 3359",
        "simaTegund": "beint",
        "netfang": "steinamatt@simnet.is",
        "vara": "https://www.steinamatt.com/portrett",
        "rok": "Rótgróið portrettstúdíó sem býður fjölskyldumyndir (allt að 5 manns, 4.500 kr. á mynd) og tilboð fyrir stærri fjölskyldur, auk nýbura- og meðgöngumynda."
      }
    ]
  },
  "G17-06": {
    "heiti": "G17-06 · Handaför, fótspor og minjagripir",
    "athugasemd": "Minimo (minningakassi með handa- og fótsporakortum) passar líka vel en er valið í G18-01, þar sem það er sterkast. DIMM er valið í G18-02.",
    "fyrirtaeki": [
      {
        "nafn": "Föndurlist",
        "vefur": "https://fondurlist.is/",
        "tengilidur": "Geirþrúður Þorbjörnsdóttir",
        "titill": "Stjórnarmaður Vaxandi ehf. (rekur Föndurlist)",
        "heimild": "fondurlist.is/um-okkur (Föndurlist – Vaxandi ehf., kt. 490600-3290) og fyrirtækjaskrá Skattsins",
        "simi": "644 6400",
        "simaTegund": "adalnumer",
        "netfang": "postur@fondurlist.is",
        "vara": "https://fondurlist.is/afsteypur",
        "rok": "Hefur sérstakan flokk til að „varðveita litlar hendur og fætur“: tilbúin afsteypusett fyrir ungbörn (Luna Bean, BabyRice), alginat og afsteypugifs. Félagið er skráð í Reykjanesbæ og sendir með Dropp, svo það nær bæði til Suðurnesja og höfuðborgarsvæðisins."
      },
      {
        "nafn": "Tvö Líf",
        "vefur": "https://tvolif.is/",
        "tengilidur": "Ásdís Birta Gunnarsdóttir",
        "titill": "Eigandi (100%) og stjórnarmaður Tvö Líf ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins (Tvö Líf ehf., kt. 650105-0360)",
        "simi": "517 8500",
        "simaTegund": "adalnumer",
        "netfang": "tvolif@tvolif.is",
        "vara": "https://tvolif.is/product/fyrstu-arin-minningakassi/",
        "rok": "Verslun fyrir mæður og ungbörn í Glæsibæ frá 2005. Hún selur minningakassa fyrir fyrstu árin, minningabækur og meðgöngudagbækur, og viðskiptavinahópurinn er nákvæmlega verðandi og nýbakaðir foreldrar."
      },
      {
        "nafn": "A4",
        "vefur": "https://a4.is/",
        "tengilidur": "Jóhann Ingi Kristjánsson",
        "titill": "Stjórnarformaður Egilsson ehf. (rekur A4)",
        "heimild": "Fyrirtækjaskrá Skattsins (Egilsson ehf., kt. 600209-0270); markaðsstjóri fannst ekki",
        "simi": "580 0000",
        "simaTegund": "adalnumer",
        "netfang": "a4@a4.is",
        "vara": "https://a4.is/gifssett-fyrir-handa-og-fotafor-barns.html",
        "rok": "Stærsta föndur- og ritfangakeðja landsins. Hún selur gifssett til að gera afsteypur af handa- og fótaförum barns og leirsett, með verslunum víða og heimsendingu."
      }
    ]
  },
  "G17-10": {
    "heiti": "G17-10 · Fæðingarkort og tilkynningar",
    "athugasemd": "Enginn stór sérhæfður aðili í fæðingarkortum fannst. Almennar prentsmiðjur nefna ekki fæðingarkort. Svansprent (tækifæriskort) er varakostur. By Beta S hefur svarað og er undanskilið.",
    "fyrirtaeki": [
      {
        "nafn": "Kilja.is",
        "vefur": "https://kilja.is/",
        "tengilidur": "",
        "titill": "Nafn eiganda ekki birt (einstaklingsrekstur, kt. 250984-2519)",
        "heimild": "Skilmálar kilja.is",
        "simi": "837 8003",
        "simaTegund": "beint",
        "netfang": "skrudda@kilja.is",
        "vara": "https://kilja.is/products/barnaplakat",
        "rok": "Íslensk vefverslun með persónuleg plaköt. Barnaplakatið sýnir nafn barnsins ásamt fæðingardegi, tíma, þyngd og lengd (frá 2.490 kr.), framleitt innanlands á 3–5 dögum. Varan er nákvæmlega fæðingarkort fyrir nýbakaða foreldra."
      },
      {
        "nafn": "Pixel prentþjónusta",
        "vefur": "https://pixel.is/",
        "tengilidur": "Ingi Hlynur Sævarsson",
        "titill": "Stjórnarmaður Pixel ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins (Pixel ehf., kt. 461101-2910)",
        "simi": "575 2700",
        "simaTegund": "adalnumer",
        "netfang": "pixel@pixel.is",
        "vara": "https://pixel.is/pages/bodskort",
        "rok": "Prentþjónusta í Ármúla 1 með vefverslun þar sem einstaklingar hanna sín eigin boðskort og kort með myndum og umslögum (t.d. fyrir skírn, nafnaveislu eða fæðingartilkynningu). Hún prentar einnig fyrir minni plakataframleiðendur."
      },
      {
        "nafn": "Reykjavík Posters",
        "vefur": "https://reykjavikposters.is/",
        "tengilidur": "",
        "titill": "Nafn eiganda ekki birt",
        "heimild": "reykjavikposters.is (fótur síðunnar)",
        "simi": "787 5200",
        "simaTegund": "adalnumer",
        "netfang": "Reykjavikposters@gmail.com",
        "vara": "https://reykjavikposters.is/collections/faedingaplakot",
        "rok": "Býður sérhönnuð fæðingarplaköt með nafni, fæðingardegi, þyngd og lengd barnsins (40x50 og 50x70 cm). Fyrirtækið er lítið: pantanir fara fram með tölvupósti og plakötin eru sótt í Pixel."
      }
    ]
  },
  "G18-01": {
    "heiti": "G18-01 · Skírnarkjólar og hátíðarföt barna",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Minimo",
        "vefur": "https://minimo.is/",
        "tengilidur": "Hanna Ólafsdóttir",
        "titill": "Stjórnarmaður Fatura ehf. (rekur Minimo)",
        "heimild": "minimo.is/pages/um-okkur (Fatura ehf., kt. 431114-0620) og fyrirtækjaskrá Skattsins",
        "simi": "551 1411",
        "simaTegund": "adalnumer",
        "netfang": "minimo@minimo.is",
        "vara": "https://minimo.is/collections/skirn",
        "rok": "Barnafataverslun í Faxafeni 10 með sérstakan SKÍRN-flokk: Christa-skírnarkjól, skírnarsett, hárskraut, sokkabuxur og sparisamfellur, ásamt sparifatnaði fyrir stelpur og stráka. Hún er sterkust í skírnarfatnaði."
      },
      {
        "nafn": "Loforð",
        "vefur": "https://loford.is/",
        "tengilidur": "Ásdís Gunnarsdóttir",
        "titill": "Stjórnarformaður Loforð ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins (Loforð ehf., kt. 430723-0730)",
        "simi": "789 8133",
        "simaTegund": "adalnumer",
        "netfang": "loford@loford.is",
        "vara": "https://loford.is/product-category/born/skirnarvorur/",
        "rok": "Brúðar- og tækifærisverslun í Kringlunni (Húsi verslunarinnar) með sérstakan flokk fyrir skírnarvörur: skírnarkjóla, slaufur og sokkabuxur. Hún hefur reynslu af hátíðarfatnaði og býður mátun eftir tímapöntun."
      },
      {
        "nafn": "Polka",
        "vefur": "https://polka.is/",
        "tengilidur": "Katarzyna Jakubowska",
        "titill": "Stjórnarformaður Polka ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins (Polka ehf., kt. 611019-1650)",
        "simi": "778 5310",
        "simaTegund": "adalnumer",
        "netfang": "polka@polka.is",
        "vara": "https://polka.is/collections/sparifot",
        "rok": "Barnavöruverslun í Ármúla 34 með stóran sparifataflokk (um 137 vörur), t.d. kjóla með tjulli, sparisamfellur, skyrtur og slaufur. Athugið að lénið brudhjon.is (skírnarkjólasali) vísar nú á polka.is."
      }
    ]
  },
  "G18-02": {
    "heiti": "G18-02 · Skírnargjafir",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "DIMM",
        "vefur": "https://dimm.is/",
        "tengilidur": "Erla Björk Guðnýjardóttir",
        "titill": "Stjórnarformaður Oscuro ehf. (rekur DIMM)",
        "heimild": "Skilmálar dimm.is (Oscuro ehf., kt. 500317-1670) og fyrirtækjaskrá Skattsins",
        "simi": "519 4251",
        "simaTegund": "adalnumer",
        "netfang": "dimm@dimm.is",
        "vara": "https://dimm.is/collections/skirnargjafir",
        "rok": "Hönnunarverslun í Ármúla 44 með sérstaka flokka fyrir skírnargjafir og skírnarvörur og stóra barnadeild. Hún er ein helsta gjafaverslun fyrir ungbörn á höfuðborgarsvæðinu."
      },
      {
        "nafn": "Meba",
        "vefur": "https://meba.is/",
        "tengilidur": "Þuríður Magnúsdóttir",
        "titill": "Stjórnarformaður og meðeigandi MEBA-Magnús E. Baldvinsson ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins (kt. 470285-1099)",
        "simi": "553 1199",
        "simaTegund": "adalnumer",
        "netfang": "meba@meba.is",
        "vara": "https://meba.is/collections/skirnarvorur",
        "rok": "Skartgripaverslun með um 90 vörur í sérstökum skírnarflokki (barnaskart, nafnahálsmen, áletrun) og verslanir í Kringlunni og Smáralind. Hún er rótgróin, frá 1985."
      },
      {
        "nafn": "Skartgripaverslunin Jens",
        "vefur": "https://www.jens.is/",
        "tengilidur": "Berglind Snorradóttir",
        "titill": "Stjórnarformaður Jens ehf.",
        "heimild": "Fyrirtækjaskrá Skattsins (Jens ehf., kt. 470492-2369)",
        "simi": "546 6446",
        "simaTegund": "adalnumer",
        "netfang": "jens@jens.is",
        "vara": "https://www.jens.is/collections/vorur-sem-haegt-er-ad-aletra",
        "rok": "Íslensk skartgripasmiðja og verslun (Grandagarði, Kringlunni, Smáralind) með stafahálsmen og vörur sem hægt er að grafa nafn og dagsetningu í, sem eru klassískar og varanlegar skírnargjafir."
      }
    ]
  },
  "G18-05": {
    "heiti": "G18-05 · Kökur og bakarí",
    "athugasemd": "",
    "fyrirtaeki": [
      {
        "nafn": "Kökulist",
        "vefur": "https://kokulist.is/",
        "tengilidur": "Jón Rúnar Arilíusson",
        "titill": "Eigandi, bakari og konditor",
        "heimild": "kokulist.is/um-okkur og fyrirtækjaskrá Skattsins (Kökulist ehf., eini eigandi)",
        "simi": "555 6655",
        "simaTegund": "adalnumer",
        "netfang": "kokulist@kokulist.is",
        "vara": "https://kokulist.is/flokkur/tilefni/skirn/",
        "rok": "Bakarí og veisluþjónusta í Firði í Hafnarfirði og á Hólagötu 17 í Reykjanesbæ, sem nær bæði yfir höfuðborgarsvæðið og Suðurnes. Það hefur sérflokka fyrir skírnartertur, kynjakökur og barnatertur með mynd (farsími á vef: 662 5552)."
      },
      {
        "nafn": "Mosfellsbakarí",
        "vefur": "https://mosfellsbakari.is/",
        "tengilidur": "Hafliði Ragnarsson",
        "titill": "Eigandi (60%), bakara- og konditormeistari; Linda Björk Ragnarsdóttir er stjórnarformaður",
        "heimild": "Fyrirtækjaskrá Skattsins (Mosfellsbakarí ehf., kt. 471281-0429)",
        "simi": "566 6145",
        "simaTegund": "adalnumer",
        "netfang": "mosbak@mosbak.is",
        "vara": "https://mosfellsbakari.is/skirnartertur/",
        "rok": "Rótgróið fjölskyldubakarí frá 1981 (Mosfellsbæ og Háaleitisbraut) með sérstakri síðu fyrir skírnartertur og kökupöntun á netinu. Það er þekkt fyrir tertur og konfekt."
      },
      {
        "nafn": "Sigurjónsbakarí",
        "vefur": "https://sigurjonsbakari.is/",
        "tengilidur": "Sigurjón Héðinsson",
        "titill": "Stofnandi og stjórnarmaður Sigurjónsbakarís ehf.",
        "heimild": "sigurjonsbakari.is/um-okkur og fyrirtækjaskrá Skattsins",
        "simi": "421 5255",
        "simaTegund": "adalnumer",
        "netfang": "sigbak@mitt.is",
        "vara": "https://sigurjonsbakari.is/tertur-veislur",
        "rok": "Fjölskyldubakarí í Keflavík frá 1988 sem bakar tertur fyrir veislur og tekur við pöntunum á netinu. Það er rótgróinn kostur fyrir skírnar- og nafnaveislur á Suðurnesjum (farsími á vef: 821 5255)."
      }
    ]
  }
};
