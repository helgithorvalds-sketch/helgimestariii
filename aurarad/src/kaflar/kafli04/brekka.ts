// Kafli 4's snowy hill below Esja (brekka), a clear winter day: the slope falling toward the lens from its plateau
// (a graded polar ground, snow white in the sun with blue in its hollows and shade, its near snow a soft rippled map),
// the age signs on wooden posts along the run (17, 27, 47 and 67 ÁRA), dark spruce with snow on their boughs at the
// slope's sides and on the plateau, a few rocks and fence posts poking through, and Esja's long flat-topped ridge
// behind: snow on its lava terraces, its dark cliff bands between, blue-grey with distance. The snowball ("ball") and
// the generations' balls ("balls"), each with its track, are this World's own meshes: setBrekka rolls and grows them
// per shot. In metres in the set's own frame (x across, the slope rising toward -z).
import * as THREE from "three";
import { Batch, kmat, box, quad, V, rp, C } from "../../shared/kit/batch";
import { gradedPolarGround } from "../../shared/kit/terrain";
import { hh, sm, vnoise } from "../../shared/math";
import { NOINK } from "../../shared/look/ink";
import { akey, brekkaH, ballAt, ballR, ballTurn, signAt, AGE_SIGNS, ESJA, GENERATIONS, MANY_END, RUN, SLOPE } from "./geo";
import { snowTex, ballTex, ageSignTex } from "./paint";

const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(akey(name), make);
export type BrekkaOpts = { seed: number };
/** snow's albedo: a cool white (the key's lit multiply clips it to white; the shade keeps its blue), bluer in hollows */
const SNOW = C("#e6eefa"), SNOW_BLUE = C("#c9d9f2"), SNOW_FAR = C("#dbe5f4");
/** the track's segments down the run */
const TRACK_N = 80;
/** the track across: each vertex's offset from the centre line (in half-widths), its alpha, the centre's colour, and its
 *  half-width per unit of ball radius */
const TRACK_U = [-1, -0.45, 0, 0.45, 1] as const, TRACK_A = [0, 0.45, 0.75, 0.45, 0] as const, TRACK_K = TRACK_U.length;
const TRACK_RGB = [0.42, 0.52, 0.7] as const, TRACK_W = 0.55;
/** the contact shade under each ball: its rings' radii (per unit of ball radius), the alpha at its centre and each
 *  ring, its colour (the shadow's blue-grey, linear) and its segments round */
const CONTACT_RAD = [0.5, 0.85, 1.05, 1.25] as const, CONTACT_A = [0.95, 0.9, 0.78, 0.35, 0] as const, CONTACT_RGB = [0.3, 0.34, 0.5] as const, CONTACT_SEG = 32;

export const snowCol = (x: number, z: number, y: number, slope: number, c: THREE.Color) => {
  const v = vnoise(x, z, 1 / 40), d = Math.hypot(x, z + 60);
  c.copy(SNOW).lerp(SNOW_BLUE, 0.35 * sm(0.1, 0.8, v) + 0.4 * sm(0.15, 0.4, slope)).lerp(SNOW_FAR, sm(300, 1500, d) * 0.5);
  void y;
  return c;
};

/** Esja's colour at a height y over its base, on a face of slope `sl`: snow on the terraces, dark lava cliff bands
 *  between (steeper, at regular heights), blue-grey rock in its gullies */
const ROCK = C("#5c6a80"), ROCK_LIGHT = C("#8695ab"), ESJA_SNOW = C("#eef3fb");
const esjaCol = (x: number, y: number, sl: number, c: THREE.Color) => {
  const band = (y + 18 * vnoise(x, y, 1 / 400)) / 95, f = band - Math.floor(band), cliff = sm(0.5, 0.6, f) * (1 - sm(0.82, 0.92, f));
  const gully = sm(0.55, 0.85, Math.abs(Math.sin(x / 170 + 2.2 * vnoise(x, 0, 1 / 900))));
  c.copy(ESJA_SNOW).lerp(ROCK, Math.min(1, cliff * (0.75 + 0.5 * sm(0.2, 0.6, sl)) + 0.35 * gully * sm(80, 300, y) * (1 - sm(700, 860, y))));
  c.lerp(ROCK_LIGHT, 0.25 * sm(0, 120, -y + 120));
  return c;
};

export function buildBrekka(o: BrekkaOpts): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), s = o.seed;
  g.name = "brekka";
  // ---- the ground: the slope, the plateau, the run-out ----
  // (the polar mesh's centre sits behind the run-out, out of every lens: at its centre the rings show on the snow; 402
  // sectors, so the run down x = 0 falls between two radial lines, not along one: no seam under the ball)
  const geo = gradedPolarGround({ centre: [0, 60], rMax: 7000, step: [1.0, 0.02], na: 402, uvScale: 6, height: (x, z) => brekkaH(x, z), colour: snowCol });
  const gm = mat("snow", () => ({ vertexColors: true, map: rp(snowTex()) }));
  const ground = new THREE.Mesh(geo, gm); ground.name = "ground"; ground.receiveShadow = true; ground.matrixAutoUpdate = false; g.add(ground);
  // ---- Esja: a heightfield ridge, flat-topped with gentle notches, its face toward the hill ----
  {
    const nx = 160, nz = 36, pos: number[] = [], col: number[] = [], idx: number[] = [], c = new THREE.Color();
    const crest = (x: number) => ESJA.h * (0.9 + 0.06 * Math.sin(x / 900) + 0.04 * vnoise(x, 3, 1 / 500)) * Math.min(1, sm(ESJA.x0, ESJA.x0 + 2500, x) * 1.2, (1 - sm(ESJA.x1 - 2500, ESJA.x1, x)) * 1.2);
    const Z0 = ESJA.zFoot, Z1 = ESJA.zCrest - 1500;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = ESJA.x0 + (ESJA.x1 - ESJA.x0) * i / nx, z = Z0 + (Z1 - Z0) * j / nz, t = (z - Z0) / (ESJA.zCrest - Z0);
      const prof = t <= 1 ? Math.pow(Math.max(0, t), 1.25) : Math.max(0, 1 - (t - 1) * 0.5);
      const y = ESJA.base + crest(x) * prof + 30 * vnoise(x, z, 1 / 250) * sm(0, 0.2, t);
      pos.push(x, y, z);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b2 = a + 1, c2 = a + nx + 1, d = c2 + 1; idx.push(a, b2, c2, b2, d, c2); }
    const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); eg.setIndex(idx); eg.computeVertexNormals();
    const nrm = eg.attributes.normal as THREE.BufferAttribute;
    for (let k = 0; k < nrm.count; k++) { esjaCol(pos[k * 3], pos[k * 3 + 1] - ESJA.base, 1 - Math.abs(nrm.getY(k)), c); col.push(c.r, c.g, c.b); }
    eg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    eg.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((nx + 1) * (nz + 1) * 2), 2));
    const em = new THREE.Mesh(eg, mat("esja", () => ({ vertexColors: true }))); em.name = "esja"; em.matrixAutoUpdate = false; g.add(em);
  }
  // ---- spruce with snow on their boughs: in stands at the slope's sides and over the plateau ----
  const needle = mat("spruce", () => ({ color: "#2e4a40" })), snowCap = mat("spruceSnow", () => ({ color: "#eef3fb" })), bark = mat("bark", () => ({ color: "#5a3d2c" }));
  const tree = (x: number, z: number, h: number) => {
    const y = brekkaH(x, z) - 0.2;
    b.add(new THREE.CylinderGeometry(0.08 * h / 4, 0.12 * h / 4, h * 0.3, 6).translate(x, y + h * 0.15, z), bark);
    for (let k = 0; k < 3; k++) {
      const r = (0.34 - k * 0.09) * h, cy = y + h * (0.3 + k * 0.22), ch = h * 0.38;
      b.add(new THREE.ConeGeometry(r, ch, 9).translate(x, cy + ch / 2, z), needle);
      b.add(new THREE.ConeGeometry(r * 0.72, ch * 0.42, 9).translate(x, cy + ch * 0.82, z), snowCap);
    }
  };
  for (let k = 0; k < 90; k++) {
    const side = k % 2 ? 1 : -1, x = side * (17 + 40 * hh(k, s) ** 1.5), z = 10 - 170 * hh(k, s + 1);
    if (hh(k, s + 2) < 0.25) continue;
    tree(x, z, 3.2 + 3.5 * hh(k, s + 3));
  }
  for (let k = 0; k < 70; k++) { const x = -260 + 520 * hh(k, s + 5), z = -150 - 500 * hh(k, s + 6); if (Math.abs(x) < 30 && z > -260) continue; tree(x, z, 4 + 4 * hh(k, s + 7)); }
  // ---- a few rocks through the snow, a row of fence posts down the left side ----
  const rock = mat("rock", () => ({ color: "#7a8494" })); // a mid blue-grey, rounded and proud of the snow: darker and flatter, from row 36's high lens they read as holes
  for (let k = 0; k < 14; k++) { const x = (k % 2 ? 1 : -1) * (9 + 9 * hh(k, s + 8)), z = -10 - 115 * hh(k, s + 9); b.add(new THREE.IcosahedronGeometry(0.4 + 0.5 * hh(k, 3), 0).scale(1.2, 0.9, 1).translate(x, brekkaH(x, z) + 0.12, z), rock); }
  const post = mat("post", () => ({ color: "#6b4a35" }));
  for (let z = 6; z > SLOPE.zTop - 10; z -= 6) { const x = -11.5; b.add(new THREE.CylinderGeometry(0.06, 0.07, 1.1, 6).translate(x, brekkaH(x, z) + 0.45, z), post); }
  // ---- the age signs on their posts along the run: each its own group, its origin at its foot, so a shot can
  // spring it up out of the snow (setBrekka) ----
  AGE_SIGNS.forEach((S, i) => {
    const [x, y, z] = signAt(i), big = S.s >= 1 ? 1.5 : 1, w = 1.1 * big, h = 0.47 * big, top = y + 1.5 * big, sb = new Batch();
    const toFoot = new THREE.Matrix4().makeTranslation(-x, -y, -z);
    const m = new THREE.Matrix4().compose(V(x, top - h / 2, z + 0.06), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -0.25), V(1, 1, 1)).premultiply(toFoot);
    // the posts behind the board, turned with it
    for (const dx of [-w * 0.35, w * 0.35]) sb.add(new THREE.CylinderGeometry(0.05 * big, 0.06 * big, top - y + 0.1, 6).translate(dx, (y + top) / 2 - 0.1 - (top - h / 2), -0.04 - 0.07 * big).applyMatrix4(m), post);
    sb.add(box(V(-w / 2, -h / 2, -0.04), V(w / 2, h / 2, 0)).applyMatrix4(m), post);
    sb.add(quad(V(-w / 2, -h / 2, 0.002), V(w / 2, -h / 2, 0.002), V(w / 2, h / 2, 0.002), V(-w / 2, h / 2, 0.002)).applyMatrix4(m), mat("ageSign" + i, () => ({ map: ageSignTex(S.text) })));
    sb.add(box(V(-w / 2 - 0.02, h / 2, -0.06), V(w / 2 + 0.02, h / 2 + 0.06, 0.02)).applyMatrix4(m), mat("signSnow", () => ({ color: "#eef3fb" })));
    const sg = new THREE.Group(); sg.name = "sign" + i; sg.position.set(x, y, z); sb.build(sg); g.add(sg);
  });
  b.build(g);
  // ---- the snowballs and their tracks (this World's own) ----
  const ballM = mat("ballMat", () => ({ map: ballTex() })), trackM = mat("track", () => ({ vertexColors: true, transparent: true, depthWrite: false, map: rp(snowTex()), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const mkBall = (name: string, x: number) => {
    const sg = new THREE.SphereGeometry(1, 48, 32), p = sg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 1 + 0.035 * vnoise(v.x * 3 + v.z * 2, v.y * 3, 1); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
    sg.computeVertexNormals();
    const ball = new THREE.Mesh(sg, ballM); ball.name = name; ball.castShadow = true; ball.receiveShadow = true; ball.userData.x = x;
    // its track: a soft trough down the run behind it, TRACK_K vertices across (TRACK_U), as wide as the ball was at
    // each point: a blue-grey centre line fading out to nothing at its edges (vertex alpha), over the ground's own snow
    // texture (same uv), so the ripples run on through it. Shown down to the ball (its last row of vertices moved under
    // the ball each pose); on the NOINK layer, so the ink pass draws no lines along it
    const tp: number[] = [], ti: number[] = [], tu: number[] = [], tc: number[] = [];
    for (let i = 0; i <= TRACK_N; i++) {
      const sh = i / TRACK_N, [cx, , cz] = ballAt(sh, x), w = ballR(sh) * TRACK_W;
      TRACK_U.forEach((u, j) => { const px = cx + u * w; tp.push(px, brekkaH(px, cz) + 0.03, cz); tu.push(px / 6, cz / 6); tc.push(...TRACK_RGB, TRACK_A[j]); });
      if (i) for (let j = 0; j < TRACK_K - 1; j++) { const a = (i - 1) * TRACK_K + j, c = a + TRACK_K; ti.push(a, c, a + 1, a + 1, c, c + 1); }
    }
    const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute("uv", new THREE.Float32BufferAttribute(tu, 2));
    tg.setAttribute("color", new THREE.Float32BufferAttribute(tc, 4)); tg.setIndex(ti); tg.computeVertexNormals();
    const track = new THREE.Mesh(tg, trackM); track.name = name + "Track"; track.receiveShadow = true; track.userData.base = Float32Array.from(tp); track.layers.set(NOINK);
    // its contact shade: a soft blue-grey disc on the snow under it (CONTACT_RAD rings out to 1.25 r, darkest at the
    // foot, gone at the rim), laid onto the slope each pose, so its foot reads as grounded in its shadow (NOINK, unlit)
    const cp: number[] = [0, 0, 0], cc: number[] = [...CONTACT_RGB, CONTACT_A[0]], ci: number[] = [];
    CONTACT_RAD.forEach((rr, k) => { for (let j = 0; j < CONTACT_SEG; j++) { const a = (j / CONTACT_SEG) * Math.PI * 2; cp.push(Math.cos(a) * rr, 0, Math.sin(a) * rr); cc.push(...CONTACT_RGB, CONTACT_A[k + 1]); } });
    for (let j = 0; j < CONTACT_SEG; j++) { const j1 = (j + 1) % CONTACT_SEG; ci.push(0, 1 + j1, 1 + j); }
    for (let k = 0; k < CONTACT_RAD.length - 1; k++) for (let j = 0; j < CONTACT_SEG; j++) {
      const j1 = (j + 1) % CONTACT_SEG, a = 1 + k * CONTACT_SEG + j, b = 1 + k * CONTACT_SEG + j1, c = a + CONTACT_SEG, d = b + CONTACT_SEG; ci.push(a, b, c, b, d, c);
    }
    const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.Float32BufferAttribute(cp, 3)); cg.setAttribute("color", new THREE.Float32BufferAttribute(cc, 4)); cg.setIndex(ci);
    const contact = new THREE.Mesh(cg, contactM); contact.name = name + "Contact"; contact.userData.base = Float32Array.from(cp); contact.layers.set(NOINK); contact.renderOrder = 1; contact.frustumCulled = false;
    ball.userData.contact = contact;
    return [ball, track, contact] as const;
  };
  const contactM = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false });
  const [ball, track, contact] = mkBall("ball", 0); g.add(ball, track, contact);
  const many = new THREE.Group(); many.name = "balls";
  GENERATIONS.forEach((G, i) => { const [bl, tr, co] = mkBall("gen" + i, G.x); many.add(bl, tr, co); });
  g.add(many);
  setBrekka(g, 0, false);
  return g;
}

/** pose a ball and its track at run share s */
const poseBall = (ball: THREE.Object3D, track: THREE.Mesh, s: number) => {
  const p = ballAt(s, ball.userData.x as number), r = ballR(s);
  ball.position.set(...p); ball.scale.setScalar(r); ball.rotation.set(ballTurn(s), 0, 0);
  // the strip runs whole segments down to the last before the ball, then one more that ends right under it
  const n = Math.min(TRACK_N - 1, Math.floor(s * TRACK_N)), pos = track.geometry.attributes.position as THREE.BufferAttribute, base = track.userData.base as Float32Array;
  (pos.array as Float32Array).set(base);
  const x = ball.userData.x as number, w = r * TRACK_W;
  TRACK_U.forEach((u, j) => { const px = x + u * w; pos.setXYZ((n + 1) * TRACK_K + j, px, brekkaH(px, p[2]) + 0.03, p[2]); });
  pos.needsUpdate = true;
  track.geometry.setDrawRange(0, (n + 1) * (TRACK_K - 1) * 6); track.visible = s > 0.002;
  // the contact shade laid on the snow under the ball, out to 1.25 r (the snow just in front of the ball's silhouette lies
  // 0.7-0.85 r out from its foot, for the lenses' 10-20 degrees down)
  const contact = ball.userData.contact as THREE.Mesh, cpos = contact.geometry.attributes.position as THREE.BufferAttribute, cb = contact.userData.base as Float32Array;
  for (let k = 0; k < cpos.count; k++) { const px = p[0] + cb[k * 3] * r, pz = p[2] + cb[k * 3 + 2] * r; cpos.setXYZ(k, px, brekkaH(px, pz) + 0.02, pz); }
  cpos.needsUpdate = true; contact.geometry.computeBoundingSphere();
};
/** the snowball at run share `run` (0 at the top .. 1 at the bottom); the generations' balls shown when `many`; each
 *  age sign up out of the snow by its share of `signs` (default all up) */
export function setBrekka(g: THREE.Object3D, run: number, many: boolean, signs: readonly number[] = AGE_SIGNS.map(() => 1)) {
  AGE_SIGNS.forEach((_, i) => { const o = g.getObjectByName("sign" + i)!, k = signs[i] ?? 1; o.visible = k > 0.01; o.scale.set(Math.max(0.01, Math.min(1, k)), Math.max(0.01, k), Math.max(0.01, Math.min(1, k))); });
  poseBall(g.getObjectByName("ball")!, g.getObjectByName("ballTrack") as THREE.Mesh, run);
  const m = g.getObjectByName("balls")!;
  m.visible = many;
  // every generation rolls with the main ball, each the same way short of where it comes to rest (GENERATIONS' s at
  // MANY_END)
  if (many) GENERATIONS.forEach((G, i) => poseBall(m.getObjectByName("gen" + i)!, m.getObjectByName("gen" + i + "Track") as THREE.Mesh, G.s - (MANY_END - run)));
}
export { RUN };
