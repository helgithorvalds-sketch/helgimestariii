# Lestrarvinur

Tvær leiðir til að vinna með lesbók á íslensku:

- **Saga** (`#saga`): bókin spilast hægt sem teiknimynd. Upplesturinn fylgir textanum og hvert orð lýsist upp um leið og það er lesið.
- **Æfing** (`#aefing`): ein setning í einu. Barnið les sjálft, ýtir á *Hlusta* til að heyra hvernig setningin hljómar og getur smellt á hvert orð eins oft og það vill. Orð sem smellt er á safnast í *Orðin mín* til upprifjunar. *Hægar* hægir á lestrinum.

Senurnar í vefforritinu eru teiknaðar í kóða (`web/senur.js`). Myndbandið notar myndir bókarinnar sjálfrar (sjá neðar).

## Ný bók

1. Búðu til `books/<nafn>/texti.txt` (sjá `books/synidaemi/texti.txt`):
   - `== 6 | umbudir` byrjar blaðsíðu 6 og velur senu
   - ein setning í hverri línu, auð lína byrjar nýja málsgrein
   - `{10 000|tíu þúsund}`: það sem sést á skjánum | það sem röddin segir
2. Búðu til hljóðið (ElevenLabs, íslensk kennslurödd):
   ```bash
   python3 tools/smida_bok.py books/<nafn>
   ```
   Aðeins nýjar eða breyttar setningar eru sendar aftur, svo leiðrétting á einni setningu kostar bara þá setningu.
3. Láttu talgreininn hlusta á allt og bera saman við textann:
   ```bash
   python3 tools/smida_bok.py books/<nafn> --yfirfara
   ```
   Setningar sem víkja frá eru prentaðar út. Manneskja hlustar svo á þær.
4. Prófaðu: tengdu `web/bok` við bókina og opnaðu `web/index.html` í gegnum vefþjón:
   ```bash
   ln -sfn ../books/<nafn> web/bok && (cd web && python3 -m http.server 8765)
   ```
5. Til birtingar: pakkaðu hljóðinu í tvær skrár (hraðara að hlaða):
   ```bash
   python3 tools/smida_bok.py books/<nafn> --pakka utkoma/pakki
   ```
6. Upplestrarmyndband (MP4) í stíl bókarinnar, sjá næsta kafla.

## Myndband úr myndum bókarinnar

`tools/samsetja_myndband.py` setur saman 1920×1080 myndband: hreyfðar myndir bókarinnar vinstra megin, textinn hægra megin og gulur merkipenni sem fylgir hverju orði í upplestrinum (hægt, 0,85×). Talnahús birtast dálk fyrir dálk á orðinu sem nefnir þau („ruslapokar“, „bréfpokar“, „búnt“, „bréf“). Á skýringarsíðunni fer myndavélin á þann hluta síðunnar sem lesið er um.

1. Hreyfiklipp: hver mynd úr bókinni var hreyfð með gervigreind (Higgsfield, Grok Video Lite, 10 sek., um 10 inneignir á mynd). Klippin heita `k03.mp4`, `k04.mp4` … eftir blaðsíðum.
2. Settu klippin, myndirnar (`bls-6b.png`, `bls-16b.png` …), kápuna (`forsida.png`) og skýringarsíðuna (`bls-32.png`) í `utkoma/myndband/efni/`.
3. Keyrðu (aðeins ffmpeg, kostar ekkert):
   ```bash
   python3 tools/samsetja_myndband.py --bok books/<nafn> --efni utkoma/myndband/efni --ut utkoma/myndband
   ```
   `--sidur 16,25` teiknar bara þær síður til prófunar. Hver síða er geymd og aðeins teiknuð aftur ef forritið breytist.

Stillingar fyrir hverja bók (hvaða orð kveikja á hvaða dálki, hvar myndavélin staldrar við) eru efst í forritinu.

## Kostnaður

Hljóðið er búið til einu sinni og geymt. Lesendur kosta því ekkert aukalega, sama hversu margir nota bókina.
Dúndurstrákurinn (146 setningar, 460 ólík orð, um 9.600 stafir) tók um 4.000 inneignir af 80.605 á mánuði í Starter-áskrift.

## Höfundarréttur

Textinn og hljóðið úr bókum fara ekki í þetta repo (sjá `.gitignore`). Leyfi frá rétthöfum þarf áður en efni úr bók er birt opinberlega.
