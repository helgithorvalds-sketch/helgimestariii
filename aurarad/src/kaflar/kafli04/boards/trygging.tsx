// Kafli 4's insurance boards (rows 27-30), in the pilot's board style: the fund is savings and insurance too. The money
// box (SPARNAÐUR) turns over and opens like an umbrella (TRYGGING, 27); many little people hold one big umbrella
// together in the rain (SAMTRYGGING, 28); under it, one with a crutch gets an envelope (ÖRORKULÍFEYRIR, 29), then two
// children (BARNALÍFEYRIR, TIL 18 ÁRA, 30). Content inside y 420-1560 (captions at 1610).
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Piggy, Umbrella, Fig, FIG_COLS, Envelope } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["SPARNAÐUR", "TRYGGING", "SAMTRYGGING", "ÖRORKULÍFEYRIR", "BARNALÍFEYRIR", "TIL 18 ÁRA"];

/** rain: streaks falling everywhere but under the canopy (cx, cy, r) */
const Rain: React.FC<{ f: number; cx: number; cy: number; r: number; k: number }> = ({ f, cx, cy, r, k }) => (
  <g opacity={0.55 * k}>
    {Array.from({ length: 46 }, (_, i) => {
      const x = 40 + ((i * 263) % 1000), sp = 26 + (i % 5) * 4, y = ((f * sp + i * 157) % 1300) + 300;
      const under = Math.abs(x - cx) < r + 10 && y > cy - 30;
      return !under && y < 1560 && <path key={i} d={`M ${x} ${y} L ${x - 6} ${y + 46}`} stroke="#9fc6f0" strokeWidth={6} strokeLinecap="round" />;
    })}
  </g>
);

// ---------------- row 27: savings, and insurance too ----------------
export const BoardTrygging: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("trygging").a, sp = cue("trygging-sparn").a, sn = cue("trygging-snu").a;
  const k = pop(f, a, 9);
  // the box turns over (spins half round and shrinks away) and the umbrella opens where it was
  const flip = interpolate(f, [sn - 6, sn + 8], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  const open = interpolate(f, [sn + 4, sn + 20], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.4)) });
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {flip < 1 && <g transform={`translate(540 ${960 - 120 * flip}) rotate(${180 * flip}) scale(${2.2 * k * (1 - 0.7 * flip)})`}><Piggy /></g>}
        {open > 0 && <g transform={`translate(540 ${820}) scale(${1.25})`}><Umbrella r={300} open={open} h={380} /></g>}
      </svg>
      {flip < 0.5 && <Tag f={f} a={sp} x={540} y={1300} text="SPARNAÐUR" size={62} />}
      <Tag f={f} a={sn + 10} x={540} y={1460} text="TRYGGING" size={72} bg={YEL} rot={-2} />
    </AbsoluteFill>
  );
};

// ---------------- rows 28-30: insured together ----------------
const UX = 540, UY = 700, UR = 400, BASE = 1350;
const PEOPLE = Array.from({ length: 7 }, (_, i) => ({ x: 120 + i * 140, col: FIG_COLS[i], hair: ["#5a3b2a", "#e0b25a", "#2a1f1a", "#a8552a", "#5a3b2a", "#2a1f1a", "#e0b25a"][i] }));
export const BoardSamtrygging: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("samtr").a, ur = cue("samtr-regnhlif").a, fo = cue("samtr-folk").a, hv = cue("samtr-hver").a;
  const k = pop(f, a - 9, 9), ku = row > 28 ? 1 : pop(f, a - 10, 10); // the umbrella is up from the first frame
  const hold = row > 28 ? 1 : lin(f, hv, hv + 10);
  // row 29: the one in the middle is hurt (a crutch); an envelope flies to them from the umbrella's handle
  // row 30: two children in the middle instead; an envelope to them
  const sl = row === 29 ? cue("orka-slys").a : 0, um = row === 29 ? cue("orka-umslag").a : row === 30 ? cue("born-umslag").a : 0;
  const bo = row === 30 ? cue("born-born").a : 0;
  const env = um ? interpolate(f, [um, um + 22], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }) : 0;
  const focus = row >= 29 ? 1 : 0;
  const BAR = UY + 330;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <Rain f={f} cx={UX} cy={UY} r={UR * ku} k={ku} />
        {ku > 0 && <g transform={`translate(${UX} ${UY + 40 * (1 - ku)}) scale(${ku})`}><Umbrella r={UR} h={330} /></g>}
        {/* the crossbar under the handle that everyone holds */}
        {hold > 0 && <path d={`M ${UX - 440 * hold} ${BAR} L ${UX + 440 * hold} ${BAR}`} stroke="#7a4a2f" strokeWidth={16} strokeLinecap="round" />}
        {PEOPLE.map((p, i) => {
          const ki = row > 28 ? 1 : pop(f, fo + i * 3, 9), mid = i === 3;
          if (ki <= 0) return null;
          if (mid && row === 30) return null;
          const dim = focus && !mid ? 0.4 : 1;
          return <g key={i} opacity={dim} transform={`translate(${p.x} ${BASE + 60 * (1 - ki)}) scale(${1.35 * ki})`}>
            <Fig col={p.col} hair={p.hair} up={hold > 0.5 && !(mid && row === 29 && f >= sl)} crutch={mid && row === 29 && f >= sl} smile={!(mid && row === 29 && f >= sl && f < um + 20)} />
          </g>;
        })}
        {row === 30 && [-1, 1].map((s) => { const kb = pop(f, bo + (s > 0 ? 4 : 0), 9); return kb > 0 && <g key={s} transform={`translate(${UX + s * 55} ${BASE + 40 * (1 - kb)}) scale(${1.35 * kb})`}><Fig kid col={s < 0 ? "#e9a23a" : "#3f8a6a"} hair={s < 0 ? "#e0b25a" : "#5a3b2a"} /></g>; })}
        {env > 0 && <g transform={`translate(${UX + 20 * Math.sin(env * 6)} ${UY + 100 + (BASE - 390 - UY - 100) * env}) rotate(${-8 + 16 * env}) scale(${0.7 + 0.3 * env})`}><Envelope w={220} h={150} /></g>}
      </svg>
      {row === 28 && <Tag f={f} a={ur} x={540} y={1520} text="SAMTRYGGING" size={64} bg={YEL} rot={-2} />}
      {row === 29 && <Tag f={f} a={cue("orka-nafn").a} x={540} y={1520} text="ÖRORKULÍFEYRIR" size={60} bg={YEL} rot={-2} />}
      {row === 30 && <Tag f={f} a={um + 4} x={540} y={1520} text="BARNALÍFEYRIR" size={60} bg={YEL} rot={-2} />}
      {row === 30 && <Tag f={f} a={cue("born-18").a} x={850} y={930} text="TIL 18 ÁRA" size={50} rot={4} />}
    </AbsoluteFill>
  );
};
