// Kafli 3's flat overlay layer, composed as Kafli 1's: word-by-word captions (Plus Jakarta Sans, uppercase, white with a
// plum stroke, the Skotlisti's words in #ffd23f; top 1390 on 3D shots, 1610 on the boards and the phone), the three
// questions on their coloured fields (Sóley's second held through the spliced pause until "Af"), the number slams, the
// chips over the 3D shots and the explainer boards and phone close-ups (boards/*.tsx), one family per file. Everything
// is a pure function of the frame and is timed from cues.ts, so each reaction lands 0-3 frames before its word; the
// boards build step by step on the words that explain them.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Slam } from "../../shared/overlays/Slam";
import { Captions } from "../../shared/overlays/Captions";
import { FieldCaption } from "../../shared/overlays/FieldCaption";
import { shotAt } from "./story";
import { CAPTIONS, FIELDS, cue } from "./cues";
import { BoardUpprifjun, BoardAr, BoardSextan, BoardUpphaed, BoardOnotad, LABELS as AFSL } from "./boards/afslattur";
import { BoardSedlar, LABELS as SEDLAR } from "./boards/sedlar";
import { BoardInneign, BoardVefur, BoardAminning, LABELS as SIMI } from "./boards/simi";
import { BoardKari, BoardMaelir, BoardSamanburdur, LABELS as DAEMI } from "./boards/daemi";
import { BoardLas, BoardLaunagr, BoardSoley, LABELS as LYKILL } from "./boards/lykill";
import { BoardUppgjor, LABELS as UPPGJOR } from "./boards/uppgjor";
import { BoardBorn, LABELS as BORN } from "./boards/born";
import { BoardSafn, BoardLeidir, LABELS as SAMANTEKT } from "./boards/samantekt";
import { Chips, LABELS as CHIPS } from "./boards/merki";

/** the slams by cue id (tests/kafli03.story.test.ts checks each text, and that it and its sub fit 1000 px) */
export const SLAMS = {
  "slam-404823": { text: "404.823 kr.", top: 200, size: 132, rot: -4, sub: "Á MÁNUÐI", subSize: 56 },
  "slam-50": { text: "≈ 50.000 kr.", top: 170, size: 120, rot: -3 },
  "slam-0kari": { text: "0 kr.", top: 170, size: 180, rot: 4 },
  "slam-72492": { text: "72.492 kr.", top: 190, size: 140, rot: -4, sub: "Á MÁNUÐI", subSize: 60 },
  "slam-434952": { text: "434.952 kr.", top: 190, size: 128, rot: -3 },
  "slam-0sumar": { text: "0 kr.", top: 110, size: 170, rot: -5 },
  "slam-300": { text: "300.000 kr.", top: 170, size: 128, rot: -3, sub: "Á ÁRI", subSize: 60 },
  "slam-6": { text: "6 %", top: 200, size: 200, rot: -5 },
};
type SlamId = keyof typeof SLAMS;
/** every string the overlay layer writes (tests/kafli03.story.test.ts checks each glyph is in the embedded faces):
 *  `display` in Plus Jakarta Sans (captions, slams, the fields, the boards' tags, the chips), `sub` in Inter */
export const OVERLAY_TEXTS = {
  display: [...Object.values(SLAMS).map((s) => s.text), ...FIELDS.map((x) => x.text),
    ...AFSL, ...SEDLAR, ...SIMI, ...DAEMI, ...LYKILL, ...UPPGJOR, ...BORN, ...SAMANTEKT, ...CHIPS],
  sub: Object.values(SLAMS).flatMap((s) => ("sub" in s ? [s.sub] : [])),
};
const SlamAt: React.FC<{ f: number; id: SlamId }> = ({ f, id }) => <Slam f={f} a={cue(id).a} b={cue(id).b} {...SLAMS[id]} />;

/** the flat shots: the boards and the phone close-ups */
const flat = (scene: string) => scene === "bord" || scene === "simi";
/** caption top (px): lower on the flat shots, so the diagrams keep the middle of the frame */
export const captionTop = (f: number) => (flat(shotAt(f).scene) ? 1610 : 1390);

/** the board for a row (null on the 3D shots) */
const Board: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  switch (row) {
    case 1: return <BoardUpprifjun f={f} />;
    case 2: return <BoardAr f={f} />;
    case 6: return <BoardSedlar f={f} />;
    case 9: return <BoardSextan f={f} />;
    case 10: return <BoardUpphaed f={f} />;
    case 11: case 12: return <BoardOnotad f={f} row={row} />;
    case 13: case 14: case 15: return <BoardInneign f={f} row={row} />;
    case 16: return <BoardKari f={f} />;
    case 17: case 18: return <BoardMaelir f={f} row={row} />;
    case 19: return <BoardSamanburdur f={f} />;
    case 22: return <BoardLas f={f} />;
    case 23: return <BoardLaunagr f={f} />;
    case 24: return <BoardVefur f={f} />;
    case 25: return <BoardSoley f={f} />;
    case 27: case 28: return <BoardUppgjor f={f} row={row} />;
    case 31: case 32: case 33: return <BoardBorn f={f} row={row} />;
    case 34: return <BoardSafn f={f} />;
    case 35: return <BoardLeidir f={f} />;
    case 36: return <BoardAminning f={f} />;
    default: return null;
  }
};

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const s = shotAt(f), top = captionTop(f), row = s.row ?? 0;
  const field = CAPTIONS.find((c) => c.field && f >= c.a && f < c.b);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {flat(s.scene) && <Board f={f} row={row} />}
      <Chips f={f} />
      {(Object.keys(SLAMS) as SlamId[]).map((id) => <SlamAt key={id} f={f} id={id} />)}
      {field ? <FieldCaption f={f} c={field} top={top} fit={960} /> : <Captions f={f} chunks={CAPTIONS} top={top} fit={960} />}
    </AbsoluteFill>
  );
};
