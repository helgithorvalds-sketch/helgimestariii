// Kafli 2's small sets (geo.ts places): the car Kári and Sóley ride in today (the shared kit's car, shared/kit/car.ts),
// the cliff (a basalt face with a crack, the flake that spalls off, its pieces, the water and ice in the crack,
// the frost that creeps over it, the talus below) and the winter yard (snow, the shared red bárujárnshús with snow on
// its roof, the drift in its lee, a fence, a lamp post, white hills behind).
import * as THREE from "three";
import { Batch, kmat, key, box, quad, slab, V, rp, C, mixC } from "../../shared/kit/batch";
import { hh } from "../../shared/math";
import { barujarnshus, WALLS, ROOFS, glassLitMat } from "../../shared/kit/houses";
import { heightfield, polarHill, noise } from "../../shared/kit/terrain";
import { ctex } from "../../shared/look/paint";
import { twoTone } from "../../shared/look/shade";
import { BERG, FLAKE, talusY, flakeOutline, inFlake, SKAFL, HOUSE, DRIFT } from "./geo";

/** a Kafli 2 material (cache key k02:name) */
export const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(key("02", name), make);


// (the car moved to shared/kit/car.ts on its first reuse, Kafli 7's parked car; re-exported here)
export { buildCar } from "../../shared/kit/car";

// ---------------- the cliff ----------------
/** basalt: dark grey-brown with vertical joints, a few horizontal cracks and lichen (512 x 512, ~4 m a tile) */
const basaltTex = () => ctex(key("02", "basalt2"), 512, 512, (g, r) => {
  g.fillStyle = "#c9cacd"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 30; i++) { const x = r() * 512, y = r() * 512, rad = 30 + r() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, r() > 0.5 ? "rgba(240,240,244,0.4)" : "rgba(110,112,120,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.strokeStyle = "rgba(36,30,40,0.55)"; g.lineCap = "round";
  for (let x = 0; x < 512; x += 56 + r() * 30) { g.lineWidth = 3 + r() * 2; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 512; y += 32) g.lineTo(x + 6 * Math.sin(y * 0.03 + x), y); g.stroke(); }
  for (let i = 0; i < 2000; i++) { g.fillStyle = r() > 0.5 ? "rgba(250,250,252,0.3)" : "rgba(30,30,36,0.3)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 8; i++) { g.fillStyle = ["rgba(196,186,120,0.5)", "rgba(150,170,120,0.45)"][i % 2]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 10, 4 + r() * 7, r() * 3, 0, 7); g.fill(); } // a few muted lichens
});
/** frost crystals (512 x 512, a 0.8 m tile, on the face's second uv set): bigger feathery white ferns with a pale blue
 *  edge, few, see-through between them so the rock shows */
const frostTile = () => ctex(key("02", "frostTile2"), 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  g.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const x = r() * 512, y = r() * 512, a = r() * 6.28, l = 30 + r() * 50, dx = Math.cos(a), dy = Math.sin(a);
    for (const [col, w] of [["#a9cbe8", 5.5], ["#ffffff", 2.8]] as const) for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
      const X = x + ox, Y = y + oy;
      g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + dx * l, Y + dy * l);
      for (let k = 1; k < 6; k++) { const px = X + (dx * l * k) / 6, py = Y + (dy * l * k) / 6, bb = l * 0.26 * (1 - k / 7); g.moveTo(px, py); g.lineTo(px + (dx - dy) * bb, py + (dy + dx) * bb); g.moveTo(px, py); g.lineTo(px + (dx + dy) * bb, py + (dy - dx) * bb); }
      g.stroke();
    }
  }
});
/** the cliff face's extent (m, the set's frame): x across, y from the talus to the top */
const FACE = { x0: -10, x1: 10, y0: -1, y1: 7.6 };
/** the crack's seams from the flake's top up the face and from its foot down (m, the set's frame) */
const seams = (): [number, number][][] => {
  const fx = FLAKE.c[0] - BERG[0], fy = FLAKE.c[1] - BERG[1], O = flakeOutline(1.1), up = O[Math.round(O.length * 0.3)], bot = O[Math.round(O.length * 0.8)];
  return [[[fx + up[0], fy + up[1]], [fx - 0.5, fy + 2.0], [fx - 0.3, fy + 2.6], [fx - 0.6, fy + 3.4], [fx - 0.5, fy + 4.2]],
    [[fx + bot[0], fy + bot[1]], [fx + 0.6, fy - 1.9], [fx + 0.45, fy - 2.6], [fx + 0.7, fy - 3.5]]];
};
const segDist = (px: number, py: number, [ax, ay]: [number, number], [bx, by]: [number, number]) => {
  const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
};
/** when the frost gets where (512 x 256 over the face, grey: white = first): it creeps out of the crack, a band
 *  0.3-0.45 m wide round the flake and along the seams, a fringe beyond the rime's solid rim; the frost material's alphaTest = 1 - frost shows it spreading.
 *  Never in the flake's bed: the scar it leaves is bare rock */
const frostArrival = () => ctex(key("02", "frostArrival3"), 512, 256, (g) => {
  const img = g.createImageData(512, 256), d = img.data, fx = FLAKE.c[0] - BERG[0], fy = FLAKE.c[1] - BERG[1];
  const O = flakeOutline(1.1).map(([x, y]) => [x + fx, y + fy] as [number, number]), lines = [...seams(), [...O, O[0]]];
  for (let j = 0; j < 256; j++) for (let i = 0; i < 512; i++) {
    const x = FACE.x0 + ((i + 0.5) / 512) * (FACE.x1 - FACE.x0), y = FACE.y1 - ((j + 0.5) / 256) * (FACE.y1 - FACE.y0);
    let dist = Infinity;
    for (const L of lines) for (let k = 0; k < L.length - 1; k++) dist = Math.min(dist, segDist(x, y, L[k], L[k + 1]));
    const n = Math.sin(i * 0.21) * Math.sin(j * 0.33) + 0.5 * Math.sin(i * 0.57 + j * 0.41), k = (j * 512 + i) * 4;
    const a = inFlake(x - fx, y - fy, 1.1) ? 0 : Math.round(255 * Math.max(0.02, Math.min(1, 1 - dist / 0.42 + 0.12 * n)));
    d[k] = d[k + 1] = d[k + 2] = a; d[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
});
/** the cliff's basalt: its shade lifted (twoTone's lift x 2.2), so the columns' far facets read as grey rock in shade,
 *  never navy, under a raking key (Task 2.1 review 3) */
export const basaltMat = () => kmat(key("02", "basalt3"), () => ({ vertexColors: true, map: rp(basaltTex()) }), 2.2);
/** the flake and its pieces: the same rock at the plain shade lift (x 0.8): lifted x 2.2 their shaded broken sides,
 *  turned from the sun, read slate-violet (#5f5c77) */
const flakeMat = () => kmat(key("02", "flake"), () => ({ vertexColors: true, map: rp(basaltTex()) }), 0.8);
// albedos: a warm grey-brown basalt, light enough that the clear day's key models its columns on screen (the cold
// #8c8f98 read as one navy slab)
const ROCK0 = "#a8a29c", ROCK1 = "#86807b", GAP = C("#141317");
/** the face's relief at (x, y) (m, in the set's frame): columns, ledges, and the flake's recess */
const faceZ = (x: number, y: number, recess = true) => {
  const tri = Math.abs(((x / 0.95 + 0.15 * Math.sin(y * 0.4)) % 1 + 1) % 1 * 2 - 1);
  // (columns 0.14 m proud and a soft 0.05 m grain: steeper facets and a 0.18 m grain turned half the face from the key)
  let z = 0.14 * (1 - tri) + 0.05 * noise(x * 3, y * 3) + 0.25 * Math.sin(y * 0.7 + x * 0.1) - 0.35 * Math.max(0, Math.sin(y * 1.3)) ** 8;
  const fx = FLAKE.c[0] - BERG[0], fy = FLAKE.c[1] - BERG[1];
  if (recess && inFlake(x - fx, y - fy, 1.1)) z -= 0.42; // the flake's bed: a recess a little larger than it, so a crack shows all round
  return z;
};
/** the rime's reach (512 x 64, grey; u along the crack, a 1.2 m tile; down the canvas out from the crack): 1 at the crack
 *  falling to 0 at a jagged edge of crystal fingers, so an alphaTest of 1 - frost grows a solid rim outward */
const rimeAlpha = () => ctex(key("02", "rimeAlpha"), 512, 64, (g, r) => {
  const img = g.createImageData(512, 64), d = img.data;
  const edge = Array.from({ length: 512 }, (_, i) => 0.62 + 0.14 * Math.sin((i / 512) * Math.PI * 2 * 3) + 0.1 * Math.sin((i / 512) * Math.PI * 2 * 7 + 1));
  for (let k = 0; k < 26; k++) { const c = r() * 512, w = 6 + 10 * r(), h = 0.15 + 0.2 * r(); for (let i = -w; i <= w; i++) { const j = ((Math.round(c + i) % 512) + 512) % 512; edge[j] += h * (1 - Math.abs(i) / w); } }
  for (let j = 0; j < 64; j++) for (let i = 0; i < 512; i++) {
    const v = (j + 0.5) / 64, a = Math.round(255 * Math.max(0.02, Math.min(1, 1 - v / Math.min(1, edge[i])))), k = (j * 512 + i) * 4;
    d[k] = d[k + 1] = d[k + 2] = a; d[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
});
/** the rime's colour (256 x 64, the same tile): white ice with short pale-blue feathers along it */
const rimeTex = () => ctex(key("02", "rimeCol"), 256, 64, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 64);
  g.lineCap = "round";
  for (let i = 0; i < 40; i++) {
    const x = r() * 256, y = 6 + r() * 52, l = 8 + r() * 14, a = (r() - 0.5) * 1.2;
    g.strokeStyle = r() > 0.5 ? "rgba(150,196,230,0.7)" : "rgba(200,226,246,0.8)"; g.lineWidth = 1.5 + r() * 1.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
});
/** the rime's ribbons on the face (the set's frame): out from the crack round the flake (0.24 m) and either side of
 *  the seams (0.14 m), each a strip from the crack (v 1) to its outer edge (v 0), lying on the face's relief z(x, y) */
const rimeGeo = (z: (x: number, y: number) => number) => {
  const fx = FLAKE.c[0] - BERG[0], fy = FLAKE.c[1] - BERG[1], pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const strip = (pts: [number, number][], out: (i: number) => [number, number], w: number) => {
    const base = pos.length / 3, o0 = out(0), ccw = (pts[1][0] - pts[0][0]) * o0[1] - (pts[1][1] - pts[0][1]) * o0[0] > 0;
    let u = 0;
    pts.forEach(([x, y], i) => {
      if (i) u += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]) / 1.2;
      const [nx, ny] = out(i), x1 = x + nx * w, y1 = y + ny * w;
      pos.push(x, y, z(x, y) + 0.03, x1, y1, z(x1, y1) + 0.03); uv.push(u, 1, u, 0); // (v 1 = the canvas's top row: the crack)
      // (wound to face out of the cliff, +z, whichever side of its line the strip lies)
      if (i) { const a = base + (i - 1) * 2; idx.push(...(ccw ? [a, a + 2, a + 1, a + 1, a + 2, a + 3] : [a, a + 1, a + 2, a + 1, a + 3, a + 2])); }
    });
  };
  // round the flake: its bed's edge (scale 1.1), sampled densely, the strip outward (radially)
  const loop = flakeOutline(1.12), dense: [number, number][] = [];
  loop.forEach(([x, y], i) => { const [x2, y2] = loop[(i + 1) % loop.length]; for (let k = 0; k < 6; k++) dense.push([fx + x + ((x2 - x) * k) / 6, fy + y + ((y2 - y) * k) / 6]); });
  dense.push(dense[0]);
  strip(dense, (i) => { const [x, y] = dense[i], l = Math.hypot(x - fx, y - fy) || 1; return [(x - fx) / l, (y - fy) / l]; }, 0.24);
  // either side of each seam
  for (const L of seams()) {
    const pts: [number, number][] = [];
    L.forEach(([x, y], i) => { if (!i) return pts.push([x, y]); const [x0, y0] = L[i - 1]; for (let k = 1; k <= 6; k++) pts.push([x0 + ((x - x0) * k) / 6, y0 + ((y - y0) * k) / 6]); });
    const nrm = (i: number): [number, number] => { const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / l, (bx - ax) / l]; };
    strip(pts, nrm, 0.14); strip(pts, (i) => { const [a, b] = nrm(i); return [-a, -b]; }, 0.14);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
};
/** the cliff set: the face ("face"), its frost ("frost", alphaTest set per frame), the crack's seams, the talus with
 *  moss tufts, the grassy top, the flake ("flake", centred at FLAKE.c with its foot hinge below), its pieces
 *  ("piece0".., hidden) and the ice bulging out of the crack's top ("crackIce") */
export function buildBerg(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), [bx, by, bz] = BERG, s = o.seed, fx = FLAKE.c[0] - bx, fy = FLAKE.c[1] - by;
  // the face: an upward heightfield over (x, -y), stood up (rotated +90 degrees about x) so its relief points +z; the
  // rim of the flake's bed ink-dark, so the crack reads as a black gap all round it, its floor the pale fresh rock the
  // spall lays bare
  const relief = (x: number, y: number) => faceZ(x, y) + 0.05 * Math.sin(x * 1.7 + s) * Math.sin(y * 2.1 - s);
  const face = heightfield(FACE.x0, FACE.x1, -FACE.y1, -FACE.y0, 120, 52, (x, z) => relief(x, -z),
    (x, z, h) => (inFlake(x - fx, -z - fy, 1.1) ? (inFlake(x - fx, -z - fy, 0.9) ? mixC("#b4aea6", "#9d978f", 0.5 + 0.4 * noise(x * 5, z * 5)) : GAP.clone()) : mixC(ROCK0, ROCK1, 0.5 + 0.4 * noise(x * 2, -z * 2 + s)).lerp(C("#5f6b4c"), h < -0.3 ? 0 : 0.25 * Math.max(0, Math.sin(-z * 1.3 + 1.2)) ** 6)), 4);
  face.rotateX(Math.PI / 2);
  const fm = new THREE.Mesh(face, basaltMat());
  fm.name = "face"; fm.castShadow = true; fm.receiveShadow = true; fm.position.set(bx, by, bz);
  g.add(fm);
  const fg = face.clone().translate(0, 0, 0.02), fp = fg.attributes.position as THREE.BufferAttribute, fu = fg.attributes.uv as THREE.BufferAttribute;
  const u1 = new Float32Array(fp.count * 2);
  for (let i = 0; i < fp.count; i++) { fu.setXY(i, (fp.getX(i) - FACE.x0) / (FACE.x1 - FACE.x0), (fp.getY(i) - FACE.y0) / (FACE.y1 - FACE.y0)); u1[i * 2] = fp.getX(i) / 0.8; u1[i * 2 + 1] = fp.getY(i) / 0.8; }
  fg.setAttribute("uv1", new THREE.BufferAttribute(u1, 2));
  const tile = frostTile().clone(); tile.channel = 1; tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.needsUpdate = true;
  const frost = new THREE.Mesh(fg, twoTone(new THREE.MeshLambertMaterial({ map: tile, alphaMap: frostArrival(), alphaTest: 0.999, color: "#ffffff" })));
  frost.name = "frost"; frost.position.copy(fm.position); frost.receiveShadow = true;
  g.add(frost);
  // the rime: a continuous white rim along the crack, round the flake and up and down its seams, growing out of the
  // crack as the frost comes (its alphaMap is the distance from the crack; world.ts sets its alphaTest with the frost's)
  const rime = new THREE.Mesh(rimeGeo((x, y) => faceZ(x, y, false) + 0.05 * Math.sin(x * 1.7 + s) * Math.sin(y * 2.1 - s)),
    twoTone(new THREE.MeshLambertMaterial({ map: rp(rimeTex()), alphaMap: rp(rimeAlpha()), alphaTest: 0.999, color: "#ffffff" }), 2.2));
  rime.name = "rime"; rime.position.copy(fm.position); rime.receiveShadow = true;
  g.add(rime);
  // the crack's seams up and down the face
  const crack = new Batch(), ink = mat("crackInk", () => ({ color: "#151213" }));
  for (const [pts, w] of seams().map((p, i) => [p, i ? 0.04 : 0.055] as const)) pts.slice(1).forEach(([x1, y1], i) => {
    const [x0, y0] = pts[i];
    crack.add(quad(V(x0 - w, y0, faceZ(x0, y0) + 0.04), V(x0 + w, y0, faceZ(x0, y0) + 0.04), V(x1 + w, y1, faceZ(x1, y1) + 0.04), V(x1 - w, y1, faceZ(x1, y1) + 0.04)), ink);
  });
  const cg = new THREE.Group(); cg.position.set(bx, by, bz); crack.build(cg); g.add(cg);
  // the talus with moss tufts, and the cliff's grassy top
  const tal = heightfield(-14, 14, 0, 30, 56, 60, (x, z) => talusY(x, z + bz) - by + 0.06 * noise(x * 4, z * 4),
    (x, z) => mixC("#6f7076", "#56575d", 0.5 + 0.5 * noise(x * 2, z * 2 + s)).lerp(C("#6b7a4e"), 0.45 * Math.max(0, noise(x * 0.8, z * 0.8) - 0.5)), 3);
  const tm = new THREE.Mesh(tal, mat("talus2", () => ({ vertexColors: true, map: rp(screeTex()) })));
  tm.position.set(bx, by, bz); tm.receiveShadow = true;
  g.add(tm);
  const tb = new Batch(), moss = mat("moss4", () => ({ color: "#5a624f" })), grass = mat("cliffGrass4", () => ({ color: "#6b7057" })); // (a muted olive: #6b8048 rendered lime, #6a7150 still at saturation 0.48 lit)
  for (let i = 0; i < 34; i++) { // mossy tufts on the scree, for scale
    const x = -9 + 18 * hh(i, 101), z = 0.6 + 9 * hh(i, 102) ** 1.4, r = 0.12 + 0.22 * hh(i, 103);
    tb.add(new THREE.SphereGeometry(r, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.3, 0.6, 1).translate(x, talusY(x, z + bz) - by - 0.02, z), moss);
  }
  // the grassy top casts no shadow: its tufts hung soft drips of shade down the face
  const gb = new Batch();
  gb.add(box(V(FACE.x0, FACE.y1 - 0.25, -8), V(FACE.x1, FACE.y1 + 0.3, 0.35)), grass);
  for (let i = 0; i < 26; i++) { const x = FACE.x0 + 0.5 + 19 * hh(i, 104), r = 0.15 + 0.2 * hh(i, 105); gb.add(new THREE.SphereGeometry(r, 8, 5).scale(1.4, 0.8, 1).translate(x, FACE.y1 + 0.3, 0.25), grass); }
  const tg = new THREE.Group(); tg.position.set(bx, by, bz); tb.build(tg); gb.build(tg, false, true); g.add(tg);
  // a jagged slab: the outline extruded, its front weathered rock like the face, its broken sides and back a fresh
  // warm grey (a cool grey read slate-navy in the clear day's shade)
  const slabGeo = (pts: [number, number][], t: number, seed: number) => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: t, bevelEnabled: false, steps: 1 }).translate(0, 0, -t / 2);
    const q = geo.attributes.position as THREE.BufferAttribute, cols: number[] = [];
    geo.computeVertexNormals();
    const n = geo.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i), y = q.getY(i), front = n.getZ(i) > 0.9;
      const c = front ? mixC(ROCK0, ROCK1, 0.5 + 0.4 * noise(x * 6 + seed, y * 6)) : C("#a89c84");
      cols.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < q.count; i++) uv.setXY(i, (q.getX(i) + FLAKE.c[0] - BERG[0]) / 4, (q.getY(i) + FLAKE.c[1] - BERG[1]) / 4);
    return geo;
  };
  const flake = new THREE.Mesh(slabGeo(flakeOutline(), FLAKE.ht * 2, s), flakeMat());
  flake.name = "flake"; flake.castShadow = true; flake.receiveShadow = true; flake.position.set(...FLAKE.c);
  g.add(flake);
  for (let k = 0; k < 4; k++) {
    const sc = 0.32 + 0.12 * hh(k, 31), pts = flakeOutline(sc).map(([x, y], i) => [x * (0.8 + 0.4 * hh(i + k * 7, 32)), y * (0.8 + 0.4 * hh(i + k * 7, 33))] as [number, number]);
    const pc = new THREE.Mesh(slabGeo(pts, 0.3, s + k), flakeMat());
    pc.name = "piece" + k; pc.visible = false; pc.castShadow = true;
    g.add(pc);
  }
  // the ice in the crack: a rope bulging out of the gap along the flake's upper edge (world.ts whitens it as it freezes)
  const rim = flakeOutline(1.05).filter(([, y]) => y > -0.1 * FLAKE.hh);
  rim.sort((p, q) => Math.atan2(q[1], q[0]) - Math.atan2(p[1], p[0]));
  const curve = new THREE.CatmullRomCurve3(rim.map(([x, y]) => V(x, y, FLAKE.ht * 0.5)));
  const ice = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.075, 8, false), twoTone(new THREE.MeshLambertMaterial({ color: "#5aa6d8" })));
  ice.name = "crackIce"; ice.position.set(...FLAKE.c); ice.castShadow = true;
  g.add(ice);
  return g;
}
const screeTex = () => ctex(key("02", "scree"), 256, 256, (g, r) => {
  g.fillStyle = "#c4bfb8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 220; i++) { const x = r() * 256, y = r() * 256, rx = 4 + r() * 10, c = 150 + r() * 70; g.fillStyle = `rgb(${c},${c - 4},${c - 8})`; g.beginPath(); g.ellipse(x, y, rx, rx * 0.7, r() * 3, 0, 7); g.fill(); g.strokeStyle = "rgba(40,34,34,0.5)"; g.lineWidth = 1.5; g.stroke(); }
});

// ---------------- the winter yard ----------------
/** wind-carved snow (512 x 512, ~10 m a tile): white with long soft blue-grey ridges along the wind (x) */
const snowTex = () => ctex(key("02", "snow"), 512, 512, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  g.lineCap = "round";
  for (let i = 0; i < 70; i++) { const y = r() * 512, x = r() * 512, l = 60 + r() * 160; g.strokeStyle = "rgba(196,210,230,0.45)"; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (r() - 0.5) * 12, x + l, y + (r() - 0.5) * 6); g.stroke(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.9)" : "rgba(205,218,236,0.5)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
export const snowMat = () => mat("snow", () => ({ map: rp(snowTex()), color: "#f6f9fd" }));
/** the yard: snow ground, the house (its roof snow from the kit's roof-cover meshes), the drift ("drift", world.ts
 *  scales it up), the fence, a lamp post, white hills */
export function buildSkafl(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), [sx, sy, sz] = SKAFL, s = o.seed, hw = HOUSE.w / 2, hd = HOUSE.d / 2;
  // the ground: soft swells; scoured thin on the windward (west) side of the house, where dark grass pokes through
  const scour = (x: number, z: number) => Math.exp(-(((x + hw + 2.5) / 3) ** 2) - ((z / (hd + 2)) ** 4));
  const ground = heightfield(-70, 70, -70, 45, 140, 115, (x, z) => 0.22 * noise(x * 1.5 + s, z * 1.5) - 0.3 * scour(x, z),
    (x, z) => C("#ffffff").lerp(C("#9a9c8c"), 0.55 * scour(x, z) * (0.5 + 0.5 * Math.sin(x * 3 + z * 2))), 10);
  const gm = new THREE.Mesh(ground, mat("snowV", () => ({ vertexColors: true, map: rp(snowTex()) })));
  gm.position.set(sx, sy, sz); gm.receiveShadow = true;
  g.add(gm);
  // the house: red walls, a green roof under snow (the kit's "ash" roof covers, in snow)
  const house = barujarnshus({ w: HOUSE.w, d: HOUSE.d, h: HOUSE.h, wall: WALLS.red, roof: ROOFS.green, seed: 11 + s });
  house.traverse((c) => { if (c.name === "ash") { (c as THREE.Mesh).material = snowMat(); c.visible = true; c.scale.set(1, 1, 1); } });
  // its lit windows on a material of this World's own, glowing warm in the winter dusk (the kit's page-wide lit glass
  // is never written: a crossfade draws two Worlds)
  const lit = glassLitMat(), win = twoTone(new THREE.MeshLambertMaterial({ map: lit.map, emissive: lit.emissive.clone(), emissiveMap: lit.emissiveMap, emissiveIntensity: 1.1 }));
  house.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh && m.material === lit) m.material = win; });
  house.position.set(sx, sy, sz);
  g.add(house);
  // the drift in the lee (east): steep against the wall, a long tail downwind; built full size, world.ts scales y
  // a lee drift: banked high against the wall, a rounded back swelling to a crest that wanders across the lee, then a
  // steep lee face falling away under it; its ends taper into the yard (no walls); the lee face tinted blue-grey
  const crestX = (z: number) => hw + DRIFT.len * (0.55 + 0.1 * Math.sin(z * 0.6 + s) + 0.05 * Math.sin(z * 1.7));
  const driftH = (x: number, z: number) => {
    const e = Math.max(0, 1 - ((Math.abs(z) - (hd - 1.5)) / 5) ** 2 * (Math.abs(z) > hd - 1.5 ? 1 : 0)), H = DRIFT.h * (0.85 + 0.15 * Math.cos(z * 0.45 + s)) * e, xc = crestX(z);
    const back = x < xc ? 0.78 + 0.22 * Math.sin((Math.PI / 2) * Math.min(1, (x - hw) / (xc - hw))) : 1 - ((x - xc) / 4.2) ** 1.8;
    return H * Math.max(0, back) - 0.05;
  };
  const drift = heightfield(hw - 0.3, hw + DRIFT.len, -hd - 6, hd + 6, 90, 60, driftH,
    (x, z, _y, sl) => C("#ffffff").lerp(C(x > crestX(z) ? "#7389aa" : "#8fa3bf"), x > crestX(z) ? Math.min(1, sl * 4) : 0.6 * Math.min(1, sl * 1.5)), 10);
  const dm = new THREE.Mesh(drift, mat("snowDrift", () => ({ vertexColors: true, map: rp(snowTex()) })));
  dm.name = "drift"; dm.position.set(sx, sy, sz); dm.castShadow = true; dm.receiveShadow = true;
  // its crest inked (a child, so it rises with the drift): white on white, the line is what draws the drift's shape
  const crest = Array.from({ length: 25 }, (_, i) => { const z = -(hd + 2.5) + ((2 * hd + 5) * i) / 24; return V(crestX(z), driftH(crestX(z), z) + 0.03, z); });
  dm.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crest), 72, 0.045, 6, false), mat("driftCrest", () => ({ color: "#3a4658" }))));
  g.add(dm);
  // the fence along the front of the yard (a gap at the path), half buried; a lamp post by the path
  const b = new Batch(), wood = mat("fence", () => ({ color: "#6b5443" }));
  for (let x = -16; x <= 16; x += 2) {
    if (Math.abs(x - 1) < 1.5) continue;
    b.add(box(V(x - 0.07, -0.3, 9.4), V(x + 0.07, 1.1, 9.55)), wood);
  }
  for (const [a, c] of [[-16, -0.5], [2.5, 16]]) for (const y of [0.45, 0.9]) b.add(box(V(a, y - 0.05, 9.3), V(c, y + 0.05, 9.4)), wood);
  b.add(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8).translate(3.2, 1.6, 8.6), mat("pole", () => ({ color: "#33353a" })));
  b.add(new THREE.SphereGeometry(0.2, 12, 8).translate(3.2, 3.25, 8.6), mat("lantern", () => ({ color: "#fff1cf", emissive: new THREE.Color(1.6, 1.15, 0.6) })));
  const fg2 = new THREE.Group(); fg2.position.set(sx, sy, sz); b.build(fg2); g.add(fg2);
  // white hills behind, rock showing on the steep
  const hb = new Batch(), vc = mat("vcolHill", () => ({ vertexColors: true }));
  for (const [hx, hz, R, H] of [[-260, -560, 300, 45], [220, -700, 380, 70], [620, -420, 260, 38], [-650, -330, 280, 42]] as const) {
    const hl = polarHill(R, 36, 64, (r, a) => H * Math.max(0, 1 - (r / R) ** 2) ** 1.6 * (1 + 0.08 * Math.sin(a * 3 + hx)) - 2,
      (x, z, y, sl) => (sl > 0.3 + 0.15 * noise(x * 0.05, z * 0.05) ? mixC("#4f5057", "#66676e", 0.5 + 0.5 * noise(x, z, 2)) : C("#eef2f6")));
    hl.translate(sx + hx, sy, sz + hz); hb.add(hl, vc);
  }
  hb.build(g);
  return g;
}
