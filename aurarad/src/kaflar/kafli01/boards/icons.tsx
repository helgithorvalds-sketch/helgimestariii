// Kafli 1's board icons, flat and inked in the pilot's board style (plum ink, flat fills): SVG <g>s drawn about their
// own middle in a box about 200 x 200, for the boards (boards/*.tsx) and the street's service chips. Each is a pure
// picture: the boards place, scale and pop them on their cues.
import React from "react";
import { DISPLAY } from "../../../fonts";
import { INK, YEL } from "../../../shared/overlays/util";

export const RED = "#e8473f", GREEN = "#3f9a5a", BLUE = "#2f6fb8", NAVY_L = "#2c3f75", PAPER = "#fbfaf4", MONEY = "#8fc9a0", MONEY_D = "#4f8f64";
const S = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** the school: a white block with rows of windows, a flag on the roof */
export const School: React.FC = () => (
  <g>
    <rect x={-95} y={-40} width={190} height={120} fill="#efe9dc" {...S} />
    <path d="M -105 -40 L 0 -95 L 105 -40 Z" fill={RED} {...S} />
    {[-60, -20, 20, 60].map((x) => <rect key={x} x={x - 13} y={-18} width={26} height={26} fill="#9fd0ee" stroke={INK} strokeWidth={6} />)}
    <rect x={-18} y={30} width={36} height={50} fill={BLUE} stroke={INK} strokeWidth={6} />
    <path d="M 0 -95 L 0 -130" {...S} /><path d="M 0 -130 L 32 -120 L 0 -110 Z" fill={YEL} stroke={INK} strokeWidth={5} />
  </g>
);
/** the hospital: a white building with a red cross */
export const Hospital: React.FC = () => (
  <g>
    <rect x={-90} y={-70} width={180} height={150} rx={8} fill="#f4f6fa" {...S} />
    <path d="M -22 -50 h 44 v 30 h 30 v 44 h -30 v 30 h -44 v -30 h -30 v -44 h 30 Z" fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-20} y={52} width={40} height={28} fill="#9fd0ee" stroke={INK} strokeWidth={6} />
  </g>
);
/** the police: a blue car with a blue light on top */
export const Police: React.FC = () => (
  <g>
    <path d="M -100 30 L -100 -5 L -60 -12 L -35 -48 L 45 -48 L 70 -12 L 100 -5 L 100 30 Z" fill="#f4f6fa" {...S} />
    <rect x={-100} y={2} width={200} height={16} fill={BLUE} />
    <path d="M -30 -40 L 40 -40 L 58 -12 L -48 -12 Z" fill="#9fd0ee" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-16} y={-66} width={32} height={18} rx={5} fill="#4aa3ff" stroke={INK} strokeWidth={6} />
    <circle cx={-58} cy={34} r={22} fill="#3a3540" stroke={INK} strokeWidth={8} /><circle cx={58} cy={34} r={22} fill="#3a3540" stroke={INK} strokeWidth={8} />
  </g>
);
/** the fire brigade: a red fire engine with its ladder */
export const Fire: React.FC = () => (
  <g>
    <path d="M -105 34 L -105 -30 L 30 -30 L 30 -50 L 80 -50 L 105 -12 L 105 34 Z" fill={RED} {...S} />
    <path d="M -95 -44 L 20 -44" stroke="#d9dde0" strokeWidth={14} strokeLinecap="round" />
    {[-80, -55, -30, -5].map((x) => <path key={x} d={`M ${x} -50 L ${x} -38`} stroke={INK} strokeWidth={5} />)}
    <path d="M 40 -42 L 74 -42 L 92 -14 L 40 -14 Z" fill="#9fd0ee" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={-62} cy={38} r={22} fill="#3a3540" stroke={INK} strokeWidth={8} /><circle cx={62} cy={38} r={22} fill="#3a3540" stroke={INK} strokeWidth={8} />
  </g>
);
/** a road going into the distance, its dashed middle line */
export const Road: React.FC = () => (
  <g>
    <path d="M -110 80 L -24 -80 L 24 -80 L 110 80 Z" fill="#6f6a72" {...S} />
    {[[-4, -66, 4, -50], [-6, -32, 6, -8], [-9, 14, 9, 50]].map(([a, b, c, d], i) => <path key={i} d={`M ${a} ${b} L ${c} ${b} L ${c * 1.3} ${d} L ${a * 1.3} ${d} Z`} fill="#fff" />)}
  </g>
);
/** a street lamp, lit */
export const Lamp: React.FC = () => (
  <g>
    <circle cx={38} cy={-62} r={44} fill={YEL} opacity={0.35} />
    <path d="M -10 90 L -10 -70 Q -10 -86 8 -86 L 40 -86" fill="none" {...S} strokeWidth={12} />
    <path d="M 14 -86 L 66 -86 L 58 -66 L 22 -66 Z" fill="#5a5e66" {...S} />
    <ellipse cx={40} cy={-64} rx={18} ry={6} fill="#fff3b0" />
    <path d="M -36 90 L 16 90" {...S} strokeWidth={12} />
  </g>
);
/** a coin (r px) */
export const Coin: React.FC<{ r?: number }> = ({ r = 34 }) => (
  <g><circle r={r} fill="#f2c230" stroke={INK} strokeWidth={Math.max(5, r * 0.2)} /><circle r={r * 0.62} fill="none" stroke="#c99a1e" strokeWidth={Math.max(3, r * 0.12)} /></g>
);
/** a banknote w x h with its value written on it */
export const Note: React.FC<{ w: number; h: number; text?: string; size?: number }> = ({ w, h, text, size = 64 }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={MONEY} {...S} />
    <rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 36} rx={8} fill="none" stroke={MONEY_D} strokeWidth={6} />
    <circle cx={-w / 2 + h * 0.5} cy={0} r={h * 0.26} fill="#b8e0c4" stroke={MONEY_D} strokeWidth={6} />
    {text && <text x={h * 0.25} y={size * 0.35} fontFamily={DISPLAY} fontWeight={800} fontSize={size} textAnchor="middle" fill={INK}>{text}</text>}
  </g>
);
/** the state's coffer: a navy strongbox with a coin slot and a crowned shield */
export const Coffer: React.FC = () => (
  <g>
    <rect x={-110} y={-80} width={220} height={160} rx={16} fill={NAVY_L} {...S} />
    <rect x={-110} y={-80} width={220} height={40} rx={12} fill="#3d5698" {...S} />
    <rect x={-44} y={-66} width={88} height={12} rx={6} fill={INK} />
    <circle cx={0} cy={22} r={30} fill={YEL} stroke={INK} strokeWidth={8} /><rect x={-6} y={22} width={12} height={22} fill={INK} />
    {[-90, 90].map((x) => [-30, 60].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill="#d9dde0" />))}
  </g>
);
/** a shop front: an awning, a window of games, the door */
export const Shop: React.FC = () => (
  <g>
    <rect x={-100} y={-60} width={200} height={140} fill="#e7d7b4" {...S} />
    <path d="M -110 -60 L 110 -60 L 96 -20 L -96 -20 Z" fill={RED} {...S} />
    {[-80, -40, 0, 40].map((x, i) => <path key={x} d={`M ${x + (i % 2 ? 0 : 0)} -60 L ${x + 40} -60 L ${x + 36} -20 L ${x + 4} -20 Z`} fill={i % 2 ? "#fff" : RED} stroke="none" />)}
    <path d="M -110 -60 L 110 -60 L 96 -20 L -96 -20 Z" fill="none" {...S} />
    <rect x={-84} y={0} width={100} height={64} fill="#1f2c5c" stroke={INK} strokeWidth={6} />
    {["#c8402f", "#e9a23a", "#3f8a6a", "#2f8a8a"].map((c, i) => <rect key={i} x={-76 + i * 23} y={10} width={18} height={26} fill={c} />)}
    <rect x={30} y={0} width={46} height={80} fill={BLUE} stroke={INK} strokeWidth={6} />
  </g>
);
/** a payslip: LAUN at its head, its lines */
export const Payslip: React.FC<{ hl?: boolean }> = ({ hl }) => (
  <g>
    <path d="M -80 -100 L 80 -100 L 80 100 L -80 100 Z" fill={PAPER} {...S} />
    <rect x={-80} y={-100} width={160} height={46} fill={BLUE} {...S} />
    <text x={0} y={-64} fontFamily={DISPLAY} fontWeight={800} fontSize={34} textAnchor="middle" fill="#fff">LAUN</text>
    {[-28, 2, 32].map((y, i) => <path key={y} d={`M -56 ${y} L ${i === 1 ? 30 : 52} ${y}`} stroke="#b3b0b8" strokeWidth={10} strokeLinecap="round" />)}
    <path d="M -56 66 L 52 66" stroke={hl ? RED : "#b3b0b8"} strokeWidth={12} strokeLinecap="round" />
  </g>
);
/** the personal allowance's shield (w x h about 200 x 240), with an optional line of text on it */
export const Shield: React.FC<{ text?: string; size?: number; col?: string }> = ({ text, size = 40, col = GREEN }) => (
  <g>
    <path d="M 0 -120 Q 70 -96 100 -100 Q 104 40 0 120 Q -104 40 -100 -100 Q -70 -96 0 -120 Z" fill={col} {...S} strokeWidth={10} />
    <path d="M 0 -96 Q 56 -78 80 -80 Q 82 30 0 94" fill="none" stroke="#7fc79a" strokeWidth={10} strokeLinecap="round" />
    {text && <text x={0} y={size * 0.35} fontFamily={DISPLAY} fontWeight={800} fontSize={size} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke">{text}</text>}
  </g>
);
/** a hanging price tag (w x h): its hole and string, its picture (children) and price; the lid over its lower part
 *  lifts as `lid` goes 0 -> 1 to show what is inside (`inside`) */
export const PriceTag: React.FC<{ w: number; h: number; price?: string; lid: number; inside: string; children?: React.ReactNode }> = ({ w, h, price, lid, inside, children }) => {
  const x0 = -w / 2, y0 = -h / 2, hinge = y0 + h * 0.62, lh = h * 0.38;
  const k = 1 - 1.12 * Math.min(1, Math.max(0, lid)); // the lid flips up to a thin lip, the price above it stays clear
  return (
    <g>
      <path d={`M 0 ${y0 - 70} L 0 ${y0 + 26}`} stroke="#c9ccd2" strokeWidth={6} />
      <path d={`M ${x0 + 30} ${y0} L ${-x0 - 30} ${y0} L ${-x0} ${y0 + 30} L ${-x0} ${-y0} L ${x0} ${-y0} L ${x0} ${y0 + 30} Z`} fill={PAPER} {...S} />
      <circle cx={0} cy={y0 + 26} r={11} fill="#1d2b57" stroke={INK} strokeWidth={6} />
      <g transform={`translate(0 ${y0 + h * 0.3})`}>{children}</g>
      {price && <text x={0} y={y0 + h * 0.56} fontFamily={DISPLAY} fontWeight={800} fontSize={w * 0.17} textAnchor="middle" fill={INK}>{price}</text>}
      {/* inside, under the lid */}
      <rect x={x0 + 14} y={hinge + 8} width={w - 28} height={lh - 22} rx={10} fill={YEL} stroke={INK} strokeWidth={6} />
      <text x={0} y={hinge + lh * 0.5 + w * 0.06} fontFamily={DISPLAY} fontWeight={800} fontSize={w * 0.16} textAnchor="middle" fill={INK}>{inside}</text>
      {/* the lid, hinged at its top edge, flipping up */}
      <g transform={`translate(0 ${hinge}) scale(1 ${k}) translate(0 ${-hinge})`}>
        <rect x={x0 + 6} y={hinge} width={w - 12} height={lh - 6} rx={8} fill={k < 0 ? "#d8d2c4" : "#efe9dc"} {...S} strokeWidth={7} />
        {k > 0 && <path d={`M ${x0 + 30} ${hinge + lh * 0.45} L ${-x0 - 30} ${hinge + lh * 0.45}`} stroke="#c9c2b2" strokeWidth={8} strokeLinecap="round" />}
      </g>
    </g>
  );
};
/** headphones */
export const Headphones: React.FC = () => (
  <g>
    <path d="M -62 20 L -62 -10 Q -62 -78 0 -78 Q 62 -78 62 -10 L 62 20" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M -62 20 L -62 -10 Q -62 -78 0 -78 Q 62 -78 62 -10 L 62 20" fill="none" stroke="#3a3f4c" strokeWidth={10} strokeLinecap="round" />
    <rect x={-84} y={-14} width={40} height={64} rx={16} fill={RED} {...S} /><rect x={44} y={-14} width={40} height={64} rx={16} fill={RED} {...S} />
  </g>
);
/** a football boot */
export const Boot: React.FC = () => (
  <g>
    <path d="M -80 -50 L -30 -50 L -24 -10 Q 30 -6 70 12 Q 92 22 88 40 L -80 40 Z" fill={BLUE} {...S} />
    <path d="M -20 -4 L 14 -30 M -6 2 L 26 -22 M 8 6 L 38 -14" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    <path d="M -80 40 L 88 40" {...S} strokeWidth={12} />
    {[-60, -20, 20, 60].map((x) => <rect key={x} x={x - 7} y={44} width={14} height={14} fill={INK} />)}
  </g>
);
/** a hamburger */
export const Burger: React.FC = () => (
  <g>
    <path d="M -80 -8 Q -80 -70 0 -70 Q 80 -70 80 -8 Z" fill="#e9a23a" {...S} />
    {[[-40, -44], [-6, -54], [30, -42], [10, -30]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={6} ry={3.5} fill="#fff3d6" />)}
    <path d="M -86 -4 L 86 -4 L 74 10 L 50 0 L 26 12 L 0 0 L -26 12 L -50 0 L -74 10 Z" fill="#5fae4a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-84} y={8} width={168} height={22} rx={10} fill="#7a3f2a" {...S} />
    <path d="M -80 34 L 80 34 Q 80 62 0 62 Q -80 62 -80 34 Z" fill="#e9a23a" {...S} />
  </g>
);
/** the game's box (its cover: a star) */
export const GameBox: React.FC = () => (
  <g>
    <rect x={-56} y={-72} width={112} height={144} rx={6} fill="#c8402f" {...S} />
    <rect x={-56} y={-72} width={112} height={22} fill="#f4efe3" {...S} strokeWidth={6} />
    <path d="M 0 -30 L 11 -4 L 39 -4 L 17 12 L 25 40 L 0 24 L -25 40 L -17 12 L -39 -4 L -11 -4 Z" fill={YEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
