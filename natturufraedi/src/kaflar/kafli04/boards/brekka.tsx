// Kafli 4's hill boards (rows 21-23 and 25), in the pilot's board style (kafli01/boards.tsx: plum ink, flat fills,
// every part popped in on its cue). Content stays inside y 300-1560 (the captions sit at 1610).
//   BoardMetrar (rows 21-23) the long hill drawn, Sóley on her bike at its top, three meters under it: on "stöðuorku"
//                            the first fills (STÖÐUORKA); from "leiðinni" she rolls down and it drains as the second
//                            fills with it (HREYFIORKA on its word); from "bremsurnar" her brake glows red, the second
//                            drains into the third (VARMI on "varma"); a stacked bar beside them shows the sum is
//                            always the same
//   BoardLiking (row 25)     two panels: the reservoir high on its mountain behind the dam (VATNIÐ Í LÓNINU), and Sóley
//                            at the top of her hill (ÞÚ EFST), an = between them; both point to STÖÐUORKA
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, ease } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Meter, Rider, HeatWave, GRASS, PE, KE, HEAT, WATER, WATER_L, STEEL } from "./kit";

/** the strings these boards write (the glyph check) */
export const LABELS = ["STÖÐUORKA", "HREYFIORKA", "VARMI", "=", "ÞÚ EFST", "VATNIÐ Í LÓNINU"];

/** the hill's slope: from its top (x0, y0) down to its foot (x1, y1) */
const H = { x0: 170, y0: 600, x1: 960, y1: 1040 };
const SLOPE = (Math.atan2(H.y1 - H.y0, H.x1 - H.x0) * 180) / Math.PI;
/** the hill and its little town at the foot, inked */
const Hill: React.FC<{ x?: number; y?: number; s?: number; town?: boolean }> = ({ x = 0, y = 0, s = 1, town = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M 60 ${H.y0} L ${H.x0 - 20} ${H.y0} Q ${H.x0 + 30} ${H.y0} ${H.x0 + 60} ${H.y0 + 30} L ${H.x1 - 30} ${H.y1 - 10} Q ${H.x1} ${H.y1} ${H.x1 + 40} ${H.y1} L 1020 ${H.y1} L 1020 ${H.y1 + 40} L 60 ${H.y1 + 40} Z`}
      fill={INK} transform="translate(10 14)" />
    <path d={`M 60 ${H.y0} L ${H.x0 - 20} ${H.y0} Q ${H.x0 + 30} ${H.y0} ${H.x0 + 60} ${H.y0 + 30} L ${H.x1 - 30} ${H.y1 - 10} Q ${H.x1} ${H.y1} ${H.x1 + 40} ${H.y1} L 1020 ${H.y1} L 1020 ${H.y1 + 40} L 60 ${H.y1 + 40} Z`}
      fill={GRASS} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d={`M 70 ${H.y0 + 2} L ${H.x0 - 20} ${H.y0 + 2} Q ${H.x0 + 30} ${H.y0 + 2} ${H.x0 + 60} ${H.y0 + 32} L ${H.x1 - 30} ${H.y1 - 8} Q ${H.x1} ${H.y1 + 2} ${H.x1 + 40} ${H.y1 + 2} L 1010 ${H.y1 + 2}`}
      fill="none" stroke="#4a4f5e" strokeWidth={12} strokeLinecap="round" />
    {town && [[860, 1100], [920, 1096], [980, 1104]].map(([hx, hy], i) => (
      <g key={i} transform={`translate(${hx} ${hy - 20})`}><path d="M -18 0 L -18 -22 L 0 -38 L 18 -22 L 18 0 Z" fill={["#f0c878", "#e8784a", "#f6e0b0"][i]} stroke={INK} strokeWidth={5} /></g>
    ))}
  </g>
);
/** where the rider is a share u down the slope (0 top .. 1 foot) */
const onHill = (u: number): [number, number] => [H.x0 + (H.x1 - H.x0) * u, H.y0 + (H.y1 - H.y0) * u];

// ---------------- rows 21-23: the meters ----------------
export const BoardMetrar: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("metrar").a, st = cue("metrar-stodu").a, nidur = cue("metrar-nidur").a, hr = cue("metrar-hreyfi").a, br = cue("metrar-bremsur").a, va = cue("metrar-varmi").a;
  const k = pop(f, a, 9), mk = pop(f, a + 5, 8);
  // her ride: still at the top, then rolling down from "leiðinni" (speeding up), slowing to the foot from "bremsurnar"
  const roll = interpolate(f, [nidur, br], [0, 0.82], { ...cl, easing: Easing.in(Easing.quad) });
  const stop = interpolate(f, [br, va + 6], [0, 1], { ...cl, easing: Easing.out(Easing.quad) });
  const u = roll + 0.1 * stop; // (she stops a little short of the foot: at its very foot the bigger rider was cut by the frame's right edge)
  // the meters: stöðuorka fills on its word; it drains into hreyfiorka as she rolls; the brakes turn that into varmi
  // (stöðuorka starts filling as she is named at the top, "brekkunni", and is full on its word: an empty board waited
  // for most of row 21)
  const sum = ease(f, st - 22, st + 4), pe = sum * (1 - roll / 0.82), heat = sum * stop, ke = Math.max(0, sum - pe - heat);
  const [rx, ry] = onHill(u), hot = Math.min(1, stop * 1.4);
  const bars: [number, number, string][] = [[160, pe, PE], [420, ke, KE], [680, heat, HEAT]];
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(540 800) scale(${0.85 + 0.15 * k}) translate(-540 -800)`}>
          <Hill />
          {/* speed lines behind her as she rolls; the heat off her brake as she slows */}
          {roll > 0.05 && stop < 0.6 && [0, 1, 2].map((i) => <line key={i} x1={rx - 80 - i * 24} y1={ry - 50 - i * 40} x2={rx - 170 - i * 24} y2={ry - 50 - i * 40 - 92} stroke="#ffffff" strokeOpacity={0.7 * (1 - stop)} strokeWidth={8} strokeLinecap="round" transform={`rotate(${SLOPE} ${rx} ${ry})`} />)}
          {/* "efst": a yellow ring pulses round her at the top until the meter is full */}
          {f < st + 8 && <circle cx={rx} cy={ry - 90} r={130 + 12 * Math.sin(f * 0.3)} fill="none" stroke={YEL} strokeWidth={10} strokeDasharray="28 18" opacity={ease(f, a + 2, a + 10) * (1 - ease(f, st, st + 8))} />}
          <Rider x={rx} y={ry} s={1.3} tilt={SLOPE * (u > 0.02 && u < 0.98 ? 1 : u >= 0.98 ? 0.2 : 0.4)} spin={u * 40} hot={hot} />
          {hot > 0.2 && <HeatWave x={rx - 60} y={ry - 90} h={80} ph={f * 0.05} k={hot} />}
        </g>
        <g opacity={Math.min(1, mk * 1.5)} transform={`translate(0 ${30 * (1 - mk)})`}>
          {bars.map(([x, v, col]) => <Meter key={x} x={x} y={1430} w={150} h={300} k={v} col={col} />)}
          <text x={800} y={1310} fontFamily={DISPLAY} fontWeight={800} fontSize={110} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={10} paintOrder="stroke">=</text>
          {/* the sum: the three stacked in one bar, always as tall */}
          <g transform="translate(920 1430)">
            <rect x={-50 + 6} y={-300 + 12} width={100} height={300} rx={22} fill={INK} />
            <rect x={-50} y={-300} width={100} height={300} rx={22} fill="#24305e" stroke={INK} strokeWidth={10} />
            {(() => { const T = 280 * sum, parts: [number, string][] = [[pe, PE], [ke, KE], [heat, HEAT]], tot = parts.reduce((s, p) => s + p[0], 0) || 1; let y = -10; return parts.map(([v, col], i) => { const hgt = (T * v) / tot; y -= hgt; return hgt > 0.5 ? <rect key={i} x={-40} y={y} width={80} height={hgt} fill={col} /> : null; }); })()}
          </g>
        </g>
      </svg>
      {/* (the middle one a step lower: in one row at this size HREYFIORKA covered the end of STÖÐUORKA) */}
      <Tag f={f} a={st} x={178} y={1480} text="STÖÐUORKA" size={44} bg={YEL} />
      <Tag f={f} a={hr} x={430} y={1562} text="HREYFIORKA" size={44} />
      <Tag f={f} a={va} x={690} y={1480} text="VARMI" size={44} />
    </AbsoluteFill>
  );
};

// ---------------- row 25: the likeness ----------------
/** a mountain with the reservoir high on it behind its dam (a panel's picture, its foot at the origin, 440 wide) */
const Reservoir: React.FC<{ f: number; fill?: number }> = ({ f, fill = 1 }) => (
  <g>
    <path d="M -220 0 L -150 -300 L -40 -380 L 60 -330 L 220 -60 L 220 0 Z" fill="#8c8378" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -150 -300 L -40 -380 L 60 -330 L 30 -318 L -40 -360 L -130 -296 Z" fill="#f2f4f6" />
    {fill > 0 && <g transform={`translate(0 -280) scale(1 ${fill}) translate(0 280)`}>
      <path d="M -120 -300 Q -60 -350 30 -330 Q 70 -300 40 -280 L -110 -280 Z" fill={WATER} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M -90 -300 q 20 -8 40 0 t 40 0`} fill="none" stroke={WATER_L} strokeWidth={6} strokeLinecap="round" transform={`translate(${6 * Math.sin(f * 0.1)} 0)`} />
    </g>}
    <path d="M 36 -300 L 60 -300 L 66 -266 L 30 -266 Z" fill={STEEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -220 0 L 220 0" stroke={INK} strokeWidth={10} />
  </g>
);
export const BoardLiking: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("liking").a, lon = cue("liking-lon").a, thu = cue("liking-thu").a, efst = cue("liking-efst").a, stodu = cue("liking-stodu").a;
  // both panels from "vatnið" (the lake fills its own on "lóninu"); on "eins" she pops onto her hilltop and the = comes
  // between them
  const kr = pop(f, a, 9), kl = pop(f, a + 4, 9), kv = pop(f, thu - 7, 8), eq = pop(f, thu - 7, 8);
  const PL = { x: 40, y: 340, w: 480, h: 640 }, PR = { x: 560, y: 340, w: 480, h: 640 };
  const glow = f >= stodu ? 0.5 + 0.5 * Math.sin((f - stodu) * 0.3) : 0;
  const panel = (P: typeof PL, k: number, body: React.ReactNode, id: string) => k > 0 && (
    <g transform={`translate(${P.x + P.w / 2} ${P.y + P.h / 2}) scale(${k}) translate(${-P.x - P.w / 2} ${-P.y - P.h / 2})`}>
      <rect x={P.x + 10} y={P.y + 14} width={P.w} height={P.h} rx={30} fill={INK} />
      <rect x={P.x} y={P.y} width={P.w} height={P.h} rx={30} fill="#9fd0ee" stroke={INK} strokeWidth={12} />
      <clipPath id={id}><rect x={P.x + 6} y={P.y + 6} width={P.w - 12} height={P.h - 12} rx={26} /></clipPath>
      <g clipPath={`url(#${id})`}>{body}</g>
      <rect x={P.x} y={P.y} width={P.w} height={P.h} rx={30} fill="none" stroke={INK} strokeWidth={12} />
      {glow > 0 && <rect x={P.x - 8} y={P.y - 8} width={P.w + 16} height={P.h + 16} rx={36} fill="none" stroke={YEL} strokeWidth={10} opacity={glow} />}
    </g>
  );
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {panel(PL, kl, <g><g transform="translate(60 360) scale(0.62)"><Hill town={false} /></g>{kv > 0 && <g transform={`translate(165 732) scale(${kv}) translate(-165 -732)`}><Rider x={165} y={732} s={1.25} tilt={0} /></g>}</g>, "k4ll")}
        {panel(PR, kr, <g transform={`translate(${PR.x + PR.w / 2} ${PR.y + PR.h}) scale(1.05)`}><Reservoir f={f} fill={ease(f, lon - 4, lon + 8)} /></g>, "k4lr")}
        {eq > 0 && <text x={540} y={710} fontFamily={DISPLAY} fontWeight={800} fontSize={150 * eq} textAnchor="middle" fill={YEL} stroke={INK} strokeWidth={14} paintOrder="stroke">=</text>}
        <Arrow f={f} a={stodu} x0={280} y0={1120} x1={420} y1={1220} w={26} />
        <Arrow f={f} a={stodu} x0={800} y0={1120} x1={660} y1={1220} w={26} />
      </svg>
      <Tag f={f} a={efst} x={280} y={1055} text="ÞÚ EFST" size={52} />
      <Tag f={f} a={lon} x={800} y={1055} text="VATNIÐ Í LÓNINU" size={40} />
      <Tag f={f} a={stodu} x={540} y={1320} text="STÖÐUORKA" size={80} bg={YEL} rot={-3} />
    </AbsoluteFill>
  );
};
