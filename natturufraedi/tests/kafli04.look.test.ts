// Kafli 4's world, round 1 (Task 4.1 review 1): the contract bits behind the fixes. The warm seventy's windows glow
// whatever shot a page draws first and keep their glow per draw across a crossfade (I1); Þvottalaugar's hot water is
// at the bank, not hidden below it (W-L); the town far off is drawn from low-detail houses with mid-value roofs (T1);
// coal smoke dims the sky, the fog and the clouds, not only the key (T2); hot metal glows per draw (H1); the
// reservoir has a shore and a scale cue, the cut runs deep, the churches cast no ghosts (s_310, M6, M7).
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas } from "./helpers/canvas";
import { expectPerDrawSafe } from "./helpers/perDraw";
import { SHOTS, streamAt, laugarH, streamWaterY, POOL_WATER_Y, ROOFS_1930, WARM_ROOFS, WALLS_1930, WARM_WALLS } from "../src/kaflar/kafli04/story";

type W = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
const cam = () => new THREE.PerspectiveCamera(), sc = () => new THREE.Scene();
const shot = (row: number, set?: string) => SHOTS.find((s) => s.row === row && (set === undefined || s.set === set))!;
const warmWindows = (w: W) => w.root.getObjectByName("warmWindows") as THREE.Mesh;
const draw = (m: THREE.Mesh, c: THREE.Camera, s: THREE.Scene, during: () => void) => {
  const r = {} as THREE.WebGLRenderer, g = m.geometry, mat = m.material as THREE.Material;
  m.onBeforeRender(r, s, c, g, mat, null as never); during(); m.onAfterRender(r, s, c, g, mat, null as never);
};
const luma = (hex: string) => { const c = new THREE.Color(hex).convertLinearToSRGB(); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };

let World: new () => W;
beforeAll(async () => { fakeCanvas(); World = (await import("../src/kaflar/kafli04/world")).World as unknown as new () => W; }, 60000);

describe("I1 the warm windows: order-independent, set per draw", () => {
  it("a page whose first shot is the bathroom still builds the warm seventy's glowing windows for row 7", () => {
    const w = new World(), r1 = shot(1), r7 = shot(7);
    w.update(r1.id, r1.a + 10, cam(), sc()); w.update(r7.id, r7.a + 10, cam(), sc());
    const m = warmWindows(w).material as THREE.MeshLambertMaterial;
    expect(m.emissive.getHex()).not.toBe(0);
    expect(m.color.r).toBeGreaterThan(m.color.b);
  }, 60000);
  it("two Worlds on rows 7 and 8 (two Worlds on one page): the shared glass is untouched outside a draw, each draw sees its own World's glow", () => {
    const A = new World(), B = new World(), r7 = shot(7), r8 = shot(8), ca = cam(), cb = cam(), sa = sc(), sb = sc();
    A.update(r7.id, r7.a + 10, ca, sa); B.update(r8.id, r8.a + 10, cb, sb);
    const ma = warmWindows(A), mb = warmWindows(B), mat = ma.material as THREE.MeshLambertMaterial, base = mat.emissiveIntensity;
    expect(mb.material).toBe(mat);
    B.update(r8.id, r8.a + 11, cb, sb); A.update(r7.id, r7.a + 11, ca, sa);
    expect(mat.emissiveIntensity).toBe(base);
    let a = 0, b = 0;
    draw(ma, ca, sa, () => (a = mat.emissiveIntensity)); draw(mb, cb, sb, () => (b = mat.emissiveIntensity));
    expect(a).toBeGreaterThan(b);
    expect(mat.emissiveIntensity).toBe(base);
  }, 60000);
});

describe("W-L Þvottalaugar's hot water shows", () => {
  it("the stream's surface is at its banks (within 5 cm of the ground 2.5 m off its line), the pool's at its stone ring", () => {
    for (let t = 0.05; t <= 0.95; t += 0.1) {
      const [x, z] = streamAt(t), [x2, z2] = streamAt(t + 0.01), dx = x2 - x, dz = z2 - z, l = Math.hypot(dx, dz);
      const bank = Math.min(laugarH(x - (dz / l) * 2.5, z + (dx / l) * 2.5), laugarH(x + (dz / l) * 2.5, z - (dx / l) * 2.5));
      expect(streamWaterY(t), `t ${t.toFixed(2)}`).toBeGreaterThanOrEqual(bank - 0.05);
    }
    expect(POOL_WATER_Y).toBeGreaterThanOrEqual(laugarH(4, 0) - 0.05);
  });
});

describe("T1 the 1930 town far off", () => {
  it("a low-detail house is under 200 vertices; the far town is drawn with them, over 10x lighter than the detailed one", async () => {
    const { HouseCache } = await import("../src/shared/kit/houses");
    const { Batch } = await import("../src/shared/kit/batch");
    const b = new Batch(), g = new THREE.Group();
    new HouseCache().addLod(b, { w: 9, d: 8, h: 3.6, wall: "#c9c4ba", roof: "#8a8078", seed: 3 }, new THREE.Matrix4());
    b.build(g);
    let n = 0; g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) n += m.geometry.attributes.position.count; });
    expect(n).toBeGreaterThan(20); expect(n).toBeLessThan(200);
    const { buildTown } = await import("../src/kaflar/kafli04/reykjavik");
    const verts = (o: THREE.Object3D) => { let v = 0; o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh && m.name !== "streets") v += m.geometry.attributes.position.count; }); return v; };
    const far = buildTown({ seed: 4, lod: true }), near = buildTown({ seed: 4, lod: false });
    expect(verts(far) * 10).toBeLessThan(verts(near));
  }, 60000);
  it("the cold roofs are a mid grey-brown (luma 0.4-0.6), the walls pale; the warm seventy a step brighter", () => {
    for (const r of ROOFS_1930) { expect(luma(r), r).toBeGreaterThanOrEqual(0.4); expect(luma(r), r).toBeLessThanOrEqual(0.6); }
    const mean = (a: readonly string[]) => a.reduce((s, h) => s + luma(h), 0) / a.length;
    expect(mean(WALLS_1930)).toBeGreaterThan(0.6);
    expect(mean(WARM_WALLS)).toBeGreaterThan(mean(WALLS_1930));
    expect(mean(WARM_ROOFS)).toBeGreaterThan(0.3);
  });
});

describe("T2 the coal smoke dims the day", () => {
  it("smokeLook leaves a clean day alone and takes the sky, the fog and the clouds toward a brown-grey as the smoke thickens", async () => {
    const { smokeLook } = await import("../src/kaflar/kafli04/world");
    const { LIGHTS, LOOK } = await import("../src/shared/look/lights");
    const L = LIGHTS.fortid, K = LOOK.fortid, c0 = smokeLook(L, K, 0), c1 = smokeLook(L, K, 1);
    expect(c0.K.sky.c).toEqual(K.sky.c); expect(c0.L.fog).toBe(L.fog); expect(c0.K.cloud).toEqual(K.cloud);
    const brown = new THREE.Color("#5a5048");
    for (let i = 0; i < 5; i++) {
      expect(luma(c1.K.sky.c[i]), `stop ${i}`).toBeLessThan(luma(K.sky.c[i]));
      const a = new THREE.Color(c1.K.sky.c[i]), b = new THREE.Color(K.sky.c[i]);
      expect(Math.abs(a.r - brown.r) + Math.abs(a.b - brown.b)).toBeLessThan(Math.abs(b.r - brown.r) + Math.abs(b.b - brown.b));
    }
    expect(luma(c1.L.fog)).toBeLessThan(luma(L.fog)); expect(luma(c1.K.cloud.lit)).toBeLessThan(luma(K.cloud.lit));
  });
});

describe("H1 hot metal reads hot", () => {
  it("the brake calliper is dark metal; the rim under the pads glows by its own bike's heat, per draw only", async () => {
    const { buildBike, setBikeHeat } = await import("../src/kaflar/kafli04/brekka");
    const a = buildBike({ seed: 4 }), b = buildBike({ seed: 4 }), ga = a.getObjectByName("rimGlow") as THREE.Mesh, gb = b.getObjectByName("rimGlow") as THREE.Mesh;
    const m = ga.material as THREE.MeshLambertMaterial;
    expect(gb.material).toBe(m);
    setBikeHeat(a, 1); setBikeHeat(b, 0);
    const base = m.emissiveIntensity; let ia = 0, ib = 1;
    draw(ga, cam(), sc(), () => (ia = m.emissiveIntensity)); draw(gb, cam(), sc(), () => (ib = m.emissiveIntensity));
    expect(ia).toBeGreaterThan(0.5); expect(ib).toBe(0); expect(m.emissiveIntensity).toBe(base);
    const cal = a.getObjectByName("caliperF") as THREE.Object3D;
    cal.traverse((o) => { const mm = (o as THREE.Mesh).material as THREE.MeshLambertMaterial; if ((o as THREE.Mesh).isMesh) expect(luma("#" + mm.color.getHexString()), o.name).toBeLessThan(0.45); });
  });
  it("the hot radiator is warm mid-dark iron that glows a little; the cold ones under the other windows do not", async () => {
    const { buildSkoli } = await import("../src/kaflar/kafli04/skoli");
    const g = buildSkoli({ seed: 4 }), hot = g.getObjectByName("radiator")!, cold = g.getObjectByName("radiator0")!;
    const first = (o: THREE.Object3D) => { let m: THREE.MeshLambertMaterial | null = null; o.traverse((c) => { if (!m && (c as THREE.Mesh).isMesh) m = (c as THREE.Mesh).material as THREE.MeshLambertMaterial; }); return m!; };
    const h = first(hot), c = first(cold);
    expect(luma("#" + h.color.getHexString())).toBeLessThan(0.62);
    expect(h.emissive.r).toBeGreaterThan(h.emissive.b); expect(h.emissiveIntensity).toBeGreaterThan(0);
    expect(c.emissive.getHex()).toBe(0);
  });
});

describe("the power station", () => {
  it("the cut runs deep (no sky under it); the churches cast no shadow on the cut", async () => {
    const { CUT, buildSneid } = await import("../src/kaflar/kafli04/virkjun");
    expect(CUT.bottom).toBeLessThanOrEqual(-850);
    const g = buildSneid({ seed: 4 });
    g.getObjectByName("churches")!.traverse((o) => { if ((o as THREE.Mesh).isMesh) expect((o as THREE.Mesh).castShadow, o.name).toBe(false); });
  });
  it("the reservoir has a shore (a light band where land meets water, above the plateau's grey) and a scale cue on the dam's crest", async () => {
    const { buildLon, lonCol, LON } = await import("../src/kaflar/kafli04/virkjun");
    expect(buildLon({ seed: 4 }).getObjectByName("truck")).toBeDefined();
    const c = new THREE.Color(), Y = () => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    let shore = 0, land = 0;
    for (let i = 0; i < 40; i++) { lonCol(i * 97, -3000 - i * 53, LON.lake + 0.6, 0.05, 4, c); shore += Y() / 40; lonCol(i * 97, -3000 - i * 53, LON.lake + 25, 0.05, 4, c); land += Y() / 40; }
    expect(shore).toBeGreaterThan(land + 0.04);
  });
});

describe("I4 the graded polar ground (shared/kit/terrain.ts)", () => {
  it("rings from the middle, step max(min, k r) out past rMax; heights and colours from the chapter's functions", async () => {
    const { gradedPolarGround } = await import("../src/shared/kit/terrain");
    const geo = gradedPolarGround({ centre: [10, -5], rMax: 100, step: [5, 0.1], na: 12, uvScale: 4, height: (x, z) => 0.1 * x + z * 0, colour: (x, z, y, slope, c) => c.setRGB(slope, 0.5, 0.5) });
    const p = geo.attributes.position as THREE.BufferAttribute;
    const rings = [0]; while (rings[rings.length - 1] < 100) { const r = rings[rings.length - 1]; rings.push(r + Math.max(5, 0.1 * r)); }
    expect(p.count).toBe(1 + (rings.length - 1) * 12);
    expect([p.getX(0), p.getZ(0)]).toEqual([10, -5]);
    for (let i = 0; i < p.count; i++) expect(p.getY(i)).toBeCloseTo(0.1 * p.getX(i), 3);
    expect(geo.attributes.color).toBeDefined(); expect(geo.index!.count).toBe(12 * 3 + (rings.length - 2) * 12 * 6);
  });
});

describe("W-L the stream's water faces the sky", () => {
  it("its triangles' normals point up (a ribbon wound the other way is culled from above)", async () => {
    const { buildLaugar } = await import("../src/kaflar/kafli04/laugar");
    const m = buildLaugar({ seed: 4 }).getObjectByName("stream") as THREE.Mesh, p = m.geometry.attributes.position as THREE.BufferAttribute, idx = m.geometry.index!;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < idx.count; i += 3) {
      a.fromBufferAttribute(p, idx.getX(i)); b.fromBufferAttribute(p, idx.getX(i + 1)); c.fromBufferAttribute(p, idx.getX(i + 2));
      expect(b.clone().sub(a).cross(c.clone().sub(a)).y, `triangle ${i / 3}`).toBeGreaterThan(0);
    }
  });
});

describe("kafli04 the per-draw guard (Task 5.1 review 1, I1): no per-draw material shared with an unhooked mesh in a World", () => {
  it("posed on every shot (each set built: the warm seventy, the classroom's radiator, the bike's calliper and rim), every mesh of a material that some mesh sets per draw is hooked", () => {
    const w = new World(), c = cam(), s0 = sc();
    for (const s of SHOTS.filter((x) => x.scene !== "bord")) { w.update(s.id, s.a + 10, c, s0); expectPerDrawSafe(w.root, `row ${s.row} ${s.set ?? ""}`); }
  }, 180000);
});
