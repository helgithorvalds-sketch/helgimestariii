// Kafli 4's set `laugar`: Þvottalaugar in Laugardalur in 1930 (rows 3 and 4), on its own fine patch of the 1930 land:
// the hot pool in its ring of stones, the hot stream running from it through the meadow (cast.ts lays the steam on
// them), wooden wash tubs on the bank with laundry in them, washboards, lines of washing on poles, the small dark
// washhouse (the shared house kit), and the trench where the pipe to the school is being laid: its spoil, concrete
// conduit sections, a wheelbarrow, shovels. In metres in a frame centred on the pool (x east, z south), set at LAUGAR.
import * as THREE from "three";
import { Batch, box, roundBox, V, rp, C } from "../../shared/kit/batch";
import { barujarnshus } from "../../shared/kit/houses";
import { withMacro, DAYLIGHT_FADE } from "../../shared/look/macro";
import { hh, sm, vnoise } from "../../shared/math";
import { LAUGAR, POOL, streamAt, TRENCH, TUBS, laugarH, streamWaterY, POOL_WATER_Y, LAUGAR_HALF as HALF } from "./geo";
import { meadowMacro, grassNearTex } from "./paint";
import { mat } from "./reykjavik";

// (muted: the 1930 grade lifts the meadow's saturation; #8aa465 rendered at 0.56-0.63)
const MEAD = C("#8e9274"), LUSH = C("#707a62"), MUD = C("#7a6a56"), SPOIL = C("#5a4a3e");
export function buildLaugar(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), N = 160, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], c = new THREE.Color();
  g.name = "laugar"; g.position.set(LAUGAR[0], LAUGAR[1], LAUGAR[2]);
  for (let k = 0; k <= N; k++) for (let i = 0; i <= N; i++) {
    const x = -HALF + (2 * HALF * i) / N, z = -HALF + (2 * HALF * k) / N, y = laugarH(x, z);
    pos.push(x, y, z); uv.push(x / 4, z / 4);
    let dS = Infinity; for (let t = 0; t <= 1; t += 0.02) { const [sx, sz] = streamAt(t); dS = Math.min(dS, Math.hypot(x - sx, z - sz)); }
    c.copy(MEAD).lerp(LUSH, 0.6 * (1 - sm(1.5, 6, dS)) + 0.3 * sm(-0.2, 0.6, vnoise(x + o.seed * 40, z, 1 / 25))).lerp(MUD, 0.7 * (1 - sm(0.8, 2.2, dS)) + 0.6 * (1 - sm(POOL.r, POOL.r + 2.5, Math.hypot(x, z))));
    const [ax, az] = TRENCH.a, [bx, bz] = TRENCH.b, L = Math.hypot(bx - ax, bz - az), along = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L, across = (-(x - ax) * (bz - az) + (z - az) * (bx - ax)) / L;
    if (along > -1 && along < L + 1) c.lerp(SPOIL, 0.9 * (1 - sm(1.2, 2.8, Math.abs(across - 0.6))));
    col.push(c.r, c.g, c.b);
  }
  for (let k = 0; k < N; k++) for (let i = 0; i < N; i++) { const a = k * (N + 1) + i, bb = a + 1, cc = a + N + 1, d = cc + 1; idx.push(a, cc, bb, bb, cc, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const gm = mat("laugarGround", () => ({ vertexColors: true, map: rp(grassNearTex()) }));
  if (!gm.userData.macro) { gm.userData.macro = true; withMacro(gm, rp(meadowMacro()), "k04laugarMeadow", 300, 83, { fade: DAYLIGHT_FADE }); }
  const ground = new THREE.Mesh(geo, gm); ground.name = "ground"; ground.receiveShadow = true; g.add(ground);
  // the hot water: the pool (pale steaming blue-green) and the stream, a ribbon in its channel
  // (a grey-teal that still reads as warm water through the sepia, with darker ripple bands along it and paler rims
  // where it meets the bank: #5cc0dc rendered a plastic turquoise, (121, 201, 204) at luma 0.72)
  const water = mat("hotWater2", () => ({ color: "#ffffff", vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const HOT = C("#5e98a0"), DEEP = C("#4a7f88"), RIM = C("#b8c6c4");
  const pool = new THREE.CircleGeometry(POOL.r - 0.05, 40).rotateX(-Math.PI / 2).translate(0, POOL_WATER_Y, 0), pc: number[] = [], pp = pool.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pp.count; i++) { const k = sm(POOL.r * 0.6, POOL.r, Math.hypot(pp.getX(i), pp.getZ(i))), cc = HOT.clone().lerp(RIM, k); pc.push(cc.r, cc.g, cc.b); }
  pool.setAttribute("color", new THREE.Float32BufferAttribute(pc, 3)); b.add(pool, water);
  const sp: number[] = [], sc: number[] = [], si: number[] = [];
  for (let k = 0; k <= 100; k++) {
    const t = k / 100, [x, z] = streamAt(t), [x1, z1] = streamAt(Math.max(0, t - 0.01)), [x2, z2] = streamAt(Math.min(1, t + 0.01)), dx = x2 - x1, dz = z2 - z1, l = Math.hypot(dx, dz) || 1, w = 0.95 + 0.3 * t;
    for (const s of [-1, -0.6, 0.6, 1]) { const px = x - (dz / l) * s * w, pz = z + (dx / l) * s * w, cc = Math.abs(s) > 0.9 ? RIM : k % 4 === (s < 0 ? 0 : 2) ? DEEP : HOT; sp.push(px, streamWaterY(t), pz); sc.push(cc.r, cc.g, cc.b); }
    if (k) { const a = (k - 1) * 4; for (let e = 0; e < 3; e++) si.push(a + e, a + e + 1, a + 4 + e, a + e + 1, a + 5 + e, a + 4 + e); } // (wound to face up)
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute("color", new THREE.Float32BufferAttribute(sc, 3)); sg.setIndex(si); sg.computeVertexNormals();
  const stream = new THREE.Mesh(sg, water); stream.name = "stream"; stream.receiveShadow = true; g.add(stream);
  // the ring of stones round the pool
  const stone = mat("stone", () => ({ color: "#8a8680" }));
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = POOL.r + 0.15, s = 0.28 + 0.14 * hh(i, o.seed); if (a > 5.9 || a < 0.25) continue; b.add(new THREE.IcosahedronGeometry(s, 0).scale(1.2, 0.7, 1).rotateY(hh(i, 3) * 6).translate(Math.cos(a) * r, laugarH(Math.cos(a) * r, Math.sin(a) * r) + 0.1, Math.sin(a) * r), stone); }
  // wash tubs with their laundry, washboards leaning on them
  const wood = mat("tubWood", () => ({ color: "#9a6a42" })), hoop = mat("hoop", () => ({ color: "#3a3440" })), linen = mat("linen", () => ({ color: "#f4f0e6" }));
  for (const [x, z, r] of TUBS) {
    const y = laugarH(x, z);
    b.add(new THREE.CylinderGeometry(r, r * 0.86, 0.42, 18, 1, true).translate(x, y + 0.21, z), wood);
    b.add(new THREE.CircleGeometry(r * 0.9, 18).rotateX(-Math.PI / 2).translate(x, y + 0.3, z), mat("tubWater", () => ({ color: "#bcd8d6" })));
    for (const hy of [0.08, 0.34]) b.add(new THREE.TorusGeometry(r * (0.9 + 0.1 * hy / 0.42) + 0.01, 0.014, 6, 24).rotateX(Math.PI / 2).translate(x, y + hy, z), hoop);
    b.add(new THREE.SphereGeometry(r * 0.7, 12, 8).scale(1, 0.4, 1).translate(x + 0.05, y + 0.36, z - 0.03), linen);
    b.add(box(V(-0.18, 0, -0.02), V(0.18, 0.62, 0.02)).applyMatrix4(new THREE.Matrix4().makeTranslation(x - r - 0.08, y, z).multiply(new THREE.Matrix4().makeRotationZ(0.35))), mat("washboard", () => ({ color: "#c8a070" })));
  }
  // lines of washing on poles: sheets and shirts on two lines
  const pole = mat("pole", () => ({ color: "#6a4a32" }));
  for (const [x0, z0, x1, z1] of [[-12, 15, 6, 13], [-10, 19, 8, 17.5]] as const) {
    const ya = laugarH(x0, z0), yb = laugarH(x1, z1);
    b.add(new THREE.CylinderGeometry(0.05, 0.06, 2.1, 6).translate(x0, ya + 1.05, z0), pole); b.add(new THREE.CylinderGeometry(0.05, 0.06, 2.1, 6).translate(x1, yb + 1.05, z1), pole);
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L;
    for (let s = 1; s < L - 1; s += 1.45) {
      const t = s / L, x = x0 + ux * s, z = z0 + uz * s, top = ya + (yb - ya) * t + 1.95 - 0.35 * 4 * t * (1 - t), w = 0.9 + 0.35 * hh(s * 10, 2), hgt = 0.7 + 0.5 * hh(s * 10, 3), cc = ["#f4f0e6", "#f4f0e6", "#c9d8e8", "#e8d6c0", "#f4f0e6"][Math.floor(s) % 5];
      const sheet = new THREE.PlaneGeometry(w, hgt).translate(0, -hgt / 2, 0).rotateY(Math.atan2(-uz, ux)).rotateZ(0).translate(x + ux * w / 2, top, z + uz * w / 2);
      b.add(sheet, mat("sheet" + cc, () => ({ color: cc, side: THREE.DoubleSide })));
    }
  }
  // the washhouse: a small dark corrugated-iron house with a red roof, its door to the pool
  const house = barujarnshus({ w: 8, d: 5.5, h: 3.2, wall: "#5c5a5e", roof: "#b33a2e", seed: 77 });
  b.addGroup(house, new THREE.Matrix4().makeRotationY(-0.4).setPosition(-15, laugarH(-15, -4) - 0.2, -4), (m) => m.name !== "ash");
  // the trench's work: conduit sections along it, a wheelbarrow, shovels in the spoil
  const [ax, az] = TRENCH.a, [bx, bz] = TRENCH.b, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, yaw = Math.atan2(-uz, ux);
  const conc = mat("conduitWarm", () => ({ color: "#a8a398" })), dark = mat("conduitIn", () => ({ color: "#3a3440" }));
  for (let s = 4; s < 46; s += 2.6) {
    const inTrench = s < 22, off = inTrench ? 0 : -1.9, x = ax + ux * s - uz * off, z = az + uz * s + ux * off, y = laugarH(x, z) + (inTrench ? -0.15 : 0.02);
    const m = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(yaw + (inTrench ? 0 : 0.08 * Math.sin(s))));
    b.add(box(V(-1.15, 0, -0.32), V(1.15, 0.5, 0.32)).applyMatrix4(m), conc);
    b.add(box(V(-1.16, 0.12, -0.16), V(-1.15, 0.38, 0.16)).applyMatrix4(m), dark);
  }
  const barrow = new THREE.Matrix4().makeTranslation(-20, laugarH(-20, 13), 13).multiply(new THREE.Matrix4().makeRotationY(0.6));
  b.add(box(V(-0.5, 0.35, -0.3), V(0.5, 0.7, 0.3)).applyMatrix4(barrow), mat("barrow", () => ({ color: "#4f6a8a" })));
  b.add(new THREE.TorusGeometry(0.2, 0.05, 6, 16).translate(0.7, 0.22, 0).applyMatrix4(barrow), hoop);
  for (const [x, z, a] of [[-12, 7.8, 0.3], [-25, 12.9, -0.2]] as const) {
    const m = new THREE.Matrix4().makeTranslation(x, laugarH(x, z), z).multiply(new THREE.Matrix4().makeRotationZ(a));
    b.add(box(V(-0.02, 0.2, -0.02), V(0.02, 1.3, 0.02)).applyMatrix4(m), pole); b.add(box(V(-0.13, -0.15, -0.02), V(0.13, 0.22, 0.02)).applyMatrix4(m), mat("spade", () => ({ color: "#7a7670" })));
  }
  b.build(g);
  return g;
}
