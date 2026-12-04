// Kafli 1's pizza board (rows 10-13), in the pilot's board style: the class wants a pizza; one pupil alone would get a
// huge bill (ANSI DÝRT); everyone puts a coin in a shared pot and everyone gets a slice; the pot turns into the
// state's coffer, everyone keeps paying in, and arrows go out of it to the services we share. One board across the
// four rows, building on the words; content inside y 380-1560 (the slam owns the top in row 11, captions at 1610).
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, PenPic, pop } from "../../../shared/overlays/board";
import { bodyFront, type Outfit, type Expr } from "../../../shared/look/toon";
import { KARI, SOLEY, SEEDS } from "../../../shared/cast/recurring";
import { cue } from "../cues";
import { Coin, Coffer, School, Hospital, Police, Road, PAPER } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["SKATTAR", "ÞJÓNUSTA", "ALLT"];

/** the class: five pupils (Kári and Sóley among them), each in their own colours */
const KIDS: { o: Outfit; seed: number; x: number }[] = [
  { o: { jacket: "#3f8a6a", pants: "#3b4f7a", boots: "#f4f1ea", hat: "hair", hair: "#5a3b2a", noButtons: true, build: "teen" }, seed: 61, x: 140 },
  { o: SOLEY, seed: SEEDS.soley, x: 340 },
  { o: KARI, seed: SEEDS.kari, x: 540 },
  { o: { jacket: "#e9a23a", pants: "#4a4f5e", boots: "#2f3a4a", hat: "hair", hair: "#e0b25a", braids: "#e0b25a", noButtons: true, build: "teen" }, seed: 73, x: 740 },
  { o: { jacket: "#6a4a9a", pants: "#3b3f52", boots: "#f4f1ea", hat: "beanie", cap: "#2f5d8f", hatBand: "#1f3f6a", noButtons: true, build: "teen" }, seed: 88, x: 940 },
];
const KS = 0.6, KW = 360, KH = 620, KTOP = 930;
/** where a pupil's hands are on the board */
const handOf = (x: number): [number, number] => [x + 18, KTOP + 390];

/** the pizza (r px) with `gone` of its five slices taken */
const Pizza: React.FC<{ r: number; gone: number }> = ({ r, gone }) => (
  <g>
    <circle r={r} fill="#e0a24a" stroke={INK} strokeWidth={12} />
    <circle r={r * 0.86} fill="#d9553f" />
    <circle r={r * 0.86} fill="#f2d27a" opacity={0.85} />
    {Array.from({ length: 5 }, (_, i) => {
      const a0 = (i / 5) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 5) * Math.PI * 2 - Math.PI / 2;
      if (i < gone) return <path key={i} d={`M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`} fill="#1d2b57" stroke={INK} strokeWidth={6} />;
      const am = (a0 + a1) / 2;
      return <g key={i}>{[0.45, 0.72].map((d, j) => <circle key={j} cx={Math.cos(am + (j ? 0.25 : -0.2)) * r * d} cy={Math.sin(am + (j ? 0.25 : -0.2)) * r * d} r={r * 0.09} fill="#c8402f" stroke={INK} strokeWidth={4} />)}</g>;
    })}
    {Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return <path key={i} d={`M 0 0 L ${Math.cos(a) * r} ${Math.sin(a) * r}`} stroke={INK} strokeWidth={6} />; })}
  </g>
);
/** one slice (about 120 px) */
const Slice: React.FC = () => (
  <g><path d="M 0 -60 L 52 40 Q 0 62 -52 40 Z" fill="#f2d27a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -52 40 Q 0 62 52 40 L 46 30 Q 0 50 -46 30 Z" fill="#e0a24a" /><circle cx={-10} cy={14} r={10} fill="#c8402f" stroke={INK} strokeWidth={3} /><circle cx={14} cy={-8} r={8} fill="#c8402f" stroke={INK} strokeWidth={3} /></g>
);
/** the shared pot: a big cooking pot */
const Pot: React.FC<{ fill: number }> = ({ fill }) => (
  <g>
    <path d="M -150 -40 L 150 -40 L 130 90 Q 0 118 -130 90 Z" fill="#5a5e66" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
    <ellipse cx={0} cy={-40} rx={150} ry={26} fill="#3a3540" stroke={INK} strokeWidth={10} />
    {fill > 0 && <ellipse cx={0} cy={-38} rx={136 * Math.min(1, 0.4 + fill)} ry={18} fill="#f2c230" />}
    {[-170, 170].map((x) => <path key={x} d={`M ${x * 0.88} -20 Q ${x} -20 ${x} 10 Q ${x} 34 ${x * 0.82} 30`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />)}
  </g>
);
/** a long bill, 150 px wide: down from the hand to the floor (200 px), then on along the floor to the right and curling
 *  up at its end, `len` px in all; the red total line at its end */
const Bill: React.FC<{ len: number }> = ({ len }) => {
  const W = 150, DOWN = 200, down = Math.min(len, DOWN), along = Math.max(0, len - DOWN), y0 = down - 46;
  return (
    <g>
      <rect x={-W / 2} y={0} width={W} height={down} fill={PAPER} stroke={INK} strokeWidth={7} />
      {Array.from({ length: Math.floor(down / 26) }, (_, i) => <path key={i} d={`M ${-W / 2 + 20} ${18 + i * 26} L ${W / 2 - 30 - (i % 3) * 18} ${18 + i * 26}`} stroke="#b3b0b8" strokeWidth={7} strokeLinecap="round" />)}
      {along > 0 && <g>
        <rect x={-W / 2} y={y0} width={along + W} height={46} fill={PAPER} stroke={INK} strokeWidth={7} />
        {Array.from({ length: Math.floor(along / 36) }, (_, i) => <path key={i} d={`M ${W / 2 + 14 + i * 36} ${y0 + 12} L ${W / 2 + 14 + i * 36} ${y0 + 34}`} stroke="#b3b0b8" strokeWidth={7} strokeLinecap="round" />)}
        {/* the curl at the end, and the total in red */}
        <path d={`M ${W / 2 + along} ${y0} q 56 -10 50 -60 q -6 -40 -46 -26`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        {along > 120 && <rect x={W / 2 + along - 110} y={y0 + 10} width={96} height={26} rx={6} fill="#d64541" stroke={INK} strokeWidth={5} />}
      </g>}
      <rect x={-W / 2 - 12} y={-14} width={W + 24} height={26} rx={12} fill="#e9dcc0" stroke={INK} strokeWidth={7} />
    </g>
  );
};

export const BoardPitsa: React.FC<{ f: number }> = ({ f }) => {
  const c = (id: string) => cue(id).a;
  const a = c("pitsa"), inn = c("pitsa-inn"), einn = c("pitsa-einn"), reik = c("pitsa-reikningur"), allir = c("pitsa-allir"), mynt = c("pitsa-mynt");
  const pott = c("pitsa-pottur"), borda = c("pitsa-borda"), skattar = c("pitsa-skattar"), rikid = c("pitsa-rikid"), ut = c("pitsa-ut"), thj = c("pitsa-thjonusta");
  const k = pop(f, a, 8);
  // the pizza floats in over the class, bobbing; it fades as the pot becomes the coffer
  const pin = interpolate(f, [inn - 4, inn + 20], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.3)) });
  const py = 590 - 560 * (1 - pin) + 10 * Math.sin(f * 0.12), pOut = lin(f, skattar, skattar + 10);
  // row 11: one pupil alone, the others dimmed; the bill unrolls to the floor and his knees give
  const alone = f >= einn && f < allir, billLen = 540 * interpolate(f, [reik, reik + 30], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const sag = alone ? interpolate(f, [reik + 20, reik + 30], [0, 1], cl) : 0;
  // row 12: the pot, the coins in (staggered per pupil), then a slice to everyone
  const kp = pop(f, pott - 8, 8), slicesT = (i: number) => interpolate(f, [borda + i * 3, borda + i * 3 + 18], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const coinT = (i: number, from: number) => interpolate(f, [from + i * 5, from + i * 5 + 16], [0, 1], cl);
  const coinsIn = KIDS.filter((_, i) => coinT(i, mynt) >= 1).length + KIDS.filter((_, i) => coinT(i, rikid) >= 1).length;
  const gone = KIDS.filter((_, i) => slicesT(i) > 0).length;
  // row 13: the pot turns into the coffer; arrows out of it to the services
  const coffer = interpolate(f, [skattar, skattar + 12], [0, 1], cl);
  const SERV = [School, Hospital, Police, Road];
  const expr = (i: number): Expr => (alone ? (i === 2 ? (sag > 0 ? "shock" : "nervous") : "neutral") : f >= borda && f < skattar ? "grin" : f >= inn ? "smile" : "curious");
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* the pot, then the coffer in its place */}
        {f >= pott - 8 && coffer < 1 && <g transform={`translate(540 ${880}) scale(${1.1 * kp * (1 - 0.3 * coffer)})`} opacity={1 - coffer}><Pot fill={coinsIn / 5} /></g>}
        {coffer > 0 && <g transform={`translate(540 ${860}) scale(${1.6 * pop(f, skattar, 10)})`}><Coffer /></g>}
        {/* the services, out of the coffer */}
        {f >= ut && SERV.map((Icon, i) => { const x = 160 + i * 253, ki = pop(f, ut + 6 + i * 5, 8); return <g key={i}>
          <Arrow f={f} a={ut + i * 5} x0={540 + (x - 540) * 0.3} y0={745} x1={x} y1={665} w={20} />
          {ki > 0 && <g transform={`translate(${x} 545) scale(${1.05 * ki})`}><Icon /></g>}
        </g>; })}
        {/* the coins flying from the pupils' hands into the pot (row 12) and the coffer (row 13) */}
        {[mynt, rikid].map((from) => KIDS.map(({ x }, i) => {
          const t = coinT(i, from);
          if (t <= 0 || t >= 1) return null;
          const [hx, hy] = handOf(x), cx = hx + (540 - hx) * t, cy = hy + (840 - hy) * t - 220 * Math.sin(Math.PI * t);
          return <g key={`${from}${i}`} transform={`translate(${cx} ${cy})`}><Coin r={26} /></g>;
        }))}
        {/* the pizza */}
        {pin > 0 && pOut < 1 && <g transform={`translate(540 ${py}) scale(${0.95 * (1 - 0.4 * pOut)})`} opacity={1 - pOut}><Pizza r={235} gone={gone} /></g>}
        {/* a slice to everyone */}
        {f >= borda && f < skattar + 10 && KIDS.map(({ x }, i) => {
          const t = slicesT(i); if (t <= 0) return null;
          const [hx, hy] = handOf(x), sx = 540 + (hx - 540) * t, sy = py + (hy - 50 - py) * t;
          return <g key={i} transform={`translate(${sx} ${sy}) rotate(${(1 - t) * (i * 72) + 180}) scale(0.62)`} opacity={1 - pOut}><Slice /></g>;
        })}
      </svg>
      {/* the class */}
      {KIDS.map(({ o, seed, x }, i) => {
        const ex = expr(i), dim = alone && i !== 2;
        return <div key={i} style={{ position: "absolute", left: x - KW / 2, top: KTOP + 40 * (1 - k) + (i === 2 ? 34 * sag : 0), width: KW, height: KH, opacity: (dim ? 0.3 : 1) * Math.min(1, k * 1.5),
          transform: i === 2 && sag ? `scaleY(${1 - 0.1 * sag}) rotate(${-3 * sag}deg)` : undefined, transformOrigin: "50% 100%" }}>
          <PenPic w={KW} h={KH} k={KS} dep={`${i}${ex}`} draw={(p) => bodyFront(p, o, { mode: "stand", expr: ex, seed, look: (540 - x) / 900, lookY: -0.4, reach: [{ side: 1, to: [330, 650] }] })} />
        </div>;
      })}
      {/* the one pupil's bill */}
      {alone && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(558 ${KTOP + 386 + 40 * sag})`}><Bill len={billLen} /></g>
      </svg>}
      {alone && <Tag f={f} a={reik + 26} x={900} y={KTOP + 470} text="ALLT" size={60} bg="#d64541" col="#fff" rot={-4} />}
      <Tag f={f} a={skattar} x={540} y={1040} text="SKATTAR" size={58} bg={YEL} rot={-2} />
      <Tag f={f} a={thj} x={540} y={380} text="ÞJÓNUSTA" size={62} bg={YEL} rot={2} />
    </AbsoluteFill>
  );
};
