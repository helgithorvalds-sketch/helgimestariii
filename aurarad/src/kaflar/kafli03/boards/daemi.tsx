// Kafli 3's worked example (rows 16-19), in the pilot's board style: Kári on the sofa with his games controller,
// January to May without work; the meter's cells filling one a month, +72.492 kr. each; June's the sixth, 6 × 72.492 =
// 434.952 kr.; beside the summer's tax before the allowance (367.140 kr.) the meter stands higher. Content inside y
// 420-1560 (the slams own the top, the captions sit at 1610).
//   BoardKari    (row 16)  Kári on the sofa, JAN.-MAÍ
//   BoardMaelir  (rows 17-18)  the meter's cells, the count
//   BoardSamburdur (row 19)  the tax column < the meter
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Meter, Column, Person, MON, NAVY } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["JAN.–MAÍ", "+72.492 kr.", "6 × 72.492 kr.", "434.952 kr.", "367.140 kr.", "TEKJUSKATTUR", "<", ...MON];
const io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });

/** a sofa (local 520 x 260, its seat's middle at 0, 0) */
const Sofa: React.FC = () => (
  <g>
    <rect x={-260} y={-190} width={520} height={170} rx={30} fill="#3f8a8a" stroke={INK} strokeWidth={10} />
    <rect x={-250} y={-30} width={500} height={110} rx={22} fill="#4fa0a0" stroke={INK} strokeWidth={10} />
    <rect x={-300} y={-110} width={80} height={190} rx={30} fill="#3f8a8a" stroke={INK} strokeWidth={10} />
    <rect x={220} y={-110} width={80} height={190} rx={30} fill="#3f8a8a" stroke={INK} strokeWidth={10} />
    {[-220, 220].map((x) => <rect key={x} x={x - 14} y={80} width={28} height={40} fill={INK} />)}
  </g>
);
/** the games controller in Kári's hands (design units) */
const pad = (p: Parameters<NonNullable<React.ComponentProps<typeof Person>["over"]>>[0]) => {
  p.poly([[230, 690], [370, 690], [392, 740], [370, 770], [230, 770], [208, 740]], "#2a2f3c", 5);
  p.dot(250, 728, 9, "#e8473f"); p.dot(352, 716, 8, "#ffd23f"); p.dot(370, 736, 8, "#3f9a5a");
  p.dot(222, 736, 15, "#f5c9a0"); p.dot(378, 744, 15, "#f5c9a0");
};

// ---------------- row 16: January to May ----------------
export const BoardKari: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("kari").a, ja = cue("kari-jan").a, ma = cue("kari-mai").a;
  const k = pop(f, a, 9);
  const chip = (i: number) => pop(f, ja + Math.round(((ma - ja) * i) / 4), 8);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(540 ${1330 + 40 * (1 - k)}) scale(1.5)`}><Sofa /></g>
        {[0, 1, 2, 3, 4].map((i) => {
          const c = chip(i);
          return c > 0 && <g key={i} transform={`translate(${150 + i * 195} 600) scale(${c})`}>
            <rect x={-84} y={-56} width={168} height={112} rx={16} fill="#c3c6cf" stroke={INK} strokeWidth={8} />
            <rect x={-84} y={-56} width={168} height={34} rx={14} fill="#8b8f9c" stroke={INK} strokeWidth={8} />
            <text x={0} y={34} fontFamily={DISPLAY} fontWeight={800} fontSize={38} textAnchor="middle" fill={INK}>{MON[i]}</text>
          </g>;
        })}
      </svg>
      <Person who="kari" expr="whistle" x={540} y={1460} k={1.45} opts={{ mode: "sit", look: 0.2, lookY: 0.4, reach: [{ side: -1, to: [222, 736] }, { side: 1, to: [378, 744] }] }} over={pad} dep="pad" />
      <Tag f={f} a={ma + 4} x={540} y={450} text="JAN.–MAÍ" size={64} bg={YEL} rot={-3} />
    </AbsoluteFill>
  );
};

// ---------------- rows 17-18: the meter fills, a cell a month ----------------
const MX = 300, MY = 470, MW = 300, MH = 980, CH = (MH - 24) / 6;
export const BoardMaelir: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const hv = cue("kari-hverjum").a, no = cue("kari-notadi").a, ju = cue("kari-juni").a, sx = cue("kari-sex").a;
  const k = row === 17 ? pop(f, hv, 9) : 1;
  // row 17: January to May fill evenly between "hverjum" and "notaði"; row 18: June on "júní"
  const fill = row === 17 ? 5 * io(f, hv + 6, no + 6) : 5 + io(f, ju, ju + 16);
  const labels = Array.from({ length: 6 }, () => "+72.492 kr.");
  const done = (i: number) => fill >= i + 1;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(0 ${40 * (1 - k)})`}>
          <Meter x={MX} y={MY} w={MW} h={MH} n={6} fill={fill} labels={labels} label={42} name="UPPSAFNAÐUR" />
          {MON.slice(0, 6).map((m, i) => <text key={m} x={MX - 26} y={MY + MH - 12 - CH * (i + 0.5) + 14} fontFamily={DISPLAY} fontWeight={800} fontSize={40} textAnchor="end" fill={done(i) ? "#fff" : "#7b84a3"}>{m}</text>)}
        </g>
      </svg>
      {row === 18 && <Tag f={f} a={sx} x={830} y={1000} text="6 × 72.492 kr." size={50} bg={YEL} rot={-3} />}
      {row === 17 && <Person who="kari" expr="whistle" x={830} y={1450} k={1.0 * pop(f, hv + 6, 9)} opts={{ mode: "stand", look: -0.4, reach: [{ side: -1, to: [222, 736] }, { side: 1, to: [378, 744] }] }} over={pad} dep={`k${pop(f, hv + 6, 9) > 0.99}`} />}
    </AbsoluteFill>
  );
};

// ---------------- row 19: more than the summer's tax ----------------
export const BoardSamanburdur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("slam-434952").b, me = cue("kari-meira").a, sk = cue("kari-skattur").a, su = cue("kari-sumar").a;
  const BASE = 1440, HM = 880, HT = Math.round((HM * 367140) / 434952);
  const k = pop(f, a, 8), kt = io(f, sk - 2, sk + 18);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M 80 ${BASE} L 1000 ${BASE}`} stroke={NAVY} strokeWidth={12} strokeLinecap="round" />
        <g opacity={Math.min(1, k * 1.5)}><Meter x={640} y={BASE - HM} w={260} h={HM} n={6} fill={6} /></g>
        <g transform={`translate(330 ${BASE}) scale(1 ${kt}) translate(-330 ${-BASE})`}><Column x={330} base={BASE} w={260} h={HT} /></g>
        {/* the level of the tax, dashed across to the meter */}
        {kt >= 1 && <path d={`M 470 ${BASE - HT} L 900 ${BASE - HT}`} stroke={YEL} strokeWidth={8} strokeDasharray="20 14" opacity={lin(f, sk + 18, sk + 26)} />}
        {f >= me && <text x={540} y={1000} fontFamily={DISPLAY} fontWeight={800} fontSize={190 * pop(f, me + 4, 8)} textAnchor="middle" fill={YEL} stroke={INK} strokeWidth={14} paintOrder="stroke">{"<"}</text>}
      </svg>
      <Tag f={f} a={a + 4} x={770} y={BASE - HM - 60} text="434.952 kr." size={48} bg={YEL} />
      <Tag f={f} a={sk + 8} x={330} y={BASE - HT - 150} text="TEKJUSKATTUR" size={38} />
      <Tag f={f} a={su} x={330} y={BASE - HT - 50} text="367.140 kr." size={48} />
    </AbsoluteFill>
  );
};
