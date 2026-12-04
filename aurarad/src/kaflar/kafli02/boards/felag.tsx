// Kafli 2's union board (row 17), in the pilot's board style: a group of workers at the bargaining table across from
// the employers, STÉTTARFÉLAG over them; then what the union does, each on its word: pay (a payslip), holidays (a beach
// umbrella), rights (a sealed document), and help when something comes up at work (a hand under a heart). Content inside
// y 420-1560 (the slams own the top, the captions sit at 1610).
import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, YEL, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Figure, Umbrella, Document, HelpHand, Payslip, NAVY_L } from "./icons";

/** the strings this board writes (the glyph check) */
export const LABELS = ["STÉTTARFÉLAG", "LAUNAFÓLK", "LAUN", "ORLOF", "RÉTTINDI", "HJÁLP"];

export const BoardFelag: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("felag").a, fo = cue("felag-folk").a, k = pop(f, a, 10);
  const ICONS = [
    { at: cue("felag-laun").a, x: 150, text: "LAUN", icon: <g transform="scale(0.3) translate(-410 -390)"><Payslip /></g> },
    { at: cue("felag-orlof").a, x: 410, text: "ORLOF", icon: <g transform="scale(1.05)"><Umbrella /></g> },
    { at: cue("felag-rettindi").a, x: 670, text: "RÉTTINDI", icon: <g transform="scale(1.05)"><Document /></g> },
    { at: cue("felag-hjalp").a, x: 930, text: "HJÁLP", icon: <g transform="scale(1.05) translate(0 40)"><HelpHand /></g> },
  ];
  // the workers (left) and the employers (right), behind the table
  const WORKERS = ["#2e7d5b", "#c8402f", "#2f6fb8"], BOSSES = ["#4a4f5e", "#5a4636"];
  const glow = lin(f, fo, fo + 10);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(0 ${40 * (1 - k)})`}>
          {glow > 0 && <ellipse cx={300} cy={850} rx={250} ry={150} fill={YEL} opacity={0.25 * glow} />}
          {WORKERS.map((c, i) => <g key={c} transform={`translate(${150 + i * 150} ${850 - (i % 2) * 24}) scale(1.05)`}><Figure col={c} /></g>)}
          {BOSSES.map((c, i) => <g key={c} transform={`translate(${760 + i * 160} ${840}) scale(1.05)`}><Figure col={c} skin={i ? "#f5d6bc" : "#f5c9a0"} /></g>)}
          {/* the table */}
          <rect x={60} y={930} width={960} height={70} rx={14} fill="#8a5a3a" stroke={INK} strokeWidth={10} />
          <rect x={110} y={1000} width={40} height={120} fill="#6b4a35" stroke={INK} strokeWidth={8} />
          <rect x={930} y={1000} width={40} height={120} fill="#6b4a35" stroke={INK} strokeWidth={8} />
          {/* papers on the table */}
          <rect x={470} y={900} width={140} height={44} rx={6} fill="#fbfaf4" stroke={INK} strokeWidth={6} transform="rotate(-4 540 922)" />
        </g>
        <path d="M 60 1200 L 1020 1200" stroke={NAVY_L} strokeWidth={8} strokeLinecap="round" opacity={0.6} />
        {ICONS.map((ic) => { const ki = pop(f, ic.at, 9); return ki > 0 && <g key={ic.text} transform={`translate(${ic.x} ${1320}) scale(${ki})`}>{ic.icon}</g>; })}
      </svg>
      <Tag f={f} a={a + 4} x={540} y={540} text="STÉTTARFÉLAG" size={72} bg={YEL} rot={-2} />
      <Tag f={f} a={fo} x={300} y={680} text="LAUNAFÓLK" size={44} />
      {ICONS.map((ic) => <Tag key={ic.text} f={f} a={ic.at + 4} x={ic.x} y={1490} text={ic.text} size={ic.text.length > 6 ? 38 : 44} />)}
    </AbsoluteFill>
  );
};
