// Black sand: an Icelandic sandur (the glacial outwash plain of black basalt sand and gravel) for any chapter's world.
// sandurField is the plain's shape, pure: gentle swells, braided rivers (threads that wander, split and rejoin down
// the plain) carved into it. buildSandur makes it one graded heightfield (densest at its focus, so a close-up has the
// detail and an aerial the reach), vertex-coloured black sand with grey gravel bars, dark wet sand along the threads
// and optional moss, on a painted black-sand texture; and the threads' milky glacial water. Opt-in: holes (a cutaway
// pit, with grid lines on its edges) and flat rectangles (a road's bed).
import * as THREE from "three";
import { ctex } from "../look/paint";
import { kmat } from "./batch";
import { noise } from "./terrain";

/** a braided river: its centre x, the width its threads wander over, how many; pinch = where a bridge funnels the
 *  threads together (they close in to within `half` of the centre at z, over `reach` m either side) */
export type River = { x: number; width: number; threads?: number; pinch?: { z: number; half: number; reach?: number } };
export type SandurOpts = {
  seed: number; x0: number; x1: number; z0: number; z1: number;
  /** grid spacing at the focus (m), its growth per metre away from it, and the focus (x, z) */
  cell?: number; grow?: number; focus?: [number, number];
  /** braided rivers running from z0 to z1: each one's centre x and the width its threads wander over */
  rivers?: River[];
  /** rectangles [x0, x1, z0, z1] left open (a cutaway pit) */
  holes?: [number, number, number, number][];
  /** rectangles [x0, x1, z0, z1] kept flat at y = 0 and dry (a road's bed, a foundation), with a soft 6 m edge */
  flat?: [number, number, number, number][];
  /** grey-green moss on the sand away from the water (0..1) */
  moss?: number;
};

const hh = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

/** the plain's shape: height(x, z) (m; 0 on average, the threads' beds ~0.7 m down), wet(x, z) (0..1: in a thread),
 *  WATER_Y the threads' water level, and the threads themselves (centre x at z, half width at z) */
export function sandurField(o: SandurOpts) {
  const { seed, z0, z1 } = o;
  type Thread = { x: (z: number) => number; w: (z: number) => number };
  const threads: Thread[] = [];
  (o.rivers ?? []).forEach((rv, k) => {
    const n = rv.threads ?? 6;
    for (let j = 0; j < n; j++) {
      const r = (m: number) => hh(seed * 31 + k * 7 + j, m), f1 = 0.0022 + 0.0018 * r(1), f2 = 0.006 + 0.005 * r(2), p1 = 6.28 * r(3), p2 = 6.28 * r(4);
      const lane = n > 1 ? j / (n - 1) - 0.5 : 0, w0 = 9 + 24 * r(5) ** 1.5;
      const pin = (z: number) => (rv.pinch ? 1 - (1 - rv.pinch.half / (0.62 * rv.width)) * (1 - sm(0, rv.pinch.reach ?? 450, Math.abs(z - rv.pinch.z))) : 1);
      threads.push({
        x: (z) => { const spread = 0.55 + 0.5 * sm(z0, z1, z); return rv.x + rv.width * pin(z) * (lane * spread + 0.2 * Math.sin(z * f1 + p1) + 0.08 * Math.sin(z * f2 + p2)); },
        w: (z) => w0 * (0.65 + 0.35 * Math.sin(z * 0.0031 + p2)) * (0.8 + 0.5 * sm(z0, z1, z)) * (0.5 + 0.5 * pin(z)),
      });
    }
  });
  const flatK = (x: number, z: number) => {
    let k = 0;
    for (const [a0, a1, b0, b1] of o.flat ?? []) k = Math.max(k, 1 - sm(0, 6, Math.max(a0 - x, x - a1, b0 - z, z - b1)));
    return k;
  };
  const wet = (x: number, z: number) => {
    let c = 0;
    for (const t of threads) { const d = Math.abs(x - t.x(z)) / t.w(z); if (d < 1) c = Math.max(c, (1 - d * d) ** 2); }
    return c * (1 - flatK(x, z));
  };
  const swell = (x: number, z: number) => 0.12 * Math.sin(x * 0.013 + seed) * Math.sin(z * 0.011 + 1.7 * seed) + 0.05 * Math.sin(x * 0.051 - z * 0.043 + seed * 3);
  const height = (x: number, z: number) => (0.05 + swell(x, z) - 0.75 * wet(x, z)) * (1 - flatK(x, z));
  return { height, wet, flatK, threads, WATER_Y: -0.24 };
}

/** grid lines from a to b: `cell` m apart at the focus c, `grow` m more per metre away from it, with every `keep` line */
const lines = (a: number, b: number, c: number, cell: number, grow: number, keep: number[]) => {
  const out = new Set<number>([a, b, ...keep.filter((v) => v > a && v < b)]);
  for (let x = Math.min(Math.max(c, a), b); x < b; x += cell + grow * Math.abs(x - c)) out.add(x);
  for (let x = Math.min(Math.max(c, a), b); x > a; x -= cell + grow * Math.abs(x - c)) out.add(x);
  return [...out].sort((p, q) => p - q);
};

/** painted black sand (512 x 512, ~6 m a tile): charcoal grain, pebbles with pale tops, faint wind ripples; grey-scale
 *  so the vertex colours tint it */
const blackSandTex = () => ctex("kit:blackSand", 512, 512, (g, r) => {
  g.fillStyle = "#c8c6c4"; g.fillRect(0, 0, 512, 512);
  const wrap = (x: number, y: number, fn: (x: number, y: number) => void) => { for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) fn(x + ox, y + oy); };
  for (let i = 0; i < 26; i++) { const x = r() * 512, y = r() * 512, rad = 40 + r() * 110, c = r() > 0.5 ? "235,232,228" : "150,146,142"; wrap(x, y, (a, b) => { const gr = g.createRadialGradient(a, b, 0, a, b, rad); gr.addColorStop(0, `rgba(${c},0.35)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(a - rad, b - rad, 2 * rad, 2 * rad); }); }
  g.strokeStyle = "rgba(110,106,104,0.28)"; g.lineWidth = 3;
  for (let y = 10; y < 512; y += 22 + r() * 10) { g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + 5 * Math.sin(x * 0.03 + y)); g.stroke(); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.55 ? "rgba(250,248,244,0.5)" : "rgba(70,66,64,0.55)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 160; i++) { // pebbles: a dark body and a pale sunlit top
    const x = r() * 512, y = r() * 512, rx = 2.5 + r() * 5, ry = rx * (0.6 + 0.3 * r());
    wrap(x, y, (a, b) => { g.fillStyle = "rgba(80,76,74,0.8)"; g.beginPath(); g.ellipse(a, b, rx, ry, r() * 3, 0, 7); g.fill(); g.fillStyle = "rgba(240,238,232,0.55)"; g.beginPath(); g.ellipse(a - rx * 0.25, b - ry * 0.3, rx * 0.5, ry * 0.4, 0, 0, 7); g.fill(); });
  }
});
/** the threads' milky glacial water (256 x 256): pale streaks along the flow (v) on white; the material colours it */
const glacialWaterTex = () => ctex("kit:glacialWater", 256, 256, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  g.lineCap = "round";
  for (let i = 0; i < 60; i++) { const x = r() * 256, y = r() * 256, l = 14 + r() * 40; g.strokeStyle = r() > 0.5 ? "rgba(255,255,255,0.9)" : "rgba(150,170,182,0.35)"; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + l); g.stroke(); }
});
const rp = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; };
/** the sand's material: vertex colours over the painted grain */
export const sandMat = () => kmat("kit:sandur", () => ({ vertexColors: true, map: rp(blackSandTex()) }));
/** the threads' water */
export const glacialWaterMat = () => kmat("kit:glacialWater", () => ({ color: "#6f8a98", map: rp(glacialWaterTex()) }));

const C = (hex: string) => new THREE.Color(hex);
const SAND = C("#4a4643"), BAR = C("#6c6862"), WET = C("#2b2826"), MOSS = C("#5f6a4e");

/** the plain: a Group with the ground ("ground") and, if it has rivers, their water ("water") */
export function buildSandur(o: SandurOpts): THREE.Group {
  const F = sandurField(o), cell = o.cell ?? 8, grow = o.grow ?? 0.02, [fx, fz] = o.focus ?? [(o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2];
  const holes = o.holes ?? [];
  const xs = lines(o.x0, o.x1, fx, cell, grow, holes.flatMap((h) => [h[0], h[1]]));
  const zs = lines(o.z0, o.z1, fz, cell, grow, holes.flatMap((h) => [h[2], h[3]]));
  const nx = xs.length, pos = new Float32Array(nx * zs.length * 3), col = new Float32Array(nx * zs.length * 3), uv = new Float32Array(nx * zs.length * 2);
  const c = new THREE.Color();
  zs.forEach((z, j) => xs.forEach((x, i) => {
    const k = j * nx + i, y = F.height(x, z), w = F.wet(x, z);
    pos.set([x, y, z], k * 3); uv.set([x / 6, z / 6], k * 2);
    // (sums of noises at unrelated scales and angles: a product of two sines alone tiles into a lattice from the air)
    const n1 = 0.5 + 0.2 * noise(x * 0.7 + 31 * o.seed, z * 0.7) + 0.12 * noise(z * 0.27 - 50, x * 0.31 + 17 * o.seed);
    const n2 = 0.5 + 0.17 * noise(x * 0.21 - 13 * o.seed, z * 0.19 + 7) + 0.12 * noise(z * 0.6 + 3, -x * 0.53 + o.seed);
    c.copy(SAND).lerp(BAR, 0.6 * sm(0.55, 0.9, n1) * (1 - w));
    if (o.moss) c.lerp(MOSS, o.moss * sm(0.62, 0.85, n2) * (1 - sm(0, 0.3, w)) * (1 - F.flatK(x, z)));
    c.lerp(WET, Math.min(1, w * 1.6));
    col.set([c.r, c.g, c.b], k * 3);
  }));
  const inHole = (x: number, z: number) => holes.some(([a0, a1, b0, b1]) => x > a0 && x < a1 && z > b0 && z < b1);
  const idx: number[] = [];
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx - 1; i++) {
    if (inHole((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2)) continue;
    const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1;
    idx.push(a, cc, b, b, cc, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const g = new THREE.Group(), ground = new THREE.Mesh(geo, sandMat());
  ground.name = "ground"; ground.receiveShadow = true; ground.matrixAutoUpdate = false;
  g.add(ground);
  // the threads' water: one level sheet over each river's reach; it shows only where the beds dip under it
  for (const rv of o.rivers ?? []) {
    const half = rv.width * 1.25 + 60, w = new THREE.PlaneGeometry(2 * half, o.z1 - o.z0, 1, 1);
    w.rotateX(-Math.PI / 2); w.translate(rv.x, F.WATER_Y, (o.z0 + o.z1) / 2);
    const u = w.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) * 2 * half) / 30, (u.getY(i) * (o.z1 - o.z0)) / 30);
    const m = new THREE.Mesh(w, glacialWaterMat());
    m.name = "water"; m.receiveShadow = true; m.matrixAutoUpdate = false;
    g.add(m);
  }
  return g;
}
