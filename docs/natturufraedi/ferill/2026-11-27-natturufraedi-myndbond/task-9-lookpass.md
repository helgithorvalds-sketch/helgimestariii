# Task 9a look pass: deferred list, consolidated

These were deferred from Tasks 6 and 7. The full context is in `task-7-review-1.md` (LOOK NICE-TO-HAVE) and in `progress.md`.

Every shot already scores **7/10 or higher** (Task 7, re-review round 2), so this pass polishes; it is not a rescue. Each item is a candidate. Triage each one as DO or SKIP, with a one-line reason.

**Prioritise by what a viewer sees most:**
- screen time;
- early in the film (the first 3 seconds decide whether a viewer stays);
- anything that recurs across several shots;
- anything that could read wrong, such as a face reading as cross or a shape reading as an eye.

Skip whatever is already fixed or no longer visible, and whatever costs a lot for a small gain.

| # | Shot(s) / row(s) | Item | Source |
|---|---|---|---|
| 1 | rows 10, 28, 30 (Sóley in the stofa, 3 shots) | Sóley's hair stroke reads as a cross brow. She should read curious and warm, not angry. | T6 Ruling 14, T7 review 1 |
| 2 | row 1 (hook, 0–3 s) | Wispier vertical steam. Make sure the hook's first frame is the strongest it can be. | T6 |
| 3 | rows 1, 2, 22, 23 (slongur) | Cooled lava patches grey-black. Greyer hose against the mustard trousers, so the hose doesn't merge with the men. | T6 |
| 4 | rows 3, 5, 9, 20 (night) | Night less magenta. Row 3: shade Helgafell, with a moonlit side and a darker base. | T6, T7 review 1 |
| 5 | rows 5a, 5b (the tear) | 5a: on the tear, push fov to about 30 so the curtain fills the upper third. Continuous fissure curtain plus varied plume heights. 5b: pull back 0.3 m to show the window frame, and put the fire reflection on the casement glass. | T6, T7 review 1 |
| 6 | row 6 (hofn), row 8 (lava toward harbour) | Row 6: hofn mast off-centre; fewer "dazed" faces. Row 8: fewer, more translucent steam columns. Houses in the lava path. | T6, T7 review 1 |
| 7 | row 11 (map) | Heimaey's dot touches the mainland coast. Show the sea gap: Heimaey is an island about 7 km offshore. | T7 review 1 + re-review |
| 8 | rows 12–14 (plates) | The Iceland halves on top read as plants. Add an ÍSLAND tag or lay the map in perspective. Keep the plate pills at least 40 px from the frame edge; NORÐUR-AMERÍKU- is about 10 px now. | T7 review 1 |
| 9 | row 9 (stakes board) | Clearer boat silhouette in the harbour icon. | T7 review 1 |
| 10 | row 20 (cooling board) | Clip the glow ellipse to the pool. | T7 review 1 |
| 11 | row 23 (6 MILLJÓNIR TONNA) | Enlarge the slam sub "≈ 2400 ÓLYMPÍULAUGAR". It is too small to read on a phone. | T7 review 1 |
| 12 | row 24 | Keep a few hot-front plumes from 2007 until front0 (≈2033); there is no waterline steam there now. Jitter the wisp spacing so it doesn't read as a row. | T7 re-review 2 |
| 13 | s_1925 (row 22) | A drifting ash flake sits on a splash and reads as an eye on a spiky creature. Draw the flakes behind the fx cards, or lighten them. | T7 re-review 2 |
| 14 | rows 27, 31 (idag) | Row 31: less haze, break up the toy-grid town (jitter, vary, fences), harbour in frame. The east side of the idag aerial is empty. | T6, T7 review 1 |
| 15 | stofa (rows 4, 10, 17, 18, 28, 30) | Armchair texture. | T6 |
| 16 | code nits | `world.ts` imports from `shared/kit/batch` twice. `cast.ts` has an empty `if (row === 24) {}` branch; write it as `row > 24`. | T7 re-review 2 |

## Out of scope

- Minor 12 (move Tag/Arrow/PenPic to shared/overlays) is deferred to Chapter 2.
- Do not change timing, words, cues or the mix. The picture must stay frame-for-frame in sync with `public/audio/kafli01-mix.wav`, so `TOTAL` stays 2674 and the shot boundaries don't move.
