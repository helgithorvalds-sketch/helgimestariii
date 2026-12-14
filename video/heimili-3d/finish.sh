#!/bin/bash
# Waits for the Blender frames, then composites the final film in Remotion.
cd "$(dirname "$0")"
while pgrep -f "build_scene.py render" > /dev/null; do sleep 20; done
echo "frames: $(ls frames | wc -l)"
ffmpeg -v error -y -framerate 24 -i frames/f_%04d.jpg -c:v libx264 -crf 13 -preset medium -pix_fmt yuv420p -vf "scale=1920:1080:flags=lanczos" ../fyrirtaeki-2d/public/plates-heimili.mp4
cd ../fyrirtaeki-2d
export REMOTION_CHROME=${REMOTION_CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell.real}
npx remotion render src/index.ts Heimili3D out/svif-heimili-3d.mp4 --concurrency=3 --log=error 2>&1 | tail -5
ls -la out/*.mp4
