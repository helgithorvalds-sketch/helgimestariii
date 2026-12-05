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
  it("row 29: the trickle is a thin (0.08-0.18 m), see-through film of water that the ink never outlines", () => {
    const g = B.buildEdge({ seed: SEED }), t = g.getObjectByName("trickle") as THREE.Mesh, m = t.material as THREE.MeshLambertMaterial;
    expect(t.layers.mask).toBe(1 << NOINK);
    expect(m.transparent).toBe(true); expect(m.opacity).toBeLessThanOrEqual(0.75); expect(m.depthWrite).toBe(false);
    // its width: the span of each cross-section (the vertices go across in rows of the same count)
    const p = t.geometry.attributes.position as THREE.BufferAttribute, per = (t.userData.across as number) ?? 0;
    expect(per).toBeGreaterThan(1);
    for (let k = 0; k < p.count / per; k++) {
      const a = new THREE.Vector3().fromBufferAttribute(p, k * per), b = new THREE.Vector3().fromBufferAttribute(p, k * per + per - 1);
      expect(Math.hypot(a.x - b.x, a.z - b.z), `section ${k}`).toBeLessThanOrEqual(0.18);
      expect(Math.hypot(a.x - b.x, a.z - b.z), `section ${k}`).toBeGreaterThanOrEqual(0.08);
    }
  });
  it("row 8: the thawing cap's margin has no stray slivers: every ice island but the main one is >= 1500 m2 (no dashes off its edge)", () => {
    for (const k of [1, 0.45, 0.4, 0.35, 0.07]) { // (Task 3.2: k = 1, the thick cap, and k = 0.07, the last patches, too)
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

// Task 3.2's first steps (task-3.1-review-3.md, Ruling 23): the row-29 trickle flows (its map scrolls along it per draw,
// away from the lip) and reads continuous (long, overlapping, rounded strokes with only a few short breaks, never
// beads), with a faint foam head under the lip; the ice cap has no ice past its margin at any size (no stray island
// at k = 1).
describe("kafli03 Task 3.2 look: the melting edge's ground (row 29)", () => {
  it("the wet pebbles round the lip read as wet grey stones, not near-black: the tile's base and stones are mid greys, the ground's tint >= 0.75 off the trickle and >= 0.55 on it", async () => {
    const P = await import("../src/kaflar/kafli03/paint");
    const lum = (h: string) => srgbLuma(new THREE.Color(h));
    expect(lum(P.PEBBLES.base)).toBeGreaterThanOrEqual(0.3);
    expect(P.PEBBLES.stone[0] / 255).toBeGreaterThanOrEqual(0.42);
    const g = B.buildEdge({ seed: SEED }).getObjectByName("edgeGround") as THREE.Mesh;
    const col = g.geometry.getAttribute("color"), y = new THREE.Color();
    let lo = Infinity, hi = 0;
    for (let i = 0; i < col.count; i++) { y.setRGB(col.getX(i), col.getY(i), col.getZ(i)); const l = srgbLuma(y); lo = Math.min(lo, l); hi = Math.max(hi, l); }
    expect(hi).toBeGreaterThanOrEqual(0.75);
    expect(lo).toBeGreaterThanOrEqual(0.55);
  });
});

describe("kafli03 Task 3.2 first steps", () => {
  it("no ice beyond the cap's margin (r > 1.02 R) at any size, so the thick cap (k = 1) leaves no stray island off its edge", () => {
    for (const k of [1, 0.9, 0.6, 0.45, 0.07]) {
      let beyond = 0;
      for (let i = 0; i < 4000; i++) {
        const a = i * 2.399, r = ICE.R * (1.02 + 0.3 * ((i * 0.618) % 1));
        if (iceThick(ICE.cx + Math.cos(a) * r, ICE.cz + Math.sin(a) * r, k) > 0) beyond++;
      }
      expect(beyond, `k ${k}`).toBe(0);
    }
  });
  it("the trickle's texture: long, overlapping, round-capped runs down its whole length with only a few short breaks (no beads)", async () => {
    const { trickleRuns, TRICKLE_TEX } = await import("../src/kaflar/kafli03/paint");
    const runs = trickleRuns(), [tw, th] = TRICKLE_TEX;
    expect(runs.length).toBeGreaterThanOrEqual(4);
    for (const r of runs) {
      expect(r.y1 - r.y0, "a long run").toBeGreaterThanOrEqual(90);
      expect(r.w, "a run fills most of the film's width").toBeGreaterThanOrEqual(0.55 * tw);
      expect(r.cap).toBe("round");
    }
    // the length the runs cover (wrapping, the texture repeats along v): >= 90 %, its breaks few and short
    const cov = new Uint8Array(th);
    for (const r of runs) for (let y = Math.floor(r.y0); y < Math.ceil(r.y1); y++) cov[((y % th) + th) % th] = 1;
    expect(cov.reduce((a, b) => a + b, 0) / th).toBeGreaterThanOrEqual(0.9);
    const gaps: number[] = []; let g = 0;
    for (let y = 0; y < 2 * th; y++) { if (!cov[y % th]) g++; else if (g) { gaps.push(g); g = 0; } }
    expect(gaps.length / 2, "breaks per tile").toBeLessThanOrEqual(3);
    for (const x of gaps) expect(x, "a short break").toBeLessThanOrEqual(24);
    // most runs overlap the next one (one stream, not a string of separate drops)
    const sorted = [...runs].sort((a, b) => a.y0 - b.y0);
    const over = sorted.slice(1).filter((r, i) => r.y0 < sorted[i].y1).length;
    expect(over / (sorted.length - 1)).toBeGreaterThanOrEqual(0.6);
  });
  it("a faint foam head under the lip where the trickle starts, unlinked (NOINK), its own material", () => {
    const g = B.buildEdge({ seed: SEED }), foam = g.getObjectByName("trickleFoam") as THREE.Mesh, t = g.getObjectByName("trickle") as THREE.Mesh;
    expect(foam, "foam head").toBeDefined();
    expect(foam.layers.mask).toBe(1 << NOINK);
    const fm = foam.material as THREE.MeshLambertMaterial;
    expect(fm).not.toBe(t.material);
    // (look round 1, m4: at 0.5 the head was barely there on the stills; 0.75-0.9 reads as froth, still see-through)
    expect(fm.transparent).toBe(true); expect(fm.opacity).toBeGreaterThanOrEqual(0.75); expect(fm.opacity).toBeLessThanOrEqual(0.9);
    const box = new THREE.Box3().setFromObject(foam), size = box.getSize(new THREE.Vector3());
    expect(Math.max(size.x, size.z)).toBeLessThan(0.6); // a head, not a second stream
  });
  it("the trickle flows: per draw its map scrolls along it, away from the lip, at 0.3-0.5 m/s, and is put back after the draw (crossfade-safe, its own chapter-keyed material and texture)", async () => {
    const { World } = await import("../src/kaflar/kafli03/world");
    const { TRICKLE } = await import("../src/kaflar/kafli03/build");
    const w = new World() as unknown as { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, sc: THREE.Scene): void };
    const s = SHOTS.find((x) => x.set === "jadar")!, cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    const tr = w.root.getObjectByName("trickle") as THREE.Mesh, m = tr.material as THREE.MeshLambertMaterial, map = m.map!;
    const offsetAt = (f: number) => {
      w.update(s.id, f, cam, sc);
      let o = NaN;
      tr.onBeforeRender({} as THREE.WebGLRenderer, sc, cam, tr.geometry, m, null as never); o = map.offset.y;
      tr.onAfterRender({} as THREE.WebGLRenderer, sc, cam, tr.geometry, m, null as never);
      expect(map.offset.y, "put back after the draw").toBe(0);
      return o;
    };
    const f0 = s.a + 2, f1 = f0 + 15, d = offsetAt(f0) - offsetAt(f1); // half a second
    const perM = TRICKLE.vRepeat / TRICKLE.len, v = (((d % 1) + 1) % 1) / perM / 0.5; // (the map repeats: mod 1)
    expect(TRICKLE.speed).toBeGreaterThanOrEqual(0.3); expect(TRICKLE.speed).toBeLessThanOrEqual(0.5);
    expect(v).toBeCloseTo(TRICKLE.speed, 3); // offset falls: the pattern moves toward +v, away from the lip
    // only the trickle uses its material and its texture
    const users: string[] = [];
    w.root.traverse((o) => { const mm = (o as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined; if ((o as THREE.Mesh).isMesh && (mm === m || mm?.map === map)) users.push(o.name); });
    expect(users).toEqual(["trickle"]);
    expect(map.offset.y).toBe(0);
  }, 120000);
});

// Task 3.2 look round 1 (task-3.2-review-1.md, I6, rows 7-9 and 29): the cap reads as snow with modelling, not a blown
// white (its lit side lands at luma ~0.85 after the light, so its albedo sits under that); the last patches of 2019 are
// grey, old ice; the warm day's shadow tint is the 3.1 fallback (no violet-navy darks on the crown); the melting lip's
// face has vertical melt streaks and a darker foot, not a flat glassy wall.
describe("kafli03 look round 1: the cap, its patches, the warm day's shade and the melting lip", () => {
  const lumaOf = (col: THREE.BufferAttribute, i: number) => srgbLuma(new THREE.Color(col.getX(i), col.getY(i), col.getZ(i)));
  const capLumas = (k: number) => {
    const m = B.buildIceCap({ seed: SEED }); B.setIceCap(m, k);
    const col = m.geometry.getAttribute("color") as THREE.BufferAttribute, it = m.geometry.getAttribute("iceT") as THREE.BufferAttribute, out: number[] = [];
    for (let i = 0; i < col.count; i++) if (it.getX(i) > 0.15) out.push(lumaOf(col, i));
    return out.sort((a, b) => a - b);
  };
  const q = (v: number[], p: number) => v[Math.floor(p * (v.length - 1))];
  it("the thick cap (k = 1): albedo median 0.72-0.82 with a spread (p5-p95 >= 0.08), so the lit side lands near 0.85, not 0.97", () => {
    const v = capLumas(1);
    expect(q(v, 0.5)).toBeGreaterThanOrEqual(0.72); expect(q(v, 0.5)).toBeLessThanOrEqual(0.82);
    expect(q(v, 0.95) - q(v, 0.05)).toBeGreaterThanOrEqual(0.08);
  });
  it("the last patches (k = 0.07, 2019): grey old ice, albedo at most 0.66 anywhere", () => {
    expect(q(capLumas(0.07), 1)).toBeLessThanOrEqual(0.66);
  });
  it("the warm day's shadow tint is the 3.1 fallback [0.008, -0.001] (only Kafli 03 lights by the warm day)", async () => {
    const { GRADES } = await import("../src/shared/look/grade");
    expect(GRADES.warmday.tintS).toEqual([0.008, -0.001]);
  });
  it("the cap and its patches are inked round their contour: the fragment darkens to near-black within a couple of pixels (fwidth) of the iceT cut, after the light and before the fog", () => {
    const m = B.buildIceCap({ seed: SEED }), sh = { uniforms: {}, vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader };
    (m.material as THREE.Material).onBeforeCompile(sh as never, {} as never);
    // (after the light, near-black like the ink pass's #030303: as an albedo the daylight lit it to a mid grey)
    const f = sh.fragmentShader, ink = f.indexOf("fwidth(vIceT)");
    expect(ink, "an ink term on the contour").toBeGreaterThan(-1);
    expect(ink).toBeGreaterThan(f.indexOf("#include <opaque_fragment>"));
    expect(ink).toBeLessThan(f.indexOf("#include <fog_fragment>"));
    expect(f).toMatch(/gl_FragColor\.rgb\s*=\s*mix\(gl_FragColor\.rgb,\s*vec3\(0\.0[0-2]/);
  });
  it("the thick cap's surface rides the smooth bed (okBed + t), not the rubble's lumps, so the low sun shades the dome, not a quilt of the grid's vertices (rows 7-8)", async () => {
    const { okBed } = await import("../src/kaflar/kafli03/geo");
    const m = B.buildIceCap({ seed: SEED }); B.setIceCap(m, 1);
    const p = m.geometry.getAttribute("position") as THREE.BufferAttribute, it = m.geometry.getAttribute("iceT") as THREE.BufferAttribute;
    let n = 0, off = 0;
    for (let i = 0; i < p.count; i++) { const t = it.getX(i); if (t > 6) { n++; if (Math.abs(p.getY(i) - (okBed(p.getX(i), p.getZ(i)) + t)) > 0.01) off++; } }
    expect(n).toBeGreaterThan(5000);
    expect(off / n, "share of thick-ice vertices off the smooth bed").toBeLessThanOrEqual(0.02);
  });
  it("where there is no ice the cap lies only just under the rubble (0-0.1 m), so the iceT cut, and its ink, stand above the ground (at 0.5 m under, the rubble hid the cut and the patches' near edges read blurred)", () => {
    const m = B.buildIceCap({ seed: SEED }); B.setIceCap(m, 0.07);
    const p = m.geometry.getAttribute("position") as THREE.BufferAttribute, it = m.geometry.getAttribute("iceT") as THREE.BufferAttribute, base = (m.userData as { base: Float32Array }).base;
    let n = 0;
    for (let i = 0; i < p.count; i++) if (it.getX(i) <= 0) { n++; const d = base[i] - p.getY(i); expect(d).toBeGreaterThan(0); expect(d).toBeLessThanOrEqual(0.1); }
    expect(n).toBeGreaterThan(1000);
  });
  it("the boulders' lit facets land grey, not white: their material is tinted to sRGB luma 0.7-0.85 (row 5's lone white chunk)", () => {
    const l = srgbLuma(new THREE.Color(B.BOULDER_TINT));
    expect(l).toBeGreaterThanOrEqual(0.7); expect(l).toBeLessThanOrEqual(0.85);
  });
  it("row 29's lip: its face streaked (luma range across it >= 0.15) and its foot darker than its top (by >= 0.08)", () => {
    const ice = B.buildEdge({ seed: SEED }).getObjectByName("edgeIce") as THREE.Mesh, col = ice.geometry.getAttribute("color") as THREE.BufferAttribute;
    const NP = 12, row = (j: number) => { const v: number[] = []; for (let i = 0; i * NP + j < col.count; i++) v.push(lumaOf(col, i * NP + j)); return v; };
    const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, face = row(6), foot = row(7);
    expect(Math.max(...face) - Math.min(...face)).toBeGreaterThanOrEqual(0.15);
    expect(mean(face) - mean(foot)).toBeGreaterThanOrEqual(0.08);
  });
});

// Task 3.2 look round 2 (task-3.2-review-2.md): the warm day's shade neutral enough that the crater's shade wall reads
// grey, not violet-navy (rows 3 and 9, N2); the melting lip's streaks sampled finely enough to be clean runnels and its
// pebbles calmer (row 29, N3)
describe("kafli03 look round 2", () => {
  it("N2: the warm day's shade and lift are neutral (shade blue/red <= 1.03, lift blue - red <= 0.01), still on the pack's floor", () => {
    const { shade, lift } = LIGHTS.warmday;
    expect(shade[2] / shade[0]).toBeLessThanOrEqual(1.03);
    expect(lift[2] - lift[0]).toBeLessThanOrEqual(0.01);
    expect(shade[0]).toBeGreaterThanOrEqual(0.4); expect(shade[2]).toBeGreaterThanOrEqual(0.48);
  });
  it("N3: the lip's columns sample its melt streaks (period 2 pi / 26 m) at least 6 times each over its 4.8 m", () => {
    const ice = B.buildEdge({ seed: SEED }).getObjectByName("edgeIce") as THREE.Mesh, NP = 12;
    const cols = ice.geometry.getAttribute("position").count / NP - 1;
    expect(cols).toBeGreaterThanOrEqual(Math.ceil((6 * 4.8) / ((2 * Math.PI) / 26)));
  });
  it("N3: the wet pebbles' stones keep to a narrow grey range (<= 50 levels), so the ground under the lip is calm", async () => {
    const { PEBBLES } = await import("../src/kaflar/kafli03/paint");
    expect(PEBBLES.stone[1] - PEBBLES.stone[0]).toBeLessThanOrEqual(50);
  });
});
