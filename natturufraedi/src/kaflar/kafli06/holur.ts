// Kafli 6's wells on Hellisheiði: the injection well HN-02 (buildBorhola: its gravel pad, the concrete cellar, the
// wellhead's stack of flanges and valves with their red and yellow handwheels, the blue water line and the yellow gas
// line to the white injection hut), the monitoring well HN-04 (buildMaeli: its pad, the steel casing, the control box on
// its post with its gauge (the needle turns per World) and its red lamp (lit per draw: its material is page-wide), the
// cable reel, the long pump with its white crystal crust on the crane's cable, the hook), the small truck crane parked
// beside it with its boom's tip over the well (buildCrane), and today's domed well houses (buildDomes). Every pad and
// part stands in the world's frame (geo.ts); the summer pads are bare gravel, the winter ones (2012) snow-dusted.
import * as THREE from "three";
import { Batch, box, roundBox, V, rp } from "../../shared/kit/batch";
import { hh, vnoise } from "../../shared/math";
import { BORHOLA, MAELIHOLA, PAD, CASING_TOP, CRANE, PUMP, BOX, DOMES, pumpAt, type V3 } from "./geo";
import { padTex, corrugTex, boxDoorTex, gaugeTex, needleAngle, crustTex } from "./paint";
import { mat, type Season } from "./heidi";

/** a gravel pad: a disc of gravel just over the levelled ground */
const pad = (at: V3, snow: boolean) => {
  const m = new THREE.Mesh(new THREE.CircleGeometry(PAD.r + 1.5, 64).rotateX(-Math.PI / 2), mat(snow ? "padW" : "padS", () => ({ map: rp(padTex(snow)) })));
  const uv = m.geometry.attributes.uv as THREE.BufferAttribute, p = m.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { // its rim ragged where the gravel thins into the moss
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), k = r > 0.5 ? 1 + (0.09 * vnoise(at[0] + x * 3, at[2] + z * 3, 1 / 4) - 0.05) * (r / (PAD.r + 1.5)) : 1;
    p.setXYZ(i, at[0] + x * k, at[1] + 0.03, at[2] + z * k); uv.setXY(i, (at[0] + x * k) / 6, (at[2] + z * k) / 6);
  }
  m.name = "pad"; m.receiveShadow = true;
  return m;
};

/** the injection wellhead's parts (world frame at `at`, the cellar's rim at the pad): its concrete cellar, the casing
 *  flange, the master valve with its red handwheel, the cross with its two side arms and their yellow wheels, the cap
 *  and its pressure gauge (shared by the cut's surface, sneid.ts) */
export const wellhead = (b: Batch, at: V3) => {
  const [x, y, z] = at, M = (o: THREE.BufferGeometry) => o.translate(x, y, z);
  const steel = mat("wellSteel", () => ({ color: "#7d8a98" })), red = mat("wheelRed", () => ({ color: "#d9453c" })), yel = mat("wheelYellow", () => ({ color: "#e9b949" }));
  const conc = mat("concrete", () => ({ color: "#b5b0a8" })), dark = mat("cellarDark", () => ({ color: "#3a3640" }));
  b.add(M(box(V(-1.3, -0.05, -1.3), V(1.3, 0.18, 1.3))), conc);
  b.add(M(box(V(-1.0, 0.0, -1.0), V(1.0, 0.185, 1.0))), dark);
  b.add(M(new THREE.CylinderGeometry(0.28, 0.32, 0.5, 20).translate(0, 0.35, 0)), steel);
  for (const yy of [0.62, 1.12, 1.62]) b.add(M(new THREE.CylinderGeometry(0.4, 0.4, 0.09, 24).translate(0, yy, 0)), steel);
  b.add(M(new THREE.CylinderGeometry(0.22, 0.22, 1.5, 20).translate(0, 1.25, 0)), steel);
  b.add(M(roundBox(0.46, 0.34, 0.46, 0.06, 2).translate(0, 0.86, 0)), steel);
  b.add(M(new THREE.TorusGeometry(0.34, 0.045, 8, 28).translate(0, 0.86, 0.42)), red);
  b.add(M(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8).rotateX(Math.PI / 2).translate(0, 0.86, 0.32)), red);
  for (const s of [-1, 1]) {
    b.add(M(new THREE.CylinderGeometry(0.13, 0.13, 0.9, 16).rotateZ(Math.PI / 2).translate(s * 0.62, 1.38, 0)), steel);
    b.add(M(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 20).rotateZ(Math.PI / 2).translate(s * 1.08, 1.38, 0)), steel);
    b.add(M(new THREE.TorusGeometry(0.2, 0.035, 8, 24).rotateY(Math.PI / 2).translate(s * 1.16, 1.38, 0)), yel); // the arm's valve wheel, facing out
    b.add(M(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8).rotateZ(Math.PI / 2).translate(s * 1.1, 1.38, 0)), yel);
  }
  b.add(M(new THREE.CylinderGeometry(0.26, 0.3, 0.28, 20).translate(0, 2.12, 0)), steel);
  b.add(M(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 16).rotateX(Math.PI / 2).translate(0, 2.12, 0.29)), mat("gaugeFace", () => ({ color: "#f8f6f0" })));
};

/** the injection well HN-02 and its pad, the white injection hut and its two lines to the wellhead */
export function buildBorhola(o: { seed: number; season: Season }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), snow = o.season === "vetur", [x, y, z] = BORHOLA;
  g.name = "borhola-" + o.season;
  g.add(pad(BORHOLA, snow));
  wellhead(b, BORHOLA);
  // the injection hut (a white container) north-west of the wellhead, its door toward it, snow on its roof in winter
  const hut = new THREE.Matrix4().makeTranslation(x - 6.5, y, z - 4.5).multiply(new THREE.Matrix4().makeRotationY(0.55));
  b.add(box(V(-3, 0, -1.25), V(3, 2.6, 1.25), 2.4).applyMatrix4(hut), mat("injHut", () => ({ color: "#eceae4", map: rp(corrugTex()) })));
  b.add(box(V(-3.05, 2.6, -1.3), V(3.05, snow ? 2.82 : 2.7, 1.3)).applyMatrix4(hut), mat(snow ? "hutSnow" : "hutTop", () => ({ color: snow ? "#f6f8fa" : "#9aa2ab" })));
  b.add(box(V(0.6, 0.1, 1.25), V(1.6, 2.1, 1.3)).applyMatrix4(hut), mat("hutDoor", () => ({ color: "#3f78b8" })));
  // the lines: blue water and a thinner yellow gas line from the hut to the wellhead's arms, on low trestles
  const line = (col: string, r: number, dy: number, side: number) => {
    const a = new THREE.Vector3(2.2, 0.5 + dy, 1.0).applyMatrix4(hut), pts = [a, V(a.x + 1.5, y + 0.45 + dy, a.z + 1.2), V(x - 2.0, y + 0.45 + dy, z + side * 0.25), V(x - 1.12, y + 1.38, z + side * 0.05)];
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 8), mat("line" + col, () => ({ color: col })));
  };
  line("#2f6fb5", 0.075, 0, 1); line("#e9b949", 0.045, 0.18, -1);
  for (let i = 0; i < 3; i++) b.add(box(V(x - 4.6 + 1.2 * i, y, z - 0.2 + 0.25 * i), V(x - 4.5 + 1.2 * i, y + 0.45, z + 0.4 + 0.25 * i)), mat("trestle", () => ({ color: "#4f545c" })));
  // a few marker poles with reflectors round the pad
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.4, px = x + Math.cos(a) * (PAD.r - 0.5), pz = z + Math.sin(a) * (PAD.r - 0.5); b.add(box(V(px - 0.04, y, pz - 0.04), V(px + 0.04, y + 1.1, pz + 0.04)), mat("pole", () => ({ color: "#f2f0ea" }))); b.add(box(V(px - 0.05, y + 0.85, pz - 0.05), V(px + 0.05, y + 1.0, pz + 0.05)), mat("poleRed", () => ({ color: "#d9453c" }))); }
  b.build(g);
  return g;
}

/** the monitoring well HN-04: its pad, the casing, the control box with its gauge, needle and red lamp, the cable reel,
 *  and the pump on the crane's cable (named: pad, casing, box, gauge, needle, alarmLamp, reel, pump, hook, cable) */
export function buildMaeli(o: { seed: number; season: Season }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), snow = o.season === "vetur", [x, y, z] = MAELIHOLA;
  g.name = "maeli-" + o.season;
  g.add(pad(MAELIHOLA, snow));
  const steel = mat("wellSteel", () => ({ color: "#7d8a98" }));
  b.add(box(V(x - 0.9, y - 0.05, z - 0.9), V(x + 0.9, y + 0.15, z + 0.9)), mat("concrete", () => ({ color: "#b5b0a8" })));
  b.add(new THREE.CylinderGeometry(0.19, 0.19, CASING_TOP - y, 20, 1, true).translate(x, (CASING_TOP + y) / 2, z), steel);
  b.add(new THREE.TorusGeometry(0.21, 0.04, 8, 24).rotateX(Math.PI / 2).translate(x, CASING_TOP, z), steel);
  // the control box on its post: grey steel cabinet, its door's gauge and the red lamp on top
  const [bx, by, bz] = BOX.at, H = BOX.h;
  b.add(box(V(bx - 0.05, by, bz - 0.05), V(bx + 0.05, by + H - 0.5, bz + 0.05)), mat("support", () => ({ color: "#4f545c" })));
  b.add(box(V(bx - 0.34, by + H - 0.55, bz - 0.17), V(bx + 0.34, by + H + 0.45, bz + 0.17)), mat("boxBody", () => ({ color: "#9ea5ae" })));
  b.add(new THREE.PlaneGeometry(0.62, 0.94).translate(bx, by + H - 0.05, bz + 0.172), mat("boxDoor", () => ({ map: boxDoorTex() })));
  b.build(g);
  const gauge = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40).translate(bx, by + H + 0.18, bz + 0.185), mat("gauge", () => ({ map: gaugeTex() })));
  gauge.name = "gauge"; g.add(gauge);
  const needle = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.14).translate(0, 0.06, 0), mat("needle", () => ({ color: "#c62828" })));
  needle.name = "needle"; needle.position.set(bx, by + H + 0.18, bz + 0.19); needle.rotation.z = needleAngle(1); g.add(needle);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(bx + 0.18, by + H + 0.45, bz), mat("alarmLamp", () => ({ color: "#b8322a", emissive: new THREE.Color(1.0, 0.16, 0.1), emissiveIntensity: 0 })));
  lamp.name = "alarmLamp"; g.add(lamp);
  // the power cable from the box along the pad to the casing
  const cb = new Batch();
  cb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(bx, by + H - 0.6, bz), V(bx - 0.6, y + 0.06, bz + 0.3), V(x + 0.6, y + 0.06, z - 0.2), V(x + 0.18, CASING_TOP - 0.1, z)]), 24, 0.025, 6), mat("cableBlack", () => ({ color: "#26232a" })));
  cb.build(g);
  // the cable reel: a drum on its stand behind the well (the long cable winds onto it as the pump comes up)
  const reel = new THREE.Group(); reel.name = "reel"; reel.position.set(x + 3.2, y + 0.75, z + 1.6); reel.rotation.y = -0.4;
  const rb = new Batch();
  rb.add(new THREE.CylinderGeometry(0.42, 0.42, 0.7, 24).rotateX(Math.PI / 2), mat("reelCable", () => ({ color: "#26232a" })));
  for (const s of [-0.37, 0.37]) rb.add(new THREE.CylinderGeometry(0.7, 0.7, 0.05, 28).rotateX(Math.PI / 2).translate(0, 0, s), mat("reelFlange", () => ({ color: "#e9b949" })));
  rb.build(reel); g.add(reel);
  const stand = new Batch();
  for (const s of [-0.45, 0.45]) stand.add(box(V(-0.06, -0.75, s - 0.04), V(0.06, 0.05, s + 0.04)), mat("support", () => ({ color: "#4f545c" })));
  const st = new THREE.Group(); st.position.copy(reel.position); st.rotation.y = reel.rotation.y; stand.build(st); g.add(st);
  // the pump (its own group: origin at its top) under the hook, and the crane's cable down to it
  g.add(buildPump(o.seed));
  const hook = new THREE.Group(), hb = new Batch(); hook.name = "hook";
  hb.add(roundBox(0.2, 0.26, 0.12, 0.04, 2).translate(0, 0.13, 0), mat("hookBlock", () => ({ color: "#e9b949" })));
  hb.add(new THREE.TorusGeometry(0.06, 0.018, 6, 16, Math.PI * 1.4).rotateZ(Math.PI * 0.8).translate(0, -0.04, 0), steel);
  hb.build(hook); g.add(hook);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6).translate(0, 0.5, 0), mat("cableBlack", () => ({ color: "#26232a" })));
  cable.name = "cable"; g.add(cable);
  setMaeli(g, { haul: 0, needle: 1, alarm: 0 });
  return g;
}

/** the long submersible pump (origin at its top): the steel coupling and motor housing at its ends, its middle under a
 *  lumpy white crystal crust; its power cable taped along it */
const buildPump = (seed: number) => {
  const p = new THREE.Group(), b = new Batch(), L = PUMP.len, R = PUMP.r; p.name = "pump";
  const steel = mat("pumpSteel", () => ({ color: "#6f7f92" }));
  b.add(new THREE.CylinderGeometry(R * 0.7, R, 0.16, 18).translate(0, -0.08, 0), steel);
  b.add(new THREE.CylinderGeometry(R, R, 0.22, 18).translate(0, -L + 0.11, 0), steel);
  b.add(new THREE.CylinderGeometry(R * 0.5, R * 0.6, 0.08, 14).translate(0, -L - 0.03, 0), steel);
  // the crust: a lumpy shell over the middle, its radius jittered per vertex (seeded), then white crystal knobs
  const crust = new THREE.CylinderGeometry(R + 0.04, R + 0.04, L - 0.34, 28, 14, true).translate(0, -L / 2 - 0.02, 0);
  const pos = crust.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const a = Math.atan2(v.z, v.x), k = 1 + 0.22 * (hh(Math.round(a * 30) * 97 + Math.round(v.y * 40), seed) - 0.5); pos.setXYZ(i, v.x * k, v.y, v.z * k); }
  crust.computeVertexNormals();
  const cm = mat("crust", () => ({ map: rp(crustTex()), color: "#ffffff" }));
  b.add(crust, cm);
  for (let i = 0; i < 46; i++) { const a = hh(i, 61) * Math.PI * 2, yy = -0.2 - (L - 0.45) * hh(i, 62), r = 0.025 + 0.03 * hh(i, 63); b.add(new THREE.OctahedronGeometry(r, 0).scale(1, 1.6, 1).rotateZ(0.6 * (hh(i, 64) - 0.5)).translate(Math.cos(a) * (R + 0.05), yy, Math.sin(a) * (R + 0.05)), cm); }
  // (its taped cable has its own material: the pump's materials are darkened per draw, so no unhooked mesh may share one)
  b.add(new THREE.CylinderGeometry(0.02, 0.02, L, 6).translate(R + 0.06, -L / 2, 0), mat("pumpCable", () => ({ color: "#26232a" })));
  b.build(p);
  return p;
};

/** the monitoring well's state for this World's frame: the pump hauled up (0..1), the gauge (1 normal .. 0 dropped),
 *  the red lamp (0 off .. 1 on; read per draw) */
export function setMaeli(g: THREE.Object3D, s: { haul: number; needle: number; alarm: number; shade?: number }) {
  const p = pumpAt(s.haul), [x, , z] = MAELIHOLA;
  const pump = g.getObjectByName("pump")!, hook = g.getObjectByName("hook")!, cable = g.getObjectByName("cable")!, needle = g.getObjectByName("needle")!;
  pump.position.set(x, p.top, z); pump.visible = s.haul > 0.02;
  hook.position.set(x, p.top + 0.04, z); hook.visible = pump.visible;
  const top = p.top + 0.3; cable.position.set(x, top, z); cable.scale.set(1, Math.max(0.01, CRANE.tip[1] - top), 1); cable.visible = pump.visible;
  needle.rotation.z = needleAngle(s.needle);
  g.getObjectByName("reel")!.rotation.z = -s.haul * 9;
  g.userData.alarm = s.alarm; g.userData.shade = s.shade ?? 0;
}
/** what the monitoring well changes per frame on page-wide materials, set per draw from its own state: the red lamp's
 *  glow, and the pump darkened as it hangs in shadow (row 8); each is set just before its mesh draws and put back just
 *  after, so another World's lamp or pump never sees it */
export function maeliPerDraw(g: THREE.Object3D) {
  const lamp = g.getObjectByName("alarmLamp") as THREE.Mesh, keep = { i: 0 };
  lamp.onBeforeRender = () => { const m = lamp.material as THREE.MeshLambertMaterial; keep.i = m.emissiveIntensity; m.emissiveIntensity = 3.2 * (g.userData.alarm ?? 0); };
  lamp.onAfterRender = () => { (lamp.material as THREE.MeshLambertMaterial).emissiveIntensity = keep.i; };
  g.getObjectByName("pump")!.traverse((o) => {
    const mesh = o as THREE.Mesh, was = new THREE.Color(), on = { v: false };
    if (!mesh.isMesh) return;
    mesh.onBeforeRender = () => { const k = g.userData.shade ?? 0; if (k <= 0) return; const m = mesh.material as THREE.MeshLambertMaterial; was.copy(m.color); m.color.multiplyScalar(1 - 0.62 * k); on.v = true; };
    mesh.onAfterRender = () => { if (on.v) { (mesh.material as THREE.MeshLambertMaterial).color.copy(was); on.v = false; } };
  });
}

/** the small truck crane parked on the monitoring well's pad: a yellow truck with its outriggers down, the telescopic
 *  boom from its bed to the tip over the well, the winch drum at the boom's foot */
export function buildCrane(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(); g.name = "crane";
  void o.seed;
  const [cx, cy, cz] = CRANE.base, m = new THREE.Matrix4().makeTranslation(cx, cy, cz).multiply(new THREE.Matrix4().makeRotationY(CRANE.yaw));
  const yellow = mat("craneYellow", () => ({ color: "#e9b949" })), dark = mat("craneDark", () => ({ color: "#3a3f48" })), glassM = mat("cabGlass", () => ({ color: "#5d7690" }));
  // the truck in its own frame: x across, z along (its rear, under the boom's foot, toward the well: +z)
  b.add(box(V(-1.1, 0.75, -3.2), V(1.1, 1.05, 2.6)).applyMatrix4(m), dark);
  b.add(box(V(-1.15, 1.05, -3.4), V(1.15, 2.75, -1.6)).applyMatrix4(m), yellow);
  b.add(box(V(-1.0, 1.9, -3.42), V(1.0, 2.6, -3.4)).applyMatrix4(m), glassM);
  for (const s of [-1, 1]) b.add(box(V(s * 1.152, 1.9, -3.1), V(s * 1.16, 2.6, -1.9)).applyMatrix4(m), glassM);
  b.add(box(V(-1.15, 1.05, -1.5), V(1.15, 1.45, 2.6)).applyMatrix4(m), yellow);
  for (const [wx, wz] of [[-1.05, -2.6], [1.05, -2.6], [-1.05, 1.0], [1.05, 1.0], [-1.05, 2.0], [1.05, 2.0]]) b.add(new THREE.CylinderGeometry(0.48, 0.48, 0.34, 18).rotateZ(Math.PI / 2).translate(wx, 0.48, wz).applyMatrix4(m), mat("tyre", () => ({ color: "#2b2a30" })));
  for (const s of [-1, 1]) for (const zz of [-1.2, 2.3]) { b.add(box(V(s * 1.15, 0.9, zz - 0.12), V(s * 2.1, 1.05, zz + 0.12)).applyMatrix4(m), yellow); b.add(box(V(s * 2.0, 0, zz - 0.2), V(s * 2.2, 1.0, zz + 0.2)).applyMatrix4(m), dark); }
  // the boom: two telescoping boxes from its foot up to the tip over the well, the winch drum at its foot
  const foot = V(...CRANE.foot), tip = V(...CRANE.tip), dir = tip.clone().sub(foot), len = dir.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
  const seg = (w: number, from: number, to: number, mm: THREE.Material) => b.add(box(V(-w / 2, from * len, -w / 2), V(w / 2, to * len, w / 2)).applyMatrix4(new THREE.Matrix4().compose(foot, q, V(1, 1, 1))), mm);
  seg(0.42, -0.06, 0.62, yellow); seg(0.32, 0.55, 1.0, yellow);
  b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.36, 16).rotateZ(Math.PI / 2).translate(tip.x, tip.y - 0.05, tip.z), dark);
  b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.5, 18).rotateZ(Math.PI / 2).applyMatrix4(new THREE.Matrix4().compose(foot.clone().add(V(0, 0.45, 0)), q, V(1, 1, 1))), dark);
  // the boom's lifting ram from the bed
  const ramA = V(...CRANE.foot).add(V(0, -0.9, 0)).lerp(V(cx, cy + 1.45, cz), 0.25), ramB = foot.clone().lerp(tip, 0.35);
  b.add(new THREE.CylinderGeometry(0.09, 0.09, ramA.distanceTo(ramB), 10).applyMatrix4(new THREE.Matrix4().compose(ramA.clone().lerp(ramB, 0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), ramB.clone().sub(ramA).normalize()), V(1, 1, 1))), mat("ram", () => ({ color: "#c9ced6" })));
  b.build(g);
  return g;
}

/** today's domed well houses: faceted silver geodesic domes on a low concrete ring, a dark door, a vent on top */
export function buildDomes(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch(); g.name = "domes";
  void o.seed;
  const silver = mat("dome2", () => ({ color: "#b6bdc6" })), conc = mat("concrete", () => ({ color: "#b5b0a8" })), door = mat("domeDoor", () => ({ color: "#3a4250" }));
  for (const [i, d] of DOMES.entries()) {
    const [x, y, z] = d.at, r = d.r;
    const shell = new THREE.IcosahedronGeometry(r, 1), p = shell.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) p.setY(k, Math.max(-0.02 * r, p.getY(k)) * 0.92);
    shell.computeVertexNormals();
    b.add(shell.translate(x, y + 0.35, z), silver);
    b.add(new THREE.CylinderGeometry(r * 1.02, r * 1.06, 0.4, 32).translate(x, y + 0.18, z), conc);
    const a = 0.6 + 1.7 * hh(i, 5), dx = Math.sin(a), dz = Math.cos(a);
    b.add(box(V(-0.55, 0, -0.08), V(0.55, 2.0, 0.08)).applyMatrix4(new THREE.Matrix4().makeTranslation(x + dx * r * 0.96, y + 0.35, z + dz * r * 0.96).multiply(new THREE.Matrix4().makeRotationY(a))), door);
    b.add(new THREE.CylinderGeometry(0.18, 0.18, 1.0, 12).translate(x, y + 0.35 + 0.92 * r + 0.3, z), mat("wellSteel", () => ({ color: "#7d8a98" })));
  }
  b.build(g);
  return g;
}
