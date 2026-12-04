// A cardboard box (pappakassi, Kafli 7: the puffling rescue's box; a world kit piece so the living room `stofa` and a
// chapter's street can both stand one on the floor): brown corrugated card with a strip of packing tape and, when asked,
// a few small air holes in its sides; its four top flaps closed, or open and folded out. Its origin is the middle of
// its bottom, the long side along x. Materials "kit:kassi..." (painted textures, cached by key).
import * as THREE from "three";
import { Batch, kmat, box, slab, V } from "./batch";
import { ctex } from "../look/paint";

export type KassiOpts = { open: boolean; holes: boolean; w?: number; d?: number; h?: number };
/** a box's default size (m): a shoebox-and-a-half, room for one puffling */
export const KASSI = { w: 0.44, d: 0.32, h: 0.3 };

/** corrugated card (256 x 256): a warm kraft brown, faint flutes, a darker edge band; air holes (dots with a shadow)
 *  when `holes` */
const cardTex = (holes: boolean) => ctex(holes ? "kit:kassiHoles" : "kit:kassi", 256, 256, (g, r) => {
  g.fillStyle = "#c39a62"; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 8) { g.fillStyle = "rgba(120,84,44,0.08)"; g.fillRect(x, 0, 3, 256); }
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "230,200,150" : "120,84,44"},0.10)`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 20 + r() * 40, 8 + r() * 16, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "rgba(90,60,30,0.25)"; g.fillRect(0, 0, 256, 5); g.fillRect(0, 251, 256, 5);
  if (holes) for (const [x, y] of [[70, 92], [128, 80], [186, 92], [98, 150], [158, 150]]) {
    g.fillStyle = "#3a2a1c"; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
    g.strokeStyle = "rgba(240,215,170,0.8)"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 9, 0.6, 2.6); g.stroke();
  }
});
/** packing tape: a pale, slightly glossy strip */
const tapeTex = () => ctex("kit:kassiTape", 64, 64, (g) => {
  g.fillStyle = "#d9c79a"; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, 18, 64, 8);
});

/** a cardboard box as a Group (named "kassi") */
export const pappakassi = (o: KassiOpts) => {
  const { w, d, h } = { ...KASSI, ...o }, hw = w / 2, hd = d / 2, b = new Batch();
  const side = kmat(o.holes ? "kit:kassiSideH" : "kit:kassiSide", () => ({ map: cardTex(o.holes) }));
  const plain = kmat("kit:kassiPlain", () => ({ map: cardTex(false) })), tape = kmat("kit:kassiTape", () => ({ map: tapeTex() }));
  const inner = kmat("kit:kassiInner", () => ({ color: "#8c6a44", side: THREE.DoubleSide }));
  const t = 0.008; // the card's thickness
  // four walls (the long ones carry the holes) and the bottom
  b.add(box(V(-hw, 0, hd - t), V(hw, h, hd)), side); b.add(box(V(-hw, 0, -hd), V(hw, h, -hd + t)), side);
  b.add(box(V(-hw, 0, -hd + t), V(-hw + t, h, hd - t)), plain); b.add(box(V(hw - t, 0, -hd + t), V(hw, h, hd - t)), plain);
  b.add(box(V(-hw + t, 0, -hd + t), V(hw - t, 0.006, hd - t)), inner);
  if (!o.open) {
    // the top: two long flaps meeting in the middle, taped across
    b.add(box(V(-hw, h, -hd), V(hw, h + t, hd)), plain);
    b.add(box(V(-hw - 0.004, h + t, -0.03), V(hw + 0.004, h + t + 0.002, 0.03)), tape);
    for (const s of [-1, 1]) b.add(box(V(s * hw - 0.004, h - 0.07, -0.03), V(s * hw + 0.004, h + t, 0.03)), tape);
  } else {
    // the flaps folded out and up a little, the inside dark
    b.add(new THREE.PlaneGeometry(w - 2 * t, d - 2 * t).rotateX(-Math.PI / 2).translate(0, 0.012, 0), inner);
    for (const s of [-1, 1]) {
      b.add(slab(w, t, d * 0.48, new THREE.Matrix4().makeTranslation(0, h, s * hd).multiply(new THREE.Matrix4().makeRotationX(-s * 1.15)).multiply(new THREE.Matrix4().makeTranslation(0, 0, s * d * 0.24))), plain);
      b.add(slab(d * 0.42, t, d, new THREE.Matrix4().makeTranslation(s * hw, h, 0).multiply(new THREE.Matrix4().makeRotationZ(s * 1.2)).multiply(new THREE.Matrix4().makeTranslation(s * d * 0.21, 0, 0))), plain);
    }
  }
  const g = new THREE.Group();
  g.name = "kassi";
  b.build(g);
  for (const m of g.children) { m.castShadow = true; m.receiveShadow = true; }
  return g;
};
