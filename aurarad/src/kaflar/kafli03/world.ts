// Auraráð Kafli 3's world as one three.js scene: the supermarket and its stockroom (Kafli 2's set bud, built through
// kafli02/bud.ts, never a copy), placed far off at BUD_AT, and Amma's living room (the shared set stofa, by day, with
// the calendar on the 1st: kafli02/stofa-extra.ts, turned to each month of the year in row 29), at STOFA_AT. update(id, f, cam, scene) poses everything for shot
// `id` at frame f (the pilot's World contract): which sets are on stage (each built the first time a shot needs it),
// the goods resting on the belt, the light rig (shared/look/rig.ts: the key frozen per shot, the preset on the hemisphere and the sun, applyLook's
// two-tone, cards and fog), then the cast and effect cards (cast.ts). Everything changed per frame is on this World's
// own objects, so a crossfade's two Worlds never write each other's.
import * as THREE from "three";
import { V } from "../../shared/kit/batch";
import { LIGHTS, LOOK } from "../../shared/look/lights";
import { applyLook, skyDome, shotSun, lightRig, aimSun } from "../../shared/look/rig";
import { NOINK } from "../../shared/look/ink";
import { Cards, CamInfo } from "../../shared/cast/cards";
import { buildStofa } from "../../shared/sets/stofa";
import { SHOTS, ShotDef, camAt, keyOf, whereOf, stateAt, SEED, STOFA_AT, BUD_AT, MONTHS, akey, type Where } from "./story";
import { buildBud, setBud } from "../kafli02/bud";
import { buildStofaExtra } from "../kafli02/stofa-extra";
import { stage } from "./cast";

/** nothing outdoors: the farthest the lens sees is the shop's length */
export const HORIZON = 60;
/** no weather; both places are indoors (the daylight haze rule is not theirs) */
export const WEATHER: readonly Where[] = [], INDOOR: readonly Where[] = ["bud", "stofa"];
/** fog distances (m) per place: in the rooms nothing is far */
export const FOG: Record<Where, [number, number]> = { bud: [30, 200], stofa: [30, 200] };
/** the lens's near / far planes per place */
export const CLIP: Record<Where, [number, number]> = { bud: [0.05, 60], stofa: [0.05, 40] };
/** contact blob colour (linear multiply) per light */
const CONTACT: Record<string, [number, number, number]> = { salur: [0.48, 0.44, 0.42], day: [0.5, 0.45, 0.45] };
/** the sets each place shows */
const SETS: Record<Where, string[]> = { bud: ["bud"], stofa: ["stofa", "stofaExtra"] };

export class World {
  root = new THREE.Group();
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#9fb4d4", 30, 200);
  private sunCache = new Map<number, THREE.Vector3>();
  private sets = new Map<string, THREE.Object3D>();
  private cards: Cards;

  constructor() {
    ({ mesh: this.sky, mat: this.skyMat } = skyDome());
    this.root.add(this.sky);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    this.root.add(this.hemi, this.sun, this.sun.target);
    this.cards = new Cards(this.root);
  }

  /** a set's group, built the first time a shot needs it */
  set(name: string): THREE.Object3D {
    let g = this.sets.get(name);
    if (g) return g;
    switch (name) {
      case "bud": g = buildBud({ seed: SEED }); g.position.set(...BUD_AT); break;
      case "stofa": g = buildStofa(); g.position.set(...STOFA_AT); break;
      case "stofaExtra": g = buildStofaExtra({ calendar: { key: akey("calendar"), month: "JÚNÍ", day: "1." } }); g.position.set(...STOFA_AT); break;
      default: {
        // the calendar turned to another month (row 29: a year of waiting flips past), its own key per month
        const m = /^cal:(\d+)$/.exec(name);
        if (!m) throw new Error(`no set ${name}`);
        g = buildStofaExtra({ calendar: { key: akey(`calendar${m[1]}`), month: MONTHS[+m[1]], day: "1." } }); g.position.set(...STOFA_AT);
      }
    }
    this.sets.set(name, g); this.root.add(g);
    return g;
  }

  private shotSun(id: number, s: ShotDef) {
    let v = this.sunCache.get(id);
    if (!v) { const k = keyOf(s); v = shotSun((f) => camAt(id, f), s.a, s.b, k.az, k.el); this.sunCache.set(id, v); }
    return v;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light], w = whereOf(s);
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    [cam.near, cam.far] = CLIP[w]; cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look);
    // ---- what is on stage ----
    const want = new Set(SETS[w]);
    const month = stateAt(id, f).month;
    if (month % 12) { want.delete("stofaExtra"); want.add(`cal:${month}`); }
    for (const n of want) this.set(n);
    for (const [n, g] of this.sets) g.visible = want.has(n);
    if (want.has("bud")) setBud(this.set("bud"), 0);
    // ---- light rig ----
    const sunDir = this.shotSun(id, s);
    lightRig(L, this.hemi, this.sun);
    aimSun(this.sun, L, focus, sunDir, 6);
    const Lk = s.dim === undefined ? L : { ...L, lit: L.lit.map((v) => v * s.dim!) as [number, number, number], shade: L.shade.map((v) => v * (0.5 + 0.5 * s.dim!)) as [number, number, number] };
    if (s.dim !== undefined) { this.sun.intensity *= s.dim; this.hemi.intensity *= s.dim; }
    applyLook(Lk, K, { sky: this.skyMat, fog: this.fog, fogRange: FOG[w], scene });
    this.sky.position.copy(cam.position); this.sky.visible = false;
    scene.fog = this.fog; scene.background = null;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const info: CamInfo = { pos: cam.position, right, sun: sunDir };
    this.cards.render(stage(s, id, f, info, up, CONTACT[s.light] ?? CONTACT.day, cam.fov), cam, L.actorShadow);
    return focus;
  }
}
