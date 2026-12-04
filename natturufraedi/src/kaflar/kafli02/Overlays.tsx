// Kafli 2's flat overlay layer, composed as the pilot's (kafli01/Overlays.tsx): word-by-word captions (Plus Jakarta
// Sans, uppercase, white with a plum stroke, highlights in #ffd23f; top 1390 on 3D shots, 1610 on boards), the two
// questions on their coloured fields, the number and punch slams, the calendar badges, the BÚMM / KRAKK / MISSIR
// FARMINN bursts, the HORFIN stamp, Sóley's inset and the explainer boards. Everything is a pure function of the frame
// and is timed from cues.ts, so each reaction lands 0-3 frames before its word.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Slam } from "../../shared/overlays/Slam";
import { Burst } from "../../shared/overlays/Burst";
import { Stamp } from "../../shared/overlays/Stamp";
import { Badge } from "../../shared/overlays/Badge";
import { Captions } from "../../shared/overlays/Captions";
import { FieldCaption } from "../../shared/overlays/FieldCaption";
import { PenPic, pop, sh } from "../../shared/overlays/board";
import { INK } from "../../shared/overlays/util";
import { drawSoley } from "../../shared/cast/recurring";
import { shotAt } from "./story";
import { CAPTIONS, FIELDS, PAUSE_Q, cue } from "./cues";
import { BoardTonn, BoardLaugar, LABELS as MAGN } from "./boards/magn";
import { BoardFarvegur, LABELS as FARVEGUR } from "./boards/farvegur";
import { BoardRof, BoardSet, BoardLikning, LABELS as HUGTOK } from "./boards/hugtok";
import { FlowArrows } from "./flowArrows";

/** the slams by cue id (tests/kafli02.story.test.ts checks each text and sub fits 1000 px at its size) */
export const SLAMS = {
  "slam-bru": { text: "BRÚ?!", top: 1110, size: 200, rot: -6 },
  "slam-tonn": { text: "50.000 TONN", top: 150, size: 140, rot: -4, sub: "Á SEKÚNDU", subSize: 64 }, // its sub line clear of the watch's crown
  "slam-20": { text: "≈ 20 ÓLYMPÍULAUGAR", top: 200, size: 86, rot: -3, col: "#ffffff", sub: "Á SEKÚNDU", subSize: 60 },
  "slam-2x": { text: "2× HRAÐAR", top: 190, size: 170, rot: -4 },
  "slam-64x": { text: "64× ÞYNGRI", top: 190, size: 150, rot: 4, col: "#ffffff" },
};
/** the bursts by cue id: their words at their sizes (fitted like the slams) */
export const BURSTS: Record<string, { text: string; size: number; col?: string; cy?: number }> = {
  "burst-bumm": { text: "BÚMM!", size: 220 },
  "burst-brystur": { text: "BÚMM!", size: 220, cy: 250 },
  "burst-krakk": { text: "KRAKK!", size: 200, col: "#e4e0da", cy: 150 },
  "burst-farm": { text: "MISSIR FARMINN!", size: 100 },
};
const BADGES = { nov: "NÓVEMBER 1996", weeks: "5 VIKUR" }, STAMP = "HORFIN";
/** every string the overlay layer writes (tests/kafli02.story.test.ts checks each glyph is in the embedded faces):
 *  `display` in Plus Jakarta Sans (captions, slams, bursts, badges, the stamp, the boards' tags), `sub` in Inter */
export const OVERLAY_TEXTS = {
  display: [...Object.values(SLAMS).map((s) => s.text), ...Object.values(BURSTS).map((b) => b.text), ...Object.values(BADGES), STAMP,
    ...MAGN, ...FARVEGUR, ...HUGTOK, ...FIELDS.map((x) => x.text), PAUSE_Q],
  sub: Object.values(SLAMS).flatMap((s) => ("sub" in s ? [s.sub] : [])),
};
const SlamAt: React.FC<{ f: number; id: keyof typeof SLAMS }> = ({ f, id }) => <Slam f={f} a={cue(id).a} b={cue(id).b} {...SLAMS[id]} />;
/** a burst lives for its cue's run (cues.ts), at its own height (cy: up off row 7's falling lip, down onto row 19's
 *  break) */
const BurstAt: React.FC<{ f: number; id: keyof typeof BURSTS }> = ({ f, id }) => <Burst f={f} a={cue(id).a} dur={cue(id).b - cue(id).a} {...BURSTS[id]} />;

/** caption top (px): lower on the boards, so the diagrams keep the middle of the frame */
export const captionTop = (f: number) => (shotAt(f).scene === "bord" ? 1610 : 1390);

/** Sóley, inset, nodding along (row 24): her head bobs every 7 frames */
const SoleyNods: React.FC<{ f: number }> = ({ f }) => {
  const c = cue("soley-kinkar"), nod = Math.floor((f - c.a) / 7) % 2;
  if (f < c.a || f >= c.b) return null;
  return (
    <div style={{ position: "absolute", left: 694, top: 620, width: 330, height: 330, borderRadius: 999, overflow: "hidden", background: "#e9d7b8",
      border: `12px solid ${INK}`, boxShadow: sh(12), transform: `scale(${pop(f, c.a, 8)}) rotate(-4deg)` }}>
      <PenPic w={330} h={330} k={0.8} dep={`soley${nod}`} style={{ position: "absolute", left: 0, top: 0 }}
        draw={(p) => { p.g.translate(-92, -170 + nod * 6); drawSoley(p, "smile", { headTilt: nod ? 8 : 2, lookY: nod ? 1 : 0, light: -2.1 }); }} />
    </div>
  );
};

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const s = shotAt(f), top = captionTop(f), row = s.row ?? 0;
  const field = CAPTIONS.find((c) => c.field && f >= c.a && f < c.b);
  const nov = cue("badge-nov"), wk = cue("badge-weeks");
  // the calendar's pages turn through the five weeks
  const week = String(1 + Math.min(4, Math.floor((5 * Math.max(0, f - wk.a)) / Math.max(1, wk.b - wk.a - 8))));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {row === 8 && <BoardTonn f={f} />}
      {row === 9 && <BoardLaugar f={f} />}
      {row >= 13 && row <= 15 && <BoardFarvegur f={f} />}
      {row === 16 && <BoardRof f={f} />}
      {row === 22 && <BoardSet f={f} />}
      {row === 25 && <BoardLikning f={f} />}
      <BurstAt f={f} id="burst-bumm" />
      <SlamAt f={f} id="slam-bru" />
      <Badge f={f} a={nov.a} b={nov.b} text={BADGES.nov} icon="calendar" digit="" />
      <Badge f={f} a={wk.a} b={wk.b} text={BADGES.weeks} icon="calendar" digit={week} />
      <BurstAt f={f} id="burst-brystur" />
      <SlamAt f={f} id="slam-tonn" />
      <SlamAt f={f} id="slam-20" />
      <Stamp f={f} a={cue("stamp-horfin").a} b={cue("stamp-horfin").b} text={STAMP} />
      <SlamAt f={f} id="slam-2x" />
      <SlamAt f={f} id="slam-64x" />
      <BurstAt f={f} id="burst-krakk" />
      <BurstAt f={f} id="burst-farm" />
      <FlowArrows f={f} row={20} />
      <SoleyNods f={f} />
      {field ? <FieldCaption f={f} c={field} top={top} /> : <Captions f={f} chunks={CAPTIONS} top={top} />}
    </AbsoluteFill>
  );
};
