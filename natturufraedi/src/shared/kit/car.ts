// A car (moved from Kafli 2's sets.ts on its first reuse, Kafli 7's car parked on the street): a hatchback with a
// cabin to film in (door cards, seats, headliner; the front seats and the glass are their own groups, so a shot from
// inside can drop them), its body in Kafli 2's mustard unless asked for another colour. Materials "kit:car...": the
// upholstery's texture key "kit:fabric" draws the very same weave Kafli 2's "k02:fabric" did (a canvas texture is
// seeded by its key's length and first letter), so Kafli 2's pixels stay byte-identical.
import * as THREE from "three";
import { Batch, kmat, box, quad, slab, V, rp } from "./batch";
import { ctex } from "../look/paint";
import { twoTone } from "../look/shade";

export type CarOpts = { seed?: number; /** the body's colour (default Kafli 2's mustard) */ body?: string };
/** Kafli 2's mustard */
export const CAR_BODY = "#dca23a";
const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat("kit:" + name, make);

/** the car, its origin on the road under its middle, heading +x (its right side +z). Groups: "glass" (the windows,
 *  dropped for a shot from inside) and "front" (the front seats, ditto) */
export function buildCar(o: CarOpts = {}): THREE.Group {
  const g = new THREE.Group(), b = new Batch();
  const col = o.body ?? CAR_BODY, body = mat("carBody" + col, () => ({ color: col })), dark = mat("carDark", () => ({ color: "#2e2c2b" })), trim = mat("carTrim2", () => ({ color: "#8a847c", side: THREE.DoubleSide }));
  const seat = mat("carSeat3", () => ({ map: rp(fabricTex()), color: "#7c7468" })), seat2 = mat("carSeat4", () => ({ map: rp(fabricTex()), color: "#968c7e" })), head = mat("carHead2", () => ({ color: "#e4ddd0", side: THREE.DoubleSide }));
  // the shell's rounded parts: a profile in x-y (side view) extruded across the car with a bevel
  const extrudeXY = (pts: [number, number][], z0: number, z1: number, bevel = 0.05) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))),
    { depth: z1 - z0 - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, z0 + bevel);
  const arch = (cx: number, pts: [number, number][]) => { for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 - i / 10); pts.push([cx + Math.cos(a) * 0.42, 0.34 + Math.sin(a) * 0.42]); } };
  const tyre = mat("carTyre", () => ({ color: "#1f2024" })), hub = mat("carHub", () => ({ color: "#b9bec4" })), lamp = mat("carLamp", () => ({ color: "#f4f1e6", emissive: new THREE.Color(0.4, 0.38, 0.3) }));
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
  for (const s of [-1, 1]) { b.add(box(V(2.12, 0.72, s * 0.62 - 0.17), V(2.17, 0.86, s * 0.62 + 0.17)), lamp); b.add(box(V(-2.17, 0.74, s * 0.7 - 0.1), V(-2.12, 0.9, s * 0.7 + 0.1)), mat("carTail", () => ({ color: "#c8352b" }))); }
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
const fabricTex = () => ctex("kit:fabric", 128, 128, (g, r) => {
  g.fillStyle = "#e4e2de"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 2;
  for (let i = -128; i < 128; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke(); }
  for (let i = 0; i < 400; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.15)"; g.fillRect(r() * 127, r() * 127, 2, 2); }
  g.strokeStyle = "rgba(40,30,40,0.45)"; g.lineWidth = 3; g.strokeRect(2, 2, 124, 124); // the seams
});
