---
name: islenskt-kennslumyndband
description: Býr til kennslumyndband í stærðfræði (eða öðru) á góðri, skiljanlegri íslensku með Manim-hreyfimyndum og ElevenLabs-talsetningu, samstilltri orð fyrir orð, með íslenskum skjátexta. Nota þegar beðið er um útskýringamyndband, kennslumyndband, Manim-myndband eða íslenska talsetningu.
---

# Íslenskt kennslumyndband (Manim + ElevenLabs)

Fullbúið dæmi: `myndbond/afleida/` („Hvað er afleiða?“). Afritaðu þá möppu sem sniðmát.

## Ferlið

1. **Uppsetning** (í hreinu venv, kerfis-pip getur brotnað á `srt`):
   ```bash
   apt-get install -y libpango1.0-dev libcairo2-dev pkg-config ffmpeg \
     texlive-latex-base texlive-latex-recommended texlive-latex-extra texlive-fonts-recommended dvisvgm cm-super
   python3 -m venv /opt/manimenv && /opt/manimenv/bin/pip install -U pip setuptools wheel manim
   ```
2. **Handrit** (`handrit.py`): listi af `(lykill, texti)` bútum, einn bútur ≈ ein hugmynd (10–35 sek).
   - **Byrjaðu ekki á „Halló“.** Byrjaðu á krók: hversdagslegri spurningu sem vekur forvitni
     (t.d. „Hvernig veit hraðamælirinn hraðann?“).
   - **Dæmastigi, ekki fyrirlestur.** Mörg dæmi (10+ í 10 mín), hvert byggir á því síðasta:
     auðvelt dæmi → sama hugmynd í nýju samhengi → áhorfandinn reynir sjálfur → næsta skref.
     Útskýrðu aldrei allt í einu; notaðu fyrri dæmi til að skilja þau seinni
     („Notum það sem við lærðum af hjólreiðamanninum …“).
   - **Láttu áhorfandann hugsa.** Skiptu spurningum í `<lykill>_spurn` og `<lykill>_svar`. Eftir
     spurninguna kemur þögn með `self.hugsa()` (klukka + „Hugsaðu þig um…“), svo svarið.
     Láttu hann líka finna mynstur sjálfur (tafla → „Sérðu regluna?“) áður en reglan er sögð.
   - Endaðu á raunverulegu dæmi sem tengist króknum, og stuttri samantekt.
   - Skrifaðu fyrir manneskju sem veit **ekkert**: eitt skref í einu, raunverulegt dæmi fyrst,
     svo graf, svo tölur, svo algebra (með mynd, t.d. ferning fyrir (t+h)²).
   - Skrifaðu **tölur og tákn sem orð** í talaða textanum („tveir komma fimm“, „há“ fyrir h,
     „té“ fyrir t, „í öðru veldi“). Annars ber röddin þau rangt fram.
   - Stuttar setningar, íslensk fagorð (sniðill, snertill, halli, afleiða) útskýrð um leið og þau koma.
3. **Hljóð** (`bua_til_hljod.py`): ElevenLabs `.../text-to-speech/{rödd}/with-timestamps`,
   `model_id: eleven_v4` (eða `eleven_v3`; `multilingual_v2`/`flash` styðja EKKI íslensku),
   `language_code: "is"`, `speed ≈ 0.92`. Rödd: „Íslensk kennslurödd (kona)“ `vuKNwSXHmXUQ2BKzoJCH`.
   Vistar `hljod/<lykill>.mp3` + `.json` með tímastimplum hvers stafs.
4. **Gæðaprófun á íslensku**: sendu mp3 í `POST /v1/speech-to-text` (`model_id=scribe_v1`,
   `language_code=is`) og berðu textann saman við handritið. Ef orð skila sér ekki rétt, umorðaðu og lestu inn aftur
   (`python bua_til_hljod.py <lykill>`).
5. **Myndband** (`myndband.py`): ein `Scene` sem kallar á
   - `self.butur(lykill)` – spilar hljóðið og byrjar klukku bútsins,
   - `self.bida("orð í textanum")` – bíður þar til röddin segir orðið, svo hreyfingin passi við talið,
   - `self.ljuka()` – bíður út bútinn.
   Íslenskur texti með `Text(..., font="DejaVu Sans")`; formúlur með `MathTex` og TexTemplate sem hefur
   `\usepackage[T1]{fontenc}\usepackage[utf8]{inputenc}` (annars bila ð/þ í `\text{}`).
   Haltu efni fyrir ofan y ≈ −2.9 svo skjátexti skarist ekki.
   Prentaðu „SEINKANIR“ ef hreyfing dregst > 0,4 sek aftur úr talinu og styttu þá `run_time`,
   eða hreinsaðu skjáinn *áður* en `self.butur()` er kallað (þögn í stað seinkunar).
   **Skörun:** `athuga_skorun()` keyrir við hvert `bida`/`ljuka` og prentar „SKÖRUN“ ef textar
   skarast, lenda á skjátextasvæðinu eða fara út fyrir ramma. Hún sér ekki línur/ferla, svo
   klipptu línur við grafið og skoðaðu alltaf rammayfirlit (sjá 7).
6. **Skjátexti** (`smida_skjatexta.py`) → `texti.srt`, og brenna inn:
   ```bash
   manim -qh --disable_caching myndband.py Afleida
   python smida_skjatexta.py
   ffmpeg -i media/videos/myndband/1080p60/Afleida.mp4 -vf "subtitles=texti.srt:force_style='FontName=DejaVu Sans,FontSize=15,Outline=1.2,MarginV=12'" -c:v libx264 -crf 20 -c:a aac lokaskra.mp4
   ```
7. **Yfirferð**: búðu til rammayfirlit á 20 sek fresti með skjátexta og skoðaðu hvert einasta:
   ```bash
   ffmpeg -i lagt.mp4 -vf "subtitles=texti.srt,fps=1/20,scale=640:-1,tile=4x4" -frames:v 3 yfirlit_%d.png
   ```

## Gátlisti
- [ ] Byrjar á krók, ekki „Halló“
- [ ] 10+ dæmi sem byggja hvert á öðru, a.m.k. helmingur „þú reynir“ með hugsunarþögn
- [ ] `SKÖRUN: engin` og `SEINKANIR: engar`
- [ ] Talgreining skilar handritinu nánast orðrétt
- [ ] Engar SEINKANIR, ekkert hljóð skarast
- [ ] Ekkert skarast á skjánum, skjátexti læsilegur
- [ ] Hvert nýtt hugtak: dæmi → mynd → orð → formúla
