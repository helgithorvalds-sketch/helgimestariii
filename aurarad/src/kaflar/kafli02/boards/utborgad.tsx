// Kafli 2's take-home-pay boards (rows 30-31), in the pilot's board style: the stack that is left (386.083 kr.) splits
// four ways and an icon pops over each part on its word: food, the phone, the bus, the piggy bank for what she puts
// aside; then the same four under the RÁÐSTÖFUNARTEKJUR slam, ringed as hers to use. Content inside y 420-1560 (the
// slams own the top, the captions sit at 1610).
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { YEL, cl } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Stack, FoodBag, SmallPhone, Bus, Piggy } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["MATUR", "SÍMINN", "STRÆTÓ", "LAGT FYRIR", "386.083 kr."];
const XS = [150, 410, 670, 930], BASE = 1300, H = 720;

export const BoardNota: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("nota").a, m = cue("nota-mat").a;
  const ATS = [m, cue("nota-simi").a, cue("nota-straeto").a, cue("nota-lagt").a];
  const k = row > 30 ? 1 : pop(f, a, 8);
  // the stack splits into four on its way to the first word
  const sp = row > 30 ? 1 : interpolate(f, [m - 26, m - 4], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const ICONS = [<FoodBag key="m" />, <SmallPhone key="s" />, <Bus key="b" />, <g key="p" transform="scale(0.6)"><Piggy lock={1} /></g>];
  const TEXTS = ["MATUR", "SÍMINN", "STRÆTÓ", "LAGT FYRIR"];
  const ring = row === 31 ? pop(f, cue("slam-radstofun").a + 8, 12) : 0;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {sp <= 0 && <g transform={`translate(540 ${BASE})`}><Stack w={300} h={H * 0.7} /></g>}
        {sp > 0 && XS.map((x, i) => <g key={i} transform={`translate(${540 + (x - 540) * sp} ${BASE})`}><Stack w={300 - 120 * sp} h={H * 0.7 / (1 + 3 * sp) * (i === 0 ? 1.15 : i === 3 ? 0.9 : 1)} /></g>)}
        {XS.map((x, i) => { const ki = row > 30 ? 1 : pop(f, ATS[i], 9); return ki > 0 && <g key={i} transform={`translate(${x} ${BASE - 380}) scale(${1.05 * ki})`}>{ICONS[i]}</g>; })}
        {ring > 0 && <rect x={40} y={760} width={1000} height={600} rx={50} fill="none" stroke={YEL} strokeWidth={14} strokeDasharray="34 20" opacity={ring} transform={`translate(540 1060) scale(${0.9 + 0.1 * ring}) translate(-540 -1060)`} />}
      </svg>
      {sp <= 0 && <Tag f={f} a={a + 6} x={540} y={BASE - H * 0.7 - 70} text="386.083 kr." size={52} bg={YEL} />}
      {XS.map((x, i) => <Tag key={i} f={f} a={row > 30 ? 0 : ATS[i] + 4} x={x} y={BASE + 70} text={TEXTS[i]} size={TEXTS[i].length > 6 ? 36 : 42} />)}
    </AbsoluteFill>
  );
};
