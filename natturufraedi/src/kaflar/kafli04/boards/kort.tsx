// Kafli 4's map of today (row 10), in the pilot's board style (kafli01/boards.tsx: night-blue BOARD_BG, plum ink, flat
// fills, every part popped in on its cue). Content stays inside y 300-1560: the captions sit at 1610.
//   row 10  Iceland with its towns as little grey houses, each with a puff of black coal smoke; on "jarðhiti" the
//           smoke goes, and from "langflest" the houses light one after another in a warm orange, the steaming hot
//           springs glowing under them; a few far from the hot ground stay grey ("langflest", not all)
import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, ease, lin } from "../../../shared/overlays/util";
import { BOARD_BG, pop } from "../../../shared/overlays/board";
import { ICELAND_COAST } from "../../../shared/kit/iceland";
import { cue } from "../cues";

/** the strings this board writes (the glyph check) */
export const LABELS: string[] = [];

const LAND = "#8fb35a", LAND_L = "#a9c46c", GREY = "#9a948c", WARM = "#ffb347", ROOF = "#c94a2c";
/** the towns (lon, lat), Reykjavík's area first, in the order they light; `cold` ones stay grey */
const TOWNS: [number, number, boolean?][] = [
  [-21.93, 64.14], [-21.82, 64.12], [-21.97, 64.08], [-21.75, 64.16], [-21.19, 64.0], [-21.0, 63.93], [-22.08, 64.32], [-22.55, 64.0],
  [-21.92, 64.54], [-20.4, 63.84], [-18.09, 65.68], [-17.95, 65.62], [-17.34, 66.05], [-19.64, 65.75], [-18.53, 65.97], [-20.3, 65.66],
  [-18.9, 66.15], [-22.73, 65.07], [-14.4, 65.27], [-19.0, 63.42], [-23.12, 66.07, true], [-15.2, 64.25, true], [-20.27, 63.44, true], [-14.0, 65.26, true],
];
const proj = (W: number, x0: number, y0: number) => ([lon, lat]: [number, number]): [number, number] =>
  [x0 + ((lon + 24.6) / 11.2) * W, y0 + ((66.6 - lat) / 3.35) * W * 0.7077];
const pathOf = (pts: [number, number][], close = false) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + (close ? " Z" : "");

/** a little house at (x, y) (its foot), lit 0..1 (grey -> warm orange with a glowing window) */
const House: React.FC<{ x: number; y: number; lit: number; s?: number }> = ({ x, y, lit, s = 1 }) => {
  const wall = lit > 0.5 ? WARM : GREY;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.25 * Math.sin(Math.PI * Math.min(1, lit)))})`}>
      {lit > 0 && <circle cx={0} cy={-14} r={34} fill={WARM} opacity={0.35 * lit} />}
      <path d="M -15 0 L -15 -18 L 0 -31 L 15 -18 L 15 0 Z" fill={wall} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -19 -16 L 0 -34 L 19 -16" fill="none" stroke={lit > 0.5 ? ROOF : "#6d6660"} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={-5} y={-14} width={10} height={9} fill={lit > 0.5 ? "#fff3b0" : "#5d5852"} stroke={INK} strokeWidth={3} />
    </g>
  );
};
/** a black puff of coal smoke over a house, thinning away as k goes 1 -> 0 */
const Smoke: React.FC<{ x: number; y: number; k: number; f: number; i: number }> = ({ x, y, k, f, i }) => {
  if (k <= 0) return null;
  const rise = ((f * 0.6 + i * 7) % 24);
  return (
    <g opacity={k} transform={`translate(${x + 4} ${y - 40 - rise * 0.6 - (1 - k) * 30})`}>
      <circle cx={0} cy={0} r={9 + rise * 0.25} fill="#3a3436" stroke={INK} strokeWidth={3} />
      <circle cx={8} cy={-12} r={7 + rise * 0.2} fill="#4a4446" stroke={INK} strokeWidth={3} />
    </g>
  );
};

export const BoardKort: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("kort").a, hiti = cue("kort-hiti").a, hus = cue("kort-hus").a, end = cue("kort").b;
  const P = proj(960, 60, 560), coast = ICELAND_COAST.map(P), k = pop(f, a, 9);
  const gone = lin(f, hiti, hiti + 14);
  // the warm ones light one after another from "langflest", the last a few frames before the cut
  const warm = TOWNS.filter((t) => !t[2]).length, step = Math.max(1.5, Math.min(3, (end - 12 - hus) / warm));
  let n = 0;
  const lit = TOWNS.map((t) => (t[2] ? 0 : ease(f, hus + step * n++, hus + step * (n - 1) + 8)));
  const push = 0.06 * lin(f, a, end);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5), transform: `scale(${(0.82 + 0.18 * k) * (1 + push)})`, transformOrigin: "540px 900px" }}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M 0 ${440 + i * 150} q 90 -16 180 0 t 180 0 t 180 0 t 180 0 t 180 0 t 180 0`} fill="none" stroke="#2c3f75" strokeWidth={5} />)}
        <path d={pathOf(coast.map(([x, y]) => [x + 10, y + 14]), true)} fill={INK} opacity={0.5} />
        <path d={pathOf(coast, true)} fill={LAND} />
        <defs><clipPath id="k4coast"><path d={pathOf(coast, true)} /></clipPath></defs>
        <ellipse cx={560} cy={840} rx={300} ry={150} fill={LAND_L} opacity={0.7} clipPath="url(#k4coast)" />
        <path d={pathOf(coast, true)} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        {/* the houses: grey with their coal smoke; the smoke goes on "jarðhiti", then each lights warm */}
        {TOWNS.map(([lon, lat], i) => { const [x, y] = P([lon, lat]); return <g key={i}><House x={x} y={y} lit={lit[i]} s={1.15} /><Smoke x={x} y={y} k={1 - gone} f={f} i={i} /></g>; })}
      </svg>
    </AbsoluteFill>
  );
};
