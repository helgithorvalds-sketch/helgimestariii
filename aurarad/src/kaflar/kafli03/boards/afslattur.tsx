// Kafli 3's personal-allowance boards (rows 1, 2, 9-12), in the pilot's board style: the shield marked
// PERSÓNUAFSLÁTTUR cuts 72.492 kr. a month off the tax column (Kafli 2's recap); the year's calendar with a shield on
// every month, the months without work greyed, their shields fading (does it vanish?); everyone from the year they
// turn 16, each month its shield, in work or not; 72.492 kr. on the shield in 2026; a month without pay: no tax for the
// shield to cut; and it does not vanish: the unused shields drop into the meter, which fills. Content inside y 420-1560
// (the slams own the top, the captions sit at 1610).
//   BoardUpprifjun (row 1)      the column, the shield, the cut
//   BoardAr        (row 2)      the year's calendar, the grey months, the fading shields
//   BoardSextan    (row 9)      the calendar's shields, the cake, 16 ÁRA, Í VINNU / EKKI Í VINNU
//   BoardUpphaed   (row 10)     the big shield, 2026
//   BoardOnotad    (rows 11-12) the month with no pay; the shields into the meter
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Shield, Payslip, Column, Year, Meter, Cake, ShieldMini, MON, RED, GREEN, NAVY } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["UPPSAFNAÐUR", "TEKJUSKATTUR", "PERSÓNUAFSLÁTTUR", "72.492 kr. / mán.", "2026", "16 ÁRA", "Í VINNU", "EKKI Í VINNU", "0 kr.", "LAUN", ...MON];
const io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const WORK = new Set([5, 6, 7]); // the summer job: June, July, August

// ---------------- row 1: the shield cuts the tax ----------------
export const BoardUpprifjun: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("upp").a, sk = cue("upp-skjoldur").a, lk = cue("upp-laekkar").a, kr = cue("upp-72492").a;
  const k = pop(f, a, 8), ks = pop(f, sk, 10);
  const CX = 720, BASE = 1450, H = 820, CUT = H * 0.4;
  // on "lækkar" the shield rides up onto the column's top and the top slides off to the right
  const ride = io(f, lk - 4, lk + 14), cut = io(f, lk + 10, lk + 30);
  const shX = 330 + (CX - 150 - 330) * ride, shY = 1040 + (BASE - H + CUT - 60 - 1040) * ride;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <path d={`M 80 ${BASE} L 1000 ${BASE}`} stroke={NAVY} strokeWidth={12} strokeLinecap="round" />
        <g transform={`translate(0 ${40 * (1 - k)})`}>
          <Column x={CX} base={BASE} w={340} h={cut > 0 ? H - CUT : H} />
          {cut > 0 && cut < 1 && <g opacity={1 - cut} transform={`translate(${110 * cut} ${-130 * cut}) rotate(${10 * cut} ${CX} ${BASE - H})`}><Column x={CX} base={BASE - H + CUT} w={340} h={CUT} col="#8b8f9c" line="#6b6f7c" /></g>}
          {f >= lk - 4 && cut <= 0 && <path d={`M ${CX - 200} ${BASE - H + CUT} L ${CX + 200} ${BASE - H + CUT}`} stroke={YEL} strokeWidth={10} strokeDasharray="22 14" />}
        </g>
        {ks > 0 && <g transform={`translate(${shX} ${shY}) rotate(${-6 * (1 - ride)}) scale(${(1.9 - 0.7 * ride) * ks})`}><Shield /></g>}
      </svg>
      <Tag f={f} a={a + 6} x={CX} y={BASE - H - 60} text="TEKJUSKATTUR" size={44} />
      <Tag f={f} a={sk + 8} x={340} y={1300} text="PERSÓNUAFSLÁTTUR" size={42} bg={YEL} rot={-2} />
      <Tag f={f} a={kr} x={720} y={480} text="72.492 kr. / mán." size={56} bg={YEL} rot={-3} />
    </AbsoluteFill>
  );
};

// ---------------- row 2: the months without work ----------------
export const BoardAr: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("ar").a, mn = cue("ar-manudir").a, hv = cue("ar-hverfur").a;
  const k = pop(f, a, 8), grey = lin(f, mn, mn + 10), fade = lin(f, hv, hv + 24);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(540 ${960 + 40 * (1 - k)}) scale(1.4)`}>
          <Year state={(i) => (grey > 0.5 ? (WORK.has(i) ? "work" : "grey") : "plain")} shield={(i) => pop(f, a + 6 + 2 * i, 8) * (WORK.has(i) ? 1 : 1 - 0.75 * fade)} />
        </g>
        {/* the question under the greyed months: one big "?" below the calendar, clear of its cells */}
        {fade > 0 && <text x={540} y={1548} fontFamily={DISPLAY} fontWeight={800} fontSize={210 * pop(f, hv + 6, 8)} textAnchor="middle" fill={YEL} stroke={INK} strokeWidth={16} paintOrder="stroke">?</text>}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- row 9: from the year you turn 16, every month ----------------
const Tick: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}><circle r={40} fill={GREEN} stroke={INK} strokeWidth={8} /><path d="M -18 0 L -4 16 L 20 -16" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);
export const BoardSextan: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("sextan").a, al = cue("sextan-allir").a, mn = cue("sextan-manudir").a, s16 = cue("sextan-16").a, vi = cue("sextan-vinna").a;
  const k = pop(f, al - 10, 8), kk = pop(f, s16, 10);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, Math.max(pop(f, a, 8), k) * 1.5) }}>
        {kk > 0 && <g transform={`translate(290 ${560}) scale(${0.8 * kk})`}><Cake n={16} f={f} /></g>}
        <g transform={`translate(540 ${1060 + 40 * (1 - k)}) scale(${1.2 * k})`}>
          <Year shield={(i) => pop(f, mn + 4 * i, 8)} />
        </g>
        <Tick x={400} y={1490} k={pop(f, vi + 8, 9)} />
        <Tick x={950} y={1490} k={pop(f, vi + 16, 9)} />
      </svg>
      <Tag f={f} a={s16 + 4} x={760} y={560} text="16 ÁRA" size={80} bg={YEL} rot={-3} />
      <Tag f={f} a={vi} x={220} y={1490} text="Í VINNU" size={46} />
      <Tag f={f} a={vi + 8} x={700} y={1490} text="EKKI Í VINNU" size={46} />
    </AbsoluteFill>
  );
};

// ---------------- row 10: the amount, 2026 ----------------
export const BoardUpphaed: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("upphaed").a, s = cue("slam-72492").a;
  const k = pop(f, a, 9), thump = 1 + 0.08 * Math.max(0, 1 - Math.abs(f - s - 4) / 6);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(540 ${1050 + 40 * (1 - k)}) scale(${2.3 * k * thump})`}><Shield /></g>
      </svg>
      <Tag f={f} a={a + 4} x={540} y={1430} text="PERSÓNUAFSLÁTTUR" size={46} bg={YEL} rot={-2} />
      <Tag f={f} a={a} x={820} y={680} text="2026" size={66} rot={4} />
    </AbsoluteFill>
  );
};

// ---------------- rows 11-12: unused, and saved up ----------------
export const BoardOnotad: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("onotad").a, la = cue("onotad-laun").a, sk = cue("onotad-skattur").a, ns = cue("onotad-skjoldur").a, hv = cue("onotad-hverfur").a, sa = cue("onotad-safnast").a;
  const k = pop(f, a, 8);
  if (row === 11) {
    const x = pop(f, la + 4, 8), wob = f >= ns ? Math.sin((f - ns) / 3) * 3 : 0;
    return (
      <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
          <path d="M 80 1400 L 1000 1400" stroke={NAVY} strokeWidth={12} strokeLinecap="round" />
          {/* no pay: the payslip greyed and crossed */}
          <g transform={`translate(250 ${720}) rotate(-5) scale(${1.5 * k})`} opacity={1 - 0.5 * x}><Payslip /></g>
          {x > 0 && <g transform={`translate(250 720) scale(${1.2 * x})`}><path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={INK} strokeWidth={44} strokeLinecap="round" /><path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={RED} strokeWidth={26} strokeLinecap="round" /></g>}
          {/* no tax: the column only a dashed outline */}
          {f >= sk && <rect x={150} y={1400 - 440} width={260} height={440} rx={10} fill="none" stroke="#c9d1e6" strokeWidth={10} strokeDasharray="26 18" opacity={pop(f, sk, 8)} />}
          {/* the shield, standing there unused */}
          <g transform={`translate(760 ${1060}) rotate(${wob}) scale(${1.75 * pop(f, a + 8, 9)})`}><Shield /></g>
        </svg>
        <Tag f={f} a={sk + 4} x={280} y={1190} text="0 kr." size={64} />
        <Tag f={f} a={sk + 10} x={280} y={900} text="TEKJUSKATTUR" size={38} />
        <Tag f={f} a={a + 12} x={760} y={1340} text="PERSÓNUAFSLÁTTUR" size={40} bg={YEL} />
      </AbsoluteFill>
    );
  }
  // row 12: the shield stays (a tick on "hverfur ekki"), then five months' shields drop into the meter one by one
  const drop = (i: number) => io(f, sa + 2 + 5 * i, sa + 14 + 5 * i);
  const fill = [0, 1, 2, 3, 4].reduce((n, i) => n + (drop(i) >= 1 ? 1 : 0), 0);
  const MX = 640, MY = 520, MW = 230, MH = 900, ch = (MH - 24) / 6;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(0 ${30 * (1 - pop(f, hv - 6, 9))})`} opacity={Math.min(1, pop(f, hv - 6, 9) * 1.5)}><Meter x={MX} y={MY} w={MW} h={MH} n={6} fill={fill} name="UPPSAFNAÐUR" /></g>
        {[0, 1, 2, 3, 4].map((i) => {
          const d = drop(i), x0 = 330, y0 = 600 + i * 190, x1 = MX + MW / 2, y1 = MY + MH - 12 - ch * (i + 0.5);
          if (d >= 1) return null;
          return <g key={i}>
            <g transform={`translate(${x0 + (x1 - x0) * d} ${y0 + (y1 - y0) * d - 160 * Math.sin(Math.PI * d)}) scale(${0.55 * (1 - 0.4 * d)})`}><ShieldMini /></g>
            {d <= 0 && <text x={x0 - 90} y={y0 + 14} fontFamily={DISPLAY} fontWeight={800} fontSize={40} textAnchor="end" fill="#fff">{MON[i]}</text>}
          </g>;
        })}
        {f >= hv && f < sa + 8 && <g transform={`translate(400 470) scale(${pop(f, hv + 8, 8)})`}><circle r={50} fill={GREEN} stroke={INK} strokeWidth={9} /><path d="M -22 0 L -5 20 L 25 -20" stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
        {fill > 0 && <Arrow f={f} a={sa + 6} x0={940} y0={MY + MH - 60} x1={940} y1={MY + MH - 60 - ch * Math.max(1, fill)} w={24} />}
      </svg>
    </AbsoluteFill>
  );
};
