// A ground's large-scale painted look by world position (moved from shared/kit/sandur.ts's sandMat on its first
// reuse, Kafli 3's Ok): a macro texture of hard-edged painted shapes multiplies the material's colour, sampled at two
// scales by the fragment's world x-z (tile m, and a second octave at tile2 m, swizzled and offset so the two never
// line up), so a coarse far grid never smears it and no tile shows. On top of the material's own shader (twoTone's),
// with its own program cache key.
import * as THREE from "three";

/** m's colour x the macro texture at `tile` m x (0.7 + 0.8 x itself at `tile2` m); `tag` names the program */
export function withMacro<T extends THREE.MeshLambertMaterial>(m: T, tex: THREE.Texture, tag: string, tile = 300, tile2 = 83): T {
  const macro = { value: tex }, prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, rr) => {
    prev(sh, rr);
    sh.uniforms.sandMacro = macro;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vSandW;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSandW = (modelMatrix * vec4(transformed, 1.0)).xz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSandW; uniform sampler2D sandMacro;")
      .replace("#include <map_fragment>", `#include <map_fragment>\ndiffuseColor.rgb *= texture2D(sandMacro, vSandW / ${tile.toFixed(1)}).rgb * (0.7 + 0.8 * texture2D(sandMacro, vSandW.yx / ${tile2.toFixed(1)} + 0.37).rgb);`);
  };
  const k0 = m.customProgramCacheKey.bind(m); // on top of twoTone's key, whatever it is
  m.customProgramCacheKey = () => k0() + "|" + tag;
  return m;
}
