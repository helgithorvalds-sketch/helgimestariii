# Task 1 report
Status: DONE_WITH_CONCERNS. Commit 1fb3906 "Náttúrufræði: verkefni byggt á Geysis-myndbandinu", pushed.
Geysir commit recorded in natturufraedi/README.md: b259498.

Implemented: natturufraedi/ copied from geysir-short (excl. mix.wav, voice mp3/align.json, final/); .gitignore; tools/still_check.py (Rec.709 mean_luma + CLI, exit 1 if <0.08 or >0.92); tests/test_still_check.py; MIT LICENSE-claude-animated-shorts.txt; eslint ignores line 8; bridge-stills.mjs default COMP=GeysirShort; mix.py manifest list now only natturufraedi's own manifest.
SFX: all 13 files mix.py references already existed in geysir-short's sfx folder (identical names in promo-video), so nothing needed copying; promo manifest/credits added no new entries for them (manifest has 13 assets, all credited). Promo-only SFX were intentionally not copied.

TDD: RED `python3 -m pytest tests/test_still_check.py -q` -> 3 failed (ModuleNotFoundError: still_check). GREEN -> 3 passed.
Verify: npm ci + tsc --noEmit OK; stills g_100/800/1500 luma 0.655/0.392(1500)/0.606(800), still_check exit 0; g_800 viewed = Geysir "BÚMM!" scene; pytest tests -q 3 passed.
Timing: bundle + 3 stills ~13 s total (frame 100 ~7.6 s, then 3.3 s, 0.5 s).
Baseline stills at natturufraedi/out/baseline/g_{100,800,1500}.jpg (gitignored, on disk).

Concerns / deviations:
- With gl "angle" WebGL fails here (no GPU). Needed gl "swangle". I added `process.env.REMOTION_GL || "angle"` to scripts/bridge-stills.mjs (beyond the COMP default change the brief allowed); run with REMOTION_GL=swangle. Also REMOTION_BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome. Documented in README. remotion.config.ts unchanged.
- Remotion warns "Automatic fallback to software WebGL deprecated" (harmless).

## Fix round 1
Removed the two committed .pyc files (`git rm -r --cached`), added `__pycache__/` to natturufraedi/.gitignore.
Commit 8cdd4b1 "Náttúrufræði: fjarlægja þýdd pyc-skrár úr útgáfu", pushed.
`python3 -m pytest tests/test_still_check.py -q` -> 3 passed. `git ls-files natturufraedi | grep -c pyc` -> 0.
