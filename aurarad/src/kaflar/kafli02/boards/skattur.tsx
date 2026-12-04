// Kafli 2's withholding-tax boards (rows 20-23), in the pilot's board style: the pay goes through a gate and the tax's
// slice is cut off it at once (STRAX), while the big bill for later is struck out; then the sum written out on a
// notepad, line by line on its words: 481.932 kr. minus the pension's 19.277 kr. (no tax on that), leaves 462.655 kr.;
// 31,49 % of that is 145.690 kr., and the tax column rises beside it. Content inside y 420-1560 (the slams own the top,
// the captions sit at 1610).
//   BoardHlid   (row 20)       the gate, STRAX, the bill SEINNA struck out
//   BoardDaemi  (rows 21-23)   the notepad; the tax column (23)
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Gate, Bill, Stack, Coffer, Piggy, PAPER, RED, TAX, TAX_D } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["STRAX", "SEINNA", "481.932 kr.", "− 19.277 kr.", "= 462.655 kr.", "462.655 kr.", "× 31,49 %", "= 145.690 kr.", "SKATTUR", "ÁN SKATTS"];

// ---------------- row 20: straight away, not later ----------------
export const BoardHlid: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("hlid").a, fe = cue("hlid-fer").a, sx = cue("hlid-strax").a, rk = cue("hlid-reikningur").a, st = cue("hlid-strika").a;
  const k = pop(f, a, 8);
  const GX = 420, BASE = 1220, GH = 520;
  // the pay rides from the left through the gate on "dreginn", stops in it on "strax" (the slice drops), then on out
  const go = interpolate(f, [fe, sx], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }), on = interpolate(f, [sx + 18, sx + 40], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const x = 130 + (GX - 130) * go + 220 * on, H = 340, cut = (H * 73198) / 481932;
  const drop = interpolate(f, [sx, sx + 20], [0, 1], { ...cl, easing: Easing.in(Easing.quad) });
  const kb = pop(f, rk, 10), strike = lin(f, st + 2, st + 12);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <path d={`M 90 ${BASE} L 990 ${BASE}`} stroke="#2c3f75" strokeWidth={14} strokeLinecap="round" />
        <g transform={`translate(${x} ${BASE})`}><Stack w={170} h={drop > 0 ? H - cut : H} /></g>
        {drop > 0 && drop < 1 && <g transform={`translate(${GX + 40 * drop} ${BASE - H + cut + 300 * drop * drop})`} opacity={1 - drop}><Stack w={170} h={cut} col={TAX} line={TAX_D} /></g>}
        <g transform={`translate(${GX} ${BASE})`}><Gate h={GH} /></g>
        {/* the scissors' line on the gate where the slice is cut */}
        {f >= sx - 2 && f < sx + 26 && <path d={`M ${GX - 120} ${BASE - H + cut} L ${GX + 120} ${BASE - H + cut}`} stroke={YEL} strokeWidth={10} strokeDasharray="20 12" />}
        <g transform={`translate(${GX} 1420) scale(0.9)`}><Coffer /></g>
        {/* the bill for later, struck out */}
        {kb > 0 && <g transform={`translate(840 680) rotate(6) scale(${1.15 * kb})`}><Bill word="SEINNA" /></g>}
        {strike > 0 && <g>
          <path d={`M 700 520 L ${700 + 290 * strike} ${520 + 330 * strike}`} stroke={INK} strokeWidth={30} strokeLinecap="round" />
          <path d={`M 700 520 L ${700 + 290 * strike} ${520 + 330 * strike}`} stroke={RED} strokeWidth={16} strokeLinecap="round" />
          <path d={`M 990 520 L ${990 - 290 * strike} ${520 + 330 * strike}`} stroke={INK} strokeWidth={30} strokeLinecap="round" />
          <path d={`M 990 520 L ${990 - 290 * strike} ${520 + 330 * strike}`} stroke={RED} strokeWidth={16} strokeLinecap="round" />
        </g>}
      </svg>
      <Tag f={f} a={sx} x={GX} y={BASE - GH - 130} text="STRAX" size={72} bg={YEL} rot={-4} />
    </AbsoluteFill>
  );
};

// ---------------- rows 21-23: the sum ----------------
export const BoardDaemi: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("daemi").a, la = cue("daemi-laun").a, li = cue("daemi-lif").a, sk = cue("daemi-skattlaust").a, ef = cue("daemi-eftir").a;
  const pr = cue("daemi-prosent").a, sx = cue("daemi-skattur").a;
  const k = pop(f, a, 8);
  const tax = row === 23;
  // row 23: the notepad narrows to the left for the tax column; its lines are the new sum
  const W = tax ? 670 : 900, X0 = tax ? 80 : 90, RX = X0 + W - 50, size = tax ? 82 : 100;
  const L = (t: string, y: number, at: number, col = INK) => {
    const kk = at <= 0 ? 1 : pop(f, at, 8);
    return kk > 0 && <text x={RX} y={y} fontFamily={DISPLAY} fontWeight={800} fontSize={size} textAnchor="end" fill={col} opacity={Math.min(1, kk * 1.5)} transform={`translate(0 ${30 * (1 - kk)})`}>{t}</text>;
  };
  const rule = tax ? lin(f, sx - 10, sx) : lin(f, ef - 10, ef);
  const rise = tax ? interpolate(f, [sx, sx + 26], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }) : 0;
  const kp = !tax ? pop(f, sk, 9) : 0;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(0 ${row === 21 ? 50 * (1 - k) : 0})`}>
          <rect x={X0} y={600} width={W} height={720} rx={30} fill={PAPER} stroke={INK} strokeWidth={14} />
          {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M ${X0 + 30} ${680 + i * 64} L ${X0 + W - 30} ${680 + i * 64}`} stroke="#dfe7f3" strokeWidth={4} />)}
          {!tax && <>
            {L("481.932 kr.", 790, row > 21 ? 0 : la)}
            {L("− 19.277 kr.", 940, row > 21 ? 0 : li, TAX_D)}
            {rule > 0 && <path d={`M ${RX - 720 * rule} 1000 L ${RX} 1000`} stroke={INK} strokeWidth={12} strokeLinecap="round" />}
            {row === 22 && L("= 462.655 kr.", 1140, ef, "#1f6a38")}
          </>}
          {tax && <>
            {L("462.655 kr.", 790, 0)}
            {L("× 31,49 %", 940, pr)}
            {rule > 0 && <path d={`M ${RX - 600 * rule} 1000 L ${RX} 1000`} stroke={INK} strokeWidth={12} strokeLinecap="round" />}
            {L("= 145.690 kr.", 1140, sx, TAX_D)}
          </>}
        </g>
        {/* row 21: no tax on the pension: the line goes to the piggy bank */}
        {kp > 0 && <g transform={`translate(300 1430) scale(${0.7 * kp})`}><Piggy /></g>}
        {/* row 23: the tax column rises */}
        {tax && rise > 0 && <g transform={`translate(890 1460)`}><Stack w={190} h={620 * rise} col={TAX} line={TAX_D} /></g>}
      </svg>
      {tax && <Tag f={f} a={sx + 18} x={890} y={1520} text="SKATTUR" size={40} bg={YEL} />}
      {!tax && <Tag f={f} a={sk + 6} x={640} y={1430} text="ÁN SKATTS" size={52} bg={YEL} />}
    </AbsoluteFill>
  );
};
