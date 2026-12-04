// Kafli 2's boards on how much water (rows 8-9), in the pilot's board style (kafli01/boards.tsx: night-blue BOARD_BG,
// plum ink, flat fills, Tag / Arrow, every part popped in on its cue). Content stays inside y 300-1560: the slams own
// the top, the captions sit at 1610. Labels are only what the narrator says.
//   BoardTonn   (row 8)  from "fimmtíu" a stopwatch counts one second while the counter rolls up to 50.000 with it,
//                        landing as TONN is said; the watch pulses on "sekúndu"; water pours past
//   BoardLaugar (row 9)  twenty Olympic pools drain on every tick of the clock, again and again
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop, sh } from "../../../shared/overlays/board";
import { cue } from "../cues";

const RED = "#e8473f", WATER = "#2f86c8", WATER_L = "#7cc4ef", TILE = "#e9f3f8";
/** the strings these boards write (the glyph check) */
export const LABELS = ["TONN", "0123456789.", "20"];

/** a stopwatch at (x, y), radius r: its red hand makes one full turn per second from frame a (once: one turn, then
 *  it rests on 12 with the whole second swept) */
const Stopwatch: React.FC<{ f: number; a: number; x: number; y: number; r: number; once?: boolean }> = ({ f, a, x, y, r, once }) => {
  const t = Math.max(0, f - a) / 30, done = !!once && t >= 1, turn = once ? Math.min(1, t) : t, ang = (turn % 1) * 360;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-r * 0.16} y={-r * 1.32} width={r * 0.32} height={r * 0.24} rx={6} fill="#c9ccd2" stroke={INK} strokeWidth={8} />
      <rect x={-r * 0.3} y={-r * 1.44} width={r * 0.6} height={r * 0.16} rx={8} fill={RED} stroke={INK} strokeWidth={8} />
      <circle r={r} fill="#fff" stroke={INK} strokeWidth={14} />
      {Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(t) * r * 0.78} y1={-Math.cos(t) * r * 0.78} x2={Math.sin(t) * r * 0.9} y2={-Math.cos(t) * r * 0.9} stroke={INK} strokeWidth={i % 3 ? 5 : 9} />; })}
      {/* the second just swept, a pale wedge behind the hand */}
      {done && <circle r={r * 0.74} fill={RED} opacity={0.22} />}
      {turn > 0 && !done && <path d={`M 0 0 L 0 ${-r * 0.74} A ${r * 0.74} ${r * 0.74} 0 ${(turn % 1) > 0.5 ? 1 : 0} 1 ${Math.sin((ang * Math.PI) / 180) * r * 0.74} ${-Math.cos((ang * Math.PI) / 180) * r * 0.74} Z`} fill={RED} opacity={0.22} />}
      <line x1={0} y1={0} x2={Math.sin((ang * Math.PI) / 180) * r * 0.82} y2={-Math.cos((ang * Math.PI) / 180) * r * 0.82} stroke={RED} strokeWidth={12} strokeLinecap="round" />
      <circle r={r * 0.09} fill={INK} />
    </g>
  );
};

// ---------------- row 8: fifty thousand tonnes a second ----------------
/** one rolling digit of the counter: its digit d, rolling toward the next by fr (0 at rest) */
const Digit: React.FC<{ x: number; y: number; d: number; fr: number; w: number; h: number }> = ({ x, y, d, fr, w, h }) => {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#fff" stroke={INK} strokeWidth={9} />
      <svg x={-w / 2} y={-h / 2} width={w} height={h} overflow="hidden">
        {[0, 1].map((k) => <text key={k} x={w / 2} y={h * 0.78 - fr * h + k * h} fontFamily={DISPLAY} fontWeight={800} fontSize={h * 0.8} textAnchor="middle" fill={INK}>{(d + k) % 10}</text>)}
      </svg>
    </g>
  );
};
export const BoardTonn: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("tonn").a, cnt = cue("tonn-count").a, tick = cue("tonn-tick").a, end = cue("slam-tonn").a;
  // the count runs with the watch: 50.000 in exactly one second from "fimmtíu" (it lands as TONN is said)
  const k = pop(f, a, 8), u = interpolate(f, [cnt, cnt + 30], [0, 1], cl), v = 50000 * u;
  // the counter's five digits, an odometer: a place rolls only while every place below it passes 9 -> 0, so no digit
  // rests half-scrolled; a point after the second
  const places = [10000, 1000, 100, 10, 1], W = 168, H = 230, x0 = 540 - 2.5 * W - 20;
  const roll = (p: number): number => (p === 1 ? v - Math.floor(v) : Math.floor(v / (p / 10)) % 10 === 9 ? roll(p / 10) : 0);
  // the watch pulses on "sekúndu"
  const pulse = 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tick) / 9)));
  // water pouring past under it: blue blocks (a tonne each) streaming right, faster once the count runs
  const run = Math.max(0, f - a) * 9 + 40 * u ** 2 * 30;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(0 ${60 * (1 - k)})`}>
          {/* the watch sits low enough that the slam's sub line clears its crown through the pulse */}
          <g transform={`translate(540 680) scale(${pulse})`}><Stopwatch f={f} a={cnt} x={0} y={0} r={165} once /></g>
          {/* the counter */}
          <rect x={x0 - 40} y={880} width={5 * W + 40 + 80} height={H + 60} rx={30} fill="#253b74" stroke={INK} strokeWidth={12} />
          {places.map((p, i) => <Digit key={p} x={x0 + 20 + i * W + (i >= 2 ? 40 : 0) + W / 2 - 10} y={880 + 30 + H / 2} d={Math.floor(v / p) % 10} fr={roll(p)} w={W - 20} h={H} />)}
          <circle cx={x0 + 20 + 2 * W + 10} cy={880 + 30 + H - 16} r={12} fill={YEL} stroke={INK} strokeWidth={5} />
          {/* the water: a channel of blocks */}
          <rect x={-20} y={1262} width={1120} height={290} fill="#163a6a" stroke={INK} strokeWidth={10} />
          {Array.from({ length: 26 }, (_, i) => {
            const row = i % 3, x = ((i * 97 + run * (1 + 0.2 * row)) % 1260) - 120, y = 1290 + row * 84 + 10 * Math.sin(i + f * 0.2);
            return <g key={i} transform={`translate(${x} ${y}) rotate(${8 * Math.sin(i * 1.7 + f * 0.1)})`}>
              <rect width={84} height={72} rx={10} fill={i % 2 ? WATER : WATER_L} stroke={INK} strokeWidth={6} />
              <path d="M 12 18 L 40 18" stroke="#e8f6ff" strokeWidth={7} strokeLinecap="round" />
            </g>;
          })}
          {[0, 1, 2].map((i) => { const x = ((run * 1.3 + i * 380) % 1300) - 160; return <path key={i} d={`M ${x} 1277 q 40 -24 80 0 t 80 0`} fill="none" stroke="#e8f6ff" strokeWidth={8} strokeLinecap="round" />; })}
        </g>
      </svg>
      <Tag f={f} a={end} x={540} y={1212} text="TONN" size={70} bg={YEL} />
    </AbsoluteFill>
  );
};

// ---------------- row 9: twenty Olympic pools every second ----------------
/** one pool from above (w x h): a tiled deck, red-and-white lane ropes along its length, starting blocks at the left
 *  end; its water at level lv (1 full .. 0 empty) drains out toward the right end, where a swirl turns at the drain */
const Pool: React.FC<{ w: number; h: number; lv: number; swirl: number }> = ({ w, h, lv, swirl }) => {
  const ww = w * lv;
  return (
    <g>
      <rect x={-w / 2 - 16} y={-h / 2 - 16} width={w + 32} height={h + 32} rx={12} fill={TILE} stroke={INK} strokeWidth={8} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#b8d2df" stroke={INK} strokeWidth={5} />
      {[1, 2, 3, 4, 5].map((i) => <line key={i} x1={-w / 2 + (w * i) / 6} x2={-w / 2 + (w * i) / 6} y1={-h / 2} y2={h / 2} stroke="#a3c0ce" strokeWidth={3} />)}
      {ww > 1 && <rect x={w / 2 - ww} y={-h / 2} width={ww} height={h} fill={WATER} />}
      {ww > 1 && <path d={`M ${w / 2 - ww + 4} ${-h / 2 + 6} L ${w / 2 - ww + 4} ${h / 2 - 6}`} stroke="#d8eefb" strokeWidth={7} strokeLinecap="round" />}
      {[1, 2, 3].map((i) => <line key={i} x1={-w / 2 + 4} x2={w / 2 - 4} y1={-h / 2 + (h * i) / 4} y2={-h / 2 + (h * i) / 4} stroke="#e8473f" strokeWidth={5} strokeDasharray="12 10" />)}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-w / 2 - 13} y={-h / 2 + (h * (i + 0.5)) / 4 - 7} width={14} height={14} fill="#ffffff" stroke={INK} strokeWidth={3} />)}
      {lv < 0.97 && lv > 0.02 && <g transform={`translate(${w / 2 - 20} 0) rotate(${swirl * 540})`}><path d="M -14 0 A 14 9 0 1 1 14 0" fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" /></g>}
    </g>
  );
};
export const BoardLaugar: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("laugar").a, n20 = cue("laugar-20").a;
  const k = pop(f, a, 8);
  // every second (from the board's first frame) every pool drains in 22 frames and fills again by the next tick
  const t = Math.max(0, f - n20 - 8) % 30, swirl = lin(t, 0, 22);
  const lv = f < n20 + 8 ? 1 : t < 22 ? 1 - interpolate(t, [0, 22], [0, 1], { ...cl, easing: Easing.in(Easing.quad) }) : interpolate(t, [22, 30], [0, 1], cl);
  const cols = 4, rows = 5, W = 200, H = 130, gx = 236, gy = 176, x0 = 540 - ((cols - 1) * gx) / 2, y0 = 560;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols, r = Math.floor(i / cols), kk = pop(f, n20 + (i % 7), 6);
          if (kk <= 0) return null;
          return <g key={i} transform={`translate(${x0 + c * gx} ${y0 + r * gy}) scale(${kk})`}><Pool w={W} h={H} lv={lv} swirl={swirl} /></g>;
        })}
        {/* the clock that drains them, bottom right */}
        <g transform="translate(900 1495) scale(0.42)"><Stopwatch f={f} a={n20 + 8} x={0} y={0} r={150} /></g>
      </svg>
      {/* the count, in the corner: 20 */}
      {f >= n20 && <div style={{ position: "absolute", left: 70, top: 1440, transform: `scale(${pop(f, n20, 8)})`, transformOrigin: "left top", background: YEL, border: `10px solid ${INK}`, borderRadius: 30,
        padding: "4px 30px", boxShadow: sh(10), fontFamily: DISPLAY, fontWeight: 800, fontSize: 84, color: INK }}>20</div>}
    </AbsoluteFill>
  );
};
