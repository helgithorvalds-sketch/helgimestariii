# Task 3.2 report: Kafli 03 timeline, overlay and explainer boards (Recipe T)

**Status:** DONE_WITH_CONCERNS. The work is built, tested and pushed, and every gate in the brief passes. I score every shot at 7 or above. Several of those 7s are close to the line, though, and the reviewer may score them lower (see Concerns).

**Commits** (all pushed to `claude/amazing-gauss-pxcxzh`):
- `edbf06d` Kafli 03: heimur — síðustu lagfæringar. These are the first steps from Ruling 23:
  - the trickle flows: its map scrolls per draw at 0.4 m/s, with its own chapter-keyed material and texture;
  - the trickle's strokes are continuous, with a faint foam head under the lip;
  - there is no ice beyond the cap's margin at k = 1;
  - the shadow-bias comment is corrected.
- `e5a1664` Tiltekt. `test_render_frozen.sh` step 4 now counts only the processes its own render started. It was RED first against an unrelated chrome-named sleeper. The commit also carries the M2–M6 minors from 0.2b.
- `2c768e3` Kafli 03: tímalína, yfirlag og skýringarspjöld. This is the timeline, the cues, the Overlays and seven board families. It also holds the per-shot cameras and the lighter edge ground.

**Numbers:**
- 31 shots and TOTAL = 2623 frames, at 30 fps.
- The prediction pause runs over frames **2153–2183**: `HVAÐ HELDURÐU?` holds through it, and the reveal lands on word 174 (frame 2183).
- `out/kafli03/shots.json`:
  - one flash at 2203 (the Earth freezing over);
  - crossfades at 393–405, 536–548, 1799–1809 and 2452–2464.

## What was built

- **`src/kaflar/kafli03/story.ts`:**
  - the word-anchored ROWS for all 31 Skotlisti rows;
  - a camera of its own for every 3D shot (fov, position, push, DOF focus), with daylightDof on the outdoor shots;
  - three kicks and the XFADE map.
- **`cues.ts`:**
  - 46 cues: each `[kind, id, word, nth, lead, until]`, landing 0–3 frames before its word;
  - captions through the shared `heldCaptions` (none of the caption code is copied);
  - Sóley's field question and the held pause question.
- **`Overlays.tsx`:**
  - the slams FYRIR JÖKUL?!, 415 and −18 °C (the last with the sub EINS OG Í FRYSTIKISTU);
  - the badges ÁGÚST 2019, 2014 and 200 ÁR;
  - the stamp EKKI JÖKULL and the burst FRYSTIKISTA! (shared `Burst` with `dur`/`cy`, sitting above the chest and clear of any slam);
  - Kári's two insets (shock on row 17, a shivering nervous on row 25);
  - the thermal camera's frame on row 22;
  - captions at top 1390 on 3D shots and 1610 on boards.
- **Boards** (`boards/*.tsx`, all in the kafli01 style: navy BOARD_BG, Tag/Arrow/PenPic, pop, content in y 300–1560):
  - `kort` (rows 10–11): Iceland with nine glaciers. Ok goes grey under a yellow ping on "byrjunin", and from "allir" the glaciers fade one after another, small ones first.
  - `sameindir` (rows 13–15): a sea of 108 molecules, with CO₂ lighting up as the count rises. The `ppm` counter is a true odometer (a place rolls only while every lower place is 9):
    - it reaches 415 on "fimmtán";
    - it rolls back to 280 on "áttatíu";
    - it rolls forward to 415 on "þeim";
    - from "fjölgar" it ticks up past 415 without stopping.

    Coal pops on "kolum" and an oil drum on "olíu"; chimneys and cars pop on the way back up.
  - `hjup`:
    - row 17, the ozone layer as sunscreen: a stream of violet arrows that stop at the layer once it is drawn;
    - rows 18–20, the greenhouse: CO₂ drifts into a ring, yellow sunlight comes in, red heat waves go out, and some waves are caught and re-emitted in every direction, down included. The GRÓÐURHÚSAÁHRIF tag pops on its word.
  - `saeng` (rows 23–24):
    - the split likeness board with the arrows ÞÚ = JÖRÐIN and SÆNGIN = LOFTTEGUNDIRNAR;
    - a second duvet drops on, with + KOLTVÍOXÍÐ;
    - Sóley's half slides away;
    - the layers are yanked off on "enga", and the Earth sits bare through the pause.
  - `frost`:
    - row 25: the Earth ices over on "hún" and squashes into a chest freezer on "frystikista";
    - row 26: a thermometer plunges to −18, its readout an odometer that lands on "frost". The chest's lid opens on "meðaltali" and its panel shows the same −18 °C.
- **Shared, additive and proved:**
  - `src/shared/kit/iceland.ts`: the pilot's Iceland coast, moved verbatim out of `kafli01/boards.tsx`. The pilot now imports it, and regress is identical.
  - `src/shared/overlays/Stamp.tsx`: an optional `size` prop. The default stays 170, so the other chapters are unchanged. "EKKI JÖKULL" overflowed at 170, so it uses 112.
- **The edge ground (row 29) is lighter** (`paint.ts` `PEBBLES`; `build.ts` multiplies the edge's vertex colours by 1.4 − 0.55·wet). Before this the shot was near-black.

## Tests (TDD)

| Test | Why it went RED first | State |
|---|---|---|
| `tests/kafli03.story.test.ts` (26 tests) | No anchor snapshot existed yet, so the snapshot test failed. I then wrote `tests/fixtures/kafli03-anchors.json` (164 entries) and checked every word by hand. | GREEN |
| `tests/kafli03.world.test.ts` | The sampler timeline was replaced by the real one, and the sampler's assertions (20-frame shots, its rows) failed against it. They are rewritten as "the world's side" of the real timeline: every row's thaw, ice, arrows, press and walk; daylight presets; the room indoors. | GREEN |
| `tests/kafli03.thermal.test.ts` | The per-draw guard asserted on the sampler's shots. It now runs `expectPerDrawSafe` on every real 3D shot. | GREEN |
| `tests/kafli03.look.test.ts`, "the melting edge's ground (row 29)" | `PEBBLES` did not exist, and the edge's vertex colours (×1.15) left the wet ground below 0.55. | GREEN |

The story test covers:
- the anchor snapshot;
- that every caption, slam and burst fits its width;
- that every overlay and board glyph is in the embedded faces (GlyphTest gained "ppm", "≈", "−18" and "+");
- the odometer carry, and that each count completes on its word;
- that cues lead their words by 0–3 frames;
- the pause frames;
- `shots.json`;
- two-World crossfade per-draw safety.

**Gates:**

| Gate | Result |
|---|---|
| Full vitest suite | 39 files, 416 tests passed |
| pytest | 195 passed |
| `npx tsc --noEmit` and `-p tests` | Clean |
| `python3 tools/still_check.py out/k3t/*.jpg` | Exit 0: 31 stills, mean luma 0.17–0.55 |
| `tools/regress.sh` | All 11 stills byte-identical. `pgrep -f 'render_chunks\|remotion'` was empty first, and the outputs are kept in `out/regress/`. |
| `cmp` for the `src/shared/` change, a clean HEAD export against the live tree | Identical: Kafli02 frames 400 and 830 (the stamp), Kafli04, Kafli06 and Kafli07 frame 300, and Kafli05 frame 150 (its composition is 300 frames long). |
| Saturation measured on renders | Row 29's ground band S 0.20 (hue 223, not lime); row 1 S 0.20; row 2 S 0.06; Ok's crown stays grey. |

## Per-shot self-score

The stills are mid-shot frames at scale 0.5 in `natturufraedi/out/k3t/s_<frame>.jpg`, and the sheet is `out/k3t/sheet.jpg`. Each shot is one Skotlisti row.

| Shot | Row | Still | Self /10 | What would lift it |
|---|---|---|---|---|
| 1 | 1 | s_39 | 7 | The leader stands right of centre at about 30 % of the frame's height, and the line climbs toward us out of the fog. Because the lens sits near the line (the cards are front views), the line stacks almost into one column. A real diagonal would need side-view cards. |
| 2 | 2 | s_98 | 7 | The camera rises over bare rubble; the slam sits against the sky, with Langjökull white beyond. The snow patches have soft rims and read flat. Inked rims, or a boulder in the foreground for scale, would help. |
| 3 | 3 | s_173 | 7 | It is wide over the crown: the crater and its little lake, the gathering ring as a small detail, Langjökull in the distance. The lower half is flat grey rubble, so a higher crane or a tilt toward the crater would lift it. |
| 4 | 4 | s_244 | 7 | The two kids (stern) press the plaque on, with the ring of people behind. More of the ring's arc would sell "about a hundred". |
| 5 | 5 | s_282 | 7 | It ends the rise over the stone with bare rubble beyond. The plaque is small there. |
| 6 | 6 | s_351 | 7 | Close on the plaque's foot, and the ppm line lights before the 415 slam. |
| 7 | 7 | s_432 | 7 | The thick cap seen from the air, with creep arrows. From 4 km the arrows are small. |
| 8 | 8 | s_503 | 7 | The thaw, with the 2014 badge. |
| 9 | 9 | s_569 | 7 | The last grey patches and the crater lake, with the EKKI JÖKULL stamp. |
| 10 | 10 | s_622 | 7 | The map. Ok goes grey under the ping, with the OK tag. |
| 11 | 11 | s_720 | 7 | The glaciers fade one by one, with the 200 ÁR badge. |
| 12 | 12 | s_835 | 7.5 | Sóley with her tablet and the plaque's photo, with HVAÐ ÞÝÐIR 415? on its field. The lamp itself is out of frame; only its warm light is in. |
| 13 | 13 | s_947 | 7 | The sea of molecules, the MILLJÓN tag, and the odometer rolling toward 415. The lower third is empty until row 14's strip. |
| 14 | 14 | s_1081 | 7 | The counter back toward 280, with coal and oil popping in. |
| 15 | 15 | s_1168 | 7 | Past 415 and still ticking, with chimneys and cars and the 280 → 415 tag. |
| 16 | 16 | s_1226 | 7.5 | Kári (grin), low, pointing at the ceiling lamp. |
| 17 | 17 | s_1314 | 7 | The violet stream stops at the layer, and Kári's shock inset appears on "Nei, Kári". A bigger sun-to-layer gap would show more arrows in flight. |
| 18 | 18 | s_1425 | 7 | CO₂ drifts into a ring round the Earth. |
| 19 | 19 | s_1536 | 7 | Sunlight in; the Earth warms. |
| 20 | 20 | s_1668 | 7 | Heat waves out, some caught and re-emitted down. The wave tangle is busy at mid-shot. |
| 21 | 21 | s_1776 | 7 | Sóley's head out of the duvet, close. |
| 22 | 22 | s_1853 | 7 | The thermal view: she glows under the duvet, inside the camera's frame. |
| 23 | 23 | s_1986 | 7 | The split likeness board, with the arrows and both tags. |
| 24 | 24 | s_2127 | 7 | The Earth wrapped in both layers, just before they are yanked off. |
| 25 | 25 | s_2209 | 7 | FRYSTIKISTA!, the chest, and Kári shivering. |
| 26 | 26 | s_2271 | 7 | The −18 °C slam and sub, the thermometer, the odometer readout and the open chest. |
| 27 | 27 | s_2328 | 7 | Sóley (relief) snug under her duvet. |
| 28 | 28 | s_2378 | 7 | Sóley in her pile, and Kári with the next duvet. |
| 29 | 29 | s_2432 | 7 | The lens sits 6 m down the trickle, looking back up it: the ice lip with its drips fills the top third, and the water runs as an S from the bottom edge to the lip. The pebble ground is busy. |
| 30 | 30 | s_2496 | 7 | Down the plaque to the last sentence. |
| 31 | 31 | s_2578 | 7 | The words light up one by one, and the shot ends centred on "eitthvað". In the end close-up the caption sits over the plaque's lower lines ("ppm CO₂"). |

**Mean: 7.03.** No row is below 7.

Changes in the last look round (iteration 1, then the final set):
- Row 1 had its leader out of frame, because a 9:16 frame is only about 23° wide. The lens now sits 1 m off the line, 7 m above the leader.
- Row 29's camera was under the ground, which rises 0.7 m from the lip. It now sits at a height above the ground there, past the trickle's end.
- Row 2's glide is shorter (22 frames) and ends higher (95 m).
- Row 17 has a denser, thicker violet stream (one arrow every 3 frames, w 26, slower).
- Row 18's CO₂ molecules are larger (s 20).

## Skotlisti deviations

- **Row 12:** Sóley is `curious` instead of `whistle` (Rulings 17 and 22). This was already logged.
- **Row 1:**
  - The camera is up-slope of the line, because the hikers' cards are front views. This goes against review 3's down-slope note.
  - The line stacks near one column (see the score table).
- **Row 10:** the map carries an "OK" tag. The narrator names Ok in row 3.
- **Row 13:**
  - Three labels were added: a "MILLJÓN" tag, the "ppm" unit on the counter, and a "CO₂" tag. "ppm" is not narrated; it is the unit on the plaque's own line, "415 ppm CO₂", seen in row 6.
  - The ratio is illustrative: at 415, 12 of the 108 molecules are lit, not 415 in a million.
- **Row 17:** the board has a sun as the source of the violet arrows. The Skotlisti says "Engin önnur merki", and no label is added.
- **Row 18:** the "thin clear layer (unlabelled)" is drawn as a translucent ring made of the CO₂ molecules that drift in on "koltvíoxíð". It fills on "gróðurhúsalofttegund", which ties the layer to the gas.
- **Row 20:** a GRÓÐURHÚSAÁHRIF tag pops on its word, besides the caption's yellow word.
- **Row 22:** the thermal UI has no numbers. It has corner brackets, a blinking dot, a crosshair and a heat scale.
- **Row 26:** the thermometer starts at an unnarrated +15 °C (today's average with the duvet) before it plunges to −18.
- **Row 29:**
  - The trickle runs slightly uphill in the world: the ground rises about 0.2 m per metre away from the lip. On screen it reads as running away from the lip toward the lens.
  - The edge ground was lightened for the shot.
- **Shared code:**
  - Stamp has a `size` prop (default unchanged).
  - The pilot's Iceland coast moved into `src/shared/kit/iceland.ts`.

Both are proved by regress and the cmp check above.

## Concerns

- **Several 7s sit near the line.** On rows 2, 3, 5 and 31 the reviewer may well score below 7. The Ok landscapes (flat grey rubble, soft-rimmed snow patches) are the world's look from 3.1, so the camera can only do so much with them. In row 31 the end close-up has its caption over the plaque's lower lines.
- **Concurrency.** The brief says I am the only implementer, but another session worked in the same live tree during this task:
  - it committed `5cc7d4b`, `3bd13c9` and `9444e89` (Kafli 02 audio and STADA);
  - it rendered Kafli 02;
  - `9444e89` landed between my last status check and my commit.

  I added only my own paths, and my commit sits on top of it. The push was a fast-forward. Regress ran when no render was running and on the same content as the final commit.
