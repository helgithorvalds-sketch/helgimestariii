#!/usr/bin/env python3
"""Original synthesized money sounds for the series (no samples): coin, coins pouring, till ka-ching, paper slide,
a bright ding, a low 'wrong' buzz. Writes public/audio/sfx/syn-*.wav (48 kHz)."""
import pathlib, wave
import numpy as np

SR = 48000
OUT = pathlib.Path(__file__).resolve().parent.parent / "public/audio/sfx"
rng = np.random.default_rng(7)


def write(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.8
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(OUT / f"syn-{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


def t(d): return np.arange(int(SR * d)) / SR


def coin(d=0.6, f0=2400):
    x = t(d); partials = [1, 1.52, 2.27, 2.94, 3.7]
    return sum(np.sin(2 * np.pi * f0 * p * x + i) * np.exp(-x * (6 + 4 * i)) / (1 + i * 0.6) for i, p in enumerate(partials))


write("coin", coin())
pour = np.zeros(int(SR * 1.6))
for k in range(26):
    a = int(rng.uniform(0, 1.1) * SR); c = coin(0.4, rng.uniform(1800, 3200)) * rng.uniform(0.3, 1)
    pour[a:a + len(c)] += c[: len(pour) - a]
write("coins", pour)
# ka-ching: drawer rattle + two bells
x = t(1.2)
rattle = rng.standard_normal(len(x)) * np.exp(-x * 18) * 0.4
bell = (np.sin(2 * np.pi * 1760 * x) + 0.6 * np.sin(2 * np.pi * 2637 * x)) * np.exp(-x * 3)
bell2 = np.zeros_like(x); s = int(0.09 * SR); bell2[s:] = bell[: len(x) - s] * 0.9
write("kaching", rattle + bell * 0.7 + bell2)
# paper slide: band-limited noise swell
x = t(0.45); n = rng.standard_normal(len(x)); n = np.convolve(n, np.ones(6) / 6, "same") - np.convolve(n, np.ones(60) / 60, "same")
write("paper", n * np.sin(np.pi * x / 0.45) ** 2)
# ding (correct / reveal)
x = t(1.0); write("ding", (np.sin(2 * np.pi * 1318.5 * x) + 0.4 * np.sin(2 * np.pi * 2637 * x)) * np.exp(-x * 4))
# wrong buzz (myth busted)
x = t(0.5); write("buzz", np.sign(np.sin(2 * np.pi * 110 * x)) * 0.5 * np.exp(-x * 3) + np.sin(2 * np.pi * 116 * x) * 0.5 * np.exp(-x * 3))
# tick (prediction pause)
x = t(0.08); write("tick", rng.standard_normal(len(x)) * np.exp(-x * 120) + np.sin(2 * np.pi * 3000 * x) * np.exp(-x * 80))
# pop (soft)
x = t(0.15); write("pop", np.sin(2 * np.pi * (600 - 2000 * x) * x) * np.exp(-x * 30))
print(sorted(p.name for p in OUT.glob("syn-*")))
