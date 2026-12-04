### Task 0.3: Daylight pack (shared, opt-in) — added after Kafli 02/03 world reviews

The daylight worlds have no simplification layer (`.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-3.1-review-1.md`,
"Daylight pattern"). The pilot simplifies with darkness; Geysir does it with DOF and smooth, saturated ground. Chapters
2–10 are mostly daylight, so this is a shared fix. Everything is opt-in: Kafli01 and Geysir never opt in, and
`tools/regress.sh` stays byte-identical.

**Files:** `src/shared/look/macro.ts`, `ink.ts`, `lights.ts`, `grade.ts` and `rig.ts`; `src/kaflar/kafli02/*` and
`kafli03/*` (opt in); `tests/daylight.test.ts`; this plan's Look rules.

- [ ] **Step 1: Write the failing tests.**
  - `withMacro({fade})` returns a material whose micro and macro contribution reaches the mean colour beyond `far`.
  - `InkPass` reads `inkFog` per frame. The default 0.3 leaves the current output unchanged.
  - For every daylight preset, fog colour equals the sky's horizon stop. Its luminance ≤ 0.8 and saturation ≥ 0.15.
  - Kafli 02/03 outdoor sampler shots have `cInf` 6–10, and aerials about 6.
  - The new daylight presets keep the key near-neutral (|r − b| ≤ 0.08), and shade is lifted to ≥ [0.40, 0.40, 0.48].
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement the pack.**
  1. **Ground detail fade.** Add `fade?: { micro: [near, far]; macro: [near, far] }` (for example 25 → 60 m and 600 m → 2 km). Distant ground becomes smooth tone.
  2. **Ink fog per light.** Add `LightPreset.inkFog?` (daylight about 0.85, mist 1.0), plus per-frame `fadeNear`/`fadeFar` via `scene.userData.ink`. The default stays 0.3.
  3. **Haze rule.**
     - Fog uses the horizon sky stop: a mid-saturated blue, never white.
     - Full fog only at the horizon, except in mist shots.
     - The haze band takes ≤ 10 % of the frame.
  4. **DOF by default outdoors.** Every non-aerial outdoor shot gets `cInf` 6–10 focused on its subject; aerials get a tilt-shift look with `cInf` about 6.
  5. **Daylight palette.**
     - A near-neutral key, with the warmth in the grade highlights.
     - Cool-grey and true-green albedos.
     - Lifted shade.
     - A per-shot low key (el 14–18) for aerials over flat land.
  6. **Opt-in and cleanup.** Opt Kafli 02 and 03 in. Kafli 03's row-1 mist wall is replaced by ink fog.
- [ ] **Step 4: Run the tests and regress.** Run all suites and `tools/regress.sh` (11 identical; keep the outputs).
  Re-render every `out/k2w/` and `out/k3w/` still and its sheet. Expected: PASS, and Geysir and Kafli01 byte-identical.
- [ ] **Step 5: Commit and push** ("Dagsbirtupakki: einföldun í dagsljósi (sameiginlegt, val)"). The task reviewer
  re-scores the Kafli 02 and 03 stills.

