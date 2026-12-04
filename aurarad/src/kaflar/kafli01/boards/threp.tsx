// Kafli 1's income-tax boards (rows 19-23), in the pilot's board style: the payslip under the TEKJUSKATTUR slam; the
// 400.000 kr. bundle and the scissors that cut the state's slice off its top; the brackets as three stairs, the pay
// filling them from below, the lowest step lit for 2026; the sum written out line by line. Content inside y 420-1560
// (the slams own the top, the captions sit at 1610).
//   BoardTekjur (rows 19-20)  the payslip, the bundle, the scissors, the slice into the state's coffer
//   BoardThrep  (rows 21-22)  the stairs: 31,49 % · 37,99 % · 46,29 %, filling; the lowest step lit, 2026
//   BoardDaemi  (row 23)      31,49 % × 400.000 kr. = 125.960 kr.
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Note, Coffer, Payslip, MONEY, MONEY_D, PAPER, NAVY_L } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["400.000 kr.", "RÍKIÐ", "TEKJUSKATTUR", "SKATTÞREP", "31,49 %", "37,99 %", "46,29 %", "2026", "DÆMI",
  "× 400.000 kr.", "= 125.960 kr."];
export const RATES = ["31,49 %", "37,99 %", "46,29 %"];

/** a pair of scissors (local about 300 x 160, pointing left), opened by `open` (0..1) */
const Scissors: React.FC<{ open: number }> = ({ open }) => {
  const a = 4 + 20 * open;
  const blade = (s: number) => (
    <g transform={`rotate(${s * a})`}>
      <path d={`M 0 0 L -170 ${-s * 10} Q -180 ${-s * 2} -168 ${s * 6} L 0 ${s * 16} Z`} fill="#dfe4ea" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M 10 ${s * 6} Q 60 ${s * 14} 90 ${s * 40}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      <ellipse cx={110} cy={s * 52} rx={36} ry={26} fill="none" stroke={INK} strokeWidth={20} />
      <ellipse cx={110} cy={s * 52} rx={36} ry={26} fill="none" stroke="#e8473f" strokeWidth={10} />
    </g>
  );
  return <g>{blade(-1)}{blade(1)}<circle r={9} fill={INK} /></g>;
};

// ---------------- rows 19-20: the pay and the state's slice of it ----------------
export const BoardTekjur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("threp").a, bu = cue("threp-bunki").a, sk = cue("threp-skaeri").a, sn = cue("threp-sneid").a;
  const k = pop(f, a, 8);
  // the payslip, alone under the slam (row 19); it moves aside and shrinks when the bundle comes (row 20)
  const toSide = interpolate(f, [bu - 4, bu + 14], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const kb = pop(f, bu, 9), ks = pop(f, sk, 9), kc = pop(f, sk + 6, 9);
  // the scissors glide in on "Ríkið", snip twice, and the top note flies to the coffer on "tekjuskatt"
  const sx = interpolate(f, [sk, sk + 18], [1180, 700], { ...cl, easing: Easing.out(Easing.cubic) });
  const snip = f >= sn - 10 && f < sn + 4 ? Math.abs(Math.sin(((f - sn + 10) / 7) * Math.PI)) : f < sn - 10 ? 1 : 0.1;
  const fly = interpolate(f, [sn + 2, sn + 26], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const NOTES = 6, NW = 460, NH = 190, BX = 370, BY = 1100, CX = 780, CY = 1150;
  const slX = BX + (CX - BX) * fly, slY = BY - NOTES * 26 - 10 + (CY - 40 - (BY - NOTES * 26 - 10)) * fly - 260 * Math.sin(Math.PI * fly);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(${540 - 330 * toSide} ${960 - 380 * toSide + 40 * (1 - k)}) rotate(${-4 - 6 * toSide}) scale(${(3.4 - 2.35 * toSide) * k})`}><Payslip hl={f >= a + 20} /></g>
        {/* the bundle: six notes stacked, the paper band with the sum */}
        {kb > 0 && <g transform={`translate(${BX} ${BY + 40 * (1 - kb)}) scale(${kb})`}>
          {Array.from({ length: NOTES }, (_, i) => (i === NOTES - 1 && f >= sn + 2) ? null : <g key={i} transform={`translate(${(i % 2) * 8 - 4} ${-i * 26})`}><Note w={NW} h={NH} /></g>)}
          <rect x={-60} y={-(f >= sn + 2 ? NOTES - 1 : NOTES) * 26 - NH / 2 + 10} width={120} height={NH + (f >= sn + 2 ? NOTES - 1 : NOTES) * 26 - 20} fill={PAPER} stroke={INK} strokeWidth={8} />
        </g>}
        {/* the coffer, waiting for the slice */}
        {kc > 0 && <g transform={`translate(${CX} ${CY}) scale(${1.6 * kc})`}><Coffer /></g>}
        {/* the payslip is where the bundle comes from */}
        {toSide >= 1 && <Arrow f={f} a={bu + 8} x0={240} y0={720} x1={BX - 120} y1={BY - NOTES * 26 - 120} w={18} />}
        {fly > 0 && fly < 1 && <g transform={`translate(${slX} ${slY}) rotate(${-14 * fly}) scale(${1 - 0.55 * fly})`}><Note w={NW} h={NH} /></g>}
        {ks > 0 && fly < 0.6 && <g transform={`translate(${sx} ${BY - NOTES * 26 - 20}) scale(${ks}) rotate(-8)`} opacity={1 - lin(f, sn + 8, sn + 16)}><Scissors open={snip} /></g>}
        
      </svg>
      <Tag f={f} a={bu + 6} x={BX} y={BY + NH / 2 + 50} text="400.000 kr." size={60} />
      <Tag f={f} a={sk + 8} x={CX} y={CY + 170} text="RÍKIÐ" size={50} />
      <Tag f={f} a={sn + 24} x={CX - 40} y={CY + 262} text="TEKJUSKATTUR" size={48} bg={YEL} />
    </AbsoluteFill>
  );
};

// ---------------- rows 21-22: the brackets as stairs ----------------
const BASE = 1440, X0 = 110, SW = 290, HS = [300, 500, 700];
/** the stairs: the step i's box */
const step = (i: number) => ({ x: X0 + i * SW, y: BASE - HS[i], w: SW, h: HS[i] });
export const BoardThrep: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("threp-troppur").a, nafn = cue("threp-threpin").a, fy = cue("threp-fylla").a, yf = cue("threp-yfir").a;
  const y26 = cue("threp-2026").a, lg = cue("threp-laegsta").a;
  const k = pop(f, a, 8);
  // the pay fills the stairs from the left: through the first step on "hærri", over the marks on "yfir"
  const fill = interpolate(f, [fy, yf + 10], [0, 3], { ...cl, easing: Easing.inOut(Easing.quad) });
  const lit = row >= 22 ? lin(f, lg, lg + 10) : 0;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <path d={`M 60 ${BASE} L 1020 ${BASE}`} stroke={NAVY_L} strokeWidth={14} strokeLinecap="round" />
        {HS.map((_, i) => {
          const s = step(i), ki = row >= 22 ? 1 : pop(f, a + i * 6, 9);
          if (ki <= 0) return null;
          const fw = Math.max(0, Math.min(1, fill - i)) * s.w, dim = 1 - 0.6 * lit * (i > 0 ? 1 : 0);
          return <g key={i} opacity={dim} transform={`translate(${s.x + s.w / 2} ${BASE}) scale(1 ${ki}) translate(${-s.x - s.w / 2} ${-BASE})`}>
            <rect x={s.x} y={s.y} width={s.w} height={s.h} fill={i === 0 && lit > 0 ? `rgb(${Math.round(44 + 211 * lit)},${Math.round(63 + 147 * lit)},${Math.round(117 - 54 * lit)})` : NAVY_L} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            {fw > 0 && !(i === 0 && lit > 0) && <rect x={s.x} y={s.y} width={fw} height={s.h} fill={MONEY} stroke={INK} strokeWidth={8} />}
            {fw > 0 && !(i === 0 && lit > 0) && Array.from({ length: Math.floor(s.h / 60) }, (_, j) => <path key={j} d={`M ${s.x + 16} ${s.y + 34 + j * 60} L ${s.x + Math.max(16, fw - 16)} ${s.y + 34 + j * 60}`} stroke={MONEY_D} strokeWidth={8} strokeLinecap="round" />)}
          </g>;
        })}
        {/* the marks between the steps flash on "yfir ákveðin mörk" */}
        {[1, 2].map((i) => { const t = lin(f, yf + (i - 1) * 6, yf + 8 + (i - 1) * 6) * (1 - lin(f, yf + 40, yf + 60)); return t > 0 && row === 21 &&
          <path key={i} d={`M ${X0 + i * SW} ${BASE - HS[i] - 40} L ${X0 + i * SW} ${BASE + 30}`} stroke={YEL} strokeWidth={12} strokeDasharray="24 18" opacity={t} />; })}
        {/* the lowest step's glow */}
        {lit > 0 && <rect x={step(0).x - 14} y={step(0).y - 14} width={SW + 28} height={HS[0] + 28} rx={18} fill="none" stroke={YEL} strokeWidth={10} opacity={0.5 + 0.5 * Math.sin(f / 5)} />}
      </svg>
      {RATES.map((r, i) => { const s = step(i); return <div key={r} style={{ opacity: 1 - 0.6 * lit * (i > 0 ? 1 : 0) }}>
        <Tag f={f} a={row >= 22 ? 0 : nafn + 6 + i * 8} x={s.x + s.w / 2} y={s.y - 62} text={r} size={i === 0 && lit > 0 ? 58 : 50} bg={i === 0 && lit > 0 ? YEL : "#fff"} />
      </div>; })}
      <Tag f={f} a={row >= 22 ? 0 : nafn} x={540} y={470} text="SKATTÞREP" size={64} bg={YEL} rot={-2} />
      {row >= 22 && <Tag f={f} a={y26} x={240} y={860} text="2026" size={72} rot={-4} />}
    </AbsoluteFill>
  );
};

// ---------------- row 23: the sum ----------------
export const BoardDaemi: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("threp-daemi").a, pr = cue("threp-prosent").a, la = cue("threp-laun").a, ut = cue("threp-utkoma").a;
  const k = pop(f, a, 8);
  const L = (t: string, y: number, at: number, col = INK, size = 104) => {
    const kk = pop(f, at, 8);
    return kk > 0 && <text x={930} y={y} fontFamily={DISPLAY} fontWeight={800} fontSize={size} textAnchor="end" fill={col} opacity={Math.min(1, kk * 1.5)} transform={`translate(0 ${30 * (1 - kk)})`}>{t}</text>;
  };
  const rule = interpolate(f, [ut - 8, ut + 2], [0, 1], cl);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(0 ${50 * (1 - k)})`}>
          <rect x={90} y={620} width={900} height={760} rx={30} fill={PAPER} stroke={INK} strokeWidth={14} />
          {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M 120 ${700 + i * 64} L 960 ${700 + i * 64}`} stroke="#dfe7f3" strokeWidth={4} />)}
          {L("31,49 %", 820, pr)}
          {L("× 400.000 kr.", 990, la)}
          {rule > 0 && <path d={`M ${930 - 760 * rule} 1060 L 930 1060`} stroke={INK} strokeWidth={12} strokeLinecap="round" />}
          {L("= 125.960 kr.", 1200, ut, "#1f6a38")}
        </g>
      </svg>
      <Tag f={f} a={a + 4} x={540} y={620} text="DÆMI" size={50} bg={YEL} rot={-2} />
    </AbsoluteFill>
  );
};
