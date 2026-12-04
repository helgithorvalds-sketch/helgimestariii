// The light presets (shared/look/lights.ts, grade.ts) are opt-in: a new one (Kafli 2's overcast winter, Task 2.1)
// never changes the presets the finished films use, and it reads as what it is named for.
import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import * as THREE from "three";
import { LIGHTS, LOOK, DAYLIGHT, type Light } from "../src/shared/look/lights";
import { GRADES, GRADE_STRENGTH, tintRGB } from "../src/shared/look/grade";

/** sha256 of the day / golden / night / eruption presets, world looks, grades and grade strengths before Task 2.1 */
const FINISHED = "2e4f5c66951470e2d673dcf87c6cfd1411298183746bd2eeb93ab3b150f443af";
/** sha256 of the evening preset, world look, grade and strength as frozen after Task 3.1 round 2 */
const EVENING = "a8a6451e8ff8117515b8da1f92b993e2e3641d02da26bd78ffc77b2584e78bf0";
const sat = (hex: string) => { const c = new THREE.Color(hex); const hsl = { h: 0, s: 0, l: 0 }; c.getHSL(hsl); return hsl.s; };

describe("light presets", () => {
  it("the finished films' presets are byte-for-byte as they were", () => {
    const ks = ["day", "golden", "night", "eruption"] as const;
    const pick = (o: Record<string, unknown>) => Object.fromEntries(ks.map((k) => [k, o[k]]));
    const s = JSON.stringify({ L: pick(LIGHTS), K: pick(LOOK), G: pick(GRADES), S: pick(GRADE_STRENGTH) });
    expect(createHash("sha256").update(s).digest("hex")).toBe(FINISHED);
  });
  it("the room's evening (Kafli 3; reused by Kafli 4's hall and chapters 5 and 10) is final after Task 3.1 round 2: frozen", () => {
    const s = JSON.stringify({ L: LIGHTS.evening, K: LOOK.evening, G: GRADES.evening, S: GRADE_STRENGTH.evening });
    expect(createHash("sha256").update(s).digest("hex")).toBe(EVENING);
  });
  it("every light has a preset, a world look, a grade and a strength", () => {
    for (const l of Object.keys(LIGHTS) as Light[]) {
      expect(LOOK[l], l).toBeDefined();
      expect(GRADES[l], l).toBeDefined();
      expect(GRADE_STRENGTH[l], l).toBeGreaterThan(0);
      const e = LOOK[l].sky.e;
      expect(e.length).toBe(5);
      e.slice(1).forEach((v, i) => expect(v, l).toBeGreaterThan(e[i]));
    }
  });
  it("overcast winter: a weak, high, cool key; soft shadows; a pale grey sky; less colour than day", () => {
    const O = LIGHTS.overcast, D = LIGHTS.day;
    expect(O.sunI).toBeLessThan(D.sunI);
    const contrast = (L: typeof O) => L.lit.reduce((a, b) => a + b) / L.shade.reduce((a, b) => a + b);
    expect(contrast(O)).toBeLessThan(contrast(D) * 0.75);
    expect(O.lit[2]).toBeGreaterThan(O.lit[0]); // cool
    for (const c of LOOK.overcast.sky.c) expect(sat(c), c).toBeLessThan(0.35);
    expect(LOOK.overcast.sat).toBeLessThan(LOOK.day.sat);
    expect(GRADES.overcast.sat[1]).toBeLessThan(GRADES.day.sat[1]);
  });
  it("cabin daylight: the day through a windscreen: warm, softer shade than outside, no hard shadows on the cast", () => {
    const B = (LIGHTS as Record<string, typeof LIGHTS.day>).cabin, D = LIGHTS.day;
    expect(B, "cabin preset").toBeDefined();
    const contrast = (L: typeof D) => L.lit.reduce((a, b) => a + b) / L.shade.reduce((a, b) => a + b);
    expect(contrast(B)).toBeLessThan(contrast(D) * 0.65);  // the cabin is lit by the whole sky, not a key
    expect(B.lit[0]).toBeGreaterThan(B.lit[2]);              // warm (upholstery bounce, low sun)
    expect(B.shade[2]).toBeLessThan(B.shade[0] + 0.05);      // shade is not the outdoor navy
    expect(B.actorShadow).toBe(false);
  });
  it("interior evening (Kafli 3 room, reused by 5 and 10): a warm lamp key, a cool dusk shade, shadows from the cast", () => {
    const E = (LIGHTS as Record<string, typeof LIGHTS.day>).evening, D = LIGHTS.day;
    expect(E, "evening preset").toBeDefined();
    expect(E.lit[0]).toBeGreaterThan(E.lit[2] * 1.4);        // lamp-warm
    expect(E.shade[2]).toBeGreaterThan(E.shade[0] * 1.2);    // dusk-cool through the window
    expect(E.sunI).toBeLessThan(D.sunI);
    expect(E.actorShadow).toBe(true);                        // the kids throw shadows on the wall
    expect((GRADES as Record<string, unknown>).evening).toBeDefined();
  });
  it("1930 (Kafli 4, fortid): a daylight preset whose grade is a warm sepia: less colour than the clear day, warm mids and highlights, lifted blacks, a heavier vignette", () => {
    expect(DAYLIGHT).toContain("fortid");
    const G = GRADES.fortid, C = GRADES.clearday;
    expect(G.sat[1]).toBeLessThan(C.sat[1] - 0.15);
    for (const t of [G.tintM, G.tintH]) { const v = tintRGB(...t); expect(v.x - v.z, "warm").toBeGreaterThan(0.03); }
    expect(G.ky[0]).toBeGreaterThan(0.02);
    expect(G.vig[0]).toBeGreaterThan(C.vig[0]);
    expect(GRADE_STRENGTH.fortid).toBeGreaterThan(0);
  });
  it("V1: every daylight preset's shade and lift are near-neutral (blue over red <= 10 %, lift <= 0.025), so shade on grey ground reads grey, not violet", () => {
    for (const l of DAYLIGHT) {
      const { shade, lift } = LIGHTS[l];
      expect(shade[2] / shade[0], l).toBeLessThanOrEqual(1.1);
      expect(lift[2] - lift[0], l).toBeLessThanOrEqual(0.025);
    }
  });
  it("aurora green (Kafli 5, spec 7.5): a night with a green key from the sky, deep teal-navy shade (never violet), no magenta anywhere; not a daylight preset", () => {
    const A = (LIGHTS as Record<string, typeof LIGHTS.day>).aurora, K = (LOOK as Record<string, typeof LOOK.day>).aurora;
    expect(A, "aurora preset").toBeDefined(); expect(K, "aurora look").toBeDefined();
    expect(DAYLIGHT).not.toContain("aurora");
    // the key: green over red and blue (the aurora's light), dim like a night
    expect(A.lit[1]).toBeGreaterThan(A.lit[0] * 1.3); expect(A.lit[1]).toBeGreaterThan(A.lit[2]);
    expect(A.lit[1]).toBeLessThan(1.1);
    // the shade: a deep teal-navy, its green never under its red (violet is red + blue over green)
    expect(A.shade[1]).toBeGreaterThanOrEqual(A.shade[0]); expect(Math.max(...A.shade)).toBeLessThan(0.3);
    expect(A.lift[1]).toBeGreaterThanOrEqual(A.lift[0]);
    // no magenta: no colour of the preset or its look has both red and blue over green
    const mag = (hex: string) => { const c = new THREE.Color(hex); return c.r > c.g + 0.02 && c.b > c.g + 0.02; };
    const hexes = [A.top, A.hor, A.fog, A.sky, A.ground, A.sunCol, ...K.sky.c, K.cloud.lit, K.cloud.mid, K.cloud.shade, K.water.near, K.water.mid, K.water.far, K.water.crest, K.water.glint];
    for (const h of hexes) expect(mag(h), h).toBe(false);
    const v3 = (c: number[]) => c[0] > c[1] + 0.02 && c[2] > c[1] + 0.02;
    expect(v3(A.charTint)).toBe(false); expect(v3(A.sideTint)).toBe(false); expect(v3(A.lit)).toBe(false);
    // a dark night sky, a touch of teal at its horizon
    const lum = (hex: string) => { const c = new THREE.Color(hex).convertLinearToSRGB(); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };
    for (const h of K.sky.c) expect(lum(h), h).toBeLessThan(0.3);
    expect(A.fog).toBe(K.sky.c[0]);
    // faces dimmer than by day; the grade never pushes the shadows or mids toward magenta (Cr <= 0)
    expect(A.charGain!).toBeLessThan(1);
    const G = (GRADES as Record<string, typeof GRADES.day>).aurora;
    expect(G).toBeDefined(); expect(GRADE_STRENGTH.aurora).toBeGreaterThan(0);
    expect(G.tintS[1]).toBeLessThanOrEqual(0); expect(G.tintM[1]).toBeLessThanOrEqual(0);
  });
  it("Kafli 4's machine hall (salur): a warm interior of its own, its shade near-neutral (not the evening's violet); not a daylight preset", () => {
    const H = (LIGHTS as Record<string, typeof LIGHTS.day>).salur;
    expect(H, "salur preset").toBeDefined();
    expect(H.lit[0]).toBeGreaterThan(H.lit[2] * 1.2);
    expect(H.shade[2] / H.shade[0]).toBeLessThanOrEqual(1.05);
    expect(DAYLIGHT).not.toContain("salur");
    expect((GRADES as Record<string, unknown>).salur).toBeDefined();
  });
  it("Kafli 7's street-lamp night (gotuljos): the pilot's night sky and fog with a warm lamp key; navy shade (green never under red: no violet); no magenta; not a daylight preset", () => {
    const G = (LIGHTS as Record<string, typeof LIGHTS.day>).gotuljos, K = (LOOK as Record<string, typeof LOOK.day>).gotuljos, N = LIGHTS.night;
    expect(G, "gotuljos preset").toBeDefined(); expect(K, "gotuljos look").toBeDefined();
    expect(DAYLIGHT).not.toContain("gotuljos");
    expect(G.lit[0]).toBeGreaterThan(G.lit[2] * 1.6);                   // sodium-warm lamps
    expect(G.shade[1]).toBeGreaterThanOrEqual(G.shade[0]); expect(G.shade[2]).toBeGreaterThan(G.shade[0] * 1.6); // navy, not violet
    expect(Math.max(...G.shade)).toBeLessThan(0.3);
    expect(G.fog).toBe(N.fog); expect(K.sky.c).toEqual(LOOK.night.sky.c); // the pilot's night
    const mag = (hex: string) => { const c = new THREE.Color(hex); return c.r > c.g + 0.02 && c.b > c.g + 0.02 && c.r > 0.15; };
    for (const h of [G.top, G.hor, G.fog, G.sky, G.ground, ...K.sky.c, K.cloud.mid]) expect(mag(h), h).toBe(false);
    const Gr = (GRADES as Record<string, typeof GRADES.day>).gotuljos;
    expect(Gr).toBeDefined(); expect(GRADE_STRENGTH.gotuljos).toBeGreaterThan(0);
    expect(Gr.tintS[1]).toBeLessThanOrEqual(0); expect(Gr.tintM[1]).toBeLessThanOrEqual(0.004);
    expect(G.charGain!).toBeLessThan(1);
  });
  it("Kafli 7's dusk (rokkur): a daylight-pack preset (the puffin slope and the aerial at dusk): a peach horizon to a deep blue top, dimmer than the clear day, the warmth in the grade", () => {
    const R = (LIGHTS as Record<string, typeof LIGHTS.day>).rokkur, K = (LOOK as Record<string, typeof LOOK.day>).rokkur;
    expect(R, "rokkur preset").toBeDefined(); expect(K, "rokkur look").toBeDefined();
    expect(DAYLIGHT).toContain("rokkur");
    expect(R.lit[0] + R.lit[1] + R.lit[2]).toBeLessThan(LIGHTS.clearday.lit[0] + LIGHTS.clearday.lit[1] + LIGHTS.clearday.lit[2]);
    const c0 = new THREE.Color(K.sky.c[0]), c4 = new THREE.Color(K.sky.c[4]);
    expect(c0.r).toBeGreaterThan(c0.b);                                     // a warm horizon
    expect(c4.b).toBeGreaterThan(c4.r * 1.5);                                // a deep blue top
    const v = tintRGB(...GRADES.rokkur.tintH); expect(v.x - v.z, "warm highlights").toBeGreaterThan(0.02);
  });
  it("Kafli 7's underwater: a blue-green key from the surface above, deep blue shade and fog (the water), caustics; no magenta; not a daylight preset", () => {
    const U = (LIGHTS as Record<string, typeof LIGHTS.day>).underwater, K = (LOOK as Record<string, typeof LOOK.day>).underwater;
    expect(U, "underwater preset").toBeDefined(); expect(K, "underwater look").toBeDefined();
    expect(DAYLIGHT).not.toContain("underwater");
    expect(U.el).toBeGreaterThanOrEqual(55);                                 // from above, through the surface
    expect(U.lit[2]).toBeGreaterThan(U.lit[0] * 1.4); expect(U.lit[1]).toBeGreaterThan(U.lit[0] * 1.3); // red is the first colour the water takes
    expect(U.shade[2]).toBeGreaterThan(U.shade[0] * 2);
    expect(U.caustics, "caustics").toBeDefined();
    expect(U.caustics!.strength).toBeGreaterThan(0); expect(U.caustics!.scale).toBeGreaterThan(0);
    expect(U.fog).toBe(K.sky.c[0]);                                          // the water's own colour, level with the lens
    const lum = (hex: string) => { const c = new THREE.Color(hex).convertLinearToSRGB(); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };
    K.sky.c.slice(1).forEach((h, i) => expect(lum(h), h).toBeGreaterThan(lum(K.sky.c[i])));  // brighter toward the surface overhead
    const mag = (hex: string) => { const c = new THREE.Color(hex); return c.r > c.g + 0.02 && c.b > c.g + 0.02; };
    for (const h of [U.top, U.hor, U.fog, U.sky, U.ground, U.sunCol, ...K.sky.c]) expect(mag(h), h).toBe(false);
    const G = (GRADES as Record<string, typeof GRADES.day>).underwater;
    expect(G).toBeDefined(); expect(G.tintS[1]).toBeLessThanOrEqual(0); expect(G.tintM[1]).toBeLessThanOrEqual(0);
    for (const l of ["day", "golden", "night", "eruption", "evening", "clearday", "warmday", "mist", "fortid", "salur", "aurora", "overcast", "cabin"] as Light[]) expect(LIGHTS[l].caustics, l).toBeUndefined();
  });
});

