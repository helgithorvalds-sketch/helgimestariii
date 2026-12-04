#!/usr/bin/env python3
"""A chapter's sound: voice on top, the chosen music under it (ducked while the voice speaks), sound effects on their
frames, mastered to -14 LUFS, 48 kHz stereo, exactly TOTAL frames long.

Usage: mix.py <NN>   reads hljod/kafliNN/voice.wav, hljod/kafliNN/tonlist.json ("chosen" take, "music_gain"),
                     out/kafliNN/sfx.json ([{"frame", "file", "gain_db"}], written by tools/export.mjs) and the total
                     -> public/audio/kafliNN-mix.wav
"""
import json, pathlib, subprocess, sys
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR, FPS = 48000, 30


def load(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def movavg(x, w):
    c = np.cumsum(np.concatenate([[0.0], x]))
    y = (c[w:] - c[:-w]) / w
    return np.concatenate([np.full(w // 2, y[0]), y, np.full(len(x) - len(y) - w // 2, y[-1])])


def main(nn):
    folder = ROOT / f"hljod/kafli{nn}"
    meta = json.loads((ROOT / f"out/kafli{nn}/sfx.json").read_text())
    total = meta["total"]; n = total * SR // FPS
    out = np.zeros((n, 2), np.float32)
    voice = load(folder / "voice.wav")[:n]
    out[:len(voice)] += voice * 1.0
    # duck envelope from the voice level
    lvl = np.abs(voice[:, 0]); env = movavg(lvl, SR // 10)
    env = np.pad(env, (0, n - len(env)))
    speaking = np.clip(env / (np.percentile(env[env > 1e-4], 50) + 1e-9), 0, 1)
    speaking = movavg(speaking, SR // 4)
    spec = json.loads((folder / "tonlist.json").read_text(encoding="utf-8"))
    if spec.get("chosen"):
        m = load(ROOT / spec["takes"][spec["chosen"] - 1]["file"])[:n]
        m = np.pad(m, ((0, n - len(m)), (0, 0)))
        fade = int(SR * 1.2); m[-fade:] *= np.linspace(1, 0, fade)[:, None]
        g = 10 ** (spec.get("music_gain", -14) / 20)
        duck = 10 ** ((-9 * speaking) / 20)
        out += m * (g * duck)[:, None]
    for e in meta["sfx"]:
        s = load(ROOT / "public/audio/sfx" / e["file"]) * 10 ** (e.get("gain_db", -10) / 20)
        if "dur" in e:
            s = s[: int(e["dur"] * SR)]; f = min(len(s), SR // 20); s[-f:] *= np.linspace(1, 0, f)[:, None]
        a = int(e["frame"] * SR / FPS)
        if a >= n: continue
        s = s[: n - a]; out[a:a + len(s)] += s
    tmp = ROOT / f"out/kafli{nn}/premix.wav"
    with open(tmp, "wb") as fh:
        pcm = np.clip(out, -1, 1)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(tmp)], input=pcm.tobytes(), check=True)
    dst = ROOT / f"public/audio/kafli{nn}-mix.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR),
                    "-t", f"{total / FPS:.6f}", "-c:a", "pcm_s16le", str(dst)], check=True)
    print(dst)


if __name__ == "__main__":
    main(sys.argv[1])
