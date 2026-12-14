# Hvað er afleiða? – kennslumyndband á íslensku

**Lokaskrá:** `Hvad_er_afleida.mp4` (1080p, 5 mín 40 sek, íslensk talsetning + skjátexti). Skjátexti líka sér í `texti.srt`.

Efni, skref fyrir skref:
1. Hraðamælirinn – hvernig mælir maður hraða á einu augnabliki?
2. Hraði = vegalengd ÷ tími (dæmi: 120 km á 2 klst)
3. Graf af ferðinni og halli beinnar línu (upp ÷ til hliðar)
4. Bíll sem eykur hraðann: s = t²
5. Sniðill og meðalhraði (frá 2 til 3 sek: 5 m/sek)
6. Færum punktinn nær: 5 → 4,5 → 4,1 → 4,01 → 4
7. Snertill: afleiða = halli snertilsins
8. Algebran með h: (4h + h²)/h = 4 + h → 4
9. Almenna reglan: afleiðan af t² er 2t
10. Samantekt

Gert með [Manim](https://github.com/ManimCommunity/manim) og ElevenLabs (`eleven_v4`, íslensk rödd).
Sjá `.claude/skills/islenskt-kennslumyndband/SKILL.md` til að búa til fleiri.

```bash
/opt/manimenv/bin/python bua_til_hljod.py        # talsetning + tímastimplar
/opt/manimenv/bin/manim -qh --disable_caching myndband.py Afleida
/opt/manimenv/bin/python smida_skjatexta.py      # texti.srt
```
