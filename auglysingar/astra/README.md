# ASTRA – auglýsing í SVIF bæklinginn (ný fyrirtæki)

Ferköntuð síða (1:1), sama snið og síðurnar í fyrri bæklingnum.

- `astra-svif-auglysing.png` – 3000×3000 px
- `astra-svif-auglysing.pdf` – vektor-texti, til prentunar
- `src/` – HTML-frumskrá, hero-mynd, lógó og QR. Endurgera úr `src/`: `node render.js 3 out.png out.pdf` (þarf playwright)

## Uppbygging
1. **Vandamál:** „Nýtt fyrirtæki. Hver sér um tölvumálin?“ Tölvur, póstur, afritun og netöryggi lenda á eigandanum.
2. **Lausn:** „ASTRA er tölvudeildin þín, bara utan hússins.“ Fast mánaðargjald, eigin tæknimaður, síðan 2006.
   Fjórir punktar: tölvuþjónusta og rekstur · netöryggi og vírusvörn · afritun og Microsoft 365 · tölvur, prentarar og netbúnaður.
3. **Tilboð:** Ókeypis 15 mínútna öryggisúttekt, gátlisti með 10 lykilatriðum, engin skuldbinding.
   QR → astra.is/uttekt, „nefndu SVIF“ til að mæla árangur.

## Heimildir
- Texti: `augl-nov-2026.docx`, `Sölupakkar.docx` og `ASTRA_Solukynning.pdf` frá Henry (23. nóv.)
- Lógó: `astra-logo-white-1.svg` af astra.is. Litir: rauður #a92930 (úr lógóinu), dökkur fótur #1d1517.
- Hero-mynd: gerð í Higgsfield (gpt_image_2_6), byggð á YouMind sniðmátinu
  „Minimalist B2B Corporate Advertisement“ (#33924) úr ai-image-prompts-skill, aðlagað að íslensku landslagi eins og á astra.is.

## Opið
- Henry hefur ekki staðfest afslátt eða tilboð. Ef þau bæta við afslætti fer hann í rauða tilboðsreitinn.

## Útgáfur 2 (`utgafur/`)
Eftir athugasemd: ljósmyndastíllinn þótti ekki nógu góður. Fjórar nýjar útgáfur í þema Astra (Montserrat-letur eins og á astra.is, rauður #a92930, dökkur #1d1517):

- **A – vefþema** (`astra-a-vefthema`): rauðlituð Vestrahornsmynd Astra af forsíðu astra.is, bylgja eins og á vefnum. „Þú stofnaðir fyrirtæki. Ekki tölvudeild.“
- **B – 2D skrifstofa** (`astra-b-2d-skrifstofa`): flöt teikning (YouMind #12631 Flat UI/Startup). „Þú sérð um reksturinn. Við sjáum um tölvumálin.“
- **C – 2D án/með** (`astra-c-2d-an-med`): vandamál → lausn hlið við hlið. „Nýtt fyrirtæki? Veldu hægri hliðina.“
- **D – 2D skjöldur** (`astra-d-2d-skjoldur`): (YouMind #11736 Dynamic Flat Vector). „Of lítil til að vera skotmark?“ (rök úr sölukynningu Astra).

Allar: ókeypis 15 mín öryggisúttekt, 0 kr., engin skuldbinding, gátlisti með 10 atriðum, QR á astra.is/uttekt, „nefndu SVIF“.
Endurgera úr `utgafur/src/`: `node render.js <skrá>.html 3 out.png out.pdf` (þarf playwright og netið fyrir Montserrat).
