# Task 7 review, round 1

- Reviewer: a fresh subagent.
- Package: `review-8150f85..0a06725.diff`.
- Verdict: **Needs fixes**, and a look round is needed.
- 17 of the 32 shots score below 7.

## Spec compliance ❌

1. **Row 26: crew and wake on the wrong boat.** `world.ts:227` passes `stage()` the default "flee" poses from `boatsAt(s.scene, t)`, while `poseFleet` (`:185`) poses the hull with `s.boats`/`t0` ("home").
   - At f=2197 the hull is at (346, −182), but the waving crew and both wakes are at (267, −145), about 88 m away.
   - So the boat sails in empty and without a wake.
2. **Rows 15–16: the rising kvika path intersects itself** (`boards.tsx:314`).
   - After the right edge reaches the bottom-right, `Q 540 ${head-70} ${col[0][0]} ${head}` curves diagonally back to the top-left before `Z`.
   - The fill cancels, so the kvika renders as a broken orange sliver with a diagonal edge (s_1263, s_1376).
3. **Brief Step 5 missed:** in row 6 (s_451) the "FLÝR" caption sits over the centre passenger's eyes.
4. Rows 2, 17, 19, 22, 23, 24 and 28 do not show what their Skotlisti row asks. These are covered under Look below.

### ⚠️ Not covered by any still (render one each in the fix round)

| Item | Frames |
|---|---|
| "01:55" clock badge | 319–347 |
| "FEB → JÚLÍ" badge | 1909–1947 |
| Kári's laughing inset | 1180–1211 |
| "1000 °C / SJÓÐANDI VATN: 100 °C" slam | 1627–1673 |
| STORKNAR! burst at full opacity | ~1770 |
| "VAX = KVIKA" tag | ~1400 |
| Photo fully alive and waving | ~300 |

## Important

| # | Location | Problem | Fix |
|---|---|---|---|
| I1 | `world.ts:227` | Row 26 boat poses are computed twice, with different arguments. | Compute `const boats = boatsAt(s.scene, t, s.boats, s.a / FPS)` once. Pass it to both `poseFleet` (make it accept poses) and `stage`. |
| I2 | `boards.tsx:314` | Self-intersecting Rift kvika path. | Draw the left edge bottom→top, then `Q 540 ${head-70} ${colR[0][0]} ${colR[0][1]}`, then the right edge top→bottom, then `Z`. The cap must join the two top points. |
| I3 | Row 6 | Caption covers a face. | See LOOK MUST-FIX 9. |

## Minor

1. **`cues.ts:105`:** the pause start is anchored to `kólnar.end − 1.0`. That breaks if a re-aligned take puts the silence in the gap instead of in "kólnar".
   - Fix: `p0 = p1 − FPS` (1726 either way today), and guard `j > 0` at `:107`.
   - The test re-derives the same `end − 1.0` formula, so it cannot catch this.
2. **`story.ts:146`:** the row-2 nozzle camera frames `hoseCrew(D22)` (row 22's front, from `:86`), but row 2 stages its crew at its own lava (0.98).
   - Fix: derive it from `stateOf(s2, s2.a).D`.
3. **`boards.tsx:268-269`:** the EVRASÍU tags pop at `names + 4`, 2 frames *after* "tveir". The rule is 0–3 frames before the word.
4. **The "ÞAÐ STORKNAR" caption shows "storknar" about 10 frames before it is spoken**, because chunking glues "Það" to the next word. This spoils the reveal.
   - Split it so STORKNAR appears on its own word.
5. **`boards.tsx:160/184`:** the P2 inner highlight is offset (−14, −18) and not clipped, so green spikes stick out past the inked north and west coasts (s_905, r_940).
   - Clip it to the coast path.
6. **`boards.tsx:396`:** the KVIKA tag stays on the grey rock from snap+4 until "grjóti", about 40 frames. Same as LOOK MUST-FIX 13.
7. **The row 16 lamp mapping has tags but no arrows**, although the Skotlisti asks for "örvar". Same as LOOK MUST-FIX 1.
8. **`newland.ts:45`:** the `areaOf` comment says it exists for "the test of the outline", but no test imports it.
9. **`story.ts:281`:** `camAt` silently falls back to shot 1's camera for any shot without keys.
   - Make it throw for 3D shots, or add a test that every 3D shot has CAMS.
10. **The shifted fixture does not assert** CAMS key frames, DOF, KICKS, or SHOTS' `frontCool` / `outline` / `gap`.
11. **`cast.ts:254`:** the breakwater-crest men use literal world coordinates. Derive them from the breakwater geometry in `build.ts`.
12. **`boards.tsx` is 400 lines.** Move the generic `Tag` / `Arrow` / `PenPic` into shared/overlays later.
13. **Nits:**
    - `stofa.ts:61`: `look: w.hug ? 1 : 1`.
    - `Overlays.tsx:35`: redundant `at` alias.

### Verdicts on the implementer's concerns

| Concern | Verdict |
|---|---|
| Unspoken board labels from the Skotlisti | OK; "LÉTTARI → RÍS" is better. |
| Row 10 "AF HVERJU?" | Accepted. |
| Row 22 weak | Agreed; must-fix. |
| Row 24 subtle | Agreed; must-fix. |
| Scaled new land | Accepted. |
| Row 5 wide, then window | Accepted. |
| `boards.tsx` at 400 lines | Minor 12. |

## Look: scores per shot

| shot | row | frame | /10 | weakest dimension | reads as |
|---|---|---|---|---|---|
| 1 | 1 | 50 | 6 | Characters: tiny men jammed at the left edge, steam reads as cumulus, empty dark bottom third. | Men hosing a glowing wall: mostly. No Eldfell. |
| 2 | 2 | 133 | 5 | Depth/light: the wall is a blurred brown cave; nozzle and impact unreadable. | Grinning fireman: yes. Sea slamming the lava: no. |
| 3 | 3 | 202 | 7 | Light: flat, unshaded Helgafell. | Yes. |
| 4 | 4 | 279 | 5 | Composition: photo figure ghosted and doubled; the card's own photo prop shows under the insert; Amma's face hidden. | "Comes alive" is muddy. |
| 5 | 5 | 360 | 7 | Composition: the fire is small on the horizon. | Yes. |
| 6 | 5 | 393 | 7 | Depth/ink: window frame not legible; the reflected fountain floats in the room. | Yes. |
| 7 | 6 | 451 | 6 | Composition: caption over a face; the boom crosses the frame. | Yes. |
| 8 | 7 | 540 | 6 | Light: no warm lamp key; the grey rope coil reads as a bowl or toilet. | Mostly. |
| 9 | 8 | 623 | 7 | Effects: stacked cotton-ball steam. | Yes. |
| 10 | 9 | 712 | 7.5 | Harbour icon muddy. | Yes. |
| 11 | 10 | 815 | 7 | Characters: the hair stroke reads as a cross brow. | Yes. |
| 12 | 11 | 905 | 7 | Ink: P2 spikes outside the coast; Heimaey sits on the coast, not offshore. | Yes. |
| 13 | 12 | 1012 | 7 | Iceland halves read as plants. | Yes. |
| 14 | 13 | 1107 | 7.5 | None. | Yes. |
| 15 | 14 | 1173 | 7 | Kári inset not in the still. | Yes. |
| 16 | 15 | 1263 | **4** | Broken kvika polygon. | **No.** |
| 17 | 16 | 1376 | 5.5 | Panel cut by the left edge; broken kvika; mapping tags unlinked. | Partly. |
| 18 | 17 | 1469 | 6 | No mime read; one fist out. | Mimed hose: **no**. |
| 19 | 18 | 1532 | 8 | None. | Yes. |
| 20 | 19 | 1618 | **4** | Inked circles read as balloons or stickers on an orange plane. | Glowing, bubbling front: **no**. |
| 21 | 20 | 1714 / 1740 | 7 | Glow ellipse muddy. | Yes. |
| 22 | 21 | 1797 | 6.5 | KVIKA tag under the grey rock. | Mostly. |
| 23 | 22 | 1892 | **4** | No men or hoses visible; Eldfell dominates. | **No.** |
| 24 | 23 | 1977 | **4.5** | Jets read as segmented white worms; no steam wall; no men; a stray blue slab. | **No.** |
| 25 | 24 | 2064 | 5 | Murky; bubbles read as string lights; puff steam. | Partly. |
| 26 | 25 | 2147 | 6.5 | The tongue reads as a grey hill. | Yes, via the ruler. |
| 27 | 26 | 2197 | 6 | Empty boat (the bug); tiny men; empty orange foreground. | Yes. |
| 28 | 27 | 2267 | 6.5 | Outline small; Eldfell a red blob; no old coastline. | Mostly. |
| 29 | 28 | 2362 | 6.5 | Nobody looks down. | "The land under you": **no**. |
| 30 | 29 | 2470 | 6.5 | The "wall shelters the harbour" geometry isn't shown. | Mostly. |
| 31 | 30 | 2561 | 7.5 | Sóley's brow stroke. | Yes. |
| 32 | 31 | 2635 | 7 | Haze; toy-grid town; harbour barely in frame. | Yes. |

### Caption checks

- The Icelandic glyphs render correctly, and there are no stray quote marks.
- "UM TVO SENTÍMETRA" at its pop-in spans about 4–1076 px. It is not clipped, which is within Ruling 7.
- The only face covered by a caption is in s_451.
- The NORÐUR-AMERÍKU- pill is about 10 px from the left edge.
- The s_1376 panel is cut by the frame.
- The "≈ 2400 ÓLYMPÍULAUGAR" sub is small.

## LOOK MUST-FIX (in priority order)

1. **Rows 15–16:**
   - Fix the Rift path (I2) so the kvika is one solid glowing column with a domed head.
   - In row 16, keep the shrunken panel at least 40 px inside the frame (dx ≈ −200, not −236).
   - Add two short arrows: VAX = KVIKA → a wax blob, and VÖKVINN = BERGIÐ Í KRING → the lamp liquid.
2. **Row 19:**
   - Reframe side-on to the front's face: lens about 6 m up and 25–30 m out, looking across the wall, not down onto its top.
   - Show dark crust plates with glowing cracks.
   - Draw the bubbles as emissive swellings on the face, with no hard ink ring and a darker crust rim, plus a few bursting spatter bits.
3. **Row 22:**
   - Camera low on the breakwater beside the pump ship, looking at the front.
   - 4–6 men on the lava crest, 15–30 m away, at readable size.
   - 2–3 fat hose lines from the ship's deck across the water and up the lava face, with steam where their jets land.
   - Narrow the fov so Eldfell is only the top edge.
4. **Row 23:**
   - Draw each wide-shot jet as one continuous tapered stroke (N ≥ 20 overlapping cards, or a ribbon), so there are no ribs.
   - Pull the camera higher and further back so 20–30 small men line the foot of the wall.
   - Make the steam a continuous translucent wall rising along the hit line.
   - Remove or identify the blue slab at the right edge.
5. **Row 2:**
   - Drop the wall blur (cInf 9 → about 3, focus on the hit point) so the glowing cracked face reads.
   - Put the nozzle and both hands in the lower third, with the jet travelling into the wall mid-frame, not arcing out of frame.
   - Add a white steam burst at the impact.
6. **Row 24:**
   - Lens about 10 m above the water and 60–80 m off the front, so the dark cooled face fills the middle third.
   - Bright, cracked, bulging kvika lobes above and behind its top edge.
   - Drop the bubble cards that read as string lights.
   - Thin white wisps for steam.
7. **Row 26:**
   - Fix the boat bug (I1): the crew waves aboard and the boat has a wake.
   - Lower the camera and move it closer, so the cheering men are 2–3× larger in the lower-middle third and the boat passing the mouth is mid-frame.
   - Tilt up to cut the empty orange crest.
8. **Row 4 photo:**
   - Hide `drawAmma`'s own photo prop once the insert is up (`stofa.ts:58`; it shows as a "cart with two black circles" in s_279).
   - Cut or wipe from sepia to colour instead of the 25 % alpha blend, which ghosts and doubles the girl.
   - Frame Amma's smiling eyes above the photo's top edge.
9. **Row 6:**
   - Raise the lens about 1 m and tilt down, or move that passenger, so the heads sit at y 1100–1300, above the caption at 1390.
   - Move the boom out of the frame centre.
10. **Row 1 (the hook):**
    - Lens closer and lower (fov ~40), with 4–6 hose men at readable size in the lower-middle third, none cut by the edge.
    - Ground at most 1/4 of the frame; the glowing wall into the top third; Eldfell's erupting crater on the skyline.
    - See-through vertical steam columns at each impact instead of cumulus.
11. **Row 7:**
    - A visible warm key from the swinging lamp on her face: warm side light, cool purple fill.
    - Seat her on a crate or a net heap, or raise the lens, so the rope coil no longer reads as a bowl.
    - Make the blanket read as a blanket: a hood edge over her head, and fringe.
12. **Row 17:**
    - A two-handed nozzle grip at chest height, with a recoil lean.
    - A dashed "imaginary jet" arc, or "PSSSS!" lettering, from his hands.
    - Frame his whole pose.
13. **Row 21:** hide the KVIKA tag when the pool turns grey (snap+4). GRJÓT pops on "grjóti" as now.
14. **Row 28:**
    - Tilt both kids' heads 15–20° toward the floor, with pupils at the bottom of the eye.
    - Bend Kári forward, looking at his feet.
    - Raise the lens slightly.
15. **Row 25:**
    - Make the tongue a charcoal crust with dull-orange cracks at its front and steam at the waterline.
    - Reframe so the tongue tip, the 100 m ruler and the harbour mouth sit in the centre third.
16. **Row 27:**
    - Draw the old coastline as a dashed white line, so the new land is the area beyond it.
    - Make the outlined area the centred, larger subject.
    - Reduce the haze.
17. **Row 29:**
    - Frame across the wall: breakers exploding on it in the foreground, its crest mid-frame.
    - Behind it, a flat, lighter, calm harbour with no whitecaps and no rain over it.

## LOOK NICE-TO-HAVE (deferred to Task 9's look pass)

- Row 3: shade Helgafell.
- Row 5a: on the tear, fov about 30.
- Row 5b: pull back 0.3 m; put the reflection on the casement glass.
- Row 8: fewer, more translucent steam columns.
- Row 9: a clearer boat icon.
- Rows 10, 28, 30: Sóley's hair stroke still reads as a cross brow.
- Row 11: clip P2 (fixed by Minor 5); show a sea gap between Heimaey and the coast.
- Rows 12–14:
  - The Iceland halves read as plants; add an ÍSLAND tag or put the map in perspective.
  - Keep the plate pills at least 40 px from the edge.
- Row 20: clip the glow ellipse to the pool.
- Row 23: enlarge the slam sub.
- Row 31: less haze, break up the toy grid, harbour in frame.
