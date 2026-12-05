#!/usr/bin/env bash
# Render a composition in resumable chunks, then join them losslessly into <outdir>/picture.mp4.
#
# Usage: tools/render_chunks.sh <comp> <outdir> [chunk=300]
#
# - The frame count (TOTAL) is read from the composition itself (remotion compositions).
# - Chunk a..b renders with --frames=a-b into <outdir>/chunk-<a>.mp4 (--muted --codec h264 --crf 16).
#   It is written to chunk-<a>.part.mp4 and renamed only when the render succeeds, so a killed render never
#   leaves a file under the final name.
# - <outdir>/render.json records what the chunks there are rendered from: {comp, total, chunk, src_hash, flags},
#   src_hash being the sha256 over every file under src/ and public/ (except public/audio/), package-lock.json,
#   pipeline.json and remotion.config.ts (path and content, sorted), and flags the render's codec, crf, gl, concurrency
#   and timeout. When it does not match this run (a src edit, a re-voice, another composition, chunk size or flag),
#   the chunks there are stale: they are deleted and rendered again, except those named in KEEP (KEEP=chunk-0,chunk-300
#   re-uses those two, e.g. after a fix that cannot touch them). Then render.json is written for this run, so every
#   chunk in <outdir> afterwards was rendered from these sources.
# - One render per folder: the run holds <outdir>/.render.lock (flock) from start to end, and its children inherit
#   it, so a second render into the folder, or one started while a stopped render's processes linger, is refused
#   (exit 2) before it touches anything.
# - A chunk is skipped when its file exists, decodes to exactly b-a+1 frames (ffprobe -count_frames) and has no frame
#   that came out as a mosaic of one repeated tile (tools/tile_check.py). A missing, partial, corrupt or tiled chunk is
#   rendered again. Safe to re-run after a restart: finished chunks stay.
# - Before anything else it checks for ffprobe, ffmpeg, python3, flock (the folder lock) and numpy (the tile check), so
#   a missing tool fails at once (exit 2), not after a chunk has been rendered.
# - One browser tab (--concurrency=1): on CPU (swangle) two tabs were no faster (one 60-frame test: 260 s vs 254 s) and
#   about 1 frame in 11 of every 3D shot came out tiled (Kafli01, 235 frames); one tab rendered none.
# - To redo a part of the film after a change, re-run with KEEP naming the chunks the change cannot reach; the others
#   render again. (Deleting chunk files, as before, still re-renders exactly those when nothing else changed.)
# - Joined with ffmpeg -f concat -c copy; picture.mp4 must decode to TOTAL frames or the script fails.
#
# Env (Ruling 5, CPU-only container): REMOTION_GL (default swangle), REMOTION_BROWSER (browser executable; unset, not
# an executable file or another build than the README Toolchain's, it refuses with exit 2 before it renders anything:
# tools/browser_guard.sh, Ruling 30), REMOTION_TMP (bundle temp dir). RENDER_CHUNKS_TILE_CHECK: the tile checker to
# run instead of tools/tile_check.py (a test seam). KEEP: comma-separated chunk names to re-use although render.json
# does not match.
set -euo pipefail

usage="usage: render_chunks.sh <comp> <outdir> [chunk=300]"
comp=${1:?$usage}
outdir=${2:?$usage}
chunk=${3:-300}
[[ $chunk =~ ^[1-9][0-9]*$ ]] || { echo "chunk must be a positive integer: $chunk" >&2; exit 2; }
missing=()
for tool in ffprobe ffmpeg python3 flock; do command -v "$tool" > /dev/null || missing+=("$tool"); done
if ((${#missing[@]})); then echo "render_chunks: preflight: not found: ${missing[*]}" >&2; exit 2; fi
if ! why=$(python3 -c 'import numpy' 2>&1); then
  echo "render_chunks: preflight: python3 cannot import numpy (the tile check needs it): $(tail -n 1 <<< "$why")" >&2
  exit 2
fi
# the render env's browser (Ruling 30): refused (exit 2) before anything is rendered, as regress.sh and render_frozen.sh
# (after the tools' preflight, so a PATH without them is named as such and not as "dirname: command not found")
"$BASH" "$(dirname "${BASH_SOURCE[0]}")/browser_guard.sh" render_chunks || exit $?

mkdir -p "$outdir"
outdir=$(cd "$outdir" && pwd)
exec {lock}>> "$outdir/.render.lock"
if ! flock -n "$lock"; then
  echo "render_chunks: another render is writing into $outdir (it holds .render.lock there): stop it or wait for it" >&2
  exit 2
fi
cd "$(dirname "$0")/.."

if [[ -n ${REMOTION_TMP:-} ]]; then
  mkdir -p "$REMOTION_TMP"
  export TMPDIR=$REMOTION_TMP
fi
# every chunk is made with these (recorded in render.json)
codec=h264 crf=16 gl=${REMOTION_GL:-swangle} concurrency=1 timeout=240000
flags=(--gl="$gl")
if [[ -n ${REMOTION_BROWSER:-} ]]; then flags+=(--browser-executable="$REMOTION_BROWSER"); fi

frames() {
  ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of default=nw=1:nk=1 "$1" \
    2>/dev/null || true
}
# the tile check on chunk file $1 (first film frame $2): returns 0 when no frame is tiled and 1 when some are (listed on
# stderr). Any other exit is the checker failing (no python3 or numpy, ffmpeg cannot read the file ...): that is never
# taken for tiled frames; the run stops with the checker's code and leaves the file where it is.
if [[ -n ${RENDER_CHUNKS_TILE_CHECK:-} ]]; then checker=("$RENDER_CHUNKS_TILE_CHECK"); else checker=(python3 tools/tile_check.py); fi
tiles() {
  local out rc=0
  out=$("${checker[@]}" "$1" "$2" 2>&1) || rc=$?
  case $rc in
    0) return 0 ;;
    1) tail -n 20 <<< "$out" >&2; return 1 ;;
    *) tail -n 20 <<< "$out" >&2; echo "tile_check failed (exit $rc) on $(basename "$1")" >&2; exit "$rc" ;;
  esac
}

# remotion's warnings go to stderr: keep them out of the log unless the call fails, then show them and stop
err=$(mktemp)
trap 'rm -f "$err"' EXIT
if ! comps=$(npx remotion compositions src/index.ts "${flags[@]}" 2>"$err"); then
  tail -n 20 "$err" >&2
  echo "remotion compositions failed: cannot read the frame count of '$comp'" >&2
  exit 1
fi
total=$(awk -v c="$comp" '$1 == c { print $4 }' <<< "$comps")
[[ $total =~ ^[0-9]+$ ]] || { echo "no frame count for composition '$comp'" >&2; exit 1; }
echo "$comp: $total frames, chunks of $chunk -> $outdir"

# what the chunks are rendered from; stale chunks (another render.json) go unless KEEP names them
src_hash=$( { find src public -type f ! -path 'public/audio/*' -print0
  printf '%s\0' package-lock.json pipeline.json remotion.config.ts; } | LC_ALL=C sort -z | xargs -0 sha256sum | sha256sum | cut -d' ' -f1)
want=$(printf '{"comp": "%s", "total": %d, "chunk": %d, "src_hash": "%s", "flags": {"codec": "%s", "crf": %d, "gl": "%s", "concurrency": %d, "timeout": %d}}' \
  "$comp" "$total" "$chunk" "$src_hash" "$codec" "$crf" "$gl" "$concurrency" "$timeout")
if [[ ! -f $outdir/render.json || $(< "$outdir/render.json") != "$want" ]]; then
  echo "render.json does not match this run ($want): chunks not in KEEP=${KEEP:-} are rendered again"
  for f in "$outdir"/chunk-*.mp4; do
    [[ -e $f ]] || continue
    name=$(basename "$f" .mp4)
    if [[ ,${KEEP:-}, == *,"$name",* ]]; then echo "keep $name (KEEP)"; else rm -f "$f"; echo "stale $name: deleted"; fi
  done
  echo "$want" > "$outdir/render.json.part"
  mv -f "$outdir/render.json.part" "$outdir/render.json"
fi

list="$outdir/concat.txt"
: > "$list"
for ((a = 0; a < total; a += chunk)); do
  b=$((a + chunk - 1 < total - 1 ? a + chunk - 1 : total - 1))
  want=$((b - a + 1))
  file="$outdir/chunk-$a.mp4"
  echo "file 'chunk-$a.mp4'" >> "$list"
  if [[ -f $file && $(frames "$file") == "$want" ]] && tiles "$file" "$a"; then
    echo "skip chunk-$a ($want frames ok)"
    continue
  fi
  echo "render chunk-$a (frames $a-$b)"
  part="$outdir/chunk-$a.part.mp4"
  rm -f "$part"
  # --timeout: on CPU (swangle) a full-res frame that builds a second world mid-crossfade can take well over Remotion's
  # 30 s default per frame (Kafli01 frame 315 did); the stills bridge allows 180 s
  npx remotion render src/index.ts "$comp" "$part" --frames="$a-$b" --muted --codec "$codec" --crf "$crf" --overwrite \
    --timeout="$timeout" --concurrency="$concurrency" "${flags[@]}"
  got=$(frames "$part")
  [[ $got == "$want" ]] || { echo "chunk-$a rendered $got frames, expected $want" >&2; exit 1; }
  if ! tiles "$part" "$a"; then # (a checker failure has already stopped the run, keeping the .part)
    rm -f "$part"
    echo "chunk-$a came out with tiled frames (browser capture fault); re-run to render it again" >&2
    exit 1
  fi
  mv -f "$part" "$file"
done

ffmpeg -v error -y -f concat -safe 0 -i "$list" -c copy "$outdir/picture.part.mp4"
got=$(frames "$outdir/picture.part.mp4")
[[ $got == "$total" ]] || { echo "picture.mp4 has $got frames, expected $total" >&2; exit 1; }
mv -f "$outdir/picture.part.mp4" "$outdir/picture.mp4"
echo "picture.mp4: $got frames = $comp TOTAL"
