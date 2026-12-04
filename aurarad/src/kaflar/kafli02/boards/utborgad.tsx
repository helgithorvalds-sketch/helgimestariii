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
const XS = [190, 397, 683, 890], BASE = 1250, H = 720;
/** a label's width (px, estimated for the display face at `size`) and its x kept 60 px inside the frame */
const LS = 36, lw = (t: string) => t.length * LS * 0.68 + 68, lx = (x: number, t: string) => Math.min(1020 - lw(t) / 2, Math.max(60 + lw(t) / 2, x));

export const BoardNota: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("nota").a, m = cue("nota-mat").a;
  const ATS = [m, cue("nota-simi").a, cue("nota-straeto").a, cue("nota-lagt").a];
  const k = row > 30 ? 1 : pop(f, a, 8);
  // the stack splits into four on its way to the first word
  const sp = row > 30 ? 1 : interpolate(f, [m - 26, m - 4], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  // each icon's own scale (the bus and the bank are wide): kept 60 px inside the frame and clear of each other
  const ICONS = [<g key="m" transform="scale(1.4)"><FoodBag /></g>, <g key="s" transform="scale(1.4)"><SmallPhone /></g>, <g key="b" transform="scale(1.0)"><Bus /></g>, <g key="p" transform="translate(18 0) scale(0.63)"><Piggy lock={1} /></g>];
  const TEXTS = ["MATUR", "SÍMINN", "STRÆTÓ", "LAGT FYRIR"];
  const ring = row === 31 ? pop(f, cue("slam-radstofun").a + 8, 12) : 0;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      {/* row 31: the whole picture shrinks a little as the ring comes round it, so the ring fits inside the margins */}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 - 0.14 * ring})`, transformOrigin: "540px 1080px" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {sp <= 0 && <g transform={`translate(540 ${BASE})`}><Stack w={300} h={H * 0.7} /></g>}
        {sp > 0 && XS.map((x, i) => <g key={i} transform={`translate(${540 + (x - 540) * sp} ${BASE})`}><Stack w={300 - 120 * sp} h={H * 0.7 / (1 + 3 * sp) * (i === 0 ? 1.15 : i === 3 ? 0.9 : 1)} /></g>)}
        {XS.map((x, i) => { const ki = row > 30 ? 1 : pop(f, ATS[i], 9); return ki > 0 && <g key={i} transform={`translate(${x} ${BASE - 420}) scale(${ki})`}>{ICONS[i]}</g>; })}
      </svg>
      {sp <= 0 && <Tag f={f} a={a + 6} x={540} y={BASE - H * 0.7 - 70} text="386.083 kr." size={52} bg={YEL} />}
      {/* the labels zigzag (every other one lower) so the four fit side by side */}
      {XS.map((x, i) => <Tag key={i} f={f} a={row > 30 ? 0 : ATS[i] + 4} x={lx(x, TEXTS[i])} y={BASE + 60 + (i % 2) * 76} text={TEXTS[i]} size={LS} />)}
      </div>
      {ring > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={70} y={640} width={940} height={860} rx={50} fill="none" stroke={YEL} strokeWidth={14} strokeDasharray="34 20" opacity={ring} transform={`translate(540 1080) scale(${0.9 + 0.1 * ring}) translate(-540 -1080)`} />
      </svg>}
    </AbsoluteFill>
  );
};
