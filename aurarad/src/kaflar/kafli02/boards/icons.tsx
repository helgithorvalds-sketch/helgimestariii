// Kafli 2's board pictures, flat and inked in the pilot's board style (plum ink, flat fills): the payslip itself (the
// chapter's main board, read line by line), the coin stack of the pay, the pension piggy bank, the collective agreement,
// the phone with its bank app, the gate, the bill, the dials, the scales and the small icons that pop on their words.
// SVG <g>s drawn about their own origin; the boards place, scale and pop them on their cues. Kafli 1's coin, note,
// coffer and shield are reused from its icons (never copied).
import React from "react";
import { DISPLAY } from "../../../fonts";
import { INK, YEL } from "../../../shared/overlays/util";
import { RED, GREEN, BLUE, PAPER, MONEY, MONEY_D, NAVY_L } from "../../kafli01/boards/icons";
export { Coin, Note, Coffer, Shield, RED, GREEN, BLUE, PAPER, MONEY, MONEY_D, NAVY_L } from "../../kafli01/boards/icons";

const S = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
export const GOLD = "#f2c230", GOLD_D = "#c99a1e", TAX = "#d8584f", TAX_D = "#a83a33", PINK = "#f29bb2", PINK_D = "#c9708a";
const T = (x: number, y: number, t: string, size: number, o: { anchor?: "start" | "middle" | "end"; fill?: string; weight?: number } = {}) =>
  <text x={x} y={y} fontFamily={DISPLAY} fontWeight={o.weight ?? 800} fontSize={size} textAnchor={o.anchor ?? "start"} fill={o.fill ?? INK}>{t}</text>;

// ---------------- the payslip ----------------
/** the payslip's lines, as the facts give them (handrit/kafli-02.md): gross pay, the three deductions, take-home pay */
export const LINES = [
  { label: "HEILDARLAUN", rate: "", value: "481.932 kr." },
  { label: "LÍFEYRISSJÓÐUR", rate: "4 %", value: "−19.277 kr." },
  { label: "FÉLAGSGJALD", rate: "0,7 %", value: "−3.374 kr." },
  { label: "STAÐGREIÐSLA", rate: "", value: "−73.198 kr." },
  { label: "ÚTBORGUÐ LAUN", rate: "", value: "386.083 kr." },
] as const;
export const SLIP = { w: 820, head: 120, row: 112, pad: 30 } as const;
/** y of line i's middle on the payslip (local, from its top) */
export const lineY = (i: number) => SLIP.head + SLIP.pad + SLIP.row * (i + 0.5) + (i === 4 ? 30 : 0);
export const SLIP_H = lineY(4) + SLIP.row / 2 + 40;
/** the payslip (local: its top-left at 0, 0; SLIP.w wide, SLIP_H high): LAUNASEÐILL in its blue head, the five lines.
 *  `lit[i]` 0..1 lights line i (a yellow band behind it), `dim` greys the unlit ones, `shown` lines are written
 *  (the rest blank strokes), `receipt` gives it a torn receipt's zigzag foot */
export const Payslip: React.FC<{ lit?: number[]; dim?: number; shown?: number; receipt?: boolean }> = ({ lit = [], dim = 0, shown = 5, receipt }) => {
  const { w, head } = SLIP, H = SLIP_H;
  const zig = receipt ? Array.from({ length: 21 }, (_, i) => `L ${(i * w) / 20} ${H + (i % 2 ? 18 : 0)}`).join(" ") : `L ${w} ${H} L 0 ${H}`;
  const foot = receipt ? `M 0 0 L ${w} 0 L ${w} ${H} ${Array.from({ length: 21 }, (_, i) => `L ${w - (i * w) / 20} ${H + (i % 2 ? 18 : 0)}`).join(" ")} Z` : `M 0 0 L ${w} 0 ${zig} Z`;
  return (
    <g>
      <path d={foot} fill={PAPER} {...S} strokeWidth={12} />
      <rect x={0} y={0} width={w} height={head} fill={BLUE} {...S} strokeWidth={12} />
      {T(w / 2, head * 0.68, "LAUNASEÐILL", 62, { anchor: "middle", fill: "#fff" })}
      {LINES.map((L, i) => {
        const y = lineY(i), k = Math.max(0, Math.min(1, lit[i] ?? 0)), op = 1 - dim * (1 - k) * 0.6;
        return <g key={i} opacity={op}>
          {k > 0 && <rect x={14} y={y - SLIP.row / 2 + 10} width={(w - 28) * k} height={SLIP.row - 20} rx={14} fill={YEL} opacity={0.9} />}
          {i < shown ? <>
            {T(36, y + 16, L.label, i === 4 ? 46 : 42)}
            {L.rate && T(36 + L.label.length * 42 * 0.66 + 18, y + 16, L.rate, 36, { fill: "#5a5e70" })}
            {T(w - 36, y + 16, L.value, i === 4 ? 48 : 44, { anchor: "end", fill: i === 0 || i === 4 ? INK : TAX_D })}
          </> : <path d={`M 36 ${y} L ${w - 36} ${y}`} stroke="#cfcbd4" strokeWidth={12} strokeLinecap="round" />}
        </g>;
      })}
      <path d={`M 24 ${lineY(4) - SLIP.row / 2 - 4} L ${w - 24} ${lineY(4) - SLIP.row / 2 - 4}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/** a stack of coins seen from the side: w wide, h high from its base at 0 (drawn upward), gold (or `col`) */
export const Stack: React.FC<{ w: number; h: number; col?: string; line?: string }> = ({ w, h, col = GOLD, line = GOLD_D }) => h <= 0 ? null : (
  <g>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={12} fill={col} {...S} strokeWidth={10} />
    {Array.from({ length: Math.max(0, Math.floor((h - 24) / 42)) }, (_, i) => <path key={i} d={`M ${-w / 2 + 12} ${-24 - i * 42} Q 0 ${-14 - i * 42} ${w / 2 - 12} ${-24 - i * 42}`} fill="none" stroke={line} strokeWidth={7} strokeLinecap="round" />)}
    <ellipse cx={0} cy={-h} rx={w / 2} ry={16} fill={col} {...S} strokeWidth={10} />
  </g>
);

/** the pension piggy bank (local about 300 x 220), its coin slot, a padlock when `lock` */
export const Piggy: React.FC<{ lock?: number }> = ({ lock = 0 }) => (
  <g>
    <ellipse cx={0} cy={0} rx={150} ry={110} fill={PINK} {...S} strokeWidth={10} />
    <ellipse cx={140} cy={-6} rx={36} ry={42} fill={PINK} {...S} />
    <circle cx={140} cy={-16} r={7} fill={INK} /><circle cx={140} cy={8} r={7} fill={INK} />
    <path d="M 60 -96 L 84 -146 L 104 -84 Z" fill={PINK_D} {...S} />
    <circle cx={74} cy={-40} r={10} fill={INK} />
    {[-90, -30, 40, 100].map((x) => <rect key={x} x={x - 18} y={88} width={36} height={44} rx={8} fill={PINK_D} {...S} />)}
    <path d="M -150 -10 Q -190 -40 -176 -70" fill="none" {...S} strokeWidth={10} />
    <rect x={-40} y={-112} width={80} height={14} rx={7} fill={INK} />
    {lock > 0 && <g transform={`translate(-30 30) scale(${lock})`}>
      <path d="M -34 -10 L -34 -40 Q -34 -74 0 -74 Q 34 -74 34 -40 L 34 -10" fill="none" stroke={INK} strokeWidth={22} />
      <path d="M -34 -10 L -34 -40 Q -34 -74 0 -74 Q 34 -74 34 -40 L 34 -10" fill="none" stroke="#c9ccd2" strokeWidth={10} />
      <rect x={-52} y={-14} width={104} height={84} rx={14} fill={YEL} {...S} />
      <circle cx={0} cy={22} r={10} fill={INK} /><rect x={-4} y={22} width={8} height={24} fill={INK} />
    </g>}
  </g>
);

/** the collective agreement (local 440 x 580): a sheet of terms, a red stamp (0..1), the wage line at its foot */
export const Agreement: React.FC<{ stamp?: number; wage?: number }> = ({ stamp = 0, wage = 0 }) => (
  <g>
    <rect x={-220} y={-290} width={440} height={580} rx={14} fill={PAPER} {...S} strokeWidth={12} />
    {T(0, -214, "KJARASAMNINGUR", 40, { anchor: "middle" })}
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M -170 ${-150 + i * 46} L ${i % 3 === 2 ? 90 : 170} ${-150 + i * 46}`} stroke="#b3b0b8" strokeWidth={12} strokeLinecap="round" />)}
    {wage > 0 && <g opacity={Math.min(1, wage * 1.5)}>
      <rect x={-190} y={150} width={380} height={96} rx={14} fill={YEL} stroke={INK} strokeWidth={7} />
      {T(0, 218, "481.932 kr.", 58, { anchor: "middle" })}
    </g>}
    {stamp > 0 && <g transform={`translate(110 60) rotate(-14) scale(${2.2 - 1.2 * stamp})`} opacity={Math.min(1, stamp * 2)}>
      <circle r={78} fill="none" stroke={RED} strokeWidth={12} /><circle r={60} fill="none" stroke={RED} strokeWidth={5} />
      <path d="M -30 2 L -6 28 L 36 -26" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    </g>}
  </g>
);

/** a phone (local 340 x 640) with its screen's content (children, in a 300 x 560 box from -150, -280) */
export const Phone: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={-170} y={-320} width={340} height={640} rx={44} fill="#1c2230" {...S} strokeWidth={12} />
    <rect x={-150} y={-280} width={300} height={560} rx={16} fill="#f4f6f8" />
    {children}
    <rect x={-40} y={-306} width={80} height={12} rx={6} fill="#3a4152" />
  </g>
);

/** a thought bubble (local about 420 x 340), its trail of puffs down to (tx, ty) */
export const Bubble: React.FC<{ tx: number; ty: number; children?: React.ReactNode }> = ({ tx, ty, children }) => (
  <g>
    {[0.25, 0.5, 0.75].map((t, i) => <circle key={i} cx={tx * (1 - t) + 0 * t} cy={ty * (1 - t) + 150 * t} r={12 + i * 10} fill="#fff" stroke={INK} strokeWidth={7} />)}
    <path d="M -170 40 Q -230 -40 -160 -110 Q -140 -190 -50 -180 Q 10 -240 90 -190 Q 190 -200 200 -110 Q 250 -40 190 40 Q 200 130 90 130 Q 20 180 -60 130 Q -180 140 -170 40 Z" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {children}
  </g>
);

// ---------------- small icons (about 200 x 200) ----------------
/** a gate the pay passes through: two posts and a lintel */
export const Gate: React.FC<{ h: number }> = ({ h }) => (
  <g>
    <rect x={-150} y={-h} width={46} height={h} fill={NAVY_L} {...S} /><rect x={104} y={-h} width={46} height={h} fill={NAVY_L} {...S} />
    <rect x={-176} y={-h - 52} width={352} height={64} rx={12} fill="#3d5698" {...S} />
  </g>
);
/** a bill (local 260 x 330) with a word across its head */
export const Bill: React.FC<{ word: string }> = ({ word }) => (
  <g>
    <rect x={-130} y={-165} width={260} height={330} rx={12} fill={PAPER} {...S} strokeWidth={10} />
    <rect x={-130} y={-165} width={260} height={74} rx={10} fill={TAX} {...S} strokeWidth={10} />
    {T(0, -112, word, 46, { anchor: "middle", fill: "#fff" })}
    {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M -90 ${-40 + i * 46} L ${i === 3 ? 20 : 90} ${-40 + i * 46}`} stroke="#b3b0b8" strokeWidth={11} strokeLinecap="round" />)}
  </g>
);
/** a dial (local radius r) from 0 to 50 %, the needle at `pct` %, a red arc up to it */
export const Dial: React.FC<{ r: number; pct: number; col?: string }> = ({ r, pct, col = TAX }) => {
  const ang = (p: number) => Math.PI * (1 - Math.min(50, Math.max(0, p)) / 50), P = (p: number, rr: number) => [Math.cos(ang(p)) * rr, -Math.sin(ang(p)) * rr];
  const [nx, ny] = P(pct, r * 0.82), [ax, ay] = P(pct, r * 0.92);
  return (
    <g>
      <path d={`M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0 Z`} fill="#fff" {...S} strokeWidth={10} />
      <path d={`M ${-r * 0.92} 0 A ${r * 0.92} ${r * 0.92} 0 0 1 ${ax} ${ay}`} fill="none" stroke={col} strokeWidth={r * 0.1} />
      {[0, 10, 20, 30, 40, 50].map((p) => { const [x0, y0] = P(p, r * 0.7), [x1, y1] = P(p, r * 0.8); return <path key={p} d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={INK} strokeWidth={6} />; })}
      <path d={`M 0 0 L ${nx} ${ny}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <circle r={r * 0.09} fill={INK} />
    </g>
  );
};
/** a shopping bag of food */
export const FoodBag: React.FC = () => (
  <g>
    <path d="M -40 -78 L -12 -120 M 14 -120 L 40 -78" {...S} strokeWidth={8} fill="none" />
    <rect x={-12} y={-150} width={26} height={74} rx={6} fill="#f4f6f8" {...S} strokeWidth={6} />
    <circle cx={46} cy={-96} r={24} fill={RED} {...S} strokeWidth={6} />
    <path d="M -60 -100 L -34 -92 L -40 -70 Z" fill={GREEN} stroke={INK} strokeWidth={5} />
    <path d="M -84 -80 L 84 -80 L 70 90 L -70 90 Z" fill="#d9b382" {...S} />
    <path d="M -50 -40 L 50 -40" stroke="#b08a5c" strokeWidth={8} strokeLinecap="round" />
  </g>
);
/** a phone, small */
export const SmallPhone: React.FC = () => (
  <g><rect x={-56} y={-96} width={112} height={192} rx={18} fill="#1c2230" {...S} /><rect x={-44} y={-78} width={88} height={150} rx={6} fill="#9fd0ee" />
    <rect x={-44} y={-78} width={88} height={30} fill="#2f8a6a" /><circle cx={0} cy={84} r={6} fill="#3a4152" /></g>
);
/** a city bus (strætó), yellow */
export const Bus: React.FC = () => (
  <g>
    <rect x={-110} y={-80} width={220} height={140} rx={20} fill={YEL} {...S} />
    {[-80, -26, 28].map((x) => <rect key={x} x={x} y={-60} width={44} height={44} rx={6} fill="#9fd0ee" stroke={INK} strokeWidth={6} />)}
    <rect x={78} y={-60} width={22} height={100} rx={4} fill="#9fd0ee" stroke={INK} strokeWidth={6} />
    <circle cx={-62} cy={64} r={22} fill="#3a3540" stroke={INK} strokeWidth={8} /><circle cx={62} cy={64} r={22} fill="#3a3540" stroke={INK} strokeWidth={8} />
  </g>
);
/** a beach umbrella (orlof) */
export const Umbrella: React.FC = () => (
  <g>
    <path d="M 0 -60 L 0 100" {...S} strokeWidth={10} />
    <path d="M -110 -50 Q 0 -150 110 -50 Q 80 -66 55 -50 Q 28 -68 0 -50 Q -28 -68 -55 -50 Q -80 -66 -110 -50 Z" fill={RED} {...S} />
    <path d="M -55 -50 Q -30 -120 0 -102 Q 30 -120 55 -50" fill="none" stroke="#fff" strokeWidth={8} />
    <circle cx={74} cy={-118} r={26} fill={YEL} stroke={INK} strokeWidth={6} />
    <path d="M -120 100 Q 0 70 120 100" fill="#f2d38a" {...S} strokeWidth={8} />
  </g>
);
/** a document with a seal (réttindi) */
export const Document: React.FC = () => (
  <g>
    <path d="M -80 -100 L 50 -100 L 80 -70 L 80 100 L -80 100 Z" fill={PAPER} {...S} />
    {[-56, -26, 4].map((y) => <path key={y} d={`M -54 ${y} L 54 ${y}`} stroke="#b3b0b8" strokeWidth={10} strokeLinecap="round" />)}
    <circle cx={30} cy={58} r={28} fill={GREEN} stroke={INK} strokeWidth={7} /><path d="M 18 58 L 28 68 L 44 46" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
  </g>
);
/** a helping hand under a heart */
export const HelpHand: React.FC = () => (
  <g>
    <path d="M 0 -30 Q -60 -80 -60 -110 Q -60 -146 -28 -146 Q -6 -146 0 -120 Q 6 -146 28 -146 Q 60 -146 60 -110 Q 60 -80 0 -30 Z" fill={RED} {...S} />
    <path d="M -110 40 Q -60 0 -10 20 L 60 20 Q 80 24 70 44 L 20 50 L 90 50 Q 110 52 100 76 L 0 96 Q -60 100 -110 80 Z" fill="#f5c9a0" {...S} />
  </g>
);
/** a workplace building (the employer) */
export const Workplace: React.FC = () => (
  <g>
    <rect x={-110} y={-90} width={220} height={180} fill="#e7d7b4" {...S} />
    <path d="M -122 -90 L 122 -90 L 108 -50 L -108 -50 Z" fill={GREEN} {...S} />
    {[-70, -20, 30].map((x) => <rect key={x} x={x} y={-30} width={40} height={40} fill="#9fd0ee" stroke={INK} strokeWidth={6} />)}
    <rect x={-20} y={30} width={40} height={60} fill={BLUE} stroke={INK} strokeWidth={6} />
  </g>
);
/** a little person (flat, for the union's table): head, body, in a colour */
export const Figure: React.FC<{ col: string; skin?: string }> = ({ col, skin = "#f5c9a0" }) => (
  <g>
    <path d="M -46 90 L -46 10 Q -46 -24 0 -24 Q 46 -24 46 10 L 46 90 Z" fill={col} {...S} />
    <circle cx={0} cy={-64} r={40} fill={skin} {...S} />
    <circle cx={-13} cy={-66} r={5} fill={INK} /><circle cx={13} cy={-66} r={5} fill={INK} />
    <path d="M -12 -46 Q 0 -38 12 -46" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
  </g>
);
