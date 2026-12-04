// Kafli 2's concept boards, in the pilot's board style (kafli01/boards.tsx): the new words named on the board as the
// narrator says them. Content stays inside y 300-1560 (the slams own the top, the captions sit at 1610).
//   BoardRof     (row 16)  water, ice and wind each carry bits of rock away to the right: ROF
//   BoardSet     (row 22)  in still water the stones sink first, the sand after, layer on layer: SET
//   BoardLikning (row 25)  the drift beside the flood's sand: VINDUR → FLÓÐ, SNJÓR → SANDUR, SKAFL → SET (the
//                          Skotlisti's arrows between the pairs)
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { hh } from "../../../shared/math";
import { cue } from "../cues";

const WATER = "#3d8fd0", ROCK = "#8d8a86", SAND = "#d9b77a", BED = "#6b5a4c", SNOW = "#f4f8fc", RED_HOUSE = "#c43c2e";
/** the strings these boards write (the glyph check) */
export const LABELS = ["VATN", "ÍS", "VINDUR", "ROF", "SET", "GRJÓT", "FLÓÐ", "SNJÓR", "SANDUR", "SKAFL"];

/** a little rock chip (r px) */
const Chip: React.FC<{ r: number; rot: number; col?: string }> = ({ r, rot, col = ROCK }) => (
  <path transform={`rotate(${rot})`} d={`M ${-r} ${r * 0.2} L ${-r * 0.4} ${-r * 0.8} L ${r * 0.7} ${-r * 0.6} L ${r} ${r * 0.3} L ${r * 0.1} ${r * 0.8} Z`} fill={col} stroke={INK} strokeWidth={Math.max(3, r * 0.22)} strokeLinejoin="round" />
);
// ---------------- row 16: ROF ----------------
const Drop: React.FC = () => (
  <g><path d="M 0 -95 Q 70 0 62 36 Q 52 90 0 90 Q -52 90 -62 36 Q -70 0 0 -95 Z" fill={WATER} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -26 10 Q -32 40 -14 62" fill="none" stroke="#d8eefb" strokeWidth={11} strokeLinecap="round" /></g>
);
const Glacier: React.FC = () => (
  <g><path d="M -110 70 L -80 -40 L -30 -80 L 40 -70 L 100 -20 L 118 70 Z" fill="#eef6fb" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -80 -40 L -40 10 L 10 -20 L 60 20 L 100 -20" fill="none" stroke="#8cc3e6" strokeWidth={8} strokeLinejoin="round" />
    <path d="M -110 70 L 118 70" stroke={INK} strokeWidth={10} /></g>
);
const Gust: React.FC<{ f: number }> = ({ f }) => (
  <g>{[[-60, 0, 150], [-90, -46, 110], [-40, 46, 120]].map(([x, y, l], i) => (
    <path key={i} d={`M ${x} ${y} L ${x + l} ${y} q 40 0 40 -26 q 0 -26 -26 -26`} fill="none" stroke="#e9f2f8" strokeWidth={14} strokeLinecap="round" transform={`translate(${6 * Math.sin(f * 0.3 + i)} 0)`} />))}</g>
);
export const BoardRof: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("rof").a, carry = cue("rof-carry").a, tag = cue("rof-tag").a;
  const lanes = [{ a: cue("rof-vatn").a, Icon: () => <Drop />, label: "VATN" }, { a: cue("rof-is").a, Icon: () => <Glacier />, label: "ÍS" }, { a: cue("rof-vindur").a, Icon: () => <Gust f={f} />, label: "VINDUR" }];
  const k = pop(f, a, 8);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {lanes.map(({ a: la, Icon }, i) => {
          const y = 560 + i * 330, ki = pop(f, la, 8);
          if (ki <= 0) return null;
          return <g key={i}>
            {/* the lane: the ground the bits leave from (left) and are carried over */}
            <path d={`M 60 ${y + 110} L 1020 ${y + 110}`} stroke="#2c3f75" strokeWidth={10} strokeLinecap="round" strokeDasharray="4 26" />
            <g transform={`translate(195 ${y}) scale(${1.25 * ki})`}><Icon /></g>
            {/* its bits: from the rock at the icon's foot, carried off to the right from "flytur" */}
            {Array.from({ length: 5 }, (_, j) => {
              const t = Math.max(0, f - carry - j * 6), x = 350 + ((t * (11 + 2 * i) + j * 140) % 700), yy = y + 62 - 28 * Math.abs(Math.sin(t * 0.25 + j)) * (i === 2 ? 2 : 1);
              return f >= carry ? <g key={j} transform={`translate(${x} ${yy})`}><Chip r={20 + 10 * hh(j + i * 5, 3)} rot={t * 9} col={j % 2 ? ROCK : SAND} /></g>
                : <g key={j} transform={`translate(${350 + j * 30} ${y + 72})`}><Chip r={18} rot={j * 40} /></g>;
            })}
            {f >= carry && <Arrow f={f} a={carry + i * 3} x0={370} y0={y - 50} x1={960} y1={y - 50} w={28} />}
          </g>;
        })}
      </svg>
      {lanes.map(({ a: la, label }, i) => <Tag key={label} f={f} a={la + 3} x={195} y={560 + i * 330 + 108} text={label} size={52} />)}
      <Tag f={f} a={tag} x={600} y={1490} text="ROF" size={110} bg={YEL} rot={-3} />
    </AbsoluteFill>
  );
};

// ---------------- row 22: SET ----------------
/** where grain i settles (x, its layer's height above the floor) and how fast it sinks */
const grainOf = (i: number) => {
  const stone = i < 14;
  return { stone, x: 150 + 780 * hh(i, 11), r: stone ? 32 + 14 * hh(i, 12) : 10 + 5 * hh(i, 12), start: stone ? 0 : 8 + 18 * hh(i, 13), v: stone ? 26 : 9 + 3 * hh(i, 14), y0: 540 + 260 * hh(i, 15) };
};
export const BoardSet: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("set").a, sandA = cue("set-sand").a, tag = cue("set-tag").a, floor = 1360;
  const k = pop(f, a, 8);
  // the layers: stones first (from "grjótið"), then the sand over them (from "sandurinn")
  const stoneH = 120 * interpolate(f, [a + 10, a + 40], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const sandH = 100 * interpolate(f, [sandA + 16, sandA + 70], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <rect x={80} y={430} width={920} height={floor - 430} fill={WATER} opacity={0.85} />
        <rect x={80} y={430} width={920} height={60} fill="#5ea6dc" />
        {/* the floor, and the layers building on it */}
        <rect x={80} y={floor} width={920} height={120} fill={BED} stroke={INK} strokeWidth={10} />
        {stoneH > 0 && <path d={`M 80 ${floor} L 80 ${floor - stoneH} ${Array.from({ length: 12 }, (_, i) => `Q ${80 + i * 76.6 + 38} ${floor - stoneH - 14} ${80 + (i + 1) * 76.6} ${floor - stoneH}`).join(" ")} L 1000 ${floor} Z`} fill="#77736e" stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
        {sandH > 0 && <path d={`M 80 ${floor - stoneH} L 80 ${floor - stoneH - sandH} Q 540 ${floor - stoneH - sandH - 16} 1000 ${floor - stoneH - sandH} L 1000 ${floor - stoneH} Z`} fill={SAND} stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
        {stoneH > 10 && Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={120 + (i % 8) * 116 + (i >= 8 ? 58 : 0)} cy={floor - stoneH * (i >= 8 ? 0.68 : 0.3)} rx={36 + 8 * hh(i, 21)} ry={20 + 4 * hh(i, 22)} fill={i % 3 ? "#9a958f" : "#8a857f"} stroke={INK} strokeWidth={5} opacity={lin(stoneH, 20 + 40 * (i >= 8 ? 1 : 0), 50 + 40 * (i >= 8 ? 1 : 0))} />)}
        {sandH > 10 && Array.from({ length: 30 }, (_, i) => <circle key={i} cx={110 + 860 * hh(i, 23)} cy={floor - stoneH - sandH * (0.2 + 0.6 * hh(i, 24))} r={4} fill="#b8935a" />)}
        {/* the grains sinking (stones fast, sand slow) until they reach the layer */}
        {Array.from({ length: 40 }, (_, i) => {
          const g = grainOf(i), t0 = (g.stone ? a : sandA) + g.start, y = g.y0 + g.v * Math.max(0, f - t0) * (g.stone ? 1 : 0.9), land = floor - (g.stone ? 0 : stoneH) - g.r;
          if (f < t0 - 6 || y >= land) return null;
          return <g key={i} transform={`translate(${g.x} ${y})`} opacity={lin(f, t0 - 6, t0)}>
            {g.stone ? <Chip r={g.r} rot={i * 37} /> : <circle r={g.r} fill={SAND} stroke={INK} strokeWidth={3.5} />}
            <line x1={0} y1={-g.r - 8} x2={0} y2={-g.r - 40} stroke="#d8eefb" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
          </g>;
        })}
        <path d="M 80 430 L 1000 430" stroke={INK} strokeWidth={10} />
        <rect x={80} y={430} width={920} height={floor + 120 - 430} fill="none" stroke={INK} strokeWidth={12} />
        {f >= tag && <Arrow f={f} a={tag} x0={890} y0={1530} x1={820} y1={floor - stoneH - sandH + 10} w={24} />}
      </svg>
      <Tag f={f} a={a + 34} x={250} y={1360 - 60} text="GRJÓT" size={50} />
      <Tag f={f} a={sandA + 56} x={250} y={1360 - 120 - 50} text="SANDUR" size={50} />
      <Tag f={f} a={tag} x={700} y={1520} text="SET" size={96} bg={YEL} rot={-3} />
    </AbsoluteFill>
  );
};

// ---------------- row 25: the drift and the sand ----------------
/** the drift panel (local 440 x 440): a red house, wind lines from the left, the white drift banked in its lee */
const DriftPanel: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={0} y={0} width={440} height={440} rx={26} fill="#b9c7d6" />
    <rect x={0} y={300} width={440} height={140} fill={SNOW} />
    <rect x={80} y={190} width={130} height={110} fill={RED_HOUSE} stroke={INK} strokeWidth={7} />
    <path d="M 66 194 L 145 128 L 224 194 Z" fill="#e6edf5" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={130} y={236} width={30} height={30} fill="#ffe9a8" stroke={INK} strokeWidth={5} />
    <path d="M 210 300 L 210 238 Q 280 236 330 268 Q 380 296 420 300 Z" fill={SNOW} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => { const x = ((f * 6 + i * 150) % 360) - 60; return <path key={i} d={`M ${x} ${150 + i * 40} l 90 0`} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.9} />; })}
    <rect x={0} y={0} width={440} height={440} rx={26} fill="none" stroke={INK} strokeWidth={10} />
  </g>
);
/** the flood panel (local 440 x 440): a brown flood from the left slowing over the sand, its load settling in a bank */
const SandPanel: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={0} y={0} width={440} height={440} rx={26} fill="#9fd0ee" />
    <rect x={0} y={250} width={440} height={190} fill="#2f3033" />
    <path d="M 0 210 Q 160 200 260 240 Q 330 262 440 268 L 440 300 L 0 300 Z" fill="#8a6a4c" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 200 300 L 230 262 Q 300 250 360 268 Q 410 282 440 284 L 440 300 Z" fill={SAND} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => { const x = ((f * 5 + i * 140) % 320) - 40; return <path key={i} d={`M ${x} ${222 + i * 14} l ${70 - i * 15} 0`} stroke="#e8d5b8" strokeWidth={6} strokeLinecap="round" />; })}
    <rect x={0} y={0} width={440} height={440} rx={26} fill="none" stroke={INK} strokeWidth={10} />
  </g>
);
export const BoardLikning: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("likning").a, r1 = cue("likning-vindur").a, r2 = cue("likning-snjor").a, r3 = cue("likning-skafl").a;
  const k = pop(f, a, 8), kr = pop(f, a + 6, 8);
  const rows: [number, string, string, boolean][] = [[r1, "VINDUR", "FLÓÐ", false], [r2, "SNJÓR", "SANDUR", false], [r3, "SKAFL", "SET", true]];
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(50 380) scale(${1.08 * k})`}><DriftPanel f={f} /></g>
        <g transform={`translate(555 380) scale(${1.08 * kr})`}><SandPanel f={f} /></g>
      </svg>
      {rows.map(([ra, l, r, hl], i) => (
        <React.Fragment key={l}>
          <Tag f={f} a={ra} x={270} y={1030 + i * 180} text={l} size={76} />
          <Tag f={f} a={ra + 5} x={810} y={1030 + i * 180} text={r} size={76} bg={hl ? YEL : "#fff"} />
        </React.Fragment>
      ))}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {rows.map(([ra], i) => <Arrow key={i} f={f} a={ra + 3} x0={458} y0={1030 + i * 180} x1={608} y1={1030 + i * 180} w={26} />)}
      </svg>
    </AbsoluteFill>
  );
};
