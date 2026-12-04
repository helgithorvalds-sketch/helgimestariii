// Kafli 2's world as one three.js scene: sky and clouds; Skeiðarársandur (sand, rivers, the glacier, the road, the
// bridges, the mountains, the sea), 1996's steel bridge and the flood with its ice, or today's bridge and the car; the
// cut under the ice; the pit under the road; the slow water's bed; the cliff; the winter yard. update(id, f, cam, scene) poses everything
// for shot `id` at frame f (the pilot's World contract): which set is on stage, the flood, the bridge breaking, the
// cliff's frost, ice and flake, the drift, the melt under the ice; the light rig (shared/look/rig.ts: the key frozen
// per shot, the preset on the hemisphere and the sun, applyLook's two-tone, cards, sky and fog, and the daylight pack's
// ink fog on the scene); then the cast and effect cards (cast.ts).
import * as THREE from "three";
import { V } from "../../shared/kit/batch";
import { LIGHTS, LOOK } from "../../shared/look/lights";
import { untone } from "../../shared/look/shade";
import { applyLook, skyDome, cloudCard, shotSun, lightRig, aimSun, placeClouds } from "../../shared/look/rig";
import { NOINK } from "../../shared/look/ink";
import { Cards, CamInfo } from "../../shared/cast/cards";
import { FPS, SHOTS, ShotDef, camAt, stateAt, SEED, BRIDGE, spanPose, pierTilt, carOf, keyOf, FLAKE, flakeAt } from "./story";
import { buildPlain, buildBridge, buildCar, buildBerg, buildSkafl } from "./build";
import { buildSneid, setSneid, buildLog, buildLid } from "./cutaways";
import { buildBotn, setBotn, buildBotnLid } from "./botn";
import { Flood, FloodIce } from "./flood";
import { stage } from "./cast";

/** which set a shot is on */
export type Where = "plain" | "air" | "sneid" | "bill" | "berg" | "skafl" | "log" | "botn";
const where = (s: ShotDef): Where => (s.set === "sneid" ? "sneid" : s.set === "log" ? "log" : s.set === "botn" ? "botn" : s.scene === "jokull" ? "air"
  : s.scene === "bill" ? "bill" : s.scene === "berg" ? "berg" : s.scene === "skafl" ? "skafl" : "plain");
/** the farthest land the plain draws (m): its edge, the sea's and Öræfajökull's */
export const HORIZON = 12000;
/** the sets whose haze is weather (the drifting snow), and the one inside the car: the daylight haze rule is not theirs */
export const WEATHER: readonly Where[] = ["skafl"], INDOOR: readonly Where[] = ["bill"];
/** fog distances (m) per set. The daylight pack's haze rule: the fog is the sky's horizon colour and it is full only at
 *  the horizon (far >= HORIZON, or the set's far clip), so the land keeps its colour and depth comes from the lens's
 *  blur, not a pale band; the drifting snow keeps its close white-out */
export const FOG: Record<Where, [number, number]> = { plain: [500, 12000], air: [2500, 18000], sneid: [900, 7000], bill: [400, 6000], berg: [200, 4000], skafl: [35, 360], log: [300, 6000], botn: [500, 12000] };
/** the lens's near / far planes per set */
export const CLIP: Record<Where, [number, number]> = { plain: [0.3, 12000], air: [25, 18000], sneid: [2, 7000], bill: [0.05, 8000], berg: [0.05, 4000], skafl: [0.1, 4000], log: [0.1, 6000], botn: [0.1, 12000] };
/** the clouds in frame: bearings from the shot's heading (degrees), distances (m) and heights above the horizon
 *  (degrees, seen from the lens) */
const CLOUDS: [number, number, number][] = [[-13, 2100, 12], [-4, 2800, 16], [7, 1700, 9], [15, 2500, 14]];
/** contact blob colour (linear multiply) per light */
const CONTACT = { day: [0.2, 0.21, 0.33], clearday: [0.3, 0.31, 0.42], overcast: [0.45, 0.48, 0.6] } as Record<string, [number, number, number]>;

export class World {
  root = new THREE.Group();
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 150, 2000);
  private clouds: THREE.Mesh[] = [];
  private sunCache = new Map<number, THREE.Vector3>(); private headCache = new Map<number, THREE.Vector3>();
  private plain: THREE.Group; private oldBridge: THREE.Group; private bridgeToday: THREE.Object3D; private sea: THREE.Mesh;
  private flood: Flood; private ice: FloodIce; private car: THREE.Group; private lid: THREE.Group; private log: THREE.Group; private botnLid: THREE.Group;
  private sneid: THREE.Group; private berg: THREE.Group; private skafl: THREE.Group; private botn: THREE.Group; private roadAir: THREE.Object3D;
  private cards: Cards;
  /** the rivers' water today (the flood takes their place in 1996) */
  private rivers: THREE.Object3D[] = [];

  constructor() {
    const R = this.root;
    ({ mesh: this.sky, mat: this.skyMat } = skyDome());
    R.add(this.sky);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    for (let i = 0; i < CLOUDS.length; i++) { const m = cloudCard(); this.clouds.push(m); R.add(m); }
    this.plain = buildPlain({ seed: SEED });
    this.bridgeToday = this.plain.getObjectByName("bridgeToday")!;
    this.sea = this.plain.getObjectByName("sea") as THREE.Mesh;
    this.roadAir = this.plain.getObjectByName("roadAir")!;
    this.plain.getObjectByName("sand")!.traverse((o) => { if (o.name === "water") this.rivers.push(o); });
    this.oldBridge = buildBridge({ seed: SEED });
    this.plain.add(this.oldBridge);
    this.flood = new Flood(this.plain); this.ice = new FloodIce(this.plain);
    this.car = buildCar({ seed: SEED }); this.plain.add(this.car);
    this.lid = buildLid({ seed: SEED }); this.plain.add(this.lid);
    this.log = buildLog({ seed: SEED }); this.plain.add(this.log);
    this.botnLid = buildBotnLid({ seed: SEED }); this.plain.add(this.botnLid);
    this.botn = buildBotn({ seed: SEED }); this.plain.add(this.botn);
    R.add(this.plain);
    this.sneid = buildSneid({ seed: SEED }); R.add(this.sneid);
    this.berg = buildBerg({ seed: SEED }); R.add(this.berg);
    this.skafl = buildSkafl({ seed: SEED }); R.add(this.skafl);
    this.cards = new Cards(R);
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
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light], st = stateAt(id, f), w = where(s);
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    [cam.near, cam.far] = CLIP[w]; cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // ---- what is on stage ----
    const onPlain = w === "plain" || w === "air" || w === "bill" || w === "log" || w === "botn";
    this.plain.visible = onPlain; this.sneid.visible = w === "sneid"; this.berg.visible = w === "berg"; this.skafl.visible = w === "skafl"; this.botn.visible = w === "botn";
    this.oldBridge.visible = !st.today; this.bridgeToday.visible = st.today; this.roadAir.visible = w === "air";
    this.car.visible = st.today; this.log.visible = w === "log"; this.lid.visible = w !== "log"; this.botnLid.visible = w !== "botn";
    if (st.today) {
      this.car.position.set(...carOf(s, f));
      this.car.getObjectByName("glass")!.visible = !st.inside; this.car.getObjectByName("front")!.visible = !st.inside;
    }
    // 1996: the flood and its ice (on the water's own clock, held back as it slows); the outlet's wall; the bridge
    const k = s.scene === "hlaup" && w !== "botn" ? st.flood : 0;
    const sunDir = this.shotSun(id, s);
    this.flood.set(k, st.flowT, sunDir, cam.position, st.slow); this.ice.set(k, st.flowT, st.slow, st.bump);
    this.ice.setBig(k, st.flowT, st.slow, s.wall ? st.wall : null, st.bump);
    for (const r of this.rivers) r.visible = k < 0.3;
    if (w === "botn") setBotn(this.botn, 0.45 + ((f - s.a) / FPS) * 0.8);
    for (let i = 0; i < BRIDGE.spans; i++) {
      const p = spanPose(i, st.brk), o = this.oldBridge.getObjectByName("span" + i)!;
      o.position.set(BRIDGE.x0 + (i + 0.5) * BRIDGE.span + p.dx, BRIDGE.deck + p.dy, p.dz); o.rotation.set(p.roll, p.yaw, 0, "YXZ");
    }
    for (let j = 0; j <= BRIDGE.spans; j++) this.oldBridge.getObjectByName("pier" + j)!.rotation.x = pierTilt(j, st.brk);
    // the cut under the ice; the cliff; the yard
    if (w === "sneid") setSneid(this.sneid, st.melt);
    if (w === "berg") this.poseBerg(st.frost, st.ice, st.spall);
    if (w === "skafl") (this.skafl.getObjectByName("drift") as THREE.Mesh).scale.y = Math.max(0.02, st.drift);
    // ---- light rig ----
    lightRig(L, this.hemi, this.sun);
    const Rr = w === "bill" ? 3 : w === "berg" ? 9 : w === "botn" ? 12 : w === "air" ? 320 : THREE.MathUtils.clamp(dist * 1.1 + 10, 14, 320);
    aimSun(this.sun, L, focus, sunDir, Rr);
    const fog = FOG[w], clear = s.clear ?? 1;
    applyLook(L, K, { sky: this.skyMat, fog: this.fog, fogRange: [fog[0] * clear, fog[1] * clear], scene });
    this.sky.position.copy(cam.position);
    scene.fog = this.fog; scene.background = null;
    untone(s.light === "overcast" ? "#7d8f9c" : "#5b7d96", (this.sea.material as THREE.MeshBasicMaterial).color);
    // clouds: in frame, set out along the shot's heading, 1.7-2.8 km off and 9-16 degrees up (the aerial's low over
    // the ice cap, a little above the horizon)
    placeClouds(this.clouds, CLOUDS, cam.position, this.heading(id, s), K.cloud, w === "air" ? { dist: 2.2, elev: 0.3 } : { dist: 1, elev: 1 });
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const info: CamInfo = { pos: cam.position, right, sun: sunDir };
    this.cards.render(stage(s, id, f, info, up, CONTACT[s.light] ?? CONTACT.day), cam, L.actorShadow);
    return focus;
  }

  /** the cliff: frost creeping, the crack's water freezing and swelling (the flake leans out), then the spall */
  private poseBerg(frost: number, ice: number, spall: number) {
    const fm = (this.berg.getObjectByName("frost") as THREE.Mesh).material as THREE.MeshLambertMaterial;
    fm.alphaTest = Math.min(0.999, Math.max(0.001, 1 - 0.97 * frost));
    // the rime along the crack leads the feathers out of it (this World's own material, like the frost's)
    ((this.berg.getObjectByName("rime") as THREE.Mesh).material as THREE.MeshLambertMaterial).alphaTest = Math.min(0.999, Math.max(0.001, 1 - 1.15 * frost));
    const wedge = this.berg.getObjectByName("crackIce") as THREE.Mesh, wm = wedge.material as THREE.MeshLambertMaterial;
    wm.color.set("#4f9fd6").lerp(new THREE.Color("#cfe8fa"), Math.min(1, ice * 1.6));
    wedge.visible = spall < 0.3;
    const flake = this.berg.getObjectByName("flake")!, p = flakeAt(spall), [fx, fy, fz] = FLAKE.c;
    flake.castShadow = spall <= 0; // in the face it shades its crack; once out, its shadow on the face read lavender
    if (p.pieces === 1) {
      const lean = spall <= 0 ? 0.12 * ice : 0; // the ice pries it out about its foot before it goes
      flake.visible = true;
      if (spall <= 0) { flake.position.set(fx, fy - FLAKE.hh + FLAKE.hh * Math.cos(lean), fz + FLAKE.hh * Math.sin(lean)); flake.rotation.set(lean, 0, 0); }
      else { flake.position.set(...p.at[0]); flake.rotation.set(p.rot[0][0], p.rot[0][1], 0); }
    } else flake.visible = false;
    for (let k = 0; k < 4; k++) {
      const pc = this.berg.getObjectByName("piece" + k)!;
      pc.visible = p.pieces > 1;
      if (pc.visible) { pc.position.set(...p.at[k]); pc.rotation.set(p.rot[k][0], p.rot[k][1], 0); }
    }
  }
}
