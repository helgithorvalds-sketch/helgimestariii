// Kafli 2's two cake-slice cutaways (spec 7.5: science diagrams live inside the world), each a set off the plain.
// sneid (rows 4-6): Vatnajökull cut open over the eruption: layered basalt with the magma chamber and its dike glowing
// (HDR emissive, so the bloom catches it), the cavity melted into the ice over the vent, the cauldron sagging in the
// surface above it, the meltwater running along the bed into the lake that lifts the ice shelf. setSneid poses it for
// melt 0..1 (the lake, the lift, the cauldron) every frame. log (row 27): the pit dug beside the road today, its cut
// face under the road's middle showing the asphalt, the road's gravel and layer on layer of flood sediment.
import * as THREE from "three";
import { Batch, key, box, quad, V, rp } from "../../shared/kit/batch";
import { buildSandur, sandurField } from "../../shared/kit/sandur";
import { iceMat } from "../../shared/kit/jokull";
import { ctex } from "../../shared/look/paint";
import { twoTone, untone } from "../../shared/look/shade";
import { INK } from "../../shared/look/toon";
import { NOINK } from "../../shared/look/ink";
import { mat, plainOpts, roadPiece } from "./build";
import { SNEID, ICE_CUT as I, LOG, ROAD_Z, roadY, smooth, BOTN, N_GRAIN, settleAt, botnBed } from "./geo";
import { hh } from "../../shared/math";

const wavy = (x: number, seed: number, a: number) => a * (Math.sin(x * 0.013 + seed) + 0.5 * Math.sin(x * 0.041 - 2 * seed));

// ---------------- under the ice ----------------
/** layered basalt (canvas px per m: kx across, ky down from the bed's top): lava flows in dark grey-browns, thin red
 *  scoria between them, ink lines; `magma` adds the chamber and its dike up to the bed under the vent */
const paintBed = (g: CanvasRenderingContext2D, W: number, H: number, x0: number, kx: number, ky: number, seed: number, magma: boolean, glow = false) => {
  if (!glow) {
    const flows = ["#4f4744", "#5d5450", "#463f3e", "#57504b", "#4b4442", "#625955"];
    let y = 0, i = 0;
    while (y < H) {
      const th = (10 + 9 * Math.abs(Math.sin(i * 7.1 + seed))) * ky, top = (x: number) => y + wavy(x / kx + x0, seed + i, 1.2 * ky);
      g.fillStyle = flows[i % flows.length]; g.beginPath(); g.moveTo(0, top(0));
      for (let x = 0; x <= W; x += 16) g.lineTo(x, top(x));
      g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
      g.strokeStyle = "rgba(150,70,50,0.55)"; g.lineWidth = 1.2 * ky; g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, top(x) + 0.8 * ky); g.stroke();
      g.strokeStyle = INK; g.lineWidth = 0.35 * ky; g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, top(x)); g.stroke();
      y += th; i++;
    }
    for (let k = 0; k < 900; k++) { const v = Math.sin(k * 12.9898 + seed) * 43758.5453, u = v - Math.floor(v), w = Math.sin(k * 78.233) * 12345.678, q = w - Math.floor(w); g.fillStyle = u > 0.5 ? "rgba(255,240,230,0.18)" : "rgba(20,16,16,0.25)"; g.fillRect(u * W, q * H, 3, 3); }
  } else { g.fillStyle = "#000000"; g.fillRect(0, 0, W, H); }
  if (!magma) return;
  // the chamber (an ellipse) and the dike from it up to the bed under the vent
  const cx = (I.vent - x0) * kx, cy = -I.chamber[0] * ky, rx = I.chamber[1] * kx, ry = I.chamber[2] * ky;
  const dike: [number, number][] = [];
  for (let k = 0; k <= 12; k++) { const t = k / 12, y = cy - ry * 0.8 - t * (cy - ry * 0.8), w = (3 + 4 * (1 - t)) * kx; dike.push([cx + 2 * kx * Math.sin(t * 7) - w, y]); dike.unshift([cx + 2 * kx * Math.sin(t * 7) + w, y]); }
  const shape = (pad: number) => { g.beginPath(); g.ellipse(cx, cy, rx + pad, ry + pad, 0, 0, Math.PI * 2); g.moveTo(dike[0][0] + pad, dike[0][1]); dike.forEach(([x, y]) => g.lineTo(x + (x > cx ? pad : -pad), y)); g.closePath(); };
  if (!glow) { // the rock round it scorched dark, so the glow stands out
    g.fillStyle = "rgba(20,12,10,0.55)"; shape(3 * kx); g.fill(); g.fillStyle = "rgba(20,12,10,0.35)"; shape(7 * kx); g.fill();
  }
  // the colour map paints the magma dark (the light adds nothing to it); the glow map is its brightness, grey-scale,
  // which the material's orange emissive turns into hot kvika (the core over the bloom's threshold)
  const tone = (c: string, glowGrey: string) => (glow ? glowGrey : c);
  g.fillStyle = tone("#3a1610", "#7a7a7a"); shape(0); g.fill();
  if (!glow) { g.strokeStyle = INK; g.lineWidth = 0.9 * ky; shape(0); g.stroke(); }
  g.fillStyle = tone("#4a1c10", "#b4b4b4"); g.beginPath(); g.ellipse(cx, cy, rx * 0.78, ry * 0.68, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = tone("#5a2412", "#ffffff"); g.beginPath(); g.ellipse(cx - rx * 0.1, cy - ry * 0.1, rx * 0.45, ry * 0.36, 0, 0, Math.PI * 2); g.fill();
  for (let k = 0; k < 7; k++) { g.fillStyle = tone("#6a2a14", "#ffffff"); g.beginPath(); g.arc(cx + (k - 3) * rx * 0.22, cy + Math.sin(k * 2.1) * ry * 0.35, (1.2 + (k % 3)) * kx, 0, 7); g.fill(); }
};
const BED_KX = 6, BED_KY = 6;
const bedTex = (seed: number) => ctex(key("02", "sneidBed" + seed), I.half * 2 * BED_KX, I.bed * BED_KY, (g) => paintBed(g, I.half * 2 * BED_KX, I.bed * BED_KY, -I.half, BED_KX, BED_KY, seed, true));
const bedGlowTex = (seed: number) => ctex(key("02", "sneidGlow" + seed), I.half * 2 * BED_KX / 4, I.bed * BED_KY / 4, (g) => paintBed(g, I.half * 2 * BED_KX / 4, I.bed * BED_KY / 4, -I.half, BED_KX / 4, BED_KY / 4, seed, true, true));
const bedSideTex = (seed: number) => ctex(key("02", "sneidBedSide" + seed), 1024, I.bed * 3, (g) => paintBed(g, 1024, I.bed * 3, 0, 3, 3, seed + 5, false));
/** the ice's cut face (512 x 512, 40 m a tile): white with pale blue bands and grey ash lines (the old snow layers) */
const iceLayerTex = () => ctex(key("02", "iceLayers2"), 512, 512, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  const line = (y: number, c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + 4 * Math.sin(x * 0.03 + y)); g.stroke(); };
  for (let y = 0; y < 512; y += 12 + r() * 22) line(y, r() > 0.5 ? "rgba(150,196,228,0.45)" : "rgba(205,228,244,0.55)", 2 + r() * 5);
  for (const y of [70, 190, 300, 430]) { line(y, "#241726", 14 + 6 * r()); line(y, "#5d5658", 9 + 4 * r()); } // the ash layers of old eruptions, inked
});
const magmaMat = () => mat("magma", () => ({ color: "#ff7a1e", emissive: new THREE.Color(3.4, 1.2, 0.3), emissiveIntensity: 1 }));
/** meltwater ripples (256 x 256): pale crests on white (the material colours it) */
const rippleTex = () => ctex(key("02", "meltRipples"), 256, 256, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(120,170,215,0.55)"; g.lineWidth = 3; g.lineCap = "round";
  for (let i = 0; i < 40; i++) { const x = r() * 256, y = r() * 256, l = 20 + r() * 40; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 5, x + l, y); g.stroke(); }
});
const waterMat = () => mat("meltwater2", () => ({ color: "#2f7fc0", map: rp(rippleTex()) }));

/** the ice top's height at (x, z) for melt m: a gentle swell, the cauldron sagging over the vent, the shelf lifted */
export const sneidTop = (x: number, z: number, m: number) =>
  I.ice + 1.5 * Math.sin(x * 0.02) * Math.sin(z * 0.017) - cauldron(x, z, m) + sneidLift(x, z, m);
/** the cauldron (sigketill) over the vent: a round bowl with steep sides (so its rim takes an ink line) */
export const cauldron = (x: number, z: number, m: number) => {
  const r = Math.hypot(x - I.vent, z + 26), R = 30 + 14 * m;
  return I.sag * m * (1 - smooth((r - 0.45 * R) / (0.55 * R)));
};
/** how far the ice's foot is lifted off the bed at (x, z) for melt m: the shelf over the lake, and the meltwater's
 *  channel from the cavity to it; a dome over the lake near the cut, nothing far back in the ice */
export const sneidLift = (x: number, z: number, m: number) => {
  const end = I.lake0 + (I.lake1 - I.lake0) * m ** 0.7, back = Math.exp(-(((z + 40) / 90) ** 2));
  const shelf = I.lift * m * smooth((x - I.lake0) / 22) * (1 - smooth((x - end - 10) / 40));
  const chan = 2.6 * Math.min(1, m * 3) * smooth((x - I.vent - I.cavR * 0.4) / 8) * (1 - smooth((x - end) / 20));
  return Math.max(shelf, chan) * back;
};
/** the cavity's roof over the vent at x (0 outside it) for melt m */
const cavRoof = (x: number, m: number) => { const R = I.cavR * (0.55 + 0.45 * m), u = (x - I.vent) / R; return u * u >= 1 ? 0 : I.cavH * (0.45 + 0.55 * m) * Math.sqrt(1 - u * u); };

/** graded lines from a to b, densest at c */
const graded = (a: number, b: number, c: number, cell: number, grow: number) => {
  const out = new Set<number>([a, b]);
  for (let x = c; x < b; x += cell + grow * Math.abs(x - c)) out.add(x);
  for (let x = c; x > a; x -= cell + grow * Math.abs(x - c)) out.add(x);
  return [...out].sort((p, q) => p - q);
};

/** the cut under the ice (SNEID): "iceTop", "iceFront", "cave", "lake", "chan", "vent" are posed by setSneid */
export function buildSneid(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), s = o.seed, b = new Batch();
  g.position.set(...SNEID);
  // the bed: its painted middle (with the magma) and plain sides; its top under the ice (the cavity's floor)
  const bedMid = twoTone(new THREE.MeshLambertMaterial({ map: bedTex(s), emissive: new THREE.Color(5.2, 1.84, 0.4), emissiveMap: bedGlowTex(s) }));
  b.add(quad(V(-I.half, -I.bed, 0), V(I.half, -I.bed, 0), V(I.half, 0, 0), V(-I.half, 0, 0)), bedMid);
  const side = mat("sneidSide" + s, () => ({ map: rp(bedSideTex(s)) }));
  for (const [a, c] of [[-I.wide, -I.half], [I.half, I.wide]]) b.add(quad(V(a, -I.bed, 0), V(c, -I.bed, 0), V(c, 0, 0), V(a, 0, 0), c / (1024 / 3), 1, a / (1024 / 3), 0), side);
  b.add(quad(V(-I.wide, 0, 0), V(I.wide, 0, 0), V(I.wide, 0, -I.depth), V(-I.wide, 0, -I.depth), 40, 60), mat("sneidFloor", () => ({ color: "#4a4342" })));
  b.build(g);
  // the ice's top (a graded grid over the whole block) and its cut face (a strip along the front row), both posed by setSneid
  const xs = graded(-I.wide, I.wide, 20, 4, 0.03), zs = graded(-I.depth, 0, 0, 5, 0.06), nx = xs.length;
  const top = new THREE.BufferGeometry(), tp = new Float32Array(nx * zs.length * 3), tu = new Float32Array(nx * zs.length * 2), tc = new Float32Array(nx * zs.length * 3), ti: number[] = [];
  const c = new THREE.Color();
  zs.forEach((z, j) => xs.forEach((x, i) => {
    const k = j * nx + i; tp.set([x, 0, z], k * 3); tu.set([x / 250, z / 250], k * 2);
    c.set("#f6f9fc").lerp(new THREE.Color("#d6e4ef"), 0.5 + 0.5 * Math.sin(x * 0.011 + s) * Math.sin(z * 0.009)); tc.set([c.r, c.g, c.b], k * 3);
  }));
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, bb = a + 1, cc = a + nx, d = cc + 1; ti.push(a, cc, bb, bb, cc, d); }
  top.setAttribute("position", new THREE.BufferAttribute(tp, 3)); top.setAttribute("uv", new THREE.BufferAttribute(tu, 2)); top.setAttribute("color", new THREE.BufferAttribute(tc, 3)); top.setIndex(ti);
  const iceTop = new THREE.Mesh(top, iceMat());
  iceTop.name = "iceTop"; iceTop.receiveShadow = true; iceTop.castShadow = true; iceTop.userData = { nx, xs, zs };
  const fr = new THREE.BufferGeometry(), fp = new Float32Array(nx * 2 * 3), fu = new Float32Array(nx * 2 * 2), fc = new Float32Array(nx * 2 * 3), fi: number[] = [];
  for (let i = 0; i < nx - 1; i++) { const a = i * 2; fi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const old = new THREE.Color("#5c9fd2"), young = new THREE.Color("#f2f7fb"); // old blue ice at the bed, white firn on top
  for (let i = 0; i < nx; i++) { fc.set([old.r, old.g, old.b], i * 6); fc.set([young.r, young.g, young.b], i * 6 + 3); }
  fr.setAttribute("position", new THREE.BufferAttribute(fp, 3)); fr.setAttribute("uv", new THREE.BufferAttribute(fu, 2)); fr.setAttribute("color", new THREE.BufferAttribute(fc, 3)); fr.setIndex(fi);
  const iceFront = new THREE.Mesh(fr, mat("iceLayers", () => ({ map: rp(iceLayerTex()), vertexColors: true })));
  iceFront.name = "iceFront"; iceFront.receiveShadow = true; iceFront.userData = { xs };
  g.add(iceTop, iceFront);
  // the cavity over the vent: a half-tube of deep blue ice into the block, its back wall; the glowing vent mound
  const cave = new THREE.Group(); cave.name = "cave"; cave.position.set(I.vent, 0, 0);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 30, 28, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(0, 0, -15), new THREE.MeshBasicMaterial({ color: untone("#5cc0ee"), side: THREE.BackSide }));
  const back = new THREE.Mesh(new THREE.CircleGeometry(1, 28, 0, Math.PI).translate(0, 0, -30), new THREE.MeshBasicMaterial({ color: untone("#2e86c4") }));
  cave.add(tube, back);
  g.add(cave);
  const vent = new THREE.Mesh(new THREE.ConeGeometry(11, 7, 20).translate(0, 3.5, -12), magmaMat());
  vent.name = "vent"; vent.position.set(I.vent, -1, 0);
  g.add(vent);
  // the meltwater: the channel along the bed and the lake under the shelf (unit boxes, scaled by setSneid)
  // (the water reaches 160 m back under the dome; an ink line on its top edge; a dark gap above it, under the shelf)
  for (const nm of ["chan", "lake"]) {
    const w = new THREE.Group(); w.name = nm;
    const body = new THREE.Mesh(box(V(0, 0, -160), V(1, 1, 0.02)), waterMat()); body.receiveShadow = true;
    const rim = new THREE.Mesh(box(V(0, 0.97, -0.3), V(1, 1.0, 0.06)), mat("inkLine", () => ({ color: "#241726" })));
    w.add(body, rim); g.add(w);
  }
  const gap = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0.5, 0.5, -6), new THREE.MeshBasicMaterial({ color: untone("#13263a") }));
  gap.name = "gap"; g.add(gap);
  setSneid(g, 0);
  return g;
}

/** poses the cut under the ice for melt m (0..1): the cauldron, the cavity, the channel, the lake and the lifted shelf */
export function setSneid(g: THREE.Object3D, m: number) {
  const ud = g.userData as { m?: number };
  if (ud.m !== undefined && Math.abs(ud.m - m) < 1e-4) return;
  ud.m = m;
  const top = g.getObjectByName("iceTop") as THREE.Mesh, front = g.getObjectByName("iceFront") as THREE.Mesh;
  const { nx, xs, zs } = top.userData as { nx: number; xs: number[]; zs: number[] };
  const tp = top.geometry.attributes.position as THREE.BufferAttribute;
  zs.forEach((z, j) => xs.forEach((x, i) => tp.setY(j * nx + i, sneidTop(x, z, m))));
  tp.needsUpdate = true; top.geometry.computeVertexNormals(); top.geometry.computeBoundingSphere();
  const fp = front.geometry.attributes.position as THREE.BufferAttribute, fu = front.geometry.attributes.uv as THREE.BufferAttribute;
  xs.forEach((x, i) => {
    const y0 = Math.max(sneidLift(x, 0, m), cavRoof(x, m)), y1 = sneidTop(x, 0, m);
    fp.setXYZ(i * 2, x, y0, 0); fp.setXYZ(i * 2 + 1, x, y1, 0); fu.setXY(i * 2, x / 80, y0 / 80); fu.setXY(i * 2 + 1, x / 80, y1 / 80);
  });
  fp.needsUpdate = true; fu.needsUpdate = true; front.geometry.computeVertexNormals(); front.geometry.computeBoundingSphere();
  const cave = g.getObjectByName("cave")!, R = I.cavR * (0.55 + 0.45 * m), H = I.cavH * (0.45 + 0.55 * m);
  cave.scale.set(R, H, 1);
  const end = I.lake0 + (I.lake1 - I.lake0) * m ** 0.7, lake = g.getObjectByName("lake")!, chan = g.getObjectByName("chan")!;
  lake.position.set(I.lake0 + 4, 0, 0); lake.scale.set(Math.max(0.01, end - I.lake0 - 4), Math.max(0.01, I.lift * m * 0.72), 1); lake.visible = m > 0.02;
  const gap = g.getObjectByName("gap")!; // the dark under the shelf, between the water and the lifted ice
  gap.position.set(I.lake0 + 14, 0, 0); gap.scale.set(Math.max(0.01, end - I.lake0 - 24), Math.max(0.01, I.lift * m * 0.95), 1); gap.visible = m > 0.05;
  const c0 = I.vent + 0.45 * R; // the meltwater leaves the cavity past the vent
  chan.position.set(c0, 0, 0); chan.scale.set(Math.max(0.01, end - c0), Math.max(0.01, 2.4 * Math.min(1, m * 3)), 1); chan.visible = m > 0.02;
}

// ---------------- under the road ----------------
/** the sediment under the road (y from the sand's top, m; top to bottom): name, base colour, its stones (size m, how
 *  many per m², their colour), an ink line under it */
const LAYERS: [number, string, number, number, string][] = [
  [-0.8, "#3b3836", 0.05, 6, "#6a6560"], [-1.9, "#6e6a64", 0.09, 7, "#9b958c"], [-2.6, "#45413e", 0.02, 4, "#6d6862"], [-2.75, "#c9bf9b", 0, 0, ""],
  [-4.6, "#5d5853", 0.24, 1.6, "#8d867c"], [-5.4, "#3a3735", 0.04, 5, "#615c58"], [-6.9, "#77726b", 0.1, 6, "#a39d93"], [-7.3, "#8a7d6b", 0, 0, ""],
  [-9.5, "#55504b", 0.42, 0.5, "#857e74"], [-11, "#403c3a", 0.04, 5, "#635e5a"], [-15, "#6a655f", 0.12, 5, "#968f86"],
];
/** the cut face: road (asphalt over its gravel bed, from ROAD_Y down to the sand) then the layers; kx px per m across,
 *  ky px per m down from `top` (m above the sand) */
const paintLog = (g: CanvasRenderingContext2D, W: number, H: number, kx: number, ky: number, top: number, road: boolean, seed: number) => {
  let r = seed * 9301 + 49297; const rnd = () => { r = (r * 16807) % 2147483647; return (r - 1) / 2147483646; };
  const Y = (y: number) => (top - y) * ky;
  g.fillStyle = "#6a655f"; g.fillRect(0, 0, W, H);
  let above = 0;
  if (road) {
    g.fillStyle = "#9a968e"; g.fillRect(0, Y(top), W, Y(0) - Y(top));
    for (let k = 0; k < W * 0.15; k++) { const x = rnd() * W, y = Y(top) + rnd() * (Y(0) - Y(top)), s = (0.03 + 0.05 * rnd()) * kx; g.fillStyle = rnd() > 0.5 ? "#7b766f" : "#b5b0a6"; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y - s * 0.8); g.lineTo(x + s, y + s * 0.3); g.closePath(); g.fill(); }
    g.fillStyle = "#34353a"; g.fillRect(0, 0, W, Y(top - 0.32));
    g.strokeStyle = INK; g.lineWidth = 0.06 * ky; g.beginPath(); g.moveTo(0, Y(top - 0.32)); g.lineTo(W, Y(top - 0.32)); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke();
  }
  for (const [bot, col, size, per, stone] of LAYERS) {
    const yt = (x: number) => Y(above) + wavy(x / kx, seed + bot, 0.08 * ky), yb = (x: number) => Y(bot) + wavy(x / kx, seed + bot + 1, 0.1 * ky);
    g.fillStyle = col; g.beginPath(); g.moveTo(0, yt(0)); for (let x = 0; x <= W; x += 12) g.lineTo(x, yt(x)); for (let x = W; x >= 0; x -= 12) g.lineTo(x, yb(x)); g.closePath(); g.fill();
    if (per) for (let k = 0; k < (W / kx) * (above - bot) * per; k++) { // its stones: rounded, inked, a pale top
      const x = rnd() * W, s = size * (0.5 + rnd()) * kx, y = yt(x) + s + rnd() * Math.max(1, yb(x) - yt(x) - 2 * s);
      g.fillStyle = stone; g.beginPath(); g.ellipse(x, y, s, s * (0.6 + 0.3 * rnd()), rnd() * 3, 0, 7); g.fill();
      if (s > 4) { g.strokeStyle = INK; g.lineWidth = Math.max(1, s * 0.12); g.stroke(); g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.ellipse(x - s * 0.25, y - s * 0.3, s * 0.4, s * 0.25, 0, 0, 7); g.fill(); }
    }
    for (let k = 0; k < (W / kx) * (above - bot) * 30; k++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.15)"; g.fillRect(rnd() * W, yt(0) + rnd() * (yb(0) - yt(0)), 2, 2); }
    g.strokeStyle = INK; g.lineWidth = 0.05 * ky; g.beginPath(); for (let x = 0; x <= W; x += 12) g.lineTo(x, yb(x)); g.stroke();
    above = bot;
  }
};
const LOG_K = 64;
const logFaceTex = (seed: number) => ctex(key("02", "logFace" + seed), LOG.half * 2 * LOG_K, Math.round((roadY(LOG.x) + 0.03 + LOG.depth) * LOG_K), (g) =>
  paintLog(g, LOG.half * 2 * LOG_K, Math.round((roadY(LOG.x) + 0.03 + LOG.depth) * LOG_K), LOG_K, LOG_K, roadY(LOG.x) + 0.03, true, seed));
const logWallTex = (seed: number) => ctex(key("02", "logWall" + seed), 1024, (0.3 + LOG.depth) * 40, (g) => paintLog(g, 1024, (0.3 + LOG.depth) * 40, 40, 40, 0.3, false, seed));

/** the pit's lid: the plain's sand (same seed) and the road's north half over the pit, for every shot but the one down
 *  in it */
export function buildLid(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), x0 = LOG.x - LOG.half, x1 = LOG.x + LOG.half, b = new Batch();
  g.add(buildSandur(plainOpts(o.seed, { x0, x1, z0: ROAD_Z - LOG.pit, z1: ROAD_Z, cell: 1, grow: 0, focus: [LOG.x, ROAD_Z], holes: [], rivers: [] })));
  roadPiece(b, x0, x1, -1);
  b.build(g);
  return g;
}

/** the pit beside the road (LOG): the block's sand top (the plain's sand, same seed), its cut face under the road's
 *  middle, the pit's three other walls (their top edges on the sand), its floor */
export function buildLog(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), s = o.seed, x0 = LOG.x - LOG.half, x1 = LOG.x + LOG.half, b = new Batch();
  // (no rivers come near the pit, so its sand is the plain's without their water sheets)
  g.add(buildSandur(plainOpts(s, { x0, x1, z0: ROAD_Z, z1: ROAD_Z + LOG.back, cell: 1, grow: 0, focus: [LOG.x, ROAD_Z], holes: [], rivers: [] })));
  const top = roadY(LOG.x) + 0.03, F = sandurField(plainOpts(s));
  b.add(quad(V(x1, -LOG.depth, ROAD_Z), V(x0, -LOG.depth, ROAD_Z), V(x0, top, ROAD_Z), V(x1, top, ROAD_Z)), twoTone(new THREE.MeshLambertMaterial({ map: logFaceTex(s) })));
  // the walls: strips whose tops follow the sand (they face into the pit)
  const wallM = mat("logWall" + s, () => ({ map: rp(logWallTex(s)) }));
  const wall = (pa: [number, number], pb: [number, number]) => {
    const n = 24, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let k = 0; k <= n; k++) {
      const x = pa[0] + ((pb[0] - pa[0]) * k) / n, z = pa[1] + ((pb[1] - pa[1]) * k) / n, d = Math.hypot(x - pa[0], z - pa[1]), h = F.height(x, z);
      pos.push(x, -LOG.depth, z, x, h, z); uv.push(d / 25.6, 0, d / 25.6, (LOG.depth + h) / (LOG.depth + 0.3));
    }
    for (let k = 0; k < n; k++) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    b.add(geo, wallM);
  };
  const zp = ROAD_Z - LOG.pit;
  wall([x0, ROAD_Z], [x0, zp]); wall([x0, zp], [x1, zp]); wall([x1, zp], [x1, ROAD_Z]);
  b.add(box(V(x0, -LOG.depth - 0.5, zp), V(x1, -LOG.depth, ROAD_Z)), mat("logFloor", () => ({ color: "#4a4643" })));
  // the asphalt's edge, a slab standing a hand proud of the face with a white edge line on top
  b.add(box(V(x0, top - 0.34, ROAD_Z - 0.08), V(x1, top + 0.02, ROAD_Z + 0.2)), mat("logAsphalt", () => ({ color: "#3a3b40" })));
  b.add(box(V(x0, top + 0.02, ROAD_Z - 0.06), V(x1, top + 0.03, ROAD_Z + 0.06)), mat("logEdge", () => ({ color: "#efece4" })));
  b.build(g);
  // the flood layers' cobbles and boulders, half out of the face (they catch the light and cast shadows)
  const cob = new Batch(), stone = mat("logStone", () => ({ color: "#8b857c" }));
  for (const [y0, y1, n, r0] of [[-4.6, -2.75, 26, 0.16], [-9.5, -7.3, 18, 0.3]] as const) for (let i = 0; i < n; i++) {
    const r = r0 * (0.7 + 0.8 * hh(i + n, 91)), x = x0 + 0.6 + (2 * LOG.half - 1.2) * hh(i + n, 92), y = y0 + r + (y1 - y0 - 2 * r) * hh(i + n, 93);
    cob.add(new THREE.IcosahedronGeometry(r, 1).scale(1.2, 0.8, 1).translate(x, y, ROAD_Z + 0.25 * r), stone);
  }
  cob.build(g);
  return g;
}

// ---------------- the slow water's bed (row 21) ----------------
/** a rounded stone (jittered icosahedron) of radius r, grey basalt */
const stoneGeo = (r: number, seed: number) => {
  const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(), j = new Map<string, number>();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const id = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;
    if (!j.has(id)) j.set(id, 0.82 + 0.3 * hh(j.size + seed * 13, 71));
    const k = j.get(id)!;
    p.setXYZ(i, v.x * k * 1.15, v.y * k * 0.8, v.z * k);
  }
  g.computeVertexNormals();
  return g;
};
const BOTN_N = 90;
/** a side cut through slow flood water (BOTN): the black sand bed (its top rises as the load settles, setBotn), the
 *  brown water seen through its cut face, its surface running back to the far sand, stones ("stone0".."stone15") and
 *  sand grains ("sand16"..) sinking (geo.settleAt) */
export function buildBotn(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), s = o.seed, W = BOTN.half + 8, D = BOTN.depth, b = new Batch();
  g.position.set(...BOTN.at);
  // the bed: a top strip and its cut face, posed by setBotn
  const bed = new THREE.BufferGeometry(), bp = new Float32Array(BOTN_N * 4 * 3), bi: number[] = [];
  for (let i = 0; i < BOTN_N - 1; i++) {
    const a = i * 4; // per column: front bottom, front top, back top (the top strip runs back to z = -8)
    bi.push(a, a + 4, a + 1, a + 1, a + 4, a + 5, a + 1, a + 5, a + 2, a + 2, a + 5, a + 6);
  }
  bed.setAttribute("position", new THREE.BufferAttribute(bp, 3)); bed.setIndex(bi);
  const bm = new THREE.Mesh(bed, mat("botnBed", () => ({ color: "#3a3b40" })));
  bm.name = "bed"; bm.receiveShadow = true; bm.frustumCulled = false; g.add(bm);
  // the water: its cut face (the silt in it, see-through brown, clearing as the load settles: setBotn), its surface
  // back to the far sand, the back of the cut (the water seen deep: unlit, pale grey-green under the surface, darker
  // down), the far sand
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, D - 0.2).translate(0, (D + 0.2) / 2, 0.03), new THREE.MeshBasicMaterial({ color: untone("#8a6a48"), transparent: true, opacity: 0.5, depthWrite: false }));
  face.name = "silt"; face.renderOrder = 3; g.add(face);
  b.add(quad(V(-W, D, 0), V(W, D, 0), V(W, D, -40), V(-W, D, -40), 2 * W / 8, 5), mat("botnSurface3", () => ({ color: "#5d4a36" })));
  b.add(box(V(-W, D - 0.06, -0.02), V(W, D + 0.04, 0.05)), mat("botnRim", () => ({ color: "#2a2018" }))); // an ink-dark line along its top
  const back = new THREE.PlaneGeometry(2 * W, D + 4).translate(0, (D - 4) / 2, -8), bc: number[] = [], top = untone("#7d8f8c"), deep = untone("#3f4a47"), cc = new THREE.Color();
  for (let i = 0; i < back.attributes.position.count; i++) { const y = back.attributes.position.getY(i); cc.copy(deep).lerp(top, smooth((y + 1) / (D + 1))); bc.push(cc.r, cc.g, cc.b); }
  back.setAttribute("color", new THREE.Float32BufferAttribute(bc, 3));
  const bw = new THREE.Mesh(back, new THREE.MeshBasicMaterial({ vertexColors: true })); bw.layers.set(NOINK); g.add(bw);
  b.add(quad(V(-400, D - 0.3, -40), V(400, D - 0.3, -40), V(400, D - 0.3, -2000), V(-400, D - 0.3, -2000), 60, 120), mat("botnFar", () => ({ color: "#2f3034" })));
  b.build(g);
  for (let i = 0; i < N_GRAIN; i++) {
    const gr = settleAt(i, 0), m = new THREE.Mesh(gr.stone ? stoneGeo(gr.r, s + i) : new THREE.SphereGeometry(gr.r, 6, 4), mat(gr.stone ? "botnStone" : "botnSand", () => ({ color: gr.stone ? "#6b6d73" : "#8a7a62" })));
    m.name = (gr.stone ? "stone" : "sand") + i; m.castShadow = gr.stone; g.add(m);
  }
  setBotn(g, 0);
  return g;
}
/** the bed and the load u seconds after the water slowed */
export function setBotn(g: THREE.Object3D, u: number) {
  const ud = g.userData as { u?: number };
  if (ud.u !== undefined && Math.abs(ud.u - u) < 1e-4) return;
  ud.u = u;
  const bed = g.getObjectByName("bed") as THREE.Mesh, P = bed.geometry.attributes.position as THREE.BufferAttribute, W = BOTN.half + 8;
  for (let i = 0; i < BOTN_N; i++) {
    const x = -W + (2 * W * i) / (BOTN_N - 1), y = botnBed(x, u);
    P.setXYZ(i * 4, x, -4, 0); P.setXYZ(i * 4 + 1, x, y, 0); P.setXYZ(i * 4 + 2, x, y + 0.02, -8); P.setXYZ(i * 4 + 3, x, y, -8);
  }
  P.needsUpdate = true; bed.geometry.computeVertexNormals(); bed.geometry.computeBoundingSphere();
  ((g.getObjectByName("silt") as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.5 - 0.4 * smooth(u / 3);
  for (let i = 0; i < N_GRAIN; i++) {
    const gr = settleAt(i, u), m = g.getObjectByName((gr.stone ? "stone" : "sand") + i)!;
    m.position.set(...gr.at); m.rotation.set(0.3 * i, 0.7 * i + (gr.landed ? 0 : u * (1 + (i % 3))), 0);
  }
}
