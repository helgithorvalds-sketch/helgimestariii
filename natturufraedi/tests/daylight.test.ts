// The daylight pack (Task 0.3: shared/look/macro.ts, ink.ts, lights.ts, grade.ts, rig.ts): an opt-in simplification
// layer for daylight worlds, the way the pilot simplifies with darkness and Geysir with depth of field and smooth
// ground (.superpowers/sdd/.../task-3.1-review-1.md, "Daylight pattern"). Ground detail fades to its mean colour with
// distance, painted macro shapes stay soft (the texture budget), ink fades into a daylight fog, the fog is the sky's own
// horizon colour (a mid blue, never white), the key is near-neutral with the shade lifted, and every outdoor shot has
// depth of field. Kafli 1 and Geysir never opt in (tools/regress.sh proves their pixels); Kafli 2 and 3 do.
import { describe, it, expect, afterEach } from "vitest";
import * as THREE from "three";
import { recordCanvas, cssAlpha, fakeCanvas } from "./helpers/canvas";
import { withMacro, detailK, fadedGround, budgetMacroTex, MACRO_ALPHA, type MacroFade } from "../src/shared/look/macro";
import { InkPass, INK_FOG, INK_FOG_START } from "../src/shared/look/ink";
import { LIGHTS, LOOK, DAYLIGHT, type Light } from "../src/shared/look/lights";
import { GRADES, GRADE_STRENGTH, tintRGB } from "../src/shared/look/grade";
import { applyLook, daylightDof, DAYLIGHT_DOF } from "../src/shared/look/rig";

/** a shader as three hands it to onBeforeCompile, with the chunks withMacro edits */
const stubShader = () => ({
  uniforms: {} as Record<string, THREE.IUniform>,
  vertexShader: "#include <common>\nvoid main() {\n#include <begin_vertex>\n#include <project_vertex>\n}",
  fragmentShader: "#include <common>\nvoid main() {\n#include <map_fragment>\n}",
});
const compile = (m: THREE.Material) => { const sh = stubShader(); m.onBeforeCompile(sh as never, {} as never); return sh; };
const FADE: MacroFade = { micro: [25, 60], macro: [600, 2000] };

describe("ground detail fade (macro.ts withMacro fade)", () => {
  it("without fade, the program is the one before the pack, line for line", () => {
    const m = withMacro(new THREE.MeshLambertMaterial(), new THREE.Texture(), "t0");
    const sh = compile(m);
    expect(sh.fragmentShader).toContain("diffuseColor.rgb *= texture2D(sandMacro, vSandW / 300.0).rgb * (0.7 + 0.8 * texture2D(sandMacro, vSandW.yx / 83.0 + 0.37).rgb);");
    expect(sh.fragmentShader).not.toContain("macroFade");
    expect(sh.vertexShader).not.toContain("vMacroD");
    expect(sh.uniforms.macroFade).toBeUndefined();
    expect(m.customProgramCacheKey().endsWith("|t0")).toBe(true);
  });
  it("with fade: the micro map and both macro octaves lerp to their texture's mean (its last mip) by view distance", () => {
    const m = withMacro(new THREE.MeshLambertMaterial(), new THREE.Texture(), "t1", 300, 83, { fade: FADE });
    const sh = compile(m);
    expect((sh.uniforms.macroFade.value as THREE.Vector4).toArray()).toEqual([25, 60, 600, 2000]);
    expect(sh.vertexShader).toContain("vMacroD = length((modelViewMatrix * vec4(transformed, 1.0)).xyz);");
    // the micro map (the material's own) mixes from its mean to its texel by the micro band, the macro by the macro band
    expect(sh.fragmentShader).toContain("mix(textureLod(map, vMapUv, MACRO_MEAN_LOD), texture2D(map, vMapUv), 1.0 - smoothstep(macroFade.x, macroFade.y, vMacroD))");
    expect(sh.fragmentShader).toContain("1.0 - smoothstep(macroFade.z, macroFade.w, vMacroD)");
    expect(sh.fragmentShader).toContain("textureLod(sandMacro, vec2(0.5), MACRO_MEAN_LOD)");
    expect(sh.fragmentShader).not.toContain("#include <map_fragment>"); // replaced, not doubled
    // a faded material never shares a program with an unfaded one of the same tag
    const plain = withMacro(new THREE.MeshLambertMaterial(), new THREE.Texture(), "t1");
    expect(m.customProgramCacheKey()).not.toBe(plain.customProgramCacheKey());
  });
  it("the shader's twin: full detail up to near, the mean colour from far on (micro and macro), smooth between", () => {
    for (const band of [FADE.micro, FADE.macro]) {
      expect(detailK(0, band)).toBe(1);
      expect(detailK(band[0], band)).toBe(1);
      expect(detailK(band[1], band)).toBe(0);
      expect(detailK(band[1] * 3, band)).toBe(0);
      let prev = 1;
      for (let d = band[0]; d <= band[1]; d += (band[1] - band[0]) / 20) { const k = detailK(d, band); expect(k).toBeLessThanOrEqual(prev); prev = k; }
    }
    const s = { micro: 0.3, microMean: 0.7, macro: 1.2, macro2: 0.4, macroMean: 0.8 };
    const mean = 0.7 * 0.8 * (0.7 + 0.8 * 0.8);
    expect(fadedGround(2001, FADE, s)).toBeCloseTo(mean, 12);                  // beyond far: the means only
    expect(fadedGround(20000, FADE, { ...s, micro: 1, macro: 0.1 })).toBeCloseTo(mean, 12);
    expect(fadedGround(10, FADE, s)).toBeCloseTo(0.3 * 1.2 * (0.7 + 0.8 * 0.4), 12); // near: every texel
    expect(fadedGround(100, FADE, s)).toBeCloseTo(0.7 * 1.2 * (0.7 + 0.8 * 0.4), 12); // past micro, before macro
  });
});

describe("the texture budget (macro.ts budgetMacroTex)", () => {
  let rec: ReturnType<typeof recordCanvas> | null = null;
  afterEach(() => { rec?.restore(); rec = null; });
  it("soft painted shapes: every shape at alpha <= 0.15, whatever it asks for, and no rim strokes", () => {
    rec = recordCanvas();
    budgetMacroTex("test:budget1", "#a6a6a8", [
      { n: 12, rx: [40, 120], ry: [12, 30], rgb: [255, 255, 255], alpha: 0.4 },
      { n: 8, rx: [30, 80], ry: [20, 50], rgb: [60, 60, 66], alpha: 0.12 },
    ]);
    expect(MACRO_ALPHA).toBe(0.15);
    const [base, ...rest] = rec.log;
    expect(base.op).toBe("fillRect");
    expect(rest.length).toBeGreaterThan(20);
    expect(rec.log.filter((p) => p.op.startsWith("stroke"))).toEqual([]);
    for (const p of rest) expect(cssAlpha(p.style), p.style).toBeLessThanOrEqual(MACRO_ALPHA);
  });
});

describe("ink fog per light (ink.ts InkPass, scene.userData.ink)", () => {
  /** a renderer that takes every call InkPass.render makes and draws nothing */
  const stubRenderer = () => ({
    autoClear: true, shadowMap: { autoUpdate: true },
    getClearColor: (c: THREE.Color) => c, getClearAlpha: () => 1, setClearColor: () => {}, setRenderTarget: () => {}, clear: () => {}, render: () => {},
  }) as unknown as THREE.WebGLRenderer;
  const frame = (ink: InkPass, scene: THREE.Scene) => { ink.render(stubRenderer(), new THREE.WebGLRenderTarget(1, 1)); return ink.frameState; };
  it("the default is the pilot's 0.3 and the film's own fades (Kafli 1 and Geysir never set it)", () => {
    expect(INK_FOG).toBe(0.3);
    expect(INK_FOG_START).toBe(60);
    const scene = new THREE.Scene(), ink = new InkPass(scene, new THREE.PerspectiveCamera(), { fadeNear: 1500, fadeFar: 6000 });
    expect(frame(ink, scene)).toEqual({ fog: 0.3, fadeNear: 1500, fadeFar: 6000, fogStart: INK_FOG_START });
    const pilot = new InkPass(scene, new THREE.PerspectiveCamera());
    expect(frame(pilot, scene)).toEqual({ fog: 0.3, fadeNear: 150, fadeFar: 450, fogStart: 60 });
  });
  it("reads it every frame: a daylight shot's fog, fades and where its ink starts to fog; back to the defaults when a shot sets none", () => {
    const scene = new THREE.Scene(), ink = new InkPass(scene, new THREE.PerspectiveCamera(), { fadeNear: 1500, fadeFar: 6000 });
    scene.userData.ink = { fog: 0.85, fadeNear: 300, fadeFar: 2000, fogStart: 0 };
    expect(frame(ink, scene)).toEqual({ fog: 0.85, fadeNear: 300, fadeFar: 2000, fogStart: 0 });
    scene.userData.ink = { fog: 1 };
    expect(frame(ink, scene)).toEqual({ fog: 1, fadeNear: 1500, fadeFar: 6000, fogStart: 60 });
    delete scene.userData.ink;
    expect(frame(ink, scene)).toEqual({ fog: 0.3, fadeNear: 1500, fadeFar: 6000, fogStart: 60 });
  });
  it("applyLook writes it from the light (inkFog, fogging from the fog's own near) when a world hands it the scene, and clears it for a light without one", () => {
    const scene = new THREE.Scene();
    applyLook(LIGHTS.clearday, LOOK.clearday, { scene });
    expect(scene.userData.ink).toEqual({ fog: LIGHTS.clearday.inkFog, fogStart: 0 });
    applyLook(LIGHTS.clearday, LOOK.clearday, { scene, ink: { fadeNear: 400, fadeFar: 2500 } });
    expect(scene.userData.ink).toEqual({ fog: LIGHTS.clearday.inkFog, fogStart: 0, fadeNear: 400, fadeFar: 2500 });
    applyLook(LIGHTS.day, LOOK.day, { scene });
    expect(scene.userData.ink).toBeUndefined();
  });
});

/** on-screen luma (Rec. 709 weights on the sRGB values) and saturation ((max - min) / max), as the look reviews measure */
const luma = (hex: string) => { const c = new THREE.Color(hex).convertLinearToSRGB(); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };
const satv = (hex: string) => { const c = new THREE.Color(hex).convertLinearToSRGB(); const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b); return mx > 0 ? (mx - mn) / mx : 0; };

describe("the daylight presets (lights.ts DAYLIGHT, grade.ts)", () => {
  it("are new: a clear day, a warm (August) day and a mist; the finished films' four stay out of it", () => {
    expect([...DAYLIGHT].sort()).toEqual(["clearday", "mist", "warmday"]);
    for (const l of ["day", "golden", "night", "eruption"] as Light[]) { expect(DAYLIGHT).not.toContain(l); expect(LIGHTS[l].inkFog, l).toBeUndefined(); }
  });
  it("haze rule: the fog is the sky's horizon stop, a mid-saturated colour, never white", () => {
    for (const l of DAYLIGHT) {
      const fog = LIGHTS[l].fog;
      expect(fog.toLowerCase(), l).toBe(LOOK[l].sky.c[0].toLowerCase());
      expect(luma(fog), `${l} luma`).toBeLessThanOrEqual(0.8);
      expect(satv(fog), `${l} saturation`).toBeGreaterThanOrEqual(0.15);
    }
  });
  it("palette: a near-neutral key (|r - b| <= 0.08) and the shade lifted to >= [0.40, 0.40, 0.48]", () => {
    for (const l of DAYLIGHT) {
      const L = LIGHTS[l];
      expect(Math.abs(L.lit[0] - L.lit[2]), `${l} key`).toBeLessThanOrEqual(0.08);
      [0.4, 0.4, 0.48].forEach((v, i) => expect(L.shade[i], `${l} shade[${i}]`).toBeGreaterThanOrEqual(v));
      expect(LOOK[l].sat, `${l} albedo saturation`).toBeLessThanOrEqual(1.06);
    }
  });
  it("ink fog: daylight about 0.85, the mist 1.0", () => {
    expect(LIGHTS.clearday.inkFog).toBeCloseTo(0.85, 2);
    expect(LIGHTS.warmday.inkFog).toBeCloseTo(0.85, 2);
    expect(LIGHTS.mist.inkFog).toBe(1);
  });
  it("the warmth lives in the grade: the warm day's highlights lean warm, its shadows cool; every preset has a grade", () => {
    for (const l of DAYLIGHT) { expect(GRADES[l], l).toBeDefined(); expect(GRADE_STRENGTH[l], l).toBeGreaterThan(0); }
    const h = tintRGB(...GRADES.warmday.tintH), s = tintRGB(...GRADES.warmday.tintS);
    expect(h.x - h.z, "warm highlights").toBeGreaterThan(0.02);
    expect(s.z - s.x, "cool shadows").toBeGreaterThan(0);
    const c = tintRGB(...GRADES.clearday.tintH);
    expect(c.x - c.z, "clear day: a touch warm in the highlights").toBeGreaterThan(0);
  });
  it("the mist is soft: lit and shade close together, no actor shadows, a pale (not white) sky the colour of the fog", () => {
    const M = LIGHTS.mist, sum = (v: readonly number[]) => v[0] + v[1] + v[2];
    expect(sum(M.lit) / sum(M.shade)).toBeLessThan(1.6);
    expect(M.actorShadow).toBe(false);
    for (const c of LOOK.mist.sky.c) { expect(luma(c), c).toBeLessThanOrEqual(0.8); expect(satv(c), c).toBeGreaterThanOrEqual(0.1); }
  });
});

describe("depth of field outdoors (rig.ts daylightDof)", () => {
  it("a ground-level outdoor shot blurs cInf 6-10 about its subject; an aerial gets a tilt-shift cInf of about 6", () => {
    expect(DAYLIGHT_DOF.ground).toBeGreaterThanOrEqual(6);
    expect(DAYLIGHT_DOF.ground).toBeLessThanOrEqual(10);
    expect(DAYLIGHT_DOF.aerial).toBe(6);
    const at = (): [number, number, number] => [1, 2, 3];
    expect(daylightDof(40, at)).toEqual({ f: 40, cInf: DAYLIGHT_DOF.ground, focus: at });
    expect(daylightDof(40, at, "aerial")).toEqual({ f: 40, cInf: 6, focus: at });
    expect(daylightDof(40, at, "ground", 9.5).cInf).toBe(9.5);
  });
});

// ---------------- the chapters that opt in ----------------
type Shot = { id: number; a: number; b: number; light: Light; scene: string; set?: string; row?: number };
type Chapter = {
  nn: string; SHOTS: Shot[]; dofAt: (f: number) => { cInf: number; focus?: unknown }; keyOf: (s: never) => { az: number; el: number };
  indoor: (s: Shot) => boolean; weather: (s: Shot) => boolean; aerial: number[];
};
const chapters = async (): Promise<Chapter[]> => {
  fakeCanvas();
  const k2 = await import("../src/kaflar/kafli02/story"), k3 = await import("../src/kaflar/kafli03/story");
  return [
    { nn: "02", SHOTS: k2.SHOTS as Shot[], dofAt: k2.dofAt, keyOf: k2.keyOf as never, indoor: (s) => s.scene === "bill", weather: (s) => s.scene === "skafl", aerial: [3, 20] },
    { nn: "03", SHOTS: k3.SHOTS as Shot[], dofAt: k3.dofAt, keyOf: k3.keyOf as never, indoor: (s) => s.scene === "herbergi", weather: (s) => s.row === 1, aerial: [3, 7, 9] },
  ];
};

describe("Kafli 2 and 3 opt in", () => {
  it("every outdoor sunlit shot takes a daylight preset (the overcast winter yard keeps its own)", async () => {
    for (const ch of await chapters()) for (const s of ch.SHOTS) {
      if (ch.indoor(s) || (ch.nn === "02" && s.scene === "skafl")) continue;
      expect(DAYLIGHT, `Kafli ${ch.nn} shot ${s.id} (row ${s.row})`).toContain(s.light);
    }
  });
  it("Kafli 3's mist (row 1) is the mist light: its ink dissolves into the fog (no mist wall)", async () => {
    const k3 = (await chapters())[1];
    expect(k3.SHOTS.find((s) => s.row === 1)!.light).toBe("mist");
  });
  it("outdoor sampler shots have depth of field, cInf 6-10 on their subject; aerials about 6", async () => {
    for (const ch of await chapters()) for (const s of ch.SHOTS) {
      if (ch.indoor(s)) continue;
      for (const f of [s.a, Math.floor((s.a + s.b) / 2), s.b - 1]) {
        const d = ch.dofAt(f), tag = `Kafli ${ch.nn} shot ${s.id} (row ${s.row}) frame ${f}`;
        expect(d.focus, tag).toBeDefined();
        if (ch.aerial.includes(s.row!)) { expect(d.cInf, tag).toBeGreaterThanOrEqual(5.5); expect(d.cInf, tag).toBeLessThanOrEqual(6.5); }
        else { expect(d.cInf, tag).toBeGreaterThanOrEqual(6); expect(d.cInf, tag).toBeLessThanOrEqual(10); }
      }
    }
  });
  it("aerials over flat land take a low key (el 14-18) from the side (|az| 100-130)", async () => {
    for (const ch of await chapters()) for (const s of ch.SHOTS.filter((x) => ch.aerial.includes(x.row!))) {
      const k = ch.keyOf(s as never), tag = `Kafli ${ch.nn} row ${s.row}`;
      expect(k.el, tag).toBeGreaterThanOrEqual(14); expect(k.el, tag).toBeLessThanOrEqual(18);
      expect(Math.abs(k.az), tag).toBeGreaterThanOrEqual(100); expect(Math.abs(k.az), tag).toBeLessThanOrEqual(130);
    }
  });
  it("haze rule: full fog only at the horizon (fog far >= the farthest land the set draws), except in weather shots", async () => {
    fakeCanvas();
    const w2 = await import("../src/kaflar/kafli02/world"), w3 = await import("../src/kaflar/kafli03/world");
    for (const [nn, W] of [["02", w2], ["03", w3]] as const) {
      for (const [set, [, far]] of Object.entries(W.FOG)) {
        if ((W.WEATHER as readonly string[]).includes(set) || (W.INDOOR as readonly string[]).includes(set)) continue;
        expect(far, `Kafli ${nn} ${set}`).toBeGreaterThanOrEqual(Math.min(W.HORIZON, (W.CLIP as Record<string, [number, number]>)[set][1]));
      }
    }
    expect(w3.FOG.mist[1], "the mist itself stays thick").toBeLessThanOrEqual(120);
  });
});

describe("Kafli 2 and 3 grounds keep the texture budget", () => {
  let rec: ReturnType<typeof recordCanvas> | null = null;
  afterEach(() => { rec?.restore(); rec = null; });
  const softOnly = (log: { op: string; style: string }[], what: string) => {
    expect(log.filter((p) => p.op.startsWith("stroke")), `${what}: no rim strokes`).toEqual([]);
    for (const p of log.slice(1)) expect(cssAlpha(p.style), `${what}: ${p.style}`).toBeLessThanOrEqual(MACRO_ALPHA);
  };
  it("Kafli 2's sand (the shared sandur kit, opted in) paints its macro soft", async () => {
    rec = recordCanvas();
    const { sandMacroSoft } = await import("../src/shared/kit/sandur");
    sandMacroSoft();
    softOnly(rec.log, "sandMacroSoft");
  });
  it("Kafli 3's Ok paints its macro soft, and its 7 m rubble (gone by 60 m) rims its stones at alpha <= 0.2", async () => {
    rec = recordCanvas();
    const { okMacroTex, rubbleTex } = await import("../src/kaflar/kafli03/paint");
    okMacroTex();
    softOnly(rec.log, "okMacroTex");
    rec.log.length = 0;
    rubbleTex();
    const rims = rec.log.filter((p) => p.op === "stroke");
    expect(rims.length).toBeGreaterThan(0);
    for (const p of rims) expect(cssAlpha(p.style), p.style).toBeLessThanOrEqual(0.2);
  });
});
