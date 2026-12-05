// Kafli 3's likeness board (rows 23-24), in the pilot's board style (plum ink, flat fills, popped in on their cues).
// Content stays inside y 300-1560 (the captions sit at 1610).
//   row 23  split in two: Sóley under her duvet on the left, the Earth in its layer on the right (the layer in her
//           duvet's cover); arrows between them on "þú" and "sængin" with ÞÚ = JÖRÐIN and SÆNGIN = LOFTTEGUNDIRNAR; on
//           "meira" a second duvet drops onto both, + KOLTVÍOXÍÐ on its word; the Earth's layer pulses on
//           "lofttegundirnar"
//   row 24  her half slides away and the Earth comes to the middle, wrapped; on "enga" the layers are yanked off it like
//           a blanket, and it sits bare through the second of silence (rows 25-26 pick it up from there)
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { INK, YEL, cl, ease, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, PenPic, pop } from "../../../shared/overlays/board";
import { drawSoley } from "../../../shared/cast/recurring";
import { cue } from "../cues";
import { Earth, Stars } from "./earth";

/** the strings this board writes (the glyph check) */
export const LABELS = ["ÞÚ = JÖRÐIN", "SÆNGIN = LOFTTEGUNDIRNAR", "+ KOLTVÍOXÍÐ"];

/** the duvet covers, as in her room (shared/sets/herbergi-paint.ts): hers coral with cream dots and yellow stars, the
 *  spare mustard */
const COVERS = [{ base: "#d9776a", dot: "#f6e6d2", star: "#f3d27a" }, { base: "#e2b448", dot: "#f4ead2", star: "#f4ead2" }];
/** a five-point star of radius r at (x, y) (her cover's motif) */
const star = (x: number, y: number, r: number) => Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, R = k % 2 ? r * 0.42 : r; return `${k ? "L" : "M"} ${(x + Math.cos(a) * R).toFixed(1)} ${(y + Math.sin(a) * R).toFixed(1)}`; }).join(" ") + " Z";
/** where the Earth sits once it has the board to itself (row 24, and rows 25-26 start from it) */
export const EARTH_SOLO = { x: 540, y: 900, r: 228 };
/** the two halves of row 23: her panel on the left, the Earth's on the right, an arrow's width apart */
const PL = { x: 30, y: 330, w: 450, h: 670 }, PR = { x: 600, y: 330, w: 450, h: 670 };

/** a duvet ring round a centre: a quilted band from r0 to r1 in cover v, stitched every 30 degrees */
const QuiltRing: React.FC<{ r0: number; r1: number; v: number }> = ({ r0, r1, v }) => {
  const { base, dot, star: st } = COVERS[v], rm = (r0 + r1) / 2;
  return (
    <g>
      <circle r={rm} fill="none" stroke={INK} strokeWidth={r1 - r0 + 12} />
      <circle r={rm} fill="none" stroke={base} strokeWidth={r1 - r0} />
      {Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.cos(t) * (r0 + 4)} y1={Math.sin(t) * (r0 + 4)} x2={Math.cos(t) * (r1 - 4)} y2={Math.sin(t) * (r1 - 4)} stroke={INK} strokeWidth={3} opacity={0.45} />; })}
      {Array.from({ length: 24 }, (_, i) => { const t = ((i + 0.5) / 24) * Math.PI * 2, x = Math.cos(t) * rm, y = Math.sin(t) * rm; return i % 2 ? <path key={i} d={star(x, y, (r1 - r0) * 0.22)} fill={st} /> : <circle key={i} cx={x} cy={y} r={(r1 - r0) * 0.12} fill={dot} />; })}
    </g>
  );
};
/** a duvet over someone sitting (local: her chin at 0, 0; w wide at the foot, h down): a soft bell in cover v */
const DuvetBell: React.FC<{ w: number; h: number; v: number }> = ({ w, h, v }) => {
  const { base, dot, star: st } = COVERS[v], d = `M ${-w * 0.2} 0 Q 0 -22 ${w * 0.2} 0 Q ${w * 0.46} ${h * 0.25} ${w * 0.5} ${h} L ${-w * 0.5} ${h} Q ${-w * 0.46} ${h * 0.25} ${-w * 0.2} 0 Z`;
  return (
    <g>
      <path d={d} fill={base} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {Array.from({ length: 14 }, (_, i) => { const y = h * (0.2 + 0.75 * ((i * 0.37) % 1)), x = (((i * 0.61) % 1) - 0.5) * w * (0.35 + 0.55 * (y / h)); return i % 2 ? <path key={i} d={star(x, y, 13)} fill={st} /> : <circle key={i} cx={x} cy={y} r={7} fill={dot} />; })}
      <path d={`M ${-w * 0.3} ${h * 0.45} Q 0 ${h * 0.4} ${w * 0.3} ${h * 0.45}`} fill="none" stroke={INK} strokeWidth={4} opacity={0.4} />
    </g>
  );
};

export const BoardLiking: React.FC<{ f: number }> = ({ f }) => {
  const c = (id: string) => cue(id).a;
  const a = c("liking"), thu = c("liking-thu"), loft = c("liking-loft"), saeng = c("liking-saeng"), meira = c("liking-meira"), co2 = c("liking-co2"), spa = c("spa"), pull = c("liking-pull");
  const k = pop(f, a, 8), kr = pop(f, a + 5, 8);
  // row 24: her half and the tags go; the Earth comes to the middle and grows
  const solo = interpolate(f, [spa, spa + 14], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const E0 = { x: PR.x + PR.w / 2, y: PR.y + PR.h / 2 };
  const ex = E0.x + (EARTH_SOLO.x - E0.x) * solo, ey = E0.y + (EARTH_SOLO.y - E0.y) * solo, es = 1 + (EARTH_SOLO.r / 120 - 1) * solo;
  // the second duvet drops on "meira"; on "enga" both are yanked off to the right
  const drop = ease(f, meira, meira + 10), yank = interpolate(f, [pull, pull + 16], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  const leftX = -560 * solo;
  // the layer pulses as "lofttegundirnar" is said
  const bump = 1 + 0.07 * Math.sin(Math.PI * lin(f, loft, loft + 10));
  const chin = PL.y + 268, mid = PL.x + PL.w / 2;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* the panels */}
        <g transform={`translate(${leftX} 0)`} opacity={1 - solo}>
          <rect x={PL.x} y={PL.y} width={PL.w} height={PL.h} rx={30} fill="#f3e3c8" stroke={INK} strokeWidth={12} />
          <rect x={PL.x + 6} y={PL.y + PL.h * 0.62} width={PL.w - 12} height={PL.h * 0.38 - 6} fill="#e6d2b0" />
        </g>
        <g opacity={kr * (1 - solo)}><rect x={PR.x} y={PR.y} width={PR.w} height={PR.h} rx={30} fill="#0d1430" stroke={INK} strokeWidth={12} /></g>
        <g opacity={kr}><clipPath id="k3space"><rect x={(PR.x + 6) * (1 - solo)} y={(PR.y + 6) * (1 - solo)} width={PR.w - 12 + (1080 - PR.w + 12) * solo} height={PR.h - 12 + (1920 - PR.h + 12) * solo} rx={26} /></clipPath>
          <g clipPath="url(#k3space)"><Stars n={40} f={f} /></g></g>
      </svg>
      {/* Sóley's head and shoulders over her panel, under the duvets */}
      <div style={{ position: "absolute", left: PL.x + leftX, top: PL.y, width: PL.w, height: PL.h, borderRadius: 30, overflow: "hidden", opacity: Math.min(1, k * 1.5) * (1 - solo) }}>
        <PenPic w={PL.w} h={PL.h} k={1.15} dep="soley-saeng" style={{ position: "absolute", left: 0, top: 0 }}
          draw={(p) => { p.g.translate(-105, -330); drawSoley(p, "smile_closed", { headTilt: 6, lookY: 0, light: -2.1 }); }} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <defs><clipPath id="k3left"><rect x={PL.x + 6} y={PL.y + 6} width={PL.w - 12} height={PL.h - 12} rx={26} /></clipPath></defs>
        <g transform={`translate(${leftX} 0)`} opacity={1 - solo}>
          <g clipPath="url(#k3left)">
            <g transform={`translate(${mid} ${chin})`}><DuvetBell w={PL.w} h={PL.y + PL.h - chin} v={0} /></g>
            {drop > 0 && <g transform={`translate(${mid} ${chin + 26 - 520 * (1 - drop)})`}><DuvetBell w={PL.w + 50} h={PL.y + PL.h - chin - 26} v={1} /></g>}
          </g>
          <rect x={PL.x} y={PL.y} width={PL.w} height={PL.h} rx={30} fill="none" stroke={INK} strokeWidth={12} />
        </g>
        {/* the Earth in its layer (her duvet's cover), the second layer dropping on with hers */}
        <g transform={`translate(${ex} ${ey}) scale(${es * kr})`}>
          <g transform={`translate(${900 * yank} ${-160 * yank}) rotate(${35 * yank}) scale(${bump})`} opacity={1 - lin(f, pull + 10, pull + 16)}>
            {drop > 0 && <g transform={`scale(${1 + 0.5 * (1 - drop)})`} opacity={drop}><QuiltRing r0={176} r1={204} v={1} /></g>}
            <QuiltRing r0={140} r1={172} v={0} />
          </g>
          <Earth cx={0} cy={0} r={120} id="liking" />
        </g>
        {/* the arrows between the halves: her to the Earth, her duvet to its layer */}
        <g opacity={1 - solo}>
          <Arrow f={f} a={thu} x0={PL.x + PL.w + 8} y0={PL.y + 170} x1={PR.x - 8} y1={PL.y + 170} w={28} />
          <Arrow f={f} a={saeng} x0={PL.x + PL.w + 8} y0={PL.y + 470} x1={PR.x - 8} y1={PL.y + 470} w={28} />
        </g>
      </svg>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - solo }}>
        <Tag f={f} a={thu + 2} x={540} y={1115} text="ÞÚ = JÖRÐIN" size={72} />
        <Tag f={f} a={saeng + 2} x={540} y={1255} text="SÆNGIN = LOFTTEGUNDIRNAR" size={50} />
        <Tag f={f} a={co2} x={540} y={1405} text="+ KOLTVÍOXÍÐ" size={72} bg={YEL} rot={-3} />
      </div>
      {/* a soft cold flash on the bare Earth as the layers come off */}
      <div style={{ position: "absolute", left: EARTH_SOLO.x - 300, top: EARTH_SOLO.y - 300, width: 600, height: 600, borderRadius: 999,
        background: "radial-gradient(rgba(200,230,255,0.35), rgba(200,230,255,0))", opacity: lin(f, pull + 12, pull + 20) }} />
    </AbsoluteFill>
  );
};
