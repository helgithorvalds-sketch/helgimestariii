// The look every chapter's World lights through (moved from Kafli 1's world.ts; the Geysir short, the frozen reference,
// keeps its own): applyLook puts a light preset (lights.ts LIGHTS) and a world look (LOOK) onto the shared uniforms,
// the world's two-tone (shade.ts TONE), the cast cards (CHAR, and CARD_K's gain: the preset's charGain, else the
// Geysir 1.03, so a night face sits lower than a day face) and the sky and fog. The sky is skyMaterial's five colour
// stops by elevation. A world blends its own presets first (Kafli 1's storm).
// The lights themselves (moved from Kafli 1's world.ts on their first reuse, Kafli 2): shotSun freezes the key per shot
// relative to the camera's heading, lightRig puts a preset on the hemisphere and the sun, aimSun points the sun and its
// shadow camera at the shot's focus; skyDome and cloudCard are the sky's dome and its painted cloud cards, and
// placeClouds sets the cards out in frame along a shot's heading (moved from Kafli 2's world.ts on its first reuse,
// Kafli 3).
// The daylight pack (Task 0.3), opt-in: a world that hands applyLook its scene gets the light's ink fog (and any fades
// it asks for) onto scene.userData.ink for the ink pass, and daylightDof is the outdoor lens (simplify with depth of
// field, not with fog): cInf 8 on a ground-level shot's subject, a tilt-shift 6 on an aerial.
import * as THREE from "three";
import type { LightPreset, WorldLook } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { CARD_K, CARD_GAIN } from "./cardshade";
import { NOINK, type InkFrame } from "./ink";
import { cloudHD } from "./paint";

const SKY_VERT = "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const SKY_FRAG = `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`;
/** the sky dome's material: colour c0 at the horizon .. c4 overhead, smoothstep between the stops' elevations (e) */
export const skyMaterial = () => new THREE.ShaderMaterial({
  uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
    c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
  vertexShader: SKY_VERT, fragmentShader: SKY_FRAG,
  side: THREE.BackSide, depthWrite: false, fog: false,
});

/** what applyLook also sets: a skyMaterial's stops (WorldLook.sky, tone-map inverted), a fog's colour (the preset's)
 *  and range (fogRange, default the preset's fogNear / fogFar), and (the daylight pack) the scene's ink frame: the
 *  light's inkFog, fogging from the fog's own near (fogStart 0), with the world's `ink` on top; nothing for a light
 *  without one and no `ink` */
export type LookTargets = { sky?: THREE.ShaderMaterial; fog?: THREE.Fog; fogRange?: readonly [number, number]; scene?: THREE.Scene; ink?: Omit<InkFrame, "fog"> };

/** a light preset and a world look onto the shared uniforms for this frame (once per frame, before the render) */
export function applyLook(L: LightPreset, K: WorldLook, to: LookTargets = {}) {
  TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
  TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
  CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
  CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
  CARD_K.uGain.value = L.charGain ?? CARD_GAIN;
  if (to.sky) {
    const su = to.sky.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
  }
  if (to.fog) {
    untone(L.fog, to.fog.color);
    [to.fog.near, to.fog.far] = to.fogRange ?? [L.fogNear, L.fogFar];
  }
  if (to.scene) {
    const fr: InkFrame = { ...(L.inkFog === undefined ? {} : { fog: L.inkFog, fogStart: 0 }), ...to.ink };
    to.scene.userData.ink = Object.keys(fr).length ? fr : undefined;
  }
}

/** the daylight pack's outdoor lens (the plan's Daylight look rules): cInf on a ground-level shot's subject (6-10)
 *  and an aerial's tilt-shift */
export const DAYLIGHT_DOF = { ground: 8, aerial: 6 } as const;
/** a timeline lens key (shared/timeline.ts Dof) for an outdoor daylight shot from frame f, focused on `focus` */
export const daylightDof = (f: number, focus: (f: number) => [number, number, number], kind: keyof typeof DAYLIGHT_DOF = "ground", cInf: number = DAYLIGHT_DOF[kind]) =>
  ({ f, cInf, focus });

/** the sky dome: a sphere of skyMaterial (radius 3500 m; a world moves it onto the camera every frame), drawn first
 *  (renderOrder -1), never culled, never inked */
export function skyDome(radius = 3500) {
  const mat = skyMaterial();
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), mat);
  mesh.renderOrder = -1; mesh.frustumCulled = false; mesh.layers.set(NOINK);
  return { mesh, mat };
}
/** the night's stars (moved from Kafli 1's world.ts on its first reuse, Kafli 5's sky): n points scattered over the
 *  sky above 7 degrees on a sphere of radius r (deterministic, the same every time), unfogged, never inked, drawn just
 *  after the sky dome; a world moves it onto the camera every frame */
export function starField(n = 900, r = 3000, color = new THREE.Color(1.1, 1.1, 1.25), size = 2.2) {
  const sp: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.678;
    const az = (a - Math.floor(a)) * Math.PI * 2, el = Math.asin(0.12 + 0.88 * (b - Math.floor(b)));
    sp.push(Math.cos(el) * Math.cos(az) * r, Math.sin(el) * r, Math.cos(el) * Math.sin(az) * r);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color, size, sizeAttenuation: false, fog: false, depthWrite: false }));
  stars.frustumCulled = false; stars.layers.set(NOINK); stars.renderOrder = -0.5;
  return stars;
}
/** a painted cloud card: a unit plane, unlit, see-through, never fogged or inked; a world sizes and places it, turns it
 *  to the lens about y, and gives it a cloudHD map for its light */
export function cloudCard() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, color: new THREE.Color(1.1, 1.1, 1.1) }));
  m.layers.set(NOINK);
  return m;
}

/** a camera framing as shotSun reads it */
type Framing = { pos: readonly number[]; look: readonly number[] };
/** the key light frozen for a whole shot (the Geysir short's rule): measured from the camera's mean horizontal heading
 *  over frames [a, b) (every third), az degrees around (0 = straight ahead = backlight, +90 = screen right, 180 =
 *  behind the camera) and el degrees up. Unit vector toward the sun. A world caches it per shot id. */
export function shotSun(cam: (f: number) => Framing, a: number, b: number, az: number, el: number) {
  let fx = 0, fz = 0;
  for (let f = a; f < b; f += 3) {
    const c = cam(f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
    fx += x / n; fz += z / n;
  }
  const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
  const azr = THREE.MathUtils.degToRad(az), elr = THREE.MathUtils.degToRad(el);
  const hx = fx * Math.cos(azr) - fz * Math.sin(azr), hz = fz * Math.cos(azr) + fx * Math.sin(azr);
  return new THREE.Vector3(hx * Math.cos(elr), Math.sin(elr), hz * Math.cos(elr)).normalize();
}
/** a light preset onto a world's hemisphere and sun: colours and intensities (a world scales the intensities after
 *  this: a flicker, a storm) */
export function lightRig(L: LightPreset, hemi: THREE.HemisphereLight, sun: THREE.DirectionalLight) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemiI;
  sun.color.set(L.sunCol); sun.intensity = L.sunI;
}
/** the sun 900 m out from focus along dir (unit, toward the sun), its shadow camera R m around the focus (near 400,
 *  far 1500), and the preset's shadow bias, normalBias scaled by R / 12 */
export function aimSun(sun: THREE.DirectionalLight, L: LightPreset, focus: THREE.Vector3, dir: THREE.Vector3, R: number) {
  sun.position.copy(focus).addScaledVector(dir, 900); sun.target.position.copy(focus);
  const sc = sun.shadow.camera;
  sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 400; sc.far = 1500; sc.updateProjectionMatrix();
  sun.shadow.bias = L.bias; sun.shadow.normalBias = L.normalBias * (R / 12);
}

/** a cloud's place in frame: [bearing from the shot's heading (degrees), distance (m), height above the horizon seen
 *  from the lens (degrees)] */
export type CloudSpot = readonly [number, number, number];
/** cloud cards set out in frame along the shot's mean heading (unit, horizontal; shotSun with az 0, el 0): card i at
 *  spots[i], its distance x k.dist and its height x k.elev (an aerial sees them further off and lower), sized by its
 *  distance, turned to the lens about y, painted in the light's cloud palette (moved from Kafli 2's world.ts) */
export function placeClouds(clouds: THREE.Mesh[], spots: readonly CloudSpot[], camPos: THREE.Vector3, hd: THREE.Vector3,
  pal: { lit: string; mid: string; shade: string }, k = { dist: 1, elev: 1 }) {
  clouds.forEach((m, i) => {
    const [off, d0, el] = spots[i], a = Math.atan2(hd.z, hd.x) + THREE.MathUtils.degToRad(off), d = d0 * k.dist;
    const up = Math.tan(THREE.MathUtils.degToRad(el * k.elev)) * d, sz = d * (0.13 + 0.03 * (i % 2)), mat = m.material as THREE.MeshBasicMaterial;
    m.position.set(camPos.x + Math.cos(a) * d, camPos.y + up, camPos.z + Math.sin(a) * d);
    m.scale.set(sz, sz / 2, 1);
    m.lookAt(camPos.x, m.position.y, camPos.z);
    const map = cloudHD(i % 4, pal);
    if (mat.map !== map) { mat.map = map; mat.needsUpdate = true; }
    m.visible = true;
  });
}
