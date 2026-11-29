#!/usr/bin/env bash
# Render a composition in resumable chunks, then join them losslessly into <outdir>/picture.mp4.
#
# Usage: tools/render_chunks.sh <comp> <outdir> [chunk=300]
#
# - The frame count (TOTAL) is read from the composition itself (remotion compositions).
# - Chunk a..b renders with --frames=a-b into <outdir>/chunk-<a>.mp4 (--muted --codec h264 --crf 16).
#   It is written to chunk-<a>.part.mp4 and renamed only when the render succeeds, so a killed render never
#   leaves a file under the final name.
# - A chunk is skipped when its file exists, decodes to exactly b-a+1 frames (ffprobe -count_frames) and has no frame
#   that came out as a mosaic of one repeated tile (tools/tile_check.py). A missing, partial, corrupt or tiled chunk is
#   rendered again. Safe to re-run after a restart: finished chunks stay.
# - One browser tab (--concurrency=1): on CPU (swangle) two tabs were no faster (one 60-frame test: 260 s vs 254 s) and
#   about 1 frame in 11 of every 3D shot came out tiled (Kafli01, 235 frames); one tab rendered none.
# - To redo a part of the film after a change, delete those chunk files and re-run.
# - Joined with ffmpeg -f concat -c copy; picture.mp4 must decode to TOTAL frames or the script fails.
#
# Env (Ruling 5, CPU-only container): REMOTION_GL (default swangle), REMOTION_BROWSER (browser executable),
# REMOTION_TMP (bundle temp dir).
set -euo pipefail

usage="usage: render_chunks.sh <comp> <outdir> [chunk=300]"
comp=${1:?$usage}
outdir=${2:?$usage}
chunk=${3:-300}
[[ $chunk =~ ^[1-9][0-9]*$ ]] || { echo "chunk must be a positive integer: $chunk" >&2; exit 2; }

mkdir -p "$outdir"
outdir=$(cd "$outdir" && pwd)
cd "$(dirname "$0")/.."

if [[ -n ${REMOTION_TMP:-} ]]; then
  mkdir -p "$REMOTION_TMP"
  export TMPDIR=$REMOTION_TMP
fi
flags=(--gl="${REMOTION_GL:-swangle}")
if [[ -n ${REMOTION_BROWSER:-} ]]; then flags+=(--browser-executable="$REMOTION_BROWSER"); fi

frames() {
  ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of default=nw=1:nk=1 "$1" \
    2>/dev/null || true
}
# no frame of chunk file $1 (starting at film frame $2) is a repeated-tile mosaic
untiled() { python3 tools/tile_check.py "$1" "$2" > /dev/null; }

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

list="$outdir/concat.txt"
: > "$list"
for ((a = 0; a < total; a += chunk)); do
  b=$((a + chunk - 1 < total - 1 ? a + chunk - 1 : total - 1))
  want=$((b - a + 1))
  file="$outdir/chunk-$a.mp4"
  echo "file 'chunk-$a.mp4'" >> "$list"
  if [[ -f $file && $(frames "$file") == "$want" ]] && untiled "$file" "$a"; then
    echo "skip chunk-$a ($want frames ok)"
    continue
  fi
  echo "render chunk-$a (frames $a-$b)"
  part="$outdir/chunk-$a.part.mp4"
  rm -f "$part"
  # --timeout: on CPU (swangle) a full-res frame that builds a second world mid-crossfade can take well over Remotion's
  # 30 s default per frame (Kafli01 frame 315 did); the stills bridge allows 180 s
  npx remotion render src/index.ts "$comp" "$part" --frames="$a-$b" --muted --codec h264 --crf 16 --overwrite \
    --timeout=240000 --concurrency=1 "${flags[@]}"
  got=$(frames "$part")
  [[ $got == "$want" ]] || { echo "chunk-$a rendered $got frames, expected $want" >&2; exit 1; }
  if ! tiles=$(python3 tools/tile_check.py "$part" "$a"); then
    echo "$tiles" | tail -n 20 >&2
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
