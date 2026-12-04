// Kafli 1's summary board (row 38), in the pilot's board style: SKATTAR at the top, then three rows, each popped in on
// its word: the price tag (VIRÐISAUKASKATTUR, Í VERÐINU), the payslip (TEKJUSKATTUR, AF LAUNUNUM), the shield
// (PERSÓNUAFSLÁTTUR, LÆKKAR SKATTINN). Content inside y 420-1560 (the captions sit at 1610).
import React from "react";
import { AbsoluteFill } from "remotion";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { PriceTag, Payslip, Shield, GameBox } from "./icons";

/** the strings this board writes (the glyph check) */
export const LABELS = ["SKATTAR", "VIRÐISAUKASKATTUR", "Í VERÐINU", "TEKJUSKATTUR", "AF LAUNUNUM", "PERSÓNUAFSLÁTTUR", "LÆKKAR SKATTINN", "VSK"];

export const BoardSamantekt: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("samantekt").a, k = pop(f, a, 8);
  const ROWS = [
    { at: cue("samantekt-vsk").a, y: 700, title: "VIRÐISAUKASKATTUR", sub: "Í VERÐINU", icon: <g transform="scale(0.85)"><PriceTag w={200} h={290} lid={1} inside="VSK"><g transform="scale(0.5)"><GameBox /></g></PriceTag></g> },
    { at: cue("samantekt-tekju").a, y: 1035, title: "TEKJUSKATTUR", sub: "AF LAUNUNUM", icon: <g transform="rotate(-5) scale(1.15)"><Payslip /></g> },
    { at: cue("samantekt-afslattur").a, y: 1370, title: "PERSÓNUAFSLÁTTUR", sub: "LÆKKAR SKATTINN", icon: <g transform="scale(1.0)"><Shield /></g> },
  ];
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {ROWS.map((r) => { const kr = pop(f, r.at, 9); return kr > 0 && <g key={r.title} transform={`translate(${190} ${r.y}) scale(${1.22 * kr})`}>{r.icon}</g>; })}
      </svg>
      <Tag f={f} a={a + 4} x={540} y={440} text="SKATTAR" size={74} bg={"#fff"} rot={-2} />
      {ROWS.map((r) => <React.Fragment key={r.title}>
        <Tag f={f} a={r.at + 4} x={670} y={r.y - 50} text={r.title} size={r.title.length > 13 ? 50 : 60} bg={"#ffd23f"} />
        <Tag f={f} a={r.at + 10} x={670} y={r.y + 58} text={r.sub} size={46} />
      </React.Fragment>)}
    </AbsoluteFill>
  );
};
