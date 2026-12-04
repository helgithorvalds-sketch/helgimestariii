// Kafli 1's personal-allowance boards (rows 26-30), in the pilot's board style: the shield marked PERSÓNUAFSLÁTTUR in
// front of the tax column, lowering it; the shield becomes a card marked INNEIGN that slides against the column; the
// example again: the 125.960 kr. column, its top 72.492 kr. cut off by the shield, 53.468 kr. left. Content inside y
// 420-1560 (the slams own the top, the captions sit at 1610).
//   BoardSkjoldur    (rows 26-28)  the shield before the column; 72.492 kr. a month; the INNEIGN card against the tax
//   BoardFradrattur  (rows 29-30)  400.000 kr. -> 125.960 kr. of tax -> minus 72.492 kr. -> 53.468 kr.
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Shield, Payslip, RED, GREEN } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["PERSÓNUAFSLÁTTUR", "TEKJUSKATTUR", "INNEIGN", "400.000 kr.", "125.960 kr.", "−72.492 kr.", "≈ 126.000 kr.", "53.468 kr."];
const TAX = "#d8584f", TAX_D = "#a83a33";

/** a tax column: w x h from its base at (x, base); stacked coin lines on it */
const Column: React.FC<{ x: number; base: number; w: number; h: number; col?: string; line?: string }> = ({ x, base, w, h, col = TAX, line = TAX_D }) => h <= 0 ? null : (
  <g>
    <rect x={x - w / 2} y={base - h} width={w} height={h} rx={10} fill={col} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {Array.from({ length: Math.max(0, Math.floor((h - 30) / 56)) }, (_, i) => <path key={i} d={`M ${x - w / 2 + 24} ${base - 34 - i * 56} L ${x + w / 2 - 24} ${base - 34 - i * 56}`} stroke={line} strokeWidth={8} strokeLinecap="round" />)}
  </g>
);
/** the INNEIGN card (local 380 x 240): a gift card with its chip and its word */
const Card: React.FC = () => (
  <g>
    <rect x={-190} y={-120} width={380} height={240} rx={26} fill={GREEN} stroke={INK} strokeWidth={10} />
    <rect x={-190} y={-70} width={380} height={34} fill="#2d7445" />
    <rect x={-150} y={-10} width={64} height={48} rx={8} fill={YEL} stroke={INK} strokeWidth={6} />
    <text x={170} y={84} fontFamily={DISPLAY} fontWeight={800} fontSize={58} textAnchor="end" fill="#fff" stroke={INK} strokeWidth={9} paintOrder="stroke">INNEIGN</text>
  </g>
);

// ---------------- rows 26-28: the shield in front of the tax ----------------
export const BoardSkjoldur: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("afslattur").a, sj = cue("afslattur-skjoldur").a, lk = cue("afslattur-laekka").a, inn = cue("afslattur-inneign").a, mo = cue("afslattur-moti").a;
  const k = pop(f, a, 8);
  const ks = row > 26 ? 1 : pop(f, sj, 10);
  const CX = 700, BASE = 1430, H = 720;
  // row 28: the shield turns into the card (on "inneign"), which slides against the column (on "móti")
  const card = row === 28 ? pop(f, inn, 10) : 0, slide = row === 28 ? interpolate(f, [mo - 10, mo + 8], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }) : 0;
  const hit = row === 28 ? lin(f, mo + 4, mo + 16) : 0;
  const sx = 330 + (1 - ks) * -400;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(0 ${40 * (1 - k)})`}><Column x={CX} base={BASE} w={300} h={H} /></g>
        {/* row 28: where the card meets the column, its top half greys out */}
        {hit > 0 && <rect x={CX - 150} y={BASE - H} width={300} height={H * 0.57 * hit} rx={10} fill="#8b8f9c" stroke={INK} strokeWidth={10} opacity={0.92} />}
        {/* the shield (rows 26-27, and row 28 until it becomes the card) */}
        {ks > 0 && card < 1 && <g transform={`translate(${sx} 1060) rotate(${-6 * (1 - ks)}) scale(${1.85 * ks * (1 - card)})`}><Shield /></g>}
        {card > 0 && <g transform={`translate(${330 + (CX - 150 - 190 - 330 + 40) * slide} ${1010 - 200 * slide}) rotate(${-8 + 8 * slide}) scale(${card})`}><Card /></g>}
        {/* row 26: "til að lækka": the arrow down beside the column */}
        {row === 26 && <Arrow f={f} a={lk} x0={CX + 220} y0={BASE - H + 20} x1={CX + 220} y1={BASE - H + 300} w={26} />}
      </svg>
      <Tag f={f} a={row > 26 ? 0 : a + 6} x={CX} y={BASE - H - 60} text="TEKJUSKATTUR" size={44} />
      {card < 0.5 && <Tag f={f} a={row > 26 ? 0 : sj + 8} x={330} y={1380} text="PERSÓNUAFSLÁTTUR" size={42} bg={YEL} rot={-2} />}
    </AbsoluteFill>
  );
};

// ---------------- rows 29-30: the example again ----------------
const FULL = 125960, OFF = 72492;
export const BoardFradrattur: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("afslattur-daemi").a, la = cue("afslattur-laun").a, sk = cue("afslattur-skattur").a, sh = cue("afslattur-sker").a;
  const n72 = cue("afslattur-72").a, dr = cue("afslattur-dregst").a, st = cue("afslattur-strika").a, s53 = cue("slam-53").a;
  const k = pop(f, a, 8);
  const CX = 600, BASE = 1430, H = 760, cutH = (H * OFF) / FULL, leftH = H - cutH;
  const kc = row > 29 ? 1 : interpolate(f, [sk, sk + 16], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  // the shield comes in on "persónuafslátt", rides down onto the column's top and cuts 72.492 off on "dregst"
  const ksh = row > 29 ? 0 : pop(f, sh, 10);
  const down = interpolate(f, [sh + 16, dr - 2], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const cut = row > 29 ? 1 : interpolate(f, [dr, dr + 20], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const shY = 640 + (BASE - H - 20 - 640) * down;
  const strike = row === 30 ? lin(f, st + 4, st + 14) : 0;
  // the payslip starts big in the middle (Kári's 400.000 kr.) and goes to the top left on "Skatturinn"
  const side = row > 29 ? 1 : interpolate(f, [sk - 6, sk + 12], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const px = 540 + (260 - 540) * side, py = 880 + (620 - 880) * side, ps = 3 + (1.15 - 3) * side;
  const TY = BASE - H - 64; // the tag over the column: 125.960 kr. (row 29), struck ≈ 126.000 kr. (row 30)
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* the pay: the payslip, top left */}
        <g transform={`translate(${px} ${py + 30 * (1 - k)}) rotate(-6) scale(${ps * k})`}><Payslip /></g>
        {row === 29 && side >= 1 && <Arrow f={f} a={sk + 12} x0={290} y0={850} x1={CX - 175} y1={BASE - leftH / 2} w={20} />}
        {/* row 30: a bracket beside what is left */}
        {row === 30 && f >= s53 + 8 && <path d={`M ${CX - 180} ${BASE - leftH + 6} l -24 0 l 0 ${leftH - 12} l 24 0`} fill="none" stroke={YEL} strokeWidth={10} strokeLinejoin="round" />}
        {/* the tax column: what is left, and the cut part sliding off to the right and fading */}
        <g transform={`translate(${CX} ${BASE}) scale(1 ${kc}) translate(${-CX} ${-BASE})`}>
          <Column x={CX} base={BASE} w={300} h={cut > 0 ? leftH : H} />
          {cut > 0 && cut < 1 && <g opacity={1 - 0.6 * cut} transform={`translate(${330 * cut} ${-60 * cut}) rotate(${8 * cut} ${CX} ${BASE - H})`}><Column x={CX} base={BASE - leftH} w={300} h={cutH} /></g>}
        </g>
        {/* once cut, the cut-off part stays as a dashed ghost on top of what is left: the whole is still 125.960 kr. */}
        {cut >= 1 && <rect x={CX - 150} y={BASE - H} width={300} height={cutH} rx={10} fill="#ffffff" fillOpacity={0.06} stroke={YEL} strokeWidth={8} strokeDasharray="24 16" />}
        {/* the dashed line where it will be cut */}
        {row === 29 && f >= sh + 10 && cut <= 0 && <path d={`M ${CX - 200} ${BASE - leftH} L ${CX + 200} ${BASE - leftH}`} stroke={YEL} strokeWidth={10} strokeDasharray="22 14" />}
        {ksh > 0 && cut < 1 && <g transform={`translate(${CX + 260 * (1 - down)} ${shY}) scale(${0.9 * ksh})`} opacity={1 - cut}><Shield /></g>}
      </svg>
      <Tag f={f} a={row > 29 ? 0 : la} x={px} y={py + 100 * ps + 40 - 20 * side} text="400.000 kr." size={44 + 14 * (1 - side)} />
      {row === 29 && <Tag f={f} a={sk + 12} x={CX} y={TY} text="125.960 kr." size={48} />}
      {f >= n72 && <Tag f={f} a={row > 29 ? 0 : n72} x={CX} y={BASE - H + cutH / 2} text="−72.492 kr." size={row > 29 ? 46 : 54} bg={YEL} />}
      {row === 30 && <Tag f={f} a={st} x={CX} y={TY} text="≈ 126.000 kr." size={50} />}
      {/* row 30: the old sum struck, over its tag */}
      {strike > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${CX - 240} ${TY + 26} L ${CX - 240 + 480 * strike} ${TY + 26 - 52 * strike}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <path d={`M ${CX - 240} ${TY + 26} L ${CX - 240 + 480 * strike} ${TY + 26 - 52 * strike}`} stroke={RED} strokeWidth={6} strokeLinecap="round" />
      </svg>}
      {row === 30 && <Tag f={f} a={s53 + 8} x={CX - 395} y={BASE - leftH / 2} text="53.468 kr." size={46} bg={YEL} />}
    </AbsoluteFill>
  );
};
