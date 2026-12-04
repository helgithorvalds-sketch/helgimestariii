// Kafli 3's board pictures, flat and inked in the pilot's board style (plum ink, flat fills): SVG <g>s drawn about their
// own middle, for the boards (boards/*.tsx). The allowance's shield and the payslip are Kafli 1's (kafli01/boards/
// icons.tsx, imported, never copied); this file adds the chapter's own: the allowance meter (a tube of month cells with
// a tap and its padlock), the year's calendar of twelve months, the tax column, the birthday cake, the phone frame, a
// small Kári, Sóley or employer head for the boards. Each is a pure picture: the boards place, scale and pop them.
import React from "react";
import { DISPLAY } from "../../../fonts";
import { INK, YEL } from "../../../shared/overlays/util";
import { PenPic } from "../../../shared/overlays/board";
import { bodyFront, type Expr, type Outfit } from "../../../shared/look/toon";
import { KARI, SOLEY, SEEDS } from "../../../shared/cast/recurring";
export { Shield, Payslip, RED, GREEN, BLUE, NAVY_L, PAPER } from "../../kafli01/boards/icons";
import { GREEN, PAPER, RED, NAVY_L } from "../../kafli01/boards/icons";

export const TAX = "#d8584f", TAX_D = "#a83a33", GREY = "#5d6683", GREEN_D = "#2d7445";
const S = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** the months as the boards write them */
export const MON = ["JAN.", "FEB.", "MARS", "APRÍL", "MAÍ", "JÚNÍ", "JÚLÍ", "ÁGÚST", "SEPT.", "OKT.", "NÓV.", "DES."];

/** a tax column: w x h from its base at (x, base), coin lines on it */
export const Column: React.FC<{ x: number; base: number; w: number; h: number; col?: string; line?: string }> = ({ x, base, w, h, col = TAX, line = TAX_D }) => h <= 0 ? null : (
  <g>
    <rect x={x - w / 2} y={base - h} width={w} height={h} rx={10} fill={col} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {Array.from({ length: Math.max(0, Math.floor((h - 30) / 56)) }, (_, i) => <path key={i} d={`M ${x - w / 2 + 24} ${base - 34 - i * 56} L ${x + w / 2 - 24} ${base - 34 - i * 56}`} stroke={line} strokeWidth={8} strokeLinecap="round" />)}
  </g>
);

/** a small padlock (local about 100 x 120) at scale 1; `open` 0..1 lifts its shackle */
export const Lock: React.FC<{ open?: number }> = ({ open = 0 }) => (
  <g>
    <path d={`M -30 ${-10 - 40 * open} L -30 ${-40 - 40 * open} Q -30 ${-74 - 40 * open} 0 ${-74 - 40 * open} Q 30 ${-74 - 40 * open} 30 ${-40 - 40 * open} L 30 ${-10 - 40 * open * 0.2}`} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d={`M -30 ${-10 - 40 * open} L -30 ${-40 - 40 * open} Q -30 ${-74 - 40 * open} 0 ${-74 - 40 * open} Q 30 ${-74 - 40 * open} 30 ${-40 - 40 * open} L 30 ${-10 - 40 * open * 0.2}`} fill="none" stroke="#c9ccd2" strokeWidth={10} strokeLinecap="round" />
    <rect x={-50} y={-20} width={100} height={80} rx={14} fill={YEL} {...S} />
    <circle cx={0} cy={12} r={10} fill={INK} /><rect x={-4} y={14} width={8} height={24} fill={INK} />
  </g>
);

/** the allowance meter: a tube (its top-left at (x, y), w x h) of n month cells from the bottom up, `fill` of them
 *  filled (fractional: the top one rising), each filled cell's label written in it; a tap out of its foot (`tap`), its
 *  padlock (`lock`: 1 shut, 0 open, undefined none) and what runs out of it (`flow` 0..1) */
export const Meter: React.FC<{ x: number; y: number; w: number; h: number; n: number; fill: number; labels?: string[]; label?: number; tap?: boolean; lock?: number; flow?: number; col?: string; name?: string }> =
  ({ x, y, w, h, n, fill, labels, label = 30, tap, lock, flow = 0, col = GREEN, name }) => {
    const ch = (h - 24) / n, bot = y + h - 12;
    return (
      <g>
        {tap && <g>
          <rect x={x + w / 2 - 22} y={y + h - 4} width={44} height={56} fill="#9aa1b3" {...S} />
          <path d={`M ${x + w / 2 - 22} ${y + h + 52} L ${x + w / 2 + 120} ${y + h + 52} L ${x + w / 2 + 120} ${y + h + 100}`} fill="none" stroke={INK} strokeWidth={60} strokeLinejoin="round" />
          <path d={`M ${x + w / 2 - 22} ${y + h + 52} L ${x + w / 2 + 120} ${y + h + 52} L ${x + w / 2 + 120} ${y + h + 100}`} fill="none" stroke="#9aa1b3" strokeWidth={40} strokeLinejoin="round" />
          <rect x={x + w / 2 + 40} y={y + h + 8} width={20} height={26} fill={INK} /><rect x={x + w / 2 + 14} y={y + h - 4} width={72} height={18} rx={9} fill={RED} {...S} strokeWidth={6} />
          {flow > 0 && <rect x={x + w / 2 + 104} y={y + h + 104} width={32} height={140 * flow} rx={16} fill={col} stroke={INK} strokeWidth={6} />}
          {lock !== undefined && <g transform={`translate(${x + w / 2 + 50} ${y + h + 60}) scale(0.9)`}><Lock open={1 - lock} /></g>}
        </g>}
        <rect x={x} y={y} width={w} height={h} rx={30} fill={PAPER} stroke={INK} strokeWidth={12} />
        {Array.from({ length: n }, (_, i) => {
          const k = Math.max(0, Math.min(1, fill - i));
          if (k <= 0) return null;
          const top = bot - ch * (i + k);
          return <g key={i}>
            <rect x={x + 12} y={top} width={w - 24} height={ch * k} rx={i === 0 ? 18 : 4} fill={col} />
            {labels?.[i] && k > 0.9 && <text x={x + w / 2} y={bot - ch * (i + 0.5) + label * 0.36} fontFamily={DISPLAY} fontWeight={800} fontSize={label} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={label * 0.16} paintOrder="stroke">{labels[i]}</text>}
          </g>;
        })}
        {Array.from({ length: n - 1 }, (_, i) => <path key={i} d={`M ${x + 12} ${bot - ch * (i + 1)} L ${x + w - 12} ${bot - ch * (i + 1)}`} stroke={INK} strokeWidth={5} opacity={0.55} />)}
        <rect x={x} y={y} width={w} height={h} rx={30} fill="none" stroke={INK} strokeWidth={12} />
        {name && <g transform={`translate(${x + w / 2} ${y - 46})`}>
          <rect x={-(name.length * 21 + 36) / 2} y={-28} width={name.length * 21 + 36} height={56} rx={14} fill={PAPER} stroke={INK} strokeWidth={6} />
          <text x={0} y={12} fontFamily={DISPLAY} fontWeight={800} fontSize={32} textAnchor="middle" fill={INK}>{name}</text>
        </g>}
      </g>
    );
  };

/** the year's calendar (local 600 x 560): a red head, twelve month cells in four rows; `state(i)` greys a month out
 *  (no work) or rings it (work); `shield(i)` 0..1 the small shield on it */
export const Year: React.FC<{ state?: (i: number) => "grey" | "work" | "plain"; shield?: (i: number) => number; head?: string }> = ({ state = () => "plain", shield = () => 0, head = "2026" }) => (
  <g>
    <rect x={-300} y={-280} width={600} height={560} rx={28} fill={PAPER} stroke={INK} strokeWidth={10} />
    <rect x={-300} y={-280} width={600} height={90} rx={24} fill={RED} stroke={INK} strokeWidth={10} />
    {[-200, -70, 70, 200].map((x) => <rect key={x} x={x - 9} y={-306} width={18} height={52} rx={9} fill="#5a5e66" stroke={INK} strokeWidth={5} />)}
    <text x={0} y={-218} fontFamily={DISPLAY} fontWeight={800} fontSize={52} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">{head}</text>
    {MON.map((m, i) => {
      const cx = -195 + (i % 3) * 195, cy = -128 + Math.floor(i / 3) * 112, st = state(i), sk = shield(i);
      return <g key={m}>
        <rect x={cx - 86} y={cy - 46} width={172} height={98} rx={12} fill={st === "grey" ? "#c3c6cf" : st === "work" ? "#fff2c4" : "#e6e9f0"} stroke={st === "work" ? INK : "none"} strokeWidth={6} />
        <text x={cx - 70} y={cy - 12} fontFamily={DISPLAY} fontWeight={800} fontSize={28} fill={st === "grey" ? "#7b7f8c" : INK}>{m}</text>
        {sk > 0 && <g transform={`translate(${cx + 46} ${cy + 16}) scale(${0.2 * Math.min(1, sk * 1.3)})`} opacity={Math.min(1, sk)}><ShieldMini /></g>}
      </g>;
    })}
  </g>
);
/** the shield, drawn small enough for a calendar cell (Kafli 1's at its own scale) */
const ShieldMini: React.FC = () => (
  <path d="M 0 -120 Q 70 -96 100 -100 Q 104 40 0 120 Q -104 40 -100 -100 Q -70 -96 0 -120 Z" fill={GREEN} stroke={INK} strokeWidth={22} strokeLinejoin="round" />
);
export { ShieldMini };

/** a birthday cake (local 400 x 300) with n candles, lit */
export const Cake: React.FC<{ n: number; f: number }> = ({ n, f }) => (
  <g>
    <ellipse cx={0} cy={130} rx={220} ry={34} fill="#d9dde0" stroke={INK} strokeWidth={8} />
    <rect x={-180} y={0} width={360} height={130} rx={16} fill="#f2b8c6" stroke={INK} strokeWidth={10} />
    <path d="M -180 30 Q -150 60 -120 30 Q -90 60 -60 30 Q -30 60 0 30 Q 30 60 60 30 Q 90 60 120 30 Q 150 60 180 30" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
    <rect x={-180} y={-14} width={360} height={30} rx={14} fill="#fff" stroke={INK} strokeWidth={8} />
    {Array.from({ length: n }, (_, i) => {
      const x = -160 + (i * 320) / (n - 1), y = -14 - (i % 2) * 16;
      return <g key={i}>
        <rect x={x - 6} y={y - 66} width={12} height={66} rx={4} fill={["#2f6fb8", YEL, GREEN][i % 3]} stroke={INK} strokeWidth={4} />
        <ellipse cx={x} cy={y - 82 + Math.sin(f / 2 + i) * 1.5} rx={8} ry={14} fill="#ffb53a" stroke={INK} strokeWidth={3} />
      </g>;
    })}
  </g>
);

/** a big phone, its top-left at (x, y), w x h; its screen (children, in screen coordinates from the screen's top-left)
 *  clipped to the glass */
export const Phone: React.FC<{ x: number; y: number; w: number; h: number; id: string; children?: React.ReactNode }> = ({ x, y, w, h, id, children }) => {
  const sx = x + 28, sy = y + 70, sw = w - 56, sh = h - 140;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={70} fill="#2a2f3c" stroke={INK} strokeWidth={14} />
      <rect x={x + w / 2 - 70} y={y + 26} width={140} height={22} rx={11} fill="#141821" />
      <clipPath id={id}><rect x={sx} y={sy} width={sw} height={sh} rx={26} /></clipPath>
      <rect x={sx} y={sy} width={sw} height={sh} rx={26} fill={PAPER} />
      <g clipPath={`url(#${id})`}><g transform={`translate(${sx} ${sy})`}>{children}</g></g>
      <rect x={x + w / 2 - 80} y={y + h - 46} width={160} height={14} rx={7} fill="#141821" />
    </g>
  );
};

/** the shop's green work vest, as Kafli 2's cast draws it (kafli02/cast.ts VEST; that module pulls in three.js, which
 *  the overlay layer must not) */
const VEST: [string, string] = ["#2e7d5b", "#246349"];
/** the employer (row 23): a grown-up in the shop's green vest over a blue shirt, a tie */
const BOSS: Outfit = { jacket: "#3b6fb0", vest: VEST, noButtons: true, pants: "#2a2f3c", boots: "#3a3540", hat: "hair", hair: "#5a4636", skin: "#f1c7a4", build: "adult", moustache: "#5a4636" };
/** one of the cast drawn whole on a board (600 x 1000 design units at scale k; its soles at the bottom), via PenPic */
export const Person: React.FC<{ who: "kari" | "soley" | "boss" | "kariVest" | "soleyVest"; expr: Expr; x: number; y: number; k: number; opts?: Parameters<typeof bodyFront>[2]; over?: (p: Parameters<typeof bodyFront>[0]) => void; dep?: string }> = ({ who, expr, x, y, k, opts, over, dep = "" }) => {
  const o = who === "kari" ? KARI : who === "soley" ? SOLEY : who === "kariVest" ? { ...KARI, vest: VEST, anorak: false } : who === "soleyVest" ? { ...SOLEY, vest: VEST } : BOSS;
  const seed = who.startsWith("kari") ? SEEDS.kari : who.startsWith("soley") ? SEEDS.soley : 52;
  return (
    <div style={{ position: "absolute", left: x - 300 * k, top: y - 1000 * k }}>
      <PenPic w={Math.round(600 * k)} h={Math.round(1000 * k)} k={k} dep={`${who}${expr}${dep}`} draw={(p) => { bodyFront(p, o, { mode: "stand", expr, seed, ...opts }); over?.(p); }} />
    </div>
  );
};
export { NAVY_L as NAVY };
