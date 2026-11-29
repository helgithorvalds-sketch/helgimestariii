// The jökulhlaup itself (geo.ts: its course, size, level and speed): one water surface over the flood's course, posed
// every frame (Flood.set): rolling waves that run downstream, the water piling up on the bridge's piers, foam on the
// crests, along the edges and at the outlet, muddy streaks scrolling down the flow; and the ice riding it: chunks of
// white, blue and ash-striped ice, big flat slabs and small lumps, tumbling as they go (iceAt).
import * as THREE from "three";
import { key, kmat } from "../../shared/kit/batch";
import { ctex } from "../../shared/look/paint";
import { untone } from "../../shared/look/shade";
import { NOINK } from "../../shared/look/ink";
import { SNOUT, PLAIN, BRIDGE, ROAD_Z, floodX, floodHalf, floodLevel, iceAt, N_ICE, smooth } from "./geo";

const C = (hex: string) => new THREE.Color(hex);
/** on-screen targets, pre-inverted through the tone map (the water is unlit: its relief is shaded here toward the key) */
const MUD = untone("#5f4834"), DEEP = untone("#3b2b1c"), FOAM = untone("#f1e8d8"), SILT = untone("#7a5f44"), SKY = untone("#a9c3dc");
/** the piers the water piles up against (x) */
const PIERS = Array.from({ length: BRIDGE.spans + 1 }, (_, j) => BRIDGE.x0 + j * BRIDGE.span);

/** the water's height at a point of the flood for size k at time t: its level and the waves (wave = their part) */
export const floodWave = (x: number, z: number, q: number, k: number, t: number) => {
  const s = z - SNOUT.z, A = (0.35 + 0.75 * k) * (1 - 0.65 * q * q) * (1 + 1.3 * Math.exp(-Math.max(0, s) / 260)); // rapids out of the ice
  const w = 0.5 * Math.sin(0.25 * s - 3.2 * t + 0.04 * x) + 0.3 * Math.sin(0.55 * s + 0.21 * x - 5.6 * t) + 0.35 * Math.sin(0.06 * s - 0.6 * t + 1.3 * Math.sin(0.012 * x))
    + 0.2 * Math.sin(0.9 * s - 0.33 * x - 8.5 * t);
  let pile = 0;
  for (const px of PIERS) pile += Math.exp(-((x - px) ** 2) / 22 - ((z - ROAD_Z + 4) ** 2) / 40);
  return { y: floodLevel(z, k) + A * w + 1.4 * k * pile, wave: A * w, pile: Math.min(1, pile) };
};

/** muddy streaks along the flow (256 x 512, ~30 x 60 m), multiplied over the vertex colours */
const streakTex = () => ctex(key("02", "floodStreaks"), 256, 512, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 512);
  g.lineCap = "round";
  for (let i = 0; i < 120; i++) {
    const x = r() * 256, y = r() * 512, l = 30 + r() * 120;
    g.strokeStyle = `rgba(110,90,70,${0.12 + 0.18 * r()})`; g.lineWidth = 3 + r() * 7;
    for (const oy of [-512, 0, 512]) { g.beginPath(); g.moveTo(x, y + oy); g.quadraticCurveTo(x + (r() - 0.5) * 14, y + oy + l / 2, x + (r() - 0.5) * 10, y + oy + l); g.stroke(); }
  }
});
/** foam streaks riding the surface (256 x 512, see-through): torn white threads and bubbles along the flow, a thin
 *  brown rim so they read on pale water too */
const foamTex = () => ctex(key("02", "floodFoam"), 256, 512, (g, r) => {
  g.clearRect(0, 0, 256, 512);
  g.lineCap = "round";
  const lines: [number, number, number, number, number][] = [];
  for (let i = 0; i < 26; i++) lines.push([r() * 256, r() * 512, 50 + r() * 140, 1.5 + r() * 3, (r() - 0.5) * 18]);
  for (const pass of [0, 1]) for (const [x, y, l, w, b] of lines) for (const oy of [-512, 0, 512]) for (const ox of [-256, 0, 256]) {
    g.strokeStyle = pass ? "rgba(255,255,255,0.95)" : "rgba(80,60,40,0.55)"; g.lineWidth = pass ? w : w + 3;
    g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + b, y + oy + l / 2, x + ox + b * 0.4, y + oy + l); g.stroke();
  }
  for (let i = 0; i < 60; i++) { const x = r() * 256, y = r() * 512, rad = 1.5 + r() * 3; g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
});
const rpt = (t: THREE.Texture) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

/** the flood's surface: a grid across the flow (q, dense in the middle) and down it (z, dense at the road); a foam layer
 *  on the same grid scrolls faster than the water */
export class Flood {
  mesh: THREE.Mesh; foam: THREE.Mesh;
  private qs: number[]; private zs: number[]; private tex: THREE.Texture; private ftex: THREE.Texture; private last = "";
  constructor(root: THREE.Object3D) {
    const qs: number[] = [], zs: number[] = [];
    for (let i = 0; i <= 110; i++) { const v = (i / 110) * 2 - 1; qs.push(Math.sign(v) * Math.abs(v) ** 1.5 * 1.12); }
    for (let z = ROAD_Z; z > SNOUT.z - 50; z -= 1.4 + 0.02 * Math.abs(z - ROAD_Z)) zs.unshift(z);
    zs.unshift(SNOUT.z - 50);
    for (let z = ROAD_Z + 1.4; z < PLAIN.z1 - 150; z += 1.4 + 0.02 * Math.abs(z - ROAD_Z)) zs.push(z);
    this.qs = qs; this.zs = zs;
    const n = qs.length * zs.length, g = new THREE.BufferGeometry(), idx: number[] = [];
    for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < qs.length - 1; i++) { const a = j * qs.length + i, b = a + 1, c = a + qs.length, d = c + 1; idx.push(a, c, b, b, c, d); }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    g.setIndex(idx);
    // their own copies of the textures, so each World on the page scrolls its own (a crossfade draws two)
    this.tex = rpt(streakTex()); this.ftex = rpt(foamTex());
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, map: this.tex }));
    this.mesh.frustumCulled = false; this.mesh.visible = false;
    const fg = new THREE.BufferGeometry(); // the same grid (shared position and uv), its own fading alpha
    fg.setAttribute("position", g.attributes.position); fg.setAttribute("uv", g.attributes.uv); fg.setIndex(g.index);
    fg.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    this.foam = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: this.ftex, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, color: untone("#f4ede2") }));
    this.foam.frustumCulled = false; this.foam.visible = false; this.foam.layers.set(NOINK); this.foam.renderOrder = 0.2;
    root.add(this.mesh, this.foam);
  }
  /** the surface for flood size k at time t (s), shaded toward the key `sun` (world direction toward it); the crests'
   *  foam and the foam streaks fade with the distance from the lens `eye` (far off they would only pale the water) */
  set(k: number, t: number, sun?: THREE.Vector3, eye?: THREE.Vector3) {
    this.mesh.visible = this.foam.visible = k > 0.01;
    const ex = eye?.x ?? 0, ez = eye?.z ?? 0;
    this.tex.offset.set(0, (-t * 10) / 90); this.ftex.offset.set(0, (-t * 15) / 90);
    const tag = `${k.toFixed(4)}|${t.toFixed(4)}|${sun ? sun.toArray().map((v) => v.toFixed(3)).join() : ""}|${eye ? eye.toArray().map((v) => v.toFixed(1)).join() : ""}`;
    if (!this.mesh.visible || tag === this.last) return;
    this.last = tag;
    const geo = this.mesh.geometry, P = geo.attributes.position as THREE.BufferAttribute, Cc = geo.attributes.color as THREE.BufferAttribute, U = geo.attributes.uv as THREE.BufferAttribute;
    const nq = this.qs.length, foam = new Float32Array(P.count), fade = new Float32Array(P.count);
    this.zs.forEach((z, j) => {
      const hw = floodHalf(z, k), cx = floodX(z), wob = 1 + 0.07 * Math.sin(z * 0.019) + 0.04 * Math.sin(z * 0.071 + 1);
      this.qs.forEach((q, i) => {
        const v = j * nq + i, x = cx + q * hw * wob, aq = Math.abs(q);
        const { y, wave, pile } = floodWave(x, z, Math.min(1, aq), k, t), e = smooth((aq - 0.9) / 0.16);
        P.setXYZ(v, x, y * (1 - e) - 0.9 * e, z);
        U.setXY(v, x / 45, z / 90);
        const crest = smooth((wave - 0.58) / 0.25), edge = smooth((aq - 0.9) / 0.08) * (1 - smooth((aq - 1.02) / 0.04)), outlet = Math.exp(-Math.max(0, z - SNOUT.z) / 45);
        const near = Math.max(0, Math.min(1, 1.3 - Math.hypot(x - ex, z - ez) / 420));
        foam[v] = Math.min(1, 0.7 * crest * near + 0.4 * edge + 0.9 * pile + 0.5 * outlet);
        fade[v] = near;
        Cc.setXYZ(v, smooth(-wave / 0.55), 0.5 + 0.5 * Math.sin(x * 0.05 + z * 0.02), 1 - smooth(aq / 0.5)); // deep, silt, middle: mixed below
      });
    });
    geo.computeVertexNormals();
    const N = geo.attributes.normal as THREE.BufferAttribute, L = sun ?? new THREE.Vector3(0.3, 0.8, 0.5), c = new THREE.Color(), ey = eye?.y ?? 50;
    for (let v = 0; v < P.count; v++) {
      const deep = Cc.getX(v), silt = Cc.getY(v) * Cc.getZ(v), lit = Math.max(0, N.getX(v) * L.x + N.getY(v) * L.y + N.getZ(v) * L.z);
      // the sky in the water where it is seen at a grazing angle (the wave faces turned from the lens): it reads as water
      const vx = ex - P.getX(v), vy = ey - P.getY(v), vz = ez - P.getZ(v), vl = Math.hypot(vx, vy, vz) || 1;
      const fres = (1 - Math.max(0, (N.getX(v) * vx + N.getY(v) * vy + N.getZ(v) * vz) / vl)) ** 5;
      c.copy(MUD).lerp(DEEP, deep * 0.8).lerp(SILT, 0.3 * silt).multiplyScalar(0.6 + 0.6 * lit).lerp(SKY, 0.3 * fres).lerp(FOAM, foam[v]);
      Cc.setXYZ(v, c.r, c.g, c.b);
    }
    // the foam streaks' layer: its own colour attribute (rgba), its alpha fading with the distance
    const F = this.foam.geometry.attributes.color as THREE.BufferAttribute;
    for (let v = 0; v < P.count; v++) F.setXYZW(v, 1, 1, 1, fade[v]);
    P.needsUpdate = true; Cc.needsUpdate = true; U.needsUpdate = true; F.needsUpdate = true;
  }
}

/** ice chunk i: a jittered icosahedron, faceted; white with blue facets, or striped with black ash */
const chunkGeo = (i: number, r: number, dirty: boolean) => {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position as THREE.BufferAttribute, cols: number[] = [];
  const h = (k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };
  const flat = Math.min(0.75, 3.2 / r);
  const v = new THREE.Vector3();
  const jitter = new Map<string, number>();
  for (let k = 0; k < p.count; k++) { // the same jitter for every copy of a vertex, so the faces stay closed
    v.fromBufferAttribute(p, k);
    const id = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
    if (!jitter.has(id)) jitter.set(id, 0.72 + 0.5 * h(jitter.size));
    const s = jitter.get(id)!;
    p.setXYZ(k, v.x * s * r * (1 + 0.25 * h(1)), v.y * s * r * flat, v.z * s * r * (0.8 + 0.3 * h(2)));
  }
  g.computeVertexNormals();
  const n = g.attributes.normal as THREE.BufferAttribute;
  for (let k = 0; k < p.count; k += 3) { // per face: white on top, blue on the sides, ash bands on a dirty one
    const ny = (n.getY(k) + n.getY(k + 1) + n.getY(k + 2)) / 3, cy = (p.getY(k) + p.getY(k + 1) + p.getY(k + 2)) / 3 / (r * flat);
    const col = C(ny > 0.35 ? "#f7fbff" : ny > -0.2 ? "#d8ebf7" : "#9ccbe6");
    if (dirty && Math.sin(cy * 5 + i) > 0.35) col.lerp(C("#403c3d"), 0.8);
    for (let m = 0; m < 3; m++) cols.push(col.r, col.g, col.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  return g;
};
/** the ice riding the flood, and the blocks it has already stranded on the sand along its margins */
export class FloodIce {
  private chunks: THREE.Mesh[] = []; private stranded = new THREE.Group();
  constructor(root: THREE.Object3D) {
    const m = kmat(key("02", "floodIce"), () => ({ vertexColors: true }));
    for (let i = 0; i < N_ICE; i++) {
      const a = iceAt(i, 0), mesh = new THREE.Mesh(chunkGeo(i, a.r, a.dirty), m);
      mesh.castShadow = true; mesh.receiveShadow = true; mesh.visible = false;
      this.chunks.push(mesh); root.add(mesh);
    }
    for (let i = 0; i < 26; i++) { // strandaðir jakar: half sunk into the sand just outside the water, both banks
      const h = (k: number) => { const v = Math.sin(i * 57.3 + k * 91.1) * 43758.5453; return v - Math.floor(v); };
      const z = SNOUT.z + 60 + 1500 * h(1), side = i % 2 ? 1 : -1, r = 2.5 + 6 * h(2) ** 1.5, x = floodX(z) + side * (floodHalf(z, 1) * (1.06 + 0.25 * h(3)) + r);
      const mesh = new THREE.Mesh(chunkGeo(200 + i, r, h(4) < 0.5), m);
      mesh.position.set(x, -0.25 * r * Math.min(0.62, 1.7 / r), z); mesh.rotation.set(0.2 * (h(5) - 0.5), h(6) * 6.28, 0.2 * (h(7) - 0.5));
      mesh.castShadow = true; mesh.receiveShadow = true;
      this.stranded.add(mesh);
    }
    this.stranded.visible = false; root.add(this.stranded);
  }
  set(k: number, t: number) {
    this.stranded.visible = k > 0.6;
    this.chunks.forEach((m, i) => {
      const a = iceAt(i, t), z = SNOUT.z + a.s, x = floodX(z) + a.q * floodHalf(z, k) * 0.85;
      m.visible = k > 0.3 && Math.abs(a.q) * 0.85 < 0.8;
      if (!m.visible) return;
      const { y } = floodWave(x, z, Math.abs(a.q), k, t);
      m.position.set(x, y - 0.12 * a.r + a.bob, z);
      m.rotation.set(a.roll, a.yaw, 0.25 * Math.sin(t * 0.9 + i), "YXZ");
    });
  }
}
