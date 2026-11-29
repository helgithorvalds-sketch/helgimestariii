// Two flat yellow markers drawn into the 3D world, inked like the boards, always on top (no depth test):
//  - NewLand (row 27): today's new land, the part of the 1973 lava lobe (lavaLobe(LAVA_STOP)) beyond the old coast
//    (build.COAST), outlined in yellow and drawn on over the shot, then filled with a soft yellow;
//  - GapRuler (row 25): the 100 m between the stopped lava front and the harbour mouth, a dimension line with end ticks
//    that grows out from the front.
import * as THREE from "three";
import { NOINK } from "../../shared/look/ink";
import { lavaLobe, ELDFELL, HARBOUR_MOUTH, LAVA_STOP } from "./geo";
import { coastDist, lavaTopAt, COAST } from "./build";

type P2 = [number, number];
/** the lobe's outline at front distance D, counter-clockwise seen from above: left flank, the front arc, right flank */
const lobeOutline = (D: number, step = 3): P2[] => {
  const { ax, az, len, half } = lavaLobe(D), px = -az, pz = ax, s0 = -60, out: P2[] = [];
  const P = (s: number, w: number): P2 => [ELDFELL[0] + ax * s + px * w, ELDFELL[2] + az * s + pz * w];
  for (let s = s0; s < len - 45; s += step) out.push(P(s, -half));
  for (let i = 0; i <= 60; i++) { const ew = (i / 60) * 2 - 1; out.push(P(len - 45 * ew * ew, ew * half)); }
  for (let s = len - 45; s > s0; s -= step) out.push(P(s, half));
  return out;
};
/** the new land: the run of the lobe's outline that lies in the old sea, closed along the old coast */
export const newLandOutline = (D = LAVA_STOP): P2[] => {
  const ol = lobeOutline(D), wet = ol.map(([x, z]) => coastDist(x, z) < 0);
  const i0 = wet.indexOf(true), i1 = wet.lastIndexOf(true);
  if (i0 < 0) return [];
  // the exact crossings, by bisection between the last dry and the first wet point (and back)
  const cross = (a: P2, b: P2): P2 => {
    let lo = 0, hi = 1;
    for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2, x = a[0] + (b[0] - a[0]) * m, z = a[1] + (b[1] - a[1]) * m; if (coastDist(x, z) < 0) hi = m; else lo = m; }
    return [a[0] + (b[0] - a[0]) * hi, a[1] + (b[1] - a[1]) * hi];
  };
  const A = cross(ol[Math.max(0, i0 - 1)], ol[i0]), Bp = cross(ol[Math.min(ol.length - 1, i1 + 1)], ol[i1]);
  const out: P2[] = [A, ...ol.slice(i0, i1 + 1), Bp];
  // back from B to A along the old coast: walk the chord and push each point onto the coast along the lobe's axis
  const { ax, az } = lavaLobe(D);
  for (let k = 1; k < 24; k++) {
    const t = k / 24, x = Bp[0] + (A[0] - Bp[0]) * t, z = Bp[1] + (A[1] - Bp[1]) * t;
    let lo = -120, hi = 120;
    for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; if (coastDist(x + ax * m, z + az * m) < 0) hi = m; else lo = m; }
    out.push([x + ax * hi, z + az * hi]);
  }
  return out;
};
/** polygon area (m²) (tests/kafli01.world.test.ts checks the outline has a real one) */
export const areaOf = (pts: P2[]) => Math.abs(pts.reduce((s, [x, z], i) => { const [x2, z2] = pts[(i + 1) % pts.length]; return s + x * z2 - x2 * z; }, 0)) / 2;

const yAt = (x: number, z: number) => Math.max(0.8, (lavaTopAt(LAVA_STOP, x, z) ?? 0) + 0.8);
const onTop = (col: THREE.ColorRepresentation, opacity = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide });
/** a closed or open ribbon of width w along a polyline (xz), at height yAt */
const ribbon = (pts: P2[], w: number, closed: boolean) => {
  const pos: number[] = [], idx: number[] = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], p = pts[i];
    const d0 = closed || i > 0 ? a : p, d1 = closed || i < n - 1 ? b : p;
    let tx = d1[0] - d0[0], tz = d1[1] - d0[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const y = yAt(p[0], p[1]);
    pos.push(p[0] - tz * w / 2, y, p[1] + tx * w / 2, p[0] + tz * w / 2, y, p[1] - tx * w / 2);
  }
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) { const a = 2 * i, b = 2 * ((i + 1) % n); idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
};

/** the old coastline (before 1973) from x0 to x1 along the north-east shore, resampled every `step` m */
const oldCoast = (x0: number, x1: number, step = 4): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i < COAST.length - 1; i++) {
    const [ax, az] = COAST[i], [bx, bz] = COAST[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / step);
    for (let k = 0; k < n; k++) { const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n; if (x >= x0 && x <= x1 && z < 0) out.push([x, z]); }
  }
  return out;
};
export class NewLand {
  group = new THREE.Group();
  private ink: THREE.Mesh; private line: THREE.Mesh; private fill: THREE.Mesh; private tris: number; private coast: THREE.Group;
  constructor(root: THREE.Object3D) {
    const pts = newLandOutline();
    // the old coastline: white dashes (with an ink edge) across the new land and 60 m beyond it either side
    this.coast = new THREE.Group();
    const xs = pts.map((p) => p[0]), oc = oldCoast(Math.min(...xs) - 60, Math.max(...xs) + 60);
    for (let i = 0; i + 2 < oc.length; i += 3) {
      const seg = oc.slice(i, i + 3);
      const a = new THREE.Mesh(ribbon(seg, 6, false), onTop("#241726")), b = new THREE.Mesh(ribbon(seg, 3.2, false), onTop("#ffffff"));
      a.renderOrder = 12; b.renderOrder = 13;
      for (const m of [a, b]) { m.layers.set(NOINK); m.frustumCulled = false; this.coast.add(m); }
    }
    this.group.add(this.coast);
    this.ink = new THREE.Mesh(ribbon(pts, 9, true), onTop("#241726"));
    this.line = new THREE.Mesh(ribbon(pts, 5, true), onTop("#ffd23f"));
    const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z)));
    const fg = new THREE.ShapeGeometry(shape); fg.rotateX(Math.PI / 2); // shape xy -> world xz (y = z)
    const p = fg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setXYZ(i, x, yAt(x, z), z); }
    this.fill = new THREE.Mesh(fg, onTop("#ffd23f", 0.3));
    this.tris = (this.line.geometry.index as THREE.BufferAttribute).count;
    this.fill.renderOrder = 9; this.ink.renderOrder = 10; this.line.renderOrder = 11;
    for (const m of [this.ink, this.line, this.fill]) { m.layers.set(NOINK); m.frustumCulled = false; this.group.add(m); }
    this.group.visible = false;
    root.add(this.group);
  }
  /** k 0..1: the outline draws on over the first 80 %, then the fill fades in */
  set(k: number) {
    this.group.visible = k > 0;
    const n = Math.floor((this.tris / 6) * Math.min(1, k / 0.8)) * 6;
    this.line.geometry.setDrawRange(0, n); this.ink.geometry.setDrawRange(0, n);
    (this.fill.material as THREE.MeshBasicMaterial).opacity = 0.32 * Math.max(0, (k - 0.75) / 0.25);
    this.coast.visible = k > 0;
  }
}

export class GapRuler {
  group = new THREE.Group();
  private bar: THREE.Group;
  constructor(root: THREE.Object3D) {
    const t = lavaLobe(LAVA_STOP).tip, m: P2 = [HARBOUR_MOUTH[0], HARBOUR_MOUTH[2]], dx = m[0] - t[0], dz = m[1] - t[1], L = Math.hypot(dx, dz);
    this.bar = new THREE.Group();
    const mk = (w: number, h: number, col: string, ro: number, x = 0) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2).translate(x, 0, 0), onTop(col)); me.renderOrder = ro; me.layers.set(NOINK); me.frustumCulled = false; return me; };
    this.bar.add(mk(L, 7, "#241726", 10, L / 2), mk(L - 3, 3.6, "#ffd23f", 11, L / 2));
    for (const x of [0, L]) this.bar.add(mk(6.5, 26, "#241726", 10, x), mk(3.2, 22.5, "#ffd23f", 11, x));
    this.bar.position.set(t[0], 4, t[1]); this.bar.rotation.y = -Math.atan2(dz, dx);
    this.group.add(this.bar);
    this.group.visible = false;
    root.add(this.group);
  }
  /** k 0..1: the line grows out from the front to the mouth */
  set(k: number) { this.group.visible = k > 0; this.bar.scale.set(Math.max(0.001, k), 1, 1); }
}
