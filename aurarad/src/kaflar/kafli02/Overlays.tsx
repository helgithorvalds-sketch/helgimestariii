// Kafli 2's flat overlay layer, composed as Kafli 1's: word-by-word captions (Plus Jakarta Sans, uppercase, white with
// a plum stroke, the Skotlisti's words in #ffd23f; top 1390 on 3D shots, 1610 on the boards), Sóley's two questions on
// their coloured fields (the first held through the spliced pause until "Kári"), the number slams, the badges (18 ÁRA,
// MÁNAÐAMÓTIN, the missing −95.849 kr.), Kári's dream over the room (row 8), the agreement drifting past the till (row
// 18) and the explainer boards (boards/*.tsx), one family per file. Everything is a pure function of the frame and is
// timed from cues.ts, so each reaction lands 0-3 frames before its word; the boards build step by step on the words.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DISPLAY } from "../../fonts";
import { Slam } from "../../shared/overlays/Slam";
import { Badge } from "../../shared/overlays/Badge";
import { Captions } from "../../shared/overlays/Captions";
import { FieldCaption } from "../../shared/overlays/FieldCaption";
import { INK, ease, lin } from "../../shared/overlays/util";
import { shotAt } from "./story";
import { CAPTIONS, FIELDS, cue } from "./cues";
import { BoardSimi, BoardSamningur, DreamBubble, AgreementDrift, LABELS as SIMI } from "./boards/simi";
import { BoardPrent, BoardHlutar, BoardLina, LABELS as SEDILL } from "./boards/sedill";
import { BoardFramtid, BoardBaukur, LABELS as FRAMTID } from "./boards/framtid";
import { BoardFelag, LABELS as FELAG } from "./boards/felag";
import { BoardHlid, BoardDaemi, LABELS as SKATTUR } from "./boards/skattur";
import { BoardSkjoldur, BoardSkifur, BoardHelmingur, LABELS as AFSL } from "./boards/afslattur";
import { BoardNota, LABELS as NOTA } from "./boards/utborgad";
import { BoardBakhlid, BoardMotframlag, BoardVog, LABELS as MOT } from "./boards/motframlag";
import { BoardSamantekt, LABELS as SAMANTEKT } from "./boards/samantekt";

/** the slams by cue id (tests/kafli02.story.test.ts checks each text, and that it and its sub fit 1000 px) */
export const SLAMS = {
  "slam-481932": { text: "481.932 kr.", top: 200, size: 132, rot: -4, sub: "Á MÁNUÐI", subSize: 56 },
  "slam-386083": { text: "386.083 kr.", top: 150, size: 132, rot: -4 },
  "slam-481932b": { text: "481.932 kr.", top: 220, size: 132, rot: -3 },
  "slam-19277": { text: "19.277 kr.", top: 190, size: 140, rot: -4, sub: "Á MÁNUÐI", subSize: 56 },
  "slam-3374": { text: "3.374 kr.", top: 220, size: 150, rot: -4 },
  "slam-462655": { text: "462.655 kr.", top: 230, size: 132, rot: -3 },
  "slam-145690": { text: "145.690 kr.", top: 230, size: 132, rot: -4 },
  "slam-73198": { text: "73.198 kr.", top: 230, size: 140, rot: -3 },
  "slam-152": { text: "15,2 %", top: 230, size: 170, rot: -5 },
  "slam-386083b": { text: "386.083 kr.", top: 220, size: 132, rot: -4 },
  "slam-radstofun": { text: "RÁÐSTÖFUNARTEKJUR", top: 300, size: 84, rot: -4 },
  "slam-55422": { text: "+55.422 kr.", top: 190, size: 132, rot: -4, sub: "Á MÁNUÐI", subSize: 56 },
};
type SlamId = keyof typeof SLAMS;
/** the badges: her age (row 3), payday (row 5) */
export const BADGES = { "badge-18": { text: "18 ÁRA", digit: "18" }, "badge-manadamot": { text: "MÁNAÐAMÓTIN", digit: "1." } };
/** the sum that went missing (row 7): a red label held through the pause */
export const MISSING = "−95.849 kr.";
/** every string the overlay layer writes (tests/kafli02.story.test.ts checks each glyph is in the embedded faces):
 *  `display` in Plus Jakarta Sans (captions, slams, the fields, badges, the boards' tags), `sub` in Inter */
export const OVERLAY_TEXTS = {
  display: [...Object.values(SLAMS).map((s) => s.text), ...FIELDS.map((x) => x.text), ...Object.values(BADGES).flatMap((b) => [b.text, b.digit]), MISSING,
    ...SIMI, ...SEDILL, ...FRAMTID, ...FELAG, ...SKATTUR, ...AFSL, ...NOTA, ...MOT, ...SAMANTEKT],
  sub: Object.values(SLAMS).flatMap((s) => ("sub" in s ? [s.sub] : [])),
};
const SlamAt: React.FC<{ f: number; id: SlamId }> = ({ f, id }) => <Slam f={f} a={cue(id).a} b={cue(id).b} {...SLAMS[id]} />;

/** the missing sum: a red pill at the top, held from "næstum" through the pause */
const Missing: React.FC<{ f: number }> = ({ f }) => {
  const c = cue("badge-95849");
  if (f < c.a || f >= c.b) return null;
  const k = ease(f, c.a, c.a + 8), out = lin(f, c.b - 4, c.b);
  return (
    <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `rotate(-3deg) scale(${k})`, opacity: 1 - out }}>
      <div style={{ background: "#e8473f", border: `10px solid ${INK}`, borderRadius: 34, padding: "14px 44px", boxShadow: `0 12px 0 ${INK}`,
        fontFamily: DISPLAY, fontWeight: 800, fontSize: 88, color: "#fff", WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill" }}>{MISSING}</div>
    </div>
  );
};

/** caption top (px): lower on the boards, so the diagrams keep the middle of the frame */
export const captionTop = (f: number) => (shotAt(f).scene === "bord" ? 1610 : 1390);

/** the board for a row (null on the 3D shots) */
const Board: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  switch (row) {
    case 1: return <BoardSimi f={f} />;
    case 4: return <BoardSamningur f={f} />;
    case 10: return <BoardPrent f={f} />;
    case 11: return <BoardHlutar f={f} />;
    case 12: case 13: case 16: case 19: case 29: return <BoardLina f={f} row={row} />;
    case 14: return <BoardFramtid f={f} />;
    case 15: return <BoardBaukur f={f} />;
    case 17: return <BoardFelag f={f} />;
    case 20: return <BoardHlid f={f} />;
    case 21: case 22: case 23: return <BoardDaemi f={f} row={row} />;
    case 26: return <BoardSkjoldur f={f} />;
    case 27: return <BoardSkifur f={f} />;
    case 28: return <BoardHelmingur f={f} />;
    case 30: case 31: return <BoardNota f={f} row={row} />;
    case 32: return <BoardBakhlid f={f} />;
    case 33: return <BoardMotframlag f={f} />;
    case 35: return <BoardVog f={f} />;
    case 36: case 37: return <BoardSamantekt f={f} row={row} />;
    default: return null;
  }
};

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const s = shotAt(f), top = captionTop(f), row = s.row ?? 0;
  const field = CAPTIONS.find((c) => c.field && f >= c.a && f < c.b);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {s.scene === "bord" && <Board f={f} row={row} />}
      {row === 8 && <DreamBubble f={f} />}
      {row === 18 && <AgreementDrift f={f} />}
      {(Object.keys(BADGES) as (keyof typeof BADGES)[]).map((id) => <Badge key={id} f={f} a={cue(id).a} b={cue(id).b} text={BADGES[id].text} digit={BADGES[id].digit} />)}
      <Missing f={f} />
      {(Object.keys(SLAMS) as SlamId[]).map((id) => <SlamAt key={id} f={f} id={id} />)}
      {/* fit: long words (PERSÓNUAFSLÆTTINUM?) and the fields shrink to stay within 960 px, 60 px inside each edge */}
      {field ? <FieldCaption f={f} c={field} top={top} fit={960} /> : <Captions f={f} chunks={CAPTIONS} top={top} fit={960} />}
    </AbsoluteFill>
  );
};
