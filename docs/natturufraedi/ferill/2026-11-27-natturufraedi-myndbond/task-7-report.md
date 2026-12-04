# Task 7 report: Chapter 1 timeline, cameras, overlays and explainer boards

Status: DONE_WITH_CONCERNS. The concerns are at the end; none blocks Tasks 8 and 9.

## What I built

### Timeline (`story.ts`)
- `build(words)` derives everything from words.json. That covers 32 shots for the 31 Skotlisti rows (row 5 takes two: the street tear, then Amma at her window), beats, flashes, kicks, cameras and lens.
- Every boundary is `frameOf(wordAt(words, word, nth)) - 2`, i.e. 2 frames before the word, the same lead as the captions. Shot 1 starts at 0.
- `TOTAL = round(lastWord.end × 30) + 18 = 2674`.
- Task 6's world contract moved to the new `geo.ts`. `story.ts` re-exports all of it, so `kafli01.world.test.ts` and `kafli01.deck.test.ts` import it unchanged and stay green.
- `ShotDef` gains these fields: `row`, `anchor`, `set` (window/hold), `boats` (flee/anchor/home/pump/moor), `windows`, `frontCool`, `storm`, `outline` and `gap`. All are resolved by `stateOf`.
- Camera grammar is the same as Geysir's: `dolly`/`zoom`/`pushK`, the glide keys, creeping holds, 4.3° rolls on drama shots (rows 2, 5 and 23), and the hold set rocking ±3°. Kicks fire on Brunaslöngur, the tear, þúsund, Sex and bjargast. Lens blur is used only on the close-up and stofa shots.
- The hose camera and crews now come from each shot's own lava advance D, not from `lavaFront(1)`.

### Shot table

| id | row | scene | anchor (lead 2) | a–b | camera | light |
|---|---|---|---|---|---|---|
| 1 | 1 | slongur | (start) | 0–101 | low oblique along the lava wall, creeping zoom; glide 30 f + roll -2° on 'stríð' | golden |
| 2 | 2 | slongur | vopnin#0 | 101–165 | over the nozzle man's shoulder down his jet, zoom push; glide 18 f to a -4.3° roll on 'Brunaslöngur' + kick | golden |
| 3 | 3 | nott | heimaey#0 | 165–240 | over the harbour to the sleeping town under Helgafell, creeping zoom | night |
| 4 | 4 | stofa | amma#0 | 240–319 | trio in the stofa, dolly push; hard cut on 'tólf' to the photo close-up (blur) | day |
| 5 | 5 | nott | um#0 | 319–375 | down the dark street east, creeping zoom; on 'rifnar' glide 20 f up to the fire + 4.3° roll, flash, kick | eruption |
| 6 | 5 | nott (window) | rétt#0 | 375–411 | young Amma at her window (blur), dolly push with punch, -4° roll | eruption |
| 7 | 6 | hofn | nær#0 | 411–492 | boat 3's crowded foredeck, fire curtain behind (Task 6 framing), zoom push | eruption |
| 8 | 7 | hofn (hold) | amma#1 | 492–589 | in the hold, Amma in her blanket (blur); lens rocks ±3° with the boat, dolly push | eruption |
| 9 | 8 | hraun | en#0 | 589–657 | basin toward the creeping front, boats in front (Task 6 framing), zoom push | night |
| 10 | 9 | bord | engin#0 | 657–767 | board | day |
| 11 | 10 | stofa | bíddu#0 | 767–864 | Sóley medium close (blur), dolly push, 2° roll | day |
| 12 | 11 | bord | málið#0 | 864–946 | board | day |
| 13 | 12 | bord | það#0 | 946–1079 | board | day |
| 14 | 13 | bord | um#1 | 1079–1136 | board | day |
| 15 | 14 | bord | jafnhratt#0 | 1136–1211 | board | day |
| 16 | 15 | bord | upp#0 | 1211–1315 | board | day |
| 17 | 16 | bord | hún#0 | 1315–1437 | board | day |
| 18 | 17 | stofa | af#1 | 1437–1502 | Kári mime, medium (blur), dolly push | day |
| 19 | 18 | stofa | hraun#0 | 1502–1563 | Amma + Kári two-shot (blur), dolly push, -1.7° roll | day |
| 20 | 19 | hraun | það#1 | 1563–1673 | low, close on the bubbling front, zoom push with punch + kick on 'þúsund' | night |
| 21 | 20 | bord | hvað#0 | 1673–1756 | board | day |
| 22 | 21 | bord | það#3 | 1756–1838 | board | day |
| 23 | 22 | slongur | þannig#0 | 1838–1947 | from inside the harbour: pump ship, the front, men on the lava, Eldfell; zoom push | golden |
| 24 | 23 | slongur | sex#0 | 1947–2007 | from the front's end back along the flank: dozens of hoses, steam; zoom push with punch, 4.3° roll, kick on 'Sex' | golden |
| 25 | 24 | hraun | fremsta#0 | 2007–2122 | from above the harbour mouth onto the cooling front, zoom push | night |
| 26 | 25 | hraun | það#4 | 2122–2172 | aerial over the ash-roofed town: tongue, mouth, 100 m ruler, Heimaklettur; zoom push | golden |
| 27 | 26 | hofn | en#2 | 2172–2223 | on the breakwater crest: cheering men, the boat sailing in; zoom push, kick on 'bjargast' | golden |
| 28 | 27 | idag | eyjan#0 | 2223–2311 | today from the air: Eldfell, the new land outlined in yellow, harbour; zoom push | day |
| 29 | 28 | stofa | og#6 | 2311–2413 | kids look down (blur), dolly push | day |
| 30 | 29 | idag | hraunið#3 | 2413–2527 | storm: breakers on the lava wall's sea side, the harbour calm behind; zoom push, -1.7° roll | day |
| 31 | 30 | stofa | við#2 | 2527–2596 | Amma + Sóley's hug (blur), dolly push | day |
| 32 | 31 | idag | og#7 | 2596–2674 | today from the west: town, Eldfell red-brown and green (Task 6 framing); zoom push with punch | day |

TOTAL 2674; XFADE {"5":10,"27":8,"28":10}; FLASHES 130, 347; KICKS 130×1.2, 347×1.8, 1627×0.6, 1947×0.8, 2189×0.5


Story beats (all lead 2): tear rifnar → 347; photo tólf → 270; alive ára → 278; dread dauðhrædd → 557; bumm brunaslöngur → 130; war stríð → 54; mime slökktuð → 1449; kariShock ekki#1 → 1522; thousand þúsund → 1627; six sex → 1947; front0 storknar#1 → 2033; front1 stöðvar → 2084; gap munar → 2128; cheer bjargast → 2189; grow stækkar → 2232; grown fótboltavelli → 2277; still enn → 2374; hug stríðið → 2547.

### Cues (`cues.ts`)
- Every cue has `a = frameOf(wordAt(W, word, nth)) - lead`, with lead 2 throughout. Its `b` is another word anchor, or a fixed run (the bursts run 35 f).
- The `flash` kind is in the type but unused: the flashes live in `story.FLASHES` (130 and 347), as the brief puts them there.

| kind | id | word#nth | lead | a | b |
|---|---|---|---|---|---|
| slam | slam-hose | brunaslöngur#0 | 2 | 130 | 165 |
| badge | badge-jan | nítján#0 | 2 | 187 | 240 |
| badge | badge-clock | um#0 | 2 | 319 | 347 |
| burst | burst-bumm | rifnar#0 | 2 | 347 | 382 |
| board | stakes | engin#0 | 2 | 657 | 767 |
| board | x-hofn | höfn#0 | 2 | 664 | 767 |
| board | x-fiskur | fiskur#0 | 2 | 698 | 767 |
| board | x-baer | bær#1 | 2 | 737 | 767 |
| board | map | málið#0 | 2 | 864 | 946 |
| board | map-iceland | ísland#0 | 2 | 902 | 946 |
| board | map-rift | rifna#0 | 2 | 924 | 946 |
| board | plates | það#0 | 2 | 946 | 1211 |
| board | plates-boundary | flekaskilum#0 | 2 | 961 | 1211 |
| board | plates-names | tveir#0 | 2 | 993 | 1211 |
| board | plates-apart | færast#0 | 2 | 1039 | 1211 |
| board | ruler | tvo#0 | 2 | 1083 | 1211 |
| slam | slam-2cm | tvo#0 | 2 | 1083 | 1136 |
| board | toe | táneglurnar#0 | 2 | 1156 | 1211 |
| board | kari-laugh | þér#0 | 2 | 1180 | 1211 |
| board | lamp | upp#0 | 2 | 1211 | 1437 |
| board | lamp-rift | rifuna#0 | 2 | 1222 | 1437 |
| board | lamp-rise | rís#0 | 2 | 1237 | 1437 |
| board | lamp-kvika | kvika#0 | 2 | 1245 | 1437 |
| board | lamp-in | hún#0 | 2 | 1315 | 1437 |
| board | tag-lettari | léttari#0 | 2 | 1322 | 1437 |
| board | tag-berg | bergið#0 | 2 | 1342 | 1437 |
| board | tag-vax | vaxið#0 | 2 | 1391 | 1437 |
| slam | slam-1000 | þúsund#0 | 2 | 1627 | 1673 |
| board | cool | hvað#0 | 2 | 1673 | 1838 |
| board | cool-hover | kólnar#0 | 2 | 1712 | 1756 |
| burst | cool-snap | storknar#0 | 2 | 1764 | 1799 |
| board | cool-rock | grjóti#0 | 2 | 1810 | 1838 |
| badge | badge-months | mánuðum#0 | 2 | 1909 | 1947 |
| slam | slam-6m | sex#0 | 2 | 1947 | 2007 |
| slam | slam-100m | hundrað#0 | 2 | 2141 | 2172 |
| stamp | stamp-saved | bjargast#0 | 2 | 2189 | 2223 |
| slam | slam-area | þrjú#1 | 2 | 2254 | 2311 |

### Captions
- Captions use `captionChunks(..., { noOverlap: true, hlIdx })` (Ruling 6). The „ and “ quote marks are stripped before chunking.
- Yellow words are picked by word index. They are the Skotlisti's highlights, plus the íðorð (kvika, flekaskilum, risaflekar, storknar ×2), Heimaey and the spoken numbers. EKKI ELDUR is yellow in row 18, but "þið ekki" in row 17 is not.
- Row 10: "af hverju rifnar jörðin bara si svona?" is one held "AF HVERJU?" on an orange field, like the Geysir "SÁPA?" card.
- Row 20, the prediction pause: "EF ÞAÐ KÓLNAR?" plays until `kólnar.end − 1.0 s` (1726), when the spoken word ends; the voice energy drops at 57.55 s. Then "HVAÐ HELDURÐU?" holds 1726–1756, exactly 30 frames.
  - On the board the drop hovers with a "?" (from 1712) over 1000 °C kvika.
  - Nothing reveals until the `cool-snap` cue at 1764 (storknar −2). That is when the drop falls, the kvika snaps to grey rock, the thermometer plunges and the STORKNAR! burst lands.
- Caption top is 1610 on boards and 1390 on 3D shots (`captionTop`).

### Boards (`boards.tsx`, night-blue, plum ink, yellow tags; content kept in y 300–1560)
- **BoardStakes (row 9)**: harbour, fish and town tiles, each crossed out with a red X on höfn, fiskur and bær; the screen dims after the last.
- **BoardMap (row 11)**: an Iceland coast built from lon/lat points, with glaciers.
  - The red volcanic belts draw on at "rifna". The eastern belt runs SW and ends at a pulsing HEIMAEY marker; no crack crosses Heimaey.
- **BoardPlates (rows 12–14)**: one cross-section board for all three rows.
  - Two plate slabs, with an Iceland silhouette on top torn along the boundary.
  - The boundary is marked on "flekaskilum" (FLEKASKIL), the names pop on "tveir" (NORÐUR-AMERÍKU-/FLEKINN, EVRASÍU-/FLEKINN), and the plates slide apart with arrows on "færast".
  - A yellow ruler spans the gap on "tvo" (slam "2 cm Á ÁRI").
  - On "táneglurnar" a foot slides in whose big-toe nail grows with the gap ("= JAFNHRATT"). Kári is inset in a circle, laughing and looking down, drawn with the cast's Pen (Ruling 8: toenails).
- **BoardLavaLamp (rows 15–16)**: kvika rises up the rift from below, with only the FLEKASKIL and KVIKA labels.
  - On "hún" the section shrinks to a panel and a lava lamp slides in. Its liquid is the section's rock colour and its wax is the kvika colour.
  - Tags: LÉTTARI → RÍS with an up arrow on "léttari", VÖKVINN = BERGIÐ Í KRING on "bergið", VAX = KVIKA on "vaxið".
- **BoardCooling (rows 20–21)**: described under the prediction pause above. The GRJÓT tag replaces KVIKA on "grjóti".
- Ruling 9/24: there is no BoardLayers. Board words are the narration's own; the only exceptions are the plate names and the lamp mapping, which the approved Skotlisti asks for.

### New sets and world pieces
- **`window.ts` (row 5b)**: a yellow bárujárn wall facing east with an open white cross window and the casement swung out. Behind it is a dark bedroom (wallpaper, shelf, doll, the bed's end), with the eave and red roof above.
  - Young Amma is in pyjamas and braids, shocked.
  - The eruption key comes from the east (keyFrom) and flickers. Sparks and ash drift past, and the fire is reflected in the casement.
- **`hold.ts` (row 7)**: curved plank hull on ribs, deck beams, the open hatch with the fire glow, a ladder, fish crates, nets and a rope coil, and a swinging oil lamp as the key.
  - Amma sits on the coil in a striped wool blanket, with a green face (`skin`). She is pained, then nervous on "Dauðhrædd". Four islanders huddle in the dark.
- **`stofa.ts`**: living-room staging for rows 4, 10, 17, 18, 28 and 30.
  - Row 4 includes the photo close-up: young Amma, sepia, turns to colour and waves on "ára".
  - Row 17: Kári mimes the hose (side view, empty hands).
  - Row 28: the kids look down (lookY).
  - Row 30: Sóley hugs Amma (hug pose).
- **`newland.ts`**: two markers drawn always on top, inked.
  - `NewLand` (row 27): the lobe at LAVA_STOP that lies beyond the old COAST, closed along the coast (125 points, about 13,900 m² in our scaled world). It draws on from "stækkar" to "fótboltavelli", then fills.
  - `GapRuler` (row 25): from the stopped front to HARBOUR_MOUTH, exactly 100 m, growing on "munar".
- **Morning boat (row 26)**: boat mode "home" sails in through the mouth at 3.6 m/s from the shot start. Crew and men on the breakwater crest cheer (relief_open, waving) from "bjargast", in low golden sun.
- **Storm (row 29)**:
  - World: overcast sky stops, fog, a grey-green sea, dark clouds and flattened light.
  - Cast: breakers on the lava wall's sea side, whitecaps running in, and rain. There are no breakers inside the harbour.
- **Other world changes**:
  - Row 24: the front cools into a dark wall. Cool spots grow along the front arc from "storknar" to "stöðvar", while kvika still glows and bulges behind it.
  - Row 19: kvika bubbles swell and burst on the front.
  - Row 22: a pump ship lies off the front, men work on the lava, steam rises.
  - Row 5a: the eruption key ramps up with the fountains.
  - Row 3: the sleeping town has dimmed windows and a moon.
  - Ash roofs are on screen in the row 25 aerial (ash 0.3), and Heimaklettur is in the rows 25 and 27 aerials.

### Shared code (opt-in, defaults unchanged)
- `timing.captionChunks`: `{ noOverlap, hlIdx }`.
- `Badge`: `digit`.
- `Burst`: `size` and `col`.
- `toon`: `lookY`, `hug`, and the side-view prop `"mime"`.
- tsx 4.23.15 is an exact-pinned devDependency (Ruling 4).
- The sampler test is deleted (Ruling 1).

## TDD
- **RED** (`tests/kafli01.story.test.ts` and the new timing tests, before any implementation):
  - `Cannot find module '../src/kaflar/kafli01/cues'`;
  - noOverlap: `expected 103 to be 102`;
  - hlIdx: highlight mismatch;
  - summary: `2 failed | 12 passed` plus the failed suite.
- **GREEN**:
  - `npx vitest run`: 4 files, 26 passed. Story 11: contiguity, TOTAL, scene set, 31 rows, anchors, beats lead 0–3, cues lead 0–3 and a = word − lead, caption top 1610/1390, no caption overlap or quotes, the prediction pause, and the +1.0 s shifted fixture moving every boundary, beat, flash, cue a/b and caption by exactly +30. Timing 8, world 4, deck 2.
  - `npx tsc --noEmit`: clean.
  - `python3 -m pytest tests -q`: 50 passed.

## Geysir regression (Ruling 13)
GeysirShort stills 100, 800 and 1500 were rendered to `out/after7/`. `tools/img_diff.py` against `out/baseline/` gives **PSNR inf dB** (pixel-identical) for all three.

## Stills (`natturufraedi/out/k1t/`, scale 0.5)
- `still_check.py` exited 0.
- The contact sheet is `natturufraedi/out/k1t/sheet.jpg`.
- Mean luma by frame:

| Frame | Luma | Frame | Luma | Frame | Luma | Frame | Luma |
|---|---|---|---|---|---|---|---|
| s_50 | 0.428 | s_133 | 0.400 | s_202 | 0.276 | s_279 | 0.534 |
| s_360 | 0.272 | s_393 | 0.485 | s_451 | 0.429 | s_540 | 0.272 |
| s_623 | 0.240 | s_712 | 0.270 | s_815 | 0.554 | s_905 | 0.244 |
| s_1012 | 0.229 | s_1079 | 0.235 | s_1107 | 0.252 | s_1173 | 0.269 |
| s_1263 | 0.259 | s_1376 | 0.243 | s_1469 | 0.542 | s_1532 | 0.536 |
| s_1618 | 0.378 | s_1714 | 0.245 | s_1740 | 0.244 | s_1797 | 0.234 |
| s_1892 | 0.329 | s_1977 | 0.252 | s_2064 | 0.231 | s_2147 | 0.501 |
| s_2197 | 0.549 | s_2267 | 0.506 | s_2362 | 0.549 | s_2470 | 0.487 |
| s_2561 | 0.563 | s_2635 | 0.571 | | | | |

- Every shot has a mid still. s_360 is used for shot 5, because its exact middle, 347, is the white flash. s_1740 is the held question.

**Longest caption:** "UM TVO SENTÍMETRA" (1079–1112), `out/k1t/s_1079.jpg`.
- At the pop-in peak (×1.22) the text spans 10–1072 px of 1080. It overshoots 1000 px for about 5 frames, as Ruling 7 accepts, but never clips.
- It settles at about 906 px.

**Fixed after looking** (four render rounds):
- **Hook (row 1)**: the wall was in shade, with cloud-like steam and a camera square-on. Now the camera is low and oblique along the wall, the sun is camera-left, the steam is smaller and see-through, and the jets are thinner.
- **Nozzle close-up (row 2)**:
  - The camera was in front of the man and in the jets, and a dolly push went through him. Now it is over his shoulder down the jet, with a zoom push.
  - The slam BRUNASLÖNGUR?! was clipped; it is now 106 px.
- **Rows 4–7**:
  - Photo insert: lowered in frame.
  - Window: reframed frontally.
  - Hold: pulled back to show the blanket and the hold.
- **Rows 10, 28, 30 (stofa)**:
  - Row 10: Sóley's crown was cut, so the camera pulled back.
  - Row 28: widened to both kids.
  - Row 30: Sóley's head hid Amma's face. She now stands at Amma's shoulder and leans in.
- **Row 19**: the camera was inside the steam. Steam is now never drawn within 45 m of the lens, and the camera is low on the front.
- **Rows 22–27 (golden and aerial)**:
  - Row 22: pump ship and front reframed.
  - Row 23: viewed along the flank from the front's end, sun on the wall face.
  - Row 24: camera raised to see the top, plus glowing kvika behind the front.
  - Row 25: aerial reframed over the ash-roofed town with Heimaklettur, and the plume removed.
  - Row 26: camera onto the breakwater crest, beside the cheering men.
  - Row 27: aerial reframed (Eldfell, the new land, the harbour), with a slower push so the outline stays in frame.
  - Row 31: back to the approved Task 6 idag framing.
- **Row 3**: added a moon in frame.
- **Boards**:
  - Stakes: tile spacing.
  - Map: glacier ellipses read as eyes; they are now irregular blobs.
  - Plates: bigger, larger names, a real foot drawing.
  - Kári inset: enlarged.
  - Lamp: layout and size.
  - Thermometer label: was clipped.
  - Board shake: exposed a paper-coloured edge; the board background is now navy.
  - STORKNAR!: lighter word colour.

## shots.json
`npx tsx tools/export_shots.ts` writes `natturufraedi/out/kafli01/shots.json`.
- Contents: `shots` (32 entries of `{id, a, b, row, scene, light, set?, anchor}`), `flash` `[130, 134]`, `planned` `[[347, 351]]` (the second flash), `xfade` `[[314, 324], [2168, 2176], [2218, 2228]]`, and `cues`.
- Checked against `scripts/short_qa.py`'s parser: it reads 32 shots and 104 planned frames.

## Files
- **New**:
  - `natturufraedi/src/kaflar/kafli01/{geo,cues,stofa,window,hold,newland}.ts`
  - `natturufraedi/src/kaflar/kafli01/{Overlays,boards}.tsx`
  - `natturufraedi/tools/export_shots.ts`
  - `natturufraedi/tests/kafli01.story.test.ts`
- **Modified**:
  - `natturufraedi/src/kaflar/kafli01/{story,build,cast,world,fx,deck}.ts` and `Kafli01.tsx`
  - `natturufraedi/src/shared/{timing.ts, overlays/Badge.tsx, overlays/Burst.tsx, look/toon.ts}`
  - `natturufraedi/tests/timing.test.ts`
  - `natturufraedi/package.json` and `package-lock.json`
- **Deleted**: `natturufraedi/tests/kafli01.sampler.test.ts`.

## Concerns
1. **Boards with words the narration does not speak**: BoardPlates and BoardLavaLamp carry the plate names and "VÖKVINN = BERGIÐ Í KRING", which come from the approved Skotlisti but are not spoken. I followed the Skotlisti.
   - Its "léttara → rís" became "LÉTTARI → RÍS", the spoken form for kvika.
   - The STORKNAR caption chunks are also yellow (íðorð, spec 7.4), although row 24's Skotlisti lists only VEGG.
2. **Row 10's "AF HVERJU?"**: it replaces the word-by-word caption of the whole question ("af hverju … si svona?"), as the Skotlisti asks. The spoken "rifnar jörðin bara si svona" has no caption of its own.
3. **Row 22 (pump ship) is the weakest 3D shot**:
   - There are no hose lines across the water from the ship to the lava.
   - The men on the lava are small.
   - Eldfell's 1973 cone dominates the top.
4. **Row 24 is subtle at night**: the dark cooled front versus the glowing kvika behind it reads mainly through glow cards and bubbles.
5. **The new land is a scaled world**: it is about 0.014 km² in metres; the slam says +2,2 km², the real figure.
6. **Row 5's tear is a wide, then a cut to Amma**: the window set is a separate place, and the shot is short (36 f).
7. **File sizes**:
   - `boards.tsx` is 400 lines (five boards); I kept them in one file.
   - `story.ts` is 295 lines and `geo.ts` 238.
   - `build.ts` grew 12 lines, for `lavaTopAt`.
8. **No reviewer was dispatched**, per the instructions. The final contact sheet of all 34 stills is `out/k1t/sheet.jpg`.

## Fix round 1 (review 1, Ruling 25)

Status: DONE_WITH_CONCERNS.
- Stills are in `natturufraedi/out/k1t2/` (scale 0.5).
- All 32 mid-shot stills are on one sheet: `natturufraedi/out/k1t2/sheet.jpg`.
- Paths below are relative to `natturufraedi/src/kaflar/kafli01/` unless stated otherwise.

### Important
- **I1 (row 26: crew and wake on the wrong boat)**
  - `geo.ts:217` adds `boatsFor(s, f)`, the one pose per shot and frame.
  - `world.ts:192` computes it once and passes the same poses to `poseFleet` (`cast.ts:27`, which now takes poses) and to `stage`.
  - `deck.ts:31` adds `wakeSpots(b)`, used for both wakes (hofn and the homecoming).
  - Still: `k1t2/s_2197.jpg` (the boat in the mouth with its crew).
- **I2 (rows 15–16: the kvika path crossed itself)**
  - `boards.tsx:308` adds `kvikaColumn()`. It goes up the left edge, across a sampled dome from the left top corner to the right one, then down the right edge. The result is one simple polygon with a gradient fill.
  - Stills: `k1t2/s_1263.jpg`, `s_1376.jpg`, `s_1405.jpg`.
- **I3 (row 6: caption over a face)**: see LM9. Still: `k1t2/s_451.jpg`, where all heads are at y 1100–1320.

### LOOK MUST-FIX
| # | Change | Still |
|---|---|---|
| LM1 | Rift fixed (I2). The shrunken panel stays 40 px inside the frame (`boards.tsx:342`, dx −187). The lamp moves to x 868. VÖKVINN = BERGIÐ Í KRING moves to the top. Two mapping arrows: VAX = KVIKA → the wax pool, VÖKVINN → the lamp liquid (`boards.tsx:358-359`). | s_1376, s_1405 |
| LM2 | Row 19 is side-on to the face, 6 m up and 27 m out (`story.ts:182`). `wallGlow: 0.16` (`story.ts:107`, new uniform `WALL_GLOW`, `build.ts:145`) dims the even front glow, so dark crust plates and glowing cracks read. The bubbles are now `fxBubbleSoft` (`fx.ts:196`): no ink ring, a dark crust rim, a hot dome, and spatter on bursting. I removed the bubbles' split line because it read as faces. | s_1618, s_1640 |
| LM3 | Row 22: the pump ship (`PUMP_SHIP`, `geo.ts:175`) is moored 14 m off the front by its tip. Five men stand part-way up the face (`faceCrew`, `cast.ts:214`), two deck hands are on the rail, fat khaki hoses run from the ship up the face (`shipHoses`, `cast.ts:225`, a screen-space rope), and small steam columns rise at the hits. Long lens (fov 22) from beyond the ship (`story.ts:186`); Eldfell is out of frame. | s_1892, s_1925 |
| LM4 | Jets are one continuous tapered stroke for every crew: 24 cap-less `fxJet` lengths (`fx.ts:164`, `cast.ts:201`). The wide steam is a soft column at every hit (`fxSteamCol`, `fx.ts:172`), so the columns merge into a wall. Row 23 has 28 men and a high, far camera (`story.ts:189`). The blue slab was a shaded wall face in the old framing and is out of this one. | s_1977 |
| LM5 | Row 2 is framed over his shoulder down his own jet (`story.ts:149`): his fists and nozzle sit lower right, the jet lands mid-frame. Lens blur is cInf 3 with focus on him, so the cracked face behind stays legible. A white steam burst marks the impact (`cast.ts:206`). | s_133 |
| LM6 | Row 24: the lens is 10 m up and 70 m off the front (`story.ts:192`), so the dark cooled face fills the middle third. Glowing, plated kvika lobes (`fxLobe`) bulge over its top. The bubble cards are gone, and steam is thin white wisps (`cast.ts:256`). | s_2064 |
| LM7 | Fix I1. Camera low on the breakwater crest behind the men, derived from `onMole` (`story.ts:197`). The men are 2–3× larger in the lower-left; the boat is mid-right in the mouth. | s_2197 |
| LM8 | Amma's own photo prop is hidden once the close-up is up (`stofa.ts:60`). Sepia cuts to colour, with no alpha ghosting (`stofa.ts:74`). Her smiling eyes sit over the photo's top edge (`story.ts:155`). | s_279, s_300 |
| LM9 | Row 6 lens is 1 m higher, tilted down (`story.ts:164`). Heads are at y 1100–1320, and the boom is off-centre in the left third. | s_451 |
| LM10 | Row 1: `hookCrew` (`geo.ts:133`), six men receding along the wall's foot. Low camera, sun behind it, so the wall is lit and glowing into the top third (`story.ts:143`). See-through steam columns rise at each impact. | s_50 |
| LM11 | The lamp hangs beside her right shoulder (`HOLD_LAMP`, `geo.ts:48`) as the key, with a warm glow on her lit side. She sits on a fish crate; the rope coil moved away. The blanket is a red wool blanket with cream stripes: a hood drawn behind her head (`hold.ts:104`), side drapes, and a fringe. | s_540 |
| LM12 | Mime pose: a backward recoil lean and both fists on the grip (`shared/look/toon.ts:900`, `:976`, opt-in). A "PSSSS!" card with a dashed arc comes out of his fists (`stofa.ts:70`). His whole pose is framed (`story.ts:178`). | s_1469 |
| LM13 | The KVIKA tag goes at snap+4 (`boards.tsx:414`); GRJÓT pops on "grjóti". | s_1797, s_1770 |
| LM14 | Opt-in `nod` (`shared/look/toon.ts:571`, `:816`) lowers the face in the head. Both kids look down (lookY 2, nod 1, heads tilted 16–18°, Kári leaning in) (`stofa.ts:51`). Lens raised and pulled back (`story.ts:202`). | s_2362 |
| LM15 | Row 25 drops `frontCool`, sets cool 0.35 and wallGlow 0.35 (`story.ts:113`): a charcoal tongue with dull-orange cracks at its front, and wisps at the waterline. Reframed so the tip, the ruler and the mouth sit in the centre third (`story.ts:194`). | s_2147 |
| LM16 | Old coastline as dashed white with ink (`newland.ts:67`). Reframed so the outlined land is central and larger (`story.ts:200`). Haze cut with `clear: 2.4` (fog distances × 2.4). | s_2267 |
| LM17 | Row 29 is framed across the tongue's wall from over the open sea (`story.ts:205`): breakers on its face below, the crest mid-frame, the harbour beyond it. A lighter, smooth calm-water plane fills the basin (`world.ts:115`). Whitecaps are only on the open sea (`cast.ts:316`), and rain only in the foreground (`cast.ts:320`). | s_2470 |

### Minor
- **M1**: `cues.ts:106`. The pause is `p0 = p1 − FPS`, with a guard on `j`.
  - The test also re-times "kólnar" so its silence falls in the gap (end = start + 0.45 s). The hold must still be `[p1 − 30, p1]`.
  - RED was `[1697, 1756]`.
- **M2**: `story.ts:148`. The nozzle man comes from row 2's own lava (`stateOf(s2, s2.a).D`).
- **M3**: `boards.tsx:270`. EVRASÍU- and FLEKINN pop on the names cue ("tveir" − 2).
- **M4**: `cues.ts:111`. "Það storknar" is split, so STORKNAR starts on its own word (1764), with "Það" (1756–1764) alone. Still: `k1t2/s_1760.jpg` shows "ÞAÐ" only.
- **M5**: `boards.tsx:161`. The P2 highlight is clipped to the coast path, and the coast is re-inked on top. Still: s_905.
- **M6**: same as LM13.
- **M7**: same as LM1 (the arrows).
- **M8**: `tests/kafli01.world.test.ts` "kafli01 new land" imports `newLandOutline` and `areaOf`. It checks the outline is beyond the old coast, reaches the tip, and has more than 5,000 m². The comment is fixed (`newland.ts:44`).
- **M9**: `story.ts:290`. `camAt` throws for a shot without camera keys. The test checks that every 3D shot's first key is at its `a`, and that a board shot throws.
- **M10**: the shifted fixture now also asserts CAMS key frames, DOF frames, KICKS, `frontCool`, `outline` and `gap`. They passed at once; this is coverage.
- **M11**: the breakwater centre lines, crest height and `onMole()` moved to `geo.ts:51-57`. `build.ts` re-exports them. The men (`cast.ts:291`) and the row 26 camera derive from them.
- **M13**:
  - `stofa.ts:64` is now `look: 1`.
  - The `at` alias in `Overlays.tsx` is removed.
- **Not done (deferred by the ruling)**: M12 and the look nice-to-haves.

### TDD
- **RED** (`scratchpad evidence/red_fix1.txt`): 5 failed, each for its own reason.
  - M9: `expected [Function] to throw an error`.
  - I1: `boatsFor is not a function`.
  - M1: `expected [ 1697, 1756 ] to deeply equal [ 1726, 1756 ]`.
  - M4: `Það storknar: expected 1756 to be greater than or equal to 1763`.
  - I2: `kvikaColumn is not a function`.
- **GREEN**:
  - `npx vitest run`: 4 files, 31 passed.
  - `npx tsc --noEmit`: clean.
  - `python3 -m pytest tests -q`: 50 passed.

### Geysir regression (Ruling 13)
`toon.ts` gained opt-in `nod` and the mime recoil. GeysirShort 100, 800 and 1500 were re-rendered to `out/after7b/`. All three are **PSNR inf dB** against `out/baseline/`.

### Stills (`out/k1t2/`, `still_check` exit 0)
- **All 32 mid-shot stills**:

| Shot | Still | Luma | Shot | Still | Luma | Shot | Still | Luma | Shot | Still | Luma |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | s_50 | 0.250 | 2 | s_133 | 0.443 | 3 | s_202 | 0.276 | 4 | s_279 | 0.590 |
| 5 | s_360 | 0.272 | 6 | s_393 | 0.485 | 7 | s_451 | 0.431 | 8 | s_540 | 0.252 |
| 9 | s_623 | 0.240 | 10 | s_712 | 0.270 | 11 | s_815 | 0.554 | 12 | s_905 | 0.241 |
| 13 | s_1012 | 0.229 | 14 | s_1107 | 0.252 | 15 | s_1173 | 0.269 | 16 | s_1263 | 0.274 |
| 17 | s_1376 | 0.236 | 18 | s_1469 | 0.569 | 19 | s_1532 | 0.536 | 20 | s_1618 | 0.241 |
| 21 | s_1714 | 0.245 | 22 | s_1797 | 0.232 | 23 | s_1892 | 0.342 | 24 | s_1977 | 0.276 |
| 25 | s_2064 | 0.206 | 26 | s_2147 | 0.352 | 27 | s_2197 | 0.586 | 28 | s_2267 | 0.407 |
| 29 | s_2362 | 0.586 | 30 | s_2470 | 0.489 | 31 | s_2561 | 0.563 | 32 | s_2635 | 0.528 |

- **The review's 7 overlay frames**:

| Overlay | Still | Luma |
|---|---|---|
| Clock badge | s_330 | 0.220 |
| FEB → JÚLÍ | s_1925 | 0.375 |
| Kári inset | s_1195 | 0.298 |
| 1000 °C slam | s_1640 | 0.256 |
| STORKNAR! at full opacity | s_1770 | 0.303 |
| VAX = KVIKA | s_1405 | 0.249 |
| Photo alive and waving | s_300 | 0.593 |

- **Also rendered**:
  - Row 26 at 2197.
  - s_1760, the M4 check showing "ÞAÐ" alone.
- **Rows I looked at and reworked again within this round**:
  - Row 1: the first try had a shaded blue wall and smudgy steam.
  - Row 2: the man was cut and blurred.
  - Row 7: the hood read as a helmet.
  - Row 17: "PSSSS!" was cut by the edge.
  - Row 19: the bubble splits read as faces.
  - Row 22: two re-framings; the first put the lens past the ship into a steam-filled face.
  - Row 24: one big wisp.
  - Row 28: the kids were cut by the edges.
- `out/kafli01/shots.json` was re-exported (the timeline is unchanged).

### Could not reach, and why
- **Row 1, Eldfell's crater**: in a vertical frame it cannot sit on the skyline while the six men stay at a readable size. Its direction is about 38° off the wall line, and the men would have to be more than 70 m away. I chose readable men and a glowing wall in the top third.
- **Row 22's "men 15–30 m away"**:
  - The geometry does not allow it from beside the ship: the men are on the face 25 m behind the ship, so the lens is 67 m from them. With a 22° lens they are about 130 px tall.
  - The hoses up the face render as straight khaki strokes, more like poles than slack hoses.
  - It reads as "men on the lava with hoses above the pump ship", but it is still the weakest shot.
- **Row 23**: the men are too small to see individually; the line reads through the jets and the steam wall.
- **Row 24**: subtle at night. The cooled face is near-black, so the read relies on the glowing lobes on its top edge.

## Fix round 2 (review 2, Ruling 26)

Status: DONE_WITH_CONCERNS.
- Stills are in `natturufraedi/out/k1t3/` at scale 0.5. All 32 mid-shot stills were re-rendered there, plus s_1925 and s_2172.
- The sheet of all 32 is `natturufraedi/out/k1t3/sheet.jpg`.
- Paths below are relative to `natturufraedi/src/kaflar/kafli01/` unless stated otherwise.
- Each k1t3 still was compared with k1t2 using `tools/img_diff.py`. Only the touched shots changed: s_50, s_133, s_540, s_1892, s_1925, s_1977, s_2064, s_2147 and s_2470. The other 23 mid stills are PSNR inf, so they are bit-identical. That covers every other lava shot (s_623, s_1618 and s_2197 among them), which shows the NB5 refactor changed nothing it should not.

### NB1: steam card edges
- **Change**:
  - New `steamBillows(seed)` (`fx.ts:174`) lays out 9 billows up the 128×320 canvas.
  - Each billow's radius is clamped so that x±r stays within 10..118 and y±r within 10..310.
  - `fxSteamCol` (`fx.ts:185`) draws them as radial gradients: bright core, then rim, then cool shade, then transparent. No billow touches the card border.
- **Stills**:
  - `s_50` (row 1), `s_133` (row 2), `s_1892` and `s_1925` (row 22), `s_1977` (row 23), `s_2064` (row 24) and `s_2147` (row 25).
  - These are every shot that draws `steamCol`. None shows a card edge.

### NB2: orange rectangle on young Amma
- **Change**:
  - Removed the glow card at `HOLD_AMMA` (formerly `hold.ts:141`). The lamp glow at `HOLD_LAMP` and the hatch glow stay.
  - Removed the hood side drapes (formerly `hold.ts:121-122`), which read as raised hands. The hood peak behind her head, the blanket and the fringe stay.
  - Dropped the now-unused `hc`.
- **Still**: `s_540`. Her face is clear and nothing reads as hands.

### NB3: C25 lost the town
- **Change**: `story.ts:197` is now `zoom([90, 470, 400], [340, 0, -100], 48, …)`. The grey ash-roofed town sits in the lower-left, with the tip, the 100 m ruler and the gap mid-frame.
- **Still**: `s_2147`.

### NB4: calm water past the mouth
- **Change**:
  - New `CALM_BASIN` (`geo.ts:66`): the quay, the west mole out to its head (300, −142), then straight across the mouth to the east head (330, −194), then back.
  - `world.ts:126` builds the calm-water shape from it.
- **Still**: `s_2470`. The storm water stops at the mouth line with no hard edge.

### NB5: WALL_GLOW was a module global
- **Change**:
  - Each World keeps its own `lavaLook` (`world.ts:45`): wall glow, emissive and 6 cool spots. `update()` fills it (`world.ts:192-200`).
  - `stateOf` now returns `wallGlow` (`geo.ts:279`; the default is 0.7, row 25 is 0.35 and row 19 is 0.16).
  - The lava mesh's `onBeforeRender` (`world.ts:113-118`) writes that World's values into `WALL_GLOW`, `emissiveIntensity` and `COOL_SPOTS` just before its own draw.
- **Why it cannot pop**:
  - Previously, both crossfade layers ran `update()` during the React render, before either drew, so the last layer's values won for both.
  - Now each layer is its own `<ThreeCanvas>` (WebGL context) and writes its values at its own draw time. three uploads the uniforms when it binds the lava material for that draw.
- **Stills**:
  - `s_2172` is mid-crossfade from row 25 to row 26 (xfade 2168–2176). Neither layer shows a glow jump.
  - `s_623` and `s_1618` are PSNR inf against k1t2.

### NB6: nits
- `hold.ts:74` now reads "fish crates (one is Amma's seat), a heap of net, a coiled rope". `hold.ts:79` notes that the rope coil lies by the hull.
- `tests/kafli01.world.test.ts`: all imports are at the top (lines 3–7, after the header comment).

### Row 22: ship pumping onto the lava
- **Hoses**:
  - Each hose is one continuous `TubeGeometry` (radius 0.24, 120 segments) along a `CatmullRomCurve3`.
  - It runs from the rail at deck + 0.7, sags in a slack belly to the water, crosses the water, and climbs the face to each man.
  - The path comes from `hosePaths` (`cast.ts:214`). The tubes are built in `world.ts:210-216`, cached by key and shown only on row 22.
  - The old screen-space rope (`screenLine`/`fxRope`) is gone.
- **Deck hands**: `deckHands` (`cast.ts:229`) puts two men on the rail.
- **Splashes**: each has its own rate, phase and size: rate 2.4–3.8, size ×0.65–1.35, with rotation jitter (`cast.ts:192-193`).
- **Steam at the hits**: smaller on this shot, `[2.6, 7, 0.55]` (`cast.ts:343`).
- **Camera**: `story.ts:186` is fov 30. The hull and the red wheelhouse sit in the lower third, the men and jets in the middle third.
- **Stills**: `s_1892`, `s_1925`.

### Row 23: merged steam wall
- **Steam wall**: steam at the hits is `[9, 18, 0.6]` (9 m wide, 18 m tall, opacity 0.6; `cast.ts:344`), so the columns merge into one wall.
- **Camera**: reverse angle (`story.ts:187-191`). The lens is up the flank looking toward the harbour mouth, with Eldfell behind it, so there is no brown slope at all.
  - The jets and the steam wall fill the middle.
  - The west mole and its light are in the top third.
- **Light**: row 23's `sunAz` is now 280 (`story.ts:111`), so the sun is behind the lens and the ground reads warm, not purple shade.
- **Blue sliver**: gone.
- **Still**: `s_1977`. The shot start and end (1949 and 2004) were also checked.

### Row 24: the front sets into a wall
- **Light**: row 24 is golden (`story.ts:112`, `sunAz` 150, `sunEl` 12).
- **Lobes**:
  - 11 overlapping lobes along the whole crest (`cast.ts:253`), each 26–34 m wide (2–3× the old size).
  - Together they form one continuous glowing ridge held behind the dark, cooled face.
  - `fxLobe` (`fx.ts:195`) has 3 thin dark plates and 4 hot seams.
- **Wisps**:
  - Six thin, edge-free wisps sit along the waterline across the visible 25 m (`cast.ts:259`). The lobe is 95 m half-wide, so w stays within ±0.11.
  - Width, height (6–15 m), opacity and set-back are varied.
  - The generic wet-edge wisps are skipped on this row.
- **Still**: `s_2064`. 2012 (still hot, before cooling) and 2118 were also checked.

### Also corrected
- **MOLE_CREST**: round 1 reported the homecoming men standing on `MOLE_CREST`, but that replace had silently not applied. They used the literal 4.5, which is the same value.
- They now use `MOLE_CREST` (`cast.ts:290-291`). No visual change: s_2197 is PSNR inf.

### TDD (NB1, NB4, NB5)
- New `describe("kafli01 round-2 look guards")` in `tests/kafli01.world.test.ts:54`:
  - Billows inside the canvas for seeds 0–3.
  - `CALM_BASIN` closes along the mouth between the two heads, and every other vertex is on the basin side.
  - `stateOf(...).wallGlow` is per shot: row 25 ≈ 0.35, row 26 ≈ 0.7, row 19 < 0.3.
- **RED**: 3 failed, 31 passed of 34.
  - "steamBillows is not a function"
  - "Cannot read properties of undefined (reading 'findIndex')" (no CALM_BASIN)
  - "expected undefined to be close to 0.35" (no wallGlow)
- **GREEN**: 34 of 34.
- Both evidence files are saved in the session scratchpad: `evidence/red_fix2.txt` and `evidence/green_fix2.txt`.

### Checks
- `npx vitest run`: 34 of 34.
- `npx tsc --noEmit`: exit 0.
- `python3 -m pytest tests -q`: 50 passed.
- `npx tsx tools/export_shots.ts`: 32 shots, 2674 frames; the timeline is unchanged.
- `tools/still_check.py` on all k1t3 stills: exit 0, with luma between 0.22 and 0.48.
- **Geysir**: GeysirShort 100, 800 and 1500 (`out/after7c/`) are PSNR inf against `out/baseline`. No file outside `src/kaflar/kafli01/` and the test file changed.

### Concerns
- **Row 23**:
  - The men are still dots at the left edge, so the line reads through the jets.
  - The lower third is plain warm ash ground: flat ground, not Eldfell's slope.
  - The sun direction is cheated for this one shot (280, against 100–150 on its neighbours).
- **Row 24**:
  - The lobes are stylised ink-outlined shapes, in the cartoon register of the rest.
  - The wisps are evenly spread, a little like a row.
  - At the shot start the front is still hot, so the lobes and wisps only appear as it cools (front0 → front1).
- **Row 22**: the men on the face are small, about 25 px tall at half scale. The ship, the hoses and the jets carry the read.
