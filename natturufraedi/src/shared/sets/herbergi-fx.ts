// The light the shared set `herbergi`'s lamps throw, as effect cards (moved from Kafli 3's cast.ts on its first reuse,
// Kafli 5): the bedside lamp's warm glow and the fairy lights' sparks over the bed, for a room whose lights are on. W
// takes a point of the room's own frame into the world.
import type { Stage } from "../cast/cards";
import { fxGlow } from "../look/fx";
import { LAMP, ROOM, type V3 } from "./herbergi";

/** the lamp's glow (tinted `lampTint`) and the twelve fairy lights' twinkling sparks at film time t (s) */
export const roomGlows = (out: Stage, W: (l: V3) => V3, t: number, lampTint: [number, number, number]) => {
  const lp = W(LAMP);
  out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: lp[0], y: lp[1] + 0.02, z: lp[2] + 0.1, w: 1.1, h: 1.0, mode: "add", tint: lampTint, opacity: 0.8 });
  for (let i = 0; i < 12; i++) {
    const u = i / 11, x = -2.02 + 1.72 * u, k3 = (x + 2.02) / 0.57 % 1, fy = 2.12 - 0.16 * Math.sin(Math.PI * k3) - 0.03, fp = W([x, fy, ROOM.z0 + 0.06]);
    out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: fp[0], y: fp[1], z: fp[2], w: 0.16, h: 0.16, mode: "add", tint: [0.9, 0.62, 0.3], opacity: 0.7 + 0.3 * Math.sin(t * 3 + i) });
  }
};
