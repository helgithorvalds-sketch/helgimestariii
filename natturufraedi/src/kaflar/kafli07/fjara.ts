// Höfðavík (Kafli 7, rows 33 and 34): the beach on the pilot island's south coast where Sóley lets the puffling go by
// day. Black volcanic sand (the shared sandur kit's sand, opted into the daylight pack) running from under the grass
// bank down into the sea, darker and wet toward the water's edge, with a pale wet sheen where the waves wash up;
// dark basalt boulders at the cove's two ends; Stórhöfði's green headland across the bay to the south-west. The pilot
// island's own coast bank stands over the sand behind; the sea is the island's.
import * as THREE from "three";
import { Batch, kmat, key, mixC, C } from "../../shared/kit/batch";
import { sandMat } from "../../shared/kit/sandur";
import { polarHill } from "../../shared/kit/terrain";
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
  const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], c = new THREE.Color();
  for (const z of zs) for (const x of xs) {
    const d = beachD(x, z), y = fjaraY(x, z, s);
    pos.push(x, y, z); uv.push(x / 6, z / 6);
    const wet = sm(14, 23, d), sheen = Math.exp(-(((d - 23.2) / 1.6) ** 2));
    c.copy(mixC("#c4c4c8", "#a8a9ae", 0.5 + 0.5 * vnoise(x * 0.3, z * 0.3, 0.6))).lerp(C("#6a6d76"), wet).lerp(C("#d6dee8"), 0.6 * sheen);
    col.push(c.r, c.g, c.b);
  }
  const nx = xs.length;
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1; idx.push(a, cc, b, b, cc, d); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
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
  // Stórhöfði across the bay: green cliffs over a dark rock foot, a grassy crown
  const [hx, , hz] = STORHOFDI.at, hill = polarHill(STORHOFDI.r, 22, 56, (r, a) => { const u = r / STORHOFDI.r, w = 1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7); return -6 + (STORHOFDI.h + 6) * Math.min(1, ((1 - u) * 3.2) ** 0.8) * (1 - 0.25 * u * u) * w; },
    (x, z, y, sl) => (y < 9 ? mixC("#3a383c", "#4a474c", 0.5 + 0.5 * vnoise(x, z, 0.05)) : sl > 0.6 ? mixC("#5d6a4a", "#6f6656", 0.5 + 0.5 * vnoise(z, x, 0.04)) : mixC("#6f9a46", "#5f8a40", 0.5 + 0.5 * vnoise(x, z, 0.03))));
  hill.translate(hx, 0, hz);
  const hm = new THREE.Mesh(hill, mat("storhofdi", () => ({ vertexColors: true })));
  hm.name = "storhofdi"; hm.castShadow = true; hm.receiveShadow = true; g.add(hm);
  return g;
}
