// Kafli 4's summary boards (rows 37-38), in the pilot's board style: LÍFEYRISSJÓÐUR at the top, the snowball
// (SPARNAÐUR) and the umbrella (TRYGGING), each on its word (37); then three rows, each popped in on its word: the two
// buckets (4 % + 11,5 %), the ball growing (VAXA MEÐ TÍMANUM), the envelope coming back (TIL BAKA) (38). Content inside
// y 420-1560 (captions at 1610).
import React from "react";
import { AbsoluteFill } from "remotion";
import { YEL } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Snowball, Umbrella, Bucket, Envelope, BLUE, RED } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["LÍFEYRISSJÓÐUR", "SPARNAÐUR", "TRYGGING", "+", "4 % + 11,5 %", "VAXA MEÐ TÍMANUM", "TIL BAKA"];

// ---------------- row 37: savings and insurance ----------------
export const BoardSaman: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("saman").a, sp = cue("saman-sparn").a, tr = cue("saman-trygg").a;
  const k = pop(f, a, 9), ks = pop(f, sp - 4, 10), kt = pop(f, tr - 4, 10);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {ks > 0 && <g transform={`translate(290 ${1010 + 40 * (1 - ks)}) scale(${ks})`}><Snowball r={190} turn={(f - sp) * 0.8} /></g>}
        {kt > 0 && <g transform={`translate(800 ${900 + 40 * (1 - kt)}) scale(${0.95 * kt})`}><Umbrella r={220} h={300} /></g>}
      </svg>
      <Tag f={f} a={a + 2} x={540} y={480} text="LÍFEYRISSJÓÐUR" size={66} rot={-2} />
      <Tag f={f} a={sp} x={290} y={1330} text="SPARNAÐUR" size={54} bg={YEL} />
      <Tag f={f} a={tr - 6} x={545} y={1060} text="+" size={70} />
      <Tag f={f} a={tr} x={790} y={1330} text="TRYGGING" size={54} bg={YEL} />
    </AbsoluteFill>
  );
};

// ---------------- row 38: pay in, it grows, it comes back ----------------
export const BoardThrju: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("thrju").a, k = pop(f, a, 8);
  const vx = cue("thrju-vaxa").a;
  const ROWS = [
    { at: cue("thrju-fotur").a, y: 640, title: "4 % + 11,5 %", icon: <g><g transform="translate(-60 10)"><Bucket w={110} col={BLUE} /></g><g transform="translate(70 0)"><Bucket w={160} col={RED} /></g></g> },
    { at: vx, y: 990, title: "VAXA MEÐ TÍMANUM", icon: <Snowball r={70 + 40 * Math.min(1, Math.max(0, (f - vx) / 40))} turn={(f - vx) * 1.2} /> },
    { at: cue("thrju-baka").a, y: 1340, title: "TIL BAKA", icon: <Envelope w={230} h={155} /> },
  ];
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {ROWS.map((r) => { const kr = pop(f, r.at, 9); return kr > 0 && <g key={r.title} transform={`translate(${250} ${r.y}) scale(${1.5 * kr})`}>{r.icon}</g>; })}
      </svg>
      {ROWS.map((r) => <Tag key={r.title} f={f} a={r.at + 4} x={710} y={r.y} text={r.title} size={r.title.length > 13 ? 50 : 62} bg={YEL} />)}
    </AbsoluteFill>
  );
};
