// Kafli 3's props in Sóley's room: the cocoon of duvets she sits wrapped in on her bed (rows 21-28: her own duvet,
// and the spares Kári piles round her, each a wider, lower tier in its own cover), and the folded duvet Kári carries
// (row 28). The covers are the shared set's (herbergi duvetMat), so her duvet is the one on her bed.
import * as THREE from "three";
import { Batch, roundBox } from "../../shared/kit/batch";
import { duvetMat, DUVET_COVERS } from "../../shared/sets/herbergi";
import { hh } from "../../shared/math";

/** the cocoon's sizes: the inner duvet's height over the mattress (its collar at her chin), its foot radius, and how
 *  much wider and lower each next tier is */
export const COCOON = { h: 0.44, r: 0.47, open: 0.12, dr: 0.12, dh: 0.075, squash: 0.82 };

/** n duvets wrapped round someone sitting at the origin (on the mattress): tier i a soft bell, its foot on the bed
 *  and draping a little over its edge, open at the top round her neck (a puffed collar), folds round it */
export function buildCocoon(o: { seed: number; n: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch();
  g.name = "cocoon";
  const NT = 40, NY = 14;
  for (let i = 0; i < Math.max(1, o.n); i++) {
    const R = COCOON.r + COCOON.dr * i, H = COCOON.h - COCOON.dh * i, top = COCOON.open + 0.05 * i, y0 = -0.06 * i, ph = hh(i, o.seed) * 6.283;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let k = 0; k <= NY; k++) for (let j = 0; j <= NT; j++) {
      const t = k / NY, th = (j / NT) * Math.PI * 2;
      const fold = 1 + (0.06 * Math.sin(th * 5 + ph) + 0.03 * Math.sin(th * 11 + 2 * ph)) * (0.4 + t);
      const rr = (top + (R - top) * Math.sqrt(Math.max(0, 1 - t ** 2.6))) * fold, y = y0 + (H - y0) * t + 0.05 * Math.sin(th * 3 + ph) * t;
      pos.push(Math.cos(th) * rr, y, Math.sin(th) * rr * COCOON.squash); uv.push((j / NT) * 3, t * 1.4);
    }
    for (let k = 0; k < NY; k++) for (let j = 0; j < NT; j++) { const a = k * (NT + 1) + j, c = a + NT + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = duvetMat(i % DUVET_COVERS);
    b.add(geo, m);
    b.add(new THREE.TorusGeometry(top + 0.03, 0.045 + 0.01 * i, 8, 32).rotateX(Math.PI / 2).scale(1, 1, COCOON.squash).translate(0, H + 0.01, 0), m); // the puffed collar
  }
  b.build(g);
  return g;
}

/** the folded duvet Kári carries in his arms: a puffy bundle in the snowflake cover, a second one in stripes on it */
export function buildBundle(_o: { seed: number }): THREE.Group {
  const g = new THREE.Group(), b = new Batch();
  g.name = "bundle";
  b.add(roundBox(0.9, 0.22, 0.3, 0.09, 6, 0.04), duvetMat(3)); // (0.3 deep: it fits behind his card's plane; 0.9 wide: its
  b.add(roundBox(0.8, 0.17, 0.27, 0.07, 6, 0.03).rotateY(0.04).translate(0.02, 0.19, 0), duvetMat(1)); // ends show past him)
  b.build(g);
  return g;
}
