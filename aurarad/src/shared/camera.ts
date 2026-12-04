// The camera grammar of every chapter (moved from Kafli 1's story.ts; the Geysir short, the frozen reference, keeps its
// own copy): hard cuts on the word, smootherstep glides of 18-40 f between keys, every hold creeps in (pushK), dollies
// and lens zooms, 4-5 deg rolls on drama, and 7-frame sign-flipping kicks on impacts. A chapter's story.ts writes its
// framings as functions of the frame and keys them per shot (CAMS); cameras(CAMS, KICKS) gives it camAt and kickAt.
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
/** a framing: where the camera is and what it looks at; fov (default 40) and roll (default 0) when given */
export type Shot = Partial<Cam> & { pos: V3; look: V3 };
/** from frame f the framing s: glided into from the previous key over dur frames (default 24), or cut to */
export type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** smootherstep 0..1 (clamped) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixc = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
/** one shot's camera at frame f from its keys (no kick) */
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixc(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** push-in factor since f0 (subject grows ~rate per frame; punch raises it for n frames with 8 f soft edges) */
export const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** the camera moved toward its target: at pos for k = 1, at the target for k = 0 */
export const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** the lens narrowed: fov for k = 1, the view k times as wide below it */
export const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
/** the same framing with a roll (radians) */
export const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });
/** p offset by d */
export const at = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

/** a chapter's camera lookups from its keys per shot id and its impact kicks [frame, gain] */
export function cameras(CAMS: Record<number, Key[]>, KICKS: [number, number][]) {
  /** impact kicks: image offset flips sign every frame and decays over 7 f */
  const kickAt = (f: number) => {
    let a = 0;
    for (const [f0, g] of KICKS) {
      const n = f - f0;
      if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
    }
    return a;
  };
  /** shot `id`'s camera at frame f, kicked */
  const camAt = (id: number, f: number): Cam => {
    const keys = CAMS[id];
    if (!keys?.length) throw new Error(`shot ${id} has no camera (board shots are flat)`);
    const c = run(keys, f), a = kickAt(f);
    if (!a) return c;
    const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
    const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
    return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
  };
  return { camAt, kickAt };
}
