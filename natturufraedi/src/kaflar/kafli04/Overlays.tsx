// Kafli 4's flat overlay layer, composed as the pilot's (kafli01/Overlays.tsx): word-by-word captions (Plus Jakarta
// Sans, uppercase, white with a plum stroke, highlights in #ffd23f; top 1390 on 3D shots, 1610 on boards), the two
// questions on their coloured fields (AF HVERJU?, HORFIN?), the prediction question held through the pause, the
// PRUMP?!, ≈ 70 HÚS, 400 m and > 5 HALLGRÍMSKIRKJUR slams, the 1930 and 1943 badges, the HÆTTULAUS stamp, the HEITAR!
// burst, Kári's gasp in an inset over the stacked churches, the hall's HREYFIORKA → RAFORKA tag and the explainer
// boards (boards/*.tsx). Everything is a pure function of the frame and is timed from cues.ts, so each reaction lands
// 0-3 frames before its word.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Slam } from "../../shared/overlays/Slam";
import { Burst } from "../../shared/overlays/Burst";
import { Stamp } from "../../shared/overlays/Stamp";
import { Badge } from "../../shared/overlays/Badge";
import { Captions } from "../../shared/overlays/Captions";
import { FieldCaption } from "../../shared/overlays/FieldCaption";
import { Arrow, PenPic, Tag, pop, sh } from "../../shared/overlays/board";
import { INK, YEL, lin } from "../../shared/overlays/util";
import { drawKari } from "../../shared/cast/recurring";
import type { Expr } from "../../shared/look/toon";
import { shotAt } from "./story";
import { CAPTIONS, FIELDS, PAUSE_Q, cue } from "./cues";
import { BoardKort, LABELS as KORT } from "./boards/kort";
import { BoardKvika, BoardThradur, LABELS as JORD } from "./boards/jord";
import { BoardNef, LABELS as NEF } from "./boards/nef";
import { BoardStjarna, BoardForm, LABELS as STJARNA } from "./boards/stjarna";
import { BoardMetrar, BoardLiking, LABELS as BREKKA } from "./boards/brekka";
import { BoardKedja, LABELS as KEDJA } from "./boards/kedja";

/** the slams by cue id (tests/kafli04.story.test.ts checks each text and sub fits 1000 px at its size) */
export const SLAMS = {
  "slam-prump": { text: "PRUMP?!", top: 230, size: 170, rot: -6 },
  "slam-70": { text: "≈ 70 HÚS", top: 190, size: 160, rot: -4 },
  "slam-400": { text: "400 m", top: 170, size: 230, rot: -4, col: "#ffffff" },
  "slam-kirkjur": { text: "> 5", top: 50, size: 230, rot: -5, sub: "HALLGRÍMSKIRKJUR", subSize: 64 },
};
/** the bursts by cue id: their words at their sizes (each word inside its star's body); the hot brakes' sits high, over the sky,
 *  clear of Sóley's face */
export const BURSTS: Record<string, { text: string; size: number; col?: string; cy?: number }> = {
  "burst-heitar": { text: "HEITAR!", size: 110, cy: 200 },
};
const BADGES = { y1930: "1930", y1943: "1943" }, STAMP = "HÆTTULAUS", HALL = ["HREYFIORKA", "RAFORKA"];
/** every string the overlay layer writes (tests/kafli04.story.test.ts checks each glyph is in the embedded faces):
 *  `display` in Plus Jakarta Sans (captions, slams, bursts, badges, the stamp, the fields, the hall's tags, the boards'
 *  labels), `sub` in Inter */
export const OVERLAY_TEXTS = {
  display: [...Object.values(SLAMS).map((s) => s.text), ...Object.values(BURSTS).map((b) => b.text), ...Object.values(BADGES), STAMP, ...HALL,
    ...KORT, ...JORD, ...NEF, ...STJARNA, ...BREKKA, ...KEDJA, ...FIELDS.map((x) => x.text), PAUSE_Q],
  sub: Object.values(SLAMS).flatMap((s) => ("sub" in s ? [s.sub] : [])),
};
const SlamAt: React.FC<{ f: number; id: keyof typeof SLAMS }> = ({ f, id }) => <Slam f={f} a={cue(id).a} b={cue(id).b} {...SLAMS[id]} />;
const BurstAt: React.FC<{ f: number; id: string }> = ({ f, id }) => <Burst f={f} a={cue(id).a} dur={cue(id).b - cue(id).a} {...BURSTS[id]} />;
const BadgeAt: React.FC<{ f: number; id: string; text: string }> = ({ f, id, text }) => <Badge f={f} a={cue(id).a} b={cue(id).b} text={text} digit="" />;

/** caption top (px): lower on the boards, so the diagrams keep the middle of the frame */
export const captionTop = (f: number) => (shotAt(f).scene === "bord" ? 1610 : 1390);

/** Kári in a round inset for his cue's run: gaping at the stacked churches (row 27) */
const KariInset: React.FC<{ f: number; id: string; expr: Expr; x: number; y: number; rot: number }> = ({ f, id, expr, x, y, rot }) => {
  const c = cue(id);
  if (f < c.a || f >= c.b) return null;
  const out = lin(f, c.b - 5, c.b);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 330, height: 330, borderRadius: 999, overflow: "hidden", background: "#e9d7b8",
      border: `12px solid ${INK}`, boxShadow: sh(12), transform: `scale(${pop(f, c.a, 8) * (1 - 0.3 * out)}) rotate(${rot}deg)`, opacity: 1 - out }}>
      <PenPic w={330} h={330} k={0.8} dep={`kari-${expr}`} style={{ position: "absolute", left: 0, top: 0 }}
        draw={(p) => { p.g.translate(-92, -176); drawKari(p, expr, { headTilt: 6, lookY: -0.6, light: -2.1 }); }} />
    </div>
  );
};

/** the hall (row 28): HREYFIORKA on "hreyfiorkunni", the boards' drawn arrow (board.tsx) on to RAFORKA (yellow) as
 *  the pulses run out on "raforku" */
const HallTags: React.FC<{ f: number }> = ({ f }) => {
  const h = cue("salur-hreyfi"), r = cue("salur-raf");
  if (f < h.a || f >= h.b) return null;
  const out = 1 - lin(f, h.b - 6, h.b);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      <Tag f={f} a={h.a} x={300} y={300} text={HALL[0]} size={50} rot={-3} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Arrow f={f} a={r.a - 3} x0={360} y0={405} x1={720} y1={405} w={26} />
      </svg>
      <Tag f={f} a={r.a} x={790} y={300} text={HALL[1]} size={50} bg={YEL} rot={3} />
    </div>
  );
};

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const s = shotAt(f), top = captionTop(f), row = s.row ?? 0;
  const field = CAPTIONS.find((c) => c.field && f >= c.a && f < c.b);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {row === 10 && <BoardKort f={f} />}
      {row === 12 && <BoardKvika f={f} />}
      {row === 13 && <BoardNef f={f} />}
      {row === 14 && <BoardThradur f={f} />}
      {row === 16 && <BoardStjarna f={f} />}
      {row === 17 && <BoardForm f={f} />}
      {row >= 21 && row <= 23 && <BoardMetrar f={f} />}
      {row === 25 && <BoardLiking f={f} />}
      {row === 29 && <BoardKedja f={f} />}
      <SlamAt f={f} id="slam-prump" />
      <BadgeAt f={f} id="badge-1930" text={BADGES.y1930} />
      <SlamAt f={f} id="slam-70" />
      <BadgeAt f={f} id="badge-1943" text={BADGES.y1943} />
      <Stamp f={f} a={cue("stamp-haettulaus").a} b={cue("stamp-haettulaus").b} text={STAMP} size={130} />
      <BurstAt f={f} id="burst-heitar" />
      <SlamAt f={f} id="slam-400" />
      <SlamAt f={f} id="slam-kirkjur" />
      <KariInset f={f} id="kari-gapir" expr="shock" x={690} y={560} rot={4} />
      <HallTags f={f} />
      {field ? <FieldCaption f={f} c={field} top={top} /> : <Captions f={f} chunks={CAPTIONS} top={top} />}
    </AbsoluteFill>
  );
};
