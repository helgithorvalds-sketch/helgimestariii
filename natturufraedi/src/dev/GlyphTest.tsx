// Dev composition: renders the widest Icelandic glyph set and the signs the boards and slams write (-> ~= subscripts,
// superscripts, the degree sign, the boards' × and =) through the real caption and slam components, so a still can confirm every one comes
// from the embedded faces (no serif / system fallback): the captions and the slam in the display face (Plus Jakarta
// Sans; captions upper-case), the slam's sub line in Inter.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Captions } from "../shared/overlays/Captions";
import { Slam } from "../shared/overlays/Slam";
import "../fonts";

export const GLYPH_FRAMES = 60;
const SIGNS = "CO₂ 280 → 415 ≈ 2 °C m²";
/** the boards' signs (Kafli 2: 1× 2× 64×, VINDUR = FLÓÐ; Kafli 3: −18 °C, ppm, + KOLTVÍOXÍÐ) */
const BOARD_SIGNS = [{ text: "2× 64× = ≈ −18 ppm +", a: 0, b: GLYPH_FRAMES, hl: false }];
const LETTERS = [{ text: "ÞÉTTING ÐÆÖÁ ÍÚÝÓ", a: 0, b: GLYPH_FRAMES, hl: false }];
const SIGN_CHUNKS = [{ text: SIGNS, a: 0, b: GLYPH_FRAMES, hl: true }];

export const GlyphTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#3a5a8c" }}>
      <Captions f={f} chunks={LETTERS} top={640} />
      <Captions f={f} chunks={SIGN_CHUNKS} top={820} />
      <Captions f={f} chunks={BOARD_SIGNS} top={1400} />
      <Slam f={f} a={0} b={GLYPH_FRAMES} text={SIGNS} top={1100} size={84} rot={0} col="#ffffff" sub={SIGNS} subSize={60} />
    </AbsoluteFill>
  );
};
