// The look every chapter's World lights through (moved from Kafli 1's world.ts; the Geysir short, the frozen reference,
// keeps its own): applyLook puts a light preset (lights.ts LIGHTS) and a world look (LOOK) onto the shared uniforms,
// the world's two-tone (shade.ts TONE), the cast cards (CHAR, and CARD_K's gain: the preset's charGain, else the
// Geysir 1.03, so a night face sits lower than a day face) and the sky and fog. The sky is skyMaterial's five colour
// stops by elevation. A world blends its own presets first (Kafli 1's storm) and sets its sun and hemisphere itself.
import * as THREE from "three";
import type { LightPreset, WorldLook } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { CARD_K, CARD_GAIN } from "./cardshade";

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

/** what applyLook also sets: a skyMaterial's stops (WorldLook.sky, tone-map inverted), and a fog's colour (the preset's)
 *  and range (fogRange, default the preset's fogNear / fogFar) */
export type LookTargets = { sky?: THREE.ShaderMaterial; fog?: THREE.Fog; fogRange?: readonly [number, number] };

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
}
