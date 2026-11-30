// Kafli 5's world as one three.js scene: the sky dome; Akureyri, Eyjafjörður and the northern lights (the shared set
// himinn, a January evening); Sóley's room (the shared set herbergi, winter, frost on its window's glass) standing in
// her house on her lot above the town, its window looking out on the real town and sky. update(id, f, cam, scene)
// poses everything for shot `id` at frame f (the pilot's World contract): the room's lights (the lamp-lit evening, or
// off), what shows through the window (by evening its painted view; in the dark the town itself), the aurora's time
// and strength, the stars on the lens, the spark's blue light on the door's metal handle (per draw: the metal is a
// page-wide material); the light rig (shared/look/rig.ts: the key frozen per shot, the preset on the hemisphere and
// the sun, applyLook's two-tone, cards, sky, fog and far ink); then the cast and effect cards (cast.ts).
import * as THREE from "three";
import { V, kmat, key } from "../../shared/kit/batch";
import { LIGHTS, LOOK } from "../../shared/look/lights";
import { applyLook, skyDome, shotSun, lightRig, aimSun } from "../../shared/look/rig";
import { NOINK } from "../../shared/look/ink";
import { Cards, CamInfo } from "../../shared/cast/cards";
import { buildHerbergi, setHerbergi } from "../../shared/sets/herbergi";
import { buildHiminn, setHiminn } from "../../shared/sets/himinn";
import { WINDOW_GLOW } from "../../shared/sets/himinn-geo";
import { SHOTS, ShotDef, camAt, stateAt, keyOf, inRoom, ROOM_YAW, ROOM_OPTS, SKY_OPTS, FPS, type SubSet } from "./story";
import { stage } from "./cast";

/** which set a shot is on: the room, or one of the outdoor framings (the window from outside is one too) */
export type Where = "herbergi" | SubSet;
const where = (s: ShotDef): Where => s.set ?? "herbergi";
/** fog distances (m) per set: the night's haze is the sky's dark horizon colour (as the pilot's night): the far slopes
 *  sink into it and the town's lights and the near snow carry the frame (in the room nothing is near enough to fog;
 *  through its window the town is) */
export const FOG: Record<Where, [number, number]> = { herbergi: [200, 8000], glugginn: [200, 8000], thok: [200, 8000], breid: [400, 9000], gardur: [200, 8000] };
/** the lens's near / far planes per set (the room's sees out of its window to the mountains) */
export const CLIP: Record<Where, [number, number]> = { herbergi: [0.04, 32000], glugginn: [0.08, 32000], thok: [0.3, 32000], breid: [4, 34000], gardur: [0.1, 32000] };
/** the far ink per set (the ink frame on the scene): outdoors the lines reach the far shore's ridge and the mountains */
const FAR_INK: Partial<Record<Where, { fadeNear: number; fadeFar: number }>> = { thok: { fadeNear: 500, fadeFar: 5000 }, breid: { fadeNear: 3000, fadeFar: 12000 }, gardur: { fadeNear: 500, fadeFar: 5000 }, glugginn: { fadeNear: 400, fadeFar: 3000 } };
/** contact blob colour (linear multiply) per light */
const CONTACT: Record<string, [number, number, number]> = { evening: [0.3, 0.28, 0.4], night: [0.35, 0.38, 0.55], aurora: [0.3, 0.42, 0.45] };
/** the room's lights per shot: the bedside lamp alone (the hook's half-dark), all on by evening, all off in the dark */
const LAMPS = { lamp: { lamp: 1, ceiling: 0, fairy: 1 }, on: { lamp: 1, ceiling: 0.55, fairy: 1 }, off: { lamp: 0, ceiling: 0, fairy: 0 } } as const;
/** the spark's light on the metal handle (emissive, HDR at its peak: the bloom takes it) */
const SPARK_GLOW = new THREE.Color(0.45, 0.68, 1.0);

export class World {
  root = new THREE.Group();
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#173a4c", 900, 28000);
  private sunCache = new Map<number, THREE.Vector3>();
  private himinn: THREE.Group; private room: THREE.Group; private stars?: THREE.Object3D; private aurora?: THREE.Object3D; private view: THREE.Object3D;
  /** this World's spark on the handle (0..1), read per draw */
  private spark = 0;
  private cards: Cards;

  constructor() {
    ({ mesh: this.sky, mat: this.skyMat } = skyDome());
    this.root.add(this.sky);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    this.root.add(this.hemi, this.sun, this.sun.target);
    this.himinn = buildHiminn(SKY_OPTS); this.root.add(this.himinn);
    this.stars = this.himinn.getObjectByName("stars"); this.aurora = this.himinn.getObjectByName("aurora");
    this.room = buildHerbergi(ROOM_OPTS);
    this.room.position.set(...inRoom([0, 0, 0])); this.room.rotation.y = ROOM_YAW;
    this.root.add(this.room);
    this.view = this.room.getObjectByName("view")!;
    // (the set's own red húfa on the hook by the door: in this chapter the hat is in her hand, or on her head)
    // (found by its own colour, not by asking kmat's cache for its key: an empty factory there would make it if missing)
    const hufa = new THREE.Color("#c8402f").getHex();
    this.room.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.MeshLambertMaterial).color?.getHex() === hufa) m.visible = false; });
    this.handlePerDraw();
    this.cards = new Cards(this.root);
  }

  /** the spark's blue on the door's handle and its lever, per draw: their metal is page-wide (kmat), so each of this
   *  World's two meshes lights it just before its own draw and puts it back just after (the other World never sees it) */
  private handlePerDraw() {
    const handle = this.room.getObjectByName("handle") as THREE.Mesh;
    // (the handle and its lever on a metal of this chapter's own: the set's metal is also the radiator's pipe, and a
    // World's draws of one material all share the uniforms the first of them uploaded (three sorts them together), so
    // an unhooked pipe would carry or swallow the spark's light; Task 5.1 review 1, I1. Not a clone: Material.copy
    // drops the two-tone's onBeforeCompile)
    const metal = kmat(key("05", "handleMetal"), () => ({ color: (handle.material as THREE.MeshLambertMaterial).color.clone() }));
    for (const mesh of [handle, ...(handle.children as THREE.Mesh[])]) {
      mesh.material = metal;
      const keep = { c: new THREE.Color(), i: 0, on: false }, before = mesh.onBeforeRender, after = mesh.onAfterRender;
      mesh.onBeforeRender = (...a) => {
        before.apply(mesh, a);
        if (this.spark <= 0.01) return;
        const m = mesh.material as THREE.MeshLambertMaterial;
        keep.c.copy(m.emissive); keep.i = m.emissiveIntensity; keep.on = true;
        m.emissive.copy(SPARK_GLOW); m.emissiveIntensity = 2.6 * this.spark;
      };
      mesh.onAfterRender = (...a) => {
        if (keep.on) { const m = mesh.material as THREE.MeshLambertMaterial; m.emissive.copy(keep.c); m.emissiveIntensity = keep.i; keep.on = false; }
        after.apply(mesh, a);
      };
    }
  }

  private shotSun(id: number, s: ShotDef) {
    let v = this.sunCache.get(id);
    if (!v) { const k = keyOf(s); v = shotSun((f) => camAt(id, f), s.a, s.b, k.az, k.el); this.sunCache.set(id, v); }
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
    // (by the lamp's light the room's window keeps its painted view of the winter town: the real one would take the
    // lamp's warm key; in the dark and under the aurora the window looks out on himinn itself)
    const painted = inside && s.light === "evening";
    this.view.visible = painted; this.himinn.visible = !painted;
    setHerbergi(this.room, LAMPS[st.lamps]);
    setHiminn(this.himinn, { t: f / FPS, aurora: st.aurora, windows: WINDOW_GLOW.kvold });
    if (this.aurora) this.aurora.visible = st.aurora > 0;
    if (this.stars) this.stars.position.copy(cam.position);
    this.spark = st.spark;
    // ---- light rig ----
    const sunDir = this.shotSun(id, s);
    lightRig(L, this.hemi, this.sun);
    const R = inside ? (dist < 0.8 ? 1.6 : 4) : w === "glugginn" ? 6 : w === "gardur" ? 16 : w === "thok" ? 160 : 1500;
    aimSun(this.sun, L, focus, sunDir, R);
    applyLook(L, K, { sky: this.skyMat, fog: this.fog, fogRange: FOG[w], scene, ...(FAR_INK[w] ? { ink: FAR_INK[w] } : {}) });
    this.sky.position.copy(cam.position);
    scene.fog = this.fog; scene.background = null;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const info: CamInfo = { pos: cam.position, right, sun: sunDir };
    this.cards.render(stage(s, id, f, info, up, CONTACT[s.light] ?? CONTACT.night, focus, cam.fov), cam, L.actorShadow);
    return focus;
  }
}
