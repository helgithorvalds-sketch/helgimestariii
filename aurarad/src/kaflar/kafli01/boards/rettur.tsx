// Kafli 1's "who gets it, and what it is not" boards (rows 36-37), in the pilot's board style: the calendar and the
// birthday cake with 16 candles (16 ÁRA), in work or not; the phone's bank app that gets 0 kr. from the shield, the X
// on that, and the arrow from the shield to the tax column that it lowers instead. Content inside y 420-1560 (the
// captions sit at 1610).
//   BoardAra   (row 36)  the calendar, the cake, 16 ÁRA, Í VINNU / EKKI Í VINNU
//   BoardBanki (row 37)  the phone with 0 kr.; the X; the shield lowers the tax column
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Shield, RED, GREEN, BLUE, PAPER } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["16 ÁRA", "Í VINNU", "EKKI Í VINNU", "0 kr.", "TEKJUSKATTUR"];
const TAX = "#d8584f", TAX_D = "#a83a33";

/** a wall calendar (local 360 x 380): its rings, the red head, the grid of days, one day ringed */
const Calendar: React.FC<{ ring: number }> = ({ ring }) => (
  <g>
    <rect x={-180} y={-170} width={360} height={360} rx={24} fill={PAPER} stroke={INK} strokeWidth={10} />
    <rect x={-180} y={-170} width={360} height={90} rx={20} fill={RED} stroke={INK} strokeWidth={10} />
    {[-110, -40, 40, 110].map((x) => <rect key={x} x={x - 8} y={-196} width={16} height={50} rx={8} fill="#5a5e66" stroke={INK} strokeWidth={5} />)}
    {Array.from({ length: 20 }, (_, i) => <rect key={i} x={-150 + (i % 5) * 62} y={-58 + Math.floor(i / 5) * 58} width={44} height={40} rx={6} fill={i === 13 ? YEL : "#dfe3ea"} />)}
    {ring > 0 && <circle cx={-150 + 3 * 62 + 22} cy={-58 + 2 * 58 + 20} r={40} fill="none" stroke={RED} strokeWidth={9} strokeDasharray={`${251 * ring} 260`} />}
  </g>
);
/** a birthday cake (local 400 x 300) with n candles; `lit` 0..1 lights them */
const Cake: React.FC<{ n: number; lit: number; f: number }> = ({ n, lit, f }) => (
  <g>
    <ellipse cx={0} cy={130} rx={220} ry={34} fill="#d9dde0" stroke={INK} strokeWidth={8} />
    <rect x={-180} y={0} width={360} height={130} rx={16} fill="#f2b8c6" stroke={INK} strokeWidth={10} />
    <path d="M -180 30 Q -150 60 -120 30 Q -90 60 -60 30 Q -30 60 0 30 Q 30 60 60 30 Q 90 60 120 30 Q 150 60 180 30" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
    <rect x={-180} y={-14} width={360} height={30} rx={14} fill="#fff" stroke={INK} strokeWidth={8} />
    {Array.from({ length: n }, (_, i) => {
      const x = -160 + (i * 320) / (n - 1), y = -14 - (i % 2) * 16;
      return <g key={i}>
        <rect x={x - 6} y={y - 66} width={12} height={66} rx={4} fill={i % 3 === 0 ? BLUE : i % 3 === 1 ? YEL : GREEN} stroke={INK} strokeWidth={4} />
        {lit > (i / n) && <ellipse cx={x} cy={y - 82 + Math.sin(f / 2 + i) * 1.5} rx={8} ry={14} fill="#ffb53a" stroke={INK} strokeWidth={3} />}
      </g>;
    })}
  </g>
);
const Tick: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}><circle r={40} fill={GREEN} stroke={INK} strokeWidth={8} /><path d="M -18 0 L -4 16 L 20 -16" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);

// ---------------- row 36: from the year you turn 16 ----------------
export const BoardAra: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("ara").a, cal = cue("ara-dagatal").a, s16 = cue("ara-16").a, vi = cue("ara-vinna").a;
  const k = pop(f, a, 8), kc = pop(f, cal, 9), kk = pop(f, s16, 10);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(560 ${590}) scale(${1.55 * k})`}><Shield /></g>
        {kc > 0 && <g transform={`translate(270 ${960}) rotate(-5) scale(${0.95 * kc})`}><Calendar ring={lin(f, cal + 8, cal + 22)} /></g>}
        {kk > 0 && <g transform={`translate(770 ${1030}) scale(${0.95 * kk})`}><Cake n={16} lit={lin(f, s16 + 6, s16 + 26)} f={f} /></g>}
        <Tick x={400} y={1440} k={pop(f, vi + 8, 9)} />
        <Tick x={980} y={1440} k={pop(f, vi + 16, 9)} />
      </svg>
      <Tag f={f} a={s16 + 4} x={770} y={1240} text="16 ÁRA" size={70} bg={YEL} rot={-3} />
      <Tag f={f} a={vi} x={220} y={1440} text="Í VINNU" size={46} />
      <Tag f={f} a={vi + 8} x={720} y={1440} text="EKKI Í VINNU" size={46} />
    </AbsoluteFill>
  );
};

// ---------------- row 37: not money into the bank ----------------
export const BoardBanki: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("banki").a, b0 = cue("banki-0").a, ek = cue("banki-ekki").a, lk = cue("banki-laekka").a;
  const k = pop(f, a, 8), kp = pop(f, a + 4, 9);
  const SH: [number, number] = [540, 600], PH: [number, number] = [260, 1080], CX = 820, BASE = 1440, H = 560;
  const low = interpolate(f, [lk + 6, lk + 26], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const dash = lin(f, b0, b0 + 14), xk = pop(f, ek, 8);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* the phone and its bank app */}
        <g transform={`translate(${PH[0]} ${PH[1] + 40 * (1 - kp)}) rotate(-4) scale(${kp})`}>
          <rect x={-170} y={-300} width={340} height={600} rx={44} fill="#2a2f3c" stroke={INK} strokeWidth={12} />
          <rect x={-146} y={-260} width={292} height={520} rx={22} fill={PAPER} />
          <rect x={-146} y={-260} width={292} height={90} rx={22} fill={BLUE} />
          <circle cx={-100} cy={-215} r={24} fill="#fff" opacity={0.85} />
          {[-110, -70].map((y) => <rect key={y} x={-120} y={y} width={200} height={18} rx={9} fill="#d5d9e2" />)}
          {f >= b0 && <text x={0} y={60} fontFamily={DISPLAY} fontWeight={800} fontSize={96 * pop(f, b0 + 8, 8)} textAnchor="middle" fill={INK}>0 kr.</text>}
          {[140, 190].map((y) => <rect key={y} x={-120} y={y} width={240} height={18} rx={9} fill="#d5d9e2" />)}
        </g>
        {/* the shield */}
        <g transform={`translate(${SH[0]} ${SH[1] + 30 * (1 - k)}) scale(${1.3 * k})`}><Shield /></g>
        {/* shield -> phone: a dashed path, then the X on it */}
        {dash > 0 && <path d={`M ${SH[0] - 90} ${SH[1] + 90} L ${SH[0] - 90 - (SH[0] - 90 - PH[0] - 40) * dash} ${SH[1] + 90 + (PH[1] - 330 - SH[1] - 90) * dash}`} stroke="#c9d1e6" strokeWidth={12} strokeDasharray="22 16" strokeLinecap="round" />}
        {xk > 0 && <g transform={`translate(${(SH[0] - 90 + PH[0] + 40) / 2} ${(SH[1] + 90 + PH[1] - 330) / 2}) scale(${xk})`}>
          <path d="M -60 -60 L 60 60 M 60 -60 L -60 60" stroke={INK} strokeWidth={40} strokeLinecap="round" />
          <path d="M -60 -60 L 60 60 M 60 -60 L -60 60" stroke={RED} strokeWidth={24} strokeLinecap="round" />
        </g>}
        {/* the tax column it lowers */}
        <g transform={`translate(0 ${40 * (1 - k)})`}>
          <rect x={CX - 120} y={BASE - H * (1 - 0.45 * low)} width={240} height={H * (1 - 0.45 * low)} rx={10} fill={TAX} stroke={INK} strokeWidth={10} />
          {Array.from({ length: Math.floor((H * (1 - 0.45 * low) - 30) / 56) }, (_, i) => <path key={i} d={`M ${CX - 96} ${BASE - 34 - i * 56} L ${CX + 96} ${BASE - 34 - i * 56}`} stroke={TAX_D} strokeWidth={8} strokeLinecap="round" />)}
        </g>
        <Arrow f={f} a={lk} x0={SH[0] + 90} y0={SH[1] + 90} x1={CX - 10} y1={BASE - H * (1 - 0.45 * low) - 30} w={26} />
      </svg>
      <Tag f={f} a={a + 10} x={CX} y={BASE + 70} text="TEKJUSKATTUR" size={36} />
    </AbsoluteFill>
  );
};
