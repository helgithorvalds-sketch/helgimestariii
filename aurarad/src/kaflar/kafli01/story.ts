// Timeline of Auraráð Kafli 1 (Við borgum skatta), the world sampler (Recipe W): one 20-frame shot per 3D scene of the
// chapter, in its light. Inside Leikjabúðin: Kári at the counter holding up the game he buys (1), a close two-shot of
// him and the customer display showing its price, 10.000 kr. (2). The street outside by day: Kári by the shop with his
// bag, puzzled (why does he pay tax without a job?), the school and the fire station down the street (3); the same
// street at dusk, its lamps and windows lit, Kári walking home along the pavement taxes helped pay for (4, the
// chapter's last shot). Amma's living room by day: Kári and Sóley on the sofa, Amma in her armchair (5). The real
// timeline replaces this from the narration's words (shared/timeline.ts) and keeps the world's contract (geo.ts,
// re-exported here).
import { cameras, dolly, pushK, type Key, type Shot } from "../../shared/camera";
import { lookups, type Dof, type Timeline as ChapterTimeline } from "../../shared/timeline";
import { daylightDof } from "../../shared/look/rig";
import { ShotDef, lightOf, stateOf, SHOP, GATA, ROOM_SPOTS, KERB, type V3 } from "./geo";
export * from "./geo";

type Row = Omit<ShotDef, "id" | "a" | "b" | "light">;
export type Timeline = ChapterTimeline<ShotDef>;
/** frames per sampler shot */
export const SAMPLE = 20;
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

/** where Kári is on his walk home (scene 4) at k = 0..1 through the shot */
export const walkAt = (k: number): V3 => {
  const { from, to } = GATA.walk;
  return [from[0] + (to[0] - from[0]) * k, KERB, from[2] + (to[2] - from[2]) * k];
};

export function build(): Timeline {
  const ROWS: Row[] = [
    // 1: inside the video-game shop: Kári at the counter holds up the game, happy
    { row: 1, scene: "verslun" },
    // 2: a close two-shot of Kári and the customer display showing the price
    { row: 2, scene: "verslun" },
    // 3: the street outside by day: Kári by the shop with his bag, puzzled; the fire station and the school down the street
    { row: 3, scene: "gata" },
    // 4: the street at dusk, its lamps glowing: Kári walks home along the pavement, content
    { row: 4, scene: "gata", dusk: true, dim: 0.5 },
    // 5: Amma's living room by day: Kári and Sóley on the sofa, Amma in her armchair
    { row: 5, scene: "stofa" },
  ];
  const SHOTS: ShotDef[] = ROWS.map((r, i) => ({ ...r, light: lightOf(r), id: i + 1, a: i * SAMPLE, b: (i + 1) * SAMPLE }));
  const TOTAL = SHOTS.length * SAMPLE;
  // ---- cameras: one framing per shot ----
  const K = SHOP.kari, R = ROOM_SPOTS;
  const C: Record<number, (f: number, a: number) => Shot> = {
    1: (f, a) => dolly(add(K, [-1.4, 1.18, 3.6]), add(K, [0.6, 0.98, -0.6]), pushK(f, a, 0.003), { fov: 46 }),
    2: (f, a) => dolly(add(K, [-0.6, 1.28, 2.75]), add(K, [0.38, 1.1, -0.45]), pushK(f, a, 0.003), { fov: 40 }),
    3: (f, a) => dolly([8.6, 1.2, 3.1], [-20, 2.5, 9.6], pushK(f, a, 0.003), { fov: 48 }),
    4: (f, a) => dolly([-2.3, 0.62, 4.45], [-30, 3.3, 3.7], pushK(f, a, 0.003), { fov: 46 }),
    5: (f, a) => dolly(add(R.amma, [-1.5, 2.45, 5.3]), add(R.amma, [-0.05, 0.42, -2.5]), pushK(f, a, 0.003), { fov: 26.5 }),
  };
  const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s) => [s.id, [{ f: s.a, s: (f: number) => C[s.row!](f, s.a) }]]));
  // ---- lens: outdoors the daylight pack's cInf 8 on Kári; indoors a soft 6-8 on him ----
  const focus: Record<number, (f: number) => V3> = {
    1: () => add(K, [0, 1.1, 0]), 2: () => add(K, [0.25, 1.25, -0.3]), 3: () => add(GATA.kari, [0, 1.0, 0]),
    4: (f) => add(walkAt((f - SHOTS[3].a) / (SAMPLE - 1)), [0, 1.0, 0]), 5: () => add(R.kari, [-0.4, 0.6, 1.2]),
  };
  const DOF: Dof[] = SHOTS.map((s) => (s.scene === "gata" ? daylightDof(s.a, focus[s.row!]) : { f: s.a, cInf: s.row === 2 ? 8 : 6, focus: focus[s.row!] }));
  return { SHOTS, TOTAL, XFADE: {}, FLASHES: [], BEATS: {}, CAMS, DOF, KICKS: [] };
}

// ---------------- the sampler ----------------
export const TL = build();
export const { SHOTS, TOTAL, XFADE, FLASHES, BEATS } = TL;
export const { shotAt, layersAt, dofAt } = lookups(TL);
export const { camAt, kickAt } = cameras(TL.CAMS, TL.KICKS);
export const is3D = (id: number) => SHOTS[id - 1].scene !== "bord";
/** story state of shot `id` at frame f */
export const stateAt = (id: number, f: number) => stateOf(SHOTS[id - 1], f);
