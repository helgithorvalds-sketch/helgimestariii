// Kafli 1's hospital boards (rows 15-17), in the pilot's board style: Kári comes off his bike (the skid, the bike on
// its side) and stands with his arm in a sling; the hospital: the x-ray of the broken arm, then the cast; the bill,
// its biggest part struck out and paid by SKATTPENINGAR. Content inside y 400-1560, captions at 1610.
//   BoardHjol         (row 15)  the fall and the sling
//   BoardSjukrahus    (row 16)  the hospital, the x-ray, the cast
//   BoardKostnadur    (row 17)  the bill: most of it paid from the shared tax money
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, PenPic, pop } from "../../../shared/overlays/board";
import { drawKari } from "../../../shared/cast/recurring";
import { cue } from "../cues";
import { Hospital, RED, GREEN, PAPER } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["SJÚKRAHÚS", "MYNDATAKA", "MEÐFERÐ", "KOSTNAÐUR", "SKATTPENINGAR", "ÞÚ"];
const SLING = "#e9e4f2";

/** a bike (about 360 x 220): two wheels, the red frame, the bars and the saddle */
const Bike: React.FC<{ spin: number }> = ({ spin }) => (
  <g>
    {[-120, 120].map((x) => <g key={x} transform={`translate(${x} 40) rotate(${spin})`}>
      <circle r={78} fill="none" stroke={INK} strokeWidth={16} /><circle r={78} fill="none" stroke="#3a3f4c" strokeWidth={7} />
      {[0, 60, 120].map((a) => <path key={a} d={`M ${-70 * Math.cos((a * Math.PI) / 180)} ${-70 * Math.sin((a * Math.PI) / 180)} L ${70 * Math.cos((a * Math.PI) / 180)} ${70 * Math.sin((a * Math.PI) / 180)}`} stroke="#9a96a0" strokeWidth={4} />)}
      <circle r={10} fill={INK} />
    </g>)}
    <path d="M -120 40 L -40 -40 L 70 -40 L 120 40 M -40 -40 L 10 40 L 70 -40 M 10 40 L -120 40" fill="none" stroke={INK} strokeWidth={18} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M -120 40 L -40 -40 L 70 -40 L 120 40 M -40 -40 L 10 40 L 70 -40 M 10 40 L -120 40" fill="none" stroke={RED} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M -46 -50 L -34 -76" stroke={INK} strokeWidth={10} strokeLinecap="round" /><rect x={-70} y={-90} width={56} height={18} rx={9} fill="#3a3f4c" stroke={INK} strokeWidth={6} />
    <path d="M 70 -40 L 84 -92 L 112 -96" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
/** Kári with his arm in a sling (a Pen picture, `k` its scale, `expr` his face) */
const KariSling: React.FC<{ x: number; y: number; k: number; expr: "pained" | "relief" | "curious"; a: number; f: number }> = ({ x, y, k, expr, a, f }) => {
  const kk = pop(f, a, 9);
  if (kk <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - 300 * k, top: y - 975 * k, transform: `scale(${kk})`, transformOrigin: "50% 100%" }}>
      <PenPic w={Math.round(600 * k)} h={Math.round(1000 * k)} k={k} dep={`sling${expr}`} draw={(p) => {
        drawKari(p, expr, { headTilt: -6, look: 0.2, reach: [{ side: -1, to: [262, 640] }] });
        // the sling: a pale band under the forearm, its strap round the neck
        p.stroke([[246, 646], [300, 482], [358, 640]], 22, INK); p.stroke([[246, 646], [300, 482], [358, 640]], 14, SLING);
        p.poly([[236, 612], [372, 606], [356, 684], [248, 690]], SLING, 9);
        p.stroke([[262, 636], [342, 632]], 5, "#c9c2d8"); p.dot(300, 482, 12, INK); p.dot(300, 482, 7, SLING);
      }} />
    </div>
  );
};

// ---------------- row 15: off the bike ----------------
export const BoardHjol: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("hjol").a, fall = cue("hjol-dettur").a, arm = cue("hjol-fatli").a;
  const k = pop(f, a, 8);
  // the bike rides in from the left, skids on "dettir" and falls on its side
  const ride = interpolate(f, [a, fall], [0, 1], cl), tip = interpolate(f, [fall, fall + 14], [0, 1], { ...cl, easing: Easing.in(Easing.quad) });
  const bx = -320 + 640 * ride + 100 * interpolate(f, [fall, fall + 14], [0, 1], { ...cl, easing: Easing.out(Easing.quad) });
  const skid = lin(f, fall, fall + 12), aside = interpolate(f, [arm - 6, arm + 10], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      {/* the ride and the fall, drawn 1.35x about the ground's middle so they fill the frame */}
      <div style={{ position: "absolute", inset: 0, transform: "scale(1.35)", transformOrigin: "540px 1380px" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}><g transform="translate(0 200)">
        <path d="M -20 1180 L 1100 1180" stroke="#2c3f75" strokeWidth={14} />
        {skid > 0 && [0, 1].map((i) => <path key={i} d={`M ${bx - 330 * skid} ${1172 - i * 14} L ${bx - 40} ${1172 - i * 14}`} stroke="#0b1026" strokeWidth={8} strokeLinecap="round" />)}
        {skid > 0 && [0, 1, 2].map((i) => { const t = lin(f, fall + i * 3, fall + 20 + i * 3); return <circle key={i} cx={bx - 60 - 70 * t - i * 30} cy={1150 - 50 * t} r={22 + 20 * t} fill="#9aa3c0" opacity={0.6 * (1 - t)} />; })}
        <g opacity={1 - 0.45 * aside} transform={`translate(${bx - 70 * aside} ${1005 + 40 * aside}) scale(${1.45 - 0.35 * aside}) rotate(${30 * tip}, 120, 118)`}><Bike spin={f * 14 * (1 - tip)} /></g>
        {tip >= 1 && [0, 1, 2, 3].map((i) => { const t = lin(f, fall + 14, fall + 26); return <path key={i} d={`M ${bx + 40 + 50 * Math.cos(i * 1.6)} ${1080 + 50 * Math.sin(i * 1.6)} l ${30 * Math.cos(i * 1.6) * t} ${30 * Math.sin(i * 1.6) * t}`} stroke={YEL} strokeWidth={10} strokeLinecap="round" opacity={1 - lin(f, fall + 30, fall + 40)} />; })}
      </g></svg>
      {/* Kári rides the bike in, sitting on its saddle; on "dettir" he flies off over the bars, turning, and lands
          ahead of it; on "handlegginn" he stands up with his arm in the sling */}
      {f < arm && (() => {
        const t = lin(f, fall, fall + 26), RK = 0.62;
        const seatX = bx - 25, seatY = 1288;
        const x = seatX + 190 * t, y = seatY - 230 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + 70 * t, rot = 84 * t;
        const mode = t > 0 ? "fall" : "sit", ex = t > 0 ? "shock" : "grin";
        return <div style={{ position: "absolute", left: x - 300 * RK, top: y - 900 * RK, width: 600 * RK, height: 1000 * RK, opacity: Math.min(1, k * 1.5),
          transform: `rotate(${rot}deg)`, transformOrigin: "50% 90%" }}>
          <PenPic w={Math.round(600 * RK)} h={Math.round(1000 * RK)} k={RK} dep={`ride${mode}${ex}`} draw={(p) => drawKari(p, ex, { mode, look: 0.3 })} />
        </div>;
      })()}
      </div>
      <KariSling x={690} y={1396} k={1.12} expr="pained" a={arm} f={f} />
    </AbsoluteFill>
  );
};

// ---------------- row 16: at the hospital ----------------
/** the x-ray (local 360 x 440): the forearm's two bones on blue-black, a crack across one */
const Xray: React.FC<{ crack: number }> = ({ crack }) => (
  <g>
    <rect x={0} y={0} width={360} height={440} rx={22} fill="#10213f" stroke={INK} strokeWidth={12} />
    <rect x={14} y={14} width={332} height={412} rx={14} fill="#1b3560" />
    <path d="M 120 60 Q 150 220 140 400 M 220 60 Q 210 230 234 400" stroke="#e8f2ff" strokeWidth={30} strokeLinecap="round" fill="none" opacity={0.92} />
    <path d="M 120 60 Q 150 220 140 400 M 220 60 Q 210 230 234 400" stroke="#9fc4ec" strokeWidth={10} strokeLinecap="round" fill="none" />
    {[[112, 52], [228, 52], [134, 410], [240, 410]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={30} ry={20} fill="#e8f2ff" />)}
    {crack > 0 && <path d={`M ${118} 236 L 140 222 L 152 240 L ${118 + 60 * crack} 226`} stroke={RED} strokeWidth={9} fill="none" strokeLinejoin="round" />}
  </g>
);
/** the cast: a white plaster sleeve on the forearm (local about 320 x 140) */
const Cast: React.FC = () => (
  <g>
    <path d="M -150 -30 L 120 -46 Q 168 -46 168 0 Q 168 46 120 46 L -150 30 Z" fill="#f5c9a0" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -110 -34 L 90 -46 L 96 46 L -110 34 Z" fill="#f4f6fa" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {[-70, -30, 10, 50].map((x) => <path key={x} d={`M ${x} -40 L ${x + 6} 40`} stroke="#c9ccd2" strokeWidth={6} />)}
    <path d="M -40 -6 Q -20 -22 0 -6 Q 20 10 40 -6" stroke={RED} strokeWidth={6} fill="none" />
  </g>
);
export const BoardSjukrahus: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("hjol-sjukrahus").a, x = cue("hjol-rontgen").a, g = cue("hjol-gifs").a;
  const k = pop(f, a, 8), kx = pop(f, x, 8), kg = pop(f, g, 8);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(540 ${600}) scale(${1.9 * k})`}><Hospital /></g>
        {kx > 0 && <g transform={`translate(${90 + 180 * (1 - kx)} ${920}) scale(${kx})`}><Xray crack={lin(f, x + 8, x + 20)} /></g>}
        {kg > 0 && <g transform={`translate(800 ${1130}) rotate(-12) scale(${1.4 * kg})`}><Cast /></g>}
        {kg > 0 && <Arrow f={f} a={g + 4} x0={475} y0={1130} x1={575} y1={1130} w={22} />}
      </svg>
      <Tag f={f} a={a + 4} x={540} y={840} text="SJÚKRAHÚS" size={52} />
      <Tag f={f} a={x + 6} x={270} y={1420} text="MYNDATAKA" size={46} />
      <Tag f={f} a={g + 6} x={800} y={1330} text="MEÐFERÐ" size={46} />
    </AbsoluteFill>
  );
};

// ---------------- row 17: who pays the bill ----------------
export const BoardKostnadur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("hjol-reikningur").a, st = cue("hjol-strik").a, sk = cue("hjol-skattpeningar").a, a0 = cue("hjol-reikningur").a - 30;
  const k = pop(f, Math.min(a, a0 + 30), 8);
  // the bill's cost as one tall bar of stacked bills; from "stórum" most of it turns green (paid from the shared pot)
  const H = 620, part = 0.85, cut = interpolate(f, [st, st + 18], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const y0 = 560, x0 = 300, w = 480;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(0 ${50 * (1 - k)})`}>
          <path d={`M ${x0 - 40} ${y0 - 60} L ${x0 + w + 40} ${y0 - 60} L ${x0 + w + 40} ${y0 + H + 40} L ${x0 - 40} ${y0 + H + 40} Z`} fill={PAPER} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
          {/* the cost: the bar, its paid part growing green from the top */}
          <rect x={x0} y={y0} width={w} height={H} rx={10} fill="#f3c6bf" stroke={INK} strokeWidth={8} />
          {cut > 0 && <rect x={x0} y={y0} width={w} height={H * part * cut} rx={10} fill={GREEN} stroke={INK} strokeWidth={8} />}
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${x0 + 30} ${y0 + 34 + i * 66} L ${x0 + w - 30 - (i % 3) * 60} ${y0 + 34 + i * 66}`} stroke={i < 8 * cut ? "#1f6a38" : "#d79a90"} strokeWidth={10} strokeLinecap="round" />)}
          {/* the strike over the paid part */}
          {cut > 0.2 && <path d={`M ${x0 - 20} ${y0 + 20} L ${x0 - 20 + (w + 40) * lin(f, st + 6, st + 20)} ${y0 + H * part - 20}`} stroke={RED} strokeWidth={16} strokeLinecap="round" />}
        </g>
      </svg>
      <Tag f={f} a={a} x={540} y={470} text="KOSTNAÐUR" size={56} />
      <Tag f={f} a={sk} x={540} y={y0 + (H * part) / 2} text="SKATTPENINGAR" size={60} bg={YEL} rot={-4} />
      <Tag f={f} a={st + 22} x={540} y={y0 + H * part + (H * (1 - part)) / 2} text="ÞÚ" size={44} />
    </AbsoluteFill>
  );
};
