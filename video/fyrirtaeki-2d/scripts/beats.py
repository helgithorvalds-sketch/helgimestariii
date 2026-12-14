"""Beat grid for the film. Usage: python3 scripts/beats.py public/music.mp3 src/beats.json"""
import sys, json
import numpy as np
import librosa

src, dst = sys.argv[1], sys.argv[2]
y, sr = librosa.load(src, sr=22050, mono=True)
oenv = librosa.onset.onset_strength(y=y, sr=sr)
tempo, frames = librosa.beat.beat_track(onset_envelope=oenv, sr=sr)
beats = librosa.frames_to_time(frames, sr=sr)
tempo = float(np.atleast_1d(tempo)[0])

# Downbeat phase: the beat position (mod 4) carrying the most low-end energy.
low = np.abs(librosa.stft(y))[:14].sum(axis=0)
lb = low[np.minimum(frames, len(low) - 1)]
phase = int(np.argmax([lb[p::4].mean() for p in range(4)]))

onsets = librosa.onset.onset_detect(onset_envelope=oenv, sr=sr, units="time", backtrack=False)
rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=512)[0]
json.dump({
    "duration": round(len(y) / sr, 3),
    "tempo": round(tempo, 2),
    "downbeatPhase": phase,
    "beats": [round(float(b), 3) for b in beats],
    "onsets": [round(float(o), 3) for o in onsets],
    "rms": [round(float(v), 4) for v in rms[::int(sr / 512 / 10) or 1]],
}, open(dst, "w"))
print(f"duration {len(y)/sr:.2f}s tempo {tempo:.1f} beats {len(beats)} phase {phase}")
print("beats", np.round(beats, 2).tolist())
