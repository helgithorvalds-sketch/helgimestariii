# Task 0.1b fix round 1 (ledger Ruling 9)

Task 0.1b was Approved. Its review (ledger "Task 0.1b: review" line) listed minors that protect chapters 2–10. Fix these:

- **M1.** Add a test that runs `npx tsx tools/export_shots.ts Kafli01 <tmp>` (or builds the same JSON in-process through `src/kaflar/registry.ts`) and asserts the bytes equal `tests/fixtures/kafli01-shots.json`.
- **M2.** `tests/helpers/chapter.ts` `captionsFit`:
  - accept items `{text, size, sub?, subSize?, letterSpacing?}` and measure each slam's sub line at its real size (`subSize ?? size*0.28`, with 0.12em letter-spacing, as `Slam.tsx:13` renders it);
  - measure field captions at their ×1.15 render size (kafli01 `Overlays.tsx:35`);
  - allow `except` only when the chapter id is Kafli01 (Ruling 2), and throw if another chapter passes it;
  - prove it fails on a long compound in a slam sub line, such as `KYNÞROSKASKEIÐIÐ BYRJAR`.
- **M3.** Add a helper assertion that caption chunks never overlap (`c[k].b <= c[k+1].a`), and call it from kafli01's story test. Show that it fails for chunks built without `captionDefaults`.
- **M4.** `tools/render_frozen.sh`:
  - take `exec 9>>"$outdir/.frozen.lock"; flock -n 9` (refusing with a clear message) before writing `render.pid`, and hold it for the whole run;
  - add a test in which a second render_frozen into the same outdir, of another commit, is refused and leaves the first run's `render.pid` intact.
- **M6.** `anchorSnapshot` gets an optional `extra: Record<string, [word: string, nth: number]>`, for caption-level anchors (highlights, the pause and FIELD_Q's `af#0`). Kafli01's test passes its caption anchors through it, and the snapshot fixture is updated by adding entries only, with no existing row changing.
- **M7.** `mixkit.check_music_file` refuses (raises, naming the take) when the chosen take has no `sha256`, instead of hashing a file against itself.
- **M8.** Add `tests/tsconfig.json` (extends the root config and includes `src`, `tests/helpers` and `tests/*.ts`), pin `@types/node` as an exact devDependency, and fix `tests/kafli01.story.test.ts:50`. Then make `npx tsc --noEmit -p tests` pass, and add that command to the README's test list.
- **M9.** `anchorsMatchSnapshot` fails when the snapshot file is missing, unless `UPDATE_SNAPSHOTS=1` is set. In that case it writes the file and the test still fails, telling you to commit it.

Invariants:
- `tools/regress.sh` all identical;
- Kafli 1 mix sha `86e6763bc2302f3c`;
- `export_shots Kafli01` byte-identical to the fixture;
- no paid calls.

Each item gets RED-first evidence. Commit as "Prófanir og verkfæri: lagfæringar eftir yfirferð (0.1b)" and push.
