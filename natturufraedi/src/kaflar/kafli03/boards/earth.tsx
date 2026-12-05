// Kafli 3's board parts (SVG, inside a board's <svg>, in the pilot's board style: plum ink, flat fills): the Earth from
// space (seas, land, a highlight; it can warm, or freeze over), the sun, the straight sunlight arrow and the red wavy
// heat arrow, a carbon dioxide molecule (one dark carbon between two red oxygens), a plain air molecule, and the
// stars behind. Every part is a pure function of its props.
import React from "react";
import { INK, YEL } from "../../../shared/overlays/util";

export const RED = "#e8473f", SEA = "#2f7fbf", SEA_L = "#58a6dc", LAND = "#7fa84a", LAND_D = "#5f8a3a", ICE = "#f2f7fb", ORANGE = "#ff8a1e";
export const VIOLET = "#a56bff", CO2_C = "#3a3340", CO2_O = "#e8473f", AIR = "#9fb7d9";
/** a + (b - a) * k for two #rrggbb colours, as #rrggbb (so mixes nest) */
const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)], t = Math.max(0, Math.min(1, k));
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};

/** the Earth, radius r at (cx, cy): seas and three continents, a highlight; `warm` (0..1) tints it toward a warm glow,
 *  `ice` (0..1) freezes it over (white from the poles in) */
export const Earth: React.FC<{ cx: number; cy: number; r: number; warm?: number; ice?: number; id: string }> = ({ cx, cy, r, warm = 0, ice = 0, id }) => {
  const s = r / 100, sea = mix(mix(SEA, "#3d8fca", warm), ICE, ice * 0.95), land = mix(mix(LAND, "#b5a246", warm), ICE, ice), landD = mix(mix(LAND_D, "#9a7d38", warm), "#d6e2ec", ice);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      {/* (the clip is in the scaled group's own units: the disc is r = 100 there) */}
      <defs><clipPath id={`earth-${id}`}><circle r={100} /></clipPath></defs>
      <circle r={r} fill={sea} />
      <g clipPath={`url(#earth-${id})`} transform={`scale(${s})`}>
        <path d="M -78 -40 Q -60 -78 -20 -70 Q 6 -62 -4 -36 Q -16 -14 -40 -8 Q -50 20 -36 46 Q -46 70 -66 50 Q -88 20 -86 -10 Z" fill={land} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 18 -58 Q 52 -80 82 -48 Q 92 -20 70 -6 Q 52 4 60 30 Q 50 62 26 58 Q 14 30 22 8 Q 4 -10 10 -34 Z" fill={land} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -6 74 Q 20 62 40 76 Q 30 96 4 96 Z" fill={landD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* the poles' ice, spreading over it as it freezes */}
        <ellipse cx={0} cy={-100} rx={70 + 90 * ice} ry={22 + 160 * ice} fill={ICE} opacity={0.95} />
        <ellipse cx={0} cy={100} rx={70 + 90 * ice} ry={22 + 160 * ice} fill={ICE} opacity={0.95} />
        {/* a soft highlight top-left, a shade bottom-right */}
        <circle cx={-34} cy={-38} r={64} fill="#ffffff" opacity={0.16} />
        <path d="M 100 -10 A 100 100 0 0 1 -10 100 A 120 120 0 0 0 100 -10 Z" fill={INK} opacity={0.18} />
      </g>
      {warm > 0 && <circle r={r * 1.02} fill="none" stroke={ORANGE} strokeWidth={r * 0.08 * warm} opacity={0.55 * warm} />}
      <circle r={r} fill="none" stroke={INK} strokeWidth={10} />
    </g>
  );
};

/** the sun at (cx, cy), radius r: a yellow disc with its rays, turning slowly */
export const Sun: React.FC<{ cx: number; cy: number; r: number; f: number }> = ({ cx, cy, r, f }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${f * 0.6})`}>
    {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d={`M ${-r * 0.16} ${-r * 1.12} L 0 ${-r * 1.5} L ${r * 0.16} ${-r * 1.12} Z`} fill={ORANGE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    <circle r={r} fill={YEL} stroke={INK} strokeWidth={10} />
    <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.3} fill="#fff6c8" opacity={0.7} />
  </g>
);

/** a straight arrow from (x0, y0) toward (x1, y1), drawn k (0..1) of the way, its head at the tip */
export const Ray: React.FC<{ x0: number; y0: number; x1: number; y1: number; k: number; col?: string; w?: number }> = ({ x0, y0, x1, y1, k, col = YEL, w = 18 }) => {
  if (k <= 0) return null;
  const L = Math.hypot(x1 - x0, y1 - y0) * Math.min(1, k), ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, hl = w * 1.7, hw = w * 1.3;
  const d = `M 0 ${-w / 2} L ${Math.max(0, L - hl)} ${-w / 2} L ${Math.max(0, L - hl)} ${-hw} L ${L} 0 L ${Math.max(0, L - hl)} ${hw} L ${Math.max(0, L - hl)} ${w / 2} L 0 ${w / 2} Z`;
  return <g transform={`translate(${x0} ${y0}) rotate(${ang})`}><path d={d} fill={col} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>;
};

/** a red wavy heat arrow from (x0, y0) toward (x1, y1), drawn k of the way (the wave travels along it with f) */
export const Wave: React.FC<{ x0: number; y0: number; x1: number; y1: number; k: number; f: number; col?: string; w?: number }> = ({ x0, y0, x1, y1, k, f, col = RED, w = 14 }) => {
  if (k <= 0) return null;
  const L = Math.hypot(x1 - x0, y1 - y0) * Math.min(1, k), ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, hl = w * 2.2, amp = w * 0.9;
  const pts: string[] = [];
  for (let x = 0; x <= Math.max(0, L - hl); x += 6) pts.push(`${x},${(amp * Math.sin(x / 22 - f * 0.5)).toFixed(1)}`);
  const ye = amp * Math.sin(Math.max(0, L - hl) / 22 - f * 0.5);
  return (
    <g transform={`translate(${x0} ${y0}) rotate(${ang})`}>
      <polyline points={pts.join(" ")} fill="none" stroke={INK} strokeWidth={w + 12} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={pts.join(" ")} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      {L > hl && <path d={`M ${L - hl} ${ye - w * 1.5} L ${L} ${ye} L ${L - hl} ${ye + w * 1.5} Z`} fill={col} stroke={INK} strokeWidth={7} strokeLinejoin="round" />}
    </g>
  );
};

/** a carbon dioxide molecule at (x, y), size s (its carbon's radius), turned rot degrees; `glow` rings it */
export const CO2: React.FC<{ x: number; y: number; s: number; rot?: number; glow?: number }> = ({ x, y, s, rot = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {glow > 0 && <ellipse rx={s * 3.4} ry={s * 1.9} fill={YEL} opacity={0.45 * glow} />}
    <circle cx={-s * 1.55} r={s * 0.9} fill={CO2_O} stroke={INK} strokeWidth={Math.max(2, s * 0.28)} />
    <circle cx={s * 1.55} r={s * 0.9} fill={CO2_O} stroke={INK} strokeWidth={Math.max(2, s * 0.28)} />
    <circle r={s} fill={CO2_C} stroke={INK} strokeWidth={Math.max(2, s * 0.28)} />
  </g>
);

/** a plain air molecule (two pale atoms) at (x, y), size s */
export const Air: React.FC<{ x: number; y: number; s: number; rot?: number; op?: number }> = ({ x, y, s, rot = 0, op = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
    <circle cx={-s * 0.7} r={s} fill={AIR} stroke={INK} strokeWidth={Math.max(2, s * 0.22)} />
    <circle cx={s * 0.7} r={s} fill="#c3d3ea" stroke={INK} strokeWidth={Math.max(2, s * 0.22)} />
  </g>
);

/** stars on the night of space, a fixed scatter over the board */
export const Stars: React.FC<{ n?: number; f?: number }> = ({ n = 70, f = 0 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = (i * 397.3) % 1080, y = 300 + ((i * 211.7) % 1260), r = 2 + (i % 3), tw = 0.5 + 0.5 * Math.sin(f * 0.15 + i);
      return <circle key={i} cx={x} cy={y} r={r} fill="#ffffff" opacity={0.25 + 0.45 * tw} />;
    })}
  </g>
);
