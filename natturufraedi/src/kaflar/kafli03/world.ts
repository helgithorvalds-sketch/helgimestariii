// Kafli 3's world as one three.js scene: sky and clouds; Ok's top (rubble, the crater's lake, boulders), its ice cap
// (thick in the old days, a few patches in 2019), the stone with the copper plaque, the melting edge close up, the far
// highland with Langjökull; and Sóley's room (the shared set herbergi, autumn evening in Akureyri) with the cocoon of
// duvets and Kári's bundle. update(id, f, cam, scene) poses everything for shot `id` at frame f (the pilot's World
// contract): which set is on stage, the ice cap's size, where the plaque is and which of its words are lit, the
// room's lamps, the duvets; the light rig (shared/look/rig.ts: the key frozen per shot, the preset on the hemisphere
// and the sun, applyLook's two-tone, cards, sky and fog, and the daylight pack's ink fog on the scene; the thermal
// camera's cold blue over it in row 22); then the cast and effect cards (cast.ts). Ok is in the daylight pack: its
// fog is the sky's horizon, full only at the horizon; the mist (row 1) is the mist light, whose fog swallows the land
// and the ink with it.
import * as THREE from "three";
import { V } from "../../shared/kit/batch";
import { LIGHTS, LOOK } from "../../shared/look/lights";
import { applyLook, skyDome, cloudCard, shotSun, lightRig, aimSun, placeClouds, type CloudSpot } from "../../shared/look/rig";
import { NOINK } from "../../shared/look/ink";
import { Cards, CamInfo } from "../../shared/cast/cards";
import { buildHerbergi, setHerbergi } from "../../shared/sets/herbergi";
import { FPS, SHOTS, ShotDef, camAt, stateAt, SEED, keyOf, kidsAt, HERB_AT, FACES } from "./story";
import { buildOk, buildIceCap, setIceCap, buildStone, buildEdge, buildFar, mat, TRICKLE } from "./build";
import { buildCocoon, buildBundle } from "./props";
import { plaqueFaceTex, plaqueLitTex } from "./paint";
import { stage, SPOTS, BUNDLE_AT, BUNDLE_ROT } from "./cast";

/** which set a shot is on */
export type Where = "ok" | "air" | "mist" | "skjoldur" | "jadar" | "herbergi";
const where = (s: ShotDef): Where => (s.scene === "herbergi" ? "herbergi" : s.set === "jadar" ? "jadar" : s.scene === "skjoldur" ? "skjoldur"
  : (s.mist ?? 0) > 0 ? "mist" : s.row === 3 || s.row === 7 || s.row === 8 || s.row === 9 ? "air" : "ok");
/** the farthest land the world draws (m): the far highland's outer ring */
export const HORIZON = 40000;
/** the set whose haze is weather (the mist), and the room: the daylight haze rule is not theirs */
export const WEATHER: readonly Where[] = ["mist"], INDOOR: readonly Where[] = ["herbergi"];
/** fog distances (m) per set. The daylight pack's haze rule: the fog is the sky's horizon colour, full only at the
 *  horizon (far >= HORIZON, or the set's far clip), so Ok and the highland keep their colour and depth comes from the
 *  lens's blur, not a pale band. The mist is thick: the slope and the line's far end dissolve into it */
export const FOG: Record<Where, [number, number]> = { ok: [700, 40000], air: [3000, 60000], mist: [4, 90], skjoldur: [500, 40000], jadar: [300, 20000], herbergi: [60, 300] };
/** the lens's near / far planes per set */
export const CLIP: Record<Where, [number, number]> = { ok: [0.2, 45000], air: [4, 60000], mist: [0.2, 5000], skjoldur: [0.05, 45000], jadar: [0.05, 20000], herbergi: [0.05, 60] };
/** the clouds in frame: bearings from the shot's heading (degrees), distances (m), heights above the horizon (degrees) */
const CLOUDS: CloudSpot[] = [[-14, 2300, 13], [-5, 3000, 17], [6, 1900, 10], [16, 2700, 15]];
/** contact blob colour (linear multiply) per light */
const CONTACT: Record<string, [number, number, number]> = { warmday: [0.3, 0.29, 0.42], mist: [0.5, 0.5, 0.58], evening: [0.3, 0.28, 0.4] };
/** the ice cap in 2019 (rows with no ice of their own): the last patches */
const REMNANT = 0.05;
/** the thermal camera (row 22): everything cold is a dim blue-violet, grey-scale albedo; the warm things glow over it */
const THERMAL = { lit: [0.16, 0.12, 0.42] as [number, number, number], shade: [0.07, 0.05, 0.2] as [number, number, number], view: "#1c1240" };
/** a plain white map: in the thermal view the room's prints are gone (a thermal camera sees heat, not patterns) */
const WHITE = (() => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; })();
/** the far ink (the daylight pack's per-frame ink frame): on the wide shots the lines reach Langjökull's outline */
const FAR_INK = { fadeNear: 9000, fadeFar: 26000 };

/** the plaque's face: the engraved copper, the lit words as an HDR emissive (the bloom catches it; set per draw), and a
 *  brushed sheen: a warm streak of reflected light across the metal that slides as the lens moves (its own program) */
const plaqueMat = () => {
  const m = mat("plaqueFace3", () => ({ map: plaqueFaceTex(), emissive: new THREE.Color(1.0, 0.72, 0.36), emissiveMap: plaqueLitTex(0, 0), emissiveIntensity: 0 }));
  if (m.userData.sheen) return m;
  m.userData.sheen = true;
  const prev = m.onBeforeCompile, k0 = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, rr) => {
    prev(sh, rr);
    sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
{
  vec3 rf = reflect(-normalize(vViewPosition), normalize(normal));
  float sheen = smoothstep(0.2, 0.0, abs(rf.x * 0.72 + rf.y * 0.69 + 0.05));
  totalEmissiveRadiance += vec3(1.0, 0.62, 0.34) * diffuseColor.rgb * sheen * 0.55;
}`);
  };
  m.customProgramCacheKey = () => k0() + "|sheen";
  return m;
};

export class World {
  root = new THREE.Group();
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 150, 2000);
  private clouds: THREE.Mesh[] = [];
  private sunCache = new Map<number, THREE.Vector3>(); private headCache = new Map<number, THREE.Vector3>();
  private ok: THREE.Group; private far: THREE.Group; private ice: THREE.Mesh; private stone: THREE.Group; private plaque: THREE.Object3D; private plaqueFace: THREE.Mesh;
  private edge: THREE.Group; private trickle: THREE.Mesh; private room: THREE.Group; private herb: THREE.Group; private cocoons: THREE.Group[] = []; private bundle: THREE.Group;
  private cards: Cards;

  constructor() {
    const R = this.root;
    ({ mesh: this.sky, mat: this.skyMat } = skyDome());
    R.add(this.sky);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    for (let i = 0; i < CLOUDS.length; i++) { const m = cloudCard(); this.clouds.push(m); R.add(m); }
    this.ok = buildOk({ seed: SEED }); R.add(this.ok);
    this.far = buildFar({ seed: SEED }); R.add(this.far);
    this.ice = buildIceCap({ seed: SEED }); R.add(this.ice);
    this.stone = buildStone({ seed: SEED }); R.add(this.stone);
    this.plaque = this.stone.getObjectByName("plaque")!;
    this.plaqueFace = this.stone.getObjectByName("plaqueFace") as THREE.Mesh;
    // the plaque's face: the engraved copper, and the lit words as an HDR emissive (the bloom catches it); set per draw
    // from its own state, so two layers of a crossfade keep theirs
    this.plaqueFace.material = plaqueMat();
    this.plaqueFace.onBeforeRender = () => {
      const m = this.plaqueFace.material as THREE.MeshLambertMaterial, u = this.plaqueFace.userData as { lit: number; words: number };
      m.emissiveMap = plaqueLitTex(u.lit, u.words); // (always a map, black when nothing is lit: no recompile)
      m.emissiveIntensity = u.lit > 0 || u.words > 0 ? 2.6 : 0;
    };
    this.plaqueFace.userData = { lit: 0, words: 0 };
    this.edge = buildEdge({ seed: SEED }); R.add(this.edge);
    // the trickle flows: its map (its own, "trickle5", on its own material) scrolls along it per draw, from this World's
    // time, and is put back after the draw, so a crossfade's other World never sees this one's offset
    this.trickle = this.edge.getObjectByName("trickle") as THREE.Mesh;
    this.trickle.userData.t = 0;
    this.trickle.onBeforeRender = () => {
      const map = (this.trickle.material as THREE.MeshLambertMaterial).map!;
      map.offset.y = -((TRICKLE.speed * (this.trickle.userData.t as number) * TRICKLE.vRepeat) / TRICKLE.len % 1);
    };
    this.trickle.onAfterRender = () => { (this.trickle.material as THREE.MeshLambertMaterial).map!.offset.y = 0; };
    // Sóley's room: autumn dusk outside, the bedside lamp on; the cocoons (1..5 duvets) and Kári's bundle in it
    this.herb = new THREE.Group(); this.herb.position.set(...HERB_AT); R.add(this.herb);
    this.room = buildHerbergi({ seed: SEED, season: "haust", city: "akureyri", lamp: true, radiator: false, torch: false });
    this.herb.add(this.room);
    for (let n = 1; n <= 5; n++) { const c = buildCocoon({ seed: SEED, n }); c.position.set(...SPOTS.cocoon); c.visible = false; this.herb.add(c); this.cocoons.push(c); }
    this.bundle = buildBundle({ seed: SEED }); this.bundle.visible = false; this.herb.add(this.bundle);
    this.thermalPerDraw();
    this.cards = new Cards(R);
  }

  /** the thermal view (row 22) is this World's flag; the swap itself is per draw (thermalPerDraw) */
  private thermalOn = false;
  /** the thermal view, per draw: the room's and the cocoons' materials are page-wide (kmat's cache) and a crossfade
   *  draws two Worlds, so each of this World's meshes swaps its map to plain white (and the window's view to the
   *  thermal violet) just before its own draw and puts it back just after: the other World never sees it, and
   *  nothing is left swapped when a layer is dropped. (map stays non-null: no recompile; not clones, which would
   *  lose the two-tone's onBeforeCompile) */
  private thermalPerDraw() {
    this.herb.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material)) return;
      const isView = mesh.name === "view", m0 = mesh.material as THREE.MeshLambertMaterial;
      if (!isView && !(m0.map && m0.isMeshLambertMaterial)) return; // (the room's prints; not the lamp's pool, which is light)
      const before = mesh.onBeforeRender, after = mesh.onAfterRender, keep = { map: null as THREE.Texture | null, col: new THREE.Color() };
      mesh.onBeforeRender = (...a) => {
        before.apply(mesh, a);
        if (!this.thermalOn) return;
        const m = mesh.material as THREE.MeshLambertMaterial;
        if (isView) { keep.col.copy(m.color); m.color.set(THERMAL.view); }
        if (m.map) { keep.map = m.map; m.map = WHITE; }
      };
      mesh.onAfterRender = (...a) => {
        if (this.thermalOn) { const m = mesh.material as THREE.MeshLambertMaterial; if (isView) m.color.copy(keep.col); if (keep.map) m.map = keep.map; keep.map = null; }
        after.apply(mesh, a);
      };
    });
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
    const focus = V(...c.look), dist = cam.position.distanceTo(focus), inside = w === "herbergi";
    // ---- what is on stage ----
    const outdoors = !inside, past = st.ice >= 0.1;
    this.ok.visible = outdoors; this.far.visible = outdoors; this.edge.visible = w === "jadar";
    this.trickle.userData.t = f / FPS; // (the trickle's flow: its map's offset is set from it per draw)
    this.ice.visible = outdoors && w !== "jadar"; // (the close-up's lip is its own: the patch round it would swallow the lens)
    if (outdoors) setIceCap(this.ice, past ? st.ice : REMNANT);
    this.stone.visible = outdoors && !past;
    const k = kidsAt(s.scene === "ok" && s.walk ? st.walk : 1, s.scene === "ok" && s.walk ? st.press : 1);
    this.plaque.position.set(...k.plaque); this.plaque.lookAt(k.plaque[0] + k.face[0], k.plaque[1], k.plaque[2] + k.face[1]);
    (this.plaqueFace.userData as { lit: number; words: number }).lit = Math.round(st.lit * 10) / 10;
    (this.plaqueFace.userData as { lit: number; words: number }).words = Math.round(st.words * 4) / 4;
    this.herb.visible = inside;
    if (inside) {
      const row = s.row ?? 12, fc = FACES(row, st.k, st.late), n = row >= 21 ? Math.max(1, Math.min(5, st.duvets)) : 0;
      this.cocoons.forEach((cc, i) => (cc.visible = i + 1 === n));
      this.room.getObjectByName("duvet")!.visible = n === 0; // her duvet is round her
      this.bundle.visible = !!fc.carry;
      if (fc.carry) { this.bundle.position.set(...BUNDLE_AT); this.bundle.rotation.set(...BUNDLE_ROT); }
      setHerbergi(this.room, { lamp: st.thermal ? 1.6 : 1, fairy: 1, ceiling: 0.55 });
    }
    this.thermalOn = inside && st.thermal;
    // ---- light rig ----
    const sunDir = this.shotSun(id, s);
    lightRig(L, this.hemi, this.sun);
    const Rr = inside ? 3.6 : w === "air" ? 320 : w === "jadar" ? 4 : THREE.MathUtils.clamp(dist * 1.1 + 8, 6, 320);
    aimSun(this.sun, L, focus, sunDir, Rr);
    // (the aerials' shadow texels are 0.16 m under a 16-degree sun; the depth bias is three times the ground's there as
    // a margin against acne. The fine grid once seen on the crown was not acne but the scree's periodic relief (Task 3.1
    // review 3), fixed in the terrain; a metre's shift of a shadow is nothing from 3 km)
    if (w === "air") this.sun.shadow.bias = L.bias * 3;
    const fog = FOG[w], clear = s.clear ?? 1, th = st.thermal;
    applyLook(th ? { ...L, lit: THERMAL.lit, shade: THERMAL.shade } : L, th ? { ...K, sat: 0, bounce: [0, 0, 0] } : K,
      { sky: this.skyMat, fog: this.fog, fogRange: [fog[0] * clear, fog[1] * clear], scene, ...(w === "air" || w === "ok" || w === "skjoldur" ? { ink: FAR_INK } : {}) });
    this.sky.position.copy(cam.position); this.sky.visible = outdoors;
    scene.fog = this.fog; scene.background = null;
    // clouds in frame along the heading (the aerials see them further off and lower)
    if (outdoors && w !== "mist") placeClouds(this.clouds, CLOUDS, cam.position, this.heading(id, s), K.cloud, w === "air" ? { dist: 2.2, elev: 0.45 } : { dist: 1, elev: 1 });
    else this.clouds.forEach((m) => (m.visible = false));
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const info: CamInfo = { pos: cam.position, right, sun: sunDir };
    this.cards.render(stage(s, id, f, info, up, CONTACT[s.light] ?? CONTACT.warmday), cam, L.actorShadow);
    return focus;
  }
}
