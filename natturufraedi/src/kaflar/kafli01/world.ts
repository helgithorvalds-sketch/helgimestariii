// Heimaey as one three.js scene: sky (stars and moon at night), the sea, the island with the town of bárujárnshús, the
// harbour and its boats, Heimaklettur, Helgafell, Eldfell (1973 cone or today's), the fissure, the lava lobe, Amma's
// living room, and the two small sets (her window in 1973, the boat's hold), plus the yellow new-land outline and the
// 100 m gap ruler. update(id, f, cam, scene) poses everything for shot `id` at frame f (the Geysir World contract): which
// era and props are visible, the light rig (camera-relative sun / moon, or the orange key from the fire in the
// eruption), the two-tone and card uniforms, then the cast and effect cards.
import * as THREE from "three";
import { V, kmat } from "../../shared/kit/batch";
import { setWindowGlow } from "../../shared/kit/houses";
import { Fleet } from "../../shared/kit/boats";
import { cloudHD } from "../../shared/look/paint";
import { LIGHTS, LOOK, Light, LightPreset } from "../../shared/look/lights";
import { TONE, CHAR, untone } from "../../shared/look/shade";
import { CARD_K } from "../../shared/look/cardshade";
import { NOINK } from "../../shared/look/ink";
import { Cards, CamInfo } from "../../shared/cast/cards";
import { FPS, SHOTS, ShotDef, camAt, stateAt, LAND_Y, ELDFELL, FISSURE, LAVA_STOP, V3, lavaLobe, clamp01, boatsFor, CALM_BASIN } from "./story";
import { buildIsland, buildTown, buildHarbour, buildMountains, buildEldfell1973, buildEldfellToday, buildFissure, buildStofa, buildSea,
  LavaLobe, lavaMat, lavaTodayMat, GROUND_MAPS, COOL_SPOTS, WALL_GLOW } from "./build";
import { stage, poseFleet, N_BOATS, crewFor, hosePaths } from "./cast";
import { buildWindow } from "./window";
import { buildHold, setHold, HoldSet } from "./hold";
import { NewLand, GapRuler } from "./newland";

/** the sea's on-screen colour per light */
const SEA: Record<Light, string> = { day: "#3a78b4", golden: "#3d5f8c", night: "#1b2d58", eruption: "#1f2550" };
/** fog distances per light (the island is ~1.5 km across) */
const FOG: Record<Light, [number, number]> = { day: [180, 2200], golden: [150, 1700], night: [220, 1500], eruption: [240, 1700] };
/** linear multiply colour of the contact blobs per light */
const CONTACT: Record<Light, [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.35, 0.38, 0.55], eruption: [0.34, 0.33, 0.5] };
/** the storm (row 29): overcast sky stops, fog, sea, cloud palette, and a flat grey light */
const STORM = { sky: ["#9aa2ac", "#8a939e", "#76808e", "#636d7c", "#535c6b"], fog: "#8f979f", fogNear: 90, fogFar: 1100, sea: "#3e5260",
  cloud: { lit: "#b4bac2", mid: "#8e96a2", shade: "#69717e" }, lit: [1.12, 1.14, 1.2] as const, shade: [0.5, 0.53, 0.62] as const };
const lerp3 = (a: readonly number[], b: readonly number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number];

export class World {
  root = new THREE.Group();
  private island = new THREE.Group();
  private era1973 = new THREE.Group();
  private ash = new THREE.Group();
  private stofa: THREE.Group; private win: THREE.Group; private hold: HoldSet;
  /** row 22: the pump ship's hoses, continuous grey canvas tubes (rebuilt when the lava or the ship moves) */
  private hoses = new THREE.Group(); private hoseKey = "";
  private lavaLook = { wallGlow: 0.7, emissive: 1, spots: Array.from({ length: 6 }, () => new THREE.Vector4()) };
  private newLand: NewLand; private gapRuler: GapRuler; private stormClouds: THREE.Texture[] | null = null; private calm: THREE.Mesh;
  private ground: THREE.Mesh;
  private sea: THREE.Mesh;
  private eld73: THREE.Group; private eldNow: THREE.Mesh; private fissureG: THREE.Group;
  private lava: LavaLobe;
  // boat 3 (the hofn close-up) gets a teal hull: it stays teal under the eruption's blue shade
  private fleet = new Fleet(N_BOATS, ["#2f5d8f", "#3f7a4e", "#f2eee4", "#2f8a86", "#b8402e", "#2a2a30"]);
  private cards: Cards;
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private stars: THREE.Points;
  private fog = new THREE.Fog("#bccbec", 150, 2000);
  private clouds: THREE.Mesh[] = [];
  private cloudMaps = new Map<Light, THREE.Texture[]>();
  private sunCache = new Map<number, THREE.Vector3>();

  constructor() {
    const R = this.root;
    // ---- sky (5 stops by elevation), stars ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(3500, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    const sp: number[] = [];
    for (let i = 0; i < 900; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.678;
      const az = (a - Math.floor(a)) * Math.PI * 2, el = Math.asin(0.12 + 0.88 * (b - Math.floor(b)));
      sp.push(Math.cos(el) * Math.cos(az) * 3000, Math.sin(el) * 3000, Math.cos(el) * Math.sin(az) * 3000);
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: new THREE.Color(1.1, 1.1, 1.25), size: 2.2, sizeAttenuation: false, fog: false, depthWrite: false }));
    this.stars.frustumCulled = false; this.stars.layers.set(NOINK); this.stars.renderOrder = -0.5;
    R.add(this.stars);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.4, d = 2400 + (i % 3) * 200;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, color: new THREE.Color(1.1, 1.1, 1.1) }));
      const w = 520 + (i % 4) * 120;
      m.position.set(200 + Math.cos(a) * d, 380 + (i % 4) * 110, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }
    // ---- the island (everything outdoors) ----
    this.sea = buildSea(this.island);
    this.ground = buildIsland(this.island);
    buildTown(this.island, this.ash);
    buildHarbour(this.island);
    buildMountains(this.island);
    this.eldNow = buildEldfellToday(this.island);
    this.eld73 = buildEldfell1973(this.era1973);
    this.fissureG = buildFissure(this.era1973);
    this.lava = new LavaLobe(this.island);
    // the lava material and its uniforms are shared by every World on the page; during a crossfade two Worlds render in
    // one frame, so each writes its own values just before its own lava mesh draws (per layer, never "last one wins")
    this.lava.mesh.onBeforeRender = () => {
      const m = this.lava.mesh.material as THREE.MeshLambertMaterial;
      WALL_GLOW.value = this.lavaLook.wallGlow; m.emissiveIntensity = this.lavaLook.emissive;
      COOL_SPOTS.value.forEach((v, i) => v.copy(this.lavaLook.spots[i]));
      // three re-uploads a material's uniforms whenever the material changes between draws, which it always does here
      // (this mesh is the only one with the lava material), so these values are the ones this draw uses
    };
    this.island.add(this.era1973, this.ash, this.fleet.group);
    R.add(this.island);
    this.island.add(this.hoses);
    this.newLand = new NewLand(this.island);
    // the storm's calm harbour: smooth, lighter water inside the basin, between the quay, the west breakwater and the
    // lava tongue (row 29)
    const basin = new THREE.Shape(CALM_BASIN.map(([x, z]) => new THREE.Vector2(x, z)));
    const bg = new THREE.ShapeGeometry(basin); bg.rotateX(Math.PI / 2); bg.translate(0, 0.05, 0);
    this.calm = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: "#8fa6b2", side: THREE.DoubleSide }));
    this.calm.visible = false; this.island.add(this.calm);
    this.gapRuler = new GapRuler(this.island);
    this.stofa = buildStofa(R);
    this.win = buildWindow(R);
    this.hold = buildHold(R);
    this.cards = new Cards(R);
  }

  private cloudsFor(l: Light) {
    let m = this.cloudMaps.get(l);
    if (!m) { m = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK[l].cloud)); this.cloudMaps.set(l, m); }
    return m;
  }
  /** day / golden / night: the key is camera-relative and frozen per shot (as in the Geysir short) */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  /** eruption: the key comes from the fire (Eldfell's vent once the cone stands, else the fissure point level with the
   *  look target), raised to the fountains' middle */
  private fireDir(focus: THREE.Vector3, cone: number, fis: number, from?: V3) {
    if (from) return V(...from).sub(focus).normalize();
    const z = cone > 0.3 ? ELDFELL[2] : Math.max(FISSURE.z0, Math.min(FISSURE.z1, focus.z));
    const src = V(FISSURE.x, LAND_Y + Math.max(60, fis * 1.2) + (cone > 0.3 ? 60 : 0), z);
    return src.sub(focus).normalize();
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light], st = stateAt(id, f);
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = s.scene === "stofa" || s.set ? 0.1 : 0.5; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- what is on stage ----
    const indoors = s.scene === "stofa" || s.set === "hold", set = !!s.set;
    this.island.visible = !indoors && !set; this.stofa.visible = s.scene === "stofa" && !set;
    this.win.visible = s.set === "window"; this.hold.group.visible = s.set === "hold";
    if (s.set === "hold") setHold(this.hold, t);
    this.newLand.set(st.outline); this.gapRuler.set(st.gap);
    this.era1973.visible = !st.today;
    this.fissureG.visible = !st.today && st.open;
    this.eld73.visible = !st.today && st.cone > 0.01;
    this.eld73.scale.set(0.4 + 0.6 * st.cone, 0.15 + 0.85 * st.cone, 0.4 + 0.6 * st.cone);
    this.eldNow.visible = st.today;
    this.ash.visible = !st.today && st.ash > 0.05;
    const gm = this.ground.material as THREE.MeshLambertMaterial, gmap = !st.today && st.ash > 0.5 ? GROUND_MAPS.ash() : GROUND_MAPS.grass();
    if (gm.map !== gmap) { gm.map = gmap; gm.needsUpdate = true; }
    const lit = s.light === "night" || s.light === "eruption";
    setWindowGlow(lit ? s.windows ?? 1.6 : 0);
    if (st.D !== null) {
      this.lava.set(st.D); this.lava.mesh.visible = true; this.lava.mesh.material = lavaMat();
      this.lavaLook.emissive = 1 - 0.8 * st.cool; this.lavaLook.wallGlow = st.wallGlow;
      // where the hoses hit, the crust cools to grey-black (storknun): the hose crew's impact points, ~5 m across.
      // Rows 24-26: the hosed front itself has cooled into a dark wall, a band ~40 m deep along the front arc
      if (st.front > 0) {
        const { ax, az, len, half } = lavaLobe(st.D), px = -az, pz = ax;
        this.lavaLook.spots.forEach((v, i) => { const w = (i / 5) * 1.7 - 0.85, sl = len - 45 * w * w - 6; v.set(ELDFELL[0] + ax * sl + px * w * half, LAND_Y + 8, ELDFELL[2] + az * sl + pz * w * half, 46 * st.front); });
      } else {
        const crew = s.scene === "slongur" ? crewFor(s.row ?? 0, st.D) : [], hits = crew.filter((_, i) => crew.length <= 6 || i % Math.ceil(crew.length / 6) === 0).map((m) => m.hit);
        this.lavaLook.spots.forEach((v, i) => (hits[i] ? v.set(hits[i][0], hits[i][1], hits[i][2], 8) : v.set(0, 0, 0, 0)));
      }
    } else if (s.scene === "idag") {
      this.lava.set(LAVA_STOP); this.lava.mesh.visible = true; this.lava.mesh.material = lavaTodayMat();
    } else this.lava.mesh.visible = false;
    const boats = boatsFor(s, f); // one pose per frame for the hulls, their crews and their wakes
    poseFleet(this.fleet, boats, t);
    this.hoses.visible = s.row === 22 && st.D !== null;
    if (this.hoses.visible && st.D !== null) {
      const key = `${st.D.toFixed(2)}|${boats[0].x.toFixed(2)}|${boats[0].z.toFixed(2)}`;
      if (key !== this.hoseKey) {
        this.hoseKey = key;
        for (const m of this.hoses.children) (m as THREE.Mesh).geometry.dispose();
        this.hoses.clear();
        const mat = kmat("k1:hoseTube2", () => ({ color: "#6f7a80" })); // cool grey canvas: still grey (not tan) under the golden key
        for (const pts of hosePaths(boats[0], crewFor(22, st.D), st.D)) {
          const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.24, 8, false), mat);
          tube.castShadow = true; tube.receiveShadow = true;
          this.hoses.add(tube);
        }
      }
    }
    // ---- light rig ----
    const sunDir = s.light === "eruption" ? this.fireDir(focus, st.cone, Math.max(st.fis, 40), s.keyFrom) : this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // the eruption key rises with the fountains as the ground tears (row 5's street is dark until then); at the window
    // and in the hold it flickers (fire, oil lamp); the storm flattens the sun
    if (s.light === "eruption" && s.fissureAt !== undefined) this.sun.intensity *= 0.06 + 0.94 * clamp01(st.fis / 45);
    if (s.set) this.sun.intensity *= 0.84 + 0.1 * Math.sin(t * 11.3) * Math.sin(t * 4.1 + 1) + 0.06 * Math.sin(t * 23.7);
    this.sun.intensity *= 1 - 0.65 * st.storm; this.hemi.intensity *= 1 + 0.9 * st.storm;
    const Rr = indoors ? 7 : THREE.MathUtils.clamp(dist * 1.1 + 10, 14, 320);
    this.sun.position.copy(focus).addScaledVector(sunDir, 900); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 400; sc.far = 1500; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...lerp3(L.lit, STORM.lit, st.storm)); TONE.uShadeCol.value.set(...lerp3(L.shade, STORM.shade, st.storm)); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    CARD_K.uGain.value = L.charGain ?? 1.03;
    // ---- sky, stars, fog, sea, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => { untone(h, su["c" + i].value); if (st.storm) su["c" + i].value.lerp(untone(STORM.sky[i], new THREE.Color()), st.storm); });
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position); this.stars.position.copy(cam.position);
    this.stars.visible = lit && !indoors;
    untone(L.fog, this.fog.color); [this.fog.near, this.fog.far] = FOG[s.light];
    if (st.storm) { this.fog.color.lerp(untone(STORM.fog, new THREE.Color()), st.storm); this.fog.near = STORM.fogNear; this.fog.far = STORM.fogFar; }
    this.fog.near *= s.clear ?? 1; this.fog.far *= s.clear ?? 1;
    this.calm.visible = st.storm > 0; if (st.storm) untone("#93a9b4", (this.calm.material as THREE.MeshBasicMaterial).color);
    scene.fog = this.fog; scene.background = null;
    untone(st.storm ? STORM.sea : SEA[s.light], (this.sea.material as THREE.MeshBasicMaterial).color);
    const cm = st.storm ? (this.stormClouds ??= [0, 1, 2, 3].map((k) => cloudHD(k + 4, STORM.cloud))) : this.cloudsFor(s.light);
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      if (mat.map !== cm[i % 4]) { mat.map = cm[i % 4]; mat.needsUpdate = true; }
      m.visible = !indoors && !set && s.light !== "eruption"; // the eruption sky belongs to the ash plume
      if (st.storm) { m.position.y = 260 + (i % 4) * 60; m.scale.set(900 + (i % 4) * 160, 380, 1); } else { const w = 520 + (i % 4) * 120; m.position.y = 380 + (i % 4) * 110; m.scale.set(w, w / 2, 1); }
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const info: CamInfo = { pos: cam.position, right, sun: sunDir };
    const st2 = stage(s, id, f, info, up, CONTACT[s.light], boats, cam.fov);
    this.cards.render(st2, cam, L.actorShadow);
    return focus;
  }
}
