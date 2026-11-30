// Kafli 6's world as one three.js scene: the sky and its clouds; Hellisheiði (heidi.ts: the mossy lava heath in summer
// or under the 2012 snow, the steam pipes, the production huts, the power plant, Hengill behind) with its wells
// (holur.ts: the injection well HN-02, the monitoring well HN-04 with its control box and its pump, the small truck
// crane, today's domed well houses); the cut under the injection well (sneid.ts: the strata, the porous basalt, the
// crystals); Kári's kitchen (the shared eldhus, the soda water on its table) with the chapter's props (props.ts).
// update(id, f, cam, scene) poses everything for shot `id` at frame f (the pilot's World contract): which sets are on
// stage for the shot's framing and era (each built the first time a shot needs it), the pump on the crane's cable, the
// gauge's needle, the red lamp and the pump's shadow (per draw), the crystals, the kitchen's props; the light rig (shared/look/rig.ts: the
// key frozen per shot, the preset on the hemisphere and the sun, applyLook's two-tone, cards, sky, fog and the daylight
// pack's ink fog); then the cast and effect cards (cast.ts). The heath is in the daylight pack: its fog is the sky's
// horizon colour, full only at the horizon. Everything changed per frame lives on this World's own objects, or (the
// lamp's glow, the pump's shadow) is set per draw, so a crossfade's two Worlds never write each other's materials.
import * as THREE from "three";
import { V } from "../../shared/kit/batch";
import { LIGHTS, LOOK } from "../../shared/look/lights";
import { applyLook, skyDome, cloudCard, shotSun, lightRig, aimSun, placeClouds, type CloudSpot } from "../../shared/look/rig";
import { NOINK } from "../../shared/look/ink";
import { Cards, CamInfo } from "../../shared/cast/cards";
import { buildEldhus, setEldhus } from "../../shared/sets/eldhus";
import { SHOTS, ShotDef, camAt, stateAt, SEED, keyOf, eraOf, ELDHUS_AT, HEATH_R } from "./story";
import { buildHeidi, type Season } from "./heidi";
import { buildBorhola, buildMaeli, setMaeli, maeliPerDraw, buildCrane, buildDomes } from "./holur";
import { buildSneid, setSneid } from "./sneid";
import { buildKitchenProps, setKitchenProps } from "./props";
import { stage } from "./cast";

/** which framing a shot is on */
export type Where = "heidi" | "borhola" | "maeli" | "sneid" | "eldhus";
const where = (s: ShotDef): Where => (s.scene === "eldhus" ? "eldhus" : s.set ?? "heidi");
/** the farthest land the world draws (m): the heath's outer ring */
export const HORIZON = HEATH_R;
/** no weather here; the kitchen is indoors (the daylight haze rule is not its) */
export const WEATHER: readonly Where[] = [], INDOOR: readonly Where[] = ["eldhus"];
/** fog distances (m) per framing: outdoors the sky's horizon colour, full only at the horizon */
export const FOG: Record<Where, [number, number]> = { heidi: [1600, 30000], borhola: [900, 30000], maeli: [900, 30000], sneid: [400, 30000], eldhus: [30, 200] };
/** the lens's near / far planes per framing */
export const CLIP: Record<Where, [number, number]> = { heidi: [1, 32000], borhola: [0.05, 32000], maeli: [0.05, 32000], sneid: [0.05, 6000], eldhus: [0.03, 40] }; // (the cut's lens sees past the 3500 m sky dome)
/** the far ink per framing (the daylight pack's per-frame ink frame): from above, lines on the wells, the pipes, the
 *  plant and Hengill's ridges; on the ground, lines on the near things only (not on the moss's soft hummocks far off) */
const FAR_INK: Partial<Record<Where, { fadeNear: number; fadeFar: number }>> = { heidi: { fadeNear: 1500, fadeFar: 6000 }, borhola: { fadeNear: 60, fadeFar: 300 }, maeli: { fadeNear: 60, fadeFar: 300 }, sneid: { fadeNear: 200, fadeFar: 600 } };
/** the clouds in frame: bearings from the shot's heading (degrees), distances (m), heights above the horizon (degrees) */
const CLOUDS: CloudSpot[] = [[-14, 2400, 13], [-3, 3100, 18], [8, 2000, 11], [17, 2800, 15]];
/** contact blob colour (linear multiply) per light */
const CONTACT: Record<string, [number, number, number]> = { day: [0.55, 0.5, 0.52], clearday: [0.36, 0.36, 0.42] };
/** the sets each framing shows (by name), per era: the 2012 heath under snow, the summer of 2013 (with the crane while
 *  the pump is hauled), today with the domes over the injection wells */
const groupsOf = (s: ShotDef): string[] => {
  const w = where(s);
  if (w === "eldhus") return ["eldhus", "kprops"];
  if (w === "sneid") return ["sneid"];
  const era = eraOf(s), season: Season = era === "2012" ? "vetur" : "sumar";
  if (era === "idag") return ["heidi-sumar", "domes", "maeli-sumar"];
  return ["heidi-" + season, "borhola-" + season, "maeli-" + season, ...(s.haul ? ["crane"] : [])];
};
/** the kitchen's props on stage per row */
const PROPS_BY_ROW: Record<number, ("saucer" | "stone" | "bags" | "tumble")[]> = { 13: ["bags"], 16: ["saucer"], 18: ["stone"], 21: ["tumble"] };

export class World {
  root = new THREE.Group();
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#9fb4d4", 900, 30000);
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

  /** a set's group, built the first time a shot needs it (only the sets on stage are ever built) */
  private set(name: string): THREE.Object3D {
    let g = this.sets.get(name);
    if (g) return g;
    const [kind, season] = name.split("-") as [string, Season];
    switch (kind) {
      case "heidi": g = buildHeidi({ seed: SEED, season }); break;
      case "borhola": g = buildBorhola({ seed: SEED, season }); break;
      case "maeli": g = buildMaeli({ seed: SEED, season }); maeliPerDraw(g); break;
      case "crane": g = buildCrane({ seed: SEED }); break;
      case "domes": g = buildDomes({ seed: SEED }); break;
      case "sneid": g = buildSneid({ seed: SEED }); break;
      case "eldhus": g = buildEldhus({ seed: SEED, marks: false, stove: false, table: "sodavatn", view: "sumar" }); g.position.set(...ELDHUS_AT); break;
      case "kprops": g = buildKitchenProps({ seed: SEED }); g.position.set(...ELDHUS_AT); break;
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
  /** the shot's mean heading (unit, horizontal): the clouds are set out along it */
  private heading(id: number, s: ShotDef) {
    let v = this.headCache.get(id);
    if (!v) { v = shotSun((f) => camAt(id, f), s.a, s.b, 0, 0); this.headCache.set(id, v); }
    return v;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light], st = stateAt(id, f), w = where(s);
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    [cam.near, cam.far] = CLIP[w]; cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus), inside = INDOOR.includes(w);
    // ---- what is on stage ----
    const want = new Set(groupsOf(s));
    for (const n of want) this.set(n);
    for (const [n, g] of this.sets) g.visible = want.has(n);
    for (const n of want) {
      const g = this.sets.get(n)!;
      if (n.startsWith("maeli")) setMaeli(g, { haul: s.haul ? st.haul : 0, needle: st.needle, alarm: st.alarm, shade: st.shade });
      if (n === "sneid") setSneid(g, { crystal: st.crystal });
      if (n === "eldhus") {
        setEldhus(g, { lamp: 1 });
        // the set's own soda water, glass and blocks, but where a row takes one up (the glass lifted, the box tipped
        // out, the bottle opened) the cast or the props have it
        for (const [part, row] of [["glass", 14], ["blocks", 21], ["bottle", 25]] as const) g.getObjectByName(part)!.visible = s.row !== row;
      }
      if (n === "kprops") setKitchenProps(g, { melt: st.melt, tip: st.tip, bags: st.bags, show: PROPS_BY_ROW[s.row!] ?? [] });
    }
    // ---- light rig ----
    const sunDir = this.shotSun(id, s);
    lightRig(L, this.hemi, this.sun);
    const R = inside ? 5 : w === "heidi" ? 1400 : w === "sneid" ? 30 : THREE.MathUtils.clamp(dist * 1.4 + 8, 8, 40);
    aimSun(this.sun, L, focus, sunDir, R);
    applyLook(L, K, { sky: this.skyMat, fog: this.fog, fogRange: FOG[w], scene, ...(FAR_INK[w] ? { ink: FAR_INK[w] } : {}) });
    this.sky.position.copy(cam.position); this.sky.visible = !inside;
    scene.fog = this.fog; scene.background = null;
    if (!inside) placeClouds(this.clouds, CLOUDS, cam.position, this.heading(id, s), K.cloud, w === "heidi" ? { dist: 3, elev: 0.6 } : { dist: 1, elev: 1 });
    else this.clouds.forEach((m) => (m.visible = false));
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const info: CamInfo = { pos: cam.position, right, sun: sunDir };
    this.cards.render(stage(s, id, f, info, up, CONTACT[s.light] ?? CONTACT.day, cam.fov), cam, L.actorShadow);
    return focus;
  }
}
