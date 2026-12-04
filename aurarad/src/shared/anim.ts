// Small animation helpers every chapter shares: easing in frames, springy pops, wobble, deterministic jitter.
import { Easing, interpolate } from "remotion";

export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** 0 -> 1 linear between frames a and b */
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
/** 0 -> 1 smootherstep between frames a and b (the glides) */
export const sm = (f: number, a: number, b: number) => { const x = lin(f, a, b); return x * x * x * (x * (6 * x - 15) + 10); };
/** 0 -> 1 ease-out cubic */
export const eo = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
/** 0 -> 1 ease-in cubic */
export const ei = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
/** 0 -> 1 with an overshoot over n frames from a: how things pop in */
export const pop = (f: number, a: number, n = 8) => interpolate(f, [a, a + n], [0, 1], { ...cl, easing: Easing.bezier(0.2, 1.45, 0.35, 1) });
/** a value between a and b by t */
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** a deterministic pseudo-random number in [0, 1) */
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** a gentle idle bob (px) for a character standing still */
export const bob = (f: number, seed = 0, amp = 3) => Math.sin((f + seed * 17) * 0.12) * amp;
/** a damped shake (px) for d frames from a */
export const shake = (f: number, a: number, d = 8, amp = 10) => (f >= a && f < a + d ? ((f - a) % 2 ? -1 : 1) * (a + d - f) / d * amp : 0);
/** counting number: from v0 to v1 between frames a and b, eased */
export const count = (f: number, a: number, b: number, v0: number, v1: number) => Math.round(mix(v0, v1, eo(f, a, b)));
/** "1.234.567" with Icelandic thousands dots */
export const kr = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
