// Kafli 7's world as one three.js scene: the sky (the stars by night); Heimaey today, the pilot's island imported through
// kaflar/kafli01/heimaey.ts with this chapter's options (eyjar.ts: the street lamps and quay lights, the lit windows,
// the parked car and the car far off, the garden fence, the boats at the quay), its puffin slope on Heimaklettur
// (brekka.ts) and Höfðavík's beach (fjara.ts); Amma's living room (the shared set stofa, by night, the box in its dark
// corner); the sea off the islands under water (haf.ts). update(id, f, cam, scene) poses everything for shot `id` at
// frame f (the pilot's World contract): which sets are on stage (each built the first time a shot needs it), the
// lights' glow (dusk: coming on), the sea's colour, the boats, the algae and the caustics' time; the light rig
// (shared/look/rig.ts: the key frozen per shot, the preset on the hemisphere and the sun, applyLook's two-tone, cards,
// sky, fog and the daylight pack's ink fog); then the cast and effect cards (cast.ts). Everything changed per frame is
// on this World's own objects or set per draw (the caustics), so a crossfade's two Worlds never write each other's.
import * as THREE from "three";
import { V } from "../../shared/kit/batch";
import { LIGHTS, LOOK } from "../../shared/look/lights";
import { applyLook, skyDome, cloudCard, shotSun, lightRig, aimSun, placeClouds, starField, type CloudSpot } from "../../shared/look/rig";
import { NOINK } from "../../shared/look/ink";
import { Cards, CamInfo } from "../../shared/cast/cards";
import { buildStofa } from "../../shared/sets/stofa";
import { SHOTS, ShotDef, camAt, stateAt, keyOf, whereOf, SEED, STOFA, HAF, FPS, type Where } from "./story";
import { buildEyjar, setEyjar } from "./eyjar";
import { buildBrekka, heimaklettur, duskColours } from "./brekka";
import { buildFjara } from "./fjara";
import { buildHaf, setHaf } from "./haf";
import { stage } from "./cast";

/** the farthest land or sea the island's sets draw (m): the sea plane's edge */
export const HORIZON = 4500;
/** no weather here; the room and the sea's floor are not outdoors (the daylight haze rule is not theirs) */
export const WEATHER: readonly Where[] = [], INDOOR: readonly Where[] = ["stofa", "haf"];
/** fog distances (m) per place: outdoors the sky's horizon colour, full only at the horizon (by night the pilot's dark
 *  blue, so the far island sinks into it); in the room nothing is far; under water the water itself */
export const FOG: Record<Where, [number, number]> = { gata: [260, 4500], loft: [900, 9000], sjor: [500, 6000], brekka: [700, 7000], fjara: [500, 8000], stofa: [30, 200], haf: [3, 46] };
/** the lens's near / far planes per place */
export const CLIP: Record<Where, [number, number]> = { gata: [0.05, 6000], loft: [5, 12000], sjor: [0.3, 9000], brekka: [0.05, 9000], fjara: [0.1, 9000], stofa: [0.05, 40], haf: [0.05, 4000] };
/** the far ink per place (the daylight pack's per-frame ink frame): lines on the near street and on the slope's near
 *  grass, the island's silhouettes from the air and from the sea, only the near things under water */
const FAR_INK: Partial<Record<Where, { fadeNear: number; fadeFar: number }>> = {
  gata: { fadeNear: 140, fadeFar: 700 }, loft: { fadeNear: 900, fadeFar: 3500 }, sjor: { fadeNear: 500, fadeFar: 2500 },
  brekka: { fadeNear: 120, fadeFar: 900 }, fjara: { fadeNear: 160, fadeFar: 1400 }, haf: { fadeNear: 8, fadeFar: 30 },
};
/** the sea's on-screen colour per light */
const SEA: Partial<Record<string, string>> = { gotuljos: "#1b2d58", night: "#1b2d58", rokkur: "#34506f", clearday: "#2f74b0" };
/** the clouds in frame: bearings from the shot's heading (degrees), distances (m), heights above the horizon (degrees) */
const CLOUDS: CloudSpot[] = [[-16, 2600, 9], [-4, 3300, 13], [9, 2200, 7], [19, 3000, 11]];
/** contact blob colour (linear multiply) per light */
const CONTACT: Record<string, [number, number, number]> = { gotuljos: [0.3, 0.3, 0.45], night: [0.35, 0.38, 0.55], evening: [0.3, 0.28, 0.4], rokkur: [0.5, 0.48, 0.56], clearday: [0.4, 0.4, 0.46], underwater: [0.4, 0.55, 0.65] };
/** the sets each place shows */
const SETS: Record<Where, string[]> = { gata: ["eyjar"], loft: ["eyjar"], sjor: ["eyjar"], brekka: ["eyjar", "brekka"], fjara: ["eyjar", "fjara"], stofa: ["stofa"], haf: ["haf"] };

export class World {
  root = new THREE.Group();
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private stars: THREE.Points;
  private fog = new THREE.Fog("#1d2c58", 260, 4500);
  private clouds: THREE.Mesh[] = [];
  private sunCache = new Map<number, THREE.Vector3>(); private headCache = new Map<number, THREE.Vector3>();
  private sets = new Map<string, THREE.Object3D>();
  /** this World's Heimaklettur (the island's mesh under the puffin slope), its own colours and the slope's dusk ones */
  private hk: { mesh: THREE.Mesh; own: THREE.BufferAttribute; dusk: THREE.BufferAttribute } | null = null;
  private cards: Cards;

  constructor() {
    ({ mesh: this.sky, mat: this.skyMat } = skyDome());
    this.root.add(this.sky);
    this.stars = starField(); this.root.add(this.stars);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    this.root.add(this.hemi, this.sun, this.sun.target);
    for (let i = 0; i < CLOUDS.length; i++) { const m = cloudCard(); this.clouds.push(m); this.root.add(m); }
    this.cards = new Cards(this.root);
  }

  /** a set's group, built the first time a shot needs it (the slope needs the island to lie on) */
  set(name: string): THREE.Object3D {
    let g = this.sets.get(name);
    if (g) return g;
    switch (name) {
      case "eyjar": {
        g = buildEyjar({ seed: SEED });
        const mesh = heimaklettur(g.getObjectByName("island")!);
        this.hk = { mesh, own: mesh.geometry.attributes.color as THREE.BufferAttribute, dusk: duskColours(mesh) };
        break;
      }
      case "brekka": g = buildBrekka({ seed: SEED, island: this.set("eyjar").getObjectByName("island")! }); break;
      case "fjara": g = buildFjara({ seed: SEED }); break;
      case "stofa": g = buildStofa({ view: "nott", box: true }); g.position.set(...STOFA); break;
      case "haf": g = buildHaf({ seed: SEED }); g.position.set(...HAF.at); break;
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
    const s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light], st = stateAt(id, f), w = whereOf(s), t = f / FPS;
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    [cam.near, cam.far] = CLIP[w]; cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus), inside = w === "stofa", outdoors = !INDOOR.includes(w);
    // ---- what is on stage ----
    const want = new Set(SETS[w]);
    for (const n of want) this.set(n);
    for (const [n, g] of this.sets) g.visible = want.has(n);
    // Heimaklettur in the slope's shots: it casts no shadow on the patch lying a hand's breadth over it (at the low dusk
    // key its facets would stripe the grass), and its grass is the patch's grey-green (the pilot's lime elsewhere). Set
    // per shot (this World's own mesh and geometry), so a shot never depends on which shots were posed before it
    if (this.hk) {
      const sl = w === "brekka";
      this.hk.mesh.castShadow = !sl;
      this.hk.mesh.geometry.setAttribute("color", sl ? this.hk.dusk : this.hk.own);
    }
    let boats: ReturnType<typeof setEyjar> = [];
    if (want.has("eyjar")) boats = setEyjar(this.set("eyjar"), { glow: st.lights, sea: SEA[s.light] ?? "#1b2d58", t, boats: s.row === 3 ? "home" : "moor", t0: s.a / FPS, ...(s.row === 9 ? { farCar: st.k } : {}), box: s.row === 10 });
    if (want.has("haf")) setHaf(this.set("haf"), { t, glow: st.bloom, count: 0.45 + 0.55 * st.bloom, shafts: s.row === 15 || s.row === 16 ? 1 : 0.65, size: s.row === 17 || s.row === 23 ? 0.035 : 0.06 });
    // ---- light rig ----
    const sunDir = this.shotSun(id, s);
    lightRig(L, this.hemi, this.sun);
    const R = inside ? 5 : w === "haf" ? 30 : w === "loft" ? 900 : w === "sjor" ? 120 : THREE.MathUtils.clamp(dist * 1.6 + 6, 6, 40);
    aimSun(this.sun, L, focus, sunDir, R);
    const Lk = s.dim === undefined ? L : { ...L, lit: L.lit.map((v) => v * s.dim!) as [number, number, number], shade: L.shade.map((v) => v * (0.5 + 0.5 * s.dim!)) as [number, number, number] };
    if (s.dim !== undefined) { this.sun.intensity *= s.dim; this.hemi.intensity *= s.dim; }
    applyLook(Lk, K, { sky: this.skyMat, fog: this.fog, fogRange: FOG[w], scene, ...(FAR_INK[w] ? { ink: FAR_INK[w] } : {}) });
    this.sky.position.copy(cam.position); this.sky.visible = !inside;
    this.stars.position.copy(cam.position); this.stars.visible = (s.light === "night" || s.light === "gotuljos") && outdoors;
    scene.fog = this.fog; scene.background = null;
    if (w === "loft" || w === "brekka" || w === "fjara") placeClouds(this.clouds, CLOUDS, cam.position, this.heading(id, s), K.cloud, w === "loft" ? { dist: 2.5, elev: 0.7 } : { dist: 1, elev: 1 });
    else this.clouds.forEach((m) => (m.visible = false));
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const info: CamInfo = { pos: cam.position, right, sun: sunDir };
    this.cards.render(stage(s, id, f, info, up, CONTACT[s.light] ?? CONTACT.night, focus, cam.fov, { boats, brekka: this.sets.get("brekka") }), cam, L.actorShadow);
    return focus;
  }
}
