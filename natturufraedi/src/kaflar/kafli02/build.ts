// Skeiðarársandur's static scenery (geo.ts geography, metres): the black plain with its three braided rivers (shared
// kit sandur.ts), Skeiðarárjökull's lobe with the flood's outlet in its snout (shared kit jokull.ts), the Ring Road on
// its embankment with yellow road posts, climbing to its bridges, today's girder bridges, 1996's steel truss bridge
// over Gígjukvísl (spans and piers apart, so world.ts can tear them away), Lómagnúpur and Öræfajökull, and the sea.
// The car, the cliff and the yard are in sets.ts (re-exported here); the two cutaways in cutaways.ts.
import * as THREE from "three";
import { Batch, key, box, quad, slab, V, rp, C, mixC } from "../../shared/kit/batch";
import { buildSandur, type SandurOpts } from "../../shared/kit/sandur";
import { buildJokull } from "../../shared/kit/jokull";
import { polarHill, noise } from "../../shared/kit/terrain";
import { concreteMat } from "../../shared/kit/houses";
import { ctex } from "../../shared/look/paint";
import { DAYLIGHT_FADE } from "../../shared/look/macro";
import { PLAIN, SNOUT, OUTLET, PORTAL, BRIDGE, BRIDGES, RIVERS, ROAD_Z, ROAD_W, roadY, LOG, BOTN } from "./geo";
import { mat } from "./sets";
export { mat, buildCar, buildBerg, buildSkafl } from "./sets";

// ---------------- painted textures ----------------
/** asphalt, 12 m along x per tile across the 7.2 m road: grey grain, a white dashed centre line, white edge lines */
const asphaltTex = () => ctex(key("02", "asphalt"), 512, 256, (g, r) => {
  g.fillStyle = "#56575a"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 1600; i++) { g.fillStyle = r() > 0.5 ? "rgba(130,128,124,0.5)" : "rgba(34,34,38,0.5)"; g.fillRect(r() * 512, r() * 256, 2, 2); }
  g.fillStyle = "#f2efe6"; g.fillRect(0, 124, 150, 8); // a 3.5 m dash every 12 m
  g.fillRect(0, 6, 512, 5); g.fillRect(0, 245, 512, 5);
});
/** the embankment's gravel */
const gravelTex = () => ctex(key("02", "gravel"), 256, 256, (g, r) => {
  g.fillStyle = "#7d7872"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = ["#67635e", "#958f87", "#5a5652", "#a49d93"][i % 4]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 3, 1.5 + r() * 2, r() * 3, 0, 7); g.fill(); }
});
export const asphaltMat = () => mat("asphalt", () => ({ map: rp(asphaltTex()) }));
export const gravelMat = () => mat("gravel", () => ({ map: rp(gravelTex()) }));

// ---------------- the plain and the glacier ----------------
/** the plain's sand: the three rivers (Gígjukvísl's funnelled to its bridge), the road's bed kept flat between the
 *  bridges, the pit beside the road and the slow water's cut left open (their sets, or their lids, fill them); bounds
 *  overridable (a cutaway's top); in the daylight pack (soft macro, DAYLIGHT_FADE) */
export const plainOpts = (seed: number, bounds?: Partial<SandurOpts>): SandurOpts => {
  const gaps = [...BRIDGES].sort((a, b) => a[0] - b[0]), flat: [number, number, number, number][] = [];
  let x = PLAIN.x0;
  for (const [a, b] of gaps) { flat.push([x, a, ROAD_Z - 7, ROAD_Z + 7]); x = b; }
  flat.push([x, PLAIN.x1, ROAD_Z - 7, ROAD_Z + 7]);
  return {
    seed, x0: PLAIN.x0, x1: PLAIN.x1, z0: PLAIN.z0, z1: PLAIN.z1, cell: 2.5, grow: 0.03, focus: [0, 0], moss: 0.3, flat, daylight: DAYLIGHT_FADE,
    rivers: RIVERS.map((r) => ({ ...r, pinch: { z: ROAD_Z, half: r.x === 0 ? 70 : 60 } })),
    holes: [[LOG.x - LOG.half, LOG.x + LOG.half, ROAD_Z - LOG.pit, ROAD_Z + LOG.back],
      [BOTN.at[0] - BOTN.half, BOTN.at[0] + BOTN.half, BOTN.at[2] - BOTN.back, BOTN.at[2]], [BOTN.at[0] - BOTN.W, BOTN.at[0] + BOTN.W, BOTN.at[2], BOTN.at[2] + BOTN.front]],
    ...bounds,
  };
};

/** the whole plain: sand and rivers, the glacier, the road, today's bridges (named "bridgeToday"), the mountains, the
 *  sea. 1996's bridge is buildBridge's (world.ts swaps them) */
export function buildPlain(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), sand = buildSandur(plainOpts(o.seed));
  sand.name = "sand"; g.add(sand);
  g.add(buildJokull({ seed: o.seed, front: [SNOUT.x, 0, SNOUT.z], width: SNOUT.width, length: SNOUT.length, height: SNOUT.height, curve: SNOUT.curve,
    cliff: SNOUT.cliff, dirt: 0.8, portal: { u: (2 * (OUTLET.x - SNOUT.x)) / SNOUT.width, half: PORTAL.half, h: PORTAL.h } }));
  buildRoad(g);
  g.add(roadFromAir());
  const today = new THREE.Group(); today.name = "bridgeToday";
  girderBridge(today, BRIDGES[0][0], BRIDGES[0][1], BRIDGES[0][2]);
  g.add(today);
  const others = new THREE.Group();
  for (const [a, b, deck] of BRIDGES.slice(1)) girderBridge(others, a, b, deck);
  g.add(others);
  buildMountains(g, o.seed);
  // the sea beyond the plain, its colour set per light (world.ts), and a line of surf
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(40000, 16000).rotateX(-Math.PI / 2).translate(0, -0.7, PLAIN.z1 + 7600), new THREE.MeshBasicMaterial({ color: "#5b7d96" }));
  sea.name = "sea"; g.add(sea);
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(40000, 26).rotateX(-Math.PI / 2).translate(0, -0.6, PLAIN.z1 - 180), new THREE.MeshBasicMaterial({ color: "#e9eef0" }));
  g.add(surf);
  return g;
}

// ---------------- the Ring Road ----------------
/** cross-section of the embankment (z offset, height below the top): sunk into the sand, slope, shoulder, the asphalt
 *  from -ROAD_W / 2 to ROAD_W / 2 (its own strip), shoulder, slope */
const BANK: [number, number][] = [[-10, 1.6], [-5, 0], [-3.6, 0]], BANK2: [number, number][] = [[3.6, 0], [5, 0], [10, 1.6]];
/** the road from xa to xb, its north half (z < 0), south half (z > 0) or both */
export const roadPiece = (b: Batch, xa: number, xb: number, half: -1 | 0 | 1) => {
  const xs: number[] = [];
  for (let x = xa; x < xb; x += 4) xs.push(x);
  xs.push(xb);
  const strip = (prof: [number, number][], m: THREE.Material, uv: (x: number, z: number) => [number, number], lift = 0) => {
    const pos: number[] = [], uvs: number[] = [], idx: number[] = [], n = prof.length;
    for (const x of xs) for (const [z, d] of prof) { pos.push(x, roadY(x) - d + lift, ROAD_Z + z); uvs.push(...uv(x, z)); }
    for (let i = 0; i < xs.length - 1; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k, c = a + n; idx.push(a, a + 1, c, a + 1, c + 1, c); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    b.add(geo, m);
  };
  const gv = (x: number, z: number): [number, number] => [x / 3, z / 3];
  if (half <= 0) { strip(BANK, gravelMat(), gv); strip([[-ROAD_W / 2, 0], [0, 0]], asphaltMat(), (x, z) => [x / 12, 0.5 + z / ROAD_W], 0.03); }
  if (half >= 0) { strip(BANK2, gravelMat(), gv); strip([[0, 0], [ROAD_W / 2, 0]], asphaltMat(), (x, z) => [x / 12, 0.5 + z / ROAD_W], 0.03); }
};
const buildRoad = (root: THREE.Object3D) => {
  const b = new Batch(), gaps = [...BRIDGES].sort((p, q) => p[0] - q[0]);
  let x = PLAIN.x0;
  const pit0 = LOG.x - LOG.half, pit1 = LOG.x + LOG.half;
  for (const [a, bb] of gaps) {
    if (x < pit0 && a > pit1) { roadPiece(b, x, pit0, 0); roadPiece(b, pit0, pit1, 1); roadPiece(b, pit1, a, 0); } // the pit takes the north half
    else roadPiece(b, x, a, 0);
    x = bb;
  }
  roadPiece(b, x, PLAIN.x1, 0);
  // concrete abutments at every bridge end, and the yellow road posts (stikur) every 40 m on both shoulders
  for (const [a, bb, deck] of BRIDGES) for (const [e, s] of [[a, -1], [bb, 1]] as const)
    b.add(box(V(e + (s < 0 ? -4 : 0), -1, ROAD_Z - 5.4), V(e + (s < 0 ? 0 : 4), deck - 0.25, ROAD_Z + 5.4)), concreteMat());
  const post = mat("post", () => ({ color: "#f0c23a" })), cap = mat("postCap", () => ({ color: "#26262a" }));
  for (let x2 = PLAIN.x0 + 20; x2 < PLAIN.x1; x2 += 40) {
    if (BRIDGES.some(([a, bb]) => x2 > a - 6 && x2 < bb + 6)) continue;
    for (const s of [-1, 1]) {
      if (s < 0 && x2 > pit0 - 2 && x2 < pit1 + 2) continue;
      const y = roadY(x2), z = ROAD_Z + s * 5.3;
      b.add(box(V(x2 - 0.06, y - 0.2, z - 0.06), V(x2 + 0.06, y + 0.85, z + 0.06)), post);
      b.add(box(V(x2 - 0.065, y + 0.85, z - 0.065), V(x2 + 0.065, y + 1.0, z + 0.065)), cap);
    }
  }
  b.build(root);
};

/** the road as the aerial shows it ("roadAir", only there): three times as wide, pale, ink-rimmed, over the road and
 *  its bridges, so the line across the sand reads at phone size from 2 km */
const roadFromAir = () => {
  const pos: number[] = [], col: number[] = [], idx: number[] = [], ink = C("#2a2c30"), pale = C("#cfcfcb"), across: [number, THREE.Color][] = [[-11, ink], [-9, pale], [9, pale], [11, ink]];
  let n = 0;
  for (let x = PLAIN.x0; x <= PLAIN.x1; x += 8, n++) for (const [z, c] of across) { pos.push(x, roadY(x) + 0.4, ROAD_Z + z); col.push(c.r, c.g, c.b); }
  for (let i = 0; i < n - 1; i++) for (let e = 0; e < 3; e++) { const a = i * 4 + e, b = a + 4; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat("roadAir", () => ({ vertexColors: true }))), g = new THREE.Group();
  m.receiveShadow = true; g.add(m);
  // its bridges: pale slabs 3x the road's width, inked by their edges, each with a dark shadow on the river
  BRIDGES.forEach(([x0, x1, deck], i) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 8, 2.2, 3 * ROAD_W + 2).translate((x0 + x1) / 2, deck + 0.6, ROAD_Z), mat("airBridge", () => ({ color: "#e9e6de" })));
    slab.name = "airBridge" + i; slab.castShadow = true;
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 3 * ROAD_W).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0.15, ROAD_Z + 3 * ROAD_W * 0.9), new THREE.MeshBasicMaterial({ color: "#16181c", transparent: true, opacity: 0.55, depthWrite: false }));
    shadow.name = "airBridgeShadow" + i;
    g.add(slab, shadow);
  });
  g.name = "roadAir"; g.visible = false;
  return g;
};

// ---------------- bridges ----------------
const steel = () => mat("steel2", () => ({ color: "#3f6f98" }));
const rail = () => mat("rail", () => ({ color: "#c9cfd4" }));
/** today's girder bridge from x0 to x1: a deck on wall piers every ~30 m, galvanised railings */
const girderBridge = (root: THREE.Object3D, x0: number, x1: number, deck: number) => {
  const b = new Batch(), K = concreteMat(), n = Math.max(1, Math.round((x1 - x0) / 30));
  b.add(box(V(x0, deck - 1.2, ROAD_Z - 4.8), V(x1, deck - 0.05, ROAD_Z + 4.8)), K);
  b.add(quad(V(x0, deck, ROAD_Z + 3.6), V(x1, deck, ROAD_Z + 3.6), V(x1, deck, ROAD_Z - 3.6), V(x0, deck, ROAD_Z - 3.6), (x1 - x0) / 12, 1), asphaltMat());
  for (let i = 1; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n; b.add(box(V(x - 0.7, -2, ROAD_Z - 3.8), V(x + 0.7, deck - 1.2, ROAD_Z + 3.8)), K); }
  for (const s of [-1, 1]) {
    const z = ROAD_Z + s * 4.5;
    for (let x = x0; x <= x1; x += 2.5) b.add(box(V(x - 0.06, deck, z - 0.06), V(x + 0.06, deck + 1.0, z + 0.06)), rail());
    for (const y of [0.55, 0.95]) b.add(box(V(x0, deck + y - 0.05, z - 0.08), V(x1, deck + y + 0.05, z + 0.08)), rail());
  }
  b.build(root);
};
/** a beam from p to q (a w x w box) */
const beam = (b: Batch, p: THREE.Vector3, q: THREE.Vector3, w: number, m: THREE.Material) => {
  const d = q.clone().sub(p), L = d.length(), mid = p.clone().add(q).multiplyScalar(0.5);
  const M = new THREE.Matrix4().compose(mid, new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d.normalize()), V(1, 1, 1));
  b.add(slab(L, w, w, M), m);
};
/** 1996's steel bridge over Gígjukvísl: BRIDGE.spans pony-truss spans ("span0".. , each a Group centred on its span
 *  at deck height) on concrete piers ("pier0".., each a Group at its foot, so it can topple) */
export function buildBridge(_o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), L = BRIDGE.span, T = BRIDGE.truss, hz = BRIDGE.width / 2;
  for (let i = 0; i < BRIDGE.spans; i++) {
    const s = new THREE.Group(), b = new Batch();
    s.name = "span" + i; s.position.set(BRIDGE.x0 + (i + 0.5) * L, BRIDGE.deck, ROAD_Z);
    b.add(box(V(-L / 2, -0.75, -hz), V(L / 2, -0.04, hz)), mat("deck", () => ({ color: "#8e8b86" })));
    b.add(quad(V(-L / 2, 0, 3.6), V(L / 2, 0, 3.6), V(L / 2, 0, -3.6), V(-L / 2, 0, -3.6), L / 12, 1), asphaltMat());
    for (const sz of [-1, 1]) { // a Warren truss each side: chords, sloped end posts, diagonals
      const z = sz * (hz + 0.15), P = 6, top = (k: number) => V(-L / 2 + (L * (k + 0.5)) / P, T, z);
      beam(b, V(-L / 2, -0.35, z), V(L / 2, -0.35, z), 0.55, steel());
      beam(b, top(0), top(P - 1), 0.45, steel());
      for (let k = 0; k < P; k++) {
        beam(b, V(-L / 2 + (L * k) / P, -0.2, z), top(k), 0.32, steel());
        beam(b, top(k), V(-L / 2 + (L * (k + 1)) / P, -0.2, z), 0.32, steel());
      }
    }
    for (let k = 0; k <= 6; k++) beam(b, V(-L / 2 + (L * k) / 6, -0.6, -hz), V(-L / 2 + (L * k) / 6, -0.6, hz), 0.3, steel()); // floor beams
    b.build(s);
    g.add(s);
  }
  for (let j = 0; j <= BRIDGE.spans; j++) {
    const p = new THREE.Group(), b = new Batch(), top = BRIDGE.deck - 0.75;
    p.name = "pier" + j; p.position.set(BRIDGE.x0 + j * L, -1.5, ROAD_Z);
    for (const sz of [-1, 1]) b.add(new THREE.CylinderGeometry(0.62, 0.7, top + 1.5, 14).translate(0, (top + 1.5) / 2, sz * 2.6), concreteMat());
    b.add(box(V(-0.9, top + 1.5 - 0.9, -hz - 0.4), V(0.9, top + 1.5, hz + 0.4)), concreteMat());
    b.build(p);
    g.add(p);
  }
  return g;
}

// ---------------- mountains ----------------
/** the far mountains' material: its haze thinned (x0.55 of the scene's fog), so at 5-10 km a massif keeps its rock,
 *  snow and talus tones and its form under the haze, not a flat grey wedge (rows 11, 26) */
const massifMat = () => {
  const m = mat("vcolMassif", () => ({ vertexColors: true }));
  if (m.userData.thinFog) return m;
  const base = m.onBeforeCompile, ck = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    base.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace("#include <fog_fragment>",
      "#ifdef USE_FOG\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, 0.55 * smoothstep(fogNear, fogFar, vFogDepth));\n#endif");
  };
  m.customProgramCacheKey = () => ck + "_fog055";
  m.userData.thinFog = true;
  return m;
};
const buildMountains = (root: THREE.Object3D, seed: number) => {
  const b = new Batch(), vc = massifMat();
  // Lómagnúpur: a mesa at the plain's west edge, sheer brown cliffs over a green-grey talus, a dusting of snow on top
  const lg = polarHill(1700, 34, 72, (r, a) => {
    const u = r / 1700, top = 680 * (1 + 0.04 * Math.sin(a * 3 + seed));
    return u < 0.42 ? top - 30 * u : u < 0.6 ? top * (1 - ((u - 0.42) / 0.18) ** 1.6 * 0.75) : top * 0.25 * Math.max(0, 1 - (u - 0.6) / 0.4) ** 1.4 - 4;
  }, (x, z, y, sl) => (y > 660 && noise(x * 0.3, z * 0.3) > 0.2 ? mixC("#e9edf0", "#cfd6db", 0.5 + 0.3 * noise(x, z, 2))
    : sl > 0.55 ? mixC("#5a4c44", "#4a3f3a", 0.5 + 0.5 * noise(z, x, 3)) : y > 120 ? mixC("#7d7462", "#6b6656", noise(x, z, 2)) : mixC("#72804f", "#5d6a44", 0.5 + 0.5 * noise(x, z, 1.5))));
  lg.translate(-6200, 0, -2300);
  b.add(lg, vc);
  // Öræfajökull: the great ice-capped volcano to the east, white above ~900 m; radial gullies (shaded ice and dark
  // rock ribs down its flanks) give it form under the haze
  const gully = (x: number, z: number) => { const a = Math.atan2(z, x); return (0.5 + 0.5 * Math.sin(a * 11 + 1.5 * Math.sin(a * 4 + seed))) ** 2; };
  const ok = polarHill(4200, 36, 72, (r, a) => 2000 * Math.max(0, 1 - r / 4200) ** 1.35 * (1 + 0.05 * Math.sin(a * 4 + seed)) - 5,
    (x, z, y, sl) => (y > 900 + 120 * noise(x, z, 0.3) ? mixC("#f2f5f8", "#d8e2ea", sl).lerp(C("#9fb2c6"), 0.55 * gully(x, z))
      : (sl > 0.5 ? C("#4e4644") : mixC("#6a6458", "#55603f", 0.5 + 0.5 * noise(x, z, 0.8))).lerp(C("#2c2726"), 0.5 * gully(x, z))));
  ok.translate(7800, 0, -4600);
  b.add(ok, vc);
  b.build(root);
};
