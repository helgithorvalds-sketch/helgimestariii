// Caustics (opt-in, Kafli 7's sea floor under the "underwater" light): the dancing net of light that the rippled surface
// throws on what lies under it. withCaustics adds it to a two-tone Lambert material: a procedural net, by the fragment's
// world x-z (so it lies flat across the sand and climbs a rock's top), cells LightPreset.caustics.scale metres across,
// drifting with time, its light (the albedo times a pale cyan, times the strength) only on faces turned up toward the
// surface; the fog takes it with distance like the rest. Its time is per World and per draw (causticsPerDraw), so a
// crossfade's two Worlds never write each other's: every mesh that uses a caustic material must be hooked (the per-draw
// guard, tests/helpers/perDraw.ts). A material that never asks draws exactly as before.
import * as THREE from "three";
import type { LightPreset } from "./lights";

export type Caustics = NonNullable<LightPreset["caustics"]>;
/** the caustic light's colour (linear; the bright net in sunlit shallow water) */
export const CAUSTIC_COL = new THREE.Color(0.72, 1.0, 1.0);

const VERT_HEAD = "#include <common>\nvarying vec3 vCausW;";
const VERT_BODY = "#include <begin_vertex>\nvCausW = (modelMatrix * vec4(transformed, 1.0)).xyz;";
const FRAG_HEAD = `#include <common>
varying vec3 vCausW; uniform float uCausT; uniform vec3 uCaus; uniform vec3 uCausCol;
vec2 causHash(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
// how far p is from the nearest border of a cell pattern whose cell centres sway with t (the second-nearest centre's
// distance minus the nearest's: 0 on a border)
float causEdge(vec2 p, float t) {
  vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), h = causHash(i + g), o = g + 0.5 + 0.36 * sin(t + 6.2831853 * h) - f;
    float d = dot(o, o);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
  }
  return sqrt(d2) - sqrt(d1);
}
// the caustic net: thin bright threads round darker cells (two swaying cell patterns, the second finer, its threads
// fainter), its coordinates bent a little so the threads wander instead of running straight
float causNet(vec2 p, float t) {
  p += 0.34 * vec2(sin(p.y * 1.3 + t * 0.8), sin(p.x * 1.1 - t * 0.7)) + 0.12 * vec2(sin(p.y * 3.7 - t), sin(p.x * 3.3 + t * 1.2));
  float a = exp(-16.0 * causEdge(p, t)), b = exp(-22.0 * causEdge(p * 1.7 + vec2(3.1, 7.7), t * 1.3 + 2.0));
  return 1.15 * max(a, 0.55 * b) + 0.35 * a * b;
}`;
const FRAG_BODY = `#include <emissivemap_fragment>
{
  float net = causNet(vCausW.xz / uCaus.x, uCausT * uCaus.z);
  float up = max(inverseTransformDirection(normal, viewMatrix).y, 0.0);
  totalEmissiveRadiance += diffuseColor.rgb * uCausCol * (uCaus.y * net * up * up);
}`;

/** caustics on a two-tone Lambert material (its own program: `tag` names it); returns it. The time uniform it reads is
 *  m.userData.causticT: set it per draw (causticsPerDraw), never between draws */
export function withCaustics<T extends THREE.MeshLambertMaterial>(m: T, c: Caustics, tag: string): T {
  const U = { value: 0 }, P = { value: new THREE.Vector3(c.scale, c.strength, c.speed) }, col = { value: CAUSTIC_COL.clone() };
  m.userData.causticT = U;
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    sh.uniforms.uCausT = U; sh.uniforms.uCaus = P; sh.uniforms.uCausCol = col;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", VERT_HEAD).replace("#include <begin_vertex>", VERT_BODY);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", FRAG_HEAD).replace("#include <emissivemap_fragment>", FRAG_BODY);
  };
  m.customProgramCacheKey = () => `${key}|caus|${tag}`;
  return m;
}

/** a mesh with a caustic material draws its own World's time: set just before its draw (seconds; `t` reads the World) */
export function causticsPerDraw(mesh: THREE.Mesh, t: () => number) {
  const before = mesh.onBeforeRender;
  mesh.onBeforeRender = (...a) => {
    before.apply(mesh, a);
    const U = (mesh.material as THREE.Material).userData.causticT as { value: number } | undefined;
    if (U) U.value = t();
  };
}
