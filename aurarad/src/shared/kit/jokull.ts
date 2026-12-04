// A glacier tongue (jökulsporður) for any chapter's world: a broad lobe of ice flowing down onto the land, its snout a
// steep dirty cliff, its back rising to the ice cap. jokullShape is its shape, pure: a grid across the front and back
// up the glacier, the front curving back at the ends, the ice thinning to nothing at its sides and sunk into the ground
// all round. buildJokull makes it one vertex-coloured mesh on a painted crevasse texture: white snow and ice on top,
// blue ice on the steep faces and in the crevasses, black ash bands (ogives) near the snout. Opt-in: an outlet cut into
// the front (where a river or a flood comes out from under the ice), or a portal: the snout's cliff kept, sheer, across
// the outlet and a dark arch in it with an ice rim and an ink line ("portal", "arch", "archRim", "archInk").
import * as THREE from "three";
import { ctex } from "../look/paint";
import { kmat, rp, C } from "./batch";
import { noise } from "./terrain";
import { hh, sm } from "../math";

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
  /** an arch in the front instead of a notch: at u (-1..1 across), `half` m either side, `h` m tall; the cliff kept
   *  and made sheer for ~40 m either side of it */
  portal?: { u: number; half: number; h: number };
  /** grid size across and along */
  nu?: number; nv?: number;
};


/** the tongue's shape: at(a, d) = the ice surface's world point `a` m across from the middle (+ = to the right looking
 *  down the flow) and `d` m back up the glacier from the front; d < 0 and |a| > width / 2 sink into the ground */
export function jokullShape(o: JokullOpts) {
  const W = o.width, L = o.length, H = o.height, cliff = o.cliff ?? Math.max(8, H / 30), dir = o.dir ?? 0, curve = o.curve ?? 0.15;
  const fx = Math.sin(dir), fz = Math.cos(dir), ax = Math.cos(dir), az = -Math.sin(dir), [x0, y0, z0] = o.front, s = o.seed;
  const out = o.outlet, back = out?.back ?? 160, por = o.portal;
  /** how sheer the front is at a: 1 at a portal and ~40 m either side, 0 elsewhere (the 16 m snout ramp) */
  const sheer = (a: number) => (por ? 1 - sm(por.half + 40, por.half + 90, Math.abs(a - (por.u * W) / 2)) : 0);
  const height = (a: number, d: number) => {
    if (d < 0) return -4;
    const e = 1 - Math.abs((2 * a) / W) ** 6;
    if (e <= 0) return -4;
    const ramp = cliff * sm(0, 16 - 15 * sheer(a), d) + (H - cliff) * (d / L) ** 0.62;
    // gentle swells (noises at unrelated scales: a product of two sines tiles into an egg crate), at most ~20 m
    const wob = Math.min(20, 2 + 0.004 * d) * (0.45 * noise(a * 0.21 + 37 * s, d * 0.17) + 0.25 * noise(d * 0.53 - 11 * s, -a * 0.47)) + 1.2 * Math.sin(a * 0.05 + d * 0.03 + s);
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
  return { at, height, cliff, W, L, H, setBack };
}

/** crevasses (1024 x 1024, a 250 m tile, white where the vertex colour shows): scattered fields of short blue cracks,
 *  each field bowed and fanned its own way, with open snow between (no rows, no stripes, so no grid from afar) */
export const crevasseTex = () => ctex("kit:crevasse2", 1024, 1024, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1024, 1024);
  g.lineCap = "round";
  for (let f = 0; f < 9; f++) {
    const cx = r() * 1024, cy = r() * 1024, n = 5 + Math.floor(r() * 9), rot = (r() - 0.5) * 0.9, spread = 50 + r() * 90;
    for (let i = 0; i < n; i++) {
      const t = (i / n - 0.5) * 2, x = cx + t * spread * 0.4 + (r() - 0.5) * 30, y = cy + t * spread + (r() - 0.5) * 16, l = 30 + r() * 70, bend = (r() - 0.5) * 24;
      const dx = Math.cos(rot) * l / 2, dy = Math.sin(rot) * l / 2;
      for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) {
        g.strokeStyle = "rgba(64,112,166,0.6)"; g.lineWidth = 2 + r() * 3;
        g.beginPath(); g.moveTo(x + ox - dx, y + oy - dy); g.quadraticCurveTo(x + ox, y + oy + bend, x + ox + dx, y + oy + dy); g.stroke();
      }
    }
  }
});
/** the ice's material: vertex colours over the crevasse texture */
export const iceMat = () => kmat("kit:jokull", () => ({ vertexColors: true, map: rp(crevasseTex()) }));

const SNOW = C("#f6f9fc"), FIRN = C("#dde8f1"), BLUE = C("#8fc0dd"), DEEP = C("#5f97c2"), ASH = C("#3f3c3e"), GRIT = C("#77726f");

/** the tongue as one mesh ("ice") in a Group */
export function buildJokull(o: JokullOpts): THREE.Group {
  const S = jokullShape(o), nu = o.nu ?? 140, nv = o.nv ?? 110, dirt = o.dirt ?? 0.6;
  // across: dense toward the middle; along: dense near the snout (a row in front of it, under the ground)
  const as: number[] = [], ds: number[] = [-8];
  for (let i = 0; i <= nu; i++) { const q = (i / nu) * 2 - 1; as.push(((Math.sign(q) * Math.abs(q) ** 1.25) * S.W) / 2 * 1.02); }
  for (let j = 0; j <= nv; j++) ds.push(S.L * (j / nv) ** 2.1);
  const n = as.length, pos = new Float32Array(n * ds.length * 3), col = new Float32Array(n * ds.length * 3), uv = new Float32Array(n * ds.length * 2);
  // (with a portal, the cliff's height runs the crevasses up the sheer faces too, so they are not stretched flat)
  ds.forEach((d, j) => as.forEach((a, i) => { const k = j * n + i, p = S.at(a, d); pos.set(p, k * 3); uv.set([a / 250, (d + (o.portal ? 2.5 * Math.min(Math.max(0, p[1] - o.front[1]), 1.2 * S.cliff) : 0)) / 250], k * 2); }));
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
  if (o.portal) g.add(buildPortal(o, S));
  return g;
}

/** the portal: a dark mouth (near-black, unlit) standing just in front of the sheer cliff, an ice-blue rim round it
 *  and an ink line on its edge; set out at the front where o.portal says, facing down the glacier */
function buildPortal(o: JokullOpts, S: ReturnType<typeof jokullShape>) {
  const P = o.portal!, a0 = (P.u * S.W) / 2, g = new THREE.Group();
  g.name = "portal";
  const p = S.at(a0, -0.6);
  g.position.set(p[0], o.front[1], p[2]); g.rotation.y = o.dir ?? 0;
  /** the arch's outline from its left foot (under the water, y = -6) up over its crown to its right foot */
  const outline = (hw: number, h: number) => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(-hw, -6), new THREE.Vector2(-hw, 0.4 * h)];
    for (let i = 1; i < 24; i++) { const t = Math.PI * (1 - i / 24); pts.push(new THREE.Vector2(hw * Math.cos(t), 0.4 * h + 0.6 * h * Math.sin(t))); }
    pts.push(new THREE.Vector2(hw, 0.4 * h), new THREE.Vector2(hw, -6));
    return pts;
  };
  const mouth = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(outline(P.half, P.h))), new THREE.MeshBasicMaterial({ color: "#1a2633" }));
  mouth.name = "arch";
  const ring = new THREE.Shape(outline(P.half + 3.5, P.h + 3.2));
  ring.holes.push(new THREE.Path(outline(P.half, P.h).reverse()));
  const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 2.4, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -1.6), kmat("kit:portalRim", () => ({ color: "#a9d2ec" })));
  rim.name = "archRim"; rim.castShadow = true; rim.receiveShadow = true;
  const edge = outline(P.half + 0.3, P.h + 0.3).slice(1, -1).map((v) => new THREE.Vector3(v.x, v.y, 0.9));
  const ink = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge), 64, 0.6, 6, false), new THREE.MeshBasicMaterial({ color: "#0e141b" }));
  ink.name = "archInk";
  g.add(mouth, rim, ink);
  return g;
}
