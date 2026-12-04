// Höfðavík (Kafli 7, rows 33 and 34): the beach on the pilot island's south coast where Sóley lets the puffling go by
// day. Black volcanic sand (the shared sandur kit's sand, opted into the daylight pack) running from under the grass
// bank down into the sea, darker and wet toward the water's edge, with a pale wet sheen where the waves wash up;
// dark basalt boulders at the cove's two ends; Stórhöfði's green headland across the bay to the south-west. The pilot
// island's own coast bank stands over the sand behind; the sea is the island's.
import * as THREE from "three";
import { Batch, kmat, key, mixC, C } from "../../shared/kit/batch";
import { sandMat } from "../../shared/kit/sandur";
import { polarHill, gradedGrid } from "../../shared/kit/terrain";
import { DAYLIGHT_FADE } from "../../shared/look/macro";
import { vnoise, hh, sm } from "../../shared/math";
import { FJARA, sandY, beachD } from "./geo";

const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(key("07", name), make);
export type FjaraOpts = { seed: number };
/** the cove's extent along the coast (x) and Stórhöfði's middle, radius and height */
export const COVE = { x0: 140, x1: 310 }, STORHOFDI = { at: [-60, 0, 960] as [number, number, number], r: 170, h: 122 };

/** the sand's height at (x, z) (the cast stands on it): the beach's profile, a gentle swell, the fine wash ripples,
 *  and the sand dropping away under the boulders at the cove's two ends */
export const fjaraY = (x: number, z: number, seed: number) => {
  const d = beachD(x, z), end = sm(COVE.x0 + 20, COVE.x0 - 30, x) + sm(COVE.x1 - 20, COVE.x1 + 30, x);
  const ripple = 0.05 * Math.sin((x * 0.6 + z * 0.25) * (1 + 0.1 * hh(seed, 1))) * sm(14, 22, d) * (1 - sm(26, 32, d));
  return sandY(d) + 0.18 * vnoise(x, z, 0.08 + 0.01 * seed) + ripple - 2.4 * Math.min(1, end);
};

/** the beach as a Group: "sand", "rocks", "storhofdi" */
export function buildFjara(o: FjaraOpts): THREE.Group {
  const s = o.seed, g = new THREE.Group();
  // the sand: a graded grid, finest round where the kids stand
  const xs: number[] = [], zs: number[] = [];
  for (let x = COVE.x0 - 40; x <= COVE.x1 + 40; x += Math.abs(x - FJARA.at[0]) < 40 ? 1 : 3) xs.push(x);
  for (let z = 610; z <= 760; z += Math.abs(z - FJARA.at[2] - 12) < 25 ? 0.8 : 3) zs.push(z);
  const geo = gradedGrid(xs, zs, (x, z, c) => {
    const d = beachD(x, z), wet = sm(14, 23, d), sheen = Math.exp(-(((d - 23.2) / 1.6) ** 2));
    c.copy(mixC("#c4c4c8", "#a8a9ae", 0.5 + 0.5 * vnoise(x * 0.3, z * 0.3, 0.6))).lerp(C("#6a6d76"), wet).lerp(C("#d6dee8"), 0.6 * sheen);
    return fjaraY(x, z, s);
  }, 6);
  const sand = new THREE.Mesh(geo, sandMat(DAYLIGHT_FADE));
  sand.name = "sand"; sand.receiveShadow = true; g.add(sand);
  // dark basalt boulders at the cove's ends, half in the water, and a few on the beach's top
  const b = new Batch(), rock = mat("basalt", () => ({ color: "#3d3b3e" })), rockL = mat("basaltL", () => ({ color: "#55525a" }));
  for (let i = 0; i < 26; i++) {
    const end = i % 2 ? COVE.x0 : COVE.x1, x = end + (hh(i, s + 3) - 0.5) * 40 + (i % 2 ? -12 : 12), z = FJARA.at[2] - 6 + 40 * hh(i, s + 4), r = 1.2 + 3.2 * hh(i, s + 5) ** 2;
    const d = beachD(x, z);
    b.add(new THREE.IcosahedronGeometry(r, 1).scale(1.25, 0.7 + 0.3 * hh(i, s + 6), 1).rotateY(6.28 * hh(i, s + 7)).translate(x, sandY(d) + r * 0.2, z), i % 3 ? rock : rockL);
  }
  for (let i = 0; i < 5; i++) {
    const x = FJARA.at[0] - 30 + 60 * hh(i, s + 9), z = FJARA.at[2] + 1.5 + 2 * hh(i, s + 10), r = 0.4 + 0.5 * hh(i, s + 11);
    b.add(new THREE.IcosahedronGeometry(r, 1).scale(1.3, 0.6, 1).translate(x, sandY(beachD(x, z)) + r * 0.15, z), rock);
  }
  const rocks = new THREE.Group(); rocks.name = "rocks"; b.build(rocks); g.add(rocks);
  for (const m of rocks.children) { m.castShadow = true; m.receiveShadow = true; }
  // Stórhöfði across the bay: dark basalt cliffs (a little moss on their ledges) over a black rock foot, under a
  // grey-green grassy crown (Icelandic grass, never lawn: the crown measured lime at saturation 0.78 on the render)
  const [hx, , hz] = STORHOFDI.at, hill = polarHill(STORHOFDI.r, 22, 56, (r, a) => { const u = r / STORHOFDI.r, w = 1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7); return -6 + (STORHOFDI.h + 6) * Math.min(1, ((1 - u) * 3.2) ** 0.8) * (1 - 0.25 * u * u) * w; },
    (x, z, y, sl) => {
      if (y < 9) return mixC("#2f2e33", "#3c3a40", 0.5 + 0.5 * vnoise(x, z, 0.05));
      const cliff = mixC("#3f3d43", "#4d4a4f", 0.5 + 0.5 * vnoise(z, x, 0.04)).lerp(C("#5a5c4c"), 0.25 * Math.max(0, vnoise(x, y, 0.08)));
      return mixC("#8a917a", "#7b846c", 0.5 + 0.5 * vnoise(x, z, 0.03)).lerp(cliff, sm(0.22, 0.42, sl));
    });
  hill.translate(hx, 0, hz);
  const hm = new THREE.Mesh(hill, mat("storhofdi", () => ({ vertexColors: true })));
  hm.name = "storhofdi"; hm.castShadow = true; hm.receiveShadow = true; g.add(hm);
  return g;
}
