// A ground's large-scale painted look by world position (moved from shared/kit/sandur.ts's sandMat on its first
// reuse, Kafli 3's Ok): a macro texture of hard-edged painted shapes multiplies the material's colour, sampled at two
// scales by the fragment's world x-z (tile m, and a second octave at tile2 m, swizzled and offset so the two never
// line up), so a coarse far grid never smears it and no tile shows. On top of the material's own shader (twoTone's),
// with its own program cache key.
// The daylight pack (Task 0.3), opt-in: `fade` makes ground detail fall off with distance, the way Geysir's ground is a
// smooth field behind its subject: beyond the micro band the material's own map (the near texture: rubble, grain)
// lerps to its mean colour, beyond the macro band both macro octaves do; the means are the textures' last mip level
// (1 x 1: their average), so nothing is measured on the CPU. budgetMacroTex paints a macro texture inside the texture
// budget (the plan's Daylight look rules): soft flat shapes at alpha <= MACRO_ALPHA and no rim strokes.
import * as THREE from "three";
import { ctex } from "./paint";
import { sm } from "../math";

/** a distance band (m, from the lens): full detail up to near, the mean colour from far on */
export type FadeBand = readonly [near: number, far: number];
/** the daylight pack's ground detail fade: the near map's band (e.g. 25 -> 60 m) and the macro's (e.g. 600 m -> 2 km) */
export type MacroFade = { micro: FadeBand; macro: FadeBand };

/** how much of a texture's detail is left at view distance d over its band (the shader's 1 - smoothstep) */
export const detailK = (d: number, [near, far]: FadeBand) => 1 - sm(near, far, d);
/** the multiplier a faded ground puts on its albedo at view distance d (the shader's twin): the micro texel and the
 *  two macro octaves, each mixed toward its texture's mean by its band */
export const fadedGround = (d: number, fade: MacroFade, s: { micro: number; microMean: number; macro: number; macro2: number; macroMean: number }) => {
  const km = detailK(d, fade.micro), kM = detailK(d, fade.macro), mix = (a: number, b: number, t: number) => a + (b - a) * t;
  return mix(s.microMean, s.micro, km) * mix(s.macroMean, s.macro, kM) * (0.7 + 0.8 * mix(s.macroMean, s.macro2, kM));
};

/** the daylight fade every chapter's ground uses (Kafli 2's sand, Kafli 3's Ok): the near map gone to its mean by 60 m,
 *  the macro by 2 km */
export const DAYLIGHT_FADE: MacroFade = { micro: [25, 60], macro: [600, 2000] };

/** m's colour x the macro texture at `tile` m x (0.7 + 0.8 x itself at `tile2` m); `tag` names the program; with
 *  `fade` (the daylight pack) the near map and the macro go to their means with distance */
export function withMacro<T extends THREE.MeshLambertMaterial>(m: T, tex: THREE.Texture, tag: string, tile = 300, tile2 = 83, o: { fade?: MacroFade } = {}): T {
  const macro = { value: tex }, prev = m.onBeforeCompile, fade = o.fade;
  const band = fade ? { value: new THREE.Vector4(fade.micro[0], fade.micro[1], fade.macro[0], fade.macro[1]) } : null;
  const t1 = tile.toFixed(1), t2 = tile2.toFixed(1);
  m.onBeforeCompile = (sh, rr) => {
    prev(sh, rr);
    sh.uniforms.sandMacro = macro;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vSandW;" + (band ? "\nvarying float vMacroD;" : ""))
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSandW = (modelMatrix * vec4(transformed, 1.0)).xz;"
        + (band ? "\nvMacroD = length((modelViewMatrix * vec4(transformed, 1.0)).xyz);" : ""));
    if (!band) {
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSandW; uniform sampler2D sandMacro;")
        .replace("#include <map_fragment>", `#include <map_fragment>\ndiffuseColor.rgb *= texture2D(sandMacro, vSandW / ${t1}).rgb * (0.7 + 0.8 * texture2D(sandMacro, vSandW.yx / ${t2} + 0.37).rgb);`);
      return;
    }
    sh.uniforms.macroFade = band;
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSandW; varying float vMacroD; uniform sampler2D sandMacro; uniform vec4 macroFade;\n#define MACRO_MEAN_LOD 16.0")
      .replace("#include <map_fragment>", `#ifdef USE_MAP
  diffuseColor *= mix(textureLod(map, vMapUv, MACRO_MEAN_LOD), texture2D(map, vMapUv), 1.0 - smoothstep(macroFade.x, macroFade.y, vMacroD));
#endif
{
  float macroK = 1.0 - smoothstep(macroFade.z, macroFade.w, vMacroD);
  vec3 macroMean = textureLod(sandMacro, vec2(0.5), MACRO_MEAN_LOD).rgb;
  diffuseColor.rgb *= mix(macroMean, texture2D(sandMacro, vSandW / ${t1}).rgb, macroK) * (0.7 + 0.8 * mix(macroMean, texture2D(sandMacro, vSandW.yx / ${t2} + 0.37).rgb, macroK));
}`);
  };
  const k0 = m.customProgramCacheKey.bind(m); // on top of twoTone's key, whatever it is
  m.customProgramCacheKey = () => k0() + "|" + tag + (band ? "|fade" : "");
  return m;
}

/** the texture budget's ceiling for a painted macro shape's alpha */
export const MACRO_ALPHA = 0.15;
/** a family of soft painted shapes in a budget macro: how many, their radii across and along (px of 1024), their
 *  colour and alpha (clamped to MACRO_ALPHA), and how far they may turn from the texture's x (radians; default any) */
export type MacroShape = { n: number; rx: [number, number]; ry: [number, number]; rgb: [number, number, number]; alpha: number; turn?: number };
/** a macro texture inside the texture budget (1024 x 1024, tiling): a base tone, soft lumpy shapes with no rim, and a
 *  faint speckle (alpha `speckle`, also <= MACRO_ALPHA); a multiplier over the vertex colours, 1 = white */
export const budgetMacroTex = (key: string, base: string, shapes: MacroShape[], speckle = 0.08) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (const f of shapes) {
    const a = Math.min(MACRO_ALPHA, f.alpha), fill = `rgba(${f.rgb[0]},${f.rgb[1]},${f.rgb[2]},${a})`;
    for (let i = 0; i < f.n; i++) {
      const x = r() * 1024, y = r() * 1024, rx = f.rx[0] + r() * (f.rx[1] - f.rx[0]), ry = f.ry[0] + r() * (f.ry[1] - f.ry[0]);
      const t = f.turn === undefined ? r() * Math.PI : (r() - 0.5) * 2 * f.turn, n = 9 + Math.floor(r() * 6), k = Array.from({ length: n }, () => 0.75 + 0.45 * r());
      for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) {
        g.beginPath();
        for (let j = 0; j <= n; j++) {
          const q = ((j % n) / n) * Math.PI * 2, px = Math.cos(q) * rx * k[j % n], py = Math.sin(q) * ry * k[j % n];
          g.lineTo(x + ox + px * Math.cos(t) - py * Math.sin(t), y + oy + px * Math.sin(t) + py * Math.cos(t));
        }
        g.closePath(); g.fillStyle = fill; g.fill();
      }
    }
  }
  const sp = Math.min(MACRO_ALPHA, speckle);
  for (let i = 0; i < 6000; i++) { g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${sp})` : `rgba(40,40,44,${sp})`; g.fillRect(r() * 1024, r() * 1024, 3, 3); }
});
