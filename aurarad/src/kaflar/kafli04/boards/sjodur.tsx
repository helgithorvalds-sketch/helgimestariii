// Kafli 4's boards on the fund itself (rows 1, 2, 6), in the pilot's board style (night-blue BOARD_BG, plum ink, flat
// fills, Tag / Arrow, every part popped in on its cue). Content stays inside y 420-1560: the slams own the top, the
// captions sit at 1610. Labels are only what the narrator says (and the Skotlisti's merki).
//   BoardLaun      (row 1)  the payslip: its pension line lights (4 %), a coin rolls off it into the fund's money box
//   BoardSpurning  (row 2)  the money box turning slowly, a question mark over it
//   BoardElli      (row 6)  the envelope ELLILÍFEYRIR, and the arrow from the money box to it
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Coin, Piggy, Envelope, PAPER, BLUE } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["LAUN", "LÍFEYRISSJÓÐUR", "4 %", "ELLILÍFEYRIR", "?"];

/** the payslip (about 560 x 640): LAUN at its head, its lines; the pension line (the last) lit by `lit` */
const Slip: React.FC<{ lit: number }> = ({ lit }) => (
  <g>
    <rect x={-280} y={-320} width={560} height={640} rx={14} fill={PAPER} stroke={INK} strokeWidth={12} />
    <rect x={-280} y={-320} width={560} height={110} rx={12} fill={BLUE} stroke={INK} strokeWidth={12} />
    <text x={0} y={-244} fontFamily={DISPLAY} fontWeight={800} fontSize={66} textAnchor="middle" fill="#fff">LAUN</text>
    {[-140, -70, 0, 70].map((y, i) => <g key={y}>
      <path d={`M -220 ${y} L ${[60, 20, 90, 40][i]} ${y}`} stroke="#b3b0b8" strokeWidth={18} strokeLinecap="round" />
      <path d={`M 130 ${y} L 220 ${y}`} stroke="#8a8f9a" strokeWidth={18} strokeLinecap="round" />
    </g>)}
    <rect x={-250} y={130} width={500} height={110} rx={16} fill={lit > 0 ? `rgba(255,210,63,${lit})` : "none"} stroke={lit > 0 ? INK : "none"} strokeWidth={8} />
    <path d="M -220 185 L 70 185" stroke={lit > 0.5 ? INK : "#b3b0b8"} strokeWidth={18} strokeLinecap="round" />
    <path d="M 130 185 L 220 185" stroke={lit > 0.5 ? INK : "#8a8f9a"} strokeWidth={18} strokeLinecap="round" />
  </g>
);

// ---------------- row 1: 4 % of the pay into the fund ----------------
export const BoardLaun: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("laun").a, p4 = cue("laun-4").a, sj = cue("laun-sjodur").a;
  const k = pop(f, a, 9), lit = lin(f, p4, p4 + 8);
  // the coin drops off the lit line, rolls down the slope of the board and into the box's slot
  const t = interpolate(f, [sj - 2, sj + 26], [0, 1], { ...cl, easing: Easing.in(Easing.quad) });
  const kp = pop(f, sj - 10, 9);
  const SX = 540, SY = 720, PX = 540, PY = 1330;
  const cx = 760 + (PX - 760) * t + 90 * Math.sin(Math.PI * t), cy = SY + 185 + 40 + (PY - 130 - (SY + 225)) * t;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(${SX} ${SY + 40 * (1 - k) - 120 * kp}) rotate(-3) scale(${k * (1 - 0.18 * kp)})`}><Slip lit={lit} /></g>
        {kp > 0 && <g transform={`translate(${PX} ${PY + 60 * (1 - kp)}) scale(${1.5 * kp})`}><Piggy /></g>}
        {t > 0 && t < 1 && <g transform={`translate(${cx} ${cy - 120 * kp}) rotate(${t * 540})`}><Coin r={36} /></g>}
      </svg>
      <Tag f={f} a={p4 + 4} x={880} y={SY + 120 - 100 * kp} text="4 %" size={78} bg={YEL} rot={-4} />
      <Tag f={f} a={sj + 6} x={540} y={1530} text="LÍFEYRISSJÓÐUR" size={56} bg={YEL} />
    </AbsoluteFill>
  );
};

// ---------------- row 2: what is it, and why pay into it? ----------------
export const BoardSpurning: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("spurning").a, m = cue("spurning-merki").a;
  const k = pop(f, a, 9), km = pop(f, m, 10);
  // the box turns slowly about its upright axis (a squash of its width), bobbing
  const turn = Math.cos((f - a) * 0.045), bob = 8 * Math.sin((f - a) * 0.09);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <ellipse cx={540} cy={1260} rx={300 * k} ry={34 * k} fill="rgba(0,0,0,0.3)" />
        <g transform={`translate(540 ${1010 + bob}) scale(${2.4 * k * (0.55 + 0.45 * Math.abs(turn)) * Math.sign(turn || 1)} ${2.4 * k})`}><Piggy /></g>
        {km > 0 && <g transform={`translate(540 ${620 + 6 * Math.sin((f - m) * 0.2)}) rotate(${6 * Math.sin((f - m) * 0.12)}) scale(${km})`}>
          <circle r={130} fill={YEL} stroke={INK} strokeWidth={14} />
          <text x={0} y={70} fontFamily={DISPLAY} fontWeight={800} fontSize={210} textAnchor="middle" fill={INK}>?</text>
        </g>}
      </svg>
      <Tag f={f} a={a + 6} x={540} y={1380} text="LÍFEYRISSJÓÐUR" size={56} />
    </AbsoluteFill>
  );
};

// ---------------- row 6: the old-age pension, largely from her fund ----------------
export const BoardElli: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("elli").a, nafn = cue("elli-nafn").a, hl = cue("elli-hluti").a, sj = cue("elli-sjodur").a;
  const k = pop(f, a, 9), kb = pop(f, hl, 10);
  // the envelope slides in from the right and lands top right; the box below left; coins run down the arrow
  const slide = interpolate(f, [a, a + 16], [1, 0], { ...cl, easing: Easing.out(Easing.cubic) });
  const EX = 690, EY = 720, BX = 360, BY = 1300;
  const coins = f >= sj + 8 ? [0, 1, 2].map((i) => ((f - sj - 8) / 22 + i / 3) % 1) : [];
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {kb > 0 && <g transform={`translate(${BX} ${BY + 50 * (1 - kb)}) scale(${1.95 * kb})`}><Piggy slot={false} /></g>}
        {f >= sj && <Arrow f={f} a={sj} x0={BX + 140} y0={BY - 170} x1={EX - 110} y1={EY + 200} w={30} />}
        {coins.map((u, i) => <g key={i} transform={`translate(${BX + 140 + (EX - 110 - BX - 140) * u} ${BY - 170 + (EY + 200 - BY + 170) * u - 40})`} opacity={Math.min(1, 6 * u, 6 * (1 - u))}><Coin r={26} /></g>)}
        <g transform={`translate(${EX + 700 * slide} ${EY}) rotate(${-6 + 10 * slide}) scale(${2.35})`}><Envelope /></g>
      </svg>
      <Tag f={f} a={nafn} x={EX} y={EY - 270} text="ELLILÍFEYRIR" size={64} bg={YEL} rot={-3} />
      <Tag f={f} a={sj + 4} x={BX} y={BY + 220} text="LÍFEYRISSJÓÐUR" size={48} />
    </AbsoluteFill>
  );
};
