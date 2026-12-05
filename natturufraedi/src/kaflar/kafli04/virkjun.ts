// Kafli 4's set `virkjun` (rows 24-28), three sub-sets, each in its own frame:
// - lon: the highland reservoir behind its dam: a grey-and-moss plateau, the deep canyon below the dam with its glacial
//   river, the dam's rockfill face and crest road, the blue lake filling the valley to Brúarjökull's white dome, and
//   Snæfell's snowy peak;
// - sneid: a cake-slice cut through the mountain (the series' diagram grammar): layered basalt, the reservoir at the
//   left with the water's depth showing, the tunnel to the 400 m vertical shaft (SHAFT), the machine hall at its foot,
//   the tailrace out to the valley; and the five Hallgrímskirkjur stacked in front of the cut beside the shaft
//   (churches: setChurches shows 0..5), falling short of its top;
// - salur: the machine hall deep in the rock: a sprayed-rock vault, a row of generators, the front one open on its
//   huge wheel (turned per frame), a yellow crane, warm lamps, and the cables out to a tunnel along which glowing
//   pulses run (cast.ts).
import * as THREE from "three";
import { Batch, box, quad, roundBox, V, rp, C } from "../../shared/kit/batch";
import { polarHill } from "../../shared/kit/terrain";
import { withMacro, DAYLIGHT_FADE } from "../../shared/look/macro";
import { sm, vnoise } from "../../shared/math";
import { SHAFT, LAKE_Y, CHURCH_H, CHURCH_X, churchTop, type V3 } from "./geo";
import { highlandMacro, gravelTex, damTex, basaltTex, rockTex, rockfillTex } from "./paint";
import { ctex } from "../../shared/look/paint";
import { key } from "../../shared/kit/batch";
import { mat } from "./reykjavik";

/** soft ripple marks on the lake (512 x 512, an 80 m tile): white over a plain base, thin and sparse */
const rippleTex = () => ctex(key("04", "ripples"), 512, 512, (g, r) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 70; i++) { const x = r() * 512, y = r() * 512, w = 20 + r() * 50; g.strokeStyle = `rgba(${r() > 0.5 ? "255,255,255" : "150,170,190"},0.6)`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 3, x + w, y); g.stroke(); } });

const GRAV = C("#8e8a82"), GRAV2 = C("#76726c"), MOSS = C("#78845c"), SNOW = C("#f2f4f6"), SAND = C("#6e6a66");

// ---------------- lon: the reservoir and its dam ----------------
/** the lake's surface (lon frame) and the dam's crest */
export const LON = { lake: -3, crest: 4, canyon: -185 };
/** the plateau's ground at (x, z): rolling gravel, the lake's broad valley north of the dam (z < 0), the deep canyon
 *  south of it */
export const lonH = (x: number, z: number, seed = 4) => {
  const mx = 500 * Math.sin(z / 2600) - 300 * Math.sin(z / 900);
  let h = 18 + 22 * vnoise(x + seed * 500, z, 1 / 1800) + 10 * vnoise(x, z, 1 / 420);
  h -= 80 * (1 - sm(700, 2600, Math.abs(x - mx))) * sm(200, -200, z) * (1 - sm(-17000, -19000, z));
  h -= 205 * (1 - sm(55, 230, Math.abs(x - 30 * Math.sin(z / 300)))) * sm(-40, 40, z) * (1 - sm(9000, 11000, z));
  return h;
};
const SHORE = C("#c8bfaa");
/** the canyon's walls below the plateau: a warm olive-grey tuff (a neutral grey's shade under the clear sky's fill
 *  rendered violet, (61, 55, 70); this albedo's shade renders near-neutral) */
const TUFF = C("#7a786a"), SHADE_TUFF = C("#86804e");
/** the highland's tint: grey gravel in broad fields, darker on the slopes, sparse moss; a light band of washed sand
 *  and pebbles where the land meets the reservoir; the lake's bed below it; snow patches high up */
export const lonCol = (x: number, z: number, y: number, sl: number, s: number, c: THREE.Color) => {
  const v = vnoise(x + 70 * s, z, 1 / 600);
  c.copy(GRAV).lerp(GRAV2, 0.5 * sm(-0.2, 0.5, v) + 0.5 * sm(0.2, 0.5, sl)).lerp(MOSS, 0.5 * sm(0.3, 0.6, vnoise(x, z - 90 * s, 1 / 900)) * (1 - sm(0.2, 0.4, sl)));
  c.lerp(SAND, sm(LON.lake + 3, LON.lake - 1, y) * (1 - sm(-50, -120, y))).lerp(SNOW, sm(0.62, 0.75, vnoise(x, z, 1 / 1400)) * 0.7 * sm(30, 40, y));
  c.lerp(TUFF, 0.85 * sm(12, -20, y) * sm(0.15, 0.35, sl));
  return c.lerp(SHORE, 0.8 * sm(LON.lake - 1.5, LON.lake, y) * (1 - sm(LON.lake + 2, LON.lake + 5, y)));
};
export function buildLon(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), s = o.seed;
  g.name = "lon";
  const geo = polarHill(26000, 260, 360, () => 0, () => new THREE.Color());
  const p = geo.attributes.position as THREE.BufferAttribute, rr = (i: number) => Math.hypot(p.getX(i), p.getZ(i));
  // (polarHill's rings are even; pull them in toward the middle so the dam and canyon get the detail)
  for (let i = 0; i < p.count; i++) { const r = rr(i), k = r > 0 ? (26000 * (r / 26000) ** 2.4) / r : 0, x = p.getX(i) * k, z = p.getZ(i) * k - 1500; p.setXYZ(i, x, lonH(x, z, s), z); }
  geo.computeVertexNormals();
  const n = geo.attributes.normal as THREE.BufferAttribute, col = geo.attributes.color as THREE.BufferAttribute, c = new THREE.Color();
  // (the canyon's west wall, facing east (+x), stands in the shade on row 24's lens: under the sky's blue fill a grey
  // tuff there rendered violet, hue 273; a warm ochre-olive albedo on that face alone shades to a brown, and the sunlit
  // east wall keeps its calmer tuff)
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), sl = 1 - n.getY(i);
    lonCol(p.getX(i), p.getZ(i), y, sl, s, c);
    c.lerp(SHADE_TUFF, 0.85 * sm(0.08, 0.4, n.getX(i)) * sm(40, -10, y) * sm(0.12, 0.3, sl));
    col.setXYZ(i, c.r, c.g, c.b);
  }
  const gm = mat("highland", () => ({ vertexColors: true, map: rp(gravelTex()) }));
  if (!gm.userData.macro) { gm.userData.macro = true; withMacro(gm, rp(highlandMacro()), "k04highland", 300, 83, { fade: DAYLIGHT_FADE }); }
  (geo.attributes.uv as THREE.BufferAttribute).array.forEach((_, i, a) => { if (i % 2 === 0) { (a as Float32Array)[i] = p.getX(i / 2) / 3; (a as Float32Array)[i + 1] = p.getZ(i / 2) / 3; } });
  const ground = new THREE.Mesh(geo, gm); ground.name = "ground"; ground.receiveShadow = true; g.add(ground);
  // the lake behind the dam, and the grey glacial river in the canyon below it
  // (a milky, grey glacial blue with ripple marks: the clear day's grade lifts a water albedo's saturation a lot;
  // #4d86ad rendered (52, 154, 200) and #3a6f94 (21, 125, 176), saturation 0.88)
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(40000, 20000, 1, 1).rotateX(-Math.PI / 2).translate(0, LON.lake, -10008), mat("lake3", () => ({ color: "#68828f", map: rp(rippleTex()) })));
  (lake.geometry.attributes.uv as THREE.BufferAttribute).array.forEach((_, i, a) => { (a as Float32Array)[i] *= i % 2 ? 20000 / 80 : 40000 / 80; });
  lake.name = "lake"; lake.receiveShadow = true; g.add(lake);
  b.add(new THREE.PlaneGeometry(70, 9000).rotateX(-Math.PI / 2).translate(0, LON.canyon + 3, 4800), mat("river", () => ({ color: "#8a9aa2" })));
  // the dam: a rockfill bank across the canyon, its downstream face to the lens, a concrete crest with its road
  const face = mat("damRockfill", () => ({ map: rp(rockfillTex()), color: "#c2beb6" })), W0 = 140, W1 = 720, H = LON.crest - LON.canyon, run = 1.4 * H;
  b.add(quad(V(-W0, LON.canyon, run), V(W0, LON.canyon, run), V(W1 / 2, LON.crest, 6), V(-W1 / 2, LON.crest, 6), W1 / 40, Math.hypot(run, H) / 40), face);
  for (let k = 1; k < 4; k++) { const t = k / 4, y = LON.crest - H * t, z = 6 + run * t, w = W1 / 2 + (W0 - W1 / 2) * t; b.add(box(V(-w, y - 0.6, z - 4), V(w, y + 0.4, z + 4)), mat("berm2", () => ({ color: "#625e58" }))); } // its berms (dark lines across the face)
  // the spillway down the face's east side: a concrete chute with white water foaming down it, a stilling basin at the
  // toe; the scale and the work of the dam at a glance from the air
  const fp = (x: number, t: number, up: number): THREE.Vector3 => V(x, LON.crest - H * t + up, 6 + run * t + 0.7 * up);
  /** a strip down the face: x0..x1 at the crest, b0..b1 at the toe, `up` m proud of the face (wound to face the lens) */
  const chute = (x0: number, x1: number, b0: number, b1: number, up: number, m: THREE.Material) => b.add(quad(fp(b0, 1, up), fp(b1, 1, up), fp(x1, 0, up), fp(x0, 0, up)), m);
  // (inside the canyon walls' cover on row 24's lens: at the face's east edge the wall hid it)
  chute(155, 205, 50, 85, 1.2, mat("spillway", () => ({ color: "#b4b0a6" })));
  chute(166, 194, 58, 77, 1.6, mat("spillFoam", () => ({ map: rp(rippleTex()), color: "#dfe6e8" })));
  b.add(box(V(35, LON.canyon - 1, run - 10), V(100, LON.canyon + 1.5, run + 40)), mat("spillway", () => ({ color: "#b4b0a6" })));
  b.add(quad(V(43, LON.canyon + 1.6, run + 34), V(92, LON.canyon + 1.6, run + 34), V(92, LON.canyon + 1.6, run - 4), V(43, LON.canyon + 1.6, run - 4)), mat("spillFoam", () => ({ map: rp(rippleTex()), color: "#dfe6e8" })));
  // white railing posts along the crest's lake side, every 12 m
  for (let x = -W1 / 2 + 6; x < W1 / 2; x += 12) b.add(box(V(x - 0.15, LON.crest + 1.6, -7.6), V(x + 0.15, LON.crest + 3.6, -7.3)), mat("railPost", () => ({ color: "#ecebe6" })));
  b.add(box(V(-W1 / 2, LON.crest, -8), V(W1 / 2, LON.crest + 1.6, 6), 20), mat("crest", () => ({ map: rp(damTex()), color: "#dedcd6" })));
  b.add(box(V(-W1 / 2, LON.crest + 1.6, -8), V(W1 / 2, LON.crest + 2.8, -7), 20), mat("crest", () => ({ map: rp(damTex()), color: "#dedcd6" })));
  b.add(quad(V(-W1 / 2, LON.crest + 1.62, 5), V(W1 / 2, LON.crest + 1.62, 5), V(W1 / 2, LON.crest + 1.62, -6), V(-W1 / 2, LON.crest + 1.62, -6)), mat("crestRoad", () => ({ color: "#4a4a50" })));
  b.add(quad(V(-W1 / 2, LON.lake - 0.2, -8), V(W1 / 2, LON.lake - 0.2, -8), V(W1 / 2, LON.crest, -8), V(-W1 / 2, LON.crest, -8)), mat("damUp", () => ({ color: "#cfcdc6" })));
  // a scale cue: a yellow truck on the crest road, a white line down the road's middle
  const truck = new THREE.Group(), tb = new Batch(); truck.name = "truck";
  tb.add(box(V(-4, 0, -1.25), V(2.5, 3.2, 1.25)), mat("truckBox", () => ({ color: "#e9b949" }))); tb.add(box(V(2.6, 0, -1.25), V(5, 2.6, 1.25)), mat("truckCab", () => ({ color: "#d9453c" })));
  for (const x of [-3, -1.5, 3.8]) for (const z of [-1.3, 1.3]) tb.add(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 12).rotateX(Math.PI / 2).translate(x, 0.5, z), mat("tyreT", () => ({ color: "#2b2a30" })));
  tb.build(truck); truck.position.set(-90, LON.crest + 1.6, -1); g.add(truck);
  b.add(quad(V(-W1 / 2, LON.crest + 1.64, -0.6), V(W1 / 2, LON.crest + 1.64, -0.6), V(W1 / 2, LON.crest + 1.64, -0.2), V(-W1 / 2, LON.crest + 1.64, -0.2)), mat("roadLine", () => ({ color: "#f2f0ea" })));
  // Brúarjökull's white dome far to the north, and Snæfell's snowy peak to the west
  // (the dome a shade off white: at #eef2f6 it rendered at luma 0.92 under the clear day's key, at #d6dde6 0.89, and
  // at #bec7d2 a plain band of white haze along the horizon; dark medial moraines run down it, crevasse fields grey its
  // flanks and a brown moraine rims its margin)
  const ice = polarHill(9000, 30, 120, (r) => 820 * Math.max(0, 1 - (r / 9000) ** 2) ** 0.6 - 40, (x, z, y, sl, r) => {
    const k = r / 9000, a = Math.atan2(z, x), c = C("#b2bcc8").lerp(C("#96a6b8"), sm(0.6, 0.95, k) * 0.6 + sm(0.02, 0.1, sl) * 0.3);
    c.lerp(C("#8a9aae"), 0.6 * sm(0.55, 0.7, vnoise(x, z, 1 / 900)) * sm(0.3, 0.5, k));            // crevasse fields
    c.lerp(C("#6e6a64"), 0.75 * sm(0.88, 0.97, Math.abs(Math.sin(a * 2.5 + 0.4))) * sm(0.35, 0.55, k)); // medial moraines
    return c.lerp(C("#7e766a"), 0.8 * sm(0.84, 0.95, k));                                              // the margin's moraine
  });
  const glacier = new THREE.Mesh(ice, mat("glacier", () => ({ vertexColors: true }))); glacier.position.set(1500, lonH(1500, -19000, s) - 10, -19000); glacier.name = "glacier"; g.add(glacier);
  const pk = polarHill(5000, 30, 90, (r, a) => 1250 * Math.max(0, 1 - r / 5000) ** 1.4 * (1 + 0.08 * Math.sin(a * 3)), (x, z, y) => C("#6f6a66").lerp(C("#f2f4f6"), sm(500, 700, y)));
  const peak = new THREE.Mesh(pk, mat("snaefell", () => ({ vertexColors: true }))); peak.position.set(-10500, lonH(-10500, -12000, s) - 20, -12000); peak.name = "snaefell"; g.add(peak);
  b.build(g);
  return g;
}

// ---------------- sneid: the cut through the mountain ----------------
/** the cut's ground line (its top along x, cut frame): the reservoir's bed at the left, the plateau, the mountainside
 *  falling to the valley floor at the right */
export const CUT = { x0: -1000, x1: 1100, bottom: -900, depth: 260, bed: -48, valley: -462 };
export const cutTop = (x: number) => x < -360 ? CUT.bed + 4 * Math.sin(x / 70) : x < -320 ? CUT.bed + (8 - CUT.bed) * sm(-360, -320, x) : 8 + 6 * Math.sin(x / 90) - 470 * sm(160, 900, x) + 10 * Math.sin(x / 60) * sm(160, 600, x);
/** the machine hall's cavity in the cut (x0..x1, y0..y1) and the tunnels' lines */
export const HALL = { x0: SHAFT.x - 30, x1: SHAFT.x + 150, y0: SHAFT.bottom - 34, y1: SHAFT.bottom + 6 };
export function buildSneid(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), s = o.seed;
  g.name = "sneid";
  // the cut face: a strip per column from the bottom to the ground line, the basalt mapped across it
  const NX = 210, fp: number[] = [], fu: number[] = [], fi: number[] = [], W = CUT.x1 - CUT.x0, Hh = 20 - CUT.bottom;
  for (let i = 0; i <= NX; i++) { const x = CUT.x0 + (W * i) / NX, t = cutTop(x); for (const y of [CUT.bottom, t]) { fp.push(x, y, 0); fu.push(i / NX * 2, (y - CUT.bottom) / Hh); } if (i) { const a = (i - 1) * 2; fi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute("uv", new THREE.Float32BufferAttribute(fu, 2)); fg.setIndex(fi); fg.computeVertexNormals();
  const faceM = mat("cutFace", () => ({ map: rp(basaltTex(W, Hh)) }));
  const face = new THREE.Mesh(fg, faceM); face.name = "cutFace"; face.receiveShadow = true; g.add(face);
  // the land behind the cut: its top running back from the ground line, a little rolling; the valley beyond the right
  const NZ = 40, lp: number[] = [], lc: number[] = [], lu: number[] = [], li: number[] = [], c = new THREE.Color();
  for (let k = 0; k <= NZ; k++) for (let i = 0; i <= NX; i++) {
    const x = CUT.x0 + (W * i) / NX, z = -((k / NZ) ** 1.6) * 7000, y = cutTop(x) + (k ? 12 * vnoise(x + s * 100, z, 1 / 500) * sm(-30, -300, z) : 0);
    lp.push(x, y, z); lu.push(x / 3, z / 3);
    c.copy(GRAV).lerp(MOSS, 0.45 * sm(0.2, 0.6, vnoise(x, z, 1 / 300))).lerp(SAND, x < -330 ? 1 : 0); lc.push(c.r, c.g, c.b);
  }
  for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { const a = k * (NX + 1) + i, bb = a + 1, cc = a + NX + 1, d = cc + 1; li.push(a, bb, cc, bb, d, cc); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute("color", new THREE.Float32BufferAttribute(lc, 3)); lg.setAttribute("uv", new THREE.Float32BufferAttribute(lu, 2)); lg.setIndex(li); lg.computeVertexNormals();
  const gm = mat("cutLand", () => ({ vertexColors: true, map: rp(gravelTex()) }));
  if (!gm.userData.macro) { gm.userData.macro = true; withMacro(gm, rp(highlandMacro()), "k04cutLand", 300, 83, { fade: DAYLIGHT_FADE }); }
  const land = new THREE.Mesh(lg, gm); land.name = "land"; land.receiveShadow = true; g.add(land);
  b.add(new THREE.PlaneGeometry(6000, 9000).rotateX(-Math.PI / 2).translate(CUT.x1 + 3000, CUT.valley - 2, -4500), mat("valley", () => ({ color: "#78845c" })));
  // the reservoir: its surface running back, and the water's cut face (deep blue, lighter at the top)
  const water = mat("lakeWater", () => ({ color: "#3f86c2" }));
  b.add(new THREE.PlaneGeometry(CUT.x0 + 330 + 4000, 7000).rotateX(-Math.PI / 2).translate((CUT.x0 - 4000 - 330) / 2, LAKE_Y, -3500), water);
  b.add(quad(V(CUT.x0, CUT.bed - 6, 0.3), V(-330, CUT.bed - 6, 0.3), V(-330, LAKE_Y, 0.3), V(CUT.x0, LAKE_Y, 0.3)), mat("lakeCut", () => ({ color: "#2f6fae" })));
  b.add(quad(V(CUT.x0, LAKE_Y - 8, 0.5), V(-330, LAKE_Y - 8, 0.5), V(-330, LAKE_Y, 0.5), V(CUT.x0, LAKE_Y, 0.5)), mat("lakeCutTop", () => ({ color: "#5aa2d8" })));
  // the tunnels, the shaft and the hall: dark channels cut into the face (just in front of it), water-blue inside
  const dark = mat("tunnel", () => ({ color: "#1d2433" })), wet = mat("tunnelWater", () => ({ color: "#2f6fae" })), rim = mat("tunnelRim", () => ({ color: "#3a3440" }));
  const channel = (x0: number, y0: number, x1: number, y1: number, w: number, m: THREE.Material, z = 0.8) => {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = (-dy / l) * w / 2, ny = (dx / l) * w / 2;
    b.add(quad(V(x0 - nx, y0 - ny, z), V(x1 - nx, y1 - ny, z), V(x1 + nx, y1 + ny, z), V(x0 + nx, y0 + ny, z)), m);
  };
  channel(-330, CUT.bed + 2, SHAFT.x, SHAFT.top, 12, dark); channel(-330, CUT.bed + 2, SHAFT.x, SHAFT.top, 6, wet, 1.0);
  channel(SHAFT.x, SHAFT.top + 4, SHAFT.x, SHAFT.bottom, SHAFT.r * 2 + 4, rim); channel(SHAFT.x, SHAFT.top + 2, SHAFT.x, SHAFT.bottom, SHAFT.r * 2, dark, 1.0);
  channel(HALL.x1, HALL.y0 + 6, CUT.x1 - 60, CUT.valley + 3, 12, dark); channel(HALL.x1, HALL.y0 + 6, CUT.x1 - 60, CUT.valley + 3, 6, wet, 1.0);
  b.add(quad(V(HALL.x0 - 2, HALL.y0 - 2, 0.7), V(HALL.x1 + 2, HALL.y0 - 2, 0.7), V(HALL.x1 + 2, HALL.y1 + 2, 0.7), V(HALL.x0 - 2, HALL.y1 + 2, 0.7)), rim);
  b.add(quad(V(HALL.x0, HALL.y0, 0.9), V(HALL.x1, HALL.y0, 0.9), V(HALL.x1, HALL.y1, 0.9), V(HALL.x0, HALL.y1, 0.9)), mat("hallLit", () => ({ color: "#f2c878", emissive: new THREE.Color(0.9, 0.62, 0.3), emissiveIntensity: 0.6 })));
  for (let i = 0; i < 4; i++) { const x = HALL.x0 + 24 + i * 38; b.add(new THREE.CylinderGeometry(11, 11, 8, 20, 1, false, 0, Math.PI).rotateY(-Math.PI / 2).translate(x, HALL.y0 + 4, 1), mat("unit", () => ({ color: "#e9b949" }))); }
  // the five churches stacked in front of the cut, beside the shaft
  const ch = new THREE.Group(); ch.name = "churches";
  for (let i = 0; i < 5; i++) { const c1 = church(); c1.name = "church" + i; c1.position.set(CHURCH_X, churchTop(i), 40); ch.add(c1); }
  ch.traverse((m) => { if ((m as THREE.Mesh).isMesh) (m as THREE.Mesh).castShadow = false; }); // (no shadow ghosts on the cut)
  g.add(ch);
  b.build(g);
  return g;
}
/** show the first n (0..5, fractional: the next one dropping into place) of the stacked churches */
export function setChurches(g: THREE.Object3D, n: number) {
  for (let i = 0; i < 5; i++) {
    const c = g.getObjectByName("church" + i)!, k = Math.max(0, Math.min(1, n - i));
    c.visible = k > 0; c.position.y = churchTop(i) + (1 - k) * 60;
  }
}
/** Hallgrímskirkja's front, CHURCH_H tall (its foot at y = 0, facing +z): the tall middle tower, its stepped wings
 *  falling either side like basalt columns, the nave behind; pale concrete */
export const church = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch(), m = mat("churchConcrete", () => ({ color: "#e9e7e1" })), d = mat("churchDark", () => ({ color: "#3e4152" })), cu = mat("churchCopper", () => ({ color: "#6fa89a" }));
  const H = CHURCH_H, T = 0.8 * H;
  // the tower: a tall shaft, its belfry openings and clock, the slim copper-green spire with its cross
  b.add(box(V(-4.6, 0, -5), V(4.6, T, 5)), m);
  b.add(box(V(-2.2, T - 13, 5), V(2.2, T - 4, 5.2)), d);
  b.add(new THREE.CylinderGeometry(2.0, 2.0, 0.3, 20).rotateX(Math.PI / 2).translate(0, T - 18, 5.15), d);
  b.add(new THREE.ConeGeometry(3.2, H - T - 2.5, 4).rotateY(Math.PI / 4).translate(0, T + (H - T - 2.5) / 2, 0), cu);
  b.add(box(V(-0.3, H - 3, -0.3), V(0.3, H, 0.3)), d); b.add(box(V(-1.3, H - 2.1, -0.3), V(1.3, H - 1.5, 0.3)), d);
  // the stepped wings either side, like basalt columns, each step a column set back a little
  for (let k = 0; k < 4; k++) {
    const x0 = 4.6 + 4.4 * k, x1 = x0 + 4.4, h = T * (0.8 - 0.19 * k);
    for (const sx of [-1, 1]) {
      b.add(box(V(sx > 0 ? x0 : -x1, 0, -4 + 0.5 * k), V(sx > 0 ? x1 : -x0, h, 4 - 0.5 * k)), m);
      b.add(box(V(sx > 0 ? x0 : -x0 - 0.4, h * 0.12, 4.05 - 0.5 * k), V(sx > 0 ? x0 + 0.4 : -x0, h * 0.95, 4.15 - 0.5 * k)), d);
    }
  }
  // the nave behind, its door
  b.add(box(V(-13, 0, -64), V(13, H * 0.33, -5)), m);
  b.add(box(V(-2.6, 0, 5), V(2.6, 9, 5.2)), d);
  b.build(g);
  g.rotation.y = 0.35;
  return g;
};

// ---------------- salur: the machine hall ----------------
/** the hall (salur frame): its floor, length (x), half width (z), wall height and vault top; the generators' middles;
 *  the open one's wheel; the cables to the tunnel portal at the far end */
export const SALUR = { x0: -14, x1: 84, half: 9, wall: 15, top: 23, units: [0, 26, 52], wheel: { r: 4.6, y: -1.2 }, cableZ: 8.4, cableY: [3.4, 4.2, 5.0] };
export function buildSalur(_o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), b0 = new Batch(), S = SALUR, rock = mat("cavern", () => ({ map: rp(rockTex()), color: "#c4c0b8" }));
  g.name = "salur";
  // floor (polished, with yellow safety lines), walls, the vault (a half-ellipse in 24 strips), the far portal
  // (the floor round the open pit: a square hole over it, its corners closed by a ring)
  const fl = mat("hallFloor", () => ({ color: "#8f9a92" })), P0 = S.units[0], ph = 6;
  for (const [a, c, za, zb] of [[S.x0, P0 - ph, -S.half, S.half], [P0 + ph, S.x1, -S.half, S.half], [P0 - ph, P0 + ph, ph, S.half], [P0 - ph, P0 + ph, -S.half, -ph]] as const)
    b0.add(quad(V(a, 0, zb), V(c, 0, zb), V(c, 0, za), V(a, 0, za), (c - a) / 8, (zb - za) / 8), fl);
  b0.add(new THREE.RingGeometry(5.8, 8.6, 48).rotateX(-Math.PI / 2).translate(P0, 0.002, 0), fl);
  for (const z of [-S.half + 2, S.half - 2]) b0.add(quad(V(S.x0, 0.01, z + 0.12), V(S.x1, 0.01, z + 0.12), V(S.x1, 0.01, z - 0.12), V(S.x0, 0.01, z - 0.12)), mat("safety", () => ({ color: "#e9b949" })));
  for (const z of [-S.half, S.half]) b0.add(quad(V(z < 0 ? S.x0 : S.x1, 0, z), V(z < 0 ? S.x1 : S.x0, 0, z), V(z < 0 ? S.x1 : S.x0, S.wall, z), V(z < 0 ? S.x0 : S.x1, S.wall, z), (S.x1 - S.x0) / 8, S.wall / 8), rock);
  for (let i = 0; i < 24; i++) {
    const a0 = (i / 24) * Math.PI, a1 = ((i + 1) / 24) * Math.PI, z0 = -S.half * Math.cos(a0), z1 = -S.half * Math.cos(a1), y0 = S.wall + (S.top - S.wall) * Math.sin(a0), y1 = S.wall + (S.top - S.wall) * Math.sin(a1);
    b0.add(quad(V(S.x1, y0, z0), V(S.x0, y0, z0), V(S.x0, y1, z1), V(S.x1, y1, z1), (S.x1 - S.x0) / 8, 0.4), rock);
  }
  b0.add(quad(V(S.x0, 0, S.half), V(S.x0, 0, -S.half), V(S.x0, S.top, -S.half), V(S.x0, S.top, S.half), 2, 3), rock);
  b0.add(quad(V(S.x1, 0, -S.half), V(S.x1, 0, S.half), V(S.x1, S.top, S.half), V(S.x1, S.top, -S.half), 2, 3), rock);
  b.add(box(V(S.x1 - 0.5, 0, S.half - 7), V(S.x1 - 0.4, 6.5, S.half - 1)), mat("portal", () => ({ color: "#151923" })));
  // the generators: round housings with yellow tops and red rings; the front one open on its pit and wheel
  const yellow = mat("genTop", () => ({ color: "#e9b949" })), red = mat("genRing", () => ({ color: "#c8402f" })), steel = mat("genSteel", () => ({ color: "#7d8a96" }));
  for (const ux of S.units.slice(1)) {
    b.add(new THREE.CylinderGeometry(5.6, 5.8, 2.4, 40).translate(ux, 1.2, 0), steel); b.add(new THREE.CylinderGeometry(4.4, 5.6, 1.0, 40).translate(ux, 2.9, 0), yellow);
    b.add(new THREE.TorusGeometry(5.65, 0.18, 6, 40).rotateX(Math.PI / 2).translate(ux, 2.4, 0), red); b.add(new THREE.CylinderGeometry(1.2, 1.4, 1.2, 20).translate(ux, 4.0, 0), steel);
  }
  const ux = S.units[0];
  b.add(new THREE.CylinderGeometry(5.8, 5.8, 3.2, 40, 1, true).translate(ux, -1.6, 0), mat("pitWall", () => ({ color: "#5f6a74", side: THREE.DoubleSide })));
  b.add(new THREE.CircleGeometry(5.8, 40).rotateX(-Math.PI / 2).translate(ux, -3.2, 0), mat("pitFloor", () => ({ color: "#2b313a" })));
  b.add(new THREE.TorusGeometry(5.9, 0.1, 6, 48).rotateX(Math.PI / 2).translate(ux, 1.1, 0), yellow);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; b.add(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 6).translate(ux + Math.cos(a) * 5.9, 0.55, Math.sin(a) * 5.9), yellow); }
  const wheel = new THREE.Group(), wb = new Batch(); wheel.name = "wheel";
  const blue = mat("wheelBlue", () => ({ color: "#2f6fb5" })), hub = mat("wheelHub", () => ({ color: "#d9dde3" }));
  wb.add(new THREE.TorusGeometry(S.wheel.r, 0.32, 8, 48).rotateX(Math.PI / 2), blue);
  wb.add(new THREE.CylinderGeometry(1.0, 1.0, 1.2, 24), hub);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; wb.add(box(V(0.9, -0.45, -0.18), V(S.wheel.r, 0.45, 0.18)).rotateX(0.5).rotateY(a), i % 2 ? blue : hub); }
  wb.add(new THREE.CylinderGeometry(0.5, 0.5, 4.0, 16).translate(0, 2.3, 0), hub);
  wb.build(wheel); wheel.position.set(ux, S.wheel.y, 0); g.add(wheel);
  // the crane on its rails, the lamps under the vault, the cables along the right wall to the portal
  b.add(box(V(S.x0, 13.2, -S.half), V(S.x1, 13.8, -S.half + 0.6)), steel); b.add(box(V(S.x0, 13.2, S.half - 0.6), V(S.x1, 13.8, S.half)), steel);
  b.add(box(V(30, 13.8, -S.half + 0.3), V(31.6, 15.0, S.half - 0.3)), yellow); b.add(box(V(29.6, 12.4, -1.0), V(32, 13.8, 1.0)), yellow);
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 6, 6).translate(30.8, 9.4, 0), steel); b.add(roundBox(0.8, 0.5, 0.5, 0.1, 2).translate(30.8, 6.3, 0), red);
  const lampM = mat("glow-hallLamp", () => ({ color: "#fff2d6", emissive: new THREE.Color(3.0, 2.3, 1.4), emissiveIntensity: 1 }));
  for (let x = S.x0 + 6; x < S.x1; x += 12) for (const z of [-4.5, 4.5]) { const m = new THREE.Mesh(roundBox(1.4, 0.3, 0.5, 0.1, 2).translate(x, S.top - 2.2 + (Math.abs(z) > 4 ? -1.2 : 0), z), lampM); m.castShadow = false; g.add(m); }
  const cable = mat("hallCable", () => ({ color: "#2b2d34" }));
  for (const y of S.cableY) b.add(new THREE.CylinderGeometry(0.16, 0.16, S.x1 - ux, 10).rotateZ(Math.PI / 2).translate((S.x1 + ux) / 2, y, S.cableZ), cable);
  for (let x = ux; x < S.x1; x += 6) b.add(box(V(x - 0.1, 3.0, S.cableZ - 0.1), V(x + 0.1, 5.4, S.half)), steel);
  b0.build(g, false, true); b.build(g);
  return g;
}
