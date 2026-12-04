// Kafli 2's summary board (rows 36-37), in the pilot's board style (Kafli 1's samantekt): the payslip large on
// "launaseðill", its top line lit on "heildarlaun" (HEILDARLAUN, FYRIR FRÁDRÁTT; row 36); as row 37 opens it shrinks
// into the first of five rows, each popped in on its word: the
// three deductions, each with its picture (the pension's piggy bank, the union's table, the state's coffer; row 37),
// and at the foot what is left, ÚTBORGUÐ LAUN, the coin stack. Content inside y 420-1560 (the captions sit at 1610).
import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, ease, lin } from "../../../shared/overlays/util";
import { SHOTS } from "../story";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Payslip, Piggy, Figure, Coffer, Stack, NAVY_L } from "./icons";

/** the strings this board writes (the glyph check) */
export const LABELS = ["LAUNASEÐILL", "HEILDARLAUN", "FYRIR FRÁDRÁTT", "− LÍFEYRISSJÓÐUR", "− FÉLAGSGJALD", "− STAÐGREIÐSLA", "ÚTBORGUÐ LAUN"];

export const BoardSamantekt: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("samantekt").a, k = pop(f, a, 8);
  const ROWS = [
    { at: cue("samantekt-heild").a, y: 600, title: "HEILDARLAUN", sub: "FYRIR FRÁDRÁTT", bg: "#ffd23f", icon: null },
    { at: cue("samantekt-lif").a, y: 840, title: "− LÍFEYRISSJÓÐUR", bg: "#fff", icon: <g transform="translate(40 0) scale(0.7)"><Piggy /></g> },
    { at: cue("samantekt-felag").a, y: 1040, title: "− FÉLAGSGJALD", bg: "#fff", icon: <g transform="scale(0.9)"><g transform="translate(-70 0)"><Figure col="#2e7d5b" /></g><g transform="translate(70 0)"><Figure col="#c8402f" /></g><rect x={-125} y={60} width={250} height={40} rx={8} fill="#8a5a3a" stroke={INK} strokeWidth={8} /></g> },
    { at: cue("samantekt-skattur").a, y: 1240, title: "− STAÐGREIÐSLA", bg: "#fff", icon: <g transform="scale(1.1)"><Coffer /></g> },
    { at: cue("samantekt-utborgad").a, y: 1450, title: "ÚTBORGUÐ LAUN", bg: "#ffd23f", icon: <g transform="translate(0 90)"><Stack w={180} h={180} /></g> },
  ];
  // the payslip: large in the middle on "launaseðill" (row 36), its top line lit on "heildarlaun"; it shrinks into the
  // first row's slot as row 37 opens, and HEILDARLAUN with it
  const s37 = SHOTS.find((s) => s.row === 37)!.a;
  const ps = pop(f, cue("samantekt-slip").a, 9), mv = row > 36 ? ease(f, s37, s37 + 16) : 0;
  const px = 540 + (190 - 540) * mv, py = 980 + (600 - 980) * mv, sc = 0.95 + (0.3 - 0.95) * mv;
  const lit0 = row > 36 ? 1 : lin(f, ROWS[0].at, ROWS[0].at + 10);
  const tx = (i: number) => (i === 0 ? 540 + 120 * mv : 660), ty = (i: number, y: number) => (i === 0 ? y + (1 - mv) * (470 - 566) : y);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* the rule between the deductions and what is left */}
        {pop(f, ROWS[4].at, 9) > 0 && <path d="M 90 1340 L 990 1340" stroke={NAVY_L} strokeWidth={10} strokeLinecap="round" />}
        {ROWS.map((r) => { const kr = pop(f, r.at, 9); return kr > 0 && r.icon && <g key={r.title} transform={`translate(190 ${r.y}) scale(${kr})`}>{r.icon}</g>; })}
        {(row > 36 || ps > 0) && <g transform={`translate(${px} ${py}) scale(${sc * (row > 36 ? 1 : ps)}) translate(-410 -390)`}><Payslip lit={[lit0]} dim={0.3 * lit0} /></g>}
      </svg>
      {ROWS.map((r, i) => <React.Fragment key={r.title}>
        <Tag f={f} a={row > 36 && i === 0 ? 0 : r.at + 4} x={tx(i)} y={ty(i, r.y - (r.sub ? 34 : 0))} text={r.title} size={r.title.length > 13 ? 46 : 54} bg={r.bg} />
        {r.sub && <Tag f={f} a={row > 36 ? 0 : r.at + 10} x={tx(i)} y={ty(i, r.y + 54)} text={r.sub} size={40} />}
      </React.Fragment>)}
    </AbsoluteFill>
  );
};
