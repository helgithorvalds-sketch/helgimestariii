#!/usr/bin/env bash
# Render a composition from the committed sources only: from a detached git worktree of HEAD. Remotion bundles src/
# again for every chunk, so a final render (hours on CPU) in the working tree would pick up whatever the next chapter's
# work has half-edited by then. This one renders exactly the commit it names.
#
# Usage: tools/render_frozen.sh <Comp> <outdir> [chunk=300]     (KEEP=chunk-0,... passes through to render_chunks.sh)
#   e.g. (the controller, Recipe R): setsid nohup tools/render_frozen.sh KafliNN out/kafliNN > out/kafliNN/render.log 2>&1 &
#   and to stop it: kill $(cat out/kafliNN/render.pid)
#
# 1. Refuses (exit 2), before it touches anything:
#    - when REMOTION_BROWSER, the render env's browser, is unset, not an executable file, or another build than the
#      README Toolchain's (its --version; Ruling 30, 0.2b review M5: Remotion would pick another browser, and the film
#      would differ from the stills and references made with this one);
#    - when the render's sources have uncommitted changes, tracked or untracked: src/, public/ (but public/audio/),
#      package-lock.json, pipeline.json and remotion.config.ts, the files render_chunks.sh hashes, and the render tools
#      the worktree runs, tools/render_chunks.sh and tools/tile_check.py (an edit to them here would not be used);
#    - when another frozen render holds <outdir> (its .frozen.lock, taken here and held to the end of the run, so a
#      second one never writes render.pid or touches the folder, whatever commit or composition it renders), when
#      another render holds it (render_chunks.sh's .render.lock), or one is rendering this commit of <Comp>.
# 2. Writes its own PID to <outdir>/render.pid (removed when it exits), removes a stale <outdir>/render.sha, prunes the
#    worktrees git still lists but /tmp no longer has, then git worktree add --detach /tmp/render-<Comp>-<sha> HEAD,
#    with node_modules symlinked from this tree.
# 3. Runs nice -n 10 tools/render_chunks.sh <Comp> <outdir> [chunk] inside the worktree, in the background as a process
#    group of its own, and waits for it. <outdir> is made absolute in this tree, so the chunks, render.json and
#    picture.mp4 land where the mux and the QA read them, and a re-run resumes.
# 4. Writes <outdir>/render.sha (the commit rendered) and removes the worktree.
# INT or TERM (kill $(cat <outdir>/render.pid)) stops it at once: the render's process group and every process under it
# (the browser runs in a session of its own) get TERM, then KILL after 10 s; the worktree is removed and pruned; it
# exits 130, with no render.sha and no render.pid.
set -euo pipefail

usage="usage: render_frozen.sh <Comp> <outdir> [chunk=300]"
comp=${1:?$usage}
outdir=${2:?$usage}
chunk=${3:-300}

browser=${REMOTION_BROWSER:-}
if [[ ! -f $browser || ! -x $browser ]]; then
  echo "render_frozen: REMOTION_BROWSER (${browser:-unset}) is not an executable file. Set the render env first" \
    "(README, Toolchain): with another browser the film would not match its stills." >&2
  exit 2
fi
build="Chrome for Testing 158.0.8127.36"  # the README Toolchain's browser, Playwright's Chromium build 1243
if ! "$browser" --version 2> /dev/null | grep -qF "$build"; then
  echo "render_frozen: REMOTION_BROWSER ($browser) is not $build (it says: $("$browser" --version 2> /dev/null | head -1))." \
    "Set the render env first (README, Toolchain): with another build the film would not match its stills." >&2
  exit 2
fi
mkdir -p "$outdir"
outdir=$(cd "$outdir" && pwd)
cd "$(dirname "$0")/.."
here=$(pwd)

dirty=$(git status --porcelain --untracked-files=all -- \
  src public ':(exclude)public/audio' package-lock.json pipeline.json remotion.config.ts tools/render_chunks.sh tools/tile_check.py)
if [[ -n $dirty ]]; then
  printf 'render_frozen: the sources have uncommitted changes; commit them first (the render uses HEAD only):\n%s\n' \
    "$dirty" >&2
  exit 2
fi
exec 9>> "$outdir/.frozen.lock"  # held by this script and the render under it (inherited) until the run ends
if ! flock -n 9; then
  echo "render_frozen: another frozen render is running into $outdir (it holds .frozen.lock there; its PID is in render.pid)" >&2
  exit 2
fi
if ! flock -n "$outdir/.render.lock" true; then
  echo "render_frozen: another render is writing into $outdir (it holds .render.lock there)" >&2
  exit 2
fi
sha=$(git rev-parse HEAD)
prefix=$(git rev-parse --show-prefix)  # this project's folder in the repository
wt=/tmp/render-$comp-$sha
exec 8>> "$wt.lock"  # held by this script and the render under it (inherited), so a second one never takes the worktree
if ! flock -n 8; then
  echo "render_frozen: $comp at $sha is being rendered already (it holds $wt.lock)" >&2
  exit 2
fi

remove() { git worktree remove --force "$wt" 2> /dev/null || rm -rf "$wt"; git worktree prune; }
pidfile=$outdir/render.pid
finish() {  # on every exit from here: the worktree goes, and render.pid while it is still this run's
  remove
  [[ $(cat "$pidfile" 2> /dev/null) != "$$" ]] || rm -f "$pidfile"
}
trap finish EXIT
echo $$ > "$pidfile"
rm -f "$outdir/render.sha"
git worktree prune
[[ ! -e $wt ]] || remove

job=
descendants() {  # every process under pid $1, children first found
  local kid
  for kid in $(ps -e -o pid=,ppid= | awk -v p="$1" '$2 == p { print $1 }'); do
    echo "$kid"
    descendants "$kid"
  done
}
alive() { (($#)) && ps -o stat= -p "$(IFS=,; echo "$*")" 2> /dev/null | grep -qv '^Z'; }
stop() {
  trap - INT TERM
  if [[ -n $job ]]; then
    local procs
    mapfile -t procs < <(echo "$job"; descendants "$job")
    kill -TERM -- "-$job" "${procs[@]}" 2> /dev/null || true
    for _ in $(seq 50); do alive "${procs[@]}" || break; sleep 0.2; done
    kill -KILL -- "-$job" "${procs[@]}" 2> /dev/null || true
    wait "$job" 2> /dev/null || true
  fi
  echo "render_frozen: stopped; the worktree is removed and no render.sha is written" >&2
  exit 130
}
trap stop INT TERM

git worktree add --detach "$wt" "$sha"
ln -s "$here/node_modules" "$wt/${prefix}node_modules"
echo "render_frozen: $comp at $sha, from $wt -> $outdir"
set -m  # the render gets a process group of its own: a stop reaches all of it
(cd "$wt/$prefix" && exec nice -n 10 bash tools/render_chunks.sh "$comp" "$outdir" "$chunk") < /dev/null &
job=$!
set +m
wait "$job"  # returns at once when INT or TERM arrives, and stop runs
job=
echo "$sha" > "$outdir/render.sha"
echo "render_frozen: $outdir/picture.mp4 is $comp at $sha"
