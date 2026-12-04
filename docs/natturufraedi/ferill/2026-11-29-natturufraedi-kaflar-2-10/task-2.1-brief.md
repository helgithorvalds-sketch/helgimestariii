### Task 2.1: Kafli 02 world (Recipe W)
- **New sets:**
  - `hlaup`: brown flood with tumbling icebergs, black sandur, a steel Ring Road bridge that breaks away;
  - `jokull`: Vatnajökull aerial, plus a cutaway under the ice with a subglacial eruption and the lifting ice shelf;
  - `bill`: today; Kári and Sóley belted in a car's back seat, the sandur passing outside;
  - `berg`: a cliff close-up with a crack, freezing water, frost creep, flakes spalling;
  - `skafl`: a red bárujárnshús in drifting snow, with a lee-side drift; uses the shared `barujarnshus`;
  - `sandur`: today's sandur and road, with a camera descent into a sediment-layer cutaway.
- **Lights:**
  - day for `hlaup`/`sandur`/`jokull`;
  - overcast-winter for `skafl` (new preset);
  - interior car daylight for `bill`.
- **Cast:** Kári (`grin`, `shock`, `whistle`) and Sóley (`whistle`, `smile`), both belted.
- **Look note:** the flood must read as heavy and fast: foam, debris, ice chunks rolling, spray at the bridge.
- **Shared kit (spec §7.5):** black sand and the glacier tongue go in `src/shared/kit/` (`sandur.ts`, `jokull.ts`)
  as they are first built; chapters 3 and 4 reuse them.


---

## Recipe W (from the plan's "## Chapter recipe"), which this task follows
### Recipe W: world, sets, cast, lights (task N.1)

**Files:**
- Create `src/kaflar/kafliNN/{KafliNN.tsx, world.ts, build.ts, cast.ts, story.ts}`, plus a `geo.ts` when the world
  has a layout contract.
  - `KafliNN.tsx` is a `ChapterFilm` wrapper; `world.ts` lights through `applyLook`.
  - Register the chapter in `src/kaflar/registry.ts`.
- Create reusable sets in `src/shared/sets/<set>.ts` as `build<Set>(opts): THREE.Group` with option objects
  (season, time of day, props), never edits for a later chapter.
- Modify `src/Root.tsx` to register `KafliNN`.
- New light presets go in `shared/look/lights.ts` and `grade.ts` (opt-in), with a test.
- Test: `tests/kafliNN.world.test.ts`.

**Interfaces:**
- Produces `World.update(id, f, cam, scene)` (the pilot's contract) and the chapter's scene ids from its Skotlisti.
- Until N.2, `story.ts` is a sampler: one 20-frame shot per 3D scene, with its light.

- [ ] **Step 1: Write the failing test.**
  - Sampler `SHOTS` are contiguous from 0 to `TOTAL`.
  - Every 3D scene id in the chapter's Skotlisti appears in `SHOTS`, and `is3D` is true for it.
  - Every new set builder is deterministic for a fixed seed.
- [ ] **Step 2: Run it.** Run `npx vitest run tests/kafliNN.world.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the sets, world, cast use and lights from the chapter's parameters. Follow the Skotlisti
  ("Á skjá" and "Persóna – tilfinning") of `handrit/kafli-NN.md`.
- [ ] **Step 4: Run the tests and the typecheck.** Run `npx vitest run && npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5: Render the stills and run the regression check.**
  - Render one still per scene at scale 0.5 into `out/kNNw/` and make a sheet with `scripts/sbs_sheet.py`.
  - Run `python3 tools/still_check.py out/kNNw/*.jpg`. Expected: exit 0.
  - Run `tools/regress.sh`. Expected: all byte-identical.
- [ ] **Step 6: Commit and push** ("Kafli NN: heimur, persónur og ljós"). The task reviewer scores the stills /10
  per scene.


## Controller additions (ledger) — part of this task

- **Light rig, first reuse (0.1b review M5).** `kafli01/world.ts:211-223` maps the light preset onto the hemisphere and sun: colour, intensity, shadow bias and normalBias. `kafli01/world.ts:131-145` (`shotSun`) holds a camera-relative sun per shot. Move both into `src/shared/look/rig.ts` as exported functions, and have kafli01 import them. Do not copy them. `tools/regress.sh` must stay byte-identical for Kafli01 and GeysirShort.
- **Shared base from 0.1b.** Build on it:
  - `KafliNN.tsx` is a `ChapterFilm` wrapper (`src/shared/film.tsx`);
  - `world.ts` lights through `applyLook` (`src/shared/look/rig.ts`);
  - cameras use `src/shared/camera.ts`;
  - texture and material cache keys go through `key("k2", name)` (`src/shared/kit/batch.ts`);
  - register `Kafli02` in `src/kaflar/registry.ts` and `src/Root.tsx`.
- **Look references (Ruling 3).** The pilot is the bar:
  - `natturufraedi/tests/fixtures/regress/Kafli01/*.jpg` (8 stills of the approved Chapter 1);
  - `natturufraedi/tests/fixtures/regress/GeysirShort/*.jpg`;
  - the user's reference sheet, `docs/natturufraedi/look-reference.webp` (the Geysir short the user loved).
  The look is: 2D bean-head character cards in an inked, painted 3D world, warm grade, bloom on emissives, depth, and emotion on faces.
- **Script.** Read `natturufraedi/handrit/kafli-02.md`. It was trimmed in Task 0.2, so the Skotlisti is current. `src/kaflar/kafli02/words.json` exists, but this task does not use it; the sampler is word-independent.
- **The words "phone-readable".** Every scene must read at iPhone size. The flood must feel heavy and fast.
