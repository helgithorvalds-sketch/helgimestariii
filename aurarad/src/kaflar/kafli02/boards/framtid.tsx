// Kafli 2's pension boards (rows 14-15), in the pilot's board style: a 4 % slice of the pay's stack slides into the
// piggy bank, an inset opens on Sóley at seventy on her sunny deck (`framtid`, drawn with the cast's own ink), and the
// bank floats off into her hands; then the bank, locked, with the monthly sum, and the arrow from it to the inset:
// savings for the future. Content inside y 420-1560 (the slams own the top, the captions sit at 1610).
//   BoardFramtid (row 14)  the slice, 4 %, the inset, the bank flying to old Sóley
//   BoardBaukur  (row 15)  the locked bank, the arrow to the inset, SPARNAÐUR
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, PenPic, pop } from "../../../shared/overlays/board";
import { bodyFront, type Outfit } from "../../../shared/look/toon";
import { SOLEY, SEEDS } from "../../../shared/cast/recurring";
import { cue } from "../cues";
import { Stack, Piggy } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["4 %", "SPARNAÐUR", "LÍFEYRISSJÓÐUR"];
/** Sóley at seventy: her braids gone silver, glasses, a sun hat's band; the same face seed */
export const SOLEY_GOMUL: Outfit = { ...SOLEY, hair: "#dcd8d2", braids: "#dcd8d2", glasses: "#6b4a3a", skin: "#f5d6bc", build: "adult", jacket: "#f4efe3", lopi: ["#3f8a5a", "#2f4470"] };

/** old Sóley's picture in the inset (w x h px, the cast's 600 x 1000 design scaled) */
const PW = 400, PH = 667;
/** the inset's border (px; the box is border-box, so its content is 2 * IB smaller) */
const IB = 12;
/** the inset (its frame from x0, y0, w x h): a summer sky, the sea, a sun deck's planks and rail, Sóley at seventy
 *  holding her hands out (`hold`: the bank is in them) */
const Inset: React.FC<{ x: number; y: number; w: number; h: number; k: number }> = ({ x, y, w, h, k }) => {
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", transform: `scale(${k})`, transformOrigin: "50% 50%",
      border: `12px solid ${INK}`, borderRadius: 40, overflow: "hidden", background: "linear-gradient(#8cc8ee 0%, #cfe9f7 52%, #3f86b8 52%, #2f6f9e 64%)", boxShadow: `0 12px 0 ${INK}` }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <circle cx={w - 90} cy={90} r={52} fill={YEL} stroke={INK} strokeWidth={6} />
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={0} y={h * 0.64 + i * 44} width={w} height={40} fill={i % 2 ? "#c9955c" : "#b98a56"} stroke={INK} strokeWidth={4} />)}
        <path d={`M 0 ${h * 0.6} L ${w} ${h * 0.6}`} stroke={INK} strokeWidth={12} />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${30 + i * (w / 6)} ${h * 0.6} L ${30 + i * (w / 6)} ${h * 0.66}`} stroke={INK} strokeWidth={10} />)}
        <path d={`M ${w * 0.12} ${h * 0.66} q 26 -70 0 -130 m 0 130 q -40 -40 -60 -40`} fill="none" stroke="#3f8a4f" strokeWidth={10} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: (w - 2 * IB - PW) / 2, top: h - 2 * IB - PH - 6 }}>
        <PenPic w={PW} h={PH} k={PW / 600} dep="gomul" draw={(p) => bodyFront(p, SOLEY_GOMUL, { mode: "stand", expr: "smile", seed: SEEDS.soley, look: 0, lookY: 0.3, headTilt: 5,
          reach: [{ side: -1, to: [230, 640] }, { side: 1, to: [370, 640] }] })} />
      </div>
    </div>
  );
};
/** where the bank sits in old Sóley's hands, in the frame */
const INSET = { x: 500, y: 440, w: 450, h: 760 };
const HANDS = { x: INSET.x + INSET.w / 2, y: INSET.y + IB + (INSET.h - 2 * IB - PH - 6) + (640 * PH) / 1000 };

// ---------------- row 14: into the bank, off to the future ----------------
export const BoardFramtid: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("framtid").a, pr = cue("framtid-4").a, fa = cue("framtid-sneid").a, sv = cue("framtid-svif").a, go = cue("framtid-gomul").a;
  const k = pop(f, a, 8);
  const SX = 230, BASE = 1480, H = 760, SL = 0.04 * H * 2.2; // the slice drawn a little thicker than its 4 % so it reads
  const slide = interpolate(f, [fa, fa + 22], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const kin = pop(f, sv, 12);
  const flyU = interpolate(f, [go, go + 30], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const PB = { x: 600, y: 1300 }, sliceX = SX + (PB.x - SX) * slide, sliceY = BASE - H - SL / 2 + (PB.y - 120 - (BASE - H - SL / 2)) * slide - 160 * Math.sin(Math.PI * slide);
  const bx = PB.x + (HANDS.x - PB.x) * flyU, by = PB.y + (HANDS.y - PB.y) * flyU - 120 * Math.sin(Math.PI * flyU), bs = 0.9 - 0.55 * flyU;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(${SX} ${BASE})`}><Stack w={240} h={H - (slide > 0 ? SL : 0)} /></g>
        {slide < 1 && <g transform={`translate(${sliceX} ${sliceY + SL / 2}) scale(${1 - 0.5 * slide})`}><Stack w={240} h={SL} col="#ffe07a" /></g>}
      </svg>
      <Inset {...INSET} k={kin} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(${bx} ${by}) scale(${bs})`}><Piggy /></g>
      </svg>
      {/* the 4 % rides on the slice and fades as it reaches the bank (it names the slice, not the stack) */}
      {slide < 0.7 && <div style={{ opacity: 1 - lin(slide, 0.4, 0.7) }}><Tag f={f} a={pr} x={sliceX} y={sliceY - SL / 2 - 70} text="4 %" size={60} bg={YEL} rot={-4} /></div>}
      {flyU <= 0 && <Tag f={f} a={a + 8} x={PB.x} y={PB.y + 170} text="LÍFEYRISSJÓÐUR" size={42} />}
    </AbsoluteFill>
  );
};

// ---------------- row 15: savings for the future ----------------
export const BoardBaukur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("baukur").a, ls = cue("baukur-las").a, sp = cue("baukur-sparnadur").a;
  const k = pop(f, a, 10), lock = pop(f, ls, 10);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <Inset {...INSET} k={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${HANDS.x} ${HANDS.y}) scale(0.35)`}><Piggy lock={1} /></g>
        <g transform={`translate(300 1290) scale(${1.35 * k})`}><Piggy lock={lock} /></g>
        <Arrow f={f} a={ls + 10} x0={330} y0={1110} x1={INSET.x + 40} y1={INSET.y + INSET.h - 260} w={24} />
      </svg>
      <Tag f={f} a={sp} x={300} y={1530} text="SPARNAÐUR" size={62} bg={YEL} rot={-3} />
      {f >= sp - 4 ? null : <Tag f={f} a={a + 8} x={300} y={1530} text="LÍFEYRISSJÓÐUR" size={46} />}
    </AbsoluteFill>
  );
};
