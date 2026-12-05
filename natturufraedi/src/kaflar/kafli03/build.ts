// Kafli 3's scenery (geo.ts places it): Ok's top (a polar grid dense at the crown, cool grey scree, paler on the crown
// and darker down the flanks and in the gullies' creases, sparse moss low down, the crater's lake; inked boulders where
// the lens comes close), the ice cap that once lay on it (setIceCap poses it at size k, a thick white dome to a few grey
// patches), the big stone with the copper plaque, the melting edge close-up (row 29), and the far land: the highland,
// Skjaldbreiður and Langjökull's white dome on the horizon.
import * as THREE from "three";
import { Batch, kmat, key, box, V, rp, C } from "../../shared/kit/batch";
import { hh, sm, noise, vnoise } from "../../shared/math";
import { polarHill, gradedPolarGround } from "../../shared/kit/terrain";
import { okHeight, okBed, iceThick, ICE, CRATER, LAKE_Y, STONE, STONE_FACE, PLAQUE, EDGE, LANGJOKULL, hikePath, HIKE, farHeight } from "./geo";
import { rubbleTex, dirtyIceTex, boulderTex, okMacroTex, pebbleTex, trickleTex, trickleFoamTex, stoneFaceTex } from "./paint";
import { withMacro, DAYLIGHT_FADE } from "../../shared/look/macro";
import { ctex } from "../../shared/look/paint";
import { NOINK } from "../../shared/look/ink";

/** a Kafli 3 material (cache key k03:name) */
export const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(key("03", name), make);
/** a soft rectangular halo (128 x 128): dark in the middle, fading at the edges (a contact shadow) */
const haloTex = () => ctex(key("03", "halo"), 128, 128, (g) => {
  for (let k = 0; k < 16; k++) { const m = 4 + k * 1.5; g.fillStyle = `rgba(255,255,255,${0.045 + 0.02 * k})`; g.fillRect(m, m, 128 - 2 * m, 128 - 2 * m); }
});

const SCREE = C("#9c9fa3"), PALE = C("#b9bbbd"), DARK = C("#5d5f66"), MOSS = C("#6f9a4e"), MOSSG = C("#647856"), FAR = C("#5f6650"), FARD = C("#474c3e");

/** the ground's tint at (x, z), the texture budget's broad tones with real value masses (Task 3.1 rounds 1-2): cool
 *  grey scree, paler in broad soft fields on the crown; the flanks darker with distance from it and the steep ring and
 *  the gullies' creases darker still (so Ok reads as a mountain from the air); a green-grey moss band on the lower
 *  flanks from about 1 km out (Ok's real look: mossy lower slopes under a grey scree crown), true-green accents
 *  above it, none on the crown; olive toward the far land. Thresholds on the non-periodic vnoise, never on noise (no
 *  lattice). The small painted shapes are the macro texture's, by world position */
export const groundCol = (x: number, z: number, _y: number, slope: number, seed: number, c: THREE.Color) => {
  const r = Math.hypot(x, z), v1 = vnoise(x + 300 * seed, z, 1 / 420), v2 = vnoise(x, z - 500 * seed, 1 / 260), v3 = vnoise(x - 700 * seed, z + 90, 1 / 160);
  c.copy(SCREE).lerp(PALE, (1 - sm(450, 1150, r)) * (0.55 + 0.35 * sm(-0.4, 0.6, v1)));
  c.lerp(DARK, Math.min(0.78, 0.5 * sm(700, 2600, r) + 0.45 * sm(0.1, 0.32, slope) + 0.15 * sm(0.1, 0.6, v2)));
  const out = 1 - sm(5500, 7200, r);
  c.lerp(MOSSG, sm(900, 1600, r) * (0.5 + 0.22 * sm(-0.3, 0.5, v3)) * out); // the band: green-grey, not lawn
  c.lerp(MOSS, 0.3 * sm(0.4, 0.6, v3) * sm(950, 1500, r) * out);             // true-green accents
  c.lerp(FAR, sm(4000, 7000, r) * 0.5);
  return c;
};

// ---------------- Ok's top ----------------
/** the mountain to 7.2 km: a polar grid (rings 2.5 m apart at the crown, ~1 % of r further out), the rubble texture at
 *  7 m, the crater's lake, the boulders (round the stone, along the hikers' path, by the melting edge, and scattered),
 *  the 2019 snow drifts in the north gullies are the ice cap's last patches (world: setIceCap) */
export function buildOk(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), seed = o.seed;
  // (the graded polar ground moved to shared/kit/terrain.ts on its reuse, Kafli 4)
  const geo = gradedPolarGround({ centre: [0, 0], rMax: 7300, step: [2.5, 0.0105], na: 640, uvScale: 7, height: okHeight, colour: (x, z, y, sl, c) => groundCol(x, z, y, sl, seed, c) });
  const ground = new THREE.Mesh(geo, okGround());
  ground.name = "ground"; ground.receiveShadow = true; ground.matrixAutoUpdate = false;
  g.add(ground);
  // the crater's lake: dark blue-grey, an ink line round it where it meets the stones
  const lake = new THREE.Mesh(new THREE.CircleGeometry(CRATER.r * 0.62, 64).rotateX(-Math.PI / 2).translate(CRATER.x + 8, LAKE_Y, CRATER.z - 6), mat("lake3", () => ({ color: "#3e5566", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })));
  lake.name = "lake"; lake.receiveShadow = true;
  g.add(lake);
  // boulders, inked by their facets
  const b = new Batch(), rock = mat("boulder2", () => ({ map: rp(boulderTex()), color: BOULDER_TINT }));
  const drop = (x: number, z: number, r: number, i: number) => b.add(boulder(r, seed * 1000 + i).translate(x, okHeight(x, z) - 0.25 * r, z), rock);
  let i = 0;
  for (let k = 0; k < 70; k++, i++) { const a = hh(i, seed) * 6.283, d = 2.6 + 26 * hh(i, seed + 1) ** 0.7; drop(STONE.at[0] + Math.cos(a) * d, STONE.at[2] + Math.sin(a) * d, 0.12 + 0.4 * hh(i, seed + 2) ** 2, i); }
  for (let k = 0; k < 150; k++, i++) {
    const s = 80 + 260 * hh(i, seed), p = hikePath(s), sd = (hh(i, seed + 1) - 0.5) * 34, side = sd + Math.sign(sd || 1) * 3, th = HIKE.th; // (clear of the path itself)
    drop(p[0] - Math.sin(th) * side, p[2] + Math.cos(th) * side, 0.15 + 0.7 * hh(i, seed + 2) ** 3, i);
  }
  for (let k = 0; k < 16; k++, i++) { // a few big ones by the path's upper end, where the lens waits for the line
    const s = 236 + 40 * hh(i, seed), p = hikePath(s), side = 2.6 + 7 * hh(i, seed + 1); // (on the far side of the path from the lens)
    drop(p[0] - Math.sin(HIKE.th) * side, p[2] + Math.cos(HIKE.th) * side, 0.2 + 0.5 * hh(i, seed + 2), i);
  }
  for (let k = 0; k < 40; k++, i++) { const a = hh(i, seed) * 6.283, d = 2 + 12 * hh(i, seed + 1); drop(EDGE[0] + Math.cos(a) * d, EDGE[2] + Math.sin(a) * d, 0.08 + 0.3 * hh(i, seed + 2) ** 2, i); }
  b.build(g);
  // the scattered ones further out cast no shadow: under the aerials' low sun their long shadows lie in parallel
  // dashes across the whole top
  const far = new Batch();
  for (let k = 0; k < 260; k++, i++) { const a = hh(i, seed) * 6.283, d = 30 + 900 * hh(i, seed + 1), x = Math.cos(a) * d, z = Math.sin(a) * d, r = 0.4 + 1.3 * hh(i, seed + 2) ** 3; far.add(boulder(r, seed * 1000 + i).translate(x, okHeight(x, z) - 0.25 * r, z), rock); }
  far.build(g, false, true);
  return g;
}

/** Ok's ground: the vertex tint x the rubble (7 m) x the soft painted macro (300 m and 83 m by world position), each
 *  fading to its mean with distance (the daylight pack's DAYLIGHT_FADE) */
const okGround = () => { const m = mat("rubble", () => ({ vertexColors: true, map: rp(rubbleTex()) })); return m.userData.macro ? m : ((m.userData.macro = true), withMacro(m, rp(okMacroTex()), "k03okMacro", 300, 83, { fade: DAYLIGHT_FADE })); };

/** the boulders' tint over their basalt texture: their sunlit facets land a light grey, not a white chunk (look round 1) */
export const BOULDER_TINT = "#d0d0d4";
/** a faceted boulder of radius r (an icosphere, jittered and squat), its flat facets give the ink its edges */
const boulder = (r: number, s: number) => {
  const geo = new THREE.IcosahedronGeometry(r, 1), p = geo.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 0.78 + 0.4 * hh(Math.round(v.x * 97 + v.y * 31 + v.z * 13), s);
    p.setXYZ(i, v.x * k * (1 + 0.2 * hh(s, 3)), v.y * k * (0.55 + 0.25 * hh(s, 4)), v.z * k);
  }
  geo.rotateY(hh(s, 5) * 6.283);
  geo.computeVertexNormals();
  return geo;
};

// ---------------- the ice cap (rows 7-9) ----------------
// (the snow's albedo sits under 0.85, so the low sun models the dome instead of clipping it white: look round 1, I6)
const SNOW = C("#c2ccd6"), FIRN = C("#a2b1bf"), BLUEI = C("#a9cbe3"), GREY = C("#686b71"), GRIME = C("#46474d");
/** the cap's material: vertex colours over the crevasses, and (its own program) a per-vertex thickness: where there is
 *  no ice the fragment is dropped, so the patches' edges follow the ice's own contour, not the grid */
const iceCapMat = () => {
  // (no crevasse map: planar on the dome's flanks it streaked; the low sun and the ink model the dome instead)
  const m = mat("icecap5", () => ({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
  if (m.userData.iceT) return m;
  m.userData.iceT = true;
  const prev = m.onBeforeCompile, k0 = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, rr) => {
    prev(sh, rr);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float iceT; varying float vIceT;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvIceT = iceT;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vIceT;").replace("void main() {", "void main() {\n  if (vIceT < 0.15) discard;")
      // the ink round the contour (look round 1): near-black, after the light (and fogged like the ink pass's lines),
      // within about 1.5 px of the cut wherever the ice thins to nothing, so the patches' near edges (which slope into
      // the rubble: no depth step for the ink pass) read drawn, not blurred
      .replace("#include <opaque_fragment>", "#include <opaque_fragment>\n  { float iw = fwidth(vIceT); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.012, 0.012, 0.014), 0.9 * (1.0 - smoothstep(0.15 + 0.5 * iw, 0.15 + 1.5 * iw, vIceT))); }");
  };
  m.customProgramCacheKey = () => k0() + "|iceT";
  return m;
};
const ICE_RINGS = (() => { const r = [0]; while (r[r.length - 1] < 1.3 * ICE.R) r.push(r[r.length - 1] + 7); return r; })();
const ICE_NA = 480;
/** the cap as one mesh on a polar grid round its middle (posed at a size by setIceCap) */
export function buildIceCap(_o: { seed: number }): THREE.Mesh {
  const nv = 1 + (ICE_RINGS.length - 1) * ICE_NA, pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3);
  const base = new Float32Array(nv);
  const at = (k: number) => k === 0 ? [ICE.cx, ICE.cz] : (() => { const i = 1 + Math.floor((k - 1) / ICE_NA), j = (k - 1) % ICE_NA, a = (j / ICE_NA) * Math.PI * 2; return [ICE.cx + Math.cos(a) * ICE_RINGS[i], ICE.cz + Math.sin(a) * ICE_RINGS[i]]; })();
  // (each vertex keeps the ground under it and the smooth bed the ice lies on: the ice fills the gullies)
  // (and the smooth bed itself: thick ice rides it, so the rubble's lumps never print through the dome as a quilt)
  const bed = new Float32Array(nv), smooth = new Float32Array(nv);
  for (let k = 0; k < nv; k++) { const [x, z] = at(k); base[k] = okHeight(x, z); smooth[k] = okBed(x, z); bed[k] = Math.max(base[k], smooth[k]); pos.set([x, base[k] - 4, z], k * 3); uv.set([x / 250, z / 250], k * 2); }
  const idx: number[] = [];
  for (let j = 0; j < ICE_NA; j++) idx.push(0, 1 + ((j + 1) % ICE_NA), 1 + j);
  for (let i = 1; i < ICE_RINGS.length - 1; i++) for (let j = 0; j < ICE_NA; j++) {
    const a = 1 + (i - 1) * ICE_NA + j, b = 1 + (i - 1) * ICE_NA + ((j + 1) % ICE_NA), c = a + ICE_NA, d = b + ICE_NA;
    idx.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("iceT", new THREE.BufferAttribute(new Float32Array(nv), 1));
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, iceCapMat());
  // (it casts no shadow: the grid's flat, sunk parts would stripe the ground under it)
  m.name = "icecap"; m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false;
  m.userData = { base, bed, smooth, at, k: -1 };
  return m;
}
/** pose the cap at size k: each vertex on the ground plus the ice's thickness (just under it where there is none, and
 *  dropped there by the shader, its contour inked); thick ice white, the low margin wall blue, the thin ice and the last patches (k <= 0.1)
 *  grey with a dark gritty rim, white only in their thickest middles */
export function setIceCap(m: THREE.Mesh, k: number) {
  const u = m.userData as { base: Float32Array; bed: Float32Array; smooth: Float32Array; at: (k: number) => number[]; k: number };
  const kq = Math.round(k * 400) / 400;
  if (u.k === kq) return;
  u.k = kq;
  const geo = m.geometry, p = geo.attributes.position as THREE.BufferAttribute, col = geo.attributes.color as THREE.BufferAttribute, it = geo.attributes.iceT as THREE.BufferAttribute, c = new THREE.Color();
  const old = 1 - sm(0.1, 0.3, kq); // the last patches: old grey ice
  for (let i = 0; i < p.count; i++) {
    const [x, z] = u.at(i), t = iceThick(x, z, kq);
    // (thick ice on the smooth bed, thin ice on the ground under it; no ice just under the rubble: the cut at iceT 0.15,
    // and its ink, stand above it)
    p.setY(i, t > 0 ? Math.max(u.base[i] + Math.min(t, 1), u.smooth[i] + t) : u.base[i] - 0.05); it.setX(i, t);
    // (firn in broad wind-laid bands over the snow, so the dome has tone to model, not one flat white)
    c.copy(SNOW).lerp(FIRN, Math.max(0, Math.min(1, 0.3 + 0.2 * noise(x * 0.05, z * 0.05) + 0.3 * noise(x * 0.6, z * 0.6)))).lerp(GREY, Math.min(1, 0.92 * old * (1 - 0.3 * sm(5, 12, t)) + 0.4 * sm(14, 3, t) * (1 - old)));
    c.lerp(GRIME, 0.75 * sm(1.6, 0.3, t)); // the dark gritty rim: the patch's edge reads inked
    col.setXYZ(i, c.r, c.g, c.b);
  }
  p.needsUpdate = true; col.needsUpdate = true; it.needsUpdate = true;
  geo.computeVertexNormals();
  // blue only on the low margin wall (steep and thin), not across the dome
  const n = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const t = it.getX(i); c.setRGB(col.getX(i), col.getY(i), col.getZ(i)).lerp(BLUEI, sm(0.15, 0.45, 1 - n.getY(i)) * sm(18, 6, t) * sm(1, 3, t) * 0.7); col.setXYZ(i, c.r, c.g, c.b); }
}

// ---------------- the stone and its plaque ----------------
/** the big stone: a squat, faceted boulder whose south face is flattened where the plaque goes, its foot sunk in the
 *  rubble (a Group: "stone" and the plaque, "plaque", which the world poses and lights) */
export function buildStone(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), [sx, sy, sz] = STONE.at, n = V(...STONE.n);
  const geo = new THREE.IcosahedronGeometry(STONE.r, 3), p = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const j = 1 + 0.09 * noise(v.x * 4 + o.seed, v.z * 4 + v.y * 3) + 0.05 * hh(Math.round(v.x * 60 + v.y * 80 + v.z * 40), o.seed);
    v.set(v.x * 1.12 * j, v.y * 0.95 * j + 0.68 * STONE.r, v.z * 0.85 * j);
    const d = v.dot(n); // the plaque's face: flat, STONE_FACE m out from the middle
    if (d > STONE_FACE) v.addScaledVector(n, STONE_FACE - d);
    if (v.y < -0.05) v.y = -0.05 - (v.y + 0.05) * 0.2;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  // uv: planar across the face (its right and up, 0.5 m a tile), so the close-up texture holds its scale on the face
  const rgt = V(n.z, 0, -n.x);
  for (let i = 0; i < uv.count; i++) { v.fromBufferAttribute(p, i); uv.setXY(i, v.dot(rgt) / 0.5 + 0.3 * v.dot(n), v.y / 0.5); }
  const flat = geo; flat.computeVertexNormals(); // (an icosphere is unindexed: flat facets)
  flat.translate(sx, sy - 0.12, sz);
  const stone = new THREE.Mesh(flat, mat("stone2", () => ({ map: rp(stoneFaceTex()), color: "#e4e5e8" })));
  stone.name = "stone"; stone.castShadow = true; stone.receiveShadow = true;
  g.add(stone);
  // the plaque: a thin copper slab, its face toward n (the world sets its lit map and moves it while the kids carry it)
  const pl = new THREE.Group(); pl.name = "plaque";
  const side = mat("copperEdge2", () => ({ color: "#5a3422" }));
  pl.add(new THREE.Mesh(box(V(-PLAQUE.w / 2, -PLAQUE.h / 2, -0.012), V(PLAQUE.w / 2, PLAQUE.h / 2, 0), 0, true), side));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(PLAQUE.w, PLAQUE.h).translate(0, 0, 0.0005), new THREE.MeshLambertMaterial());
  face.name = "plaqueFace";
  pl.add(face);
  // a slim raised bevel round its edge, lit on its top (the ink catches its corners: a cast slab, not a printed card)
  const rim = mat("copperRim2", () => ({ color: "#9a6a46" })), hw = PLAQUE.w / 2, hh2 = PLAQUE.h / 2, bw = 0.011;
  for (const [x0, y0, x1, y1] of [[-hw, hh2 - bw, hw, hh2], [-hw, -hh2, hw, -hh2 + bw], [-hw, -hh2, -hw + bw, hh2], [hw - bw, -hh2, hw, hh2]] as const)
    pl.add(new THREE.Mesh(box(V(x0, y0, 0), V(x1, y1, 0.005)), rim));
  pl.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  // its contact shadow on the stone: a soft dark halo just behind it
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(PLAQUE.w + 0.07, PLAQUE.h + 0.07).translate(0, -0.01, -0.0115), new THREE.MeshBasicMaterial({ map: haloTex(), transparent: true, depthWrite: false, color: "#20161a" }));
  halo.name = "plaqueShadow"; pl.add(halo);
  pl.position.set(...PLAQUE.at); pl.lookAt(PLAQUE.at[0] + n.x, PLAQUE.at[1], PLAQUE.at[2] + n.z);
  g.add(pl);
  return g;
}

// ---------------- the melting edge (row 29) ----------------
/** the lip's profile across its front (z, y; local to EDGE): the top sloping down to the front edge, the front face,
 *  then the undercut where it melts from below, back under to the ground; its first 6 points are the top */
const LIP: [number, number][] = [[-2.3, 0.3], [-1.7, 0.72], [-1.1, 0.74], [-0.6, 0.7], [-0.25, 0.63], [0.0, 0.56],
  [0.07, 0.45], [0.05, 0.33], [-0.1, 0.2], [-0.3, 0.1], [-0.46, -0.06], [-2.3, -0.1]];
/** the trickle's flow (Task 3.1 review 3): its water moves at `speed` m/s, away from the lip; it is `len` m long and
 *  its texture repeats `vRepeat` times along it (the world scrolls the map per draw by speed * t * vRepeat / len) */
export const TRICKLE = { speed: 0.4, len: 5.2, vRepeat: 5 } as const; // (5 tiles: a 64 x 512 tile on 0.13 x 1.04 m, square texels)
/** the trickle's middle (x, local to EDGE) a share t (0..1) of the way from under the lip to its end, 5 m toward the lens */
export const trickleX = (t: number, s = 3) => 0.2 + 0.35 * Math.sin(t * 6 + s) + 0.5 * t;
/** the lip's height factor along it (x, m): full in the middle, tapering into the rubble at its ends */
export const lipTaper = (x: number) => Math.max(0, 1 - (Math.abs(x) / 2.3) ** 3);
/** the lip's front edge at x: its wobble (z) and the height of its underside's front (y), local to EDGE */
export const lipFront = (x: number, s = 3) => ({ z: 0.13 * Math.sin(x * 2.3 + s) + 0.05 * Math.sin(x * 5.1), y: 0.33 * lipTaper(x) });
/** a patch's last lip of dirty ice on the rubble at EDGE, its front toward +z: white-grey and gritty on top, blue in
 *  its front face, deep blue under the undercut; its own fine patch of wet rubble round it, wet pebbles, and the
 *  trickle running from under it toward the lens */
export function buildEdge(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), [ex, ey, ez] = EDGE, s = o.seed, NX = 192; // (6+ columns per melt streak: clean runnels, no smudges)
  const gy = (x: number, z: number) => okHeight(ex + x, ez + z) - ey + 0.04 * noise(x * 9 + s, z * 9);
  const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], c = new THREE.Color();
  // cool white on top with grit bands (a touch blue, so the warm grade never turns it cream), a bright lit lip, the
  // front face translucent blue with vertical melt streaks, a darker wet foot band, deep blue under the undercut
  const TOP = C("#e4eef6"), GRIT = C("#a9abae"), LIPC = C("#ffffff"), FACE = C("#c4dbe9"), RUN = C("#88abc6"), STREAK = C("#5f86aa"), UNDER = C("#3d6183");
  for (let i = 0; i <= NX; i++) {
    const x = -2.4 + (4.8 * i) / NX, t = lipTaper(x), f = lipFront(x, s), runnel = sm(0.55, 0.95, Math.sin(x * 26 + 3 * Math.sin(x * 7)));
    LIP.forEach(([z0, y0], j) => {
      const z = z0 + f.z * (z0 > -1 ? 1 : 0.3), y = gy(x, z) + (y0 + 0.1) * t - 0.1 + 0.05 * noise(x * 3 + s, z0 * 3) * (j < 6 ? 1 : 0);
      pos.push(ex + x, ey + y, ez + z); uv.push(x / 3, (j < 6 ? z : y) / 3);
      if (j < 5) c.copy(TOP).lerp(GRIT, 0.45 * sm(0.55, 0.85, 0.5 + 0.5 * Math.sin(z * 9 + 2 * Math.sin(x * 1.3 + s))));
      else if (j === 5) c.copy(LIPC);
      else if (j === 6) c.copy(FACE).lerp(STREAK, 0.85 * runnel);
      else if (j === 7) c.copy(RUN).lerp(UNDER, 0.3 + 0.25 * runnel);
      else c.copy(RUN).lerp(UNDER, (j - 7) / 3);
      col.push(c.r, c.g, c.b);
    });
  }
  const NP = LIP.length;
  for (let i = 0; i < NX; i++) for (let j = 0; j < NP - 1; j++) { const a = i * NP + j, b = a + NP; idx.push(a, a + 1, b, b, a + 1, b + 1); } // (normals out: the shadow's bias pushes along them)
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const ice = new THREE.Mesh(geo, mat("edgeIce5", () => ({ vertexColors: true, map: rp(dirtyIceTex()), side: THREE.DoubleSide })));
  ice.name = "edgeIce"; ice.castShadow = true; ice.receiveShadow = true;
  g.add(ice);
  // the ground round it, fine (the mountain's grid is metres coarse here): wet pebbles (a 0.9 m tile), darker and
  // wetter along the trickle and in front of the lip
  const N = 64, gp: number[] = [], gc: number[] = [], gu: number[] = [], gi: number[] = [];
  for (let k = 0; k <= N; k++) for (let i = 0; i <= N; i++) {
    const x = -4 + (8 * i) / N, z = -3 + (9 * k) / N, wet = Math.max(Math.exp(-((x - 0.2) ** 2) / 2.5 - ((z - 1.2) ** 2) / 5) * sm(-0.6, 0.2, z), Math.exp(-(((x - trickleX(Math.max(0, z + 0.3) / TRICKLE.len, s)) / 0.16) ** 2)) * sm(-0.4, 0, z));
    gp.push(ex + x, ey + gy(x, z) - 0.01, ez + z); gu.push(x / 0.9, z / 0.9);
    c.copy(SCREE).lerp(PALE, 0.25).multiplyScalar(1.4 - 0.55 * wet); gc.push(c.r, c.g, c.b);
  }
  for (let k = 0; k < N; k++) for (let i = 0; i < N; i++) { const a = k * (N + 1) + i, b = a + 1, cc = a + N + 1, d = cc + 1; gi.push(a, cc, b, b, cc, d); }
  const gg = new THREE.BufferGeometry();
  gg.setAttribute("position", new THREE.Float32BufferAttribute(gp, 3)); gg.setAttribute("color", new THREE.Float32BufferAttribute(gc, 3)); gg.setAttribute("uv", new THREE.Float32BufferAttribute(gu, 2));
  gg.setIndex(gi); gg.computeVertexNormals();
  const patch = new THREE.Mesh(gg, mat("pebbles", () => ({ vertexColors: true, map: rp(pebbleTex()) }))); patch.receiveShadow = true; patch.name = "edgeGround";
  g.add(patch);
  // the trickle: a thin film of water from under the lip, meandering toward the lens (0.09 -> 0.17 m across), see-through
  // (the dark wet pebbles under it show), one stream of long overlapping runs with glints of the sky (trickleTex),
  // flowing (the world scrolls its map per draw: TRICKLE); on NOINK, so no ink outlines it
  const pts: number[] = [], ix: number[] = [], uvs: number[] = [], tc: number[] = [], WATER = C("#ffffff"), THREAD = C("#ffffff"), across = [-1, 0, 1]; // (the colours are the texture's)
  for (let k = 0; k <= 80; k++) {
    const t = k / 80, z = -0.3 + TRICKLE.len * t, x = trickleX(t, s), w = 0.046 + 0.038 * t + 0.004 * Math.sin(t * 17 + s);
    for (const sd of across) {
      pts.push(ex + x + sd * w, ey + gy(x + sd * w, z) + 0.012, ez + z); uvs.push(0.5 + 0.5 * sd, t * TRICKLE.vRepeat);
      c.copy(sd === 0 ? THREAD : WATER); tc.push(c.r, c.g, c.b);
    }
    if (k) for (let e = 0; e < across.length - 1; e++) { const a = (k - 1) * across.length + e, bb = a + across.length; ix.push(a, bb, a + 1, a + 1, bb, bb + 1); }
  }
  const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); tg.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  tg.setAttribute("color", new THREE.Float32BufferAttribute(tc, 3)); tg.setIndex(ix); tg.computeVertexNormals();
  // (its own material and texture, "trickle7" / "trickle5": the world sets the map's offset per draw, so nothing else
  // may share either)
  const trickle = new THREE.Mesh(tg, mat("trickle7", () => ({ vertexColors: true, map: rp(trickleTex()), transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })));
  trickle.name = "trickle"; trickle.receiveShadow = true; trickle.layers.set(NOINK); trickle.userData.across = across.length; g.add(trickle);
  // its foam head: a faint froth where it comes out from under the lip (0.3 m long, a little wider than the film)
  const fp: number[] = [], fu: number[] = [], fi: number[] = [];
  for (let k = 0; k <= 8; k++) {
    const t = (k / 8) * 0.055, z = -0.3 + TRICKLE.len * t, x = trickleX(t, s), w = 0.09 - 0.03 * (k / 8);
    for (const sd of [-1, 1]) { fp.push(ex + x + sd * w, ey + gy(x + sd * w, z) + 0.016, ez + z); fu.push(0.5 + 0.5 * sd, k / 8); }
    if (k) { const a = (k - 1) * 2; fi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute("uv", new THREE.Float32BufferAttribute(fu, 2));
  fg.setIndex(fi); fg.computeVertexNormals();
  const foam = new THREE.Mesh(fg, mat("trickleFoam2", () => ({ map: trickleFoamTex(), transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })));
  foam.name = "trickleFoam"; foam.receiveShadow = true; foam.layers.set(NOINK); g.add(foam);
  // wet pebbles, and a few bigger stones the ice is letting go of
  const b = new Batch(), peb = mat("pebble", () => ({ map: rp(boulderTex()), color: "#8a8a92" }));
  for (let k = 0; k < 70; k++) {
    const x = -3 + 6 * hh(k, s + 1), z = -0.2 + 4.5 * hh(k, s) ** 1.3, r = 0.02 + 0.07 * hh(k, s + 2) ** 2 + (k < 6 ? 0.12 : 0);
    if (Math.abs(x) < 2 && z < 0.1) continue;
    b.add(boulder(r, s * 77 + k).translate(ex + x, ey + gy(x, z) + 0.25 * r, ez + z), peb);
  }
  b.build(g);
  return g;
}

// ---------------- the far land ----------------
/** the far land's tint at (x, z): a mid-dark olive highland (moss heath and dark lava fields in broad patches), darker
 *  than Ok's scree so the white domes (Langjökull, the cap) sit on it, not on a pale band */
export const farCol = (x: number, z: number, s: number, c: THREE.Color) => {
  const n = vnoise(x + 400 * s, z, 1 / 2600);
  return c.copy(FAR).lerp(MOSS, sm(0.25, 0.6, n) * 0.35).lerp(FARD, sm(-0.25, -0.6, n) * 0.6);
};
/** the highland beyond Ok (6-40 km): rolling olive moss heath and dark lava flats (farCol), Skjaldbreiður's shield
 *  to the south-east, a fell to the north-west, and Langjökull's white dome to the north-east (lobed, nunataks, its
 *  shade side blue-grey), all hazed by the fog */
export function buildFar(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), s = o.seed, rings = [6600];
  while (rings[rings.length - 1] < 40000) { const r = rings[rings.length - 1]; rings.push(r + 0.035 * r); }
  const NA = 360, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], c = new THREE.Color();
  for (let i = 0; i < rings.length; i++) for (let j = 0; j < NA; j++) {
    const a = (j / NA) * Math.PI * 2, x = Math.cos(a) * rings[i], z = Math.sin(a) * rings[i];
    pos.push(x, farHeight(x, z, s), z); uv.push(x / 60, z / 60);
    farCol(x, z, s, c); col.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + ((j + 1) % NA), cc = a + NA, d = b + NA; idx.push(a, b, cc, b, d, cc); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  // (no map: from 6 km on the land is broad tone, the daylight rule; a 60 m tile there only shows as a dotted grid)
  const land = new THREE.Mesh(geo, mat("highland3", () => ({ vertexColors: true })));
  land.name = "land"; land.receiveShadow = true; g.add(land);
  // Langjökull, Skjaldbreiður and a fell: domes sat on the land (their foot sunk below it all round, so none floats),
  // outlined by lobes; the ice cap white over a blue-grey shade side, a dark band of rock and moraine at its foot
  // (the ice's albedo a light grey-blue, so the low sun models the dome: lit side near white, shade side blue-grey)
  const ROCK = C("#4f5056"), ICEW = C("#d4dce6"), ICEB = C("#a9bccf");
  const dome = (x: number, z: number, R: number, top: number, icy: boolean, nm: string) => {
    let foot = Infinity;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 24) foot = Math.min(foot, farHeight(x + Math.cos(a) * R * 1.02, z + Math.sin(a) * R * 1.02, s));
    const base = icy ? LANGJOKULL.at[1] : foot - 30, lobe = (a: number) => 1 + 0.07 * Math.sin(5 * a + s) + 0.04 * Math.sin(11 * a + 2 * s);
    const gg = polarHill(R * 1.12, 44, 120, (r, a) => { const q = r / (R * lobe(a)); return (top - base) * Math.max(0, 1 - q * q) ** (icy ? 0.7 : 0.9) - 60 * q ** 6; },
      (x2, z2, _y, slope, r) => {
        const q = r / R, nunatak = icy ? sm(0.62, 0.7, vnoise(x2 + 50 * s, z2, 1 / 700)) * sm(0.35, 0.6, q) : 0; // dark rock peeping through
        return icy ? ICEW.clone().lerp(ICEB, sm(0.5, 0.85, q) * 0.6 + sm(0.04, 0.2, slope) * 0.4).lerp(ROCK, Math.max(sm(0.86, 0.97, q), 0.85 * nunatak)) : ROCK.clone().lerp(FAR, 0.45).lerp(MOSS, sm(0.6, 1, q) * 0.3);
      });
    const m = new THREE.Mesh(gg, mat(nm, () => ({ vertexColors: true })));
    m.position.set(x, base, z); m.name = nm; m.receiveShadow = true;
    g.add(m);
    return m;
  };
  dome(LANGJOKULL.at[0], LANGJOKULL.at[2], LANGJOKULL.R, LANGJOKULL.top, true, "langjokull2");
  dome(9000, 16000, 6500, -120, false, "skjaldbreidur2");
  dome(-14000, -9000, 5200, -200, false, "fell2");
  return g;
}
