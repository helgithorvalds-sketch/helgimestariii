// The sea off the islands, under water (Kafli 7: the food chain, rows 15-19, 21, 23, 24). Simplified by depth and colour
// (the pilot's lesson): a deep blue gradient all round (the sky dome and the fog of the "underwater" light), the light
// on the subjects. In the set's own frame: the sunlit surface at y = 0 seen from below (a bright rippled ceiling that
// fades to the deep's blue far off), soft shafts of sunlight slanting down from it, the green algae (phytoplankton)
// hanging in the sunlit layer under it, and far below the pale sand bottom with its ripples, a few dark boulders with
// kelp swaying over them; the caustic net plays on the sand and the stones (look/caustics.ts, per draw). setHaf sets
// what changes per frame: the algae's glow and number (they multiply in row 16), their drift, the shafts' strength,
// the caustics' time. Everything set per frame is this World's own (its own Points, its own shaft and surface
// materials), and the caustic materials are set per draw on every mesh that uses them.
import * as THREE from "three";
import { Batch, kmat, key, mixC, rp } from "../../shared/kit/batch";
import { ctex } from "../../shared/look/paint";
import { LIGHTS } from "../../shared/look/lights";
import { withCaustics, causticsPerDraw } from "../../shared/look/caustics";
import { NOINK } from "../../shared/look/ink";
import { vnoise, hh } from "../../shared/math";
import { HAF } from "./geo";

export type HafOpts = { seed: number };
/** how far the set reaches each way (m) and how many algae it holds */
export const HAF_R = 70, N_ALGAE = 900;

/** sand up close (256 x 256, ~3 m a tile): pale, a soft speckle, never rimmed */
const sandTex = () => ctex(key("07", "hafSand"), 256, 256, (g, r) => {
  g.fillStyle = "#d8d2c0"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,250,0.18)" : "rgba(120,110,90,0.16)"; g.fillRect(r() * 256, r() * 256, 2, 2); }
});
/** the surface seen from below (512 x 512, ~6 m a tile): a deep teal ceiling with soft bright cells of light where the
 *  ripples focus the sun (blurred, never stroked) */
const surfaceTex = () => ctex(key("07", "hafSurface2"), 512, 512, (g, r) => {
  g.fillStyle = "#2a7f9c"; g.fillRect(0, 0, 512, 512);
  g.filter = "blur(6px)";
  for (let i = 0; i < 70; i++) {
    const x = r() * 512, y = r() * 512, rx = 18 + r() * 36, ry = 10 + r() * 22, a = r() * 3, c = r() > 0.4 ? "190,245,250" : "120,210,225";
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { g.fillStyle = `rgba(${c},${0.35 + 0.35 * r()})`; g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, a, 0, 7); g.fill(); }
  }
  g.filter = "none";
});
/** a shaft of sunlight (64 x 512): a soft vertical band, brightest at its top, fading down and at its sides */
const shaftTex = () => ctex(key("07", "hafShaft"), 64, 512, (g) => {
  for (let y = 0; y < 512; y += 2) {
    const v = 1 - y / 512, gr = g.createLinearGradient(0, 0, 64, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, `rgba(255,255,255,${0.9 * v ** 1.5})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, y, 64, 2);
  }
});
/** an alga (64 x 64): a soft green dot with a brighter core */
const algaTex = () => ctex(key("07", "alga"), 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  gr.addColorStop(0, "rgba(240,255,200,1)"); gr.addColorStop(0.35, "rgba(150,230,90,0.95)"); gr.addColorStop(0.7, "rgba(70,170,60,0.55)"); gr.addColorStop(1, "rgba(40,120,40,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(key("07", name), make);
/** the sand's and the stones' caustic materials (page-wide; every mesh using one is hooked per draw: setHaf's time) */
const sandMat = () => { const m = mat("hafSandC", () => ({ vertexColors: true, map: rp(sandTex()) })); return m.userData.causticT ? m : withCaustics(m, LIGHTS.underwater.caustics!, "k07hafSand"); };
const stoneMat = () => { const m = mat("hafStoneC", () => ({ color: "#4a4e52" })); return m.userData.causticT ? m : withCaustics(m, LIGHTS.underwater.caustics!, "k07hafStone"); };

/** the sand's height at (x, z) in the set's frame: the bottom, gently rolling, in long ripples */
export const sandAt = (x: number, z: number, seed: number) => HAF.bottom + 0.8 * vnoise(x, z, 0.05 + 0.005 * seed) + 0.06 * Math.sin(x * 2.1 + 0.4 * Math.sin(z * 0.7) + seed);

/** the sea as a Group in its own frame (the World places it at HAF.at): "sand", "stones", "kelp", "surface", "shafts",
 *  "algae"; setHaf poses it per frame */
export function buildHaf(o: HafOpts): THREE.Group {
  const s = o.seed, g = new THREE.Group(), R = HAF_R;
  // the sand: a graded grid, finest round the dead fish's resting place
  const xs: number[] = [], zs: number[] = [], F = HAF.fish;
  for (let x = -R; x <= R; x += Math.abs(x - F[0]) < 8 ? 0.25 : Math.abs(x - F[0]) < 25 ? 1 : 3) xs.push(x);
  for (let z = -R; z <= R; z += Math.abs(z - F[2]) < 8 ? 0.25 : Math.abs(z - F[2]) < 25 ? 1 : 3) zs.push(z);
  const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], c = new THREE.Color();
  for (const z of zs) for (const x of xs) {
    pos.push(x, sandAt(x, z, s), z); uv.push(x / 3, z / 3);
    c.copy(mixC("#cfc6ae", "#b9b29c", 0.5 + 0.5 * vnoise(x, z, 0.12 + 0.01 * s)));
    col.push(c.r, c.g, c.b);
  }
  const nx = xs.length;
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1; idx.push(a, cc, b, b, cc, d); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const sand = new THREE.Mesh(geo, sandMat()); sand.name = "sand"; sand.receiveShadow = true; g.add(sand);
  // a few dark boulders, kelp swaying over them
  const sb = new Batch(), stones: [number, number, number][] = [];
  for (let i = 0; i < 14; i++) {
    const a = hh(i, s + 31) * 6.28, rr = 7 + 30 * hh(i, s + 32), x = F[0] + Math.cos(a) * rr, z = F[2] - 4 + Math.sin(a) * rr, r = 0.8 + 2.2 * hh(i, s + 33) ** 2;
    stones.push([x, z, r]);
    sb.add(new THREE.IcosahedronGeometry(r, 1).scale(1.3, 0.75, 1.1).rotateY(6.28 * hh(i, s + 34)).translate(x, sandAt(x, z, s) + r * 0.3, z), stoneMat());
  }
  const st = new THREE.Group(); st.name = "stones"; sb.build(st); g.add(st);
  const kb = new Batch(), kelp = mat("kelp", () => ({ color: "#5d6b2e", side: THREE.DoubleSide })), kelpL = mat("kelpL", () => ({ color: "#7a8a3a", side: THREE.DoubleSide }));
  stones.forEach(([x, z, r], i) => {
    if (Math.hypot(x - F[0], z - F[2]) < 12 || Math.hypot(x, z) < 12) return;
    for (let k = 0; k < 3; k++) {
      const h = 3 + 5 * hh(i * 3 + k, s + 41), ph = 6.28 * hh(i * 3 + k, s + 42), w = 0.22 + 0.12 * hh(i * 3 + k, s + 43), pts: number[] = [], ix: number[] = [];
      const x0 = x + (k - 1) * r * 0.4, z0 = z + 0.3 * (k - 1), y0 = sandAt(x, z, s) + r * 0.6;
      for (let j = 0; j <= 12; j++) { const u = j / 12, sw = 0.6 * u * u * Math.sin(ph + u * 2.4), ww = w * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.08)); pts.push(x0 + sw - ww, y0 + h * u, z0 + sw * 0.4, x0 + sw + ww, y0 + h * u, z0 + sw * 0.4); }
      for (let j = 0; j < 12; j++) { const a = j * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const kg = new THREE.BufferGeometry(); kg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); kg.setIndex(ix); kg.computeVertexNormals();
      kb.add(kg, k % 2 ? kelpL : kelp);
    }
  });
  const kl = new THREE.Group(); kl.name = "kelp"; kb.build(kl); g.add(kl);
  // the surface from below: a bright rippled ceiling, fading into the deep's blue far off (unlit, this World's own)
  const surfaceTile = surfaceTex().clone(); surfaceTile.wrapS = surfaceTile.wrapT = THREE.RepeatWrapping; surfaceTile.repeat.set(2 * R / 6, 2 * R / 6); surfaceTile.needsUpdate = true;
  const sm = new THREE.MeshBasicMaterial({ map: surfaceTile, color: new THREE.Color(0.85, 1.05, 1.1), side: THREE.DoubleSide, fog: true });
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(2 * R * 1.6, 2 * R * 1.6).rotateX(Math.PI / 2).translate(0, HAF.surface, 0), sm);
  surface.name = "surface"; surface.layers.set(NOINK); g.add(surface);
  // the sun's shafts slanting down from the surface (this World's own additive material)
  const shafts = new THREE.Group(), shm = new THREE.MeshBasicMaterial({ map: shaftTex(), color: new THREE.Color(0.55, 0.85, 0.85), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: true });
  for (let i = 0; i < 26; i++) {
    const w = 1.2 + 3.5 * hh(i, s + 51), h = 9 + 12 * hh(i, s + 52), x = F[0] + (hh(i, s + 53) - 0.5) * 50, z = F[2] - 2 + (hh(i, s + 54) - 0.5) * 50;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, -h / 2, 0), shm);
    m.position.set(x, HAF.surface - 0.2, z); m.rotation.set(0.25, 6.28 * hh(i, s + 55), 0.12); m.layers.set(NOINK); m.renderOrder = 2;
    shafts.add(m);
  }
  shafts.name = "shafts"; g.add(shafts);
  // the algae: green dots hanging in the sunlit layer (this World's own Points), densest near the middle of the set
  const ap = new Float32Array(N_ALGAE * 3);
  for (let i = 0; i < N_ALGAE; i++) {
    const a = 6.28 * hh(i, s + 61), rr = 34 * Math.sqrt(hh(i, s + 62));
    ap.set([Math.cos(a) * rr, HAF.algae[0] + (HAF.algae[1] - HAF.algae[0]) * hh(i, s + 63), Math.sin(a) * rr], i * 3);
  }
  const ag = new THREE.BufferGeometry(); ag.setAttribute("position", new THREE.BufferAttribute(ap, 3));
  const am = new THREE.PointsMaterial({ map: algaTex(), size: 0.12, sizeAttenuation: true, transparent: true, depthWrite: false, color: new THREE.Color(1, 1, 1), fog: true });
  const algae = new THREE.Points(ag, am); algae.name = "algae"; algae.frustumCulled = false; algae.layers.set(NOINK); g.add(algae);
  g.userData = { surface: sm, shafts: shm, algae, algaeMat: am, base: ap.slice(), t: 0 };
  // the caustics' time: this World's, set per draw on every mesh with a caustic material
  for (const m of [sand, ...(st.children as THREE.Mesh[])]) causticsPerDraw(m, () => g.userData.t as number);
  return g;
}

export type HafState = {
  /** film time (s): the caustics' and the algae's drift */
  t: number;
  /** the algae's glow (0 their own green .. 1 lit up, HDR) and how many of them there are (0..1 of N_ALGAE) */
  glow: number; count: number;
  /** the sun shafts' strength 0..1 */
  shafts: number;
  /** the algae's size (m) (a close-up sees them bigger) */
  size: number;
};
/** poses the sea for a frame */
export function setHaf(g: THREE.Object3D, st: HafState) {
  const u = g.userData as { surface: THREE.MeshBasicMaterial; shafts: THREE.MeshBasicMaterial; algae: THREE.Points; algaeMat: THREE.PointsMaterial; base: Float32Array; t: number };
  u.t = st.t;
  u.shafts.opacity = 0.32 * st.shafts; u.shafts.visible = st.shafts > 0.01;
  const k = 1 + 2.2 * st.glow;
  u.algaeMat.color.setRGB(0.85 * k, 1.0 * k, 0.75 * k); u.algaeMat.size = st.size;
  const geo = u.algae.geometry, p = geo.attributes.position as THREE.BufferAttribute, b = u.base;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, b[i * 3] + 0.25 * Math.sin(st.t * 0.3 + i), b[i * 3 + 1] + 0.12 * Math.sin(st.t * 0.5 + i * 1.7), b[i * 3 + 2] + 0.25 * Math.cos(st.t * 0.27 + i * 0.7));
  p.needsUpdate = true;
  geo.setDrawRange(0, Math.round(N_ALGAE * Math.max(0.05, Math.min(1, st.count))));
}
