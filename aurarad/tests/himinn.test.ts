// The shared set `himinn` (src/shared/sets/himinn.ts, Task 5.1): Akureyri on Eyjafjörður under the sky, built from an
// option object so Kafli 5 (a January evening, the aurora) and Kafli 10 (winter noon in blue twilight with the sun
// behind the hills; the bright June night) each ask for their own without editing the set. The options are opt-in: a
// part is there exactly when asked for, the same options always give the same town, and its lights (the lit windows,
// the aurora's motion) are set per set and per draw, so two Worlds on a page (a crossfade) keep their own.
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { himinnH, shoreX, eastX, inFjord, HOME, CHURCH, townPlan, WINDOW_GLOW, type HiminnTime } from "../src/shared/sets/himinn-geo";

type Mod = typeof import("../src/shared/sets/himinn");
let H: Mod;
const names = (g: THREE.Object3D) => { const s = new Set<string>(); g.traverse((o) => o.name && s.add(o.name)); return s; };
const base = { seed: 5, time: "kvold" as HiminnTime, aurora: false, sunBehindHills: false };
const draw = (m: THREE.Mesh, during: () => void) => {
  const r = {} as THREE.WebGLRenderer, c = new THREE.PerspectiveCamera(), s = new THREE.Scene(), g = m.geometry, mat = m.material as THREE.Material;
  m.onBeforeRender(r, s, c, g, mat, null as never); during(); m.onAfterRender(r, s, c, g, mat, null as never);
};
/** a built set is cached per option set inside a test run; build afresh where two instances are compared */
let kvold: THREE.Group, kvoldAur: THREE.Group;
beforeAll(async () => {
  fakeCanvas(); H = await import("../src/shared/sets/himinn");
  kvold = H.buildHiminn(base); kvoldAur = H.buildHiminn({ ...base, aurora: true });
}, 120000);

describe("himinn geography (pure)", () => {
  it("the fjord lies between the town's shore and the far shore, below the water; the town's slope rises west from the shore, the far shore's ridge east of the fjord", () => {
    for (const z of [-2000, -800, 0, 600]) {
      const xs = shoreX(z), xe = eastX(z);
      expect(xe - xs, `z ${z}`).toBeGreaterThan(900);
      expect(inFjord((xs + xe) / 2, z)).toBe(true);
      expect(himinnH((xs + xe) / 2, z)).toBeLessThan(0);
      expect(himinnH(xs - 300, z)).toBeGreaterThan(himinnH(xs - 30, z));
      expect(himinnH(xs - 1200, z)).toBeGreaterThan(himinnH(xs - 300, z));
      expect(himinnH(xe + 2500, z)).toBeGreaterThan(300);  // Vaðlaheiði
    }
    expect(himinnH(-6500, 0)).toBeGreaterThan(800);           // Hlíðarfjall behind the town
  });
  it("Sóley's lot is level and clear: no house of the town within 20 m of it, its garden flat", () => {
    for (const h of townPlan(5)) expect(Math.hypot(h.x - HOME.x, h.z - HOME.z), `house at ${h.x},${h.z}`).toBeGreaterThan(20);
    for (const [dx, dz] of [[0, 0], [8, 0], [0, 8], [-8, 0], [0, -8], [6, -6]]) expect(Math.abs(himinnH(HOME.x + dx, HOME.z + dz) - HOME.y)).toBeLessThan(0.35);
  });
  it("every house of the town stands on land above the shore, none in the fjord; a town of a few thousand houses", () => {
    const T = townPlan(5);
    expect(T.length).toBeGreaterThan(1200); expect(T.length).toBeLessThan(5000);
    for (const h of T) { expect(inFjord(h.x, h.z)).toBe(false); expect(himinnH(h.x, h.z)).toBeGreaterThan(1); }
    expect(inFjord(CHURCH[0], CHURCH[2])).toBe(false);
    expect(CHURCH[1]).toBeGreaterThan(15); // on its hill above the centre
  });
  it("the windows glow most on the January evening, less at winter noon, not on the bright June night", () => {
    expect(WINDOW_GLOW.kvold).toBeGreaterThan(WINDOW_GLOW["hadegi-vetur"]);
    expect(WINDOW_GLOW["hadegi-vetur"]).toBeGreaterThan(0);
    expect(WINDOW_GLOW.jonott).toBe(0);
  });
});

describe("himinn options", () => {
  it("the same options give the same set", () => {
    expect(digest(H.buildHiminn(base))).toEqual(digest(kvold));
  }, 60000);
  it("the aurora and the sun behind the hills are there exactly when asked for; an option only adds its own part", () => {
    expect(names(kvold).has("aurora")).toBe(false); expect(names(kvoldAur).has("aurora")).toBe(true);
    const sun = H.buildHiminn({ ...base, sunBehindHills: true });
    expect(names(kvold).has("sunGlow")).toBe(false); expect(names(sun).has("sunGlow")).toBe(true);
    const strip = (g: THREE.Object3D, part: string) => { const o = g.getObjectByName(part); o?.parent?.remove(o); return digest(g); };
    const plain = digest(kvold);
    expect(strip(H.buildHiminn({ ...base, aurora: true }), "aurora")).toEqual(plain);
    expect(strip(sun, "sunGlow")).toEqual(plain);
  }, 120000);
  it("every time has the town, the fjord, the land and the church; the stars and the moon's sky only after dark", () => {
    for (const time of ["kvold", "hadegi-vetur", "jonott"] as const) {
      const n = names(time === "kvold" ? kvold : H.buildHiminn({ ...base, time }));
      for (const part of ["land", "fjord", "town", "streets", "church", "garden"]) expect(n.has(part), `${time} ${part}`).toBe(true);
      expect(n.has("stars"), `${time} stars`).toBe(time === "kvold");
      expect(n.has("lamps"), `${time} lamps`).toBe(time !== "jonott");
    }
  }, 120000);
  it("winter is white; the June night is green in the town with snow only high on the mountains", () => {
    const col = (g: THREE.Object3D, x: number, z: number) => {
      const land = g.getObjectByName("land") as THREE.Mesh, p = land.geometry.attributes.position, c = land.geometry.attributes.color;
      let best = 0, bd = Infinity;
      for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i) - x, p.getZ(i) - z); if (d < bd) { bd = d; best = i; } }
      return new THREE.Color(c.getX(best), c.getY(best), c.getZ(best));
    };
    const june = H.buildHiminn({ ...base, time: "jonott" }), noon = H.buildHiminn({ ...base, time: "hadegi-vetur" });
    const town: [number, number] = [HOME.x + 150, HOME.z + 120];
    for (const g of [kvold, noon]) { const c = col(g, ...town); expect(Math.min(c.r, c.g, c.b)).toBeGreaterThan(0.55); }
    const j = col(june, ...town); expect(j.g).toBeGreaterThan(j.r + 0.05); expect(j.g).toBeGreaterThan(j.b + 0.05);
    const peak = col(june, -6800, 300); expect(Math.min(peak.r, peak.g, peak.b)).toBeGreaterThan(0.55);
  }, 120000);
});

describe("himinn lights per set and per draw (crossfade-safe)", () => {
  it("the lit windows glow by their own set's value inside their own draw; the shared material is untouched outside a draw", () => {
    const a = H.buildHiminn(base), b = H.buildHiminn(base);
    const wa = a.getObjectByName("litWindows") as THREE.Mesh, wb = b.getObjectByName("litWindows") as THREE.Mesh;
    expect(wa.material).toBe(wb.material);
    const m = wa.material as THREE.MeshLambertMaterial, rest = m.emissiveIntensity;
    H.setHiminn(a, { windows: 2.2 }); H.setHiminn(b, { windows: 0 });
    expect(m.emissiveIntensity).toBe(rest);
    let ia = 0, ib = 1;
    draw(wa, () => (ia = m.emissiveIntensity)); draw(wb, () => (ib = m.emissiveIntensity));
    expect(ia).toBeCloseTo(2.2, 6); expect(ib).toBe(0); expect(m.emissiveIntensity).toBe(rest);
  }, 120000);
  it("each set's aurora has its own materials: one set's time and strength never reach another's", () => {
    const a = H.buildHiminn({ ...base, aurora: true }), b = H.buildHiminn({ ...base, aurora: true });
    const mats = (g: THREE.Object3D) => { const s: THREE.ShaderMaterial[] = []; g.getObjectByName("aurora")!.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial; if ((o as THREE.Mesh).isMesh) s.push(m); }); return s; };
    const ma = mats(a), mb = mats(b);
    expect(ma.length).toBeGreaterThanOrEqual(3);
    for (const m of ma) expect(mb).not.toContain(m);
    H.setHiminn(a, { t: 4.5, aurora: 0.8 }); H.setHiminn(b, { t: 1.0, aurora: 0.2 });
    for (const m of ma) { expect(m.uniforms.uTime.value).toBeCloseTo(4.5, 6); expect(m.uniforms.uGain.value).toBeCloseTo(0.8, 6); }
    for (const m of mb) { expect(m.uniforms.uTime.value).toBeCloseTo(1.0, 6); expect(m.uniforms.uGain.value).toBeCloseTo(0.2, 6); }
  }, 120000);
  it("the aurora is light, not a thing: additive, never fogged or inked, never written to depth", async () => {
    const { NOINK } = await import("../src/shared/look/ink");
    kvoldAur.getObjectByName("aurora")!.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = m.material as THREE.ShaderMaterial;
      expect(mat.blending).toBe(THREE.AdditiveBlending); expect(mat.depthWrite).toBe(false); expect(mat.fog).toBe(false);
      expect(m.layers.mask).toBe(1 << NOINK);
    });
  });
});

describe("house kit: snow on the roofs (opt-in)", () => {
  it("a house without the option is built exactly as before; with it, only a snow layer is added", async () => {
    const { barujarnshus } = await import("../src/shared/kit/houses");
    const o = { w: 9, d: 8, h: 3.6, wall: "#c94a2c", roof: "#b33a2e", seed: 7 };
    const plain = barujarnshus(o), snowy = barujarnshus({ ...o, snow: true });
    expect(names(plain).has("snow")).toBe(false); expect(names(snowy).has("snow")).toBe(true);
    const s = snowy.getObjectByName("snow")!; s.parent!.remove(s);
    expect(digest(snowy)).toEqual(digest(plain));
  });
});
