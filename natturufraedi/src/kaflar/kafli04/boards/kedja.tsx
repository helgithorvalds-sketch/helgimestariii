// Kafli 4's chain board (row 29), in the pilot's board style (kafli01/boards.tsx: plum ink, flat fills, yellow arrows
// and tags, every part popped in on its cue). Content stays inside y 300-1560 (the captions sit at 1610).
//   row 29  the energy's chain down the frame: STÖÐUORKA (the lake) on "að", an arrow down to HREYFIORKA (the wheel) on
//           "lokum", on to RAFORKA (the bolt); from "öll" every step sends an arrow off to a red heat wave; on "varma"
//           the last arrow lands on VARMI and every heat wave flares
import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, YEL, ease } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { HeatWave, KE, WATER, boltPath } from "./kit";

/** the strings this board writes (the glyph check) */
export const LABELS = ["STÖÐUORKA", "HREYFIORKA", "RAFORKA", "VARMI"];

const X = 420, ROWS = [440, 730, 1020, 1310], HX = 890;
/** the icon left of each tag: the lake, the turning wheel, the bolt, the heat wave */
const Icon: React.FC<{ i: number; f: number; k: number }> = ({ i, f, k }) => {
  if (k <= 0) return null;
  const y = ROWS[i], x = X - 290;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={74} fill="#24305e" stroke={INK} strokeWidth={10} />
      {i === 0 && <g><path d="M -48 18 Q -40 -18 0 -22 Q 40 -18 48 18 Z" fill={WATER} stroke={INK} strokeWidth={7} /><path d="M -30 4 q 10 -6 20 0 t 20 0" fill="none" stroke="#bfe3f6" strokeWidth={5} /></g>}
      {i === 1 && <g transform={`rotate(${f * 6})`}><circle r={44} fill="none" stroke={KE} strokeWidth={12} />{[0, 1, 2, 3].map((j) => <line key={j} x1={0} y1={0} x2={44 * Math.cos((j * Math.PI) / 2)} y2={44 * Math.sin((j * Math.PI) / 2)} stroke={KE} strokeWidth={9} />)}<circle r={10} fill={INK} /></g>}
      {i === 2 && <path d={boltPath(50)} fill={YEL} stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
      {i === 3 && <HeatWave x={0} y={44} h={88} ph={f * 0.05} />}
    </g>
  );
};

export const BoardKedja: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("kedja").a, lok = cue("kedja-lokum").a, oll = cue("kedja-oll").a, va = cue("kedja-varma").a;
  const k = pop(f, a, 8);
  // the stages in turn: STÖÐUORKA on "að", HREYFIORKA on "lokum", RAFORKA halfway on to "öll", VARMI on "varma"
  const at = [a, lok, Math.round((lok + oll) / 2), va];
  const flare = f >= va ? 1 + 0.25 * Math.sin(Math.PI * Math.min(1, (f - va) / 10)) : 1;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* the chain's arrows down */}
        {[1, 2, 3].map((i) => <Arrow key={i} f={f} a={at[i] - 4} x0={X} y0={ROWS[i - 1] + 62} x1={X} y1={ROWS[i] - 58} w={30} />)}
        {/* from "öll": every step sends an arrow off to a red heat wave */}
        {[0, 1, 2].map((i) => <g key={i}>
          <Arrow f={f} a={oll + i * 3} x0={X + 250} y0={ROWS[i] + 70} x1={HX - 70} y1={ROWS[i] + 150} w={18} col="#ff9d8a" />
          <HeatWave x={HX} y={ROWS[i] + 210} h={100 * flare} ph={f * 0.05 + i * 0.3} k={ease(f, oll + i * 3 + 6, oll + i * 3 + 14)} />
        </g>)}
        {[0, 1, 2, 3].map((i) => <Icon key={i} i={i} f={f} k={pop(f, at[i], 8)} />)}
        {f >= va && <circle cx={X} cy={ROWS[3]} r={200 * ease(f, va, va + 10)} fill="#e8473f" opacity={0.18 * (2 - flare)} />}
      </svg>
      {["STÖÐUORKA", "HREYFIORKA", "RAFORKA", "VARMI"].map((t, i) => <Tag key={t} f={f} a={at[i]} x={X + 40} y={ROWS[i]} text={t} size={64} bg={i === 3 ? "#ff8a7a" : "#ffffff"} />)}
    </AbsoluteFill>
  );
};
