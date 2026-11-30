// Kafli 6's props at Kári's kitchen table (in the shared eldhus set's frame; the set keeps its own soda water, glass of
// ice and box of blocks): the saucer whose ice cube melts to a puddle (row 16), the white crystal stone Sóley lays on
// the table (18), the two school bags that drop on it, labelled 7. BEKKUR and 8. BEKKUR (13), and the box of blocks
// tipped over with its blocks spilling out across the table (21: the set's own box is hidden then). setKitchenProps
// poses them for a World's frame: each World has its own props, so a crossfade's two Worlds keep their own.
import * as THREE from "three";
import { Batch, box, roundBox, V } from "../../shared/kit/batch";
import { TABLE } from "../../shared/sets/eldhus";
import { hh, clamp01, smooth } from "../../shared/math";
import { bagLabelTex } from "./paint";
import { mat } from "./heidi";
import type { V3 } from "./geo";

/** where they lie on the table (the set's frame): the saucer, the stone (beside the set's glass), the bags' landing
 *  spots, the tipped box and where its blocks come to rest */
export const PROPS_AT = {
  saucer: [0.52, TABLE.top, 1.02] as V3, stone: [0.97, TABLE.top, 0.84] as V3,
  bags: [[0.57, TABLE.top, 1.0], [1.0, TABLE.top, 1.04]] as V3[], box: [0.98, TABLE.top, 0.64] as V3,
};
const BLOCK_COLS = ["#d9453c", "#2f6fb5", "#e9b949", "#3f8a4f", "#e8743a", "#7a4fa8"];
/** where block i of the tipped box comes to rest (scattered left of the box, toward the lens) */
const blockRest = (i: number): V3 => [0.86 - 0.42 * hh(i, 1), TABLE.top + 0.022, 0.58 + 0.42 * hh(i, 2)];
export const N_BLOCKS = 16;

/** the props as a Group (named parts: saucer (ice, puddle), stone, bag7, bag8, tumble (tipBox, block0..)) */
export function buildKitchenProps(o: { seed: number }): THREE.Group {
  const g = new THREE.Group(); g.name = "kprops";
  void o.seed;
  // ---- the saucer, its ice cube and the puddle spreading from it ----
  const saucer = new THREE.Group(); saucer.name = "saucer"; saucer.position.set(...PROPS_AT.saucer);
  const sb = new Batch();
  sb.add(new THREE.CylinderGeometry(0.085, 0.06, 0.014, 32).translate(0, 0.007, 0), mat("saucer", () => ({ color: "#f4f0e6" })));
  sb.add(new THREE.TorusGeometry(0.075, 0.006, 6, 32).rotateX(Math.PI / 2).translate(0, 0.014, 0), mat("saucerRim", () => ({ color: "#5b93cc" })));
  sb.build(saucer);
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.07, 32).rotateX(-Math.PI / 2), mat("puddle2", () => ({ color: "#3f92d6" })));
  puddle.name = "puddle"; puddle.position.y = 0.0158; saucer.add(puddle); // (scaled across only: it stays on the saucer)
  const ice = new THREE.Mesh(roundBox(0.05, 0.045, 0.05, 0.008, 3).translate(0, 0.0225, 0), mat("iceCube", () => ({ color: "#b4def4" })));
  ice.name = "ice"; ice.position.y = 0.014; ice.rotation.y = 0.5; ice.castShadow = true; saucer.add(ice);
  g.add(saucer);
  // ---- the white crystal stone: a pale lump of rock crowded with chunky white calcite crystals ----
  const stone = new THREE.Group(), stb = new Batch(); stone.name = "stone"; stone.position.set(...PROPS_AT.stone);
  const lump = new THREE.DodecahedronGeometry(0.06, 1), lp = lump.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < lp.count; i++) { v.fromBufferAttribute(lp, i); const k = 1 + 0.25 * (hh(Math.round(v.x * 900) * 7 + Math.round(v.y * 900) * 13 + Math.round(v.z * 900), 3) - 0.5); lp.setXYZ(i, v.x * k * 1.3, v.y * k * 0.7, v.z * k); }
  lump.computeVertexNormals();
  stb.add(lump.translate(0, 0.035, 0), mat("stoneBody", () => ({ color: "#d8d3c6" })));
  for (let i = 0; i < 14; i++) {
    const a = hh(i, 11) * Math.PI * 2, e = 0.35 + 0.85 * hh(i, 12), d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), L = 0.035 + 0.03 * hh(i, 13), w = 0.012 + 0.008 * hh(i, 14);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), xtal = new THREE.CylinderGeometry(w, w, L * 0.7, 6).translate(0, L * 0.35, 0);
    const tip = new THREE.ConeGeometry(w, L * 0.3, 6).translate(0, L * 0.85, 0);
    for (const gg of [xtal, tip]) stb.add(gg.applyQuaternion(q).translate(d.x * 0.06, 0.035 + d.y * 0.03, d.z * 0.05), mat("calcite", () => ({ color: "#f3f1ea" })));
  }
  stb.build(stone); g.add(stone);
  // ---- the school bags: backpacks standing on the table, their front pockets (with the class's label) to the lens ----
  ["7. BEKKUR", "8. BEKKUR"].forEach((txt, i) => {
    const bag = new THREE.Group(), bb = new Batch(); bag.name = i ? "bag8" : "bag7";
    const col = i ? "#2f6fb5" : "#d9453c", dark = i ? "#244f8a" : "#a8302a";
    bb.add(roundBox(0.27, 0.34, 0.14, 0.05, 4, 0.006).translate(0, 0.17, 0), mat("bag" + i, () => ({ color: col })));
    bb.add(roundBox(0.24, 0.16, 0.05, 0.025, 3).translate(0, 0.12, 0.08), mat("bagFlap" + i, () => ({ color: dark })));
    bb.add(roundBox(0.27, 0.07, 0.145, 0.03, 3).translate(0, 0.31, 0.004), mat("bagFlap" + i, () => ({ color: dark })));
    for (const sx of [-0.08, 0.08]) bb.add(box(V(sx - 0.018, 0.04, -0.09), V(sx + 0.018, 0.34, -0.075)), mat("strap", () => ({ color: "#2b2a30" })));
    bb.add(new THREE.TorusGeometry(0.035, 0.008, 6, 14, Math.PI).translate(0, 0.345, 0), mat("strap", () => ({ color: "#2b2a30" })));
    bb.build(bag);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1).translate(0, 0.13, 0.1065), mat("bagLabel" + i, () => ({ map: bagLabelTex(txt) })));
    label.name = "label"; bag.add(label);
    bag.position.set(...PROPS_AT.bags[i]); bag.rotation.y = (i ? -0.12 : 0.12);
    g.add(bag);
  });
  // ---- the box of blocks tipped over and its blocks (each its own mesh: they fly out across the table) ----
  const tumble = new THREE.Group(); tumble.name = "tumble";
  const tipBox = new THREE.Group(), tb = new Batch(); tipBox.name = "tipBox";
  const card = mat("blockBox", () => ({ color: "#c9a060" }));
  tb.add(box(V(-0.125, 0, -0.09), V(0.125, 0.006, 0.09)), card);
  for (const [a, c, za, zb] of [[-0.125, 0.125, -0.09, -0.084], [-0.125, 0.125, 0.084, 0.09], [-0.125, -0.119, -0.09, 0.09], [0.119, 0.125, -0.09, 0.09]] as const) tb.add(box(V(a, 0, za), V(c, 0.1, zb)), card);
  tb.build(tipBox); tumble.add(tipBox);
  for (let i = 0; i < N_BLOCKS; i++) {
    const c = BLOCK_COLS[i % BLOCK_COLS.length], long = i % 5 === 0, bk = new Batch(), blk = new THREE.Group(); blk.name = "block" + i;
    bk.add(roundBox(long ? 0.088 : 0.044, 0.04, 0.044, 0.006, 2), mat("block" + c, () => ({ color: c })));
    for (const dx of long ? [-0.022, 0.022] : [0]) bk.add(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 10).translate(dx, 0.026, 0), mat("block" + c, () => ({ color: c })));
    bk.build(blk); tumble.add(blk);
  }
  g.add(tumble);
  setKitchenProps(g, { melt: 0, tip: 0, bags: 0, show: [] });
  return g;
}

/** the props for this World's frame: which are on stage, the ice's melt (0..1), the box's tip (0 upright .. 1 tipped
 *  and spilled), the bags' drop (0 high .. 1 landed) */
export function setKitchenProps(g: THREE.Object3D, s: { melt: number; tip: number; bags: number; show: ("saucer" | "stone" | "bags" | "tumble")[] }) {
  const on = (n: string, v: boolean) => { const o = g.getObjectByName(n); if (o) o.visible = v; };
  on("saucer", s.show.includes("saucer")); on("stone", s.show.includes("stone")); on("tumble", s.show.includes("tumble"));
  on("bag7", s.show.includes("bags")); on("bag8", s.show.includes("bags"));
  const m = clamp01(s.melt), ice = g.getObjectByName("ice")!, pud = g.getObjectByName("puddle")!;
  ice.scale.set(1 - 0.75 * m, 1 - 0.85 * m, 1 - 0.75 * m); ice.visible = m < 0.98;
  { const k = 0.35 + 0.75 * smooth(m); pud.scale.set(k, 1, k); }
  // the bags fall from above the table, the second a beat after the first
  ["bag7", "bag8"].forEach((n, i) => { const b = g.getObjectByName(n)!, k = smooth(clamp01((s.bags - 0.25 * i) / 0.75)); b.position.y = PROPS_AT.bags[i][1] + 0.6 * (1 - k) ** 2; b.rotation.z = (1 - k) * (i ? -0.5 : 0.4); });
  // the box tips over toward the left; its blocks pour out and come to rest across the table
  const t = clamp01(s.tip), bx = g.getObjectByName("tipBox")!, [x0, y0, z0] = PROPS_AT.box;
  bx.position.set(x0 + 0.04 * t, y0, z0); bx.rotation.z = 1.35 * smooth(Math.min(1, t * 1.6));
  for (let i = 0; i < N_BLOCKS; i++) {
    const blk = g.getObjectByName("block" + i)!, start: V3 = [x0 + 0.06 * (hh(i, 3) - 0.5), y0 + 0.03 + 0.04 * (i % 2), z0 + 0.1 * (hh(i, 4) - 0.5)], end = blockRest(i);
    const k = smooth(clamp01((t - 0.15 - 0.3 * hh(i, 5)) / 0.55));
    blk.position.set(start[0] + (end[0] - start[0]) * k, start[1] + (end[1] - start[1]) * k + 0.12 * Math.sin(Math.PI * k), start[2] + (end[2] - start[2]) * k);
    blk.rotation.set(0, (hh(i, 6) - 0.5) * 3 * k, k < 1 ? (1 - k) * 2 * (hh(i, 7) - 0.5) : 0);
  }
}
