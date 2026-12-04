### Task 6: Heimaey world, Icelandic kit and the recurring cast

*May start after Task 2; does not need the voice.*

**Files:**
- Create: `natturufraedi/src/shared/kit/houses.ts`:
  `barujarnshus(o: HouseOpts): THREE.Group`, with
  `type HouseOpts = { w: number; d: number; h: number; wall: string; roof: string; trim?: string; seed: number }`.
  A corrugated-iron house with a gable roof, windows, door step and chimney. Wall colours from red/blue/yellow/white,
  red or green roofs.
- Create: `natturufraedi/src/shared/cast/recurring.ts`:
  - `drawSoley(pen: Pen, expr: Expr)`: 12, lopapeysa, curious;
  - `drawKari(pen: Pen, expr: Expr)`: 12, beanie, joker;
  - `drawAmma(pen: Pen, expr: Expr, age: "ung" | "gomul")`: 12 in 1973 (anorak, húfa), or a grandmother today.
  - `Pen` and `Expr` come from `shared/look/toon.ts`.
- Modify: `natturufraedi/src/shared/look/lights.ts` and `grade.ts`: add light presets and grades
  - `"night"`: cool blue moonlight, sky `#0d1b3d` → `#2a3f73`
  - `"eruption"`: the night preset plus an orange key from the fissure (`#ff7a2a`, HDR emissive kvika, so bloom catches it)
  - Extend `type Light` to `"day" | "golden" | "night" | "eruption"`.
- Create: `natturufraedi/src/kaflar/kafli01/{build.ts,world.ts,cast.ts,story.ts}`.
  - `story.ts` holds, for now, only a scene sampler: one 20-frame shot per scene in Task 3's scene set, with the
    scene's light.
  - The world contains:
    - Heimaey town (≥ 40 bárujárnshús on a street grid);
    - the harbour with a breakwater and ≥ 6 fishing boats;
    - Heimaklettur, Helgafell;
    - a fissure east of town with fire fountains;
    - a parametric lava front `lavaFront(t: number): number` (metres from the harbour mouth), with steam where the hoses hit it;
    - ash on roofs in the `nott` / `hraun` scenes;
    - today's green Eldfell in `idag`;
    - Amma's living room in `stofa`.
- Create: `natturufraedi/src/kaflar/kafli01/Kafli01.tsx` and register `Kafli01` in `src/Root.tsx`
  (1080×1920, 30 fps, `durationInFrames = TOTAL`).

**Interfaces:**
- Produces: `World.update(id: number, f: number, cam, scene)`, the same contract as the Geysir `World`.
- Produces: scene ids for Task 7: `"stofa" | "nott" | "hofn" | "hraun" | "slongur" | "idag" | "bord"`.
- Produces: `lavaFront(t)` and `fissure(t)` (fountain height), exported from `kafli01/story.ts`, for Task 7 to drive.

- [ ] **Step 1: Write the failing test** `tests/kafli01.sampler.test.ts`.
  Every scene id except `bord` appears in the sampler's `SHOTS`; `is3D` is true for them; `SHOTS` are contiguous
  from 0 to `TOTAL`.
- [ ] **Step 2: Run the test to verify it fails.** Expected: FAIL.
- [ ] **Step 3: Implement** the kit, the cast, the lights, the world and the sampler.
- [ ] **Step 4: Run the tests and the typecheck.** Run `npx vitest run && npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5: Render the sampler and check the look.**
  - Render one still per scene (`COMP=Kafli01`), then run `still_check.py`. Expected: exit 0.
  - Dispatch a fresh reviewer agent with the stills and the Geysir baseline stills. It scores colour, light, ink,
    characters, depth and composition out of 10 and lists numbered must-fix items with scene names.
  - Fix every must-fix and re-render. Stop when no must-fix remains or after 3 rounds; report scores to the user
    with the pilot.
- [ ] **Step 6: Commit and push** ("Heimaey: heimur, persónur og ljós").

