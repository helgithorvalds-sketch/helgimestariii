#!/usr/bin/env bash
# Render a composition from the committed sources only: from a detached git worktree of HEAD. Remotion bundles src/
# again for every chunk, so a final render (hours on CPU) in the working tree would pick up whatever the next chapter's
# work has half-edited by then. This one renders exactly the commit it names.
#
# Usage: tools/render_frozen.sh <Comp> <outdir> [chunk=300]
#   e.g. (the controller, Recipe R): setsid nohup tools/render_frozen.sh KafliNN out/kafliNN > out/kafliNN/render.log 2>&1 &
#
# 1. Refuses (exit 2) when src/ has uncommitted changes, tracked or untracked: HEAD would not be what you see.
# 2. git worktree add --detach /tmp/render-<Comp>-<sha> HEAD, with node_modules symlinked from this tree (a worktree
#    left by a killed run is removed first).
# 3. nice -n 10 tools/render_chunks.sh <Comp> <outdir> [chunk] inside the worktree. <outdir> is made absolute in this
#    tree, so the chunks, render.json and picture.mp4 land where the mux and the QA read them, and a re-run resumes.
# 4. Writes <outdir>/render.sha (the commit rendered) and removes the worktree, which is also removed when the render
#    fails or is interrupted.
set -euo pipefail

usage="usage: render_frozen.sh <Comp> <outdir> [chunk=300]"
comp=${1:?$usage}
outdir=${2:?$usage}
chunk=${3:-300}

mkdir -p "$outdir"
outdir=$(cd "$outdir" && pwd)
cd "$(dirname "$0")/.."
here=$(pwd)

dirty=$(git status --porcelain -- src)
if [[ -n $dirty ]]; then
  printf 'render_frozen: src/ has uncommitted changes; commit them first (the render uses HEAD only):\n%s\n' "$dirty" >&2
  exit 2
fi
sha=$(git rev-parse HEAD)
prefix=$(git rev-parse --show-prefix)  # this project's folder in the repository
wt=/tmp/render-$comp-$sha

remove() { git worktree remove --force "$wt" 2> /dev/null || rm -rf "$wt"; git worktree prune; }
[[ ! -e $wt ]] || remove
git worktree add --detach "$wt" "$sha"
trap remove EXIT
trap 'exit 130' INT TERM
ln -s "$here/node_modules" "$wt/${prefix}node_modules"
echo "render_frozen: $comp at $sha, from $wt -> $outdir"

(cd "$wt/$prefix" && nice -n 10 bash tools/render_chunks.sh "$comp" "$outdir" "$chunk")
echo "$sha" > "$outdir/render.sha"
echo "render_frozen: $outdir/picture.mp4 is $comp at $sha"
