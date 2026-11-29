// Kafli 2's small sets (geo.ts places): the car Kári and Sóley ride in today (a mustard hatchback with a cabin to film
// in: door cards, seats, headliner; the front seats and the glass are their own groups so a shot from inside can drop
// them), the cliff (a basalt face with a crack, the flake that spalls off, its pieces, the water and ice in the crack,
// the frost that creeps over it, the talus below) and the winter yard (snow, the shared red bárujárnshús with snow on
// its roof, the drift in its lee, a fence, a lamp post, white hills behind).
import * as THREE from "three";
import { Batch, kmat, key, box, quad, slab, V, rp, C, mixC } from "../../shared/kit/batch";
import { hh } from "../../shared/math";
import { barujarnshus, WALLS, ROOFS } from "../../shared/kit/houses";
import { heightfield, polarHill, noise } from "../../shared/kit/terrain";
import { ctex } from "../../shared/look/paint";
import { twoTone } from "../../shared/look/shade";
import { BERG, FLAKE, talusY, flakeOutline, inFlake, SKAFL, HOUSE, DRIFT } from "./geo";

/** a Kafli 2 material (cache key k02:name) */
export const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(key("02", name), make);


// ---------------- the car ----------------
/** the car, its origin on the road under its middle, heading +x (its right side +z). Groups: "glass" (the windows,
 *  dropped for a shot from inside) and "front" (the front seats, ditto) */
export function buildCar(_o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch();
  const body = mat("carBody", () => ({ color: "#dca23a" })), dark = mat("carDark", () => ({ color: "#2e2c2b" })), trim = mat("carTrim2", () => ({ color: "#8a847c", side: THREE.DoubleSide }));
  const seat = mat("carSeat3", () => ({ map: rp(fabricTex()), color: "#7c7468" })), seat2 = mat("carSeat4", () => ({ map: rp(fabricTex()), color: "#968c7e" })), head = mat("carHead2", () => ({ color: "#e4ddd0", side: THREE.DoubleSide }));
  // the shell's rounded parts: a profile in x-y (side view) extruded across the car with a bevel
  const extrudeXY = (pts: [number, number][], z0: number, z1: number, bevel = 0.05) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))),
    { depth: z1 - z0 - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, z0 + bevel);
  const arch = (cx: number, pts: [number, number][]) => { for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 - i / 10); pts.push([cx + Math.cos(a) * 0.42, 0.34 + Math.sin(a) * 0.42]); } };
  const tyre = mat("tyre", () => ({ color: "#1f2024" })), hub = mat("hub", () => ({ color: "#b9bec4" })), lamp = mat("lamp", () => ({ color: "#f4f1e6", emissive: new THREE.Color(0.4, 0.38, 0.3) }));
  // the shell: the sides (wheel arches cut out, rounded corners), bonnet, tail, floor, bumpers, sills
  const side: [number, number][] = [[-2.1, 0.36]];
  arch(-1.35, side); arch(1.35, side);
  side.push([2.1, 0.36], [2.16, 0.6], [2.12, 0.92], [2.0, 0.98], [-2.04, 0.99], [-2.14, 0.9]);
  for (const s of [-1, 1]) {
    b.add(extrudeXY(side, s * 0.9 - 0.07, s * 0.9 + 0.07, 0.03), body);
    const z = s * 0.79, xa = s < 0 ? -1.85 : 1.2, xb = s < 0 ? 1.2 : -1.85; // door cards, facing in (inside the shell's bevel)
    b.add(quad(V(xa, 0.42, z), V(xb, 0.42, z), V(xb, 0.97, z), V(xa, 0.97, z)), trim);
    b.add(box(V(-1.9, 0.94, s * 0.9 - 0.07), V(1.25, 1.0, s * 0.9 + 0.07)), dark); // belt-line rubber
  }
  b.add(extrudeXY([[1.2, 0.5], [2.1, 0.5], [2.15, 0.8], [2.02, 0.96], [1.2, 1.0]], -0.86, 0.86, 0.06), body); // the bonnet, rounded at its nose
  b.add(extrudeXY([[-2.12, 0.5], [-1.85, 0.5], [-1.85, 1.02], [-2.0, 1.0], [-2.14, 0.86]], -0.86, 0.86, 0.05), body); // the tail
  b.add(box(V(-1.85, 0.3, -0.85), V(1.2, 0.42, 0.85)), dark);
  b.add(box(V(2.1, 0.28, -0.92), V(2.28, 0.6, 0.92)), dark); b.add(box(V(-2.28, 0.28, -0.92), V(-2.1, 0.6, 0.92)), dark);
  for (const s of [-1, 1]) { b.add(box(V(2.12, 0.72, s * 0.62 - 0.17), V(2.17, 0.86, s * 0.62 + 0.17)), lamp); b.add(box(V(-2.17, 0.74, s * 0.7 - 0.1), V(-2.12, 0.9, s * 0.7 + 0.1)), mat("tail", () => ({ color: "#c8352b" }))); }
  for (const x of [1.35, -1.35]) for (const s of [-1, 1]) {
    b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18).rotateX(Math.PI / 2).translate(x, 0.34, s * 0.82), tyre);
    b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.25, 12).rotateX(Math.PI / 2).translate(x, 0.34, s * 0.82), hub);
  }
  // the greenhouse: pillars, roof, headliner (inside, facing down)
  const pillar = (p: THREE.Vector3, q: THREE.Vector3) => { const d = q.clone().sub(p), M = new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), V(1, 1, 1)); b.add(slab(0.1, d.length(), 0.08, M), dark); };
  for (const s of [-1, 1]) {
    const z = s * 0.84;
    pillar(V(1.2, 0.98, z), V(0.5, 1.58, z * 0.94)); pillar(V(-0.05, 0.98, z), V(-0.05, 1.58, z * 0.94));
    pillar(V(-1.3, 0.98, z), V(-1.3, 1.58, z * 0.94)); pillar(V(-1.9, 0.98, z), V(-1.75, 1.58, z * 0.94));
  }
  b.add(extrudeXY([[-1.84, 1.55], [0.58, 1.55], [0.5, 1.63], [-1.74, 1.66]], -0.86, 0.86, 0.04), body); // the roof, its edges rounded
  b.add(quad(V(0.5, 1.5, -0.8), V(0.5, 1.5, 0.8), V(-1.75, 1.5, 0.8), V(-1.75, 1.5, -0.8)), head); // under the roof's bevel
  // the back seat (cushion, a leaning backrest, two headrests) and the parcel shelf
  b.add(box(V(-1.55, 0.42, -0.78), V(-0.95, 0.62, 0.78)), seat);
  b.add(slab(0.16, 0.7, 1.56, new THREE.Matrix4().compose(V(-1.63, 0.95, 0), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), 0.2), V(1, 1, 1))), seat2);
  for (const s of [-1, 1]) b.add(box(V(-1.78, 1.27, s * 0.38 - 0.15), V(-1.66, 1.45, s * 0.38 + 0.15)), seat);
  b.add(box(V(-1.86, 0.98, -0.8), V(-1.66, 1.02, 0.8)), dark);
  b.build(g); // the cabin is shaded by its roof and pillars: the window light falls in patches across the seat
  // the front seats and the dashboard, apart
  const front = new THREE.Group(), fb = new Batch();
  front.name = "front";
  for (const s of [-1, 1]) {
    fb.add(box(V(0.1, 0.42, s * 0.42 - 0.25), V(0.65, 0.6, s * 0.42 + 0.25)), seat);
    fb.add(slab(0.14, 0.72, 0.5, new THREE.Matrix4().compose(V(0.02, 0.95, s * 0.42), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), 0.15), V(1, 1, 1))), seat2);
    fb.add(box(V(-0.08, 1.28, s * 0.42 - 0.13), V(0.04, 1.46, s * 0.42 + 0.13)), seat);
  }
  fb.add(box(V(0.95, 0.6, -0.84), V(1.25, 1.02, 0.84)), dark);
  fb.build(front);
  g.add(front);
  // the glass: a dark blue-grey tint, so from outside the car reads as a car
  const glass = new THREE.Group(), gm = twoTone(new THREE.MeshLambertMaterial({ color: "#3d4f66", transparent: true, opacity: 0.55 }));
  glass.name = "glass";
  const pane = (a: THREE.Vector3, bb: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => glass.add(new THREE.Mesh(quad(a, bb, c, d), gm));
  for (const s of [-1, 1]) { const z = s * 0.86, zz = s * 0.81; pane(V(-1.85, 1.0, z), V(1.18, 1.0, z), V(0.5, 1.56, zz), V(-1.72, 1.56, zz)); }
  pane(V(1.2, 1.0, 0.84), V(1.2, 1.0, -0.84), V(0.52, 1.56, -0.8), V(0.52, 1.56, 0.8));
  pane(V(-1.9, 1.0, -0.84), V(-1.9, 1.0, 0.84), V(-1.76, 1.56, 0.8), V(-1.76, 1.56, -0.8));
  for (const m of glass.children) (m as THREE.Mesh).material = gm;
  gm.side = THREE.DoubleSide;
  g.add(glass);
  return g;
}

/** car upholstery (128 x 128): a woven twill with flecks, grey-scale (the material colours it) */
const fabricTex = () => ctex(key("02", "fabric"), 128, 128, (g, r) => {
  g.fillStyle = "#e4e2de"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 2;
  for (let i = -128; i < 128; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke(); }
  for (let i = 0; i < 400; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.15)"; g.fillRect(r() * 127, r() * 127, 2, 2); }
  g.strokeStyle = "rgba(40,30,40,0.45)"; g.lineWidth = 3; g.strokeRect(2, 2, 124, 124); // the seams
});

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
 *  0.3-0.6 m wide round the flake and along the seams; the frost material's alphaTest = 1 - frost shows it spreading */
const frostArrival = () => ctex(key("02", "frostArrival2"), 512, 256, (g) => {
  const img = g.createImageData(512, 256), d = img.data, fx = FLAKE.c[0] - BERG[0], fy = FLAKE.c[1] - BERG[1];
  const O = flakeOutline(1.1).map(([x, y]) => [x + fx, y + fy] as [number, number]), lines = [...seams(), [...O, O[0]]];
  for (let j = 0; j < 256; j++) for (let i = 0; i < 512; i++) {
    const x = FACE.x0 + ((i + 0.5) / 512) * (FACE.x1 - FACE.x0), y = FACE.y1 - ((j + 0.5) / 256) * (FACE.y1 - FACE.y0);
    let dist = Infinity;
    for (const L of lines) for (let k = 0; k < L.length - 1; k++) dist = Math.min(dist, segDist(x, y, L[k], L[k + 1]));
    const n = Math.sin(i * 0.21) * Math.sin(j * 0.33) + 0.5 * Math.sin(i * 0.57 + j * 0.41), a = Math.round(255 * Math.max(0.02, Math.min(1, 1 - dist / 0.55 + 0.12 * n))), k = (j * 512 + i) * 4;
    d[k] = d[k + 1] = d[k + 2] = a; d[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
});
export const basaltMat = () => mat("basalt2", () => ({ vertexColors: true, map: rp(basaltTex()) }));
// albedos: lit by the day key they land on screen near #6a6c74 / #50525a (blue-grey basalt), shaded near #3a3c48
const ROCK0 = "#8c8f98", ROCK1 = "#6c6f78", GAP = C("#141317");
/** the face's relief at (x, y) (m, in the set's frame): columns, ledges, and the flake's recess */
const faceZ = (x: number, y: number) => {
  const tri = Math.abs(((x / 0.95 + 0.15 * Math.sin(y * 0.4)) % 1 + 1) % 1 * 2 - 1);
  let z = 0.2 * (1 - tri) + 0.18 * noise(x * 3, y * 3) + 0.25 * Math.sin(y * 0.7 + x * 0.1) - 0.35 * Math.max(0, Math.sin(y * 1.3)) ** 8;
  const fx = FLAKE.c[0] - BERG[0], fy = FLAKE.c[1] - BERG[1];
  if (inFlake(x - fx, y - fy, 1.1)) z -= 0.42; // the flake's bed: a recess a little larger than it, so a crack shows all round
  return z;
};
/** the cliff set: the face ("face"), its frost ("frost", alphaTest set per frame), the crack's seams, the talus with
 *  moss tufts, the grassy top, the flake ("flake", centred at FLAKE.c with its foot hinge below), its pieces
 *  ("piece0".., hidden) and the ice bulging out of the crack's top ("crackIce") */
export function buildBerg(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), [bx, by, bz] = BERG, s = o.seed, fx = FLAKE.c[0] - bx, fy = FLAKE.c[1] - by;
  // the face: an upward heightfield over (x, -y), stood up (rotated +90 degrees about x) so its relief points +z; the
  // flake's bed ink-dark, so the crack reads as a black gap all round it
  const relief = (x: number, y: number) => faceZ(x, y) + 0.05 * Math.sin(x * 1.7 + s) * Math.sin(y * 2.1 - s);
  const face = heightfield(FACE.x0, FACE.x1, -FACE.y1, -FACE.y0, 120, 52, (x, z) => relief(x, -z),
    (x, z, h) => (inFlake(x - fx, -z - fy, 1.1) ? GAP.clone() : mixC(ROCK0, ROCK1, 0.5 + 0.4 * noise(x * 2, -z * 2 + s)).lerp(C("#5f6b4c"), h < -0.3 ? 0 : 0.25 * Math.max(0, Math.sin(-z * 1.3 + 1.2)) ** 6)), 4);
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
  const tb = new Batch(), moss = mat("moss", () => ({ color: "#6f8a44" })), grass = mat("cliffGrass", () => ({ color: "#7a9a4c" }));
  for (let i = 0; i < 34; i++) { // mossy tufts on the scree, for scale
    const x = -9 + 18 * hh(i, 101), z = 0.6 + 9 * hh(i, 102) ** 1.4, r = 0.12 + 0.22 * hh(i, 103);
    tb.add(new THREE.SphereGeometry(r, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.3, 0.6, 1).translate(x, talusY(x, z + bz) - by - 0.02, z), moss);
  }
  tb.add(box(V(FACE.x0, FACE.y1 - 0.25, -8), V(FACE.x1, FACE.y1 + 0.3, 0.35)), grass);
  for (let i = 0; i < 26; i++) { const x = FACE.x0 + 0.5 + 19 * hh(i, 104), r = 0.15 + 0.2 * hh(i, 105); tb.add(new THREE.SphereGeometry(r, 8, 5).scale(1.4, 0.8, 1).translate(x, FACE.y1 + 0.3, 0.25), grass); }
  const tg = new THREE.Group(); tg.position.set(bx, by, bz); tb.build(tg); g.add(tg);
  // a jagged slab: the outline extruded, its front weathered rock like the face, its broken sides and back fresh grey
  const slabGeo = (pts: [number, number][], t: number, seed: number) => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: t, bevelEnabled: false, steps: 1 }).translate(0, 0, -t / 2);
    const q = geo.attributes.position as THREE.BufferAttribute, cols: number[] = [];
    geo.computeVertexNormals();
    const n = geo.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i), y = q.getY(i), front = n.getZ(i) > 0.9;
      const c = front ? mixC(ROCK0, ROCK1, 0.5 + 0.4 * noise(x * 6 + seed, y * 6)) : C("#6b6d74");
      cols.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < q.count; i++) uv.setXY(i, (q.getX(i) + FLAKE.c[0] - BERG[0]) / 4, (q.getY(i) + FLAKE.c[1] - BERG[1]) / 4);
    return geo;
  };
  const flake = new THREE.Mesh(slabGeo(flakeOutline(), FLAKE.ht * 2, s), basaltMat());
  flake.name = "flake"; flake.castShadow = true; flake.receiveShadow = true; flake.position.set(...FLAKE.c);
  g.add(flake);
  for (let k = 0; k < 4; k++) {
    const sc = 0.32 + 0.12 * hh(k, 31), pts = flakeOutline(sc).map(([x, y], i) => [x * (0.8 + 0.4 * hh(i + k * 7, 32)), y * (0.8 + 0.4 * hh(i + k * 7, 33))] as [number, number]);
    const pc = new THREE.Mesh(slabGeo(pts, 0.3, s + k), basaltMat());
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
    (x, z, _y, sl) => C("#ffffff").lerp(C("#cddbea"), x > crestX(z) ? Math.min(1, sl * 2.2) : 0), 10);
  const dm = new THREE.Mesh(drift, mat("snowDrift", () => ({ vertexColors: true, map: rp(snowTex()) })));
  dm.name = "drift"; dm.position.set(sx, sy, sz); dm.castShadow = true; dm.receiveShadow = true;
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
