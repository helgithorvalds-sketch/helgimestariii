// Kafli 3's summary boards (rows 34-35), in the pilot's board style: the year's unused shields drop into the meter,
// which fills (SAFNAST UPP); then the two ways it can go: ask, hand over the statement, and the tap opens the same year
// (SAMA ÁR); or don't, and it comes along the long line at the settlement the year after (ÁRIÐ EFTIR). Content inside y
// 420-1560 (the captions sit at 1610).
//   BoardSafn  (row 34)
//   BoardLeidir (row 35)
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Meter, Year, BLUE, PAPER } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["SAMA ÁR", "ÁRIÐ EFTIR", "YFIRLIT"];
const io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const UNUSED = [0, 1, 2, 3, 4]; // January to May

// ---------------- row 34: it builds up over the year ----------------
export const BoardSafn: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("samantekt").a, sa = cue("samantekt-safnast").a;
  const k = pop(f, a, 9), fill = 5 * io(f, sa, sa + 36);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(360 ${960 + 40 * (1 - k)}) scale(0.88)`}>
          <Year state={(i) => (UNUSED.includes(i) ? "grey" : "plain")} shield={(i) => (UNUSED.includes(i) ? Math.max(0, 1 - Math.max(0, fill - i)) : 0)} />
        </g>
        <g transform={`translate(0 ${40 * (1 - k)})`}><Meter x={770} y={560} w={220} h={820} n={6} fill={fill} name="UPPSAFNAÐUR" /></g>
        <Arrow f={f} a={sa} x0={640} y0={960} x1={750} y1={960} w={26} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- row 35: ask, or wait ----------------
export const BoardLeidir: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("samantekt-seinna").a, bi = cue("samantekt-bidja").a, an = cue("samantekt-annars").a, ef = cue("samantekt-eftir").a;
  const k = pop(f, cue("leidir").a, 9), hand = io(f, bi - 6, bi + 10), open = io(f, bi + 12, bi + 24);
  const line = io(f, an, an + 40), dimTop = lin(f, an, an + 10) * 0.45;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* the quick way: the statement handed over, the tap opens */}
        <g opacity={1 - dimTop}>
          <g transform={`translate(${310 + 160 * hand} 740) rotate(${-8 + 8 * hand}) scale(1.55)`} opacity={Math.min(1, pop(f, a, 9) * 1.5)}>
            <rect x={-80} y={-100} width={160} height={200} rx={10} fill="#f7f3ea" stroke={INK} strokeWidth={9} />
            <rect x={-80} y={-100} width={160} height={46} fill={BLUE} stroke={INK} strokeWidth={9} />
            <text x={0} y={-66} fontFamily={DISPLAY} fontWeight={800} fontSize={28} textAnchor="middle" fill="#fff">YFIRLIT</text>
            {[-20, 14, 48].map((y) => <rect key={y} x={-54} y={y} width={108} height={14} rx={7} fill="#c3c6cf" />)}
            <path d="M -150 110 Q -110 60 -70 92 L -40 110 Q -60 150 -110 150 Z" fill="#f5c9a0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          </g>
          <Meter x={760} y={480} w={200} h={500} n={6} fill={6} tap lock={open > 0.5 ? undefined : 1 - open} flow={io(f, bi + 22, bi + 40)} name="UPPSAFNAÐUR" />
        </g>
        {/* the long way: a line across the year to the settlement */}
        {f >= an && <g>
          <path d={`M 120 1320 L ${120 + 840 * line} 1320`} stroke="#c9d1e6" strokeWidth={14} strokeDasharray="28 18" strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => { const x = 220 + i * 210; return line * 840 > x - 120 && <g key={i} transform={`translate(${x} 1320) scale(1.4)`}><rect x={-40} y={-56} width={80} height={70} rx={10} fill={PAPER} stroke={INK} strokeWidth={6} /><rect x={-40} y={-56} width={80} height={22} rx={8} fill="#e8473f" stroke={INK} strokeWidth={6} /></g>; })}
          {line >= 1 && <circle cx={960} cy={1320} r={30 * pop(f, an + 40, 8)} fill={YEL} stroke={INK} strokeWidth={8} />}
        </g>}
      </svg>
      <Tag f={f} a={bi + 14} x={330} y={1070} text="SAMA ÁR" size={64} bg={YEL} rot={-3} />
      <Tag f={f} a={ef} x={700} y={1470} text="ÁRIÐ EFTIR" size={64} rot={2} />
    </AbsoluteFill>
  );
};
