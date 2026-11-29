// A glacier tongue (jökulsporður) for any chapter's world: a broad lobe of ice flowing down onto the land, its snout a
// steep dirty cliff, its back rising to the ice cap. jokullShape is its shape, pure: a grid across the front and back
// up the glacier, the front curving back at the ends, the ice thinning to nothing at its sides and sunk into the ground
// all round. buildJokull makes it one vertex-coloured mesh on a painted crevasse texture: white snow and ice on top,
// blue ice on the steep faces and in the crevasses, black ash bands (ogives) near the snout. Opt-in: an outlet cut into
// the front (where a river or a flood comes out from under the ice).
import * as THREE from "three";
import { ctex } from "../look/paint";
import { kmat } from "./batch";

export type JokullOpts = {
  seed: number;
  /** the middle of the ice front, on the ground */
  front: [number, number, number];
  /** the front's width, the lobe's length back up the glacier, and the ice's height there (m) */
  width: number; length: number; height: number;
  /** the direction the ice flows toward, radians about y (0 = +z) */
  dir?: number;
  /** how far the front's ends curve back, as a share of the width (0 = a straight front) */
  curve?: number;
  /** the snout's cliff height (m, default height / 30, at least 8) */
  cliff?: number;
  /** black ash bands in the ice near the snout (0..1, default 0.6) */
  dirt?: number;
  /** a cut into the front: its place across (-1..1), half width and how deep back up the glacier (m) */
  outlet?: { u: number; half: number; back?: number };
  /** grid size across and along */
  nu?: number; nv?: number;
};

const hh = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

/** the tongue's shape: at(a, d) = the ice surface's world point `a` m across from the middle (+ = to the right looking
 *  down the flow) and `d` m back up the glacier from the front; d < 0 and |a| > width / 2 sink into the ground */
export function jokullShape(o: JokullOpts) {
  const W = o.width, L = o.length, H = o.height, cliff = o.cliff ?? Math.max(8, H / 30), dir = o.dir ?? 0, curve = o.curve ?? 0.15;
  const fx = Math.sin(dir), fz = Math.cos(dir), ax = Math.cos(dir), az = -Math.sin(dir), [x0, y0, z0] = o.front, s = o.seed;
  const out = o.outlet, back = out?.back ?? 160;
  const height = (a: number, d: number) => {
    if (d < 0) return -4;
    const e = 1 - Math.abs((2 * a) / W) ** 6;
    if (e <= 0) return -4;
    const ramp = cliff * sm(0, 16, d) + (H - cliff) * (d / L) ** 0.62;
    const wob = (2 + 0.012 * d) * Math.sin(a * 0.011 + s) * Math.sin(d * 0.009 + 2 * s) + 1.2 * Math.sin(a * 0.05 + d * 0.03 + s);
    let h = (ramp + wob * sm(0, 60, d)) * Math.sqrt(e);
    if (out) { const o2 = Math.max(0, 1 - ((a - (out.u * W) / 2) / out.half) ** 2); h *= 1 - 0.82 * o2 * (1 - sm(0, back, d)); }
    return h;
  };
  /** the front's set-back at a (the ends curve back) */
  const setBack = (a: number) => curve * W * ((2 * a) / W) ** 2;
  const at = (a: number, d: number): [number, number, number] => {
    const dd = d + setBack(a);
    return [x0 + ax * a - fx * dd, y0 + height(a, d), z0 + az * a - fz * dd];
  };
  return { at, height, cliff, W, L, H };
}

/** crevasses and flow lines (512 x 512, ~80 m a tile, white where the vertex colour shows): blue slashes in loose rows
 *  across the flow, faint stripes along it */
const crevasseTex = () => ctex("kit:crevasse", 512, 512, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(170,190,210,0.25)"; g.lineWidth = 6;
  for (let x = 0; x < 512; x += 30 + r() * 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8 * Math.sin(x), 512); g.stroke(); }
  g.lineCap = "round";
  for (let row = 0; row < 9; row++) for (let i = 0; i < 7; i++) {
    const y = row * 57 + 14 * r(), x = r() * 512, l = 26 + r() * 60, bend = (r() - 0.5) * 16;
    const w = 2.5 + r() * 2;
    for (const ox of [-512, 0, 512]) {
      g.strokeStyle = "rgba(70,120,170,0.55)"; g.lineWidth = w;
      g.beginPath(); g.moveTo(x + ox - l / 2, y); g.quadraticCurveTo(x + ox, y + bend, x + ox + l / 2, y + 2); g.stroke();
    }
  }
});
const rp = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; };
/** the ice's material: vertex colours over the crevasse texture */
export const iceMat = () => kmat("kit:jokull", () => ({ vertexColors: true, map: rp(crevasseTex()) }));

const C = (hex: string) => new THREE.Color(hex);
const SNOW = C("#f6f9fc"), FIRN = C("#dde8f1"), BLUE = C("#8fc0dd"), DEEP = C("#5f97c2"), ASH = C("#3f3c3e"), GRIT = C("#77726f");

/** the tongue as one mesh ("ice") in a Group */
export function buildJokull(o: JokullOpts): THREE.Group {
  const S = jokullShape(o), nu = o.nu ?? 140, nv = o.nv ?? 110, dirt = o.dirt ?? 0.6;
  // across: dense toward the middle; along: dense near the snout (a row in front of it, under the ground)
  const as: number[] = [], ds: number[] = [-8];
  for (let i = 0; i <= nu; i++) { const q = (i / nu) * 2 - 1; as.push(((Math.sign(q) * Math.abs(q) ** 1.25) * S.W) / 2 * 1.02); }
  for (let j = 0; j <= nv; j++) ds.push(S.L * (j / nv) ** 2.1);
  const n = as.length, pos = new Float32Array(n * ds.length * 3), col = new Float32Array(n * ds.length * 3), uv = new Float32Array(n * ds.length * 2);
  ds.forEach((d, j) => as.forEach((a, i) => { const k = j * n + i; pos.set(S.at(a, d), k * 3); uv.set([a / 80, d / 80], k * 2); }));
  const idx: number[] = [];
  for (let j = 0; j < ds.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const nrm = geo.attributes.normal as THREE.BufferAttribute, c = new THREE.Color();
  ds.forEach((d, j) => as.forEach((a, i) => {
    const k = j * n + i, steep = 1 - nrm.getY(k), noise = 0.5 + 0.5 * Math.sin(a * 0.013 + o.seed) * Math.sin(d * 0.011 - o.seed), y = pos[k * 3 + 1] - o.front[1];
    c.copy(SNOW).lerp(FIRN, 0.6 * noise * sm(0, 300, d));
    // ash bands: ogive arcs (bowed down-glacier) near the snout, and grit on the snout cliff
    const band = 0.5 + 0.5 * Math.sin((d - 0.00004 * a * a) * 0.045 + o.seed), near = 1 - sm(60, 700, d);
    c.lerp(ASH, dirt * near * sm(0.55, 0.85, band) * 0.85);
    c.lerp(BLUE, sm(0.25, 0.6, steep));
    c.lerp(GRIT, dirt * sm(0.3, 0.6, steep) * (1 - sm(10, 40, d)) * (0.55 + 0.35 * hh(i, 3)));
    c.lerp(ASH, dirt * 0.6 * sm(0.35, 0.6, steep) * sm(0.55, 0.9, Math.sin(y * 0.85 + a * 0.003 + o.seed))); // the cliff's ash layers
    c.lerp(DEEP, sm(0.7, 0.95, steep) * 0.6);
    col.set([c.r, c.g, c.b], k * 3);
  }));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, iceMat());
  m.name = "ice"; m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false;
  const g = new THREE.Group();
  g.add(m);
  return g;
}
