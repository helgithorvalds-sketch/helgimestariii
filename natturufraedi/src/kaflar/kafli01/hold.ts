// Row 7: "Amma húkir sjóveik í lestinni. Dauðhrædd." The hold of a fishing boat on the night of the evacuation, a small
// set off the island (geo.HOLD): curved plank sides on ribs, deck beams, the open hatch with the fire's glow above it,
// a ladder, fish crates, nets and a coiled rope, a swinging oil lamp (the scene's key: story's keyFrom). Islanders
// huddle in the dark; young Amma sits nearest the lens, wrapped in a blanket and green in the face. The lens rocks
// with the boat (story.ts); the lamp swings with it (world.ts calls setHold).
import * as THREE from "three";
import { Batch, kmat, box, quad, slab, V } from "../../shared/kit/batch";
import { ctex } from "../../shared/look/paint";
import { bodyFront, headBlob, Expr, Outfit, Pen } from "../../shared/look/toon";
import { AMMA_UNG, SEEDS } from "../../shared/cast/recurring";
import { card, lidAt, Stage, CamInfo } from "../../shared/cast/cards";
import { HOLD, HOLD_AMMA, HOLD_LAMP } from "./geo";
import { FLOTTAFOLK } from "./folk";
import { fxGlow } from "./fx";

const rp = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** tarred plank sides: dark brown boards with seams and a few lighter worn ones */
const holdPlankTex = () => ctex("k1:holdPlanks", 256, 256, (g, r) => {
  for (let i = 0; i < 8; i++) {
    const c = 92 + r() * 34; g.fillStyle = `rgb(${c},${c * 0.7},${c * 0.5})`; g.fillRect(0, i * 32, 256, 32);
    g.fillStyle = "rgba(25,15,12,0.6)"; g.fillRect(0, i * 32, 256, 3);
    for (let k = 0; k < 4; k++) { g.fillStyle = "rgba(40,25,18,0.25)"; g.fillRect(0, i * 32 + 8 + k * 6, 256, 1); }
    g.fillStyle = "rgba(20,12,10,0.5)"; g.fillRect(((i * 97) % 200) + 20, i * 32, 3, 32);
  }
});
/** the hatch's view: night sky lit orange from below by the fire */
const hatchSkyTex = () => ctex("k1:hatchSky", 64, 64, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "#2a2f66"); gr.addColorStop(0.6, "#b0503a"); gr.addColorStop(1, "#ff9a4a");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
const crateTex = () => ctex("k1:crate", 128, 64, (g) => {
  g.fillStyle = "#a8743f"; g.fillRect(0, 0, 128, 64);
  g.fillStyle = "rgba(40,25,15,0.55)"; for (let y = 0; y < 64; y += 21) g.fillRect(0, y, 128, 3);
  g.fillRect(0, 0, 4, 64); g.fillRect(124, 0, 4, 64);
});

/** the hull's cross-section, one side (x >= 0), deck to keel: [x, y] */
const PROF: [number, number][] = [[2.05, 2.3], [2.0, 1.6], [1.82, 0.9], [1.45, 0.35], [0.9, 0.06]];
const Z0 = -3.4, Z1 = 3.4, DECK = 2.3;
/** a quad facing toward `inward` (flips the winding when needed) */
const faceQuad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, inward: THREE.Vector3, u = 1, v = 1) => {
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a));
  return n.dot(inward) >= 0 ? quad(a, b, c, d, u, v) : quad(b, a, d, c, u, v);
};

export type HoldSet = { group: THREE.Group; lamp: THREE.Group };
export const buildHold = (root: THREE.Object3D): HoldSet => {
  const g = new THREE.Group(), b = new Batch();
  g.position.set(...HOLD);
  const plank = kmat("k1:holdPlank", () => ({ map: rp(holdPlankTex()) })), rib = kmat("k1:holdRib", () => ({ color: "#4a3022" }));
  const L = Z1 - Z0;
  for (const s of [-1, 1]) for (let i = 0; i < PROF.length - 1; i++) {
    const [x0, y0] = PROF[i], [x1, y1] = PROF[i + 1], seg = Math.hypot(x1 - x0, y1 - y0);
    b.add(faceQuad(V(s * x0, y0, Z0), V(s * x0, y0, Z1), V(s * x1, y1, Z1), V(s * x1, y1, Z0), V(-s, 0.3, 0), L / 2, seg / 2), plank);
    for (let z = Z0 + 0.3; z < Z1; z += 0.75) { // ribs
      const phi = Math.atan2(-(s * (x1 - x0)), y1 - y0), m = new THREE.Matrix4().makeTranslation(s * (x0 + x1) / 2 - s * 0.05, (y0 + y1) / 2, z).multiply(new THREE.Matrix4().makeRotationZ(phi));
      b.add(slab(0.1, seg + 0.04, 0.13, m), rib);
    }
  }
  b.add(faceQuad(V(-0.9, 0.06, Z0), V(0.9, 0.06, Z0), V(0.9, 0.06, Z1), V(-0.9, 0.06, Z1), V(0, 1, 0), 1, L / 2), plank); // the floor
  for (const z of [Z0, Z1]) b.add(faceQuad(V(-2.1, 0, z), V(2.1, 0, z), V(2.1, DECK, z), V(-2.1, DECK, z), V(0, 0, -Math.sign(z)), 2, 1.2), plank); // bulkheads
  // the deck overhead, with the hatch (x -0.6..0.6, z -2.3..-1.1); beams across
  const dk = (x0: number, x1: number, z0: number, z1: number) => b.add(faceQuad(V(x0, DECK, z0), V(x1, DECK, z0), V(x1, DECK, z1), V(x0, DECK, z1), V(0, -1, 0), (x1 - x0) / 2, (z1 - z0) / 2), plank);
  dk(-2.1, 2.1, Z0, -2.3); dk(-2.1, 2.1, -1.1, Z1); dk(-2.1, -0.6, -2.3, -1.1); dk(0.6, 2.1, -2.3, -1.1);
  for (let z = Z0 + 0.5; z < Z1; z += 0.8) if (z < -2.35 || z > -1.05) b.add(box(V(-2.05, DECK - 0.16, z - 0.08), V(2.05, DECK, z + 0.08)), rib);
  for (const [x0, x1, z0, z1] of [[-0.68, 0.68, -2.38, -2.3], [-0.68, 0.68, -1.1, -1.02], [-0.68, -0.6, -2.38, -1.02], [0.6, 0.68, -2.38, -1.02]] as const)
    b.add(box(V(x0, DECK - 0.22, z0), V(x1, DECK + 0.3, z1)), rib); // the hatch coaming
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4).rotateX(Math.PI / 2).translate(0, DECK + 0.9, -1.7), new THREE.MeshBasicMaterial({ map: hatchSkyTex(), color: new THREE.Color(1.25, 1.1, 1.05), fog: false, side: THREE.DoubleSide }));
  g.add(sky);
  // the ladder up to the hatch
  const wood = kmat("k1:ladder", () => ({ color: "#8a5a3a" }));
  for (const x of [-0.32, 0.32]) b.add(slab(0.07, 2.7, 0.07, new THREE.Matrix4().makeTranslation(x, 1.3, -1.45).multiply(new THREE.Matrix4().makeRotationX(-0.22))), wood);
  for (let k = 0; k < 7; k++) { const y = 0.3 + k * 0.33, z = -1.45 + (1.3 - y) * Math.tan(0.22); b.add(box(V(-0.32, y - 0.03, z - 0.03), V(0.32, y + 0.03, z + 0.03)), wood); }
  // fish crates, a heap of net, a coiled rope (Amma's seat)
  const crate = kmat("k1:crate", () => ({ map: crateTex() }));
  for (const [x, y, z, w] of [[-1.45, 0.06, -0.4, 0.6], [-1.45, 0.42, -0.35, 0.6], [1.3, 0.06, 0.6, 0.6], [1.35, 0.06, -2.6, 0.6], [0.8, 0.06, -2.7, 0.6], [1.3, 0.42, -2.55, 0.6]] as const)
    b.add(box(V(x - w / 2, y, z - 0.22), V(x + w / 2, y + 0.36, z + 0.22)), crate);
  b.add(new THREE.SphereGeometry(0.7, 14, 8).scale(1, 0.45, 1.3).translate(-1.15, 0.06, 1.9), kmat("k1:net", () => ({ color: "#4f7a54" })));
  b.add(box(V(-0.3, 0.06, 0.88), V(0.3, 0.42, 1.32)), crate); // Amma's seat: a fish crate
  b.add(new THREE.TorusGeometry(0.28, 0.1, 8, 20).rotateX(Math.PI / 2).translate(-1.35, 0.16, 0.5), kmat("k1:rope", () => ({ color: "#b99a62" })));
  b.add(new THREE.TorusGeometry(0.26, 0.09, 8, 20).rotateX(Math.PI / 2).translate(-1.33, 0.31, 0.5), kmat("k1:rope", () => ({ color: "#b99a62" })));
  b.build(g);
  // the oil lamp, hanging from a beam (swings: setHold)
  const lamp = new THREE.Group(), lb = new Batch();
  lb.add(new THREE.CylinderGeometry(0.006, 0.006, 0.42, 6).translate(0, -0.21, 0), kmat("k1:lampWire", () => ({ color: "#2a2228" })));
  lb.add(new THREE.CylinderGeometry(0.08, 0.1, 0.06, 14).translate(0, -0.45, 0), kmat("k1:brass", () => ({ color: "#b8913f" })));
  lb.add(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 14).translate(0, -0.7, 0), kmat("k1:brass", () => ({ color: "#b8913f" })));
  lb.add(new THREE.CylinderGeometry(0.055, 0.075, 0.2, 14, 1, true).translate(0, -0.58, 0), kmat("k1:lampGlass", () => ({ color: "#ffe2a0", emissive: new THREE.Color(2.4, 1.5, 0.6), emissiveIntensity: 1, side: THREE.DoubleSide })));
  lb.build(lamp, false);
  lamp.position.set(HOLD_LAMP[0] - HOLD[0], DECK - 0.12, HOLD_LAMP[2] - HOLD[2]);
  g.add(lamp);
  g.visible = false;
  root.add(g);
  return { group: g, lamp };
};
/** the lamp swings with the boat's roll */
export const setHold = (h: HoldSet, t: number) => { h.lamp.rotation.set(0.05 * Math.sin(t * 1.9 + 0.6), 0, 0.16 * Math.sin(t * 1.9)); };

/** young Amma, seasick: a green face, her braids out from under a striped wool blanket pulled over her head and wrapped
 *  round her down to her shins (the húfa is off in the hold) */
const AMMA_SJOVEIK: Outfit = { ...AMMA_UNG, skin: "#cfdda4", hat: "hair", hair: "#6e4328", pompom: undefined };
const BLANKET = "#b5573e", BLANKET_D = "#8f3f2e", STRIPE = "#efe0c0";
/** the blanket's hood behind her head (drawn before her): a soft peak over the crown, falling to her shoulders */
const hoodBack = (p: Pen) => {
  const H = headBlob(SEEDS.amma, 114, 0), HH = 2 * H.b, chin = 975 - 0.2 * HH - HH, hc = chin - H.b, pts: [number, number][] = [];
  for (let i = 0; i <= 20; i++) { const a = Math.PI * (0.92 + 1.16 * (i / 20)), peak = 1 + 0.16 * Math.exp(-(((i - 10) / 4) ** 2)); pts.push([300 + Math.cos(a) * H.a * 1.3, hc + Math.sin(a) * H.b * 1.3 * peak]); }
  pts.push([300 + 150, chin + 60], [300 - 150, chin + 60]);
  p.poly(pts, BLANKET_D, 9);
};
const blanket = (p: Pen) => {
  const H = headBlob(SEEDS.amma, 114, 0), HH = 2 * H.b, chin = 975 - 0.2 * HH - HH, sole = 975, hc = chin - H.b;
  const top = chin + 6, pts: [number, number][] = [
    [300 - 58, top], [300 - 128, top + 34], [300 - 150, top + 120], [300 - 146, sole - 40], [300 - 110, sole - 22], [300, sole - 34],
    [300 + 112, sole - 20], [300 + 150, sole - 42], [300 + 152, top + 118], [300 + 126, top + 32], [300 + 56, top],
  ];
  p.poly(pts, BLANKET, 10);
  p.clip(pts, () => {
    for (const y of [top + 74, top + 96, sole - 92, sole - 70]) p.stroke([[120, y], [480, y + 8]], 12, STRIPE);
    p.stroke([[300 - 6, top + 8], [300 + 4, sole - 30]], 6, BLANKET_D);
  });
  // the hood's sides draped past her cheeks onto her shoulders (her face stays clear)
  for (const sd of [-1, 1]) p.band([[300 + sd * H.a * 1.12, hc - H.b * 0.55], [300 + sd * H.a * 1.18, hc + H.b * 0.45], [300 + sd * 120, top + 36]], BLANKET, 30, 5, "round");
  p.poly([[300 - 58, top], [300, top + 46], [300 + 56, top]], "#c9785c", 7); // the turned-down edge at the neck
  for (let x = 300 - 136; x <= 300 + 136; x += 16) p.stroke([[x, sole - 30], [x + 2, sole - 8]], 5, STRIPE); // the fringe
  p.ell(300 + 30, top + 70, 22, 20, "#9fc6e6", 6); // her hand, in a mitten, clutching it shut
};
/** the hold's people: Amma (pained, then terrified on "Dauðhrædd"), and islanders huddled in the dark */
export const holdStage = (out: Stage, cam: CamInfo, f: number, dread: number) => {
  const e: Expr = f >= dread ? "nervous" : "pained", lid = lidAt(f, 47);
  const [x, y, z] = HOLD_AMMA;
  out.places.push(card(cam, "amma-hold", { e, b: lid }, (p, light) => { hoodBack(p); bodyFront(p, AMMA_SJOVEIK, { mode: "sit", expr: e, seed: SEEDS.amma, light, blink: lid, look: 1 }); blanket(p); },
    x, y - 0.784, z));
  const folk: [number, number, number, Expr, boolean][] = [[-1.4, 0.06, -0.9, "nervous", true], [1.2, 0.42, 0.55, "pained", true], [-0.6, 0.06, -2.5, "dazed", true], [0.75, 0.06, -1.9, "nervous", false]];
  folk.forEach(([fx, fy, fz, ex, sit], i) => {
    const o = FLOTTAFOLK[(i + 2) % FLOTTAFOLK.length], l2 = lidAt(f, 70 + i);
    out.places.push(card(cam, `hold${i}`, { e: ex, b: l2 }, (p, light) => bodyFront(p, o, { mode: sit ? "sit" : "stand", expr: ex, light, blink: l2, seed: 11 + i, facing: i % 2 ? 1 : -1 }),
      HOLD[0] + fx, HOLD[1] + fy - (sit ? 0.095 : 0), HOLD[2] + fz));
  });
  // the lamp's warm glow on her side and the fire's glow down the hatch
  out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: HOLD_LAMP[0], y: HOLD_LAMP[1], z: HOLD_LAMP[2], w: 1.5, h: 1.2, mode: "add", tint: [0.7, 0.45, 0.18], opacity: 0.95 });
  out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: HOLD_AMMA[0] + 0.28, y: HOLD_AMMA[1] + 0.05, z: HOLD_AMMA[2] - 0.05, w: 1.0, h: 1.0, mode: "add", tint: [0.42, 0.24, 0.08], opacity: 0.85 }); // the lamp's warmth on her lit side
  out.fx.push({ key: "glow", cw: 256, ch: 256, draw: fxGlow, x: HOLD[0], y: HOLD[1] + 2.2, z: HOLD[2] - 1.7, w: 2.2, h: 1.6, mode: "add", tint: [0.5, 0.2, 0.06], opacity: 0.8 });
};
