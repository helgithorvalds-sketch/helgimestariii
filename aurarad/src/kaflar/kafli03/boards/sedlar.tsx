// Kafli 3's payslips board (row 6), in the pilot's board style: Sóley's and Kári's first payslips side by side, the
// same pay on both; Sóley's tax line fills red to 49.888 kr. ("um fimmtíu þúsund"), Kári's stays at 0 kr. Content
// inside y 420-1560 (the slams own the top, the captions sit at 1610).
//   BoardSedlar (row 6)
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl } from "../../../shared/overlays/util";
import { BOARD_BG, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { TAX, BLUE, GREEN, PAPER } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["SÓLEY", "KÁRI", "LAUN", "404.823 kr.", "SKATTUR", "49.888 kr.", "0 kr."];

/** one payslip (local 400 x 660, its middle at 0, 0): the name in its head, the pay, the tax bar filled to `tax` 0..1
 *  with `amount` written once it shows, `zero` stamps 0 kr. on the tax line */
const Slip: React.FC<{ name: string; tax: number; amount?: string; zero: number; hl: number }> = ({ name, tax, amount, zero, hl }) => (
  <g>
    <rect x={-200} y={-330} width={400} height={660} rx={18} fill={PAPER} stroke={INK} strokeWidth={12} />
    <rect x={-200} y={-330} width={400} height={120} rx={16} fill={BLUE} stroke={INK} strokeWidth={12} />
    <text x={0} y={-250} fontFamily={DISPLAY} fontWeight={800} fontSize={64} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">{name}</text>
    <text x={-160} y={-130} fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill={INK}>LAUN</text>
    <text x={160} y={-60} fontFamily={DISPLAY} fontWeight={800} fontSize={52} textAnchor="end" fill={INK}>404.823 kr.</text>
    {[0, 1].map((i) => <path key={i} d={`M -160 ${10 + i * 50} L ${i ? 60 : 130} ${10 + i * 50}`} stroke="#c3c6cf" strokeWidth={14} strokeLinecap="round" />)}
    <rect x={-176} y={110} width={352} height={196} rx={14} fill={hl > 0 ? `rgba(255,210,63,${0.35 * hl})` : "none"} />
    <text x={-160} y={160} fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill={INK}>SKATTUR</text>
    <rect x={-160} y={186} width={320} height={44} rx={22} fill="#e6e9f0" stroke={INK} strokeWidth={6} />
    {tax > 0 && <rect x={-160} y={186} width={320 * tax} height={44} rx={22} fill={TAX} stroke={INK} strokeWidth={6} />}
    {amount && <text x={160} y={290} fontFamily={DISPLAY} fontWeight={800} fontSize={54} textAnchor="end" fill={TAX}>{amount}</text>}
    {zero > 0 && <text x={160} y={290} fontFamily={DISPLAY} fontWeight={800} fontSize={54 * zero} textAnchor="end" fill={GREEN}>0 kr.</text>}
  </g>
);

export const BoardSedlar: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("sedlar").a, so = cue("sedlar-soley").a, ka = cue("sedlar-kari").a, z = cue("sedlar-0").a;
  const ks = pop(f, a, 9), kk = pop(f, a + 6, 9);
  const tax = interpolate(f, [so, so + 30], [0, 0.42], { ...cl, easing: Easing.out(Easing.cubic) });
  const focusK = interpolate(f, [ka - 4, ka + 8], [0, 1], cl);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(285 ${1040 + 40 * (1 - ks)}) rotate(-3) scale(${1.12 * ks * (1 - 0.06 * focusK)})`} opacity={Math.min(1, ks * 1.5)}>
          <Slip name="SÓLEY" tax={tax} amount={tax > 0.4 ? "49.888 kr." : undefined} zero={0} hl={1 - focusK} />
        </g>
        <g transform={`translate(800 ${1060 + 40 * (1 - kk)}) rotate(3) scale(${1.12 * kk * (1 + 0.06 * focusK)})`} opacity={Math.min(1, kk * 1.5)}>
          <Slip name="KÁRI" tax={0} zero={pop(f, z + 4, 8)} hl={focusK} />
        </g>
      </svg>
      {/* the pay is the same: a yellow equals sign between the two pay lines */}
      <div style={{ position: "absolute", left: 540, top: 965, transform: `translate(-50%, -50%) scale(${pop(f, a + 14, 8)})`, fontFamily: DISPLAY, fontWeight: 800, fontSize: 110, color: YEL, WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>=</div>
    </AbsoluteFill>
  );
};
