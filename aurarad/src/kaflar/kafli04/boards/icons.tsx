// Kafli 4's board icons, flat and inked in the pilot's board style (plum ink, flat fills): SVG <g>s drawn about their
// own middle in a box about 200 x 200, for the boards (boards/*.tsx). Each is a pure picture: the boards place, scale
// and pop them on their cues. The coin, the banknote and the paper colour are Kafli 1's (kafli01/boards/icons.tsx).
import React from "react";
import { DISPLAY } from "../../../fonts";
import { INK, YEL } from "../../../shared/overlays/util";
export { Coin, Note, PAPER, RED, GREEN, BLUE, NAVY_L, MONEY, MONEY_D } from "../../kafli01/boards/icons";
import { PAPER, RED, BLUE } from "../../kafli01/boards/icons";

export const PINK = "#f29bb2", PINK_D = "#d9708c", SNOW = "#f4f8ff", SNOW_B = "#b9cdee", SKIN = "#f2c9a0", GREY = "#c9ccd6";
const S = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** the pension fund's money box: a pink piggy bank, its coin slot on top (about 240 x 180) */
export const Piggy: React.FC<{ slot?: boolean }> = ({ slot = true }) => (
  <g>
    {[-62, -24, 30, 66].map((x) => <rect key={x} x={x - 13} y={46} width={26} height={44} rx={8} fill={PINK_D} {...S} strokeWidth={7} />)}
    <path d="M 94 -14 Q 132 -30 120 -56" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <ellipse cx={0} cy={0} rx={118} ry={78} fill={PINK} {...S} />
    <path d="M -64 -60 L -50 -104 L -22 -72 Z" fill={PINK_D} {...S} strokeWidth={7} />
    <ellipse cx={-118} cy={8} rx={22} ry={28} fill={PINK_D} {...S} strokeWidth={7} />
    <circle cx={-122} cy={0} r={4} fill={INK} /><circle cx={-122} cy={16} r={4} fill={INK} />
    <circle cx={-74} cy={-18} r={8} fill={INK} />
    <path d="M -40 30 Q 0 46 40 30" fill="none" stroke={PINK_D} strokeWidth={6} strokeLinecap="round" />
    {slot && <rect x={-30} y={-74} width={60} height={12} rx={6} fill={INK} />}
  </g>
);
/** an envelope (w x h), its flap, an optional line of text on its front */
export const Envelope: React.FC<{ w?: number; h?: number; text?: string; size?: number }> = ({ w = 240, h = 160, text, size = 30 }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={PAPER} {...S} />
    <path d={`M ${-w / 2 + 6} ${-h / 2 + 6} L 0 ${h * 0.08} L ${w / 2 - 6} ${-h / 2 + 6}`} fill="none" {...S} strokeWidth={7} />
    {text && <text x={0} y={h * 0.36} fontFamily={DISPLAY} fontWeight={800} fontSize={size} textAnchor="middle" fill={INK}>{text}</text>}
  </g>
);
/** an umbrella, open by `open` (0 folded .. 1 open): its dome (r px across half) in red and white panels, its
 *  handle hooked below, `h` px long */
export const Umbrella: React.FC<{ r?: number; open?: number; h?: number }> = ({ r = 200, open = 1, h = 260 }) => {
  const k = Math.max(0.1, Math.min(1, open)), rw = r * k, Rh = r * (0.75 - 0.25 * k), n = 6, sc = 16 * k;
  const xs = Array.from({ length: n + 1 }, (_, i) => -rw + (2 * rw * i) / n);
  const hook = `M 0 ${-Rh} L 0 ${h} Q 0 ${h + 46} -36 ${h + 46} Q -64 ${h + 46} -64 ${h + 18}`;
  return (
    <g>
      <path d={hook} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d={hook} fill="none" stroke="#7a4a2f" strokeWidth={6} strokeLinecap="round" />
      {xs.slice(0, n).map((x0, i) => {
        const x1 = xs[i + 1];
        return <path key={i} d={`M ${x0} 0 Q ${x0} ${-Rh} 0 ${-Rh} Q ${x1} ${-Rh} ${x1} 0 Q ${(x0 + x1) / 2} ${-sc} ${x0} 0 Z`} fill={i % 2 ? "#fbfaf4" : RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" />;
      })}
      <circle cx={0} cy={-Rh - 8} r={9} fill={INK} />
    </g>
  );
};
/** a little person (about 70 wide, 190 tall, standing on y = 0): head, bean body in its colour, legs; an elder has
 *  grey hair in a bun and a cane, a child is smaller, a hurt one has a crutch and an arm in a sling; `up` raises both
 *  arms (holding something up), `sag` bends the knees under a load (0..1) */
export const Fig: React.FC<{ col: string; hair?: string; elder?: boolean; kid?: boolean; crutch?: boolean; up?: boolean; sag?: number; smile?: boolean }> = ({ col, hair = "#5a3b2a", elder, kid, crutch, up, sag = 0, smile = true }) => {
  const sc = kid ? 0.72 : 1, leg = 58 - 26 * sag, by = -leg - 60, hy = by - 62;
  return (
    <g transform={`scale(${sc})`}>
      {/* legs */}
      <path d={`M -14 ${-leg - 4} L ${-16 - 10 * sag} ${-leg / 2} L -16 0 M 14 ${-leg - 4} L ${16 + 10 * sag} ${-leg / 2} L 16 0`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
      {/* arms */}
      {up ? <path d={`M -28 ${by - 22} L -40 ${by - 112} M 28 ${by - 22} L 40 ${by - 112}`} stroke={INK} strokeWidth={11} strokeLinecap="round" />
        : <path d={`M -30 ${by - 12} L -40 ${by + 30} M 30 ${by - 12} L 40 ${by + 30}`} stroke={INK} strokeWidth={11} strokeLinecap="round" />}
      {elder && !crutch && <path d={`M 44 ${by + 26} L 52 0 M 44 ${by + 26} Q 44 ${by + 10} 30 ${by + 14}`} fill="none" stroke="#7a4a2f" strokeWidth={8} strokeLinecap="round" />}
      {crutch && <path d={`M -48 ${by - 14} L -58 0 M -60 ${by - 14} L -36 ${by - 14}`} fill="none" stroke="#9aa0ad" strokeWidth={9} strokeLinecap="round" />}
      {/* body */}
      <path d={`M -34 ${by + 34} Q -40 ${by - 40} 0 ${by - 40} Q 40 ${by - 40} 34 ${by + 34} Q 0 ${by + 46} -34 ${by + 34} Z`} fill={col} {...S} strokeWidth={8} />
      {crutch && <path d={`M 6 ${by - 30} L 34 ${by + 4} L 6 ${by + 8} Z`} fill="#fbfaf4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
      {/* head */}
      <circle cx={0} cy={hy} r={30} fill={SKIN} {...S} strokeWidth={8} />
      {elder ? <><path d={`M -30 ${hy - 4} Q -30 ${hy - 34} 0 ${hy - 34} Q 30 ${hy - 34} 30 ${hy - 4} Q 18 ${hy - 22} 0 ${hy - 20} Q -18 ${hy - 22} -30 ${hy - 4} Z`} fill={GREY} stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={hy - 40} r={12} fill={GREY} stroke={INK} strokeWidth={6} /></>
        : <path d={`M -30 ${hy - 2} Q -32 ${hy - 36} 0 ${hy - 34} Q 32 ${hy - 36} 30 ${hy - 2} Q 14 ${hy - 20} 0 ${hy - 18} Q -14 ${hy - 20} -30 ${hy - 2} Z`} fill={hair} stroke={INK} strokeWidth={6} />}
      <circle cx={-10} cy={hy + 2} r={4} fill={INK} /><circle cx={10} cy={hy + 2} r={4} fill={INK} />
      {smile ? <path d={`M -10 ${hy + 13} Q 0 ${hy + 21} 10 ${hy + 13}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        : <path d={`M -9 ${hy + 18} Q 0 ${hy + 11} 9 ${hy + 18}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
    </g>
  );
};
/** the figures' colours, in turn */
export const FIG_COLS = ["#3f8a6a", "#e9a23a", "#2f6fb8", "#c8402f", "#6a4a9a", "#2f8a8a", "#d9708c"];
/** a bucket of snow (w px across its rim), a label on its side */
export const Bucket: React.FC<{ w?: number; col?: string; text?: string; size?: number }> = ({ w = 180, col = BLUE, text, size = 44 }) => {
  const h = w * 0.85, b = w * 0.36;
  return (
    <g>
      <path d={`M ${-w / 2} ${-h / 2} Q 0 ${-h * 1.25} ${w / 2} ${-h / 2}`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <ellipse cx={0} cy={-h / 2 - 4} rx={w / 2 - 6} ry={w * 0.16} fill={SNOW} stroke={INK} strokeWidth={7} />
      <path d={`M ${-w / 2} ${-h / 2} L ${w / 2} ${-h / 2} L ${b} ${h / 2} L ${-b} ${h / 2} Z`} fill={col} {...S} />
      <path d={`M ${-w / 2 + 6} ${-h / 2 + 18} L ${w / 2 - 6} ${-h / 2 + 18}`} stroke="rgba(255,255,255,0.4)" strokeWidth={8} />
      {text && <text x={0} y={size * 0.45} fontFamily={DISPLAY} fontWeight={800} fontSize={size} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={size * 0.14} paintOrder="stroke">{text}</text>}
    </g>
  );
};
/** a snowball (r px): white, its rolled layers in pale blue */
export const Snowball: React.FC<{ r: number; turn?: number }> = ({ r, turn = 0 }) => (
  <g>
    <circle r={r} fill={SNOW} stroke={INK} strokeWidth={Math.max(6, r * 0.06)} />
    <g transform={`rotate(${turn})`} opacity={0.85}>
      {[-0.5, -0.1, 0.32].map((y, i) => <path key={i} d={`M ${-r * 0.86} ${y * r} Q ${-r * 0.3} ${(y - 0.16) * r} 0 ${y * r} Q ${r * 0.4} ${(y + 0.16) * r} ${r * 0.86} ${(y - 0.04) * r}`} fill="none" stroke={SNOW_B} strokeWidth={Math.max(4, r * 0.06)} strokeLinecap="round" />)}
    </g>
    <path d={`M ${-r * 0.55} ${-r * 0.55} Q ${-r * 0.2} ${-r * 0.82} ${r * 0.18} ${-r * 0.78}`} fill="none" stroke="#fff" strokeWidth={Math.max(4, r * 0.08)} strokeLinecap="round" />
  </g>
);
/** a snowflake (r px) */
export const Flake: React.FC<{ r?: number }> = ({ r = 22 }) => (
  <g stroke="#fff" strokeWidth={Math.max(3, r * 0.18)} strokeLinecap="round">
    {[0, 60, 120].map((a) => <path key={a} transform={`rotate(${a})`} d={`M 0 ${-r} L 0 ${r} M -${r * 0.35} ${-r * 0.7} L 0 ${-r * 0.4} L ${r * 0.35} ${-r * 0.7} M -${r * 0.35} ${r * 0.7} L 0 ${r * 0.4} L ${r * 0.35} ${r * 0.7}`} fill="none" />)}
  </g>
);
/** a factory: a sawtooth roof, a chimney with a puff (about 220 x 180) */
export const Factory: React.FC = () => (
  <g>
    <rect x={56} y={-120} width={34} height={90} fill="#8a5a4a" {...S} />
    <circle cx={86} cy={-142} r={18} fill="#e6e9f0" stroke={INK} strokeWidth={6} /><circle cx={108} cy={-160} r={13} fill="#e6e9f0" stroke={INK} strokeWidth={6} />
    <path d="M -110 90 L -110 -30 L -70 -70 L -70 -30 L -30 -70 L -30 -30 L 10 -70 L 10 -30 L 110 -30 L 110 90 Z" fill="#c98f55" {...S} />
    {[-80, -40, 0].map((x) => <rect key={x} x={x} y={6} width={28} height={30} fill="#9fd0ee" stroke={INK} strokeWidth={6} />)}
    <rect x={44} y={22} width={46} height={68} fill={BLUE} stroke={INK} strokeWidth={6} />
  </g>
);
/** a block of flats: four storeys of windows, a door (about 180 x 240) */
export const Flats: React.FC = () => (
  <g>
    <rect x={-90} y={-120} width={180} height={240} fill="#e9dcc0" {...S} />
    <rect x={-96} y={-132} width={192} height={22} fill={RED} {...S} strokeWidth={7} />
    {[-90, -40, 10].map((y) => [-60, -14, 32].map((x) => <rect key={`${x}${y}`} x={x} y={y} width={30} height={32} fill={(x + y) % 3 ? "#9fd0ee" : YEL} stroke={INK} strokeWidth={5} />))}
    <rect x={-20} y={64} width={40} height={56} fill={BLUE} stroke={INK} strokeWidth={6} />
  </g>
);
/** a thermometer (h px tall), filled to `fill` (0..1) in red */
export const Thermo: React.FC<{ h?: number; fill: number }> = ({ h = 520, fill }) => {
  const tw = 56, bulb = 52, top = -h / 2, base = h / 2 - bulb, lv = base - (base - top - 20) * Math.max(0, Math.min(1, fill));
  return (
    <g>
      <rect x={-tw / 2} y={top} width={tw} height={h - bulb} rx={tw / 2} fill="#fbfaf4" {...S} />
      <rect x={-tw / 2 + 14} y={lv} width={tw - 28} height={base - lv + 10} rx={8} fill="#e8473f" />
      <circle cx={0} cy={h / 2 - bulb / 2 + 8} r={bulb} fill="#e8473f" {...S} />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${tw / 2 - 2} ${top + 40 + i * (h - 160) / 8} L ${tw / 2 + 18} ${top + 40 + i * (h - 160) / 8}`} stroke={INK} strokeWidth={5} />)}
    </g>
  );
};
