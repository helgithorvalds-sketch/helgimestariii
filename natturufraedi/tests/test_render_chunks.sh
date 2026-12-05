#!/usr/bin/env bash
# Test for tools/render_chunks.sh: renders GlyphTest (60 frames) in 30-frame chunks, then re-runs it to prove the
# resume path (valid chunks are skipped, nothing re-renders) and that a partial or corrupt chunk is re-rendered; that
# chunks rendered from other sources (render.json's src_hash) are never reused unless KEEP names them; and that a
# missing numpy or flock stops the run before anything is rendered; that an edited remotion.config.ts or other render flags
# count as other sources; and that a folder another render holds is refused. Phases 11-12 edit src/dev/GlyphTest.tsx
# and phase 14 remotion.config.ts (comments only); both are restored on exit.
# Run from natturufraedi/: bash tests/test_render_chunks.sh
# Needs the render env of Ruling 5 (REMOTION_BROWSER, REMOTION_TMP); the script itself passes --gl=swangle.
set -euo pipefail
cd "$(dirname "$0")/.."

tmp=$(mktemp -d)
glyph=src/dev/GlyphTest.tsx
cp -p "$glyph" "$tmp/GlyphTest.tsx.orig"
cp -p remotion.config.ts "$tmp/remotion.config.ts.orig"
trap 'cp -p "$tmp/GlyphTest.tsx.orig" "$glyph"; cp -p "$tmp/remotion.config.ts.orig" remotion.config.ts; rm -rf "$tmp"' EXIT
out="$tmp/glyph"
fail() { echo "FAIL: $*"; exit 1; }
run() { bash tools/render_chunks.sh GlyphTest "$out" "$@" 2>&1 | tee "$tmp/log" || fail "render_chunks.sh exited non-zero"; }
frames() { ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of default=nw=1:nk=1 "$1"; }
has() { grep -q -- "$1" "$tmp/log" || fail "expected '$1' in the output"; }
hasnt() { ! grep -q -- "$1" "$tmp/log" || fail "did not expect '$1' in the output"; }
sums() { md5sum "$out"/chunk-*.mp4; }
# a run expected to fail, with $1 as the tile checker (render_chunks.sh's RENDER_CHUNKS_TILE_CHECK seam)
run_fails() {
  local chk=$1; shift
  if RENDER_CHUNKS_TILE_CHECK="$chk" bash tools/render_chunks.sh GlyphTest "$out" "$@" > "$tmp/log" 2>&1; then cat "$tmp/log"; fail "render_chunks.sh exited 0"; fi
  cat "$tmp/log"
}
# fake checkers: one that calls every freshly rendered .part tiled (exit 1), one that crashes on a fresh .part only and
# one that always crashes (exit 3); finished chunks pass the first two
printf '#!/usr/bin/env bash\ncase "$1" in *.part.mp4) echo "tiled $2 0.10 (fake)"; exit 1;; *) exit 0;; esac\n' > "$tmp/tiled_part.sh"
printf '#!/usr/bin/env bash\ncase "$1" in *.part.mp4) echo "fake checker crashed" >&2; exit 3;; *) exit 0;; esac\n' > "$tmp/broken_part.sh"
printf '#!/usr/bin/env bash\necho "fake checker crashed" >&2\nexit 3\n' > "$tmp/broken.sh"
chmod +x "$tmp/tiled_part.sh" "$tmp/broken_part.sh" "$tmp/broken.sh"

echo "== 1. first run: 2 chunks + picture.mp4"
run 30
[ -f "$out/chunk-0.mp4" ] && [ -f "$out/chunk-30.mp4" ] || fail "missing chunk files"
[ "$(ls "$out"/chunk-*.mp4 | wc -l)" -eq 2 ] || fail "expected exactly 2 chunks"
[ "$(frames "$out/chunk-0.mp4")" -eq 30 ] || fail "chunk-0 is not 30 frames"
[ "$(frames "$out/chunk-30.mp4")" -eq 30 ] || fail "chunk-30 is not 30 frames"
[ "$(frames "$out/picture.mp4")" -eq 60 ] || fail "picture.mp4 is not 60 frames"
has "render chunk-0"
has "render chunk-30"
python3 - "$out/render.json" <<'PY' || fail "render.json is not {comp, total, chunk, src_hash, flags} for this run"
import json, re, sys
r = json.load(open(sys.argv[1]))
assert set(r) == {"comp", "total", "chunk", "src_hash", "flags"} and (r["comp"], r["total"], r["chunk"]) == ("GlyphTest", 60, 30), r
assert re.fullmatch(r"[0-9a-f]{64}", r["src_hash"]), r
assert r["flags"] == {"codec": "h264", "crf": 16, "gl": "swangle", "concurrency": 1, "timeout": 240000}, r
PY

echo "== 2. re-run: both chunks skipped, nothing rendered"
before=$(sums)
run 30
has "skip chunk-0"
has "skip chunk-30"
hasnt "render chunk"
[ "$(sums)" = "$before" ] || fail "a chunk file changed on the re-run"
[ "$(frames "$out/picture.mp4")" -eq 60 ] || fail "picture.mp4 is not 60 frames after the re-run"

echo "== 3. partial chunk (a valid mp4 with 10 of its 30 frames) is re-rendered"
ffmpeg -v error -y -i "$out/chunk-30.mp4" -frames:v 10 -c copy "$tmp/short.mp4"
mv "$tmp/short.mp4" "$out/chunk-30.mp4"
run 30
has "skip chunk-0"
has "render chunk-30"
[ "$(frames "$out/chunk-30.mp4")" -eq 30 ] || fail "chunk-30 was not restored to 30 frames"
[ "$(frames "$out/picture.mp4")" -eq 60 ] || fail "picture.mp4 is not 60 frames after the partial chunk"

echo "== 4. corrupt chunk (truncated mid-file, as after a killed render) is re-rendered"
head -c 4000 "$out/chunk-0.mp4" > "$tmp/cut.mp4"
mv "$tmp/cut.mp4" "$out/chunk-0.mp4"
run 30
has "render chunk-0"
has "skip chunk-30"
[ "$(frames "$out/chunk-0.mp4")" -eq 30 ] || fail "chunk-0 was not restored to 30 frames"
[ "$(frames "$out/picture.mp4")" -eq 60 ] || fail "picture.mp4 is not 60 frames after the corrupt chunk"
! ls "$out"/*.part.mp4 >/dev/null 2>&1 || fail "a .part file was left behind"

echo "== 5. after a kill mid-render (a stale chunk-30.part.mp4, no chunk-30.mp4) the chunk is rendered again, cleanly"
head -c 3000 /dev/urandom > "$out/chunk-30.part.mp4"
rm "$out/chunk-30.mp4"
run 30
has "skip chunk-0"
has "render chunk-30"
[ "$(frames "$out/chunk-30.mp4")" -eq 30 ] || fail "chunk-30 was not rendered to 30 frames"
! ls "$out"/*.part.mp4 >/dev/null 2>&1 || fail "the stale .part file was left behind"
[ "$(frames "$out/picture.mp4")" -eq 60 ] || fail "picture.mp4 is not 60 frames after the kill"

echo "== 6. a chunk whose frames came out as a mosaic of one repeated tile (Chrome capture fault) is rendered again"
ffmpeg -v error -y -i "$out/chunk-0.mp4" -filter_complex "[0:v]crop=780:380:0:620,split=2[a][b];[a][b]hstack=2,\
crop=1080:380:0:0,split=6[r1][r2][r3][r4][r5][r6];[r1][r2][r3][r4][r5][r6]vstack=6,crop=1080:1920:0:0" \
  -c:v libx264 -crf 16 "$tmp/tiled.mp4"
mv "$tmp/tiled.mp4" "$out/chunk-0.mp4"
[ "$(frames "$out/chunk-0.mp4")" -eq 30 ] || fail "the tiled stand-in is not 30 frames"
python3 tools/tile_check.py "$out/chunk-0.mp4" > /dev/null && fail "tile_check does not see the stand-in as tiled"
run 30
has "render chunk-0"
has "skip chunk-30"
python3 tools/tile_check.py "$out/chunk-0.mp4" > /dev/null || fail "chunk-0 is still tiled"

echo "== 7. a freshly rendered chunk that comes out tiled is deleted, never promoted, and the run fails"
rm "$out/chunk-30.mp4"
run_fails "$tmp/tiled_part.sh" 30
has "render chunk-30"
has "came out with tiled frames"
[ ! -e "$out/chunk-30.part.mp4" ] || fail "the tiled .part was kept"
[ ! -e "$out/chunk-30.mp4" ] || fail "a tiled chunk was promoted"

echo "== 8. a checker that crashes after a render stops the run: the .part is kept, not called tiled, not promoted"
run_fails "$tmp/broken_part.sh" 30
has "render chunk-30"
has "tile_check failed (exit 3)"
hasnt "came out with tiled frames"
[ -e "$out/chunk-30.part.mp4" ] || fail "the .part was deleted on a checker error"
[ ! -e "$out/chunk-30.mp4" ] || fail "a chunk was promoted without a check"

echo "== 9. a checker that crashes on a finished chunk stops the run before anything is rendered or deleted"
before=$(md5sum "$out/chunk-0.mp4")
run_fails "$tmp/broken.sh" 30
has "tile_check failed (exit 3)"
hasnt "render chunk"
[ "$(md5sum "$out/chunk-0.mp4")" = "$before" ] || fail "chunk-0 changed on a checker error"
run 30  # the real checker: chunk-30 is rendered, the stale .part cleared
has "skip chunk-0"
has "render chunk-30"
! ls "$out"/*.part.mp4 >/dev/null 2>&1 || fail "a .part file was left behind"

echo "== 10. a chunk size that does not divide the total: last chunk is the remainder"
out="$tmp/glyph45"
run 45
[ "$(frames "$out/chunk-0.mp4")" -eq 45 ] || fail "chunk-0 is not 45 frames"
[ "$(frames "$out/chunk-45.mp4")" -eq 15 ] || fail "chunk-45 is not the 15-frame remainder"
[ "$(frames "$out/picture.mp4")" -eq 60 ] || fail "picture.mp4 is not 60 frames"

echo "== 11. a file under src/ edited after a run: no chunk is reused (they were rendered from other sources)"
out="$tmp/glyph"
run 30  # chunks and render.json from the tree as it is
has "skip chunk-0"
has "skip chunk-30"
echo "// render_chunks test: an edit after the run" >> "$glyph"
run 30
has "render chunk-0"
has "render chunk-30"
hasnt "skip chunk"
[ "$(frames "$out/picture.mp4")" -eq 60 ] || fail "picture.mp4 is not 60 frames after the edit"

echo "== 12. another edit, with KEEP=chunk-0: only chunk-0 is reused"
echo "// render_chunks test: a second edit" >> "$glyph"
KEEP=chunk-0 run 30
has "skip chunk-0"
has "render chunk-30"
cp -p "$tmp/GlyphTest.tsx.orig" "$glyph"

echo "== 13. numpy missing (a python3 on PATH that cannot import it): the run fails before it renders anything"
mkdir -p "$tmp/nonumpy/mods"
echo "raise ImportError(\"No module named 'numpy' (test)\")" > "$tmp/nonumpy/mods/numpy.py"
printf '#!/usr/bin/env bash\nPYTHONPATH=%q exec %q "$@"\n' "$tmp/nonumpy/mods" "$(command -v python3)" > "$tmp/nonumpy/python3"
chmod +x "$tmp/nonumpy/python3"
rm "$out/chunk-0.mp4"  # the first chunk is due: without the preflight it would be rendered before the check fails
if PATH="$tmp/nonumpy:$PATH" bash tools/render_chunks.sh GlyphTest "$out" 30 > "$tmp/log" 2>&1; then cat "$tmp/log"; fail "exit 0 without numpy"; fi
cat "$tmp/log"
has "numpy"
hasnt "render chunk"
hasnt "frames, chunks of"
[ ! -e "$out/chunk-0.mp4" ] && [ ! -e "$out/chunk-0.part.mp4" ] || fail "something was rendered without numpy"

echo "== 13b. flock missing (a PATH with only ffprobe, ffmpeg and python3): the preflight names it, exit 2, nothing rendered"
mkdir -p "$tmp/noflock"
for t in ffprobe ffmpeg python3; do ln -s "$(command -v "$t")" "$tmp/noflock/$t"; done
rc=0
PATH="$tmp/noflock" "$BASH" tools/render_chunks.sh GlyphTest "$out" 30 > "$tmp/log" 2>&1 || rc=$?
cat "$tmp/log"
[ "$rc" -eq 2 ] || fail "exit $rc without flock, not 2"
has "preflight: not found: flock"
hasnt "render chunk"
[ ! -e "$out/chunk-0.mp4" ] && [ ! -e "$out/chunk-0.part.mp4" ] || fail "something was rendered without flock"

echo "== 14. an edited remotion.config.ts counts as other sources (KEEP=chunk-0: chunk-30 renders again)"
out="$tmp/glyph"
run 30  # chunk-0 again, after phase 13 removed it
echo "// render_chunks test: a config edit" >> remotion.config.ts
KEEP=chunk-0 run 30
has "render.json does not match"
has "skip chunk-0"
has "render chunk-30"
cp -p "$tmp/remotion.config.ts.orig" remotion.config.ts

echo "== 15. chunks made with other render flags (here crf 20 in render.json) are other sources too"
KEEP=chunk-0,chunk-30 run 30  # render.json for the restored config (the edit was a comment: same pixels)
sed -i 's/"crf": 16/"crf": 20/' "$out/render.json"
KEEP=chunk-0 run 30
has "render.json does not match"
has "render chunk-30"
grep -q '"crf": 16' "$out/render.json" || fail "render.json does not record this run's flags"

echo "== 16. a folder another render holds (its .render.lock) is refused at once, nothing touched"
before=$(sums)
flock -o "$out/.render.lock" sleep 30 &  # -o: only flock holds the lock, so killing it frees the folder
holder=$!
sleep 0.5
if bash tools/render_chunks.sh GlyphTest "$out" 30 > "$tmp/log" 2>&1; then cat "$tmp/log"; fail "exit 0 into a locked folder"; fi
cat "$tmp/log"
kill "$holder"
has "another render"
hasnt "render chunk"
hasnt "frames, chunks of"
[ "$(sums)" = "$before" ] || fail "a chunk changed in a locked folder"

echo "== 17. no browser: the browser guard refuses first (exit 2, saying why), renders nothing"
code=0; REMOTION_BROWSER=/nonexistent/chrome bash tools/render_chunks.sh GlyphTest "$tmp/nobrowser" 30 > "$tmp/log" 2>&1 || code=$?
cat "$tmp/log"
[ "$code" = 2 ] || fail "exit $code without a browser, not 2"
has "render_chunks: REMOTION_BROWSER"
hasnt "render chunk"
[ ! -e "$tmp/nobrowser" ] || [ -z "$(ls -A "$tmp/nobrowser")" ] || fail "the guard's refusal wrote into the folder"

echo "== 17b. if remotion cannot list the compositions (here: a browser that passes the guard's version check but"
echo "        cannot run), the script fails loudly, renders nothing"
fake="$tmp/fakebrowser/chrome"; mkdir -p "$(dirname "$fake")"
cat > "$fake" <<'FAKE'
#!/usr/bin/env bash
# answers the guard's version check as the README Toolchain's build; fails everything else (no real browser)
if [[ ${1:-} == --version ]]; then echo "Chrome for Testing 158.0.8127.36"; exit 0; fi
exit 1
FAKE
chmod +x "$fake"
if REMOTION_BROWSER="$fake" bash tools/render_chunks.sh GlyphTest "$tmp/fakebrowser-out" 30 > "$tmp/log" 2>&1; then fail "exit 0 with a browser that cannot run"; fi
has "remotion compositions failed"
hasnt "render chunk"

echo "PASS test_render_chunks"
