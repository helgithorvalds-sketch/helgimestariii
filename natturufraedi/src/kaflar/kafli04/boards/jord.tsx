// Kafli 4's boards under the land (rows 12 and 14), in the pilot's board style (kafli01/boards.tsx: plum ink, flat
// fills, every part popped in on its cue): one cross-section, the sky and a house with its shower on the surface, the
// brown earth, the hot water in the porous rock, the dark rock and the glowing magma deep down, a borehole up to the
// surface and the pipe along it into the house. Content stays inside y 300-1560 (the captions sit at 1610).
//   BoardKvika  (row 12)  on "lofttegund" little gas bubbles rise from the magma up its cracks into the hot water, up
//                         the borehole and along the pipe; the magma flares on "kviku" (KVIKA); a depth arrow on "djúpt"
//   BoardThradur (row 14) on "orku" a glowing thread of energy draws from the hot rock up the crack, through the water,
//                         up the borehole and along the pipe into the shower (ORKA); the shower glows and steams on "inn"
import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, YEL, ease, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Bubble, KV, ORANGE, RED, ROCK, ROCK_D, GRASS, WATER, WATER_L, STEEL, wavy } from "./kit";

/** the strings these boards write (the glyph check) */
export const LABELS = ["KVIKA", "ORKA"];

/** the cross-section's frame (px): its box, the surface, the layers' tops */
const X0 = 60, X1 = 1020, TOP = 330, BOT = 1540, SURF = 560, WET = 850, DARK = 1100, MAG = 1330;
/** the borehole's x, the house's middle, the shower head */
const HOLE = 400, HOUSE = 840, SHOWER: [number, number] = [880, 430];
/** the cracks from the magma up to the hot water */
const CRACKS: [number, number][][] = [
  [[250, MAG + 10], [280, 1250], [240, 1180], [270, DARK - 10], [250, WET + 160]],
  [[640, MAG + 10], [610, 1260], [660, 1190], [620, DARK - 10], [650, WET + 150]],
];
/** the energy's thread: up the right crack, across the hot water to the borehole's foot, up it, along the pipe, up into
 *  the shower */
const THREAD: [number, number][] = [[640, MAG + 30], [610, 1260], [660, 1190], [620, DARK - 10], [650, WET + 150], [520, WET + 150], [HOLE, WET + 150], [HOLE, SURF - 8], [HOUSE - 60, SURF - 8], [HOUSE + 40, SURF - 8], [HOUSE + 40, SHOWER[1] + 10], [SHOWER[0], SHOWER[1] + 10]];
const lenOf = (P: [number, number][]) => P.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
const pathOf = (P: [number, number][]) => P.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
/** the point a share t along a path */
const along = (P: [number, number][], t: number): [number, number] => {
  let d = lenOf(P) * Math.max(0, Math.min(1, t));
  for (let i = 1; i < P.length; i++) {
    const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (d <= L) return [P[i - 1][0] + ((P[i][0] - P[i - 1][0]) * d) / L, P[i - 1][1] + ((P[i][1] - P[i - 1][1]) * d) / L];
    d -= L;
  }
  return P[P.length - 1];
};

/** the cross-section itself: sky, house, layers, magma (flaring by `flare`), the borehole and the pipe */
const Section: React.FC<{ f: number; flare: number; hot: number }> = ({ f, flare, hot }) => {
  const W = X1 - X0;
  return (
    <g>
      <defs>
        <clipPath id="k4sect"><rect x={X0} y={TOP} width={W} height={BOT - TOP} rx={34} /></clipPath>
        <radialGradient id="k4mag" cx="0.5" cy="0.15" r="0.9"><stop offset="0" stopColor="#fff1a8" /><stop offset="0.35" stopColor={KV} /><stop offset="1" stopColor={RED} /></radialGradient>
      </defs>
      <rect x={X0 + 10} y={TOP + 14} width={W} height={BOT - TOP} rx={34} fill={INK} />
      <g clipPath="url(#k4sect)">
        <rect x={X0} y={TOP} width={W} height={SURF - TOP} fill="#9fd0ee" />
        <rect x={X0} y={SURF} width={W} height={WET - SURF} fill="#8a6248" />
        {[620, 700, 780].map((y, i) => <path key={y} d={`M ${X0} ${y} q 120 ${i % 2 ? 14 : -14} 240 0 t 240 0 t 240 0 t 240 0`} fill="none" stroke="#7a5440" strokeWidth={6} />)}
        <rect x={X0} y={WET} width={W} height={DARK - WET} fill={ROCK} />
        {/* the hot water in the porous rock: blue pockets */}
        {Array.from({ length: 34 }, (_, i) => <ellipse key={i} cx={X0 + 30 + ((i * 137) % (W - 60))} cy={WET + 30 + ((i * 71) % (DARK - WET - 60))} rx={22 + (i % 3) * 8} ry={12 + (i % 2) * 5} fill={WATER} stroke={INK} strokeWidth={3} opacity={0.95} />)}
        <rect x={X0} y={DARK} width={W} height={MAG - DARK} fill={ROCK_D} />
        {/* the magma deep down, glowing (flaring on "kviku") */}
        <path d={`M ${X0} ${MAG + 30} Q 200 ${MAG - 20} 360 ${MAG + 10} T 680 ${MAG} T ${X1} ${MAG + 20} L ${X1} ${BOT} L ${X0} ${BOT} Z`} fill="url(#k4mag)" />
        <rect x={X0} y={MAG - 80} width={W} height={120} fill={ORANGE} opacity={0.18 + 0.4 * flare} />
        {CRACKS.map((c, i) => <path key={i} d={pathOf(c)} fill="none" stroke={hot > 0 ? ORANGE : "#2a1d26"} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />)}
        {/* the surface: grass, the borehole's cap, the pipe to the house */}
        <rect x={X0} y={SURF - 10} width={W} height={22} fill={GRASS} stroke={INK} strokeWidth={6} />
        <rect x={HOLE - 15} y={SURF} width={30} height={WET + 150 - SURF} fill="#2a1d26" stroke={INK} strokeWidth={6} />
        <rect x={HOLE - 26} y={SURF - 44} width={52} height={44} rx={6} fill={STEEL} stroke={INK} strokeWidth={6} />
        <path d={`M ${HOLE} ${SURF - 14} L ${HOUSE - 60} ${SURF - 14}`} stroke={INK} strokeWidth={26} strokeLinecap="round" />
        <path d={`M ${HOLE} ${SURF - 14} L ${HOUSE - 60} ${SURF - 14}`} stroke={STEEL} strokeWidth={14} strokeLinecap="round" />
        {/* the house, cut away: its shower inside */}
        <path d={`M ${HOUSE - 110} ${SURF - 10} L ${HOUSE - 110} ${SURF - 170} L ${HOUSE} ${SURF - 250} L ${HOUSE + 110} ${SURF - 170} L ${HOUSE + 110} ${SURF - 10} Z`} fill="#f3e3c8" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d={`M ${HOUSE - 130} ${SURF - 160} L ${HOUSE} ${SURF - 262} L ${HOUSE + 130} ${SURF - 160}`} fill="none" stroke="#c94a2c" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${HOUSE + 40} ${SURF - 14} L ${HOUSE + 40} ${SHOWER[1]} L ${SHOWER[0] + 10} ${SHOWER[1]}`} fill="none" stroke={STEEL} strokeWidth={10} strokeLinejoin="round" />
        <path d={`M ${SHOWER[0] - 6} ${SHOWER[1] - 6} L ${SHOWER[0] + 34} ${SHOWER[1] - 6} L ${SHOWER[0] + 26} ${SHOWER[1] + 12} L ${SHOWER[0] + 2} ${SHOWER[1] + 12} Z`} fill={STEEL} stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => { const y = SHOWER[1] + 22 + ((f * 3 + i * 17) % 60); return <line key={i} x1={SHOWER[0] + 6 + i * 6} y1={y} x2={SHOWER[0] + 3 + i * 6} y2={y + 14} stroke={WATER_L} strokeWidth={5} strokeLinecap="round" />; })}
      </g>
      <rect x={X0} y={TOP} width={W} height={BOT - TOP} rx={34} fill="none" stroke={INK} strokeWidth={12} />
    </g>
  );
};

// ---------------- row 12: the gas from the magma ----------------
/** the bubbles' route: up a crack, through the water to the borehole, up it and along the pipe into the house */
const ROUTES: [number, number][][] = CRACKS.map((c) => [...c, [c[c.length - 1][0] > HOLE ? 520 : 300, WET + 150], [HOLE, WET + 150], [HOLE, SURF - 14], [HOUSE - 60, SURF - 14], [HOUSE + 40, SURF - 14], [HOUSE + 40, SHOWER[1] + 4]]);
export const BoardKvika: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("kvika").a, gas = cue("kvika-gas").a, glod = cue("kvika-glod").a, djupt = cue("kvika-djupt").a;
  const k = pop(f, a, 8), flare = gas <= f ? 0.3 + 0.7 * ease(f, glod, glod + 8) * (0.8 + 0.2 * Math.sin((f - glod) * 0.4)) : 0.3;
  const bubbles: React.ReactNode[] = [];
  for (let n = 0; n < 40; n++) {
    const t0 = gas + n * 2.2, route = ROUTES[n % 2], L = lenOf(route), v = 13;
    if (f < t0) continue;
    const t = ((f - t0) * v) / L;
    if (t > 1) continue;
    const [x, y] = along(route, t), wob = 5 * Math.sin((f + n * 5) * 0.5);
    bubbles.push(<Bubble key={n} x={x + wob} y={y} r={9 + (n % 3) * 3} op={t > 0.94 ? (1 - t) / 0.06 : 1} />);
  }
  const d = ease(f, djupt, djupt + 10);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5), transform: `scale(${0.86 + 0.14 * k})`, transformOrigin: "540px 930px" }}>
        <Section f={f} flare={flare} hot={0} />
        {bubbles}
        {/* how deep: a double arrow down the left side from the surface to the magma */}
        {d > 0 && <g opacity={Math.min(1, d * 1.5)}>
          <path d={`M 120 ${SURF + 30} L 120 ${SURF + 30 + (MAG - 40 - SURF) * d}`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d={`M 120 ${SURF + 30} L 120 ${SURF + 30 + (MAG - 40 - SURF) * d}`} stroke="#ffffff" strokeWidth={10} strokeLinecap="round" />
          <path d={`M 96 ${SURF + 58} L 120 ${SURF + 30} L 144 ${SURF + 58}`} fill="none" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          {d >= 1 && <path d={`M 96 ${MAG - 68} L 120 ${MAG - 40} L 144 ${MAG - 68}`} fill="none" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
        </g>}
      </svg>
      <Tag f={f} a={glod + 2} x={790} y={MAG + 110} text="KVIKA" size={64} bg={YEL} rot={-3} />
    </AbsoluteFill>
  );
};

// ---------------- row 14: the energy's thread ----------------
export const BoardThradur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("thradur").a, orku = cue("thradur-orku").a, inn = cue("thradur-inn").a;
  const k = pop(f, a, 8), L = lenOf(THREAD), draw = lin(f, orku - 2, inn + 6), glow = ease(f, inn, inn + 8);
  const pulse = 0.75 + 0.25 * Math.sin(f * 0.45), head = along(THREAD, draw);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5), transform: `scale(${0.86 + 0.14 * k})`, transformOrigin: "540px 930px" }}>
        <Section f={f} flare={0.55} hot={draw} />
        {draw > 0 && <g>
          <path d={pathOf(THREAD)} fill="none" stroke={ORANGE} strokeOpacity={0.35 * pulse} strokeWidth={44} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${L * draw} ${L}`} />
          <path d={pathOf(THREAD)} fill="none" stroke={INK} strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${L * draw} ${L}`} />
          <path d={pathOf(THREAD)} fill="none" stroke={YEL} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${L * draw} ${L}`} />
          {draw < 1 && <circle cx={head[0]} cy={head[1]} r={20 * pulse} fill="#fff3b0" stroke={ORANGE} strokeWidth={6} />}
        </g>}
        {/* the shower glows warm and steams as the energy arrives ("inn til þín") */}
        {glow > 0 && <g opacity={glow}>
          <circle cx={SHOWER[0] + 14} cy={SHOWER[1] + 60} r={70 * glow} fill={ORANGE} opacity={0.35} />
          {[0, 1, 2].map((i) => <path key={i} d={wavy(SHOWER[0] - 20 + i * 30, SHOWER[1] - 20, 90, 7, f * 0.03 + i * 0.3)} fill="none" stroke="#ffffff" strokeOpacity={0.85} strokeWidth={8} strokeLinecap="round" />)}
        </g>}
      </svg>
      <Tag f={f} a={orku + 4} x={HOLE - 150} y={WET + 40} text="ORKA" size={64} bg={YEL} rot={-4} />
    </AbsoluteFill>
  );
};
