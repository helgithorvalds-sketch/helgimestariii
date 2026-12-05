// Kafli 3's molecule board (rows 13-15), in the pilot's board style: night-blue BOARD_BG, plum ink, flat fills, every
// part popped in on its cue. Content stays inside y 300-1560 (the captions sit at 1610).
//   row 13  a sea of little air molecules fills the window ("af hverri milljón"); from "fjögur" the counter rolls up and
//           lands on 415 on "fimmtán" while the CO₂ molecules light up among them; it reads like the plaque's bottom
//           line, 415 ppm CO₂
//   row 14  from "áður" it rolls back to 280 (fewer lit), a coal lump on "kolum", an oil drum on "olíu"; from
//           "áttatíu" forward to 415 by the cut, chimneys and cars popping up along the bottom on the way: 280 → 415
//   row 15  from "fjölgar" it keeps ticking up past 415, one at a time, and more molecules light; the chimneys smoke
// The counter is an odometer (boards/odometer.tsx): only the units ever rest between digits while it runs.
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { hh } from "../../../shared/math";
import { cue } from "../cues";
import { Odometer } from "./odometer";
import { CO2, Air } from "./earth";

/** the strings this board writes (the glyph check) */
export const LABELS = ["MILLJÓN", "ppm", "CO₂", "280 → 415", "0123456789"];

const smooth = Easing.inOut(Easing.sin);
/** frames the counter rests on 280 after "áttatíu" (the board's beat: 280, still), through the spoken word (its last
 *  syllable ends about 1135), before it rolls back up to 415 on "þeim" */
export const HOLD_280 = 15;
/** an even roll: speeding up over the first share r of the way and slowing over the last, steady between (its top
 *  speed only 1 / (1 - r) of the average, so a long count stays readable) */
const trap = (u: number, r = 0.2) => {
  const v = 1 / (1 - r), x = Math.max(0, Math.min(1, u));
  return x < r ? (0.5 * v * x * x) / r : x > 1 - r ? 1 - (0.5 * v * (1 - x) * (1 - x)) / r : 0.5 * v * r + v * (x - r);
};
/** the ppm counter's value at frame f (an odometer's value: whole numbers at rest): 0 until "fjögur", 415 on "fimmtán",
 *  back to 280 on "áttatíu" (resting there HOLD_280 frames), 415 again at the cut to row 15 ("þeim"), then from
 *  "fjölgar" one more every 7 frames (each step rolls over 4) */
export const ppmAt = (f: number): number => {
  const c = (id: string) => cue(id).a;
  const up = c("ppm-count"), at415 = c("ppm-415"), back = c("ppm-back"), at280 = c("ppm-280"), again = c("ppm-aftur"), more = c("ppm-fjolgar");
  if (f < up) return 0;
  if (f < at415) return 415 * interpolate(f, [up, at415], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  if (f < back) return 415;
  if (f < at280) return interpolate(f, [back, at280], [415, 280], { ...cl, easing: smooth });
  if (f <= at280 + HOLD_280) return 280;
  if (f < again) return 280 + 135 * trap((f - at280 - HOLD_280) / (again - at280 - HOLD_280));
  if (f < more) return 415;
  const t = f - more, n = Math.floor(t / 7), r = Math.min(1, (t - n * 7) / 4);
  return 415 + n + smooth(r);
};

// the molecule sea: a jittered grid in the window x 90-990, y 330-950 (big enough to read on a phone)
const COLS = 12, ROWS = 9, X0 = 90, Y0 = 330, WW = 900, WH = 620;
const N = COLS * ROWS;
/** which molecules turn out to be CO₂, in the order they light (a fixed shuffle) */
const ORDER = Array.from({ length: N }, (_, i) => i).sort((p, q) => hh(p, 41) - hh(q, 41));
const RANK = ORDER.reduce((r, i, n) => { r[i] = n; return r; }, [] as number[]);
/** how many are lit for a ppm value: 12 at 415 (one in fourteen, for the picture; really one in 2400) */
const litFor = (v: number) => (12 * v) / 415;

/** a chimney with puffs of smoke (local: foot at 0, 0) */
const Chimney: React.FC<{ f: number; k: number; i: number }> = ({ f, k, i }) => (
  <g transform={`scale(${k})`}>
    <rect x={-70} y={-70} width={140} height={70} fill="#8a5a4a" stroke={INK} strokeWidth={7} />
    <rect x={-20} y={-170} width={44} height={110} fill="#a96a52" stroke={INK} strokeWidth={7} />
    <rect x={-26} y={-182} width={56} height={18} fill="#6f4a3e" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((j) => { const t = ((f * 1.3 + j * 22 + i * 9) % 66) / 66; return <circle key={j} cx={2 + 40 * t + 8 * Math.sin(t * 9 + i)} cy={-196 - 120 * t} r={14 + 22 * t} fill="#9aa3b5" opacity={0.85 * (1 - t)} stroke={INK} strokeWidth={4} strokeOpacity={0.6 * (1 - t)} />; })}
  </g>
);
/** a little car (local: wheels on 0) */
const Car: React.FC<{ k: number; col: string }> = ({ k, col }) => (
  <g transform={`scale(${k})`}>
    <path d="M -80 -22 L -70 -52 L -36 -54 L -18 -82 L 34 -82 L 54 -54 L 82 -48 L 86 -22 Z" fill={col} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -12 -74 L 28 -74 L 42 -56 L -26 -56 Z" fill="#cfe6f4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[-48, 52].map((x) => <circle key={x} cx={x} cy={-14} r={18} fill={INK} />)}
    <path d="M 86 -30 q 24 -4 30 -20" fill="none" stroke="#9aa3b5" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
  </g>
);
/** a lump of coal */
const Coal: React.FC<{ k: number }> = ({ k }) => (
  <g transform={`scale(${k})`}>
    <path d="M -64 0 L -54 -50 L -12 -72 L 40 -60 L 66 -20 L 56 0 Z" fill="#2f2b33" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -30 -46 L -8 -58 L 20 -50" fill="none" stroke="#6a6474" strokeWidth={7} strokeLinecap="round" />
  </g>
);
/** an oil drum with a black drop on it */
const Drum: React.FC<{ k: number }> = ({ k }) => (
  <g transform={`scale(${k})`}>
    <rect x={-50} y={-130} width={100} height={130} rx={10} fill="#3d6a8a" stroke={INK} strokeWidth={8} />
    {[-92, -40].map((y) => <line key={y} x1={-50} y1={y} x2={50} y2={y} stroke={INK} strokeWidth={6} />)}
    <path d="M 0 -118 Q 22 -86 20 -74 Q 16 -56 0 -56 Q -16 -56 -20 -74 Q -22 -86 0 -118 Z" fill="#1d1a22" stroke="#f4efe3" strokeWidth={4} />
  </g>
);

export const BoardPpm: React.FC<{ f: number }> = ({ f }) => {
  const c = (id: string) => cue(id).a;
  const a = c("ppm"), mil = c("ppm-milljon"), cnt = c("ppm-count"), co2 = c("ppm-co2"), kol = c("ppm-kol"), oliu = c("ppm-oliu"), at280 = c("ppm-280"), again = c("ppm-aftur");
  const k = pop(f, a, 8), v = ppmAt(f), lit = litFor(v);
  // the sea fills in a quick wave, left to right, by "milljón" + 10
  const fill = (i: number) => pop(f, a + 2 + ((i % COLS) / COLS) * (mil + 10 - a - 8), 6);
  // the forward roll: 3 chimneys and 3 cars pop along the bottom between 280 and 415
  const stuff = Array.from({ length: 6 }, (_, i) => ({ i, at: at280 + HOLD_280 + i * Math.max(2, (again - at280 - HOLD_280 - 4) / 6), x: 430 + i * 105 }));
  const cntK = pop(f, cnt, 7);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* the window onto the air */}
        <rect x={X0 - 30} y={Y0 - 30} width={WW + 60} height={WH + 60} rx={34} fill="#2c4585" stroke={INK} strokeWidth={12} />
        {Array.from({ length: N }, (_, i) => {
          const col = i % COLS, row = Math.floor(i / COLS), x = X0 + (col + 0.5) * (WW / COLS) + 14 * (hh(i, 42) - 0.5) + 5 * Math.sin(f * 0.11 + i),
            y = Y0 + (row + 0.5) * (WH / ROWS) + 12 * (hh(i, 43) - 0.5) + 5 * Math.cos(f * 0.09 + i * 1.3), rot = 360 * hh(i, 44) + f * (hh(i, 45) - 0.5) * 2;
          const rank = RANK[i], on = Math.max(0, Math.min(1, lit - rank)), s = fill(i);
          if (s <= 0) return null;
          return <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            {on > 0 ? <CO2 x={0} y={0} s={10 + 3 * on} rot={rot} glow={on} /> : <Air x={0} y={0} s={13} rot={rot} />}
          </g>;
        })}
        {/* the counter: three odometer windows and the unit, as on the plaque */}
        {cntK > 0 && <g transform={`translate(540 1185) scale(${cntK}) translate(-540 -1185)`}>
          <rect x={262} y={1080} width={640} height={210} rx={30} fill="#253b74" stroke={INK} strokeWidth={12} />
          <Odometer v={v} n={3} cx={492} cy={1185} w={130} h={170} g={16} />
          <text x={722} y={1218} fontFamily={DISPLAY} fontWeight={800} fontSize={86} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke fill">ppm</text>
        </g>}
        {/* the ground strip: coal, oil, then the chimneys and cars of the last two hundred years */}
        {f >= kol - 4 && <rect x={40} y={1500} width={1000} height={20} rx={10} fill="#3a4f86" stroke={INK} strokeWidth={6} opacity={pop(f, kol, 6)} />}
        <g transform="translate(130 1500)"><Coal k={pop(f, kol, 8)} /></g>
        <g transform="translate(290 1500)"><Drum k={pop(f, oliu, 8)} /></g>
        {stuff.map(({ i, at, x }) => <g key={i} transform={`translate(${x} 1500)`}>{i % 2 ? <Car k={pop(f, at, 6) * 0.9} col={["#e8473f", "#3aa0d8", "#f2c230"][i % 3]} /> : <Chimney f={f} k={pop(f, at, 6) * 0.75} i={i} />}</g>)}
      </svg>
      <Tag f={f} a={mil} x={540} y={318} text="MILLJÓN" size={56} />
      <Tag f={f} a={co2} x={135} y={1185} text="CO₂" size={70} bg={YEL} rot={-5} />
      <Tag f={f} a={at280 + 14} x={540} y={1015} text="280 → 415" size={62} bg={YEL} rot={-2} />
    </AbsoluteFill>
  );
};
