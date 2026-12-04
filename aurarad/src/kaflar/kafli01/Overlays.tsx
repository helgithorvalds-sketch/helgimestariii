// Kafli 1's flat overlay layer, composed as the pilot's (natturufraedi kafli01/Overlays.tsx): word-by-word captions
// (Plus Jakarta Sans, uppercase, white with a plum stroke, the Skotlisti's words in #ffd23f; top 1390 on 3D shots, 1610
// on the boards), Kári's two questions on their coloured fields (the second held through the spliced pause until
// "Ekki"), the number slams, the street's service chips (row 14) and the explainer boards (boards/*.tsx), one family per
// file. Everything is a pure function of the frame and is timed from cues.ts, so each reaction lands 0-3 frames before
// its word; the boards build step by step on the words that explain them.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Slam } from "../../shared/overlays/Slam";
import { Captions } from "../../shared/overlays/Captions";
import { FieldCaption } from "../../shared/overlays/FieldCaption";
import { shotAt } from "./story";
import { CAPTIONS, FIELDS, cue } from "./cues";
import { BoardSkipting, BoardVerdmidi, BoardThrir, LABELS as VSK } from "./boards/vsk";
import { BoardPitsa, LABELS as PITSA } from "./boards/pitsa";
import { ServiceChips, LABELS as CHIPS } from "./boards/thjonusta";
import { BoardHjol, BoardSjukrahus, BoardKostnadur, LABELS as HJOL } from "./boards/hjol";
import { BoardTekjur, BoardThrep, BoardDaemi, LABELS as THREP } from "./boards/threp";
import { BoardSkjoldur, BoardFradrattur, LABELS as AFSL } from "./boards/afslattur";
import { BoardSleppur, BoardMaelir, LABELS as SLEPPUR } from "./boards/sleppur";
import { BoardAra, BoardBanki, LABELS as RETTUR } from "./boards/rettur";
import { BoardSamantekt, LABELS as SAMANTEKT } from "./boards/samantekt";

/** the slams by cue id (tests/kafli01.story.test.ts checks each text, and that it and its sub fit 1000 px) */
export const SLAMS = {
  "slam-10000": { text: "10.000 kr.", top: 230, size: 150, rot: -4 },
  "slam-1935": { text: "1.935 kr.", top: 150, size: 140, rot: -3, sub: "TIL RÍKISINS", subSize: 52 },
  "slam-dyrt": { text: "ANSI DÝRT", top: 130, size: 150, rot: -5, col: "#ffffff" },
  "slam-tekjuskattur": { text: "TEKJUSKATTUR", top: 330, size: 128, rot: -4 },
  "slam-400": { text: "400.000 kr.", top: 190, size: 140, rot: -3 },
  "slam-3149": { text: "31,49 %", top: 190, size: 150, rot: -4 },
  "slam-126": { text: "≈ 126.000 kr.", top: 230, size: 118, rot: -3 },
  "slam-72492": { text: "72.492 kr.", top: 200, size: 150, rot: -4, sub: "Á MÁNUÐI", subSize: 60 },
  "slam-53": { text: "≈ 53.000 kr.", top: 220, size: 124, rot: -3 },
  "slam-0": { text: "0 kr.", top: 200, size: 200, rot: -5 },
};
type SlamId = keyof typeof SLAMS;
/** every string the overlay layer writes (tests/kafli01.story.test.ts checks each glyph is in the embedded faces):
 *  `display` in Plus Jakarta Sans (captions, slams, the fields, the boards' tags and the chips), `sub` in Inter */
export const OVERLAY_TEXTS = {
  display: [...Object.values(SLAMS).map((s) => s.text), ...FIELDS.map((x) => x.text),
    ...VSK, ...PITSA, ...CHIPS, ...HJOL, ...THREP, ...AFSL, ...SLEPPUR, ...RETTUR, ...SAMANTEKT],
  sub: Object.values(SLAMS).flatMap((s) => ("sub" in s ? [s.sub] : [])),
};
const SlamAt: React.FC<{ f: number; id: SlamId }> = ({ f, id }) => <Slam f={f} a={cue(id).a} b={cue(id).b} {...SLAMS[id]} fit />;

/** caption top (px): lower on the boards, so the diagrams keep the middle of the frame */
export const captionTop = (f: number) => (shotAt(f).scene === "bord" ? 1610 : 1390);

/** the board for a row (null on the 3D shots) */
const Board: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  switch (row) {
    case 4: return <BoardSkipting f={f} />;
    case 5: return <BoardVerdmidi f={f} />;
    case 7: return <BoardThrir f={f} />;
    case 10: case 11: case 12: case 13: return <BoardPitsa f={f} />;
    case 15: return <BoardHjol f={f} />;
    case 16: return <BoardSjukrahus f={f} />;
    case 17: return <BoardKostnadur f={f} />;
    case 19: case 20: return <BoardTekjur f={f} />;
    case 21: case 22: return <BoardThrep f={f} row={row} />;
    case 23: return <BoardDaemi f={f} />;
    case 26: case 27: case 28: return <BoardSkjoldur f={f} row={row} />;
    case 29: case 30: return <BoardFradrattur f={f} row={row} />;
    case 33: case 34: return <BoardSleppur f={f} row={row} />;
    case 35: return <BoardMaelir f={f} />;
    case 36: return <BoardAra f={f} />;
    case 37: return <BoardBanki f={f} />;
    case 38: return <BoardSamantekt f={f} />;
    default: return null;
  }
};

/** the words of a slam or caption, for telling when a caption only repeats the slam on screen */
const wordsOf = (t: string) => t.toUpperCase().split(/[^0-9A-ZÁÐÉÍÓÚÝÞÆÖ]+/).filter((w) => w.length > 1);
/** a caption chunk is hidden while a slam showing one of its words is up (DÝRT under ANSI DÝRT, TEKJUSKATTUR twice) */
const repeatsSlam = (f: number, text: string) => {
  const w = wordsOf(text);
  return (Object.keys(SLAMS) as SlamId[]).some((id) => f >= cue(id).a && f < cue(id).b && wordsOf(SLAMS[id].text).some((x) => w.includes(x)));
};

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const s = shotAt(f), top = captionTop(f), row = s.row ?? 0;
  const field = CAPTIONS.find((c) => c.field && f >= c.a && f < c.b);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {s.scene === "bord" && <Board f={f} row={row} />}
      {row === 14 && <ServiceChips f={f} />}
      {(Object.keys(SLAMS) as SlamId[]).map((id) => <SlamAt key={id} f={f} id={id} />)}
      {field ? <FieldCaption f={f} c={field} top={top} /> : <Captions f={f} chunks={CAPTIONS.filter((c) => !(f >= c.a && f < c.b && repeatsSlam(f, c.text)))} top={top} />}
    </AbsoluteFill>
  );
};
