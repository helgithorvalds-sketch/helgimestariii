// Small pure helpers every chapter's world and kit share (moved here from where they were copied, Kafli 2 review):
// seeded hashes for deterministic jitter, smoothstep, clamp. No three.js, so pure contracts (geo.ts) can use them.

/** a deterministic pseudo-random number in [0, 1) from an index and a seed (the Geysir cards' hash) */
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** a deterministic pseudo-random number in [0, 1) from one number (the effect drawings' hash) */
export const r1 = (s: number) => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** smoothstep of x over 0..1 */
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
/** smoothstep of x from a to b */
export const sm = (a: number, b: number, x: number) => smooth((x - a) / (b - a));
