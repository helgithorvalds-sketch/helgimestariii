// Kafli 1's "no income tax at all" boards (rows 33-35), in the pilot's board style: a small tax column beside a big
// shield; 100.000 kr. of pay -> 31.490 kr. of tax -> the shield covers all of it; the meter filling up to its line at
// about 240.000 kr. a month. Content inside y 420-1560 (the slams own the top, the captions sit at 1610).
//   BoardSleppur (rows 33-34)  the small column and the big shield; 100.000 kr. -> 31.490 kr. -> covered
//   BoardMaelir  (row 35)      the meter up to ≈ 240.000 kr. / mán.
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Shield, Payslip, GREEN, NAVY_L, PAPER } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["TEKJUSKATTUR", "PERSÓNUAFSLÁTTUR", "100.000 kr.", "31.490 kr.", "≈ 240.000 kr. / mán.", "<", "ENGINN TEKJUSKATTUR"];
const TAX = "#d8584f", TAX_D = "#a83a33";

const Column: React.FC<{ x: number; base: number; w: number; h: number }> = ({ x, base, w, h }) => h <= 0 ? null : (
  <g>
    <rect x={x - w / 2} y={base - h} width={w} height={h} rx={10} fill={TAX} stroke={INK} strokeWidth={10} />
    {Array.from({ length: Math.max(0, Math.floor((h - 30) / 56)) }, (_, i) => <path key={i} d={`M ${x - w / 2 + 24} ${base - 34 - i * 56} L ${x + w / 2 - 24} ${base - 34 - i * 56}`} stroke={TAX_D} strokeWidth={8} strokeLinecap="round" />)}
  </g>
);

// ---------------- rows 33-34: the small tax and the big shield ----------------
export const BoardSleppur: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("sleppur").a, lg = cue("sleppur-laegri").a, h1 = cue("sleppur-100").a, sk = cue("sleppur-skattur").a, dk = cue("sleppur-dekka").a;
  const k = pop(f, a, 8);
  const BASE = 1420, CX = row === 33 ? 270 : 560, colH = 220;
  const kcol = row === 33 ? pop(f, a + 4, 9) : interpolate(f, [sk, sk + 14], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  // row 34: the shield slides over the column on "dekka" and covers it
  const cover = row === 34 ? interpolate(f, [dk - 4, dk + 16], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }) : 0;
  const shX = row === 33 ? 770 : 860 + (CX - 860) * cover, shY = row === 33 ? 1120 : 1160 + (BASE - colH / 2 - 10 - 1160) * cover;
  const shS = row === 33 ? 2.3 * pop(f, a + 10, 10) : 1.6;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <path d={`M 80 ${BASE} L 1000 ${BASE}`} stroke={NAVY_L} strokeWidth={12} strokeLinecap="round" />
        {/* row 34: the pay first, top left, and its arrow down to the tax */}
        {row === 34 && <g transform={`translate(200 ${700}) rotate(-6) scale(${1.05 * pop(f, h1, 9)})`}><Payslip /></g>}
        {row === 34 && <Arrow f={f} a={sk - 4} x0={250} y0={900} x1={CX - 150} y1={BASE - colH / 2} w={20} />}
        <g transform={`translate(${CX} ${BASE}) scale(1 ${kcol}) translate(${-CX} ${-BASE})`}><Column x={CX} base={BASE} w={240} h={colH} /></g>
        {shS > 0 && <g transform={`translate(${shX} ${shY}) scale(${shS})`}><Shield /></g>}
        {/* row 33: "lægri en": the sign between them */}
        {row === 33 && f >= lg && <text x={480} y={1250} fontFamily={DISPLAY} fontWeight={800} fontSize={200 * pop(f, lg, 8)} textAnchor="middle" fill={YEL} stroke={INK} strokeWidth={14} paintOrder="stroke">{"<"}</text>}
        {/* row 34: once covered, a tick on the shield */}
        {cover >= 1 && <path d={`M ${CX - 50} ${shY + 6} L ${CX - 12} ${shY + 46} L ${CX + 60} ${shY - 44}`} stroke="#fff" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={lin(f, dk + 16, dk + 24)} />}
      </svg>
      {row === 33 && <Tag f={f} a={a + 8} x={CX} y={BASE - colH - 60} text="TEKJUSKATTUR" size={40} />}
      {row === 33 && <Tag f={f} a={a + 16} x={720} y={1500} text="PERSÓNUAFSLÁTTUR" size={44} bg={YEL} rot={-2} />}
      {row === 34 && <Tag f={f} a={h1 + 6} x={200} y={860} text="100.000 kr." size={42} />}
      {row === 34 && cover < 0.3 && <Tag f={f} a={sk + 10} x={CX} y={BASE - colH - 60} text="31.490 kr." size={48} />}
    </AbsoluteFill>
  );
};

// ---------------- row 35: how much you can earn ----------------
export const BoardMaelir: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("maelir").a, fy = cue("maelir-fylla").a, mk = cue("maelir-mork").a;
  const k = pop(f, a, 8);
  const X = 380, W = 200, TOP = 520, BOT = 1440, LINE = 760;
  const lvl = interpolate(f, [fy, fy + 70], [0, 0.92], { ...cl, easing: Easing.inOut(Easing.quad) });
  const fillTop = BOT - (BOT - LINE) * lvl;
  const flash = lin(f, mk, mk + 6) * (0.6 + 0.4 * Math.sin((f - mk) / 3));
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(0 ${40 * (1 - k)})`}>
          {/* the tube: the part above the line tinted, the fill green */}
          <rect x={X - W / 2} y={TOP} width={W} height={BOT - TOP} rx={W / 2} fill={PAPER} stroke={INK} strokeWidth={12} />
          <rect x={X - W / 2 + 12} y={TOP + 12} width={W - 24} height={LINE - TOP - 12} rx={(W - 24) / 2} fill="#f3c6bf" opacity={0.25 + 0.75 * lin(f, mk, mk + 10)} />
          {lvl > 0 && <rect x={X - W / 2 + 12} y={fillTop} width={W - 24} height={BOT - 12 - fillTop} rx={30} fill={GREEN} />}
          {[0.2, 0.4, 0.6, 0.8].map((t) => <path key={t} d={`M ${X - W / 2} ${BOT - (BOT - LINE) * t} L ${X - W / 2 + 40} ${BOT - (BOT - LINE) * t}`} stroke={INK} strokeWidth={8} />)}
          <circle cx={X} cy={BOT + 30} r={W * 0.7} fill={GREEN} stroke={INK} strokeWidth={12} />
          {/* the line */}
          <path d={`M ${X - W / 2 - 50} ${LINE} L ${X + W / 2 + 24} ${LINE}`} stroke={flash > 0 ? YEL : INK} strokeWidth={14 + 8 * flash} strokeLinecap="round" />
          <path d={`M ${X - W / 2 - 50} ${LINE} L ${X + W / 2 + 24} ${LINE}`} stroke={YEL} strokeWidth={6} strokeDasharray="20 14" />
          {/* the summer job's payslip beside the tube */}
          <g transform={`translate(810 ${1180}) rotate(6) scale(${1.15 * pop(f, fy, 9)})`}><Payslip /></g>
        </g>
        {f >= fy && <Arrow f={f} a={fy + 6} x0={700} y0={1180} x1={X + W / 2 + 30} y1={1180} w={20} />}
      </svg>
      <Tag f={f} a={a + 8} x={760} y={LINE} text="≈ 240.000 kr. / mán." size={44} bg={YEL} />
      {/* what the line means: under it no income tax; over it the tax starts (the tinted top) */}
      <Tag f={f} a={fy + 40} x={740} y={950} text="ENGINN TEKJUSKATTUR" size={40} bg={GREEN} col="#fff" rot={-2} />
      <Tag f={f} a={mk + 4} x={785} y={610} text="TEKJUSKATTUR" size={40} bg={TAX} col="#fff" rot={2} />
    </AbsoluteFill>
  );
};
