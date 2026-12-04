// Auraráð Kafli 1's world as one three.js scene: the sky (its clouds by day); Leikjabúðin inside (verslun.ts), placed
// far off at VERSLUN; the Reykjavík street (gata.ts) by day and at dusk; Amma's living room (the shared set stofa, by
// day), at STOFA. update(id, f, cam, scene) poses everything for shot `id` at frame f (the pilot's World contract):
// which sets are on stage (each built the first time a shot needs it), the street's dusk (its lamps and their pools
// coming on one by one along the walk home, the lit windows), the light rig (shared/look/rig.ts: the key frozen per shot, the preset on the hemisphere and the sun,
// applyLook's two-tone, cards, sky, fog and the daylight pack's ink fog), then the cast and effect cards (cast.ts).
// Everything changed per frame is on this World's own objects, so a crossfade's two Worlds never write each other's.
import * as THREE from "three";
import { V } from "../../shared/kit/batch";
import { LIGHTS, LOOK } from "../../shared/look/lights";
import { applyLook, skyDome, cloudCard, shotSun, lightRig, aimSun, placeClouds, type CloudSpot } from "../../shared/look/rig";
import { NOINK } from "../../shared/look/ink";
import { Cards, CamInfo } from "../../shared/cast/cards";
import { buildStofa } from "../../shared/sets/stofa";
import { SHOTS, ShotDef, camAt, stateAt, keyOf, whereOf, SEED, STOFA, VERSLUN, HORIZON as STREET_HORIZON, type Where } from "./story";
import { buildGata, setGata } from "./gata";
import { buildVerslun } from "./verslun";
import { stage, lampOn } from "./cast";

/** the farthest land the street draws (m): Esja across the bay */
export const HORIZON = STREET_HORIZON;
/** no weather; the shop and the room are not outdoors (the daylight haze rule is not theirs) */
export const WEATHER: readonly Where[] = [], INDOOR: readonly Where[] = ["verslun", "stofa"];
/** fog distances (m) per place: on the street the sky's horizon colour, full only at the horizon; in the rooms nothing
 *  is far */
export const FOG: Record<Where, [number, number]> = { gata: [380, HORIZON], verslun: [30, 200], stofa: [30, 200] };
/** the lens's near / far planes per place */
export const CLIP: Record<Where, [number, number]> = { gata: [0.08, 5000], verslun: [0.05, 60], stofa: [0.05, 40] };
/** the far ink per place (the daylight pack's per-frame ink frame): lines on the near street, its houses down to the
 *  school */
const FAR_INK: Partial<Record<Where, { fadeNear: number; fadeFar: number }>> = { gata: { fadeNear: 90, fadeFar: 420 } };
/** the clouds in frame: bearings from the shot's heading (degrees), distances (m), heights above the horizon (degrees) */
const CLOUDS: CloudSpot[] = [[-20, 1400, 12], [-6, 1900, 17], [10, 1300, 9], [22, 1700, 14]];
/** contact blob colour (linear multiply) per light */
const CONTACT: Record<string, [number, number, number]> = { clearday: [0.42, 0.42, 0.46], rokkur: [0.5, 0.48, 0.54], salur: [0.48, 0.44, 0.42], day: [0.5, 0.45, 0.45] };
/** the dusk sky's clouds: the afterglow's warm undersides (the rokkur look's own palette is the slope's) */
const DUSK_CLOUD = { lit: "#f3b98e", mid: "#b98aa0", shade: "#56608e" };
/** the sets each place shows */
const SETS: Record<Where, string[]> = { verslun: ["verslun"], gata: ["gata"], stofa: ["stofa"] };

export class World {
  root = new THREE.Group();
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#9fb4d4", 380, HORIZON);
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
      case "gata": g = buildGata({ seed: SEED }); break;
      case "verslun": g = buildVerslun({ seed: SEED }); g.position.set(...VERSLUN); break;
      case "stofa": g = buildStofa(); g.position.set(...STOFA); break;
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
    if (want.has("gata")) setGata(this.set("gata"), st.glow, s.dusk ? lampOn(st.lamps) : () => 0);
    // ---- light rig ----
    const sunDir = this.shotSun(id, s);
    lightRig(L, this.hemi, this.sun);
    const R = inside ? 6 : THREE.MathUtils.clamp(dist * 1.6 + 8, 8, 40);
    aimSun(this.sun, L, focus, sunDir, R);
    const Lk = s.dim === undefined ? L : { ...L, lit: L.lit.map((v) => v * s.dim!) as [number, number, number], shade: L.shade.map((v) => v * (0.5 + 0.5 * s.dim!)) as [number, number, number] };
    if (s.dim !== undefined) { this.sun.intensity *= s.dim; this.hemi.intensity *= s.dim; }
    applyLook(Lk, K, { sky: this.skyMat, fog: this.fog, fogRange: FOG[w], scene, ...(FAR_INK[w] ? { ink: FAR_INK[w] } : {}) });
    this.sky.position.copy(cam.position); this.sky.visible = !inside;
    scene.fog = this.fog; scene.background = null;
    if (w === "gata") placeClouds(this.clouds, CLOUDS, cam.position, this.heading(id, s), s.dusk ? DUSK_CLOUD : K.cloud);
    else this.clouds.forEach((m) => (m.visible = false));
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const info: CamInfo = { pos: cam.position, right, sun: sunDir };
    this.cards.render(stage(s, id, f, info, up, CONTACT[s.light] ?? CONTACT.day, cam.fov), cam, L.actorShadow);
    return focus;
  }
}
