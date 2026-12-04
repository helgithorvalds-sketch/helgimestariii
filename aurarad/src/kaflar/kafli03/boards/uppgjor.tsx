// Kafli 3's settlement boards (rows 27-28), in the pilot's board style: a time line from the summer through New Year
// to the tax return; the summer's three tax payments go along it to the return, where the whole year is settled; it
// shows she paid too much, and the overpaid money comes back along the line to Sóley. Content inside y 420-1560 (the
// captions sit at 1610).
//   BoardUppgjor (rows 27-28)
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Person, TAX, GREEN, PAPER, BLUE } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["SUMAR", "ÁRAMÓT", "SKATTFRAMTAL", "ALLT ÁRIÐ", "OF MIKIÐ", "SKATTUR"];
const io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const LY = 640, STOPS = [190, 540, 890];

const Sun: React.FC = () => (
  <g>{Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * Math.PI * 2; return <path key={i} d={`M ${52 * Math.cos(t)} ${52 * Math.sin(t)} L ${78 * Math.cos(t)} ${78 * Math.sin(t)}`} stroke={INK} strokeWidth={18} strokeLinecap="round" />; })}
    {Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * Math.PI * 2; return <path key={i} d={`M ${52 * Math.cos(t)} ${52 * Math.sin(t)} L ${78 * Math.cos(t)} ${78 * Math.sin(t)}`} stroke={YEL} strokeWidth={9} strokeLinecap="round" />; })}
    <circle r={42} fill={YEL} stroke={INK} strokeWidth={9} /></g>
);
const Star: React.FC = () => (
  <g>{Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * Math.PI * 2; return <path key={i} d={`M ${18 * Math.cos(t)} ${18 * Math.sin(t)} L ${70 * Math.cos(t)} ${70 * Math.sin(t)}`} stroke={["#e8473f", YEL, "#7fd0ff"][i % 3]} strokeWidth={12} strokeLinecap="round" />; })}<circle r={16} fill="#fff" stroke={INK} strokeWidth={6} /></g>
);
const Form: React.FC = () => (
  <g>
    <rect x={-56} y={-72} width={112} height={144} rx={8} fill={PAPER} stroke={INK} strokeWidth={9} />
    <rect x={-56} y={-72} width={112} height={32} fill={BLUE} stroke={INK} strokeWidth={9} />
    {[-16, 10, 36].map((y) => <rect key={y} x={-36} y={y} width={72} height={10} rx={5} fill="#b3b0b8" />)}
  </g>
);

export const BoardUppgjor: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("uppgjor").a, am = cue("uppgjor-aramot").a, fr = cue("uppgjor-framtal").a, ar = cue("uppgjor-arid").a, of = cue("uppgjor-of").a, en = cue("uppgjor-endur").a;
  const k = pop(f, a, 9);
  // the three tax blocks: at the summer stop, then along the line to the return on "árið", back to Sóley on "endurgreitt"
  const go = io(f, ar, ar + 24), back = io(f, en, en + 26), green = lin(f, en - 2, en + 8), hot = f >= of && f < en ? 0.5 + 0.5 * Math.sin((f - of) / 3) : 0;
  const blockX = STOPS[0] + (STOPS[2] - STOPS[0]) * go - (STOPS[2] - 430) * back;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* the line and its stops */}
        <path d={`M 90 ${LY} L ${90 + 900 * Math.min(1, pop(f, a, 14))} ${LY}`} stroke="#c9d1e6" strokeWidth={14} strokeLinecap="round" />
        {STOPS.map((x, i) => { const ks = pop(f, [a + 4, am, fr][i], 9); return ks > 0 && <g key={x} transform={`translate(${x} ${LY}) scale(${ks})`}><circle r={22} fill={YEL} stroke={INK} strokeWidth={8} /></g>; })}
        <g transform={`translate(${STOPS[0]} ${LY - 150}) scale(${pop(f, a + 4, 9)})`}><Sun /></g>
        <g transform={`translate(${STOPS[1]} ${LY - 150}) scale(${pop(f, am, 9)})`}><Star /></g>
        <g transform={`translate(${STOPS[2]} ${LY - 150}) scale(${pop(f, fr, 9)})`}><Form /></g>
        {/* the whole year, bracketed */}
        {f >= ar && <path d={`M ${STOPS[0]} ${LY + 70} L ${STOPS[0]} ${LY + 100} L ${STOPS[2]} ${LY + 100} L ${STOPS[2]} ${LY + 70}`} fill="none" stroke={YEL} strokeWidth={10} strokeLinejoin="round" opacity={lin(f, ar, ar + 8) * (1 - back)} />}
        {/* the three tax payments */}
        {[0, 1, 2].map((i) => {
          const y = 1300 - i * 130, x = blockX;
          return <g key={i} transform={`translate(${x} ${y}) scale(${pop(f, a + 10 + 6 * i, 8)})`}>
            <rect x={-120} y={-56} width={240} height={112} rx={14} fill={green > 0.5 ? GREEN : TAX} stroke={hot > 0 ? YEL : INK} strokeWidth={hot > 0 ? 10 + 6 * hot : 9} />
            {[-22, 22].map((d) => <path key={d} d={`M -90 ${d} L 90 ${d}`} stroke={green > 0.5 ? "#2d7445" : "#a83a33"} strokeWidth={8} strokeLinecap="round" />)}
          </g>;
        })}
        {row === 28 && <Arrow f={f} a={en + 4} x0={860} y0={1490} x1={560} y1={1490} w={26} />}
      </svg>
      <Tag f={f} a={a + 6} x={STOPS[0]} y={LY + 70} text="SUMAR" size={40} />
      <Tag f={f} a={am + 4} x={STOPS[1]} y={LY + 70} text="ÁRAMÓT" size={40} />
      <Tag f={f} a={fr + 4} x={STOPS[2] - 30} y={LY + 70} text="SKATTFRAMTAL" size={36} />
      {f >= ar && back < 0.3 && <Tag f={f} a={ar + 8} x={540} y={LY + 170} text="ALLT ÁRIÐ" size={46} bg={YEL} />}
      {row === 28 && f < en + 10 && <Tag f={f} a={of + 2} x={540} y={1030} text="OF MIKIÐ" size={56} bg={YEL} rot={-3} />}
      <Tag f={f} a={a + 12} x={blockX} y={1420} text="SKATTUR" size={34} />
      {row === 28 && <Person who="soley" expr={f >= en + 10 ? "grin" : "curious"} x={190} y={1560} k={0.75 * pop(f, en - 6, 9)} dep={`${f >= en + 10}${pop(f, en - 6, 9) > 0.99}`} opts={{ look: 0.5 }} />}
    </AbsoluteFill>
  );
};
