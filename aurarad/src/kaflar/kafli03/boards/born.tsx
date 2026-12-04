// Kafli 3's children's-rule boards (rows 31-33), in the pilot's board style: under 16 there is no shield (crossed
// out); instead the children's card BÖRN slides in; a year's earnings fill a tube up to the line at 300.000 kr., the
// FRÍTEKJUMARK, tax-free; the thin slice above the line turns red: 6 % of that. Content inside y 420-1560 (the slams own
// the top, the captions sit at 1610).
//   BoardBorn  (rows 31-33)
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Shield, GREEN, TAX, PAPER, RED, BLUE } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["BÖRN", "FRÍTEKJUMARK", "6 %"];
const io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });

/** the children's card (local 440 x 260): two small figures and BÖRN */
const Card: React.FC = () => (
  <g>
    <rect x={-220} y={-130} width={440} height={260} rx={30} fill={BLUE} stroke={INK} strokeWidth={10} />
    {[-130, -60].map((x, i) => <g key={x} transform={`translate(${x} ${i ? 10 : -6}) scale(${i ? 0.8 : 1})`}>
      <circle cx={0} cy={-40} r={30} fill="#f5c9a0" stroke={INK} strokeWidth={7} />
      <path d="M -34 60 Q -34 0 0 0 Q 34 0 34 60 Z" fill={i ? YEL : "#e9a23a"} stroke={INK} strokeWidth={7} />
    </g>)}
    <text x={96} y={28} fontFamily={DISPLAY} fontWeight={800} fontSize={74} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke">BÖRN</text>
  </g>
);

export const BoardBorn: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("born").a, ek = cue("born-ekki").a, st = cue("born-stadinn").a, vi = cue("born-vinna").a, mk = cue("born-mark").a, yf = cue("born-yfir").a;
  const k = pop(f, a, 9);
  if (row === 31) {
    const x = pop(f, ek + 4, 8), slide = io(f, st, st + 18), dim = lin(f, st, st + 14);
    return (
      <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
          <g transform={`translate(${540 - 220 * slide} ${820 - 60 * slide}) scale(${(2.0 - 0.8 * slide) * k})`} opacity={1 - 0.45 * dim}><Shield /></g>
          {x > 0 && <g transform={`translate(${540 - 220 * slide} ${820 - 60 * slide}) scale(${1.25 * x * (1 - 0.4 * slide)})`}>
            <path d="M -170 -170 L 170 170 M 170 -170 L -170 170" stroke={INK} strokeWidth={70} strokeLinecap="round" />
            <path d="M -170 -170 L 170 170 M 170 -170 L -170 170" stroke={RED} strokeWidth={44} strokeLinecap="round" />
          </g>}
          {slide > 0 && <g transform={`translate(${1400 - 740 * slide} 1200) rotate(${-4 * slide}) scale(1.25)`}><Card /></g>}
        </svg>
      </AbsoluteFill>
    );
  }
  // rows 32-33: the year's earnings up to the line, the slice above it
  const X = 560, W = 280, TOP = 500, BASE = 1450, LINE = 820;
  const lvl = row === 32 ? io(f, vi, vi + 40) : 1, over = row === 33 ? io(f, yf, yf + 16) : 0;
  const fillTop = BASE - (BASE - LINE) * lvl - 110 * over;
  const red = row === 33 ? lin(f, yf + 10, yf + 18) : 0;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: row === 32 ? Math.min(1, pop(f, cue("born").a, 9) * 1.5) : 1 }}>
        <g transform="translate(200 1300) scale(0.55)"><Card /></g>
        <rect x={X - W / 2} y={TOP} width={W} height={BASE - TOP} rx={24} fill={PAPER} stroke={INK} strokeWidth={12} />
        {lvl > 0 && <rect x={X - W / 2 + 12} y={Math.max(fillTop, LINE)} width={W - 24} height={BASE - 12 - Math.max(fillTop, LINE)} rx={14} fill={GREEN} />}
        {over > 0 && <rect x={X - W / 2 + 12} y={fillTop} width={W - 24} height={LINE - fillTop} rx={6} fill={red > 0.5 ? TAX : GREEN} />}
        <path d={`M ${X - W / 2 - 60} ${LINE} L ${X + W / 2 + 60} ${LINE}`} stroke={INK} strokeWidth={20} strokeLinecap="round" />
        <path d={`M ${X - W / 2 - 60} ${LINE} L ${X + W / 2 + 60} ${LINE}`} stroke={YEL} strokeWidth={9} strokeDasharray="22 14" />
      </svg>
      <Tag f={f} a={row === 32 ? mk : 0} x={245} y={LINE - 70} text="FRÍTEKJUMARK" size={40} bg={YEL} rot={-2} />
      {row === 33 && <Tag f={f} a={yf + 14} x={870} y={LINE - 55} text="6 %" size={52} rot={3} />}
    </AbsoluteFill>
  );
};
