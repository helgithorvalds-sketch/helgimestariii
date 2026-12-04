// Kafli 2's "what the payslip does not show" boards (rows 32-33, 35), in the pilot's board style: the payslip turns
// over and a hidden line glows on its back; the employer pays 11,5 % on top into Sóley's pension, a path of coins
// around the outside of her payslip into her piggy bank (+55.422 kr. a month); and the scales: her pay on one pan, and
// on the other the pay with the employer's extras on top (the +11,5 % and an unlabelled cost; only what the narrator
// says is written), which tips it. Content inside y
// 420-1560 (the slams own the top, the captions sit at 1610).
//   BoardBakhlid    (row 32)  the turn; the glowing hidden line
//   BoardMotframlag (row 33)  VINNUVEITANDINN, 11,5 %, the coins round the payslip into the bank
//   BoardVog        (row 35)  LAUNIN ⇄ LAUNIN + 11,5 % + the rest of the cost
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Payslip, Piggy, Workplace, Coin, Stack, SLIP, SLIP_H, PAPER, BLUE, GREEN } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["?", "VINNUVEITANDINN", "11,5 %", "+11,5 %", "LAUNIN", "LAUNASEÐILL"];

// ---------------- row 32: the back of the payslip ----------------
export const BoardBakhlid: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("bakhlid").a, sn = cue("bakhlid-snyst").a, gl = cue("bakhlid-gloir").a;
  const k = pop(f, a, 8), turn = interpolate(f, [sn, sn + 18], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const sx = Math.cos(Math.PI * turn), back = turn > 0.5, glow = 0.45 * lin(f, sn + 16, sn + 26) + 0.55 * lin(f, gl, gl + 12);
  const sc = 0.96, X = 540, Y = 620;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(${X} ${Y}) scale(${sc * Math.max(0.02, Math.abs(sx))} ${sc}) translate(${-SLIP.w / 2} 0)`}>
          {!back ? <Payslip /> : <g>
            <rect x={0} y={0} width={SLIP.w} height={SLIP_H} fill={PAPER} stroke={INK} strokeWidth={12} />
            <rect x={0} y={0} width={SLIP.w} height={SLIP.head} fill={BLUE} opacity={0.25} stroke={INK} strokeWidth={12} />
            {glow > 0 && <rect x={40} y={SLIP_H - 230} width={SLIP.w - 80} height={110} rx={20} fill={YEL} opacity={0.35 + 0.5 * glow * (0.75 + 0.25 * Math.sin(f / 4))} />}
            <rect x={40} y={SLIP_H - 230} width={SLIP.w - 80} height={110} rx={20} fill="none" stroke={glow > 0 ? "#ff8a3d" : "#cfcbd4"} strokeWidth={10} strokeDasharray="28 18" />
            {glow > 0 && <text x={SLIP.w / 2} y={SLIP_H - 148} fontFamily={DISPLAY} fontWeight={800} fontSize={72} textAnchor="middle" fill={INK} opacity={glow}>?</text>}
          </g>}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- row 33: the employer's share ----------------
/** the coins' path from the employer, round the outside of the payslip, into the bank */
const PATH: [number, number][] = [[320, 760], [130, 900], [120, 1180], [210, 1380], [420, 1440], [640, 1420], [700, 1040], [800, 1030], [800, 1130]];
/** the bank (its coin slot at the top, x 800, y about 1134) */
const BANK = { x: 800, y: 1250, s: 1.1 };
const along = (u: number): [number, number] => {
  const n = PATH.length - 1, t = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(t), r = t - i;
  return [PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * r, PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * r];
};
export const BoardMotframlag: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("motframlag").a, pr = cue("motframlag-prosent").a, fy = cue("motframlag-fylla").a, s55 = cue("slam-55422").a;
  const k = pop(f, a, 8), path = lin(f, pr - 4, pr + 16);
  const fill = interpolate(f, [fy, s55 + 30], [0, 1], cl);
  const d = "M " + PATH.map((p) => p.join(" ")).join(" L ");
  // a coin reaches the slot when fill * 2.2 - i * 0.18 = 1
  const gulp = Math.max(0, ...Array.from({ length: 5 }, (_, i) => { const u = fill * 2.2 - i * 0.18 - 1; return u > 0 && u < 0.08 ? Math.sin((Math.PI * u) / 0.08) : 0; }));
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(320 640) scale(${1.05 * k})`}><Workplace /></g>
        {/* her payslip, small, in the middle: the path goes round it, never through */}
        <g transform="translate(310 930) scale(0.38)"><Payslip /></g>
        <path d={d} fill="none" stroke={YEL} strokeWidth={14} strokeDasharray={`28 18`} strokeLinecap="round" opacity={path} />
        {/* the bank, with a gulp as each coin drops into its slot */}
        <g transform={`translate(${BANK.x} ${BANK.y}) scale(${BANK.s * (1 + 0.05 * gulp)})`}><Piggy lock={0} /></g>
        {/* the coins: round the payslip, up over the bank and down into the slot (they vanish in it) */}
        {fill > 0 && fill < 1 && Array.from({ length: 5 }, (_, i) => { const u = (fill * 2.2 - i * 0.18); if (u < 0 || u > 0.985) return null; const [x, y] = along(u); return <g key={i} transform={`translate(${x} ${y}) scale(${u > 0.94 ? 1 - (u - 0.94) * 12 : 1})`}><Coin r={30} /></g>; })}
      </svg>
      <Tag f={f} a={a + 6} x={320} y={500} text="VINNUVEITANDINN" size={44} />
      <Tag f={f} a={pr} x={190} y={1060} text="11,5 %" size={50} bg={YEL} rot={-6} />
    </AbsoluteFill>
  );
};

// ---------------- row 35: the scales ----------------
export const BoardVog: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("vog").a, la = cue("vog-laun").a, mo = cue("vog-motframlag").a, ha = cue("vog-hallar").a;
  const k = pop(f, a, 8);
  const kl = pop(f, la, 9), km = pop(f, mo, 9);
  // the beam tips toward the employer's side as the extras land, settling on "bara launin"
  const tilt = 6 * lin(f, mo, mo + 10) + 3 * interpolate(f, [ha, ha + 18], [0, 1], { ...cl, easing: Easing.out(Easing.back(2)) });
  const CX = 540, CY = 700, ARM = 330, rad = (tilt * Math.PI) / 180;
  const L: [number, number] = [CX - ARM * Math.cos(rad), CY - ARM * Math.sin(rad)], R: [number, number] = [CX + ARM * Math.cos(rad), CY + ARM * Math.sin(rad)];
  const PAN = 420, base = (p: [number, number]) => p[1] + PAN;
  const SH = 260;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <path d={`M ${CX} ${CY} L ${CX} 1440 M ${CX - 140} 1440 L ${CX + 140} 1440`} stroke={INK} strokeWidth={26} strokeLinecap="round" />
        <path d={`M ${CX} ${CY} L ${CX} 1440 M ${CX - 140} 1440 L ${CX + 140} 1440`} stroke="#8d949c" strokeWidth={12} strokeLinecap="round" />
        <path d={`M ${L[0]} ${L[1]} L ${R[0]} ${R[1]}`} stroke={INK} strokeWidth={26} strokeLinecap="round" />
        <path d={`M ${L[0]} ${L[1]} L ${R[0]} ${R[1]}`} stroke="#c9ccd2" strokeWidth={12} strokeLinecap="round" />
        <circle cx={CX} cy={CY} r={22} fill={YEL} stroke={INK} strokeWidth={8} />
        {[L, R].map((p, i) => <g key={i}>
          <path d={`M ${p[0]} ${p[1]} L ${p[0] - 120} ${base(p)} M ${p[0]} ${p[1]} L ${p[0] + 120} ${base(p)}`} stroke={INK} strokeWidth={6} />
          <path d={`M ${p[0] - 150} ${base(p)} Q ${p[0]} ${base(p) + 70} ${p[0] + 150} ${base(p)} Z`} fill="#c9ccd2" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        </g>)}
        {/* the pay on both pans; the extras stacked on the right */}
        {kl > 0 && <g transform={`translate(${L[0]} ${base(L)}) scale(${kl})`}><Stack w={170} h={SH} /></g>}
        {kl > 0 && <g transform={`translate(${R[0]} ${base(R)}) scale(${kl})`}><Stack w={170} h={SH} /></g>}
        {km > 0 && <g transform={`translate(${R[0]} ${base(R) - SH - 16}) scale(${km})`}><Stack w={170} h={SH * 0.115 * 2} col={GREEN} line="#2d7445" /></g>}
      </svg>
      <Tag f={f} a={la + 6} x={L[0]} y={base(L) + 90} text="LAUNIN" size={46} />
      <Tag f={f} a={la + 6} x={R[0]} y={base(R) + 90} text="LAUNIN" size={46} />
      <Tag f={f} a={mo + 4} x={R[0]} y={base(R) - SH - 16 - SH * 0.23 - 56} text="+11,5 %" size={40} bg={YEL} />
    </AbsoluteFill>
  );
};
