# Staða: where every chapter stands

The committed status board for the náttúrufræði shorts. Read it first; the skill `.claude/skills/natturufraedi-kafli`
explains the stages. Update it whenever a stage finishes or the user answers a gate, and commit it with that work.
The repo is the truth: if this file and `git log` disagree, fix this file.

**Last updated:** 2026-12-04

## Chapters

**Legend:**
- ✅ done (commit);
- 🔍 in review;
- 🔧 fix round running;
- ⏸ waiting on the user;
- ▶ next;
- — not started.

The stages are: B handrit · C rödd · D heimur (N.1) · E tímalína (N.2) · F hljóð (N.3) · G útgáfa (N.4).

| # | Topic | B | C | D | E | F | G |
|---|---|---|---|---|---|---|---|
| 01 | Ísland verður til (Heimaey 1973) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ `final/kafli-01.mp4` (a4fc25e) |
| 02 | Jöklar og ytri öfl (Skeiðarárhlaup 1996) | ✅ | ✅ take 3, pause `sér#1` +0.61 s | ✅ 4114c0e, 1f265c8 | ✅ ff2aad6 (3 look rounds; every shot ≥ 7) | ✅ 5cc7d4b, 9444e89 | ✅ `final/kafli-02.mp4` (picture ff2aad6; regress ff3cf9e) |
| 03 | Gróðurhúsaáhrif (Okjökull 2019) | ✅ | ✅ take 2, pause `sæng#1` +0.42 s | ✅ 54a849f, edbf06d | 🔧 10006f9: look round 2 of 3 queued after 04 (review 2 mean 7.06; rows 5, 9, 29 below 7, fixes tested) | — | — |
| 04 | Orka: jarðhiti og vatnsafl | ✅ | ✅ | ✅ 34ffe90, 227b7db | 🔧 78e932b: look round 1 of 3 running (mean 6.58; 16 rows below 7; `task-4.2-review-1.md`) | — | — |
| 05 | Rafmagn, segulmagn, norðurljós | ✅ | ✅ take 1, pause `sjái#0`, TOTAL 2958 (cap 3000) | ✅ 43ef3bb | ▶ | — | — |
| 06 | Efnin (Carbfix, Hellisheiði) | ✅ | ✅ | ✅ cab1502 | ▶ | — | — |
| 07 | Hafið og lífríki (pysjur, Vestmannaeyjar) | ✅ | ✅ take 4, pause `sig#0`, TOTAL 2947 (cap 3000) | ✅ aa73959, 24069f0 | ▶ | — | — |
| 08 | Ljóstillífun og líf á landi | ✅ | ✅ | ▶ | — | — | — |
| 09 | Líkaminn, kynþroski, erfðir | ✅ | ✅ take 4, pause `spil#1`, TOTAL 2778 (cap 3000); 31 shots | — | — | — | — |
| 10 | Sólkerfið, tunglið, árstíðir | ✅ | ✅ | — | — | — | — |

**Order of work** (the single implementer seat): timelines 06, 05 and 07 (03 and 04 in look rounds); worlds 08, 09 and
10; then their timelines. Fix rounds slot in as reviews return. Each chapter goes on to sound (a parallel lane,
Ruling 33), render and delivery as soon as its timeline passes.

## Open questions to the user

None right now.

- **Q1, decided 2026-12-04 (Ruling 29):** the length of chapters 05 and 07.
  - The user said "Finish this" without choosing, so the recorded default **A** applies. 05, 07 and 09 may run to
    TOTAL ≤ 3000 (about 100 s); every other chapter stays ≤ 2700.
  - 05 and 07 keep their whole content.
  - 09 gets back "eins og pabbi Kára" and its "Þannig að", and 07 its "Þannig að".
  - If the user later picks B instead, those three chapters are cut and re-voiced.

## Standing decisions (they bind every task)

- **The user's approvals.**
  - The pilot was approved with "Okeietta er gott gerðu öll hin myndböndin": make all the other videos the same
    way.
  - "Keep going."
  - On 2026-11-30, "go to the animations": gate (c) passed for 02, 03, 04, 06, 08 and 10 as recorded. A word they
    flag later costs one re-voiced line and re-timing.
  - On 2026-12-04, "Finish this": finish every chapter through delivery without stopping at gates. The voices of 05,
    07 and 09 are sent to the user when they are picked, and the work goes on.
- **The voice.** It is the user's own ElevenLabs voice, and mispronunciations are fixed by respelling. No human
  recordings.
- **Budget per chapter.** At most 5 voice takes (about 530 credits each) and 2 music generations (about 1.1k
  each). Within those caps, don't ask.
- **Gates.** A world (N.1) passes on readiness: no scene marked NO. A timeline (N.2) passes when every shot is ≥ 7/10
  against the pilot, with at most 3 look rounds. A fresh reviewer judges both, never the implementer.
- **Frozen.** The `evening` preset, `EVENING`, the FINISHED fingerprints, `geysir-short/` and Kafli 01's pixels
  (`tools/regress.sh`). Run regress on an idle machine.
- **Accepted deviations.**
  - Sóley is `curious` instead of `whistle` in some rows of 02, 03 and 05.
  - Ok's crown stays grey (real scree).
  - Kafli 06: the plant sits about 750 m off, row 1's cut is its own set, and row 8 is the backlit exception.
  - Kafli 07: Höfðavík sits on the pilot island's south bend, Stórhöfði is stylised, and `haf` is chapter-local.

## Carried items: the FIRST steps of each chapter's timeline task (E)

- **04:**
  - **Must:** Kári's sniff-tilt signs (`kafli04/cast.ts:87`).
  - **Optional:** a smoke pall; the lake a step darker.
  - Move the row-20 thermometer off the front wheel.
  - Window-side keys per room.
  - No crossfade from a smoke-dimmed shot into a clean one.
  - Frame the bike staging properly.
- **05:**
  - O4–O6 from `task-5.1-review-1.md`.
  - Row 6's zap needs a tighter lens.
  - Row 9's bolt needs fov 34–38 or a size floor.
- **06:**
  - The cellar is plum-black.
  - The alarm lamp is salmon, with a lavender sky glow.
  - The tablet's hand dots read as a face.
  - The trestles are off the lines.
  - The kitchen block box stands in front of a kid.
  - The hummock cap overhangs and reads pale, and the lava block reads violet-navy. Fix before row 28 renders.
  - The cut: its pits read as smudges, and the pore-water saturation needs tuning. Fix both before the cut renders.
  - The plume needs a fade-in and a fixed wind direction, set in Kafli 06.
  - One palette pass for the cool darks that render violet-navy.
- **07:**
  - Row 9's far car is hidden behind the parked car: move the lens about 1.5 m north, or move the lane.
  - Every YES WITH framing note in `task-7.1-review-1.md`, as amended in `task-7.1-review-2.md` (s_90, s_350,
    s_430, s_450).
  - `dim` values about 0.6–0.7 on rows 5 and 30, and about 0.4 on row 13.
  - The voice has no "spyr Sóley" / "segir Kári" tags (they pushed it over 3000): show the speaker in frame with a
    speaking expression on those two lines, the other kid listening.
  - The burrow lip reads as a pale grey pipe: give it the grass's tone.
  - Row 30: the shaded slope reads slate against the lime pilot island. Re-measure after `dim`.
  - Optional: Stórhöfði's basalt has a faint violet cast; move it toward neutral charcoal.
- **10:** the herbergi house needs a glow option on its lit window for the June night.
- **Every sound task (F):** a test that encodes the mix as `tools/mux_final.sh` does (AAC 192k) and checks its
  true peak ≤ −1.0 dBFS (Kafli 02's KRAKK overshot to +0.2 until it was lowered; `task-2.3-review-2.md` N1). Pick
  bed files from their loud part (Kafli 02's row 18–19 wind plays at −63.5 dBFS, N2; accepted).

## Where the details are

- **Plans and spec:**
  - `docs/superpowers/specs/2026-11-27-natturufraedi-myndbond-design.md`;
  - `docs/superpowers/plans/2026-11-27-natturufraedi-myndbond.md` (the pilot);
  - `docs/superpowers/plans/2026-11-29-natturufraedi-kaflar-2-10.md` (chapters 2–10: Global Constraints, Recipes
    W/T/S/R, and each chapter's parameters).
- **Process records** (briefs, reports, reviews, and the ledger with every ruling): `docs/natturufraedi/ferill/`,
  copied from the git-ignored `.superpowers/sdd/`. The per-scene framing notes for each timeline task are in
  `task-N.1-review-*.md` there.
- **Runbook:** `natturufraedi/README.md`. Where it gives numbers, the skill's are newer.
