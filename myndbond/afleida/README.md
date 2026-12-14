# Hvað er afleiða? – kennslumyndband á íslensku

**Lokaskrá:** `Hvad_er_afleida.mp4` (1080p, um 10 mín, íslensk talsetning + skjátexti). Skjátexti líka sér í `texti.srt`.

Byggt upp sem dæmastigi: 12 dæmi sem byggja hvert á öðru, þar af 7 þar sem áhorfandinn reynir sjálfur
(spurning → „Hugsaðu þig um…“ → svar).

| # | Dæmi | Hvað lærist |
|---|------|-------------|
| 1 | Bíll: 120 km á 2 klst | hraði = vegalengd ÷ tími |
| 2 | *Þú reynir:* hjólreiðamaður 30 km á 3 klst | meðalhraði |
| 3 | Hlaupari á grafi | hallatala = upp ÷ til hliðar = hraði |
| 4 | *Þú reynir:* annar hlaupari 9 m á 3 sek | brattari lína = meiri hraði |
| 5 | Bíll sem eykur hraðann, s = t² | sveigður ferill |
| 6 | *Þú reynir:* meðalhraði á hverri sekúndu | 1 → 3 → 5, hraðinn eykst |
| 7 | Sniðill við t = 2, punktur færður nær | 5 → 4,5 → 4,1 → 4,01 |
| 8 | *Þú reynir:* hvað kemur við 2,001? | snertill, afleiða = augnablikshraði |
| 9 | *Þú reynir:* sama aðferð við t = 3 | → 6 |
| 10 | *Þú reynir:* finndu regluna úr töflunni | afleiðan af t² er 2t |
| – | Sönnun með ferningi (t + h)² | reglan gildir alltaf |
| 11 | *Þú reynir:* hraði eftir 5 sek, hvenær 8 m/sek? | nota regluna í báðar áttir |
| 12 | Bolti sem fellur, s = 5t² | 20 m/sek ≈ 72 km/klst (aftur að hraðamælinum) |

Gert með [Manim](https://github.com/ManimCommunity/manim) og ElevenLabs (`eleven_v4`, íslensk rödd).
Sjá `.claude/skills/islenskt-kennslumyndband/SKILL.md` til að búa til fleiri.

```bash
/opt/manimenv/bin/python bua_til_hljod.py        # talsetning + tímastimplar
/opt/manimenv/bin/manim -qh --frame_rate 30 --disable_caching myndband.py Afleida
/opt/manimenv/bin/python smida_skjatexta.py      # texti.srt
ffmpeg -i media/videos/myndband/1080p30/Afleida.mp4 -vf "subtitles=texti.srt:force_style='FontName=DejaVu Sans,FontSize=15,Outline=1.2,MarginV=12'" -c:v libx264 -crf 20 -c:a aac -b:a 160k Hvad_er_afleida.mp4
```
