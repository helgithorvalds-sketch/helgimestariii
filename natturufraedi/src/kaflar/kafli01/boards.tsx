// Kafli 1's explainer boards: flat inked diagrams in the Geysir short's board style (plum ink #241726, flat fills,
// yellow arrows and tags, Plus Jakarta Sans labels), on the night-blue of the explanations. Every reveal is timed from
// its cue in cues.ts, so it lands 0-3 frames before its word. Labels use only words the narration speaks (plus the
// two plate names and the lamp mapping the approved Skotlisti asks for). Content stays inside y 300-1560: slams and
// bursts own the top, the captions sit at 1610.
//   BoardStakes   (row 9)      no harbour, no fish… no town: three tiles crossed out on their words
//   BoardMap      (row 11)     Iceland's volcanic belts; the eastern belt runs out to Heimaey
//   BoardPlates   (rows 12-14) two plates pull apart, a ruler in the gap, a toenail growing as fast
//   BoardLavaLamp (rows 15-16) kvika rises into the rift; the lava lamp beside it, mapping labelled
//   BoardCooling  (rows 20-21) 1000 °C kvika, a drop held over it through the pause … it solidifies into rock
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../fonts";
import { INK, YEL, cl, ease, lin } from "../../shared/overlays/util";
import { Pen } from "../../shared/look/toon";
import { drawKari } from "../../shared/cast/recurring";
import { cue } from "./cues";

const NAVY = "linear-gradient(#1d2b57, #0d1430)";
const RED = "#e8473f", ORANGE = "#ff8a1e", KV = "#ffb02e", ROCK = "#6b4a52", ROCK_D = "#4a3340", GRASS = "#86a947";
const c = (id: string) => cue(id);
const sh = (s: number) => `0 ${s}px 0 ${INK}`;
const pop = (f: number, a: number, n = 7) => ease(f, a, a + n);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** a label in a rounded pill (white or yellow), centred on (x, y), popped in at a */
const Tag: React.FC<{ f: number; a: number; x: number; y: number; text: string; size?: number; bg?: string; col?: string; rot?: number }> = ({ f, a, x, y, text, size = 46, bg = "#fff", col = INK, rot = 0 }) => {
  const k = pop(f, a);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${k})` }}>
      <div style={{ whiteSpace: "nowrap", background: bg, border: `8px solid ${INK}`, borderRadius: 22, padding: "8px 26px", boxShadow: sh(8),
        fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1.05, color: col, textAlign: "center" }}>{text}</div>
    </div>
  );
};
/** a fat inked arrow from (x0, y0) to (x1, y1), drawn on over [a, a + 8] */
const Arrow: React.FC<{ f: number; a: number; x0: number; y0: number; x1: number; y1: number; w?: number; col?: string }> = ({ f, a, x0, y0, x1, y1, w = 22, col = YEL }) => {
  const k = interpolate(f, [a, a + 8], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  if (k <= 0) return null;
  const L = Math.hypot(x1 - x0, y1 - y0), ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, l = L * k, hw = w * 1.35, hl = w * 1.6;
  const d = `M 0 ${-w / 2} L ${Math.max(0, l - hl)} ${-w / 2} L ${Math.max(0, l - hl)} ${-hw} L ${l} 0 L ${Math.max(0, l - hl)} ${hw} L ${Math.max(0, l - hl)} ${w / 2} L 0 ${w / 2} Z`;
  return <g transform={`translate(${x0} ${y0}) rotate(${ang})`}><path d={d} fill={col} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>;
};
/** draws a Pen picture (the cast's ink style) on a canvas inside a board */
const PenPic: React.FC<{ w: number; h: number; k: number; draw: (p: Pen) => void; dep: string; style?: React.CSSProperties }> = ({ w, h, k, draw, dep, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(k, 0, 0, k, 0, 0);
    draw(new Pen(g));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dep, w, h, k]);
  return <canvas ref={ref} width={w} height={h} style={{ width: w, height: h, ...style }} />;
};

// ---------------- row 9: Engin höfn, enginn fiskur… enginn bær ----------------
const IconHarbour: React.FC = () => (
  <g>
    <rect x={-250} y={-150} width={500} height={300} rx={26} fill="#9fd0ee" />
    <path d="M -250 20 Q -125 0 0 20 T 250 20 L 250 150 L -250 150 Z" fill="#2f7fbf" />
    {[-180, -60, 60, 180].map((x, i) => <path key={i} d={`M ${x - 30} ${70 + (i % 2) * 30} q 15 -10 30 0 q 15 10 30 0`} fill="none" stroke="#bfe3f6" strokeWidth={6} strokeLinecap="round" />)}
    <path d="M -250 -20 L -120 -20 L -80 40 L -250 40 Z" fill="#8a8580" stroke={INK} strokeWidth={7} />
    <rect x={-112} y={-72} width={22} height={70} fill={RED} stroke={INK} strokeWidth={6} />
    {/* a fishing boat: mast with a pennant (no crosstree: on a tile that gets crossed out a "†" reads as a grave), a
        wheelhouse with a roof and windows, a hull with an upswept bow */}
    <path d="M 40 -76 L 72 -66 L 40 -56 Z" fill="#e9bf4c" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <line x1={38} y1={30} x2={38} y2={-80} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <rect x={98} y={-24} width={62} height={56} fill="#f2eee4" stroke={INK} strokeWidth={7} />
    <rect x={90} y={-36} width={78} height={14} rx={4} fill="#2f5d8f" stroke={INK} strokeWidth={6} />
    {[108, 134].map((x) => <rect key={x} x={x} y={-12} width={16} height={16} fill="#9fd0ee" stroke={INK} strokeWidth={4} />)}
    <path d="M -24 24 L 196 18 Q 188 58 164 90 L 12 90 Q -6 62 -24 24 Z" fill="#b8402e" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -14 40 L 188 34" stroke="#f2eee4" strokeWidth={8} />
  </g>
);
const IconFish: React.FC = () => (
  <g>
    <rect x={-250} y={-150} width={500} height={300} rx={26} fill="#cfe6f2" />
    <path d="M -170 0 Q -60 -95 90 -30 L 175 -80 L 160 0 L 175 80 L 90 30 Q -60 95 -170 0 Z" fill="#7d9a6a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -150 12 Q -50 70 80 25 Q -40 40 -150 12 Z" fill="#eef0e2" />
    <circle cx={-118} cy={-14} r={13} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={-115} cy={-13} r={5} fill={INK} />
    <path d="M -40 -60 Q 0 -95 40 -55" fill="#6a8658" stroke={INK} strokeWidth={7} />
    <path d="M -165 8 q -6 22 6 34" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    {[[-200, -70, 12], [-215, -110, 8]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="none" stroke="#8fc2de" strokeWidth={5} />)}
  </g>
);
const IconTown: React.FC = () => (
  <g>
    <rect x={-250} y={-150} width={500} height={300} rx={26} fill="#bfe0f4" />
    <path d="M -250 40 Q -40 -170 210 40 Z" fill="#7fa84a" stroke={INK} strokeWidth={7} />
    <rect x={-250} y={60} width={500} height={90} fill="#8fb35a" />
    {[[-190, "#c94a2c", "#3f7a4e"], [-60, "#e9bf4c", "#b33a2e"], [70, "#3f6fa8", "#3f7a4e"]].map(([x, w, r], i) => (
      <g key={i} transform={`translate(${x as number} 0)`}>
        <rect x={0} y={20} width={110} height={80} fill={w as string} stroke={INK} strokeWidth={7} />
        <path d="M -12 22 L 55 -32 L 122 22 Z" fill={r as string} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={18} y={44} width={26} height={26} fill="#f4f0e6" stroke={INK} strokeWidth={5} />
        <rect x={64} y={56} width={26} height={44} fill="#f4f0e6" stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </g>
);
export const BoardStakes: React.FC<{ f: number }> = ({ f }) => {
  const a = c("stakes").a, xs = [c("x-hofn").a, c("x-fiskur").a, c("x-baer").a];
  const icons = [IconHarbour, IconFish, IconTown], gloom = lin(f, xs[2] + 4, xs[2] + 20);
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {icons.map((Icon, i) => {
          const k = pop(f, a + i * 3, 8) * 1.12, y = 440 + i * 430, x = xs[i], cross = lin(f, x, x + 5), gone = lin(f, x + 3, x + 12);
          if (k <= 0) return null;
          return (
            <g key={i} transform={`translate(540 ${y}) scale(${k}) rotate(${(i - 1) * 2})`}>
              <rect x={-268} y={-168} width={536} height={336} rx={34} fill="#fff" stroke={INK} strokeWidth={12} />
              <rect x={-268} y={-156} width={536} height={336} rx={34} fill="none" stroke={INK} strokeWidth={12} opacity={0.35} />
              <g opacity={1 - 0.45 * gone}><Icon /></g>
              {gone > 0 && <rect x={-250} y={-150} width={500} height={300} rx={26} fill="#241726" opacity={0.28 * gone} />}
              {cross > 0 && [[-220, -150, 220, 150], [220, -150, -220, 150]].map(([x0, y0, x1, y1], j) => {
                const u = Math.max(0, Math.min(1, cross * 2 - j));
                return <g key={j}>
                  <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * u} y2={y0 + (y1 - y0) * u} stroke={INK} strokeWidth={62} strokeLinecap="round" />
                  <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * u} y2={y0 + (y1 - y0) * u} stroke={RED} strokeWidth={40} strokeLinecap="round" />
                </g>;
              })}
            </g>
          );
        })}
      </svg>
      <AbsoluteFill style={{ background: "#0b0f22", opacity: 0.35 * gloom }} />
    </AbsoluteFill>
  );
};

// ---------------- row 11: the map ----------------
/** Iceland's coast, clockwise from Reykjanes (lon, lat), and the volcanic belts (the eastern one ends at Heimaey) */
const COAST: [number, number][] = [
  [-22.7, 63.8], [-22.72, 64.08], [-21.9, 64.15], [-22.1, 64.32], [-21.9, 64.53], [-22.4, 64.8], [-23.0, 64.75], [-23.9, 64.75],
  [-24.05, 64.86], [-23.3, 64.95], [-22.5, 65.02], [-22.0, 65.12], [-22.5, 65.45], [-23.5, 65.47], [-24.5, 65.52], [-24.0, 65.72],
  [-23.6, 65.92], [-23.3, 66.07], [-22.8, 66.3], [-22.4, 66.45], [-22.0, 66.4], [-21.5, 66.2], [-21.3, 65.75], [-20.8, 65.6],
  [-20.35, 65.8], [-20.1, 66.1], [-19.6, 65.85], [-19.4, 65.75], [-18.9, 66.15], [-18.35, 66.02], [-18.1, 65.72], [-17.8, 66.05],
  [-17.45, 66.06], [-17.3, 65.95], [-17.0, 66.2], [-16.5, 66.18], [-16.0, 66.55], [-15.4, 66.15], [-14.6, 66.38], [-14.9, 66.04],
  [-14.8, 65.76], [-14.2, 65.6], [-13.55, 65.26], [-13.7, 65.0], [-14.0, 64.7], [-14.5, 64.4], [-15.2, 64.26], [-16.0, 64.05],
  [-16.6, 63.8], [-17.5, 63.72], [-18.3, 63.47], [-19.0, 63.4], [-19.8, 63.55], [-20.4, 63.7], [-21.0, 63.82], [-21.7, 63.83], [-22.2, 63.82],
];
const BELTS: [number, number][][] = [
  [[-22.7, 63.85], [-21.4, 64.0], [-21.0, 64.25], [-20.3, 64.6], [-19.8, 64.85], [-18.4, 64.75], [-17.5, 64.65]],
  [[-20.27, 63.44], [-19.9, 63.75], [-19.6, 64.0], [-19.0, 64.25], [-18.3, 64.45], [-17.5, 64.65]],
  [[-17.5, 64.65], [-16.9, 65.0], [-16.75, 65.5], [-16.6, 66.1]],
];
const HEIMAEY: [number, number] = [-20.27, 63.43];
const proj = (W: number, x0: number, y0: number) => ([lon, lat]: [number, number]): [number, number] =>
  [x0 + ((lon + 24.6) / 11.2) * W, y0 + ((66.6 - lat) / 3.35) * W * 0.7077];
const pathOf = (pts: [number, number][], close = false) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + (close ? " Z" : "");
const polyLen = (pts: [number, number][]) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

export const BoardMap: React.FC<{ f: number }> = ({ f }) => {
  const a = c("map").a, isl = c("map-iceland").a, rift = c("map-rift").a;
  const k = pop(f, a, 9), boost = 1 + 0.06 * ease(f, isl, isl + 8) - 0.06 * lin(f, isl + 8, isl + 20);
  const P = proj(960, 60, 520), coast = COAST.map(P), belts = BELTS.map((b) => b.map(P)), he = P(HEIMAEY);
  const draw = lin(f, rift, rift + 14), ping = (f - rift) % 24;
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `scale(${(0.8 + 0.2 * k) * boost})`, transformOrigin: "540px 880px", opacity: Math.min(1, k * 1.5) }}>
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 0 ${470 + i * 150} q 90 -16 180 0 t 180 0 t 180 0 t 180 0 t 180 0 t 180 0`} fill="none" stroke="#2c3f75" strokeWidth={5} />)}
        <path d={pathOf(coast.map(([x, y]) => [x + 10, y + 14]), true)} fill={INK} opacity={0.5} />
        <path d={pathOf(coast, true)} fill="#8fb35a" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <defs><clipPath id="coastClip"><path d={pathOf(coast, true)} /></clipPath></defs>
        <path d={pathOf(P2(coast), true)} fill="#a9c46c" opacity={0.6} clipPath="url(#coastClip)" />
        <path d={pathOf(coast, true)} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        {/* glaciers, for a recognisable Iceland */}
        {[[-16.75, 64.42, 92, 44], [-19.0, 63.66, 30, 13]].map(([lon, lat, rx, ry], i) => {
          const [x, y] = P([lon, lat]), pts: [number, number][] = [];
          for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2, r = 1 + 0.16 * Math.sin(k * 2.7 + i) + 0.1 * Math.sin(k * 5.1); pts.push([x + Math.cos(t) * rx * r, y + Math.sin(t) * ry * r]); }
          return <path key={i} d={pathOf(pts, true)} fill="#eef4fb" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
        })}
        {/* the belts: fat on land only (clipped to the coast); out over the sea the eastern belt goes on as a thin dashed
            line to Heimaey, so the island keeps its strip of open water (~7 km) and never reads as joined to the coast */}
        {draw > 0 && belts.map((b, i) => {
          const L = polyLen(b);
          return <g key={i}>
            {i === 1 && <path d={pathOf(b.slice(0, 2))} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray="18 14" opacity={Math.min(1, draw * 4)} />}
            <g clipPath="url(#coastClip)">
              <path d={pathOf(b)} fill="none" stroke={INK} strokeWidth={62} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * draw} ${L}`} opacity={0.9} />
              <path d={pathOf(b)} fill="none" stroke={RED} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * draw} ${L}`} />
              <path d={pathOf(b)} fill="none" stroke="#ffb35a" strokeWidth={8} strokeLinecap="round" strokeDasharray={`14 18`} strokeDashoffset={-f * 1.5} opacity={draw} />
            </g>
          </g>;
        })}
        {draw > 0 && <path d={pathOf(coast, true)} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />}
        {/* Heimaey, at the end of the eastern belt (no crack drawn through it) */}
        {draw > 0.6 && <circle cx={he[0]} cy={he[1]} r={18 + ping * 2.2} fill="none" stroke={YEL} strokeWidth={8} opacity={Math.max(0, 1 - ping / 24)} />}
        <circle cx={he[0]} cy={he[1]} r={17} fill={YEL} stroke={INK} strokeWidth={8} />
      </svg>
      <Tag f={f} a={a + 6} x={he[0] + 40} y={he[1] + 110} text="HEIMAEY" size={54} bg={YEL} rot={-3} />
    </AbsoluteFill>
  );
};
/** a smaller copy of the coast for a soft inner highlight */
const P2 = (pts: [number, number][]) => {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return pts.map(([x, y]) => [cx + (x - cx) * 0.9 - 14, cy + (y - cy) * 0.9 - 18] as [number, number]);
};

// ---------------- rows 12-16: the cross-section (plates, the rift, kvika) ----------------
/** a plate slab: layered crust under a grass top, its inner edge at x = e (cut ragged), spanning to the screen edge */
const Slab: React.FC<{ side: -1 | 1; e: number; top: number; depth: number; land?: boolean }> = ({ side, e, top, depth, land = true }) => {
  const far = side < 0 ? -200 : 1280, rag = (y: number) => e + side * (6 * Math.sin(y * 0.05) + 4 * Math.sin(y * 0.13));
  const edge: [number, number][] = []; for (let y = top; y <= top + depth; y += 12) edge.push([rag(y), y]);
  const shape = [[far, top], ...edge, [far, top + depth]] as [number, number][];
  return (
    <g>
      <path d={pathOf(shape, true)} fill="#8a6a4e" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      {[0.33, 0.62].map((t, i) => <path key={i} d={`M ${far} ${top + depth * t} L ${rag(top + depth * t)} ${top + depth * t}`} stroke="#6f533e" strokeWidth={22} />)}
      {Array.from({ length: 10 }, (_, i) => { const x = side < 0 ? e - 60 - i * 95 : e + 60 + i * 95, y = top + 40 + ((i * 71) % (depth - 60)); return <ellipse key={i} cx={x} cy={y} rx={16} ry={10} fill="#5e4636" opacity={0.6} />; })}
      {land && <path d={`M ${far} ${top - 14} L ${rag(top) - side * 4} ${top - 14} L ${rag(top)} ${top + 10} L ${far} ${top + 10} Z`} fill={GRASS} stroke={INK} strokeWidth={9} strokeLinejoin="round" />}
      <path d={pathOf(shape, true)} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    </g>
  );
};
/** the front of a foot seen from above (row 14): five toes, the big toe's nail growing as the gap opens (grow 0..1) */
const Toe: React.FC<{ x: number; y: number; grow: number }> = ({ x, y, grow }) => {
  const g = 40 * grow;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M -230 260 Q -250 60 -170 -40 L 210 -10 Q 250 80 230 260 Z" fill="#ffd9b8" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      {[[95, -70, 46, 62], [170, -40, 40, 52], [232, 0, 32, 42]].map(([cx, cy, rx, ry], i) => (
        <g key={i}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#ffd9b8" stroke={INK} strokeWidth={10} />
          <ellipse cx={cx} cy={cy - ry * 0.35} rx={rx * 0.5} ry={ry * 0.35} fill="#fff3ec" stroke={INK} strokeWidth={6} /></g>
      ))}
      <ellipse cx={20} cy={-90} rx={52} ry={70} fill="#ffd9b8" stroke={INK} strokeWidth={10} />
      <path d="M -175 30 Q -190 -150 -95 -195 Q -10 -225 25 -150 Q 45 -60 30 30 Z" fill="#ffd9b8" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      {/* the big toe's nail, and the new nail growing out past the tip */}
      <path d={`M -140 -110 Q -130 ${-188 - g} -70 ${-196 - g} Q -12 ${-196 - g} -2 ${-130 - g * 0.6} Q -70 -92 -140 -110 Z`} fill="#fff7f2" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -132 -120 Q -70 -150 -8 -128" fill="none" stroke="#e9b7a8" strokeWidth={7} strokeLinecap="round" />
      <path d="M -150 120 Q -110 150 -60 130" fill="none" stroke="#d79a7c" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};
export const BoardPlates: React.FC<{ f: number }> = ({ f }) => {
  const a = c("plates").a, bnd = c("plates-boundary").a, names = c("plates-names").a, apart = c("plates-apart").a;
  const rul = c("ruler").a, toe = c("toe").a, kari = c("kari-laugh").a;
  const k = pop(f, a, 9);
  // the gap opens from "færast í sundur" to the end of the board, a creep that never stops (2 cm a year…)
  const gap = 18 + 150 * interpolate(f, [apart, apart + 26], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }) + 0.25 * Math.max(0, f - apart - 26);
  const toeIn = pop(f, toe, 9), lift = interpolate(f, [toe - 4, toe + 10], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const top = 700 - 200 * lift, depth = 460;
  const grow = clamp01((gap - 18) / 210);
  const L = 540 - gap / 2, R = 540 + gap / 2;
  // the island on top: one Iceland lying flat on the plates (the map in perspective, squashed about the grass line, so
  // it reads as the land surface, not as two plants standing on the crust), torn in two along the boundary
  const ground = top - 2, P = proj(480, 300, ground - 322), coast = COAST.map(P), flat = `translate(0 ${ground}) scale(1 0.5) translate(0 ${-ground})`;
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <defs>
          <clipPath id="isL"><rect x={-200} y={0} width={740} height={1920} /></clipPath>
          <clipPath id="isR"><rect x={540} y={0} width={800} height={1920} /></clipPath>
          <radialGradient id="riftGlow" cx="0.5" cy="1" r="0.8"><stop offset="0" stopColor="#ffcf5a" /><stop offset="0.6" stopColor="#ff5a1f" /><stop offset="1" stopColor="#7a1a10" /></radialGradient>
        </defs>
        <rect x={L - 20} y={top} width={gap + 40} height={depth + 40} fill="url(#riftGlow)" opacity={0.85} />
        {([[-1, "isL"], [1, "isR"]] as const).map(([sd, clip]) => (
          <g key={clip} transform={`translate(${(sd * gap) / 2} 0)`}><g clipPath={`url(#${clip})`}><g transform={flat}>
            <path d={pathOf(coast.map(([x, y]) => [x + 4, y + 30]), true)} fill={INK} opacity={0.55} />
            <path d={pathOf(coast, true)} fill="#8fb35a" stroke={INK} strokeWidth={8} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g></g></g>
        ))}
        <Slab side={-1} e={L} top={top} depth={depth} />
        <Slab side={1} e={R} top={top} depth={depth} />
        {/* the boundary, marked before the plates move */}
        {f >= bnd && <line x1={540} y1={top - 40} x2={540} y2={top + depth + 30} stroke={RED} strokeWidth={10} strokeDasharray="22 16" opacity={1 - lin(f, apart, apart + 10)} />}
        <Arrow f={f} a={apart} x0={L - 70} y0={top + depth * 0.4} x1={L - 300} y1={top + depth * 0.4} w={40} />
        <Arrow f={f} a={apart} x0={R + 70} y0={top + depth * 0.4} x1={R + 300} y1={top + depth * 0.4} w={40} />
        {/* the ruler across the gap (row 13) */}
        {f >= rul && (() => {
          const rk = pop(f, rul, 6), y = top + 70, x0 = L - 40, x1 = R + 40;
          return <g opacity={Math.min(1, rk * 1.4)} transform={`translate(540 ${y}) scale(${0.6 + 0.4 * rk}) translate(-540 ${-y})`}>
            <rect x={x0} y={y - 32} width={x1 - x0} height={64} rx={8} fill={YEL} stroke={INK} strokeWidth={8} />
            {Array.from({ length: Math.floor((x1 - x0 - 20) / 24) + 1 }, (_, i) => <line key={i} x1={x0 + 10 + i * 24} x2={x0 + 10 + i * 24} y1={y - 32} y2={y - 32 + (i % 5 ? 18 : 32)} stroke={INK} strokeWidth={5} />)}
          </g>;
        })()}
        {toeIn > 0 && <g opacity={Math.min(1, toeIn * 1.5)} transform={`translate(300 1290) scale(${0.78 * toeIn}) translate(-300 -1290)`}><Toe x={300} y={1290} grow={grow} /></g>}
        {toeIn > 0 && <text x={300} y={1530} fontFamily={DISPLAY} fontWeight={800} fontSize={58} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke" opacity={toeIn}>= JAFNHRATT</text>}
      </svg>
      {f >= bnd && <Tag f={f} a={bnd} x={540} y={top + depth + 70} text="FLEKASKIL" size={56} bg={YEL} />}
      {/* the plate names, low on their plates: short stacked pills, every one >= 40 px inside the frame (the widest,
          AMERÍKU-, is ~290 px) and clear of the rift as it opens */}
      {["NORÐUR-", "AMERÍKU-", "FLEKINN"].map((t, i) => <Tag key={t} f={f} a={names} x={Math.max(190, Math.min(250, L - 160))} y={top + depth * 0.62 + 62 * i} text={t} size={40} rot={-2} />)}
      {["EVRASÍU-", "FLEKINN"].map((t, i) => <Tag key={t} f={f} a={names} x={Math.min(890, Math.max(850, R + 160))} y={top + depth * 0.62 + 62 * i} text={t} size={40} rot={2} />)}
      {/* Kári, inset, laughing at his toes */}
      {f >= kari && (
        <div style={{ position: "absolute", left: 610, top: 1100, width: 400, height: 400, borderRadius: 999, overflow: "hidden", background: "#e9d7b8",
          border: `12px solid ${INK}`, boxShadow: sh(12), transform: `scale(${pop(f, kari, 8)}) rotate(4deg)` }}>
          <PenPic w={400} h={400} k={0.95} dep={`kari${Math.floor((f - kari) / 4) % 2}`} style={{ position: "absolute", left: 0, top: 0 }}
            draw={(p) => { p.g.translate(-90, -186 + ((Math.floor((f - kari) / 4) % 2) ? 5 : 0)); drawKari(p, "laugh", { headTilt: 10, lookY: 1, light: -2.1 }); }} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/** the lava lamp (rows 15-16): glass with a hot base; wax blobs rise, cool at the top and sink */
const Lamp: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => {
  const blobs = [0, 1, 2, 3].map((i) => { const ph = ((f * 0.012 + i * 0.27) % 1), up = ph < 0.6 ? ph / 0.6 : 1 - (ph - 0.6) / 0.4; return { cx: (i % 2 ? 22 : -26) + 10 * Math.sin(f * 0.05 + i), cy: 300 - 520 * up, r: 34 + 10 * Math.sin(i * 2.1 + f * 0.07) }; });
  const glass = "M -90 -340 L 90 -340 L 150 320 L -150 320 Z";
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={330} rx={190} ry={70} fill={ORANGE} opacity={0.35} />
      <clipPath id="lampGlass"><path d={glass} /></clipPath>
      <path d={glass} fill={ROCK} />
      <g clipPath="url(#lampGlass)">
        <ellipse cx={0} cy={330} rx={170} ry={60} fill={KV} />
        {blobs.map((b, i) => <ellipse key={i} cx={b.cx} cy={b.cy} rx={b.r} ry={b.r * 1.25} fill={KV} stroke="#c7621a" strokeWidth={5} />)}
        <path d="M -60 -320 L -40 300" stroke="#ffffff" strokeWidth={14} opacity={0.18} strokeLinecap="round" />
      </g>
      <path d={glass} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <path d="M -90 -340 L -60 -420 L 60 -420 L 90 -340 Z" fill="#c9ccd2" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -150 320 L -190 470 L 190 470 L 150 320 Z" fill="#c9ccd2" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <ellipse cx={0} cy={395} rx={60} ry={18} fill="#ffe08a" stroke={INK} strokeWidth={6} />
    </g>
  );
};
const RIFT = { gap: 150, depth: 300, bot: 1520 };
/** the rising kvika's outline (rise 0..1): up the left edge from the bottom, a dome over the head from the left top
 *  corner to the right one, down the right edge; one simple polygon (no edge crosses another) */
export const kvikaColumn = (f: number, rise: number, top: number): [number, number][] => {
  const { depth, bot } = RIFT, head = bot - (bot - top + 10) * rise, wob = (y: number) => 18 * Math.sin(y * 0.02 + f * 0.15);
  const half = (y: number) => (y > top + depth ? 112 : 54) + 0.4 * wob(y + 40); // wide in the hot rock, narrow in the gap
  const ys: number[] = [];
  for (let y = bot; y > head + 40; y -= 20) ys.push(y);
  ys.push(head + 40);
  const left = ys.map((y) => [540 + wob(y) - half(y), y] as [number, number]);
  const right = ys.map((y) => [540 + wob(y) + half(y), y] as [number, number]).reverse();
  const [lx, ly] = left[left.length - 1], [rx, ry] = right[0], dome: [number, number][] = [];
  for (let i = 1; i < 12; i++) { const t = i / 12, a = Math.PI * (1 - t); dome.push([(lx + rx) / 2 + ((rx - lx) / 2) * Math.cos(a), (ly + ry) / 2 - 58 * Math.sin(a)]); }
  return [...left, ...dome, ...right];
};
/** the section under the rift: plates apart, hot rock below, kvika rising up the gap (rise 0..1) */
const Rift: React.FC<{ f: number; rise: number; top: number }> = ({ f, rise, top }) => {
  const { gap, depth, bot } = RIFT, L = 540 - gap / 2, R = 540 + gap / 2;
  const kv = kvikaColumn(f, rise, top), head = Math.min(...kv.map((p) => p[1]));
  return (
    <g>
      <defs><linearGradient id="kvRise" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#e8431f" /><stop offset="0.55" stopColor={KV} /><stop offset="1" stopColor="#ffe27a" /></linearGradient></defs>
      <rect x={-200} y={top} width={1480} height={bot - top + 400} fill={ROCK} />
      {Array.from({ length: 22 }, (_, i) => <ellipse key={i} cx={(i * 263) % 1080} cy={top + depth + 50 + ((i * 197) % (bot - top - depth))} rx={22} ry={12} fill={ROCK_D} />)}
      {rise > 0 && <path d={pathOf(kv, true)} fill="url(#kvRise)" stroke={INK} strokeWidth={10} strokeLinejoin="round" />}
      {rise > 0 && <path d={pathOf(kv.slice(0, Math.floor(kv.length / 2)).map(([x, y]) => [x + 34, y + 10]))} fill="none" stroke="#fff3b0" strokeWidth={14} strokeLinecap="round" opacity={0.75} />}
      {rise > 0.2 && [0, 1, 2].map((i) => { const y = bot - ((f * 4 + i * 160) % (bot - head)); return <circle key={i} cx={540 + 18 * Math.sin(f * 0.1 + i)} cy={y} r={14} fill="#fff0a0" stroke="#c7621a" strokeWidth={4} />; })}
      <Slab side={-1} e={L} top={top} depth={depth} />
      <Slab side={1} e={R} top={top} depth={depth} />
    </g>
  );
};
export const BoardLavaLamp: React.FC<{ f: number }> = ({ f }) => {
  const a = c("lamp").a, rift = c("lamp-rift").a, rise = c("lamp-rise").a, kv = c("lamp-kvika").a, lampIn = c("lamp-in").a;
  const tl = c("tag-lettari").a, tb = c("tag-berg").a, tv = c("tag-vax").a;
  const k = pop(f, a, 8), r = interpolate(f, [rise, rise + 40], [0.15, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const m = interpolate(f, [lampIn, lampIn + 12], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const sc = 1 - 0.42 * m, top = 560, dx = -187 * m, dy = -100 * m; // the shrunken panel keeps 40 px inside the frame
  // a point of the full-size section, after the section shrinks to the left panel
  const S = (x: number, y: number): [number, number] => [540 + (x - 540) * sc + dx, top + (y - top) * sc + dy];
  const mix = (p: number, q: number) => p + (q - p) * m;
  const [ax, ay0] = S(640, 1300), [, ay1] = S(640, 760);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <defs><clipPath id="riftPanel"><rect x={0} y={top - 300} width={1080} height={1520 - top + 300} /></clipPath></defs>
        <g transform={`translate(${dx} ${dy}) translate(540 ${top}) scale(${sc}) translate(-540 ${-top})`}>
          <g clipPath="url(#riftPanel)"><Rift f={f} rise={f < rise ? 0.12 : r} top={top} /></g>
          {m > 0 && <rect x={0} y={top - 300} width={1080} height={1520 - top + 300} fill="none" stroke={INK} strokeWidth={16 / sc} opacity={m} />}
        </g>
        {m > 0 && <g transform={`translate(${868 + 400 * (1 - m)} ${720}) scale(1.0)`}><Lamp f={f} x={0} y={0} /></g>}
        <Arrow f={f} a={tl} x0={ax} y0={ay0} x1={ax} y1={ay1} w={26} />
        {/* the mapping, with arrows: the wax -> a wax blob, the liquid -> the lamp's liquid */}
        <Arrow f={f} a={tv + 2} x0={520} y0={1268} x1={822} y1={1028} w={20} col={KV} />
        <Arrow f={f} a={tb + 2} x0={812} y0={222} x1={916} y1={470} w={20} col="#ffffff" />
      </svg>
      {/* labels: only FLEKASKIL and KVIKA on the section (the Skotlisti), then the lamp mapping */}
      <Tag f={f} a={rift} x={S(540, 470)[0]} y={S(540, 470)[1]} text="FLEKASKIL" size={mix(56, 40)} bg={YEL} />
      <Tag f={f} a={kv} x={mix(790, 170)} y={mix(1180, 1075)} text="KVIKA" size={mix(64, 50)} bg={KV} rot={-3} />
      <Tag f={f} a={tl} x={350} y={1180} text="LÉTTARI → RÍS" size={50} />
      <Tag f={f} a={tv} x={340} y={1300} text="VAX = KVIKA" size={58} bg={KV} />
      <Tag f={f} a={tb} x={470} y={190} text="VÖKVINN = BERGIÐ Í KRING" size={46} />
    </AbsoluteFill>
  );
};

// ---------------- rows 20-21: what happens if it cools? ----------------
const Thermo: React.FC<{ x: number; y: number; val: number; label: string }> = ({ x, y, val, label }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-44} y={-560} width={88} height={600} rx={44} fill="#fff" stroke={INK} strokeWidth={12} />
    <circle cx={0} cy={60} r={78} fill={RED} stroke={INK} strokeWidth={12} />
    <rect x={-22} y={-530 + 540 * (1 - val)} width={44} height={540 * val + 20} fill={RED} />
    {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={18} x2={44} y1={-500 + i * 90} y2={-500 + i * 90} stroke={INK} strokeWidth={7} />)}
    {label && <text x={-60} y={-600} fontFamily={DISPLAY} fontWeight={800} fontSize={64} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">{label}</text>}
  </g>
);
export const BoardCooling: React.FC<{ f: number }> = ({ f }) => {
  const a = c("cool").a, hover = c("cool-hover").a, snap = c("cool-snap").a, rock = c("cool-rock").a;
  const k = pop(f, a, 8);
  const fall = interpolate(f, [snap, snap + 5], [0, 1], { ...cl, easing: Easing.in(Easing.quad) });
  const dark = interpolate(f, [snap + 4, snap + 10], [0, 1], cl);
  const val = interpolate(f, [snap + 3, snap + 18], [0.96, 0.22], { ...cl, easing: Easing.out(Easing.cubic) });
  const bob = 10 * Math.sin(f * 0.22), dropY = 650 + bob + (1010 - 650) * fall, steam = f >= snap + 5 ? lin(f, snap + 5, snap + 24) : 0;
  const shake = f >= snap + 5 && f < snap + 13 ? ((f % 2) ? -1 : 1) * (snap + 13 - f) * 2.5 : 0;
  // the pool: kvika bubbling, then a snap to grey rock with cracks
  const pool = "M 110 1010 Q 120 1240 330 1270 L 650 1270 Q 860 1240 870 1010 Z";
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden", transform: `translate(${shake}px, ${-shake}px)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <defs>
          <radialGradient id="kvGlow" cx="0.5" cy="0.3" r="0.7"><stop offset="0" stopColor="#fff0a0" /><stop offset="0.45" stopColor={KV} /><stop offset="1" stopColor="#e8431f" /></radialGradient>
          <radialGradient id="kvHalo"><stop offset="0" stopColor={ORANGE} stopOpacity={0.5} /><stop offset="0.55" stopColor={ORANGE} stopOpacity={0.18} /><stop offset="1" stopColor={ORANGE} stopOpacity={0} /></radialGradient>
        </defs>
        <rect x={-10} y={1000} width={1100} height={600} fill="#5a4436" stroke={INK} strokeWidth={10} />
        <path d={`M -10 1000 L 1090 1000`} stroke={GRASS} strokeWidth={26} />
        {/* the kvika's heat light: a soft halo hugging the pool's rim that fades to nothing (no flat disc edge) */}
        <ellipse cx={490} cy={1040} rx={470} ry={190} fill="url(#kvHalo)" opacity={1 - dark} />
        <path d={pool} fill="url(#kvGlow)" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        {dark < 1 && [0, 1, 2, 3, 4].map((i) => { const ph = (f * 0.05 + i * 0.21) % 1; return <circle key={i} cx={220 + i * 130} cy={1060 + 60 * Math.sin(i * 1.7)} r={12 + 22 * ph} fill="none" stroke="#fff0a0" strokeWidth={6} opacity={(1 - ph) * (1 - dark)} />; })}
        {dark > 0 && <path d={pool} fill="#7d7880" opacity={dark} stroke={INK} strokeWidth={12} strokeLinejoin="round" />}
        {dark > 0 && [["M 230 1040 L 300 1110 L 290 1190", 0], ["M 480 1030 L 470 1120 L 540 1180 L 530 1250", 1], ["M 700 1050 L 640 1130 L 690 1200", 2], ["M 330 1150 L 420 1160", 3]].map(([d, i]) => (
          <path key={i as number} d={d as string} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={dark} />
        ))}
        {dark > 0 && dark < 1 && <path d={pool} fill="#ffffff" opacity={0.7 * (1 - Math.abs(dark * 2 - 1))} />}
        {/* the drop, held over the kvika through the pause, then falling */}
        {fall < 1 && <g transform={`translate(490 ${dropY})`}>
          <path d="M 0 -70 Q 52 0 46 26 Q 38 66 0 66 Q -38 66 -46 26 Q -52 0 0 -70 Z" fill="#7cc4ef" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <path d="M -18 0 Q -24 20 -12 40" fill="none" stroke="#e6f5fc" strokeWidth={9} strokeLinecap="round" />
        </g>}
        {steam > 0 && [0, 1, 2, 3].map((i) => <circle key={i} cx={430 + i * 40 + 40 * steam * (i - 1.5)} cy={990 - 260 * steam - i * 30} r={40 + 50 * steam} fill="#f4f8ff" stroke={INK} strokeWidth={8} opacity={1 - steam} />)}
        <Thermo x={930} y={1180} val={f >= snap ? val : 0.96} label={f < snap + 3 ? "1000 °C" : ""} />
      </svg>
      {f >= hover && f < snap && <Tag f={f} a={hover} x={490} y={500} text="?" size={110} bg={YEL} rot={-6} />}
      {f < snap + 4 && <Tag f={f} a={a + 4} x={490} y={1370} text="KVIKA" size={60} bg={KV} />}
      {f >= rock && <Tag f={f} a={rock} x={490} y={1370} text="GRJÓT" size={60} bg="#d7d2cc" />}
    </AbsoluteFill>
  );
};
