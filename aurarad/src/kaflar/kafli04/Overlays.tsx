// Kafli 4's flat overlay layer, composed as the pilot's (kafli01/Overlays.tsx): word-by-word captions (Plus Jakarta
// Sans, uppercase, white with a plum stroke, the Skotlisti's words in #ffd23f; top 1390 on 3D shots, 1610 on the
// boards), the questions on their coloured fields (Kári's "Mestu máli?" held through the spliced pause until
// "Einmitt"), the number slams, the badges (40+ ár, the 1st of the month, the ball's sum at 27 and 47 on the hill), the
// footnote under the 5.600 kr., the age signs drawn flat over row 18's slope, and the explainer boards (boards/*.tsx),
// one family per file. Everything is a pure
// function of the frame and is timed from cues.ts, so each reaction lands 0-3 frames before its word; the boards build
// step by step on the words that explain them.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SANS } from "../../fonts";
import { Slam } from "../../shared/overlays/Slam";
import { Badge } from "../../shared/overlays/Badge";
import { Captions } from "../../shared/overlays/Captions";
import { FieldCaption } from "../../shared/overlays/FieldCaption";
import { INK, ease, lin } from "../../shared/overlays/util";
import { shotAt, stateAt } from "./story";
import { CAPTIONS, FIELDS, cue } from "./cues";
import { BoardLaun, BoardSpurning, BoardElli, LABELS as SJODUR } from "./boards/sjodur";
import { BoardTurn, BoardMann, BoardSulur, LABELS as TOLUR } from "./boards/tolur";
import { BoardSnjor, BoardFotur, BoardLag, LABELS as SNJOR } from "./boards/snjor";
import { BoardFjarfest, BoardDaemi, BoardVerdb, LABELS as AVOXTUN } from "./boards/avoxtun";
import { BoardTrygging, BoardSamtrygging, LABELS as TRYGGING } from "./boards/trygging";
import { BoardThjodin, LABELS as THJODIN } from "./boards/thjodin";
import { BoardSaman, BoardThrju, LABELS as SAMANTEKT } from "./boards/samantekt";
import { SignsOverlay, LABELS as SKILTI } from "./boards/skilti";

/** the slams by cue id (tests/kafli04.story.test.ts checks each text, and that it and its sub fit 1000 px) */
export const SLAMS = {
  "slam-8878": { text: "≈ 9.000", top: 210, size: 150, rot: -4, sub: "MILLJARÐAR KRÓNA", subSize: 56 },
  "slam-225": { text: "≈ 22,5 milljónir", top: 200, size: 98, rot: -3, sub: "KRÓNA Á HVERN ÍSLENDING", subSize: 48 },
  "slam-155": { text: "15,5 %", top: 190, size: 180, rot: -4, sub: "AF LAUNUNUM", subSize: 56 },
  "slam-1000": { text: "1.000 kr.", top: 220, size: 150, rot: -4 },
  "slam-5600": { text: "≈ 5.600 kr.", top: 230, size: 132, rot: -3 },
};
type SlamId = keyof typeof SLAMS;
/** the badges by cue id: a pill with a calendar (its digit) or a clock */
export const BADGES = {
  "badge-40": { text: "40+ ÁR", icon: "calendar", digit: "40" },
  "badge-1": { text: "1. HVERS MÁNAÐAR", icon: "calendar", digit: "1" },
  "badge-1400": { text: "27 ÁRA: ≈ 1.400 kr.", icon: "clock" },
  "badge-2800": { text: "47 ÁRA: ≈ 2.800 kr.", icon: "clock" },
} as const;
type BadgeId = keyof typeof BADGES;
/** the footnote under the 5.600 kr. (row 24), in Inter */
export const FOOTNOTE = "3,5 % raunávöxtun á núverandi verðlagi; ávöxtun er ekki tryggð";
/** every string the overlay layer writes (tests/kafli04.story.test.ts checks each glyph is in the embedded faces):
 *  `display` in Plus Jakarta Sans (captions, slams, badges, the fields, the boards' tags), `sub` in Inter */
export const OVERLAY_TEXTS = {
  display: [...Object.values(SLAMS).map((s) => s.text), ...Object.values(BADGES).map((b) => b.text), ...FIELDS.map((x) => x.text),
    ...SJODUR, ...TOLUR, ...SNJOR, ...AVOXTUN, ...TRYGGING, ...THJODIN, ...SAMANTEKT, ...SKILTI],
  sub: [...Object.values(SLAMS).flatMap((s) => ("sub" in s ? [s.sub] : [])), FOOTNOTE],
};
const SlamAt: React.FC<{ f: number; id: SlamId }> = ({ f, id }) => <Slam f={f} a={cue(id).a} b={cue(id).b} {...SLAMS[id]} fit />;
/** a badge's set width (px): its text (Badge sets it at 86 px, ~0.62 em a glyph), the icon, the gap, the padding and
 *  the border; and the scale that keeps it 60 px from both edges (the shared Badge has no size of its own) */
export const badgeWidth = (text: string) => 0.62 * 86 * text.length + 92 + 26 + 88 + 20;
export const badgeScale = (text: string) => Math.min(1, 960 / badgeWidth(text));
const BadgeAt: React.FC<{ f: number; id: BadgeId }> = ({ f, id }) => {
  const b = BADGES[id];
  return (
    <AbsoluteFill style={{ transform: `scale(${badgeScale(b.text)})`, transformOrigin: "540px 270px" }}>
      <Badge f={f} a={cue(id).a} b={cue(id).b} text={b.text} icon={b.icon} {...("digit" in b ? { digit: b.digit } : {})} />
    </AbsoluteFill>
  );
};
/** the footnote: small, on a dark pill under the captions */
const Footnote: React.FC<{ f: number }> = ({ f }) => {
  const c = cue("fotnota");
  if (f < c.a || f >= c.b) return null;
  const k = ease(f, c.a + 6, c.a + 14), out = lin(f, c.b - 5, c.b);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1700, display: "flex", justifyContent: "center", opacity: k * (1 - out) }}>
      <div style={{ maxWidth: 960, boxSizing: "border-box", textAlign: "center", background: "rgba(13,20,48,0.78)", border: `5px solid ${INK}`, borderRadius: 18, padding: "10px 24px", fontFamily: SANS, fontWeight: 700, fontSize: 28, lineHeight: 1.25, color: "#fff" }}>{FOOTNOTE}</div>
    </div>
  );
};

/** on the 3D shots, a soft dark ellipse behind the caption band, so white words keep their edge on white snow and
 *  yellow ones on Amma's yellow sofa (darker in the living room, where the sofa sits right behind the band) */
const SnowShade: React.FC<{ top: number; a: number }> = ({ top, a }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: top - 60, height: 280, background: `radial-gradient(ellipse 62% 46% at 50% 50%, rgba(20,26,56,${a}), rgba(20,26,56,0) 100%)` }} />
);

/** caption top (px): lower on the boards, so the diagrams keep the middle of the frame */
export const captionTop = (f: number) => (shotAt(f).scene === "bord" ? 1610 : 1390);

/** the board for a row (null on the 3D shots) */
const Board: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  switch (row) {
    case 1: return <BoardLaun f={f} />;
    case 2: return <BoardSpurning f={f} />;
    case 6: return <BoardElli f={f} />;
    case 9: return <BoardTurn f={f} />;
    case 10: return <BoardMann f={f} />;
    case 11: return <BoardSulur f={f} />;
    case 15: return <BoardSnjor f={f} />;
    case 16: case 17: return <BoardFotur f={f} row={row} />;
    case 19: return <BoardFjarfest f={f} />;
    case 20: return <BoardLag f={f} />;
    case 21: return <BoardDaemi f={f} />;
    case 22: return <BoardVerdb f={f} />;
    case 27: return <BoardTrygging f={f} />;
    case 28: case 29: case 30: return <BoardSamtrygging f={f} row={row} />;
    case 33: case 34: case 35: return <BoardThjodin f={f} row={row} />;
    case 37: return <BoardSaman f={f} />;
    case 38: return <BoardThrju f={f} />;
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
      {(Object.keys(BADGES) as BadgeId[]).map((id) => <BadgeAt key={id} f={f} id={id} />)}
      {(Object.keys(SLAMS) as SlamId[]).map((id) => <SlamAt key={id} f={f} id={id} />)}
      <Footnote f={f} />
      {s.scene !== "bord" && <SnowShade top={top} a={s.scene === "stofa" ? 0.82 : 0.42} />}
      {row === 18 && <SignsOverlay signs={stateAt(s.id, f).signs} />}
      {field ? <FieldCaption f={f} c={field} top={top} fit={960} /> : <Captions f={f} chunks={CAPTIONS} top={top} fit={960} />}
    </AbsoluteFill>
  );
};
