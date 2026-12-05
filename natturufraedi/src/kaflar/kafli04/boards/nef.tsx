// Kafli 4's nose board (row 13), in the pilot's board style (kafli01/boards.tsx: plum ink, flat fills, every part
// popped in on its cue). Content stays inside y 300-1560 (the HÆTTULAUS stamp is the overlay layer's; the captions sit
// at 1610).
//   row 13  a giant drawn face in profile sniffs: on "örlítið" a tiny gas cloud appears in front of it, ringed by a lens, and the
//           sniff lines draw it in; on "vatninu" a glass of hot water with the same few bubbles in it; on "hættulaus" a
//           green tick pops beside the glass
import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, ease, lin } from "../../../shared/overlays/util";
import { BOARD_BG, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Bubble, GAS, SKIN, WATER, WATER_L, wavy } from "./kit";

/** the strings this board writes (the glyph check) */
export const LABELS: string[] = [];

/** a giant face in profile, looking left, its nostril near the origin: hair, brow, eye, the nose, the lips and the chin
 *  (a nose alone, a flat-topped beige shape, read as a foot) */
const FACE = "M 420 -760 L 70 -760 C 40 -640 30 -520 40 -430 C 45 -400 20 -380 25 -350 C 30 -330 45 -320 40 -290 C 20 -200 -60 -110 -150 -30 C -200 20 -170 80 -100 80 C -60 80 -30 60 0 70 C 20 110 10 140 -10 165 C 0 185 20 195 30 200 C 15 210 0 225 0 245 C 0 270 30 280 20 300 C 0 340 20 400 90 420 C 200 450 330 470 420 480 Z";
const Nose: React.FC<{ sniff: number; f: number }> = ({ sniff, f }) => {
  const blink = (f % 70) < 3 ? 0.15 : 1;
  return (
    <g transform={`scale(${1 + 0.03 * sniff} ${1 - 0.02 * sniff})`}>
      <path d={FACE} fill={INK} transform="translate(12 14)" />
      <path d={FACE} fill={SKIN} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <path d="M 420 -760 L 70 -760 C 60 -700 80 -650 130 -630 C 220 -600 330 -625 420 -600 Z" fill="#7a4a2a" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <ellipse cx={175} cy={40} rx={62} ry={30} fill="#f2a48a" opacity={0.55} />
      <path d="M 62 -405 Q 125 -440 195 -405" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <ellipse cx={118} cy={-300} rx={16} ry={24 * blink} fill={INK} />
      {blink > 0.5 && <circle cx={112} cy={-310} r={6} fill="#ffffff" />}
      <path d="M 30 200 Q 60 205 85 192" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d="M -120 -10 C -100 -40 -60 -40 -40 -10" fill="none" stroke="#e8a37c" strokeWidth={10} strokeLinecap="round" />
      <ellipse cx={-62} cy={40} rx={34 - 6 * sniff} ry={16 + 4 * sniff} fill="#7a3b3b" stroke={INK} strokeWidth={8} />
      <path d="M 10 -260 C -10 -190 -50 -130 -100 -70" fill="none" stroke="#ffffff" strokeOpacity={0.45} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};

export const BoardNef: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("nef").a, sky = cue("nef-sky").a, vatn = cue("nef-vatn").a, hak = cue("nef-hak").a;
  const k = pop(f, a, 8), c = pop(f, sky, 9), g = pop(f, vatn, 9), t = ease(f, hak, hak + 9);
  // the nose sniffs in pulses from its first frame, harder once the cloud is there
  const sniff = Math.max(0, Math.sin((f - a) * 0.35)) * (f >= sky ? 1 : 0.5);
  // the giant nose high on the right, the tiny cloud in its lens at its nostril, the glass and the tick below
  const N: [number, number] = [700, 800], NS = 1.15, C: [number, number] = [260, 960], nostril = [N[0] - 62 * NS, N[1] + 40 * NS];
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(${N[0]} ${N[1]}) scale(${NS * (0.8 + 0.2 * k)})`}><Nose sniff={sniff} f={f} /></g>
        {/* the sniff lines: from the cloud into the nostril */}
        {[0, 1, 2].map((i) => {
          const ph = ((f - a) * 0.06 + i / 3) % 1, x0 = C[0] + 140, x = x0 + (nostril[0] - 150 - x0) * ph, y = C[1] - 50 + i * 30 + (nostril[1] - C[1]) * ph;
          return <path key={i} d={`M ${x} ${y} q 25 -16 50 0 t 50 0`} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={Math.sin(Math.PI * ph) * 0.9} />;
        })}
        {/* the tiny cloud of gas, ringed by a lens */}
        {c > 0 && <g transform={`translate(${C[0]} ${C[1]}) scale(${1.1 * c})`}>
          <circle r={118} fill="#24305e" stroke={INK} strokeWidth={14} />
          <circle r={118} fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={6} />
          <path d="M 84 84 L 160 160" stroke={INK} strokeWidth={34} strokeLinecap="round" />
          <path d="M 84 84 L 160 160" stroke="#c9a46a" strokeWidth={20} strokeLinecap="round" />
          {[[-14, 6, 15], [12, -10, 11], [16, 16, 8]].map(([x, y, r], i) => <circle key={i} cx={x + 3 * Math.sin(f * 0.3 + i)} cy={y} r={r} fill={GAS} stroke={INK} strokeWidth={5} />)}
        </g>}
        {/* the glass of hot water with a few bubbles: harmless */}
        {g > 0 && <g transform={`translate(330 1420) scale(${0.85 * g})`}>
          <path d="M -120 -220 L -96 120 Q -94 140 -74 140 L 74 140 Q 94 140 96 120 L 120 -220 Z" fill="#cfe9f7" opacity={0.6} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
          <path d="M -110 -120 L -96 120 Q -94 136 -74 136 L 74 136 Q 94 136 96 120 L 110 -120 Z" fill={WATER} />
          <path d="M -110 -120 L 110 -120" stroke={WATER_L} strokeWidth={10} />
          {[0, 1, 2].map((i) => { const u = ((f - vatn) * 0.02 + i / 3) % 1; return <Bubble key={i} x={-40 + i * 40} y={110 - 210 * u} r={9} op={Math.sin(Math.PI * u)} />; })}
          {[0, 1].map((i) => <path key={i} d={wavy(-30 + i * 60, -150, 110, 8, f * 0.03 + i * 0.4)} fill="none" stroke="#ffffff" strokeOpacity={0.7} strokeWidth={8} strokeLinecap="round" />)}
        </g>}
        {/* the green tick */}
        {t > 0 && <g transform={`translate(800 1430) scale(${0.95 * t}) rotate(${-8 * (1 - lin(f, hak, hak + 12))})`}>
          <circle r={130} fill="#3fae5a" stroke={INK} strokeWidth={14} />
          <path d="M -62 4 L -16 52 L 70 -50" fill="none" stroke={INK} strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -62 4 L -16 52 L 70 -50" fill="none" stroke="#ffffff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        </g>}
      </svg>
    </AbsoluteFill>
  );
};
