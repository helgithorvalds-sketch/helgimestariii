// Kafli 3's world, look round 2 (Task 3.1 review 2): the contract bits behind the stills' fixes. The warm day's shade
// stays near-neutral on Ok's grey ground (no violet, V1); Ok's lower flanks carry a moss band and the far land is a
// mid-dark olive (colour in one of the broad tones, V2); the melting edge's trickle is thin, see-through water with no
// ink outline (row 29); the thawing cap's margin has no stray slivers (row 8); Kári's hands are in front of the
// bundle he carries (row 28).
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas } from "./helpers/canvas";
import { LIGHTS } from "../src/shared/look/lights";
import { NOINK } from "../src/shared/look/ink";
import { SHOTS, camAt, iceThick, ICE, HERB_AT, SEED, type V3 } from "../src/kaflar/kafli03/story";

type Build = typeof import("../src/kaflar/kafli03/build");
let B: Build;
beforeAll(async () => { fakeCanvas(); B = await import("../src/kaflar/kafli03/build"); });
const srgbLuma = (c: THREE.Color) => { const s = c.clone().convertLinearToSRGB(); return 0.2126 * s.r + 0.7152 * s.g + 0.0722 * s.b; };

describe("kafli03 look round 2", () => {
  it("V1: the warm day's shade and lift are near-neutral (blue bias <= 10 %), so shade on grey ground reads grey, not violet", () => {
    const { shade, lift } = LIGHTS.warmday;
    expect(shade[2] / shade[0]).toBeLessThanOrEqual(1.1);
    expect(lift[2] - lift[0]).toBeLessThanOrEqual(0.025);
    // still the pack's floor: a shadow on the ground reads as shadow, not ink
    expect(shade[0]).toBeGreaterThanOrEqual(0.4); expect(shade[2]).toBeGreaterThanOrEqual(0.48);
  });
  it("V2: a moss band you can see on the lower flanks (most of the ring at 2-4 km is green-grey), none on the crown", () => {
    const c = new THREE.Color();
    const share = (r: number, slope: number) => {
      let n = 0;
      for (let i = 0; i < 360; i++) { const a = (i / 360) * 6.283; B.groundCol(Math.cos(a) * r, Math.sin(a) * r, 0, slope, 1, c); if (c.g - Math.max(c.r, c.b) > 0.02) n++; }
      return n / 360;
    };
    for (const r of [2200, 3000, 4000]) expect(share(r, 0.15), `${r} m`).toBeGreaterThanOrEqual(0.6);
    expect(share(250, 0.03)).toBe(0);
  });
  it("V2: the far land is a mid-dark olive (sRGB luma 0.32-0.44, green over blue), darker than the scree, so the white domes sit on it", () => {
    const c = new THREE.Color(), scree = new THREE.Color();
    let y = 0, olive = 0; const n = 400;
    for (let i = 0; i < n; i++) {
      const a = i * 2.399, r = 7000 + 25000 * ((i * 0.618) % 1);
      B.farCol(Math.cos(a) * r, Math.sin(a) * r, SEED, c);
      y += srgbLuma(c) / n; const s = c.clone().convertLinearToSRGB(); if (s.g > s.b + 0.04 && s.r > s.b + 0.01) olive++;
    }
    expect(y).toBeGreaterThanOrEqual(0.32); expect(y).toBeLessThanOrEqual(0.44);
    expect(olive / n).toBeGreaterThanOrEqual(0.8);
    B.groundCol(250, 0, 0, 0.03, 1, scree);
    expect(srgbLuma(scree) - y).toBeGreaterThan(0.15);
  });
  it("row 29: the trickle is thin (<= 0.15 m), see-through water that the ink never outlines", () => {
    const g = B.buildEdge({ seed: SEED }), t = g.getObjectByName("trickle") as THREE.Mesh, m = t.material as THREE.MeshLambertMaterial;
    expect(t.layers.mask).toBe(1 << NOINK);
    expect(m.transparent).toBe(true); expect(m.opacity).toBeLessThanOrEqual(0.75); expect(m.depthWrite).toBe(false);
    // its width: the span of each cross-section (the vertices go across in rows of the same count)
    const p = t.geometry.attributes.position as THREE.BufferAttribute, per = (t.userData.across as number) ?? 0;
    expect(per).toBeGreaterThan(1);
    for (let k = 0; k < p.count / per; k++) {
      const a = new THREE.Vector3().fromBufferAttribute(p, k * per), b = new THREE.Vector3().fromBufferAttribute(p, k * per + per - 1);
      expect(Math.hypot(a.x - b.x, a.z - b.z), `section ${k}`).toBeLessThanOrEqual(0.15);
    }
  });
  it("row 8: the thawing cap's margin has no stray slivers: every ice island but the main one is >= 1500 m2 (no dashes off its edge)", () => {
    for (const k of [0.45, 0.4, 0.35]) {
      const S = 4, N = Math.ceil((ICE.R * 2.8) / S), on = new Uint8Array(N * N), seen = new Uint8Array(N * N), sizes: number[] = [];
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) on[i * N + j] = iceThick(ICE.cx - ICE.R * 1.4 + i * S, ICE.cz - ICE.R * 1.4 + j * S, k) > 0.15 ? 1 : 0;
      for (let s0 = 0; s0 < N * N; s0++) if (on[s0] && !seen[s0]) {
        let n = 0; const st = [s0]; seen[s0] = 1;
        while (st.length) {
          const q0 = st.pop()!, i = Math.floor(q0 / N), j = q0 % N; n++;
          for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { const q = a * N + b; if (a >= 0 && b >= 0 && a < N && b < N && on[q] && !seen[q]) { seen[q] = 1; st.push(q); } }
        }
        sizes.push(n * S * S);
      }
      sizes.sort((a, b) => b - a);
      for (const s of sizes.slice(1)) expect(s, `k ${k}: islands ${sizes.join(",")}`).toBeGreaterThanOrEqual(1500);
    }
  });
  it("row 28: the whole bundle Kári carries lies behind his card's plane, so his hands on its ends are drawn over it", async () => {
    const { BUNDLE_AT, BUNDLE_ROT, SPOTS } = await import("../src/kaflar/kafli03/cast");
    const { buildBundle } = await import("../src/kaflar/kafli03/props");
    const s = SHOTS.find((x) => x.row === 28)!, W = (l: V3) => new THREE.Vector3(HERB_AT[0] + l[0], HERB_AT[1] + l[1], HERB_AT[2] + l[2]);
    const g = buildBundle({ seed: SEED }); g.position.copy(W(BUNDLE_AT)); g.rotation.set(...BUNDLE_ROT); g.updateMatrixWorld(true);
    const pts: THREE.Vector3[] = [];
    g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const p = m.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) pts.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)); });
    expect(pts.length).toBeGreaterThan(8);
    // his card stands upright at his place, turned about y to the lens: behind it = on the far side of that plane
    const kp = W(SPOTS.kariPile);
    for (const f of [s.a, Math.floor((s.a + s.b) / 2), s.b - 1]) {
      const c = camAt(s.id, f), n = new THREE.Vector3(c.pos[0] - kp.x, 0, c.pos[2] - kp.z).normalize();
      let front = -Infinity;
      for (const p of pts) front = Math.max(front, p.clone().sub(kp).dot(n));
      expect(front, `frame ${f}`).toBeLessThanOrEqual(-0.02);
    }
  });
});
