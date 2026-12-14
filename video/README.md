# SVIF videos

Redesign of the 43 s "Fyrir ný fyrirtæki" film in the svif.is *heimili* colour theme, in two cuts that share one music track and one beat grid.

- `fyrirtaeki-2d/` — Remotion project. `Fyrirtaeki` is the flat 2D cut; `Fyrirtaeki3D` composites type, counters and the end card over the Blender plates.
- `fyrirtaeki-3d/build_scene.py` — builds and renders the 3D plates with Blender's Python module (`pip install bpy`).

## Rebuild

```bash
cd fyrirtaeki-2d && npm install
pip install librosa bpy
python3 scripts/beats.py public/music.mp3 src/beats.json   # beat grid (librosa)
npx remotion render src/index.ts Fyrirtaeki out/svif-fyrirtaeki-2d.mp4

cd ../fyrirtaeki-3d
python3 build_scene.py build && python3 build_scene.py render 0 872
ffmpeg -framerate 24 -i frames/f_%04d.jpg -c:v libx264 -crf 14 -pix_fmt yuv420p ../fyrirtaeki-2d/public/plates-3d.mp4
cd ../fyrirtaeki-2d && npx remotion render src/index.ts Fyrirtaeki3D out/svif-fyrirtaeki-3d.mp4
```

Every scene change lands on a downbeat from `src/beats.json`; elements inside a scene enter on beats or half beats. Swap `public/music.mp3`, rerun `beats.py`, and both cuts retime themselves.

`REMOTION_CHROME` can point Remotion at an existing Chrome headless shell.
