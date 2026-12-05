// Kafli 4's energy-star boards (rows 16 and 17), in the pilot's board style (kafli01/boards.tsx: plum ink, flat fills,
// every part popped in on its cue). Content stays inside y 300-1560 (the captions sit at 1610).
//   BoardStjarna (row 16) a glowing yellow star, the energy: on "orka" a pink eraser swoops in and scrubs at it, and it
//                         shines on; on "aldrei" the eraser gives up and flies off, crumbs everywhere, the star unhurt
//   BoardForm    (row 17) the star changes form: a bolt on "skiptir", an arrow, then on "form" a heat wave; each
//                         form flies out to its place round the middle as the next one comes in
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { INK, YEL, cl, ease, lin } from "../../../shared/overlays/util";
import { BOARD_BG, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { HeatWave, ORANGE, arrowPath, boltPath, starPath, clamp01 } from "./kit";

/** the strings these boards write (the glyph check) */
export const LABELS: string[] = [];

const C: [number, number] = [540, 900];
/** the glow's light: warm yellow, fading out to the board (a flat yellow at low opacity read as olive on the navy) */
const GlowDefs: React.FC = () => (
  <defs>
    <radialGradient id="k4glow">
      <stop offset="0%" stopColor="#fff3b0" stopOpacity={0.95} />
      <stop offset="45%" stopColor={YEL} stopOpacity={0.6} />
      <stop offset="100%" stopColor="#ff9f1c" stopOpacity={0} />
    </radialGradient>
  </defs>
);
/** the star's glow, rays turning */
const Glow: React.FC<{ r: number; f: number; k?: number }> = ({ r, f, k = 1 }) => (
  <g opacity={k}>
    <circle r={r * 1.7} fill="url(#k4glow)" />
    {Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2 + f * 0.01; return <line key={i} x1={Math.cos(t) * r * 1.35} y1={Math.sin(t) * r * 1.35} x2={Math.cos(t) * r * 1.7} y2={Math.sin(t) * r * 1.7} stroke={YEL} strokeWidth={10} strokeLinecap="round" opacity={0.7} />; })}
  </g>
);
const Star: React.FC<{ r: number; f: number }> = ({ r, f }) => (
  <g>
    <Glow r={r} f={f} />
    <path d={starPath(r)} fill={INK} transform="translate(10 14)" />
    <path d={starPath(r)} fill={YEL} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
    <path d={starPath(r * 0.55)} fill="#fff3b0" opacity={0.7} />
    <circle cx={-r * 0.18} cy={-r * 0.05} r={r * 0.06} fill={INK} /><circle cx={r * 0.18} cy={-r * 0.05} r={r * 0.06} fill={INK} />
    <path d={`M ${-r * 0.14} ${r * 0.12} Q 0 ${r * 0.24} ${r * 0.14} ${r * 0.12}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
  </g>
);
/** a pink eraser block, its rubbing face down-left */
const Eraser: React.FC = () => (
  <g>
    <rect x={-120} y={-60} width={240} height={120} rx={22} fill={INK} transform="translate(10 12)" />
    <rect x={-120} y={-60} width={240} height={120} rx={22} fill="#f29bb0" stroke={INK} strokeWidth={12} />
    <rect x={10} y={-60} width={110} height={120} rx={20} fill="#3f6fb5" stroke={INK} strokeWidth={12} />
    <path d="M -100 -36 L -20 -36" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={10} strokeLinecap="round" />
  </g>
);

// ---------------- row 16: energy never goes ----------------
export const BoardStjarna: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("stjarna").a, strok = cue("stjarna-strok").a, aldrei = cue("stjarna-aldrei").a;
  const k = pop(f, a, 9), r = 230 * (1 + 0.05 * Math.sin(f * 0.25));
  // the eraser: swoops in on "orka", scrubs back and forth over the star, then on "aldrei" flies off up-right, tumbling
  const inK = ease(f, strok, strok + 8), scrub = f >= strok + 6 && f < aldrei ? Math.sin((f - strok) * 0.9) : 0;
  const off = interpolate(f, [aldrei, aldrei + 14], [0, 1], { ...cl, easing: Easing.in(Easing.quad) });
  const ex = C[0] + 60 + 520 * (1 - inK) + 90 * scrub + 700 * off, ey = C[1] - 60 - 300 * (1 - inK) + 20 * Math.abs(scrub) - 900 * off;
  const squash = f >= aldrei - 2 && f < aldrei + 4 ? 1.12 : 1;
  // crumbs fly where the eraser scrubbed
  const crumbs: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const t0 = strok + 8 + i * 1.6;
    if (f < t0) continue;
    const u = (f - t0) / 22;
    if (u > 1) continue;
    const ang = -0.4 + ((i * 1.7) % 3.6), d = 80 + 260 * u;
    crumbs.push(<rect key={i} x={C[0] + 40 + Math.cos(ang) * d} y={C[1] - 80 + Math.sin(ang) * d + 200 * u * u} width={18} height={12} rx={4} fill="#f29bb0" stroke={INK} strokeWidth={4} opacity={1 - u} />);
  }
  const shine = f >= aldrei ? 1 + 0.18 * Math.sin(Math.PI * lin(f, aldrei, aldrei + 12)) : 1;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <GlowDefs />
        <g transform={`translate(${C[0]} ${C[1]}) scale(${k * shine})`}><Star r={r} f={f} /></g>
        {crumbs}
        {inK > 0 && off < 1 && <g transform={`translate(${ex} ${ey}) rotate(${-25 + 20 * scrub + 400 * off}) scale(${squash} ${2 - squash})`}><Eraser /></g>}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- row 17: it changes its form ----------------
/** the forms in turn: the star, a bolt, an arrow, a heat wave */
const FORMS = ["star", "bolt", "arrow", "wave"] as const;
const Form: React.FC<{ kind: (typeof FORMS)[number]; r: number; f: number }> = ({ kind, r, f }) => {
  if (kind === "star") return <Star r={r} f={f} />;
  if (kind === "wave") return <g><circle r={r * 1.2} fill={ORANGE} opacity={0.18} /><HeatWave x={0} y={r * 0.9} h={r * 1.8} ph={f * 0.03} /></g>;
  const d = kind === "bolt" ? boltPath(r) : arrowPath(r);
  return (
    <g>
      <Glow r={r * 0.8} f={f} k={kind === "bolt" ? 1 : 0.6} />
      <path d={d} fill={INK} transform="translate(10 14)" />
      <path d={d} fill={kind === "bolt" ? YEL : "#7fd36b"} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
    </g>
  );
};
export const BoardForm: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("form").a, sk = cue("form-skiptir").a, fm = cue("form-form").a, end = cue("form").b;
  const k = pop(f, a, 6);
  // the morph: star -> bolt on "skiptir", -> arrow halfway to "form", -> heat wave on "form"
  const marks = [a, sk, Math.round((sk + fm) / 2), fm];
  let i = 0; while (i + 1 < marks.length && f >= marks[i + 1]) i++;
  const into = i ? ease(f, marks[i], marks[i] + 7) : 1, prev = FORMS[Math.max(0, i - 1)];
  // each form, as the next one takes the middle, flies out to its place round it (the star to the top left on
  // "skiptir", the bolt to the top right, the arrow below on "form"), so the board fills as the forms pile up; the heat
  // wave settles a little smaller in the middle at the end
  const ring = ease(f, fm + 6, fm + 16), r = 300 * (1 - 0.2 * ring);
  const spots: [number, number][] = [[-330, -420], [330, -420], [0, 500]];
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <GlowDefs />
        {FORMS.slice(0, i).map((kd, j) => {
          const t = ease(f, marks[j + 1], marks[j + 1] + 8), out = 1 - lin(f, end - 4, end);
          return <g key={kd} transform={`translate(${C[0] + spots[j][0] * t} ${C[1] + spots[j][1] * t}) scale(${2 - 1.35 * t}) rotate(${-25 * Math.sin(Math.PI * t)})`} opacity={out}><Form kind={kd} r={150} f={f} /></g>;
        })}
        <g transform={`translate(${C[0]} ${C[1]}) scale(${i ? into : k}) rotate(${i ? -90 * (1 - into) : 0})`}><Form kind={FORMS[i]} r={r} f={f} /></g>
      </svg>
    </AbsoluteFill>
  );
};
