// Kafli 3's world (Recipe W, Task 3.1): the sampler timeline covers every 3D scene of the Skotlisti (one 20-frame
// shot per row the world must stage, in its light), every set builder is deterministic for a fixed seed, and the
// world's contract (Ok's ice cap thinning to a few patches, the hikers on the slope, the ring of people round the
// stone, the two kids carrying the plaque to it, the plaque's words, the duvets piling up) behaves as the Skotlisti
// needs.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { fakeCanvas, digest } from "./helpers/canvas";
import { SHOTS, TOTAL, is3D } from "../src/kaflar/kafli03/story";
import {
  okHeight, iceThick, ICE, STONE, PLAQUE, PLAQUE_LINES, LAST_SENTENCE, crowd, RING, kidsAt, hikerAt, N_HIKERS, HIKE, stateOf, keyOf, KEYS,
  FACES, type ShotDef, arrowAt, N_ARROWS, EDGE, LANGJOKULL, hikePath, farHeight, CRATER, HOLLOWS,
} from "../src/kaflar/kafli03/geo";
import { describeDaylightChapter } from "./helpers/daylight";

/** the scene ids of the Skotlisti table in handrit/kafli-03.md (column "Á skjá": the backticked id first) */
const skotlistiScenes = () => {
  const md = fs.readFileSync(path.resolve(__dirname, "../handrit/kafli-03.md"), "utf8");
  const ids = [...md.matchAll(/^\| \d+ \| `(\w+)`/gm)].map((m) => m[1]);
  expect(ids.length).toBe(31);
  return [...new Set(ids)];
};

describe("kafli03 sampler timeline", () => {
  it("shots are contiguous from 0 to TOTAL, numbered 1..n, 20 frames each", () => {
    expect(SHOTS[0].a).toBe(0);
    SHOTS.forEach((s, i) => {
      expect(s.id).toBe(i + 1);
      expect(s.b - s.a).toBe(20);
      if (i) expect(s.a).toBe(SHOTS[i - 1].b);
    });
    expect(SHOTS[SHOTS.length - 1].b).toBe(TOTAL);
  });
  it("every 3D scene of the Skotlisti has a shot, and it is 3D; bord is the only flat one", () => {
    const scenes = skotlistiScenes();
    expect(scenes.sort()).toEqual(["bord", "herbergi", "ok", "skjoldur"]);
    for (const sc of scenes.filter((x) => x !== "bord")) {
      const s = SHOTS.find((x) => x.scene === sc);
      expect(s, `no sampler shot for ${sc}`).toBeDefined();
      expect(is3D(s!.id), sc).toBe(true);
    }
    expect(SHOTS.every((s) => s.scene !== "bord")).toBe(true);
  });
  it("the rows whose world elements differ each have a shot: the hikers (1), the summit (3), the ceremony (4) and its press, the stone (5), the plaque (6, 31), the ice cap (7), thinning (8) and its patches (9), the room (12, 16, 21, 22, 28), the melting edge (29)", () => {
    const rows = SHOTS.map((s) => s.row);
    for (const r of [1, 3, 4, 5, 6, 7, 8, 9, 12, 16, 21, 22, 28, 29, 31]) expect(rows, `row ${r}`).toContain(r);
    const thaw = SHOTS.find((s) => s.row === 8)!;
    expect(thaw.ice![0]).toBeGreaterThan(0.25); expect(thaw.ice![1]).toBeLessThan(0.55); // mid-thaw
    expect(thaw.arrows![1]).toBeGreaterThan(0.2); expect(thaw.arrows![1]).toBeLessThan(0.8);
    const press = SHOTS.find((s) => s.row === 4 && (s.press?.[1] ?? 0) > 0)!;
    expect(press, "row 4 at the press").toBeDefined();
    expect(press.walk![0]).toBe(1);
    expect(SHOTS.find((s) => s.row === 7)!.ice![0]).toBe(1);
    expect(SHOTS.find((s) => s.row === 9)!.ice![1]).toBeLessThan(0.15);
    expect(SHOTS.find((s) => s.row === 22)!.thermal).toBe(true);
    expect(SHOTS.find((s) => s.row === 29)!.set).toBe("jadar");
    expect(SHOTS.find((s) => s.row === 1)!.mist).toBeGreaterThan(0);
  });
  it("lights: the daylight pack's warm day on Ok and its plaque (the mist on the slope, row 1), the interior evening in the room", () => {
    for (const s of SHOTS) {
      if (s.scene === "ok" || s.scene === "skjoldur") expect(s.light, `shot ${s.id}`).toBe(s.row === 1 ? "mist" : "warmday");
      if (s.scene === "herbergi") expect(s.light, `shot ${s.id}`).toBe("evening");
    }
  });
  it("the ceremony's people are there only where a shot asks for them (rows 3 and 4), not in any other 2019 shot", () => {
    for (const s of SHOTS) expect(!!s.crowd, `row ${s.row}`).toBe(s.row === 3 || s.row === 4);
  });
  it("outdoor keys come from beside or behind the lens's shoulder (az 100-130, el 22-32); the sampler takes the table's, the aerials over the shield (rows 3, 7, 9) only lowered to el 16", () => {
    for (const k of ["ok", "skjoldur", "jadar"] as const) {
      expect(Math.abs(KEYS[k].az), k).toBeGreaterThanOrEqual(100);
      expect(Math.abs(KEYS[k].az), k).toBeLessThanOrEqual(130);
      expect(KEYS[k].el, k).toBeGreaterThanOrEqual(22);
      expect(KEYS[k].el, k).toBeLessThanOrEqual(32);
    }
    for (const s of SHOTS) expect(keyOf(s), `row ${s.row}`).toEqual([3, 7, 8, 9].includes(s.row!) ? { ...KEYS[s.set ?? s.scene], el: 16 } : KEYS[s.set ?? s.scene]);
  });
});

describe("kafli03 set builders", () => {
  let B: Record<string, (seed: number) => THREE.Object3D>;
  beforeAll(async () => {
    fakeCanvas();
    const k = await import("../src/kaflar/kafli03/build");
    const p = await import("../src/kaflar/kafli03/props");
    const { buildHerbergi } = await import("../src/shared/sets/herbergi");
    B = {
      ok: (seed) => k.buildOk({ seed }),
      ice: (seed) => k.buildIceCap({ seed }),
      stone: (seed) => k.buildStone({ seed }),
      edge: (seed) => k.buildEdge({ seed }),
      far: (seed) => k.buildFar({ seed }),
      cocoon: (seed) => p.buildCocoon({ seed, n: 3 }),
      bundle: (seed) => p.buildBundle({ seed }),
      herbergi: (seed) => buildHerbergi({ seed, season: "haust", city: "akureyri", lamp: true, radiator: false, torch: false }),
    };
  });
  it("every builder gives the same geometry for the same seed", () => {
    for (const [name, build] of Object.entries(B)) {
      const a = digest(build(7)), b = digest(build(7));
      expect(a.length, name).toBeGreaterThan(0);
      expect(b, name).toEqual(a);
    }
  });
  it("the seeded ones (the mountain, the stone, the melting edge, the far land) change with the seed", () => {
    for (const name of ["ok", "stone", "edge", "far"]) expect(digest(B[name](8)), name).not.toEqual(digest(B[name](7)));
  });
  it("the cocoon grows with each duvet piled on", async () => {
    const { buildCocoon } = await import("../src/kaflar/kafli03/props");
    const size = (n: number) => new THREE.Box3().setFromObject(buildCocoon({ seed: 3, n })).getSize(new THREE.Vector3());
    expect(size(3).x).toBeGreaterThan(size(1).x);
    expect(size(5).y).toBeGreaterThan(size(3).y);
  });
});

describe("kafli03 world contract", () => {
  it("Ok: the summit is the top; the shield falls away all round; the stone sits on the ground", () => {
    for (const a of [0, 1, 2, 3, 4, 5]) {
      const c = Math.cos(a), s = Math.sin(a);
      expect(okHeight(800 * c, 800 * s)).toBeLessThan(okHeight(150 * c, 150 * s));
      expect(okHeight(3000 * c, 3000 * s)).toBeLessThan(okHeight(800 * c, 800 * s) - 100);
    }
    expect(STONE.at[1]).toBeCloseTo(okHeight(STONE.at[0], STONE.at[2]), 6);
  });
  it("the ice cap: thick at k = 1 over the summit, thinner as k falls, a few patches at k = 0.05, none at 0", () => {
    expect(iceThick(ICE.cx, ICE.cz, 1)).toBeGreaterThan(40);
    const cover = (k: number) => {
      let n = 0, on = 0;
      for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) {
        const x = ICE.cx + (i / 20) * ICE.R, z = ICE.cz + (j / 20) * ICE.R;
        if (Math.hypot(x - ICE.cx, z - ICE.cz) > 0.8 * ICE.R) continue;
        n++; if (iceThick(x, z, k) > 0.3) on++;
      }
      return on / n;
    };
    expect(cover(1)).toBeGreaterThan(0.9);
    expect(cover(0.05)).toBeGreaterThan(0);
    expect(cover(0.05)).toBeLessThan(0.08);
    expect(cover(0)).toBe(0);
    for (let i = 0; i < 60; i++) {
      const x = ICE.cx + (Math.sin(i * 1.7) * 0.9) * ICE.R, z = ICE.cz + (Math.cos(i * 2.3) * 0.9) * ICE.R;
      for (let k = 0.05; k <= 1; k += 0.05) expect(iceThick(x, z, k)).toBeGreaterThanOrEqual(iceThick(x, z, k - 0.05) - 1e-9);
    }
  });
  it("the arrows lie on the ice and creep outward (row 7)", () => {
    expect(N_ARROWS).toBeGreaterThanOrEqual(5);
    for (let i = 0; i < N_ARROWS; i++) {
      const a = arrowAt(i, 0), b = arrowAt(i, 2);
      const ra = Math.hypot(a.at[0] - ICE.cx, a.at[2] - ICE.cz), rb = Math.hypot(b.at[0] - ICE.cx, b.at[2] - ICE.cz);
      expect(rb, `arrow ${i}`).toBeGreaterThan(ra);
      expect(a.at[1], `arrow ${i} above the ice`).toBeGreaterThan(okHeight(a.at[0], a.at[2]) + iceThick(a.at[0], a.at[2], 1));
      expect(Math.hypot(a.dir[0], a.dir[1])).toBeCloseTo(1, 9);
    }
  });
  it("the hikers walk up the slope in single file, on the ground, the leader highest (row 1)", () => {
    expect(N_HIKERS).toBeGreaterThanOrEqual(10);
    for (const t of [0, 3]) {
      for (let i = 0; i < N_HIKERS; i++) {
        const h = hikerAt(i, t);
        expect(h.at[1]).toBeCloseTo(okHeight(h.at[0], h.at[2]), 6);
        if (i) expect(h.at[1], `hiker ${i}`).toBeLessThan(hikerAt(i - 1, t).at[1]);
      }
    }
    expect(hikerAt(0, 3).at[1]).toBeGreaterThan(hikerAt(0, 0).at[1]); // uphill over time
    expect(HIKE.speed).toBeGreaterThan(0.3);
  });
  it("about a hundred people stand in a ring round the stone, adults and children, none on the stone (row 4)", () => {
    const C = crowd();
    expect(C.length).toBeGreaterThanOrEqual(90);
    expect(C.length).toBeLessThanOrEqual(110);
    expect(C.filter((p) => p.kid).length).toBeGreaterThanOrEqual(10);
    for (const p of C) {
      const d = Math.hypot(p.at[0] - STONE.at[0], p.at[2] - STONE.at[2]);
      expect(d).toBeGreaterThan(RING.r0 - 0.01);
      expect(d).toBeLessThan(RING.r0 + RING.rows * RING.gap + 1);
      expect(p.at[1]).toBeCloseTo(okHeight(p.at[0], p.at[2]), 6);
    }
  });
  it("two kids carry the plaque from the ring to the stone's face and press it there (row 4)", () => {
    const d = (w: number) => { const k = kidsAt(w, 0); return Math.hypot(k.plaque[0] - PLAQUE.at[0], k.plaque[2] - PLAQUE.at[2]); };
    expect(d(0)).toBeGreaterThan(RING.r0 - 2);
    for (let w = 0.1; w <= 1.0001; w += 0.1) expect(d(w)).toBeLessThanOrEqual(d(w - 0.1) + 1e-9);
    const pressed = kidsAt(1, 1).plaque;
    expect(Math.hypot(pressed[0] - PLAQUE.at[0], pressed[1] - PLAQUE.at[1], pressed[2] - PLAQUE.at[2])).toBeLessThan(0.02);
    const k = kidsAt(0.5, 0);
    expect(Math.hypot(k.a[0] - k.b[0], k.a[2] - k.b[2])).toBeGreaterThan(PLAQUE.w); // one each side of it
  });
  it("the plaque: its title, the letter, the last sentence on its own lines, and 415 ppm at the bottom (rows 6, 30, 31)", () => {
    expect(PLAQUE_LINES[0].kind).toBe("title");
    const foot = PLAQUE_LINES[PLAQUE_LINES.length - 1];
    expect(foot.kind).toBe("ppm");
    expect(foot.text).toContain("415");
    expect(LAST_SENTENCE).toEqual(["Aðeins", "þú", "veist", "hvort", "við", "gerðum", "eitthvað."]);
    const body = PLAQUE_LINES.filter((l) => l.kind === "body").map((l) => l.text).join(" ");
    expect(body).toContain("Á næstu 200 árum");
    expect(PLAQUE_LINES.some((l) => l.text.includes("2019"))).toBe(true);
  });
  it("faces per row in the room: Sóley curious with the tablet (12), Kári sure, pointing up (16), snug (21, 27), sweaty while Kári laughs and piles on duvets (28)", () => {
    expect(FACES(12, 0.5)).toMatchObject({ soley: "curious", tablet: true }); // (forvitin: open eyes, the whistle's round mouth)
    expect(FACES(12, 0.5).soleyY ?? 0).toBeLessThanOrEqual(0.6);
    expect(FACES(16, 0.5)).toMatchObject({ kari: "grin", point: true });
    expect(FACES(21, 0.5).soley).toBe("smile_closed");
    expect(FACES(27, 0.5).soley).toBe("relief");
    expect(FACES(28, 0.5)).toMatchObject({ soley: "pained", kari: "laugh" });
  });
  it("the hikers' spur climbs at a steady 15-19 degrees along the path (no brow hides the line)", () => {
    for (let s = 180; s < 290; s += 5) {
      const a = hikePath(s), b = hikePath(s + 5), g = (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[2] - a[2]);
      expect(g, `s ${s}`).toBeGreaterThanOrEqual(Math.tan((15 * Math.PI) / 180));
      expect(g, `s ${s}`).toBeLessThanOrEqual(Math.tan((19 * Math.PI) / 180));
    }
  });
  it("the kids' hands are on the plaque's two edges, within an arm's reach of each kid's shoulder (row 4)", () => {
    for (const [w, p] of [[0.3, 0], [0.7, 0], [1, 0.6]]) {
      const k = kidsAt(w, p), [ha, hb] = k.hands;
      for (const h of [ha, hb]) expect(Math.abs(h[1] - k.plaque[1]), `w ${w} p ${p}`).toBeLessThan(PLAQUE.h / 2 + 1e-6);
      expect(Math.hypot(ha[0] - hb[0], ha[1] - hb[1], ha[2] - hb[2])).toBeCloseTo(PLAQUE.w, 2);
      for (const [kid, h] of [[k.a, ha], [k.b, hb]] as const) {
        const shoulder: [number, number, number] = [kid[0], kid[1] + 1.12, kid[2]];
        expect(Math.hypot(h[0] - shoulder[0], h[1] - shoulder[1], h[2] - shoulder[2]), `reach, w ${w} p ${p}`).toBeLessThan(0.75);
      }
    }
  });
  it("Langjökull sits on the land (its foot sunk into the far highland, not floating) and is a big dome, 5-6.5 km across its radius", () => {
    const [x, y, z] = LANGJOKULL.at;
    expect(LANGJOKULL.R).toBeGreaterThanOrEqual(5000); expect(LANGJOKULL.R).toBeLessThanOrEqual(6500);
    for (let a = 0; a < 6.28; a += 0.5) {
      const ex = x + Math.cos(a) * LANGJOKULL.R, ez = z + Math.sin(a) * LANGJOKULL.R;
      expect(y, `rim bearing ${a.toFixed(1)}`).toBeLessThanOrEqual(farHeight(ex, ez) - 10);
    }
    expect(LANGJOKULL.top).toBeGreaterThan(farHeight(x, z) + 300);
  });
  it("Ok reads as a mountain from the air: the crater's rim stands > 4 m over the ground outside it; no ice patch in the crater (its lake shows)", () => {
    for (let a = 0; a < 6.28; a += 0.4) {
      const rim = okHeight(CRATER.x + Math.cos(a) * CRATER.r * 1.05, CRATER.z + Math.sin(a) * CRATER.r * 1.05);
      const out = okHeight(CRATER.x + Math.cos(a) * CRATER.r * 1.6, CRATER.z + Math.sin(a) * CRATER.r * 1.6);
      expect(rim - out, `bearing ${a.toFixed(1)}`).toBeGreaterThan(4);
    }
    for (const [hx, hz] of HOLLOWS) expect(Math.hypot(hx - CRATER.x, hz - CRATER.z)).toBeGreaterThan(CRATER.r * 1.2);
  });
  it("Ok's ground carries no detail finer than its mesh past the crown: between two ring vertices it stays near the straight line the mesh draws (no moire stripes, rows 3 and 7-9)", () => {
    for (const [r0, r1] of [[450, 900], [900, 3000]]) {
      let s2 = 0; const n = 2000;
      for (let i = 0; i < n; i++) {
        const r = r0 + (r1 - r0) * ((i * 0.618) % 1), a = i * 2.399, d = Math.max(2.5, 0.0105 * r); // (buildOk's spacing)
        const x = Math.cos(a) * r, z = Math.sin(a) * r, ux = -Math.sin(a), uz = Math.cos(a);
        const e = okHeight(x + (ux * d) / 2, z + (uz * d) / 2) - 0.5 * (okHeight(x, z) + okHeight(x + ux * d, z + uz * d));
        s2 += (e * e) / n;
      }
      expect(Math.sqrt(s2), `${r0}-${r1} m`).toBeLessThan(0.15);
    }
  });
  it("Ok's palette: cool grey (no warm cast), the crown paler than the flanks by >= 0.15 in luma, moss sparse and only low down, none on the crown", async () => {
    fakeCanvas();
    const { groundCol } = await import("../src/kaflar/kafli03/build");
    const c = new THREE.Color(), Y = (k: THREE.Color) => 0.2126 * k.r + 0.7152 * k.g + 0.0722 * k.b;
    const ring = (r: number, slope: number) => {
      let y = 0, moss = 0, warm = 0; const n = 360;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283; groundCol(Math.cos(a) * r, Math.sin(a) * r, 0, slope, 1, c);
        y += Y(c) / n; if (c.g - Math.max(c.r, c.b) > 0.04) moss++; if (c.r > c.b + 0.02) warm++;
      }
      return { y, moss: moss / n, warm: warm / n };
    };
    const crown = ring(250, 0.03), flank = ring(2200, 0.22);
    expect(crown.y - flank.y).toBeGreaterThanOrEqual(0.15);
    expect(crown.moss).toBe(0);
    expect(flank.moss).toBeGreaterThan(0); expect(flank.moss).toBeLessThan(0.3);
    expect(crown.warm + flank.warm).toBe(0);
  });
  it("stateOf ramps the ice, the arrows, the walk and the duvets over a shot; the far set and the edge exist", () => {
    const s: ShotDef = { id: 1, a: 100, b: 140, scene: "ok", light: "warmday", ice: [1, 0.2], arrows: [1, 0], walk: [0, 1], duvets: [2, 5] };
    expect(stateOf(s, 100)).toMatchObject({ ice: 1, arrows: 1, walk: 0, duvets: 2 });
    expect(stateOf(s, 139).ice).toBeCloseTo(0.2, 9);
    expect(stateOf(s, 139).duvets).toBe(5);
    const q: ShotDef = { id: 2, a: 0, b: 20, scene: "ok", light: "warmday" };
    expect(stateOf(q, 10)).toMatchObject({ ice: 0, arrows: 0, walk: 0, press: 0, lit: 0, words: 0, duvets: 1, thermal: false });
    expect(EDGE.length).toBe(3);
    expect(Math.hypot(LANGJOKULL.at[0], LANGJOKULL.at[2])).toBeGreaterThan(8000);
  });
});

describeDaylightChapter({
  nn: "03", story: async () => (await import("../src/kaflar/kafli03/story")) as never, world: async () => (await import("../src/kaflar/kafli03/world")) as never,
  indoor: (s) => s.scene === "herbergi", aerial: [3, 7, 8, 9],
});
describe("kafli03 mist (row 1)", () => {
  it("the mist light, its fog thick: the slope and the line's far end dissolve, the ink with them (no mist wall)", async () => {
    fakeCanvas();
    const w = await import("../src/kaflar/kafli03/world");
    expect(SHOTS.find((s) => s.row === 1)!.light).toBe("mist");
    expect(w.FOG.mist[1]).toBeLessThanOrEqual(120);
  });
});
