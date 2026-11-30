// Kafli 6's set `heidi`: Hellisheiði, the mossy lava heath round the Carbfix wells, in summer (2013, today) or under the
// thin snow of 2012. The ground is a graded polar grid round the wells: broad soft fields of woolly moss over gentle
// hummocks and lava swells (non-periodic vnoise), the dark lava showing in soft masses, moss-capped lava boulders
// scattered on the lava, a band of low moss-capped lava hummocks round the pads and domes, gravel pads and the pipes'
// gravel tracks; Skarðsmýrarfjall,
// Húsmúli and Hengill rise to the north and north-east. The steam pipes run from the production wells' silver huts to
// the plant on their supports with their expansion arches; Hellisheiðarvirkjun (buildPlant) stands on its levelled
// site some 750 m north-east: the power house and its turbine hall, the office wing, the row of cooling towers
// with their fan stacks, the separators and the silencers. The steam itself is the cast's cards (cast.ts). Daylight
// pack: the ground's near map and macro fade with distance (DAYLIGHT_FADE).
import * as THREE from "three";
import { Batch, box, quad, roundBox, V, rp, C, key, kmat } from "../../shared/kit/batch";
import { gradedPolarGround } from "../../shared/kit/terrain";
import { withMacro, DAYLIGHT_FADE } from "../../shared/look/macro";
import { sm, vnoise, hh } from "../../shared/math";
import { heathH, trackK, padK, PIPES, pipeAt, pipeLength, PIPE_R, PIPE_LIFT, PLANT, PLANT_PARTS, HEATH_R, SEED, HUMMOCKS } from "./geo";
import { mossNearTex, snowNearTex, heathMacro, snowMacro, plantWallTex, louvreTex, corrugTex } from "./paint";

export const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(key("06", name), make);
export type Season = "sumar" | "vetur";

// the woolly moss's grey-greens (sage crowns, olive hollows), the lava showing dark between the cushions, the pads' and
// tracks' gravel; the mountains: mossy feet, brown-grey scree and dark rock up high, snow in Hengill's gullies
/** the summer moss (hraungambri, the woolly fringe-moss on the lava): grey-greens, a little toward blue-green (the look
 *  chain lifts their chroma, so they land grey-green on screen, not lawn): pale crowns, the body, the hollows, the
 *  mountains' mossy feet */
export const MOSS = { light: "#a4b09a", mid: "#869678", dark: "#5e6a54", slope: "#7a866c" } as const;
const MOSS_L = C(MOSS.light), MOSS_M = C(MOSS.mid), MOSS_D = C(MOSS.dark), LAVA = C("#4d4d54"), GRAVEL = C("#9a958e");
const SCREE = C("#8e8274"), ROCK = C("#5e5650"), SLOPE_MOSS = C(MOSS.slope), SNOW = C("#eef2f6"), SNOW_SH = C("#dfe6ee"), MOSS_SNOW = C("#7d8a6c");
/** the heath's colour at a ground point (vertex colour): summer moss in broad soft fields (paler sage on the swells and
 *  the hummocks' crowns, olive in the hollows), the dark lava showing through in soft masses between the cushions,
 *  the gravel of the pads and tracks; the mountains' mossy feet, brown-grey scree and dark rock on their steep
 *  flanks, snow lying in Hengill's high gullies; in winter the same land under a thin snow, the moss showing through
 *  on the crowns and the steep rock dark */
export const heathCol = (x: number, z: number, y: number, slope: number, season: Season, c: THREE.Color, seed = SEED) => {
  const v = vnoise(x + seed * 31, z, 1 / 140), crown = vnoise(x, z + seed * 17, 1 / 7), mtn = sm(30, 140, y), lava = sm(0.25, 0.55, vnoise(x - seed * 11, z, 1 / 110)) * (1 - mtn);
  if (season === "sumar") {
    c.copy(MOSS_M).lerp(MOSS_L, 0.6 * sm(-0.2, 0.55, v) + 0.25 * sm(0.1, 0.6, crown)).lerp(MOSS_D, 0.55 * sm(0.1, -0.5, v));
    c.lerp(LAVA, 0.62 * lava + 0.3 * sm(0.4, 0.75, -crown) * lava);
    c.lerp(SLOPE_MOSS, mtn * 0.7).lerp(SCREE, Math.max(sm(160, 360, y), sm(0.035, 0.1, slope)) * mtn * 0.85).lerp(ROCK, sm(0.1, 0.24, slope) * mtn * 0.85);
    c.lerp(SNOW, sm(470, 560, y + 70 * vnoise(x, z, 1 / 260)) * sm(0.2, 0.6, slope + 0.3 * vnoise(x, z, 1 / 150)) * 0.95);
  } else {
    c.copy(SNOW).lerp(SNOW_SH, 0.5 * sm(-0.3, 0.4, v)).lerp(MOSS_SNOW, 0.55 * sm(0.25, 0.65, crown) * sm(-0.1, 0.4, v) * (1 - mtn)).lerp(LAVA, 0.25 * lava * sm(0.3, 0.7, crown));
    c.lerp(ROCK, sm(0.1, 0.24, slope) * mtn * 0.75).lerp(MOSS_SNOW, 0.35 * sm(0.4, 0.7, vnoise(x, z, 1 / 600)) * mtn * (1 - sm(300, 420, y)));
  }
  const gk = Math.max(padK(x, z), 0.85 * trackK(x, z));
  if (gk > 0) c.lerp(season === "sumar" ? GRAVEL : C("#e4e8ec"), gk);
  return c;
};

/** the heath's ground material (vertex colours x the near moss, or the snow, x the broad macro; the daylight pack's
 *  distance fade), the same wherever the heath's ground is drawn (the cut's surface too) */
export const heathMat = (season: Season) => {
  const summer = season === "sumar", gm = mat(summer ? "heathS" : "heathW", () => ({ vertexColors: true, map: rp(summer ? mossNearTex() : snowNearTex()) }));
  if (!gm.userData.macro) { gm.userData.macro = true; withMacro(gm, rp(summer ? heathMacro() : snowMacro()), summer ? "k06heath" : "k06snow", 300, 83, { fade: DAYLIGHT_FADE }); }
  return gm;
};

/** the heath as a Group (named parts: ground, pipes, supports, huts, plant) */
export function buildHeidi(o: { seed: number; season: Season }): THREE.Group {
  const g = new THREE.Group(), s = o.seed, b = new Batch();
  g.name = "heidi-" + o.season;
  const geo = gradedPolarGround({ centre: [0, 0], rMax: HEATH_R, step: [1.6, 0.02], na: 384, uvScale: 6, height: (x, z) => heathH(x, z, s), colour: (x, z, y, sl, c) => heathCol(x, z, y, sl, o.season, c, s) });
  const summer = o.season === "sumar", gm = heathMat(o.season);
  const ground = new THREE.Mesh(geo, gm); ground.name = "ground"; ground.receiveShadow = true; ground.matrixAutoUpdate = false; g.add(ground);
  // ---- the steam pipes: aluminium-clad, on short H-frames every 8 m, up over their expansion arches ----
  const pipes = new THREE.Group(), pb = new Batch(), sb = new Batch(); pipes.name = "pipes";
  const clad = mat("pipeClad", () => ({ color: "#c7ccd3" })), steel = mat("support", () => ({ color: "#4f545c" }));
  for (const P of PIPES) {
    const L = pipeLength(P), n = Math.ceil(L / 4), pts: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) { const p = pipeAt(P, i / n); pts.push(V(p[0], p[1], p[2])); }
    pb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), n * 2, PIPE_R, 12, false), clad);
    for (let d = 6; d < L - 4; d += 8) {
      const p = pipeAt(P, d / L), gy = heathH(p[0], p[2], s), top = p[1] - PIPE_R;
      for (const side of [-0.4, 0.4]) sb.add(box(V(p[0] + side - 0.07, gy - 0.3, p[2] - 0.07), V(p[0] + side + 0.07, top, p[2] + 0.07)), steel);
      sb.add(box(V(p[0] - 0.5, top - 0.12, p[2] - 0.12), V(p[0] + 0.5, top, p[2] + 0.12)), steel);
    }
  }
  pb.build(pipes); sb.build(pipes); g.add(pipes);
  // ---- the production wells' silver huts where the pipes start, a short steam stack beside each ----
  const huts = new THREE.Group(); huts.name = "huts";
  const silver = mat("hut", () => ({ color: "#d7dbe0", map: rp(corrugTex()) })), roof = mat("hutRoof", () => ({ color: summer ? "#8a929c" : "#f2f4f7" }));
  for (const [i, P] of PIPES.entries()) {
    const [x, z] = P.pts[0], y = heathH(x, z, s), a = Math.atan2(P.pts[1][0] - x, P.pts[1][1] - z);
    const m = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(a + Math.PI / 2));
    b.add(box(V(-3, 0, -2.4), V(3, 4.2, 2.4), 2.4).applyMatrix4(m), silver);
    b.add(new THREE.CylinderGeometry(0.01, 3.4, 1.4, 4, 1).rotateY(Math.PI / 4).scale(1.05, 1, 0.82).translate(0, 4.9, 0).applyMatrix4(m), roof);
    b.add(new THREE.CylinderGeometry(0.5, 0.6, 7 + 2 * hh(i, 3), 12).translate(4.6, 3.6, 0).applyMatrix4(m), mat("stack", () => ({ color: "#9aa2ab" })));
  }
  b.build(huts); g.add(huts);
  // ---- lava boulders round the wells: dark low-poly blocks, moss on their tops (in winter, snow), sparse accents ----
  const rocks = new THREE.Group(), rb = new Batch(); rocks.name = "rocks";
  const rockM = mat("lavaRock", () => ({ color: "#57565c" })), capM = mat(summer ? "rockMoss3" : "rockSnow", () => ({ color: summer ? "#8a9a7e" : "#eef2f6" }));
  for (let i = 0, n = 0; i < 900 && n < 170; i++) {
    const r = 18 + 300 * hh(i, s + 21) ** 1.4, a = 6.283 * hh(i, s + 22), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (padK(x, z) > 0.01 || trackK(x, z) > 0.01 || vnoise(x - s * 11, z, 1 / 110) < 0.12) continue; // on the lava, off the pads and tracks
    n++;
    const sz = 0.5 + 1.3 * hh(i, s + 23) ** 2, y = heathH(x, z, s), m = new THREE.Matrix4().makeTranslation(x, y + 0.15 * sz, z).multiply(new THREE.Matrix4().makeRotationY(6.283 * hh(i, s + 24))).multiply(new THREE.Matrix4().makeScale(sz * 1.3, sz * 0.62, sz));
    rb.add(new THREE.DodecahedronGeometry(0.75, 0).applyMatrix4(m), rockM);
    rb.add(new THREE.SphereGeometry(0.62, 10, 4, 0, 6.283, 0, 1.1).applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0.22, 0).premultiply(m)), capM);
  }
  rb.build(rocks); g.add(rocks);
  // ---- the near lava round the pads and domes: low lava hummocks, dark rock showing at their sides and in the cracks,
  // a cushion of moss (in winter, snow) on each; near-lens accents with ink, the far heath stays broad tones ----
  const hums = new THREE.Group(), hb = new Batch(); hums.name = "hummocks";
  const cushion = mat(summer ? "mossCushion2" : "snowCushion", () => ({ color: summer ? "#8a9a7e" : "#eef2f6" }));
  for (const [i, h] of HUMMOCKS.entries()) {
    const y = heathH(h.x, h.z, s), m = new THREE.Matrix4().makeTranslation(h.x, y - 0.12 * h.h, h.z).multiply(new THREE.Matrix4().makeRotationY(h.yaw));
    hb.add(new THREE.DodecahedronGeometry(0.5, 0).applyMatrix4(new THREE.Matrix4().makeScale(h.w * 0.94, h.h * 0.9, h.d * 0.94)).translate(0, 0.3 * h.h, 0).applyMatrix4(m), rockM);
    const cap = new THREE.SphereGeometry(0.5, 16, 7, 0, 6.283, 0, 1.2 + 0.25 * hh(i, 87)).applyMatrix4(new THREE.Matrix4().makeScale(h.w, h.h * 1.5, h.d));
    hb.add(cap.translate(0.05 * h.w * (hh(i, 88) - 0.5), 0.28 * h.h, 0).applyMatrix4(m), cushion);
  }
  hb.build(hums); g.add(hums);
  const plant = buildPlant({ seed: s, snow: !summer }); g.add(plant);
  return g;
}

/** Hellisheiðarvirkjun on its levelled site, in its own frame (local +z faces the wells), placed and turned by PLANT */
export function buildPlant(o: { seed: number; snow?: boolean }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), P = PLANT_PARTS;
  g.name = "plant";
  g.position.set(...PLANT.at); g.rotation.y = PLANT.yaw;
  const wall = mat("plantWall", () => ({ map: rp(plantWallTex()) })), roofM = mat(o.snow ? "plantRoofW" : "plantRoof", () => ({ color: o.snow ? "#eef1f4" : "#4c525c" }));
  const grey = mat("plantGrey", () => ({ color: "#d2d6db" })), teal = mat("plantTeal", () => ({ color: "#2f8a7a" })), glass = mat("plantGlass", () => ({ color: "#3d4a5e" }));
  const block = (q: { x0: number; x1: number; z0: number; z1: number; h: number }, m: THREE.Material, tile: number) => {
    b.add(box(V(q.x0, -1, q.z0), V(q.x1, q.h, q.z1), tile), m);
    b.add(box(V(q.x0 - 0.8, q.h, q.z0 - 0.8), V(q.x1 + 0.8, q.h + 1.2, q.z1 + 0.8)), roofM);
  };
  block(P.house, wall, 40); block(P.hall, wall, 40);
  // the office wing: glass front under a teal band
  b.add(box(V(P.office.x0, -1, P.office.z0), V(P.office.x1, P.office.h, P.office.z1)), grey);
  b.add(quad(V(P.office.x0 + 2, 1, P.office.z1 + 0.05), V(P.office.x1 - 2, 1, P.office.z1 + 0.05), V(P.office.x1 - 2, P.office.h - 2.5, P.office.z1 + 0.05), V(P.office.x0 + 2, P.office.h - 2.5, P.office.z1 + 0.05)), glass);
  b.add(box(V(P.office.x0, P.office.h - 2.4, P.office.z1), V(P.office.x1, P.office.h, P.office.z1 + 0.3)), teal);
  b.add(box(V(P.office.x0 - 0.5, P.office.h, P.office.z0 - 0.5), V(P.office.x1 + 0.5, P.office.h + 0.8, P.office.z1 + 0.5)), roofM);
  // the cooling towers: one long louvred block of cells, a fan stack on each
  const T = P.towers, cw = (T.x1 - T.x0) / T.cells, lv = mat("louvre", () => ({ map: rp(louvreTex()) }));
  b.add(box(V(T.x0, -1, T.z0), V(T.x1, T.h, T.z1), 22), lv);
  b.add(box(V(T.x0 - 0.5, T.h, T.z0 - 0.5), V(T.x1 + 0.5, T.h + 0.6, T.z1 + 0.5)), grey);
  const fan = mat("fanStack", () => ({ color: "#9aa2ab" })), mouth = mat("fanMouth", () => ({ color: "#3a3f48" }));
  for (let i = 0; i < T.cells; i++) {
    const x = T.x0 + cw * (i + 0.5), z = (T.z0 + T.z1) / 2;
    b.add(new THREE.CylinderGeometry(T.stackR, T.stackR * 1.15, T.stackH, 24, 1, true).translate(x, T.h + T.stackH / 2 + 0.3, z), fan);
    b.add(new THREE.CircleGeometry(T.stackR * 0.98, 24).rotateX(-Math.PI / 2).translate(x, T.h + T.stackH - 0.4, z), mouth);
  }
  // the separators (tall white vessels with domed tops) and the two silencers (wide concrete drums, open topped)
  const S = P.separators, sep = mat("separator", () => ({ color: "#e2e5e8" }));
  for (let i = 0; i < S.n; i++) { const x = S.x + (i % 2) * 8, z = S.z + Math.floor(i / 2) * 8; b.add(new THREE.CylinderGeometry(S.r, S.r, S.h, 20).translate(x, S.h / 2, z), sep); b.add(new THREE.SphereGeometry(S.r, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, S.h, z), sep); }
  const Si = P.silencers, conc = mat("silencer", () => ({ color: "#a7a39c" }));
  for (let i = 0; i < Si.n; i++) { const x = Si.x + 14 * i; b.add(new THREE.CylinderGeometry(Si.r, Si.r * 1.08, Si.h, 28, 1, true).translate(x, Si.h / 2, Si.z), conc); b.add(new THREE.CircleGeometry(Si.r * 0.98, 28).rotateX(-Math.PI / 2).translate(x, Si.h - 1.2, Si.z), mouth); }
  // pipe racks from the separators into the house, a few containers and the yard's lamp posts
  const clad = mat("pipeClad", () => ({ color: "#c7ccd3" }));
  for (const zz of [-8, -4]) b.add(new THREE.CylinderGeometry(0.8, 0.8, 70, 12).rotateZ(Math.PI / 2).translate(S.x - 35, 7, S.z + zz + 20), clad);
  for (let i = 0; i < 6; i++) b.add(roundBox(6, 2.6, 2.4, 0.08, 1).translate(-40 + 22 * i + 6 * hh(i, 1), 1.3, 40 + 8 * hh(i, 2)), mat("container" + (i % 3), () => ({ color: ["#3f78b8", "#d9453c", "#e9e4da"][i % 3] })));
  b.build(g);
  return g;
}
