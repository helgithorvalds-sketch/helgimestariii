#!/usr/bin/env bash
# Render a composition in resumable chunks, then join them losslessly into <outdir>/picture.mp4.
#
# Usage: tools/render_chunks.sh <comp> <outdir> [chunk=300]
#
# - The frame count (TOTAL) is read from the composition itself (remotion compositions).
# - Chunk a..b renders with --frames=a-b into <outdir>/chunk-<a>.mp4 (--muted --codec h264 --crf 16).
#   It is written to chunk-<a>.part.mp4 and renamed only when the render succeeds, so a killed render never
#   leaves a file under the final name.
# - A chunk is skipped when its file exists and decodes to exactly b-a+1 frames (ffprobe -count_frames).
#   A missing, partial or corrupt chunk is rendered again. Safe to re-run after a restart: finished chunks stay.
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
  if [[ -f $file && $(frames "$file") == "$want" ]]; then
    echo "skip chunk-$a ($want frames ok)"
    continue
  fi
  echo "render chunk-$a (frames $a-$b)"
  part="$outdir/chunk-$a.part.mp4"
  rm -f "$part"
  npx remotion render src/index.ts "$comp" "$part" --frames="$a-$b" --muted --codec h264 --crf 16 --overwrite \
    "${flags[@]}"
  got=$(frames "$part")
  [[ $got == "$want" ]] || { echo "chunk-$a rendered $got frames, expected $want" >&2; exit 1; }
  mv -f "$part" "$file"
done

ffmpeg -v error -y -f concat -safe 0 -i "$list" -c copy "$outdir/picture.part.mp4"
got=$(frames "$outdir/picture.part.mp4")
[[ $got == "$total" ]] || { echo "picture.mp4 has $got frames, expected $total" >&2; exit 1; }
mv -f "$outdir/picture.part.mp4" "$outdir/picture.mp4"
echo "picture.mp4: $got frames = $comp TOTAL"
