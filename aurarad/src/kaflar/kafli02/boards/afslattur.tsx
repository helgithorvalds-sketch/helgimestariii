// Kafli 2's personal-allowance boards (rows 26-28), in the pilot's board style (Kafli 1's shield): the shield marked
// PERSÓNUAFSLÁTTUR rides onto the 145.690 kr. tax column and cuts 72.492 kr. off it, 73.198 kr. left; two dials, the
// rate (31,49 %) and what she really pays (its needle falls to 15,2 %); the column splits in two and the shield swallows
// one half. One scale for the column throughout (145.690 kr. is H px). Content inside y 420-1560 (the slams own the
// top, the captions sit at 1610).
//   BoardSkjoldur  (row 26)  the cut: −72.492 kr., 73.198 kr.
//   BoardSkifur    (row 27)  SKATTHLUTFALL 31,49 % · Í RAUN 15,2 %
//   BoardHelmingur (row 28)  the halves; the shield swallows one
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Stack, Shield, Dial, TAX, TAX_D, GREEN } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["PERSÓNUAFSLÁTTUR", "145.690 kr.", "−72.492 kr.", "73.198 kr.", "SKATTHLUTFALL", "Í RAUN", "31,49 %", "15,2 %", "72.492 kr."];
const TAXKR = 145690, OFF = 72492, H = 760, CUT = (H * OFF) / TAXKR, LEFT = H - CUT;

// ---------------- row 26: the shield cuts the tax ----------------
export const BoardSkjoldur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("skjoldur").a, inn = cue("skjoldur-inn").a, sk = cue("skjoldur-sker").a, ef = cue("skjoldur-eftir").a;
  const k = pop(f, a, 8), CX = 700, BASE = 1450;
  const ks = pop(f, inn, 10);
  const down = interpolate(f, [inn + 12, sk - 2], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const cut = interpolate(f, [sk, sk + 22], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  // the shield rides up beside the column (not over it), level with where it cuts
  const shX = 320 + 60 * down, shY = 1000 - (1000 - (BASE - LEFT - 40)) * down * 0.8;
  const green = lin(f, ef, ef + 10);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(${CX} ${BASE})`}>
          <Stack w={290} h={cut > 0 ? LEFT : H} col={green > 0.5 ? GREEN : TAX} line={green > 0.5 ? "#2d7445" : TAX_D} />
        </g>
        {cut > 0 && cut < 1 && <g transform={`translate(${CX + 330 * cut} ${BASE - LEFT - 80 * cut}) rotate(${10 * cut})`} opacity={1 - 0.7 * cut}><Stack w={290} h={CUT} col={TAX} line={TAX_D} /></g>}
        {sk - 12 <= f && cut <= 0 && <path d={`M ${CX - 190} ${BASE - LEFT} L ${CX + 190} ${BASE - LEFT}`} stroke={YEL} strokeWidth={10} strokeDasharray="22 14" />}
        {ks > 0 && <g transform={`translate(${shX} ${shY}) scale(${1.45 * ks})`}><Shield /></g>}
      </svg>
      {cut <= 0 && <Tag f={f} a={a + 8} x={CX} y={BASE - H - 80} text="145.690 kr." size={48} />}
      <Tag f={f} a={inn + 8} x={320} y={1250} text="PERSÓNUAFSLÁTTUR" size={36} bg={YEL} rot={-3} />
      {cut >= 1 && <Tag f={f} a={sk + 22} x={760} y={BASE - LEFT - 300} text="−72.492 kr." size={52} bg={YEL} rot={4} />}
      <Tag f={f} a={ef} x={CX} y={BASE - LEFT / 2} text="73.198 kr." size={52} />
    </AbsoluteFill>
  );
};

// ---------------- row 27: the rate, and what she really pays ----------------
export const BoardSkifur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("skifur").a, hl = cue("skifur-hlutfall").a, ra = cue("skifur-raun").a, fe = cue("skifur-fellur").a;
  const k1 = pop(f, a, 10), k2 = pop(f, ra, 10);
  const needle1 = interpolate(f, [hl, hl + 20], [0, 31.49], { ...cl, easing: Easing.out(Easing.back(1.4)) });
  const needle2 = f < fe ? interpolate(f, [ra, ra + 16], [0, 31.49], { ...cl, easing: Easing.out(Easing.cubic) }) : interpolate(f, [fe, fe + 22], [31.49, 15.2], { ...cl, easing: Easing.out(Easing.bounce) });
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {k1 > 0 && <g transform={`translate(300 1150) scale(${k1})`}><Dial r={220} pct={needle1} /></g>}
        {k2 > 0 && <g transform={`translate(780 1150) scale(${k2})`}><Dial r={220} pct={needle2} col={f >= fe ? GREEN : TAX} /></g>}
      </svg>
      <Tag f={f} a={a + 6} x={300} y={1260} text="SKATTHLUTFALL" size={44} />
      <Tag f={f} a={ra + 6} x={780} y={1260} text="Í RAUN" size={48} bg={YEL} />
      <Tag f={f} a={hl + 14} x={300} y={830} text="31,49 %" size={56} />
      <Tag f={f} a={fe + 16} x={780} y={830} text="15,2 %" size={56} bg={YEL} />
    </AbsoluteFill>
  );
};

// ---------------- row 28: half the tax ----------------
export const BoardHelmingur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("helmingur").a, kl = cue("helmingur-klofnar").a, gl = cue("helmingur-gleypir").a;
  const k = pop(f, a, 8), CX = 700, BASE = 1450;
  const split = interpolate(f, [kl, kl + 14], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const eat = interpolate(f, [gl, gl + 24], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const SHX = 310, SHY = 820;
  // the top half lifts off (split), then flies into the shield, shrinking (eat)
  const tx = CX + (SHX - CX) * eat, ty = BASE - LEFT - 50 * split + (SHY + CUT / 2 - (BASE - LEFT - 50 * split)) * eat, ts = 1 - 0.85 * eat;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(${CX} ${BASE})`}><Stack w={290} h={split > 0 ? LEFT : H} col={TAX} line={TAX_D} /></g>
        {split > 0 && eat < 1 && <g transform={`translate(${tx} ${ty}) scale(${ts})`}><Stack w={290} h={CUT} col={TAX} line={TAX_D} /></g>}
        <g transform={`translate(${SHX} ${SHY}) scale(${1.5 * (1 + 0.12 * Math.sin(Math.PI * eat))})`}><Shield /></g>
      </svg>
      <Tag f={f} a={a + 6} x={SHX} y={SHY + 230} text="PERSÓNUAFSLÁTTUR" size={36} bg={YEL} rot={-3} />
      {eat >= 1 && <Tag f={f} a={gl + 24} x={SHX} y={SHY - 230} text="72.492 kr." size={50} />}
      {split > 0 && <Tag f={f} a={kl + 10} x={CX} y={BASE - LEFT / 2} text="73.198 kr." size={50} />}
    </AbsoluteFill>
  );
};
