#!/usr/bin/env bash
# Mux a chapter's picture with its final mix into the delivery file, exactly as final/kafli-01.mp4 was made (Task 9b).
#
# Usage: tools/mux_final.sh <picture.mp4> <mix.wav> <out.mp4>
#
# - Video: h264 (libx264, its default preset, medium: no -preset was passed for kafli-01.mp4), CRF 22, yuv420p; audio:
#   AAC 192k; +faststart (moov before mdat). yuv420p and faststart are for iPhone playback.
# - CRF 22, not the plan's 20: for Kafli 1, CRF 20 came to 57.8 MB, over the 50 MB limit; CRF 22 gave 43.0 MB with SSIM
#   0.9916 against the CRF-16 picture (CRF 20: 0.9932) and nothing visibly worse on the hardest frames.
# - Refuses a mix that is not the picture's length to the sample: a 48 kHz wav of exactly frames x 1600 samples (the
#   mix is git-ignored and made separately, so a stale one from an earlier cut must not be muxed without a word).
# - Writes <out>.part.mp4 first and fails, leaving no file at <out.mp4>, when the result is 50 MB (50,000,000 bytes) or
#   larger. MUX_MAX_BYTES overrides the limit (the smoke test uses it). The .part file is removed however the script
#   ends (a trap), so a failed ffmpeg never leaves one in final/.
set -euo pipefail

usage="usage: mux_final.sh <picture.mp4> <mix.wav> <out.mp4>"
pic=${1:?$usage}
mix=${2:?$usage}
out=${3:?$usage}
max=${MUX_MAX_BYTES:-50000000}
part="${out%.mp4}.part.mp4"

probe() { ffprobe -v error -select_streams "$1" -show_entries "stream=$2" -of default=nw=1:nk=1 "${@:3}"; }
frames=$(probe v:0 nb_read_frames -count_frames "$pic")
rate=$(probe a:0 sample_rate "$mix")
samples=$(probe a:0 duration_ts "$mix")
[[ $frames =~ ^[0-9]+$ && $samples =~ ^[0-9]+$ ]] || { echo "mux_final: cannot count the frames of $pic or the samples of $mix" >&2; exit 1; }
if [[ $rate != 48000 || $samples -ne $((frames * 1600)) ]]; then
  echo "mux_final: $mix has $samples samples at $rate Hz, but $pic has $frames frames: it needs $((frames * 1600)) at 48000 Hz" \
    "(frames x 1600). Mix this cut again, then mux." >&2
  exit 1
fi

trap 'rm -f "$part"' EXIT
rm -f "$part"
ffmpeg -v error -y -i "$pic" -i "$mix" -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 22 -pix_fmt yuv420p -c:a aac -b:a 192k \
  -movflags +faststart "$part"
size=$(stat -c %s "$part")
if ((size >= max)); then
  echo "mux_final: $out would be $size bytes, not under the limit of $max bytes" >&2
  exit 1
fi
mv -f "$part" "$out"
echo "$out: $size bytes"
