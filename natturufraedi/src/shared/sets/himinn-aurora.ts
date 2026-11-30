// The northern lights over Akureyri (the shared set `himinn`'s opt-in `aurora`, Task 5.1): green curtains hanging
// high over the fjord and the town, each a ribbon along a path across the sky, its lower border sharp and bright, its
// rays fading up into teal, folding and drifting slowly. Light, not a thing: additive HDR (the bloom takes its border),
// never fogged, inked or written to depth (the mountains still hide its foot). spec 7.5's aurora green: green to teal,
// never pink or magenta. Each set builds its own materials, so a crossfade's two Worlds move their own aurora.
import * as THREE from "three";
import { NOINK } from "../look/ink";

/** a curtain: its path across the sky (x, z, m), its lower border's height and its height, its strength and its
 *  folds (how many waves along it, how far they swing, m) */
export type Curtain = { pts: [number, number][]; base: number; height: number; gain: number; waves: number; amp: number; seed: number };
/** the curtains over Akureyri: a broad arc north-east over the fjord (through Sóley's window), a higher one far north
 *  over the fjord's mouth, a band almost overhead the town (seen looking up from its roofs), a faint one east over
 *  Vaðlaheiði */
export const CURTAINS: Curtain[] = [
  { pts: [[-5200, -6200], [-1500, -5600], [2600, -4600], [6200, -2600], [9400, 200]], base: 1450, height: 3300, gain: 1.0, waves: 5.5, amp: 420, seed: 1 },
  { pts: [[-10500, -11500], [-4500, -11200], [1500, -10400], [7500, -8800], [12500, -6000]], base: 2200, height: 5200, gain: 0.8, waves: 6.5, amp: 600, seed: 2 },
  { pts: [[-6500, -2600], [-3000, -2300], [-300, -2000], [2400, -1500], [5200, -600]], base: 1250, height: 2600, gain: 0.85, waves: 4.5, amp: 320, seed: 3 },
  { pts: [[4200, 2400], [5600, 400], [6800, -1600], [8400, -3600]], base: 1700, height: 2600, gain: 0.5, waves: 3, amp: 300, seed: 4 },
];

const VERT = /* glsl */ `
attribute vec2 aN; attribute float aU;
uniform float uTime, uAmp, uWaves;
varying float vU, vV;
void main() {
  vU = aU; vV = uv.y;
  float k = aU * 6.2831853 * uWaves;
  float w = sin(k + uTime * 0.45) * uAmp + sin(k * 2.3 - uTime * 0.31 + 1.7) * uAmp * 0.45;
  vec3 p = position;
  p.xz += aN * w * (1.0 - 0.25 * uv.y);
  p.y += sin(k * 0.7 + uTime * 0.2) * uAmp * 0.18;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const FRAG = /* glsl */ `
uniform float uTime, uGain, uK, uSeed;
varying float vU, vV;
float h1(float x) { return fract(sin(x * 127.1 + uSeed * 13.7) * 43758.5453); }
float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
void main() {
  float u = vU, v = vV;
  float rays = 0.4 + 0.6 * n1(u * 150.0 + uTime * 0.6);           // the fine vertical rays, drifting along
  rays *= 0.55 + 0.45 * n1(u * 33.0 - uTime * 0.25 + 7.0);
  float knots = 0.5 + 0.5 * n1(u * 8.0 + uTime * 0.16 + 3.0);      // brighter knots along the curtain
  float ends = smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.88, u);
  float edge = smoothstep(0.0, 0.02, v) * exp(-v * 9.0);            // the sharp, bright lower border
  float body = smoothstep(0.0, 0.06, v) * exp(-v * 2.4);            // the rays fading up
  vec3 lo = vec3(0.5, 1.6, 0.6), mid = vec3(0.14, 1.0, 0.5), hi = vec3(0.06, 0.48, 0.5);
  vec3 col = mix(lo, mid, smoothstep(0.02, 0.22, v));
  col = mix(col, hi, smoothstep(0.3, 0.95, v));
  float a = (1.1 * edge + 0.55 * body) * rays * knots * ends * uGain * uK;
  gl_FragColor = vec4(col * a, 1.0);
}`;

/** one curtain's ribbon: n segments along its path (a smooth curve through its points), its foot at `base` and its top
 *  `height` above; each vertex carries its share along (aU) and the path's horizontal normal (aN) for the folds */
const ribbon = (c: Curtain, n = 220) => {
  const curve = new THREE.CatmullRomCurve3(c.pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  const pos: number[] = [], uv: number[] = [], nrm: number[] = [], au: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = curve.getPointAt(u), t = curve.getTangentAt(u), nx = -t.z, nz = t.x, l = Math.hypot(nx, nz) || 1;
    for (const v of [0, 1]) { pos.push(p.x, c.base + v * c.height, p.z); uv.push(u, v); nrm.push(nx / l, nz / l); au.push(u); }
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aN", new THREE.Float32BufferAttribute(nrm, 2)); g.setAttribute("aU", new THREE.Float32BufferAttribute(au, 1));
  g.setIndex(idx);
  return g;
};

/** the aurora (group "aurora"): one mesh per curtain, each with its own material (time and strength per set) */
export function buildAurora(seed = 0): THREE.Group {
  const g = new THREE.Group();
  g.name = "aurora";
  for (const c of CURTAINS) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uGain: { value: 1 }, uK: { value: c.gain }, uSeed: { value: c.seed + seed * 0.37 }, uAmp: { value: c.amp }, uWaves: { value: c.waves } },
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    });
    const m = new THREE.Mesh(ribbon(c), mat);
    m.name = "curtain" + c.seed; m.frustumCulled = false; m.layers.set(NOINK); m.renderOrder = 1;
    g.add(m);
  }
  return g;
}
/** the aurora's time (s: its folds and rays drift) and strength (0..1; each curtain has its own on top, uK) */
export function setAurora(g: THREE.Object3D, t: number, gain: number) {
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const u = (m.material as THREE.ShaderMaterial).uniforms;
    u.uTime.value = t; u.uGain.value = gain;
  });
}
