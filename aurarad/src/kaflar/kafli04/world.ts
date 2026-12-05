// Auraráð Kafli 4's world as one three.js scene: the sky (its clouds over Esja); the snowy hill below Esja (brekka.ts:
// the slope, the age signs, the spruce, Esja's ridge, the snowballs) at the origin; Amma's living room (the shared set
// stofa, by day, with the calendar on the 1st and the farewell bouquet: kafli02/stofa-extra.ts) far off at STOFA_AT.
// update(id, f, cam, scene) poses everything for shot `id` at frame f (the pilot's World contract): which sets are on
// stage (each built the first time a shot needs it), the snowballs down their runs, the light rig (shared/look/rig.ts:
// the key frozen per shot, the preset on the hemisphere and the sun, applyLook's two-tone, cards, sky, fog and the
// daylight pack's far ink on the hill), then the cast and effect cards (cast.ts). Everything changed per frame is on
// this World's own objects, so a crossfade's two Worlds never write each other's.
import * as THREE from "three";
import { V } from "../../shared/kit/batch";
import { LIGHTS, LOOK } from "../../shared/look/lights";
import { applyLook, skyDome, cloudCard, shotSun, lightRig, aimSun, placeClouds, type CloudSpot } from "../../shared/look/rig";
import { NOINK } from "../../shared/look/ink";
import { Cards, CamInfo } from "../../shared/cast/cards";
import { buildStofa } from "../../shared/sets/stofa";
import { buildStofaExtra } from "../kafli02/stofa-extra";
import { SHOTS, ShotDef, camAt, stateAt, keyOf, whereOf, SEED, STOFA_AT, akey, HORIZON, ballR, type Where } from "./story";
import { buildBrekka, setBrekka } from "./brekka";
import { stage } from "./cast";

export { HORIZON };
/** no weather; the room is indoors, the hill is the daylight pack's clear day */
export const WEATHER: readonly Where[] = [], INDOOR: readonly Where[] = ["stofa"];
/** fog distances (m) per place: on the hill the sky's horizon colour, full only past the horizon (Esja's back), so the
 *  ridge keeps its terraces; in the room nothing is far */
export const FOG: Record<Where, [number, number]> = { brekka: [1500, 7000], stofa: [30, 200] };
/** the lens's near / far planes per place */
export const CLIP: Record<Where, [number, number]> = { brekka: [0.05, 9000], stofa: [0.05, 40] };
/** the far ink on the hill (the daylight pack's per-frame ink frame): lines on the slope and its spruce, Esja without */
const FAR_INK: Partial<Record<Where, { fadeNear: number; fadeFar: number }>> = { brekka: { fadeNear: 120, fadeFar: 600 } };
/** the clouds in frame: bearings from the shot's heading (degrees), distances (m), heights above the horizon (degrees) */
const CLOUDS: CloudSpot[] = [[-24, 2600, 16], [-8, 3200, 21], [12, 2400, 13], [26, 3000, 18]];
/** contact blob colour (linear multiply) per light */
const CONTACT: Record<string, [number, number, number]> = { clearday: [0.6, 0.66, 0.78], day: [0.5, 0.45, 0.45] };
/** the sets each place shows */
const SETS: Record<Where, string[]> = { brekka: ["brekka"], stofa: ["stofa", "stofaExtra"] };

export class World {
  root = new THREE.Group();
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#9fb4d4", 1500, 7000);
  private clouds: THREE.Mesh[] = [];
  private sunCache = new Map<number, THREE.Vector3>(); private headCache = new Map<number, THREE.Vector3>();
  private sets = new Map<string, THREE.Object3D>();
  private cards: Cards;

  constructor() {
    ({ mesh: this.sky, mat: this.skyMat } = skyDome());
    this.root.add(this.sky);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    this.root.add(this.hemi, this.sun, this.sun.target);
    for (let i = 0; i < CLOUDS.length; i++) { const m = cloudCard(); this.clouds.push(m); this.root.add(m); }
    this.cards = new Cards(this.root);
  }

  /** a set's group, built the first time a shot needs it */
  set(name: string): THREE.Object3D {
    let g = this.sets.get(name);
    if (g) return g;
    switch (name) {
      case "brekka": g = buildBrekka({ seed: SEED }); break;
      case "stofa": g = buildStofa(); g.position.set(...STOFA_AT); break;
      case "stofaExtra": g = buildStofaExtra({ calendar: { key: akey("calendar"), month: "JANÚAR", day: "1." }, flowers: true }); g.position.set(...STOFA_AT); break;
      default: throw new Error(`no set ${name}`);
    }
    this.sets.set(name, g); this.root.add(g);
    return g;
  }

  private shotSun(id: number, s: ShotDef) {
    let v = this.sunCache.get(id);
    if (!v) { const k = keyOf(s); v = shotSun((f) => camAt(id, f), s.a, s.b, k.az, k.el); this.sunCache.set(id, v); }
    return v;
  }
  private heading(id: number, s: ShotDef) {
    let v = this.headCache.get(id);
    if (!v) { v = shotSun((f) => camAt(id, f), s.a, s.b, 0, 0); this.headCache.set(id, v); }
    return v;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light], st = stateAt(id, f), w = whereOf(s);
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    [cam.near, cam.far] = CLIP[w]; cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus), inside = INDOOR.includes(w);
    // ---- what is on stage ----
    const want = new Set(SETS[w]);
    for (const n of want) this.set(n);
    for (const [n, g] of this.sets) g.visible = want.has(n);
    if (want.has("brekka")) setBrekka(this.set("brekka"), st.run, !!s.many, s.signs ? st.signs.map(() => 0) : st.signs); // row 18 draws its signs flat (boards/skilti.tsx)
    // ---- light rig ----
    const sunDir = this.shotSun(id, s);
    lightRig(L, this.hemi, this.sun);
    const R = inside ? 6 : THREE.MathUtils.clamp(dist * 1.6 + 8, 8, 40);
    aimSun(this.sun, L, focus, sunDir, R);
    // on the hill the balls are small (0.12-2.4 m): the shadow camera's 1100 m depth range made the preset's depth bias
    // ~0.3 m, and normalBias (scaled by R) up to 0.05 m, which lit a band of snow between each ball's foot and its
    // shadow (the balls hovered). Its depth range here hugs the focus (the sun is 900 m out: rig.ts aimSun), and the
    // normal offset is held to the ball's size
    if (w === "brekka") {
      const sc = this.sun.shadow.camera; sc.near = 900 - 3 * R; sc.far = 900 + 3 * R; sc.updateProjectionMatrix();
      this.sun.shadow.normalBias = Math.min(this.sun.shadow.normalBias, Math.max(0.006, 0.04 * ballR(st.run)));
    }
    const Lk = s.dim === undefined ? L : { ...L, lit: L.lit.map((v) => v * s.dim!) as [number, number, number], shade: L.shade.map((v) => v * (0.5 + 0.5 * s.dim!)) as [number, number, number] };
    if (s.dim !== undefined) { this.sun.intensity *= s.dim; this.hemi.intensity *= s.dim; }
    applyLook(Lk, K, { sky: this.skyMat, fog: this.fog, fogRange: FOG[w], scene, ...(FAR_INK[w] ? { ink: FAR_INK[w] } : {}) });
    this.sky.position.copy(cam.position); this.sky.visible = !inside;
    scene.fog = this.fog; scene.background = null;
    if (w === "brekka") placeClouds(this.clouds, CLOUDS, cam.position, this.heading(id, s), K.cloud);
    else this.clouds.forEach((m) => (m.visible = false));
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const info: CamInfo = { pos: cam.position, right, sun: sunDir };
    this.cards.render(stage(s, id, f, info, up, CONTACT[s.light] ?? CONTACT.day, cam.fov), cam, L.actorShadow);
    return focus;
  }
}
