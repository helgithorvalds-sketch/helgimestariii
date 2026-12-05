// Kafli 3's freezer boards (rows 25-26), in the pilot's board style (plum ink, flat fills, popped in on their cues).
// Content stays inside y 300-1560 (the burst and the slam own the top, the captions sit at 1610).
//   BoardKista (row 25)  the bare Earth from row 24 ices over at once on "hún", and on "frystikista" it squashes into a
//                        chest with a lid (the burst is the overlay's, above it; Kári shivers in his inset)
//   BoardFrost (row 26)  the chest slides right and a thermometer stands up beside it: from today's +15 °C (the Earth's
//                        average with its duvet) it plunges on "átján" and lands on −18 on "frost", its readout an
//                        odometer; on "meðaltali" the chest's lid opens on the same cold, −18 °C on its panel
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, cl, ease, lin } from "../../../shared/overlays/util";
import { BOARD_BG, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Earth, RED, ICE } from "./earth";
import { Odometer } from "./odometer";
import { EARTH_SOLO } from "./saeng";

/** the strings these boards write (the glyph check) */
export const LABELS = ["−18 °C", "°C", "−0123456789"];

/** the Earth's average with its duvet, where the thermometer starts (row 26) */
export const TODAY = 15;
/** the thermometer at frame f (°C): today's +15 until "átján", down to −18 on "frost" (a plunge: slow, fast, then
 *  settling), −18 after */
export const tempAt = (f: number): number => {
  const a = cue("frost").a, b = cue("slam-18").a;
  if (f <= a) return TODAY;
  if (f >= b) return -18;
  return interpolate(f, [a, b], [TODAY, -18], { ...cl, easing: Easing.inOut(Easing.cubic) });
};

const FROST_BLUE = "#bfe3f5", STEEL = "#f1f5f8";
/** a chest freezer (local: centre of its front at 0, 0; w x h body): white body, a lid hinged at the back that opens by
 *  `open` (0..1), a blue cold inside, a little panel showing the temperature */
const Chest: React.FC<{ w: number; h: number; open: number; f: number; panel?: boolean }> = ({ w, h, open, f, panel }) => {
  const lidH = h * 0.24, top = -h / 2, lift = open * lidH * 2.6;
  return (
    <g>
      {/* the inside, seen as the lid lifts: blue cold and ice, with mist rising */}
      {open > 0 && <g>
        <path d={`M ${-w / 2 + 10} ${top} L ${-w / 2 + 40} ${top - lift * 0.55} L ${w / 2 - 40} ${top - lift * 0.55} L ${w / 2 - 10} ${top} Z`} fill="#7fc3e6" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {[0, 1, 2, 3].map((i) => { const t = ((f * 0.9 + i * 17) % 60) / 60; return <circle key={i} cx={-w * 0.3 + i * w * 0.2 + 12 * Math.sin(t * 6 + i)} cy={top - lift * 0.4 - 160 * t} r={26 + 30 * t} fill="#eef8ff" opacity={0.75 * (1 - t) * open} />; })}
      </g>}
      {/* the body */}
      <rect x={-w / 2} y={top} width={w} height={h} rx={26} fill={STEEL} stroke={INK} strokeWidth={10} />
      <rect x={-w / 2 + 18} y={top + 18} width={w - 36} height={h * 0.1} rx={8} fill={FROST_BLUE} opacity={0.5} />
      {/* a snowflake badge on its front */}
      <g transform={`translate(${-w * 0.24} ${h * 0.1})`}>
        <circle r={h * 0.17} fill="#3aa0d8" stroke={INK} strokeWidth={7} />
        {[0, 60, 120].map((d) => <g key={d} transform={`rotate(${d})`}><line x1={0} y1={-h * 0.11} x2={0} y2={h * 0.11} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${-h * 0.035} ${-h * 0.085} L 0 ${-h * 0.055} L ${h * 0.035} ${-h * 0.085}`} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" /></g>)}
      </g>
      {/* frost along its foot */}
      <path d={`M ${-w / 2 + 8} ${h / 2 - 8} ${Array.from({ length: 8 }, (_, i) => `q ${(w - 16) / 16} ${-18 - 8 * (i % 2)} ${(w - 16) / 8} 0`).join(" ")} Z`} fill={ICE} stroke={INK} strokeWidth={5} opacity={0.9} />
      {panel && <g transform={`translate(${w * 0.22} ${h * 0.12})`}>
        <rect x={-92} y={-44} width={184} height={88} rx={14} fill="#1d2b57" stroke={INK} strokeWidth={7} />
        <text x={0} y={22} fontFamily={DISPLAY} fontWeight={800} fontSize={54} textAnchor="middle" fill="#8fe0ff">−18 °C</text>
      </g>}
      {/* the lid, hinged at the back: lifting, it tips up and shows its underside */}
      <g transform={`translate(0 ${top - lift})`}>
        <rect x={-w / 2 - 12} y={-lidH * (1 - 0.6 * open)} width={w + 24} height={lidH * (1 - 0.6 * open)} rx={20} fill={open > 0.3 ? "#c4d2df" : "#ffffff"} stroke={INK} strokeWidth={10} />
        <rect x={-w / 2 + 6} y={-lidH * (1 - 0.6 * open) * 0.3} width={w - 12} height={6} rx={3} fill="#c9d6e2" opacity={1 - open} />
        <rect x={-60} y={-lidH * (1 - 0.6 * open) * 0.62} width={120} height={22} rx={11} fill="#8d97a6" stroke={INK} strokeWidth={6} />
      </g>
    </g>
  );
};

export const BoardKista: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("kista").a, kista = cue("burst-frysti").a;
  const ice = ease(f, a, a + 8, Easing.out(Easing.cubic));
  // on "frystikista": the Earth squashes out and the chest pops up in its place
  const morph = interpolate(f, [kista - 2, kista + 8], [0, 1], cl), chest = pop(f, kista + 2, 9);
  const E = EARTH_SOLO;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {morph < 1 && <g transform={`translate(${E.x} ${E.y}) scale(${1 + 0.25 * morph} ${1 - 0.55 * morph}) translate(${-E.x} ${-E.y})`} opacity={1 - morph}>
          <Earth cx={E.x} cy={E.y} r={E.r} ice={ice} id="kista" />
          {/* the cold flashing over it */}
          <circle cx={E.x} cy={E.y} r={E.r + 30 * (1 - ice)} fill="none" stroke="#eef8ff" strokeWidth={14 * (1 - ice)} opacity={1 - ice} />
        </g>}
        {chest > 0 && <g transform={`translate(${E.x} ${E.y + 40}) scale(${chest})`}><Chest w={560} h={330} open={0} f={f} /></g>}
        {/* a puff of cold where it turns */}
        {f >= kista && f < kista + 16 && [0, 1, 2, 3, 4, 5].map((i) => { const t = (f - kista) / 16, ang = (i / 6) * Math.PI * 2 + 0.4; return <circle key={i} cx={E.x + Math.cos(ang) * (200 + 160 * t)} cy={E.y + 40 + Math.sin(ang) * (120 + 100 * t)} r={40 * (1 - t) + 10} fill="#eef8ff" opacity={1 - t} />; })}
      </svg>
    </AbsoluteFill>
  );
};

/** the thermometer (local: the bulb's centre at 0, 0; the tube up to y = -L): a red column to temperature t on a scale
 *  +20 at the top to -30 at the bottom */
const Thermometer: React.FC<{ t: number; L: number }> = ({ t, L }) => {
  const y = (v: number) => -110 - ((v + 30) / 50) * (L - 150);
  return (
    <g>
      <rect x={-56} y={-L} width={112} height={L} rx={56} fill="#ffffff" stroke={INK} strokeWidth={12} />
      {Array.from({ length: 11 }, (_, i) => { const v = 20 - i * 5; return <line key={v} x1={56} y1={y(v)} x2={v === 0 ? 110 : 86} y2={y(v)} stroke="#ffffff" strokeWidth={v === 0 ? 10 : 6} strokeLinecap="round" />; })}
      <text x={124} y={y(0) + 20} fontFamily={DISPLAY} fontWeight={800} fontSize={58} fill="#ffffff" stroke={INK} strokeWidth={7} paintOrder="stroke fill">0</text>
      <rect x={-26} y={y(t)} width={52} height={-y(t) - 20} rx={18} fill={t < 0 ? "#3aa0d8" : RED} />
      <circle r={92} fill={t < 0 ? "#3aa0d8" : RED} stroke={INK} strokeWidth={12} />
      <circle cx={-24} cy={-24} r={20} fill="#ffffff" opacity={0.45} />
    </g>
  );
};

export const BoardFrost: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("frost").a, landed = cue("slam-18").a, open = cue("frost-kista").a;
  const t = tempAt(f), k = pop(f, a, 8);
  const slide = interpolate(f, [a, a + 12], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const E = EARTH_SOLO, cx = E.x + (775 - E.x) * slide, cy = E.y + 40 + (1120 - E.y - 40) * slide, sc = 1 - 0.15 * slide;
  const lid = ease(f, open, open + 12, Easing.out(Easing.back(1.4)));
  const bump = 1 + 0.1 * Math.sin(Math.PI * lin(f, landed, landed + 8));
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${cx} ${cy}) scale(${sc})`}><Chest w={560} h={330} open={lid} f={f} panel={f >= open} /></g>
        <g transform={`translate(240 ${1250 + 300 * (1 - k)}) scale(${k})`} opacity={Math.min(1, k * 1.5)}>
          <Thermometer t={t} L={760} />
          {/* its readout: a sign window and two odometer places, °C */}
          <g transform={`translate(0 205) scale(${bump})`}>
            <rect x={-200} y={-74} width={400} height={148} rx={26} fill="#253b74" stroke={INK} strokeWidth={10} />
            <Odometer v={t} n={2} cx={-46} cy={0} w={88} h={120} g={10} sign />
            <text x={110} y={34} fontFamily={DISPLAY} fontWeight={800} fontSize={78} fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke fill">°C</text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
