// Kafli 3's "the key" boards (rows 22, 23, 25), in the pilot's board style: the meter full but its tap padlocked, not
// used by itself (SJÁLFKRAFA); Kári tells his employer, the one who pays him (LAUNAGREIÐANDI, the pay envelope);
// Sóley's meter full and still locked: only each month's own shield bites the tax column, which stands too high.
// Content inside y 420-1560 (the captions sit at 1610).
//   BoardLas       (row 22)  the full meter, the lock, the cross
//   BoardLaunagr   (row 23)  Kári -> the employer
//   BoardSoley     (row 25)  Sóley's locked meter, the monthly shields, OF MIKIÐ
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Meter, Column, Person, ShieldMini, Lock, NAVY, RED, PAPER } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["LAUNAGREIÐANDI", "LAUN", "OF MIKIÐ", "SÓLEY", "KÁRI"];
const io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const Cross: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 60 }) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d={`M ${-s} ${-s} L ${s} ${s} M ${s} ${-s} L ${-s} ${s}`} stroke={INK} strokeWidth={s * 0.66} strokeLinecap="round" />
    <path d={`M ${-s} ${-s} L ${s} ${s} M ${s} ${-s} L ${-s} ${s}`} stroke={RED} strokeWidth={s * 0.4} strokeLinecap="round" />
  </g>
);

// ---------------- row 22: full, but locked ----------------
// the meter drawn at 1.25x (its tap and drip big enough to read): the padlock hangs on the valve, left of the spout; the
// drip that does not come is crossed out under the spout
export const BoardLas: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("las").a, sj = cue("las-sjalfkrafa").a;
  const k = pop(f, a, 9), shake = f >= sj && f < sj + 14 ? Math.sin((f - sj) * 1.6) * 8 : 0;
  const S = 1.25, GX = 460, GY = 520, MW = 240, MH = 560, mx = -MW / 2;
  const dripX = GX + S * 120, dripY = GY + S * (MH + 110);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(${GX + shake} ${GY + 40 * (1 - k)}) scale(${S})`}>
          <Meter x={mx} y={0} w={MW} h={MH} n={6} fill={6} tap name="UPPSAFNAÐUR" />
          <g transform={`translate(-92 ${MH + 74}) scale(${1.05 * pop(f, a + 8, 9)})`}><Lock /></g>
        </g>
        {/* the drop that does not come: a dashed path from the spout, crossed */}
        <path d={`M ${dripX} ${dripY} L ${dripX} ${dripY + 150}`} stroke="#c9d1e6" strokeWidth={18} strokeDasharray="20 16" strokeLinecap="round" opacity={lin(f, a + 10, a + 20)} />
        <Cross x={dripX} y={dripY + 75} k={pop(f, sj + 2, 8)} s={62} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- row 23: tell the employer ----------------
export const BoardLaunagr: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("las-kari").a, lg = cue("las-launagr").a, la = cue("las-laun").a;
  const k = pop(f, a, 9), kb = pop(f, lg - 6, 10), ke = pop(f, la, 9);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M 80 1460 L 1000 1460" stroke={NAVY} strokeWidth={12} strokeLinecap="round" />
        <Arrow f={f} a={lg} x0={430} y0={820} x1={650} y1={820} w={30} />
      </svg>
      <Person who="kariVest" expr="smile" x={250} y={1460} k={1.15 * k} dep={`${k > 0.99}`} opts={{ look: 0.6, headTilt: -4 }} />
      <Person who="boss" expr="smile_closed" x={800} y={1460} k={1.25 * kb} dep={`${kb > 0.99}`} opts={{ look: -0.5, reach: [{ side: -1, to: [200, 640] }] }} />
      {ke > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${800 - 100 * 1.25} ${1460 - 400 * 1.25}) rotate(-8) scale(${ke})`}>
          <rect x={-100} y={-64} width={200} height={128} rx={10} fill={PAPER} stroke={INK} strokeWidth={9} />
          <path d="M -100 -64 L 0 10 L 100 -64" fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <text x={0} y={50} fontFamily={DISPLAY} fontWeight={800} fontSize={36} textAnchor="middle" fill={INK}>LAUN</text>
        </g>
      </svg>}
      <Tag f={f} a={lg + 4} x={740} y={470} text="LAUNAGREIÐANDI" size={52} bg={YEL} rot={-2} />
      <Tag f={f} a={a + 6} x={250} y={1510} text="KÁRI" size={40} />
    </AbsoluteFill>
  );
};

// ---------------- row 25: Sóley's, still locked ----------------
export const BoardSoley: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("soley").a, hm = cue("soley-manadar").a, of = cue("soley-of").a;
  const k = pop(f, a, 9);
  const MX = 410, MY = 500, MW = 200, MH = 700, CX = 810, BASE = 1440, H = 760;
  // three months, three shields: each drops onto the column and bites a thin slice off its top
  const bite = (i: number) => io(f, hm + 14 * i, hm + 14 * i + 12);
  const bitten = [0, 1, 2].reduce((n, i) => n + bite(i), 0), colH = H - 60 * bitten;
  const hl = lin(f, of, of + 10);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <path d={`M 640 ${BASE} L 1020 ${BASE}`} stroke={NAVY} strokeWidth={12} strokeLinecap="round" />
        <g transform={`translate(0 ${40 * (1 - k)})`}><Meter x={MX} y={MY} w={MW} h={MH} n={6} fill={6} tap lock={1} name="UPPSAFNAÐUR" /></g>
        <Column x={CX} base={BASE} w={260} h={colH} />
        {[0, 1, 2].map((i) => {
          const b = bite(i);
          if (b <= 0 || b >= 1) return null;
          return <g key={i} transform={`translate(${CX} ${420 + (BASE - colH - 420) * b}) scale(0.42)`}><ShieldMini /></g>;
        })}
        {/* the part that is too much: bracketed and tinted */}
        {hl > 0 && <g opacity={hl}>
          <rect x={CX - 130} y={BASE - colH} width={260} height={colH * 0.55} rx={10} fill={YEL} opacity={0.35} />
          <path d={`M ${CX + 160} ${BASE - colH} L ${CX + 190} ${BASE - colH} L ${CX + 190} ${BASE - colH * 0.45} L ${CX + 160} ${BASE - colH * 0.45}`} fill="none" stroke={YEL} strokeWidth={12} strokeLinejoin="round" />
        </g>}
      </svg>
      <Tag f={f} a={a + 12} x={240} y={740} text="SÓLEY" size={44} />
      <Tag f={f} a={of + 4} x={CX} y={BASE - colH - 70} text="OF MIKIÐ" size={54} bg={YEL} rot={-3} />
      <Person who="soleyVest" expr="pained" x={240} y={1570} k={1.1 * pop(f, a + 10, 9)} dep={`${pop(f, a + 10, 9) > 0.99}`} opts={{ look: 0.5, headTilt: 6 }} />
    </AbsoluteFill>
  );
};
