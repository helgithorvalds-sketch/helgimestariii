// Kafli 2's payslip boards, in the pilot's board style: the payslip prints out like a long till receipt (row 10), its
// three parts light on their words (row 11), then it is read line by line beside the coin stack of Sóley's pay: gross
// pay and the full stack (12), the pension line and the piggy bank (13), the union fee and the coin that leaves the
// stack (16), withholding tax and the shadow over the stack (19), and what is left, take-home pay (29). The stack
// keeps its scale throughout (the whole pay is FULL = 680 px), so each deduction is its true share. Content inside y 420-1560
// (the slams own the top, the captions sit at 1610).
//   BoardPrent   (row 10)       the receipt printing out of the till; KVITTUN
//   BoardHlutar  (row 11)       VANNST INN · DREGIÐ FRÁ · AF HVERJU; the pointer to the top line
//   BoardLina    (12, 13, 16, 19, 29)  the payslip small, its line lit; the stack beside it
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Payslip, Stack, Piggy, Coin, SLIP, SLIP_H, lineY, GOLD } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["LAUNASEÐILL", "HEILDARLAUN", "LÍFEYRISSJÓÐUR", "FÉLAGSGJALD", "STAÐGREIÐSLA", "ÚTBORGUÐ LAUN", "4 %", "0,7 %",
  "481.932 kr.", "−19.277 kr.", "−3.374 kr.", "−73.198 kr.", "386.083 kr.", "KVITTUN", "VANNST INN", "DREGIÐ FRÁ", "AF HVERJU"];
/** the pay and its parts (kr.), from the facts */
export const PAY = 481932, LIF = 19277, FEL = 3374, STADGR = 73198, UTB = 386083;
/** the stack's scale: the whole pay is FULL px high */
export const FULL = 680;
const px = (kr: number) => (FULL * kr) / PAY;

// ---------------- row 10: the receipt prints ----------------
export const BoardPrent: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("sedill").a, kv = cue("sedill-kvittun").a;
  const k = pop(f, a, 8), out = interpolate(f, [a + 4, kv - 2], [0, 1], { ...cl, easing: Easing.inOut(Easing.quad) });
  const sc = 1.08, X = 540 - (SLIP.w * sc) / 2, SLOT = 520, h = (SLIP_H + 20) * sc;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <defs><clipPath id="k2slot"><rect x={0} y={SLOT} width={1080} height={1400} /></clipPath></defs>
        {/* the till's printer: a dark slot across the top */}
        <g clipPath="url(#k2slot)"><g transform={`translate(${X} ${SLOT - h + h * out}) scale(${sc})`}><Payslip receipt /></g></g>
        <rect x={84} y={SLOT - 70} width={912} height={86} rx={26} fill="#3a4152" stroke={INK} strokeWidth={10} />
        <rect x={124} y={SLOT - 8} width={832} height={16} rx={8} fill={INK} />
      </svg>
      <Tag f={f} a={kv} x={800} y={1430} text="KVITTUN" size={64} bg={YEL} rot={-6} />
    </AbsoluteFill>
  );
};

// ---------------- row 11: what it shows ----------------
export const BoardHlutar: React.FC<{ f: number }> = ({ f }) => {
  const inn = cue("sedill-inn").a, fra = cue("sedill-fra").a, af = cue("sedill-afhverju").a, be = cue("sedill-bendill").a;
  const sc = 0.76, X = 70, Y = 560, R = X + SLIP.w * sc;
  // AF HVERJU: the frame takes in the names and rates; the arrow comes up through the gap in the bottom line
  const FW = 510 * sc, AX = X + 445 * sc;
  const li = (a: number) => lin(f, a, a + 10);
  const late = lin(f, be, be + 10);
  // on "línu fyrir línu" the parts dim and the top line alone stays lit, ringed
  const lit = [li(inn), li(fra) * (1 - late), li(fra + 4) * (1 - late), li(fra + 8) * (1 - late), 0];
  const dim = Math.max(late * 0.8, li(af) * 0.9 * (1 - late));
  const yLine = (i: number) => Y + lineY(i) * sc, half = (SLIP.row * sc) / 2;
  const labels = li(af) * (1 - late), ring = late * (0.7 + 0.3 * Math.sin(f / 4));
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${X} ${Y}) scale(${sc})`}><Payslip lit={lit} dim={dim} /></g>
        {/* DREGIÐ FRÁ: a bracket over the three deductions' right ends */}
        {li(fra) > 0 && <path d={`M ${R + 8} ${yLine(1) - half + 6} Q ${R + 26} ${yLine(1) - half + 6} ${R + 26} ${yLine(1)} L ${R + 26} ${yLine(2) - 16} L ${R + 42} ${yLine(2)} L ${R + 26} ${yLine(2) + 16} L ${R + 26} ${yLine(3)} Q ${R + 26} ${yLine(3) + half - 6} ${R + 8} ${yLine(3) + half - 6}`}
          fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={li(fra) * (1 - 0.6 * late)} />}
        {/* AF HVERJU: a dashed frame round the deductions' names */}
        {labels > 0 && <rect x={X + 10} y={yLine(1) - half - 4} width={FW} height={yLine(3) - yLine(1) + 2 * half + 8} rx={16} fill="none" stroke="#ff8a3d" strokeWidth={9} strokeDasharray="24 14" opacity={labels} />}
        <Arrow f={f} a={af + 4} x0={AX} y0={1310} x1={AX} y1={yLine(3) + half + 10} w={18} col="#ff8a3d" />
        {ring > 0 && <rect x={X + 4} y={yLine(0) - half - 4} width={SLIP.w * sc - 8} height={2 * half + 8} rx={16} fill="none" stroke="#fff" strokeWidth={10} opacity={ring} />}
      </svg>
      <Tag f={f} a={inn} x={878} y={yLine(0)} text="VANNST INN" size={32} bg={YEL} />
      <Tag f={f} a={fra} x={878} y={yLine(2)} text="DREGIÐ FRÁ" size={32} bg="#fff" />
      <Tag f={f} a={af} x={AX} y={1370} text="AF HVERJU" size={46} bg="#ff8a3d" />
    </AbsoluteFill>
  );
};

// ---------------- rows 12, 13, 16, 19, 29: one line at a time, the stack beside ----------------
const SX = 870, BASE = 1490, SW = 220, PS = 0.76, PX = 70, PY = 460;
export const BoardLina: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const id = { 12: "sedill-efst", 13: "sedill-lif", 16: "sedill-felag", 19: "stadgr", 29: "utborgad" }[row]!;
  const line = { 12: 0, 13: 1, 16: 2, 19: 3, 29: 4 }[row]!;
  const a = cue(id).a;
  // the line lights on its word (the start for 12 and 13, "félagsgjald", "staðgreiðsla", "útborguð")
  const at = row === 16 ? cue("sedill-felagslina").a : row === 19 ? cue("stadgr-lina").a : row === 29 ? cue("utborgad-lina").a : a;
  const lit = Array.from({ length: 5 }, (_, i) => (i === line ? lin(f, at, at + 12) : 0));
  // the stack: rises on "launin" (12); after row 14 the pension slice is gone (in the piggy bank); after 16 the fee too
  const rise = row === 12 ? interpolate(f, [cue("sedill-stafli").a, cue("sedill-stafli").a + 24], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }) : 1;
  const gone = row >= 29 ? LIF + FEL + STADGR : row >= 19 ? LIF + FEL : row >= 16 ? LIF : 0;
  const H = px(PAY - gone) * rise;
  // 13: the pension slice dashed off the top; 16: a coin flies off it; 19: the shadow over the tax's share
  const mint = row === 16 ? cue("sedill-mynt").a : 0, fly = row === 16 ? interpolate(f, [mint, mint + 26], [0, 1], { ...cl, easing: Easing.in(Easing.quad) }) : 0;
  const shadow = row === 19 ? interpolate(f, [cue("stadgr-skuggi").a, cue("stadgr-skuggi").a + 20], [0, 1], cl) : 0;
  const kp = row === 13 ? pop(f, cue("sedill-baukur").a, 10) : row === 16 || row === 19 ? 1 : 0;
  const yl = PY + lineY(line) * PS;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${PX} ${PY}) scale(${PS})`}><Payslip lit={lit} dim={0.85} /></g>
        <g transform={`translate(${SX} ${BASE})`}><Stack w={SW} h={H} /></g>
        {/* 13: where the pension slice will be cut */}
        {row === 13 && <path d={`M ${SX - SW / 2 - 30} ${BASE - H + px(LIF)} L ${SX + SW / 2 + 30} ${BASE - H + px(LIF)}`} stroke={YEL} strokeWidth={10} strokeDasharray="22 14" opacity={lin(f, at + 8, at + 18)} />}
        {/* 19: the tax's shadow over the top of the stack */}
        {shadow > 0 && <rect x={SX - SW / 2 - 6} y={BASE - H - 18} width={SW + 12} height={(px(STADGR) + 18) * shadow} rx={12} fill="#1a1030" opacity={0.55} />}
        {/* the line's arrow across to the stack */}
        <Arrow f={f} a={at + 6} x0={PX + SLIP.w * PS + 10} y0={yl} x1={SX - SW / 2 - 24} y1={row === 12 || row === 29 ? BASE - H + 60 : BASE - H + 24} w={18} />
        {/* the pension's piggy bank, bottom left (locked once its slice is in) */}
        {kp > 0 && <g transform={`translate(330 1310) scale(${0.85 * kp})`}><Piggy lock={row >= 16 ? 1 : 0} /></g>}
        {row === 16 && fly > 0 && fly < 1 && <g transform={`translate(${SX - 300 * fly} ${BASE - H - 30 - 240 * Math.sin(Math.PI * fly) + 260 * fly})`} opacity={1 - lin(f, mint + 18, mint + 26)}><Coin r={34} /></g>}
      </svg>
      {row === 12 && <Tag f={f} a={cue("sedill-stafli").a + 18} x={SX - 90} y={BASE - H / 2 + 60} text="HEILDARLAUN" size={40} bg={YEL} rot={-4} />}
      {row === 13 && <Tag f={f} a={cue("sedill-baukur").a + 6} x={330} y={1480} text="LÍFEYRISSJÓÐUR" size={44} bg={YEL} />}
      {row === 13 && <Tag f={f} a={at + 14} x={SX} y={BASE - H - 60} text="4 %" size={46} />}
      {row === 16 && <Tag f={f} a={cue("sedill-prosent").a} x={SX} y={BASE - H - 60} text="0,7 %" size={48} bg={YEL} rot={-4} />}
      {row === 29 && <Tag f={f} a={at + 14} x={SX - 90} y={BASE - H / 2 + 60} text="ÚTBORGUÐ LAUN" size={40} bg={YEL} rot={-4} />}
      {row === 29 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <rect x={SX - SW / 2 - 4} y={BASE - px(PAY) - 16} width={SW + 8} height={px(PAY) - H} rx={12} fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray="18 14" opacity={0.6} />
      </svg>}
    </AbsoluteFill>
  );
};
