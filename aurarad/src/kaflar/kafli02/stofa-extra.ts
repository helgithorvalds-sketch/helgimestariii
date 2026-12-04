// Auraráð's own things in Amma's living room (the shared set stofa is never edited for a chapter): a wall calendar on
// the back wall left of the family photos (its month and day the chapter's: Kafli 2 and 3 turn it to the 1st, Kafli 4
// too), a waste bin by the sofa with a crumpled envelope in it (Kafli 2), and a bouquet with a farewell card on the
// coffee table (Kafli 4: Amma's colleagues' gift). Kafli 3 and 4 build them through this file. In metres in the room's
// own frame (shared/sets/stofa-geo.ts); the World places the group with the room. Every word on them is Icelandic.
import * as THREE from "three";
import { Batch, kmat, box, quad, V } from "../../shared/kit/batch";
import { ctex } from "../../shared/look/paint";
import { calendarTex } from "./paint";
import { CALENDAR, BIN } from "./geo";

export type StofaExtraOpts = {
  /** the calendar: the chapter's own cache key for it (its texts differ), its month and its day */
  calendar?: { key: string; month: string; day: string };
  /** the waste bin by the sofa (Kafli 2) */
  bin?: boolean;
  /** the bouquet and the farewell card on the coffee table (Kafli 4) */
  flowers?: boolean;
};
const K = (name: string) => `a02:stofa:${name}`;
const mat = (name: string, make: () => THREE.MeshLambertMaterialParameters) => kmat(K(name), make);

/** the folded farewell card's front (256 x 180): a flower and "Takk fyrir allt!" */
const cardTex = () => ctex(K("cardTex"), 256, 180, (g) => {
  g.fillStyle = "#f7f3ea"; g.fillRect(0, 0, 256, 180);
  g.fillStyle = "#c8402f"; g.beginPath(); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.moveTo(64, 70); g.ellipse(64 + 18 * Math.cos(a), 70 + 18 * Math.sin(a), 14, 9, a, 0, 7); } g.fill();
  g.fillStyle = "#f2c230"; g.beginPath(); g.arc(64, 70, 9, 0, 7); g.fill();
  g.fillStyle = "#241726"; g.font = "700 30px sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("Takk fyrir", 106, 60); g.fillText("allt!", 106, 96);
  g.strokeStyle = "#241726"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 174);
});

export function buildStofaExtra(o: StofaExtraOpts): THREE.Group {
  const g = new THREE.Group(), b = new Batch();
  if (o.calendar) {
    const [cx, cy, cz] = CALENDAR.at, { w, h } = CALENDAR, c = o.calendar;
    b.add(box(V(cx - w / 2, cy - h / 2, cz), V(cx + w / 2, cy + h / 2, cz + 0.015)), mat("calBack", () => ({ color: "#c8402f" })));
    b.add(quad(V(cx - w / 2 + 0.01, cy - h / 2 + 0.01, cz + 0.017), V(cx + w / 2 - 0.01, cy - h / 2 + 0.01, cz + 0.017), V(cx + w / 2 - 0.01, cy + h / 2 - 0.01, cz + 0.017), V(cx - w / 2 + 0.01, cy + h / 2 - 0.01, cz + 0.017)),
      kmat(c.key, () => ({ map: calendarTex(c.key + "Tex", c.month, c.day) })));
    b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 6).rotateX(Math.PI / 2).translate(cx, cy + h / 2 + 0.04, cz + 0.015), mat("nail", () => ({ color: "#6b6f78" })));
  }
  if (o.bin) {
    // a tin waste bin (open top), a crumpled envelope over its rim
    const [bx, , bz] = BIN;
    b.add(new THREE.CylinderGeometry(0.17, 0.14, 0.4, 18, 1, true).translate(bx, 0.2, bz), mat("bin", () => ({ color: "#2f6f73", side: THREE.DoubleSide })));
    b.add(new THREE.CylinderGeometry(0.14, 0.14, 0.01, 18).translate(bx, 0.01, bz), mat("binIn", () => ({ color: "#1f4a4c" })));
    b.add(new THREE.IcosahedronGeometry(0.08, 0).scale(1.2, 0.8, 1).translate(bx + 0.04, 0.4, bz + 0.02), mat("paper", () => ({ color: "#f4efe3" })));
    b.add(new THREE.IcosahedronGeometry(0.06, 0).translate(bx - 0.06, 0.37, bz - 0.04), mat("paper", () => ({ color: "#f4efe3" })));
  }
  if (o.flowers) {
    // a glass vase of tulips and roses on the coffee table (its top at 0.45), the card standing beside it
    const vx = -0.25, vz = -0.78;
    b.add(new THREE.CylinderGeometry(0.07, 0.06, 0.26, 14).translate(vx, 0.45 + 0.13, vz), mat("vase", () => ({ color: "#9fc2d0" })));
    const stem = mat("stem", () => ({ color: "#3d6a45" })), heads = ["#c8402f", "#f2c230", "#e98a8a", "#f4efe3", "#d9553f"];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, r = 0.05 + 0.06 * ((i * 7) % 3) / 2, top = V(vx + Math.cos(a) * r * 1.6, 0.86 + 0.08 * ((i * 5) % 3) / 2, vz + Math.sin(a) * r);
      const base = V(vx, 0.62, vz), len = top.distanceTo(base);
      b.add(new THREE.CylinderGeometry(0.006, 0.006, len, 5).translate(0, len / 2, 0).applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), top.clone().sub(base).normalize()))).translate(base.x, base.y, base.z), stem);
      b.add(new THREE.IcosahedronGeometry(0.045, 1).scale(1, 1.15, 1).translate(top.x, top.y, top.z), mat("head" + (i % 5), () => ({ color: heads[i % 5] })));
    }
    for (let i = 0; i < 5; i++) b.add(new THREE.ConeGeometry(0.03, 0.12, 4).rotateZ(1.2 * (i % 2 ? 1 : -1)).translate(vx + (i - 2) * 0.05, 0.78, vz + 0.04), stem);
    // the card: folded, standing as a tent
    const m = new THREE.Matrix4().compose(V(0.12, 0.45, -0.7), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -0.35), V(1, 1, 1));
    b.add(quad(V(-0.09, 0, 0.04), V(0.09, 0, 0.04), V(0.09, 0.13, 0), V(-0.09, 0.13, 0)).applyMatrix4(m), mat("card", () => ({ map: cardTex() })));
    b.add(quad(V(0.09, 0, -0.04), V(-0.09, 0, -0.04), V(-0.09, 0.13, 0), V(0.09, 0.13, 0)).applyMatrix4(m), mat("cardBack", () => ({ color: "#f7f3ea" })));
  }
  if (!b.empty) b.build(g);
  return g;
}
