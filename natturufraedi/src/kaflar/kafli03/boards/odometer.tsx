// Kafli 3's counters as odometers (Kafli 2's review lesson: a place rolls only while every place below it passes 9 -> 0,
// so no leading digit ever rests half-scrolled; only the units turn freely): the ppm counter (rows 13-15) and the
// thermometer's readout (row 26). Drawn as SVG inside a board's <svg>.
import React from "react";
import { DISPLAY } from "../../../fonts";
import { INK } from "../../../shared/overlays/util";

/** the places of a non-negative value v on an odometer of n places, leading first: each place's digit d and how far it
 *  has rolled toward the next (fr, 0 at rest); a place rolls only while every place below it shows 9 */
export const odometer = (v: number, n: number): { d: number; fr: number }[] => {
  const x = Math.max(0, v), out: { d: number; fr: number }[] = [];
  const fr = (p: number): number => (p === 1 ? x - Math.floor(x) : Math.floor(x / (p / 10)) % 10 === 9 ? fr(p / 10) : 0);
  for (let i = n - 1; i >= 0; i--) { const p = 10 ** i; out.push({ d: Math.floor(x / p) % 10, fr: fr(p) }); }
  return out;
};

/** one rolling digit in a white window (w x h) at (x, y): its digit d rolling toward the next by fr */
const Digit: React.FC<{ x: number; y: number; d: number; fr: number; w: number; h: number; col?: string }> = ({ x, y, d, fr, w, h, col = INK }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#fff" stroke={INK} strokeWidth={9} />
    <svg x={-w / 2} y={-h / 2} width={w} height={h} overflow="hidden">
      {[0, 1].map((k) => <text key={k} x={w / 2} y={h * 0.79 - fr * h + k * h} fontFamily={DISPLAY} fontWeight={800} fontSize={h * 0.8} textAnchor="middle" fill={col}>{(d + k) % 10}</text>)}
    </svg>
  </g>
);

/** an odometer of n places centred on (cx, cy), each window w x h, gap g apart; `sign` draws a minus window before it
 *  (the thermometer below zero) */
export const Odometer: React.FC<{ v: number; n: number; cx: number; cy: number; w: number; h: number; g?: number; col?: string; sign?: boolean }> = ({ v, n, cx, cy, w, h, g = 14, col, sign }) => {
  const places = odometer(Math.abs(v), n), m = n + (sign ? 1 : 0), x0 = cx - ((m - 1) * (w + g)) / 2;
  return (
    <g>
      {sign && <g transform={`translate(${x0} ${cy})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#fff" stroke={INK} strokeWidth={9} />
        {v < 0 && <rect x={-w * 0.3} y={-h * 0.06} width={w * 0.6} height={h * 0.12} rx={4} fill={col ?? INK} />}
      </g>}
      {places.map((p, i) => <Digit key={i} x={x0 + (i + (sign ? 1 : 0)) * (w + g)} y={cy} d={p.d} fr={p.fr} w={w} h={h} col={col} />)}
    </g>
  );
};
