// Kafli 4's board parts, shared by its board families (boards/*.tsx) in the pilot's board style (plum ink, flat fills,
// fat strokes): Sóley on her bike as a board icon, the energy's forms (the star, the bolt, the arrow, the heat wave),
// the meters that fill and drain, the gas bubbles, and the steaming hot water. Each is an SVG <g> drawn inside a
// board's <svg>, at the origin it names.
import React from "react";
import { INK, YEL } from "../../../shared/overlays/util";

export const RED = "#e8473f", ORANGE = "#ff8a1e", KV = "#ffb02e", ROCK = "#6b4a52", ROCK_D = "#4a3340", GRASS = "#86a947";
export const WATER = "#3f9fd8", WATER_L = "#8fd0f2", GAS = "#c9d84a", SKIN = "#f5c9a0", STEEL = "#8a93a3";
/** the three energies' colours on the meters and the chain */
export const PE = "#3f86d8", KE = "#46b35a", HEAT = RED, ELEC = YEL;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Sóley on her bike, side on, riding right: the wheels' contact on the ground at the origin, `tilt` degrees (the
 *  slope), `spin` the wheels' turn (radians), `hot` 0..1 the rear brake glowing */
export const Rider: React.FC<{ x: number; y: number; s?: number; tilt?: number; spin?: number; hot?: number; flip?: boolean }> = ({ x, y, s = 1, tilt = 0, spin = 0, hot = 0, flip }) => {
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} -34)`}>
      <circle r={34} fill="none" stroke={INK} strokeWidth={9} />
      {[0, 1, 2].map((i) => <line key={i} x1={0} y1={0} x2={30 * Math.cos(spin + (i * Math.PI) / 1.5)} y2={30 * Math.sin(spin + (i * Math.PI) / 1.5)} stroke={INK} strokeWidth={3} />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      {hot > 0 && <circle cx={-52} cy={-34} r={30 + 26 * hot} fill={ORANGE} opacity={0.55 * hot} />}
      {wheel(-52)}{wheel(52)}
      {hot > 0 && <path d="M -78 -48 A 30 30 0 0 1 -52 -64" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={hot} />}
      {/* the frame, the seat and the bars */}
      <path d="M -52 -34 L -12 -34 L 22 -84 L -28 -84 Z M 52 -34 L 30 -96" fill="none" stroke="#2f8ab8" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M -40 -92 L -16 -92" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d="M 24 -104 L 40 -100" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      {/* her: blue trousers to the pedal, the lopapeysa leaning on the bars, the arm, the helmet over red braids */}
      <path d="M -24 -94 L -8 -56 L -14 -36" fill="none" stroke="#3b4f7a" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -36 -96 Q -40 -150 -6 -168 Q 16 -150 14 -128 L -8 -96 Z" fill="#efe6d2" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -24 -158 Q -6 -150 8 -160" fill="none" stroke="#d9553f" strokeWidth={8} />
      <path d="M -26 -150 Q -6 -140 12 -150" fill="none" stroke="#2f4470" strokeWidth={6} />
      <path d="M 0 -150 Q 22 -128 34 -104" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M 0 -150 Q 22 -128 34 -104" fill="none" stroke="#efe6d2" strokeWidth={8} strokeLinecap="round" />
      <path d="M -26 -176 Q -40 -160 -36 -140" fill="none" stroke="#a8532e" strokeWidth={8} strokeLinecap="round" />
      <circle cx={-6} cy={-188} r={22} fill={SKIN} stroke={INK} strokeWidth={6} />
      <circle cx={6} cy={-190} r={3.5} fill={INK} />
      <path d="M -30 -192 Q -26 -222 2 -220 Q 26 -216 22 -194 Z" fill="#e9b949" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

/** a five-pointed star of outer radius r round the origin (the energy ball) */
export const starPath = (r: number, inner = 0.45) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * inner : r; pts.push(`${(Math.cos(t) * q).toFixed(1)} ${(Math.sin(t) * q).toFixed(1)}`); }
  return `M ${pts.join(" L ")} Z`;
};
/** a lightning bolt about 2r tall round the origin */
export const boltPath = (r: number) => `M ${0.25 * r} ${-r} L ${-0.45 * r} ${0.12 * r} L ${-0.02 * r} ${0.12 * r} L ${-0.3 * r} ${r} L ${0.5 * r} ${-0.22 * r} L ${0.06 * r} ${-0.22 * r} L ${0.4 * r} ${-r} Z`;
/** a fat arrow pointing right, about 2r long round the origin */
export const arrowPath = (r: number) => `M ${-r} ${-0.26 * r} L ${0.2 * r} ${-0.26 * r} L ${0.2 * r} ${-0.6 * r} L ${r} 0 L ${0.2 * r} ${0.6 * r} L ${0.2 * r} ${0.26 * r} L ${-r} ${0.26 * r} Z`;
/** one wavy line from (x, y) up h px, its wiggle w wide and its phase ph (0..1) */
export const wavy = (x: number, y: number, h: number, w: number, ph = 0) => {
  let d = `M ${x + w * Math.sin(ph * Math.PI * 2)} ${y}`;
  for (let i = 1; i <= 16; i++) { const t = i / 16; d += ` L ${(x + w * Math.sin((t * 2 + ph) * Math.PI * 2)).toFixed(1)} ${(y - h * t).toFixed(1)}`; }
  return d;
};
/** a heat wave: three wavy red lines rising from the origin, h tall, inked; ph animates them */
export const HeatWave: React.FC<{ x: number; y: number; h?: number; ph?: number; k?: number; col?: string }> = ({ x, y, h = 90, ph = 0, k = 1, col = HEAT }) => (
  <g opacity={Math.min(1, k * 1.4)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`}>
    {[-1, 0, 1].map((i) => <g key={i}>
      <path d={wavy(i * h * 0.3, 0, h * (i ? 0.85 : 1), h * 0.07, ph + i * 0.2)} fill="none" stroke={INK} strokeWidth={h * 0.17} strokeLinecap="round" />
      <path d={wavy(i * h * 0.3, 0, h * (i ? 0.85 : 1), h * 0.07, ph + i * 0.2)} fill="none" stroke={col} strokeWidth={h * 0.09} strokeLinecap="round" />
    </g>)}
  </g>
);

/** a meter: an inked tube w x h with its bottom middle at (x, y), filled `k` (0..1) in `col` from the bottom */
export const Meter: React.FC<{ x: number; y: number; w: number; h: number; k: number; col: string }> = ({ x, y, w, h, k, col }) => {
  const fh = (h - 20) * clamp01(k);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2 + 6} y={-h + 12} width={w} height={h} rx={26} fill={INK} />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={26} fill="#24305e" stroke={INK} strokeWidth={10} />
      {fh > 1 && <rect x={-w / 2 + 10} y={-10 - fh} width={w - 20} height={fh} rx={16} fill={col} />}
      {fh > 1 && <rect x={-w / 2 + 18} y={-10 - fh + 8} width={10} height={Math.max(0, fh - 22)} rx={5} fill="#ffffff" opacity={0.35} />}
      {[0.25, 0.5, 0.75].map((t) => <line key={t} x1={w / 2 - 26} x2={w / 2 - 6} y1={-10 - (h - 20) * t} y2={-10 - (h - 20) * t} stroke="#ffffff" strokeOpacity={0.45} strokeWidth={4} />)}
    </g>
  );
};

/** a gas bubble rising: radius r at (x, y), a pale yellow-green with a glint */
export const Bubble: React.FC<{ x: number; y: number; r: number; op?: number }> = ({ x, y, r, op = 1 }) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={r} fill={GAS} stroke={INK} strokeWidth={Math.max(3, r * 0.3)} />
    <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill="#ffffff" opacity={0.7} />
  </g>
);
