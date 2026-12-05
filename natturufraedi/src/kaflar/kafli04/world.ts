// Kafli 4's world as one three.js scene: sky and clouds; Sóley's bathroom (bad.ts), Kári's kitchen (the shared set
// eldhus), the 1930 classroom (skoli.ts), Reykjavík in 1930 (reykjavik.ts: the land, the town with its warm seventy, the
// map lines) with Þvottalaugar close up (laugar.ts), the long hill and Sóley's bike (brekka.ts), and the power station
// (virkjun.ts: the reservoir, the cut, the machine hall). update(id, f, cam, scene) poses everything for shot `id` at
// frame f (the pilot's World contract): which set is on stage (each built the first time a shot needs it), the map
// line's drawn share, the bike on the road and its wheels, the mist on the mirror, the stacked churches, the turning
// wheel; the light rig (shared/look/rig.ts: the key frozen per shot, the preset on the hemisphere and the sun,
// applyLook's two-tone, cards, sky, fog and the daylight pack's ink fog; the coal smoke dims the sun); then the cast and
// effect cards (cast.ts). The outdoor sets are in the daylight pack: their fog is the sky's horizon, full only there.
import * as THREE from "three";
import { V } from "../../shared/kit/batch";
import { LIGHTS, LOOK, type LightPreset, type WorldLook } from "../../shared/look/lights";
import { applyLook, skyDome, cloudCard, shotSun, lightRig, aimSun, placeClouds, type CloudSpot } from "../../shared/look/rig";
import { NOINK } from "../../shared/look/ink";
import { CARD_GAIN } from "../../shared/look/cardshade";
import { Cards, CamInfo } from "../../shared/cast/cards";
import { buildEldhus, setEldhus } from "../../shared/sets/eldhus";
import { SHOTS, ShotDef, camAt, stateAt, SEED, keyOf, BAD_AT, ELDHUS_AT, SKOLI_AT, BREKKA_AT, LON_AT, SNEID_AT, SALUR_AT, PIPE_1930, PIPE_1943, bikeAt, ROAD, STREET } from "./story";
import { buildBad, setBad } from "./bad";
import { buildSkoli } from "./skoli";
import { buildLand, buildTown, buildPipe, setPipe, setTown } from "./reykjavik";
import { buildLaugar } from "./laugar";
import { buildBrekka, buildBike, poseBike, setBikeHeat } from "./brekka";
import { buildLon, buildSneid, buildSalur, setChurches } from "./virkjun";
import { stage } from "./cast";

/** which set a shot is on */
export type Where = "bad" | "eldhus" | "skoli" | "laugar" | "kort" | "loft" | "gata" | "brekka" | "lon" | "sneid" | "salur";
const where = (s: ShotDef): Where => (s.set === "kort" || s.set === "loft" || s.set === "gata" || s.set === "lon" || s.set === "sneid" || s.set === "salur" ? s.set : s.scene as Where);
/** the farthest land the world draws (m): the 1930 land's outer ring, the highland's */
export const HORIZON = 26000;
/** no weather here; the rooms and the machine hall are indoors (the daylight haze rule is not theirs) */
/** the rooms' exposure under the day's preset: [the world's lit, the faces' card gain] */
const ROOM_EXPOSURE: Partial<Record<Where, [number, number]>> = { bad: [0.78, 0.84], eldhus: [0.85, 0.87] };
export const WEATHER: readonly Where[] = [], INDOOR: readonly Where[] = ["bad", "eldhus", "skoli", "salur"];
/** fog distances (m) per set: outdoors the sky's horizon colour, full only at the horizon (or the set's far clip) */
export const FOG: Record<Where, [number, number]> = {
  bad: [30, 200], eldhus: [30, 200], skoli: [40, 300], salur: [120, 600],
  laugar: [500, 26000], kort: [3000, 42000], loft: [2000, 42000], gata: [400, 26000], brekka: [800, 12000], lon: [6000, 30000], sneid: [2500, 26000],
};
/** the lens's near / far planes per set */
export const CLIP: Record<Where, [number, number]> = {
  bad: [0.03, 40], eldhus: [0.03, 40], skoli: [0.05, 60], salur: [0.1, 300],
  laugar: [0.1, 26000], kort: [5, 42000], loft: [3, 42000], gata: [0.1, 26000], brekka: [0.03, 12000], lon: [3, 30000], sneid: [2, 26000],
};
/** the clouds in frame: bearings from the shot's heading (degrees), distances (m), heights above the horizon (degrees) */
const CLOUDS: CloudSpot[] = [[-13, 2300, 12], [-4, 3000, 16], [7, 1900, 10], [15, 2700, 14]];
/** contact blob colour (linear multiply) per light */
const CONTACT: Record<string, [number, number, number]> = { day: [0.55, 0.5, 0.52], fortid: [0.42, 0.38, 0.4], clearday: [0.36, 0.36, 0.42], salur: [0.36, 0.33, 0.32] };
/** the far ink per set (the daylight pack's per-frame ink frame): the aerials keep lines on the town and the hills */
// (the 1930 town keeps no ink beyond ~1.5 km: there its houses are a few pixels, which ink only blots; on the meadow at
// Þvottalaugar the ink stays on the near things, not the soft folds of the land)
const FAR_INK: Partial<Record<Where, { fadeNear: number; fadeFar: number }>> = { kort: { fadeNear: 800, fadeFar: 1600 }, loft: { fadeNear: 900, fadeFar: 1700 }, lon: { fadeNear: 3000, fadeFar: 12000 }, sneid: { fadeNear: 2000, fadeFar: 8000 }, brekka: { fadeNear: 300, fadeFar: 3000 }, laugar: { fadeNear: 6, fadeFar: 30 } };
/** what each set shows: its groups by name */
const GROUPS: Record<Where, string[]> = {
  bad: ["bad"], eldhus: ["eldhus"], skoli: ["skoli"], salur: ["salur"],
  laugar: ["land", "laugar"], kort: ["land", "town"], loft: ["land", "town"], gata: ["land", "townStreet"], brekka: ["brekka", "bike"], lon: ["lon"], sneid: ["sneid"],
};

/** the coal smoke's day (row 8): the light and the world look with the sky's stops, the fog and the clouds taken toward
 *  a brown-grey by the smoke k (0..1; quantised to quarters, so the clouds' painted palettes stay few); none at 0 */
const SMOG = new THREE.Color("#5a5048");
export const smokeLook = (L: LightPreset, K: WorldLook, k: number): { L: LightPreset; K: WorldLook } => {
  const q = Math.round(Math.max(0, Math.min(1, k)) * 4) / 4;
  if (q === 0) return { L, K };
  const to = (hex: string, t: number) => "#" + new THREE.Color(hex).lerp(SMOG, t).getHexString();
  return {
    L: { ...L, fog: to(L.fog, 0.7 * q) },
    K: { ...K, sky: { c: K.sky.c.map((h, i) => to(h, q * (0.75 - 0.08 * i))), e: K.sky.e }, cloud: { lit: to(K.cloud.lit, 0.6 * q), mid: to(K.cloud.mid, 0.6 * q), shade: to(K.cloud.shade, 0.6 * q) } },
  };
};

export class World {
  root = new THREE.Group();
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 150, 2000);
  private clouds: THREE.Mesh[] = [];
  private sunCache = new Map<number, THREE.Vector3>(); private headCache = new Map<number, THREE.Vector3>();
  private sets = new Map<string, THREE.Object3D>();
  private pipes: Record<string, THREE.Mesh> = {};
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
    const at = (o: THREE.Object3D, p: number[]) => { o.position.set(p[0], p[1], p[2]); return o; };
    switch (name) {
      case "bad": g = at(buildBad({ seed: SEED }), BAD_AT); break;
      case "eldhus": {
        g = at(buildEldhus({ seed: SEED, marks: false, stove: false, table: "tomt", view: "vetur" }), ELDHUS_AT);
        // (this chapter's kitchen: the winter view two steps down, under the faces: at full it sat at luma 0.93-0.94, at
        // 0.78 at 0.88; the view's material is this build's own, so no other chapter's kitchen changes)
        const v = g.getObjectByName("view") as THREE.Mesh | undefined;
        if (v) (v.material as THREE.MeshBasicMaterial).color.setScalar(0.68);
        break;
      }
      case "skoli": g = at(buildSkoli({ seed: SEED }), SKOLI_AT); break;
      case "land": g = buildLand({ seed: SEED }); break;
      case "townStreet": g = buildTown({ seed: SEED, lod: { near: [STREET.x0 + 90, STREET.z], r: 420 } }); break;
      case "town": {
        g = buildTown({ seed: SEED, lod: true });
        for (const [k, P, w, lift] of [["1930", PIPE_1930, 26, 4], ["1943", PIPE_1943, 130, 14]] as const) { const m = buildPipe(P, w, lift, "pipe" + k); m.layers.set(0); g.add(m); this.pipes[k] = m; }
        break;
      }
      case "laugar": g = buildLaugar({ seed: SEED }); break;
      case "brekka": g = at(buildBrekka({ seed: SEED }), BREKKA_AT); break;
      case "bike": g = buildBike({ seed: SEED }); break;
      case "lon": g = at(buildLon({ seed: SEED }), LON_AT); break;
      case "sneid": g = at(buildSneid({ seed: SEED }), SNEID_AT); break;
      case "salur": g = at(buildSalur({ seed: SEED }), SALUR_AT); break;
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
    const want = new Set(GROUPS[w]);
    for (const n of want) this.set(n);
    for (const [n, g] of this.sets) g.visible = want.has(n);
    if (w === "bad") setBad(this.sets.get("bad")!, { lamp: 1, mist: Math.min(0.92, Math.max(0, (st.steam - 0.45) * 1.8)) });
    if (w === "eldhus") setEldhus(this.sets.get("eldhus")!, { lamp: 1 });
    for (const [k, m] of Object.entries(this.pipes)) { m.visible = w === "kort" && s.pipe === k; if (m.visible) setPipe(m, st.pipe); }
    for (const t of ["town", "townStreet"]) { const g = this.sets.get(t); if (g) setTown(g, { warm: 1.2 + 1.4 * st.glow }); } // (row 7: up on "sjötíu")
    let bike: THREE.Object3D | undefined;
    if (w === "brekka") {
      bike = this.sets.get("bike")!;
      const b = bikeAt(st.ride, f / 30), a0 = b.at, a1 = bikeAt(Math.min(1, st.ride + 0.01), 0).at, pitch = Math.atan2(a1[1] - a0[1], 0.01 * ROAD.length);
      poseBike(bike, [BREKKA_AT[0] + a0[0], BREKKA_AT[1] + a0[1], BREKKA_AT[2] + a0[2]], b.dir, st.ride >= 1 ? 0 : pitch, b.spin + (st.ride < 1 ? (f / 30) * 18 : 0), st.ride < 1);
      setBikeHeat(bike, st.heat);
    }
    if (w === "sneid") setChurches(this.sets.get("sneid")!, st.churches);
    if (w === "salur") this.sets.get("salur")!.getObjectByName("wheel")!.rotation.y = (f / 30) * 1.6;
    // ---- light rig ----
    const sunDir = this.shotSun(id, s);
    lightRig(L, this.hemi, this.sun);
    const Rr = inside ? (w === "salur" ? 40 : 5) : w === "kort" ? 3000 : w === "loft" ? 1400 : w === "lon" ? 1500 : w === "sneid" ? 700 : THREE.MathUtils.clamp(dist * 1.2 + 6, 4, 60);
    aimSun(this.sun, L, focus, sunDir, Rr);
    // (the rooms a step under the day's exposure, the world and the faces both: at the day's own the tiles, the windows
    // and the faces sat at p95 luma 0.90-0.93, over the pilot's rooms; this chapter's copy of the preset only)
    const ex = ROOM_EXPOSURE[w] ?? [1, 1], dim = st.sun * ex[0];
    const fog = FOG[w], lit = dim < 1 ? { ...L, lit: L.lit.map((v) => v * dim) as [number, number, number], ...(ex[1] < 1 ? { charGain: (L.charGain ?? CARD_GAIN) * ex[1] } : {}) } : L, sm = smokeLook(lit, K, st.smoke);
    applyLook(sm.L, sm.K, { sky: this.skyMat, fog: this.fog, fogRange: fog, scene, ...(FAR_INK[w] ? { ink: FAR_INK[w] } : {}) });
    this.sky.position.copy(cam.position); this.sky.visible = !inside;
    scene.fog = this.fog; scene.background = null;
    // clouds in frame along the heading (the aerials see them further off and lower)
    const aerial = w === "kort" || w === "loft" || w === "lon" || w === "sneid";
    // (under the coal smoke's pall no cream clouds show)
    if (!inside && st.smoke < 0.5) placeClouds(this.clouds, CLOUDS, cam.position, this.heading(id, s), sm.K.cloud, aerial ? { dist: 3.2, elev: 0.5 } : { dist: 1, elev: 1 });
    else this.clouds.forEach((m) => (m.visible = false));
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const info: CamInfo = { pos: cam.position, right, sun: sunDir };
    this.cards.render(stage(s, id, f, info, up, CONTACT[s.light] ?? CONTACT.day, bike), cam, L.actorShadow);
    return focus;
  }
}
