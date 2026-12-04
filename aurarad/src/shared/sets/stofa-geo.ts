// The shared set `stofa`'s layout (Amma's living room on Heimaey; shared/sets/stofa.ts builds it), pure (no three.js),
// so a chapter's geo.ts can place its cast and cameras in the room: in metres in the set's own frame, the floor at
// y = 0, the back wall (and its window) at z = STOFA_ROOM.z0, the open side toward +z.
export type V3 = [number, number, number];
/** the room: walls from x0 (left wall) to x1, the back wall at z0, the open side toward +z, height h */
export const STOFA_ROOM = { x0: -3.6, x1: 3.6, z0: -2.6, h: 4.6 };
/** the window's hole in the back wall (its sill y0, its head y1) */
export const STOFA_WINDOW = { x0: 0.9, x1: 2.5, y0: 1.0, y1: 2.3 };
/** where the cast stands or sits in the room (its own frame): Amma in her armchair front and centre (the seat's top is
 *  0.42 m; a sitting card's torso sits 0.095 m above its soles), the kids standing either side just behind her, Sóley
 *  at Amma's left shoulder for a hug, the old photo in Amma's hands (Kafli 1 row 4); the cardboard box's middle on the
 *  floor by the left wall (opt-in, Kafli 7), in a calm, dark spot away from the lamps and the window */
export const STOFA_SPOTS = {
  soley: [-0.6, 0, 0.78] as V3,
  kari: [0.6, 0, 0.88] as V3,
  amma: [0, 0.42 - 0.095, 1.27] as V3,
  photo: [0, 0.98, 1.52] as V3,
  hug: [-0.56, 0, 1.34] as V3,
  box: [-3.12, 0, 1.3] as V3,
};
