// Kafli 4's set `brekka`: the long hill in Akureyri that Sóley rides down braking all the way (rows 18-20), a summer
// day. The hillside falls east to Eyjafjörður; the road traverses it from the top (north) to its foot by the town
// (south) at a steady fall: asphalt with white edge lines, a kerbed pavement on the uphill side, lamp posts, fine
// grass verges where the lens comes close; birches; the town's houses (the shared kit) on the lower slope and the
// shore; the fjord, and the mountains across it with snow on their tops. And her bike (buildBike): a 3D kid's bike
// with rim brakes, its wheels turned by the world as it rolls. In metres in the set's own frame (x east, z south).
import * as THREE from "three";
import { Batch, box, quad, roundBox, V, rp, C, key } from "../../shared/kit/batch";
import { ctex } from "../../shared/look/paint";
import { HouseCache, WALLS, ROOFS } from "../../shared/kit/houses";
import { withMacro, DAYLIGHT_FADE } from "../../shared/look/macro";
import { hh, sm, vnoise } from "../../shared/math";
import { hillH, brekkaH, roadAt, ROAD, ROAD_DIR, WHEEL_R, type V3 } from "./geo";
import { gradedPolarGround } from "../../shared/kit/terrain";
import { meadowMacro, grassNearTex } from "./paint";
import { mat } from "./reykjavik";
import { NOINK } from "../../shared/look/ink";

// (muted greys of olive: the clear day's key and grade lift a grass albedo's saturation about 2.5-3 times; #7ba35c
// rendered lime at saturation 0.74, #7a8268 at 0.55)
const G1 = C("#7b806f"), G2 = C("#646a5a"), GARDEN = C("#81856f"), SHORE = C("#5e5c60"), ROCK = C("#7f7a72"), SNOW = C("#f2f4f6"), FAR = C("#707870");
/** the hill's tint: bright summer grass in broad soft fields, the shore dark, the far mountains greener low, grey-brown
 *  high, snow on their tops */
export const hillCol = (x: number, z: number, y: number, slope: number, seed: number, c: THREE.Color) => {
  const v = vnoise(x + seed * 200, z, 1 / 160);
  c.copy(G1).lerp(G2, 0.55 * sm(-0.3, 0.5, v) + 0.3 * sm(0.15, 0.35, slope)).lerp(GARDEN, 0.3 * sm(150, 300, x) * (1 - sm(480, 560, x)));
  c.lerp(SHORE, sm(4, 1, y) * sm(400, 560, x) * (1 - sm(2300, 2500, x)));
  c.lerp(FAR, sm(2400, 2800, x) * 0.4).lerp(ROCK, sm(2400, 2600, x) * sm(250, 450, y) * 0.8).lerp(SNOW, sm(2400, 2600, x) * sm(460, 560, y + 40 * vnoise(x, z, 1 / 300)));
  return c;
};
/** the road's middle line (local) for distance d (m) from its top: roadAt by share */
const roadD = (d: number) => roadAt(d / ROAD.length);
/** the road's surface height at a point `across` m off its middle (flat across: cut into the slope) */
const across = (d: number, a: number): V3 => { const p = roadD(d); return [p[0] - ROAD_DIR[1] * a, p[1], p[2] + ROAD_DIR[0] * a]; };

export function buildBrekka(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), s = o.seed;
  g.name = "brekka";
  // ---- the hill, the shore and the mountains across the fjord: a graded polar grid round the road's middle ----
  const geo = gradedPolarGround({ centre: [60, 0], rMax: 9000, step: [3, 0.025], na: 360, uvScale: 4, height: (x, z) => brekkaH(x, z, s) - 0.35, colour: (x, z, y, sl, c) => hillCol(x, z, y, sl, s, c) });
  const c = new THREE.Color();
  const gm = mat("hill", () => ({ vertexColors: true, map: rp(grassNearTex()) }));
  if (!gm.userData.macro) { gm.userData.macro = true; withMacro(gm, rp(meadowMacro()), "k04hill", 300, 83, { fade: DAYLIGHT_FADE }); }
  const ground = new THREE.Mesh(geo, gm); ground.name = "ground"; ground.receiveShadow = true; ground.matrixAutoUpdate = false; g.add(ground);
  const fjord = new THREE.Mesh(new THREE.PlaneGeometry(2200, 30000).rotateX(-Math.PI / 2).translate(1450, 0, 0), mat("fjord", () => ({ color: "#6a8492" })) /* (muted: #3f78b0 rendered at saturation 0.84) */);
  fjord.name = "fjord"; fjord.receiveShadow = true; g.add(fjord);
  // ---- the road: asphalt with its edge lines, the fine verges either side, the kerbed pavement uphill ----
  const L = ROAD.length, H = ROAD.half, rp2: number[] = [], ru: number[] = [], ri: number[] = [], vp: number[] = [], vc: number[] = [], vu: number[] = [], vi: number[] = [];
  const VA = [-16, -12, -9, -7, -5.5, -H - 1.9, H + 0.3, H + 2, H + 4, H + 7, H + 11, H + 16]; // across, verges (uphill side is -)
  let n = 0;
  for (let d = -10; d <= L + 30; d += 1) {
    for (const a of [-H, H]) { const p = across(d, a); rp2.push(p[0], p[1] + 0.02, p[2]); ru.push((a + H) / (2 * H), d / 4); }
    for (const a of VA) {
      const p = across(d, a), y = (Math.abs(a) < H + 2 ? p[1] : brekkaH(p[0], p[2], s) - 0.05) + (a < 0 && a > -H - 2 ? 0.14 : 0);
      vp.push(p[0], y, p[2]); vu.push(p[0] / 4, p[2] / 4); hillCol(p[0], p[2], y, 0.1, s, c); if (a < 0 && a > -H - 2) c.set("#b9b4aa"); vc.push(c.r, c.g, c.b);
    }
    if (n) { const a = (n - 1) * 2; ri.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); const m = VA.length, q = (n - 1) * m; for (let k = 0; k < m - 1; k++) { if (k === 5) continue; vi.push(q + k, q + k + 1, q + m + k, q + k + 1, q + m + k + 1, q + m + k); } }
    n++;
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(rp2, 3)); rg.setAttribute("uv", new THREE.Float32BufferAttribute(ru, 2)); rg.setIndex(ri); rg.computeVertexNormals();
  const road = new THREE.Mesh(rg, mat("road", () => ({ map: roadTex() }))); road.name = "road"; road.receiveShadow = true; g.add(road);
  const vg = new THREE.BufferGeometry(); vg.setAttribute("position", new THREE.Float32BufferAttribute(vp, 3)); vg.setAttribute("color", new THREE.Float32BufferAttribute(vc, 3)); vg.setAttribute("uv", new THREE.Float32BufferAttribute(vu, 2)); vg.setIndex(vi); vg.computeVertexNormals();
  const verge = new THREE.Mesh(vg, gm); verge.name = "verge"; verge.receiveShadow = true; g.add(verge);
  // the kerb's face on the uphill side
  for (let d = -10; d < L + 30; d += 6) { const p = across(d, -H - 0.06), q = across(d + 6, -H - 0.06); b.add(quad(V(p[0], p[1], p[2]), V(q[0], q[1], q[2]), V(q[0], q[1] + 0.14, q[2]), V(p[0], p[1] + 0.14, p[2])), mat("kerb", () => ({ color: "#d6d2c8" }))); }
  // ---- lamp posts on the downhill verge, birches on the hill ----
  const post = mat("post", () => ({ color: "#5a5f6a" })), lampG = mat("lampHead", () => ({ color: "#f4f0e6" }));
  for (let d = 15; d < L; d += 38) { const p = across(d, H + 1.4); b.add(new THREE.CylinderGeometry(0.06, 0.08, 6, 8).translate(p[0], p[1] + 3, p[2]), post); b.add(roundBox(0.7, 0.12, 0.25, 0.05, 3).translate(p[0] - ROAD_DIR[1] * -0.3, p[1] + 6, p[2]), lampG); }
  const bark = mat("birch", () => ({ color: "#e9e4da" })), leaves = [mat("leafA", () => ({ color: "#626a58" })), mat("leafB", () => ({ color: "#6f7660" }))]; // (olive greys, like the grass: #5b7744 rendered lime, S 0.71)
  const tree = (x: number, z: number, k: number, sc: number) => {
    const y = brekkaH(x, z, s) - 0.3;
    b.add(new THREE.CylinderGeometry(0.08 * sc, 0.13 * sc, 3.2 * sc, 6).translate(x, y + 1.6 * sc, z), bark);
    for (let i = 0; i < 4; i++) b.add(new THREE.IcosahedronGeometry((0.9 + 0.5 * hh(k * 4 + i, 2)) * sc, 1).translate(x + (hh(k, i) - 0.5) * 1.4 * sc, y + (3 + 0.9 * i * 0.5) * sc, z + (hh(k, i + 9) - 0.5) * 1.4 * sc), leaves[(k + i) % 2]);
  };
  for (let k = 0; k < 70; k++) {
    const d = L * hh(k, s), a = (hh(k, s + 1) > 0.5 ? 1 : -1) * (H + 8 + 30 * hh(k, s + 2)), p = across(d, a);
    if (Math.abs(a) < H + 10 && hh(k, 9) < 0.5) continue;
    tree(p[0], p[2], k, 0.8 + 0.6 * hh(k, s + 3));
  }
  // ---- the town: rows of houses on the lower slope and the shore, gardens between, a few up by the road's foot ----
  const wallsC = [WALLS.red, WALLS.white, WALLS.yellow, WALLS.blue, WALLS.white, "#7fa8c9", "#e8a07a"];
  let hk = 0;
  const cache = new HouseCache(), HWB = [8, 9.5, 11], HDB = [7, 8.5, 10];
  for (let x = 250; x <= 530; x += 46) for (let z = -700; z <= 900; z += 0) {
    const k = hk++, w = HWB[Math.floor(hh(k, 1) * 3)], d = HDB[Math.floor(hh(k, 2) * 3)], y = hillH(x, z, s);
    z += w + 5 + 10 * hh(k, 3);
    if (hh(k, 4) < 0.35 || y < 1.5) continue;
    if (Math.abs((x - ROAD.b[0]) * ROAD_DIR[1] - (z - ROAD.b[1]) * ROAD_DIR[0]) < 14 && z < ROAD.b[1] + 30) continue; // clear of the road
    cache.add(b, { w, d, h: hh(k, 5) < 0.5 ? 5.8 : 3.6, wall: wallsC[k % wallsC.length], roof: hh(k, 6) < 0.6 ? ROOFS.red : ROOFS.green, seed: 300 + (k % 10) }, new THREE.Matrix4().makeRotationY(Math.PI / 2 + 0.05 * (hh(k, 7) - 0.5)).setPosition(x + 6 * hh(k, 8), y - 0.4, z));
    if (hh(k, 10) < 0.35) tree(x + 9, z + 3, k + 500, 0.9);
  }
  for (const [dd, a, k] of [[L - 60, H + 14, 1], [L - 20, H + 15, 2], [L + 18, H + 13, 3], [L - 40, -H - 15, 4], [L + 6, -H - 16, 5]] as const) {
    const p = across(dd, a);
    cache.add(b, { w: 9.5, d: 8.5, h: 3.6, wall: wallsC[k], roof: k % 2 ? ROOFS.red : ROOFS.green, seed: 900 + k }, new THREE.Matrix4().makeRotationY(Math.atan2(ROAD_DIR[0], ROAD_DIR[1]) + (a > 0 ? -Math.PI / 2 : Math.PI / 2)).setPosition(p[0], hillH(p[0], p[2], s) - 0.4, p[2]));
  }
  b.build(g);
  return g;
}

/** the road's asphalt (512 x 512 across x along: 6.4 m x 4 m): grey with fine grit, a white line at either edge and
 *  a yellow dashed middle */
const roadTex = () => {
  const t = ctex(key("04", "roadLines"), 512, 512, (g, r) => {
    g.fillStyle = "#55565c"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4000; i++) { const v = 70 + r() * 70; g.fillStyle = `rgba(${v},${v},${v + 4},0.55)`; g.fillRect(r() * 512, r() * 512, 2, 2); }
    g.fillStyle = "#f2f0ea"; g.fillRect(14, 0, 12, 512); g.fillRect(486, 0, 12, 512);
    g.fillStyle = "#e9c64a"; for (let y = 0; y < 512; y += 256) g.fillRect(250, y, 12, 150);
  });
  t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;
};

// ---------------- the bike ----------------
/** the bike in its own frame (x forward, y up, z right; the ground under its crank at the origin): the axles, the
 *  grips' middles, the saddle, the pedals' axle (crank), and the front rim brake */
export const BIKE = {
  rear: [-0.5, WHEEL_R, 0] as V3, front: [0.52, WHEEL_R, 0] as V3, crank: [0, 0.29, 0] as V3, saddle: [-0.2, 0.86, 0] as V3,
  grips: [[0.3, 0.98, -0.27], [0.3, 0.98, 0.27]] as V3[], caliper: [0.47, 0.54, 0] as V3,
};
/** a wheel on its own group (turned about its axle, z): tyre, rim, 18 spokes, hub */
const wheel = (name: string) => {
  const w = new THREE.Group(), wb = new Batch(); w.name = name;
  wb.add(new THREE.TorusGeometry(WHEEL_R - 0.025, 0.026, 8, 40), mat("tyre", () => ({ color: "#2b2a30" })));
  wb.add(new THREE.TorusGeometry(WHEEL_R - 0.058, 0.012, 6, 40), mat("rim", () => ({ color: "#d4d8de" })));
  wb.add(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 12).rotateX(Math.PI / 2), mat("hub", () => ({ color: "#9aa0a8" })));
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; wb.add(new THREE.CylinderGeometry(0.003, 0.003, WHEEL_R - 0.07, 4).translate(0, (WHEEL_R - 0.07) / 2, 0).rotateZ(a).translate(0, 0, (i % 2 ? 0.02 : -0.02)), mat("spoke", () => ({ color: "#c9ced6" }))); }
  wb.build(w); w.traverse((m) => ((m as THREE.Mesh).castShadow = true));
  // rolling, the spokes blur into a soft disc (poseBike shows it)
  const blur = new THREE.Mesh(new THREE.CircleGeometry(WHEEL_R - 0.07, 32), new THREE.MeshBasicMaterial({ color: "#9aa0a8", transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }));
  blur.name = "blur"; blur.visible = false; blur.layers.set(NOINK); w.add(blur);
  return w;
};
const tube = (b: Batch, m: THREE.Material, a: V3, c: V3, r: number) => {
  const A = V(...a), B = V(...c), L = A.distanceTo(B), geo = new THREE.CylinderGeometry(r, r, L, 10);
  geo.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()))).translate((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2);
  b.add(geo, m);
};
/** Sóley's bike: a teal frame, a black saddle, chrome bars with red grips, rim brakes on both wheels (the front one's
 *  caliper named, for the heat), a chain and pedals, mudguards; wheels as their own groups ("wheelF", "wheelR") */
export function buildBike(_o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), frame = mat("bikeFrame", () => ({ color: "#1fa38f" })), chrome = mat("bikeChrome", () => ({ color: "#d9dde3" })), blk = mat("bikeBlack", () => ({ color: "#2b2a30" }));
  g.name = "bike";
  const seat: V3 = [-0.17, 0.74, 0], head: V3 = [0.4, 0.82, 0], headL: V3 = [0.43, 0.66, 0], [cx, cy] = BIKE.crank;
  tube(b, frame, seat, head, 0.022); tube(b, frame, headL, [cx, cy, 0], 0.025); tube(b, frame, [cx, cy, 0], seat, 0.022); tube(b, frame, head, headL, 0.028);
  for (const z of [-0.05, 0.05]) { tube(b, frame, [cx, cy, z * 0.6], [BIKE.rear[0], BIKE.rear[1], z], 0.012); tube(b, frame, seat, [BIKE.rear[0], BIKE.rear[1], z], 0.011); tube(b, frame, headL, [BIKE.front[0], BIKE.front[1], z], 0.014); }
  // the saddle and its post, the stem and the bars with grips and brake levers
  tube(b, chrome, seat, [BIKE.saddle[0], BIKE.saddle[1] - 0.03, 0], 0.013);
  b.add(roundBox(0.24, 0.06, 0.15, 0.03, 4).translate(BIKE.saddle[0], BIKE.saddle[1], 0), blk);
  tube(b, chrome, head, [0.36, 0.96, 0], 0.014); tube(b, chrome, [0.34, 0.97, -0.3], [0.34, 0.97, 0.3], 0.012);
  for (const gp of BIKE.grips) { b.add(new THREE.CylinderGeometry(0.019, 0.019, 0.11, 10).rotateX(Math.PI / 2).translate(gp[0] + 0.04, gp[1] - 0.01, gp[2] + Math.sign(gp[2]) * 0.0), mat("grip", () => ({ color: "#d9453c" }))); tube(b, chrome, [gp[0] + 0.03, gp[1] + 0.005, gp[2] * 0.8], [gp[0] + 0.12, gp[1] - 0.04, gp[2] * 1.05], 0.006); }
  // the chainring, chain, cranks and pedals
  b.add(new THREE.TorusGeometry(0.09, 0.008, 6, 24).translate(cx, cy, 0.05), chrome);
  for (const s of [-1, 1]) { tube(b, chrome, [cx, cy, s * 0.06], [cx + s * 0.06, cy - s * 0.15, s * 0.08], 0.01); b.add(box(V(-0.05, -0.012, -0.04), V(0.05, 0.012, 0.04)).translate(cx + s * 0.06, cy - s * 0.15, s * 0.12), blk); }
  tube(b, mat("chain", () => ({ color: "#5a5e66" })), [cx, cy + 0.09, 0.05], [BIKE.rear[0], BIKE.rear[1] + 0.04, 0.05], 0.005); tube(b, mat("chain", () => ({ color: "#5a5e66" })), [cx, cy - 0.09, 0.05], [BIKE.rear[0], BIKE.rear[1] - 0.04, 0.05], 0.005);
  // mudguards
  for (const [ax, a0] of [[BIKE.front[0], 0.3], [BIKE.rear[0], 1.6]] as const) b.add(new THREE.TorusGeometry(WHEEL_R + 0.02, 0.025, 4, 20, 1.6).rotateZ(a0).scale(1, 1, 1.6).translate(ax, WHEEL_R, 0), mat("guardDark", () => ({ color: "#3a3d44" })));
  b.build(g); g.traverse((m) => ((m as THREE.Mesh).castShadow = true));
  // the rim brakes: a side-pull calliper over each wheel, its arms down either side of the rim to the black pads, the
  // front one's cable up to its lever (the front one named: the brakes that heat up)
  const arm = mat("caliperDark", () => ({ color: "#4a4e56" })), pad = mat("padRed", () => ({ color: "#5a2a26" }));
  for (const [nm, ax, back] of [["caliperF", BIKE.front[0], -1], ["caliperR", BIKE.rear[0], 1]] as const) {
    const cb = new Batch(), cg = new THREE.Group(); cg.name = nm;
    const a = Math.PI / 2 - back * 0.18, rr = WHEEL_R - 0.058, px = ax + rr * Math.cos(a), py = BIKE.front[1] + rr * Math.sin(a), top: V3 = [px + back * 0.01, 2 * WHEEL_R + 0.09, 0];
    for (const z of [-1, 1]) { tube(cb, arm, [top[0], top[1], z * 0.05], [px, py + 0.02, z * 0.045], 0.011); cb.add(roundBox(0.07, 0.026, 0.02, 0.007, 2).translate(px, py, z * 0.036), pad); }
    tube(cb, arm, [top[0], top[1], -0.05], [top[0], top[1] + 0.03, 0], 0.008); tube(cb, arm, [top[0], top[1] + 0.03, 0], [top[0], top[1], 0.05], 0.008);
    cb.add(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8).rotateX(Math.PI / 2).translate(top[0], top[1] + 0.01, 0), mat("bolt", () => ({ color: "#5a5e66" })));
    if (nm === "caliperF") { const cable = new THREE.CatmullRomCurve3([V(top[0], top[1] + 0.03, 0.03), V(top[0] - 0.02, top[1] + 0.16, 0.12), V(0.34, 0.99, 0.24)]); cb.add(new THREE.TubeGeometry(cable, 16, 0.004, 5), mat("bikeCable", () => ({ color: "#2b2a30" })));
      // the rim under the pads, glowing as the brake heats (setBikeHeat: per bike, set per draw)
      const glow = new THREE.Mesh(new THREE.TorusGeometry(WHEEL_R - 0.058, 0.014, 6, 16, 0.9).rotateZ(a - 0.45).translate(ax, BIKE.front[1], 0), rimGlowMat());
      glow.name = "rimGlow"; glow.onBeforeRender = () => { const k = (g.userData.heat as number) ?? 0; rimGlowMat().emissiveIntensity = 2.2 * Math.max(0, (k - 0.2) / 0.8); }; glow.onAfterRender = () => { rimGlowMat().emissiveIntensity = 0; };
      cg.add(glow); }
    cb.build(cg); g.add(cg);
  }
  const wf = wheel("wheelF"), wr = wheel("wheelR");
  wf.position.set(...BIKE.front); wr.position.set(...BIKE.rear); g.add(wf, wr);
  return g;
}
/** the rim's heat glow (a page-wide material: its intensity is only ever set inside a bike's own draw) */
const rimGlowMat = () => mat("rimGlow", () => ({ color: "#8a4a30", emissive: new THREE.Color(1.8, 0.55, 0.12), emissiveIntensity: 0 }));
/** how hot this bike's front brake is (0..1): its rim glows by it, per draw */
export const setBikeHeat = (bike: THREE.Object3D, k: number) => { bike.userData.heat = k; };
/** pose the bike: at p (the road), heading dir (unit x-z), pitched down the road's fall, its wheels turned by spin and,
 *  rolling, their spokes blurred */
export function poseBike(bike: THREE.Object3D, p: V3, dir: [number, number], pitch: number, spin: number, rolling = false) {
  bike.position.set(...p);
  bike.rotation.set(0, Math.atan2(-dir[1], dir[0]), 0, "YXZ");
  bike.rotateZ(pitch);
  for (const n of ["wheelF", "wheelR"]) { const w = bike.getObjectByName(n)!; w.rotation.z = -spin; w.getObjectByName("blur")!.visible = rolling; }
}
