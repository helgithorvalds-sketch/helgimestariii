// Kafli 1's flat overlay layer, composed as in the Geysir short's Overlays.tsx: word-by-word captions (Plus Jakarta
// Sans, uppercase, white with a plum stroke, highlights in #ffd23f; top 1390 on 3D shots, 1610 on boards), number and
// punch slams, the calendar / clock badges, the BÚMM and STORKNAR bursts, the BJARGAÐ stamp and the explainer boards.
// Everything is a pure function of the frame and is timed from cues.ts, so each reaction lands 0-3 frames before its word.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DISPLAY } from "../../fonts";
import { captionSize } from "../../shared/timing";
import { Slam } from "../../shared/overlays/Slam";
import { Burst } from "../../shared/overlays/Burst";
import { Stamp } from "../../shared/overlays/Stamp";
import { Badge } from "../../shared/overlays/Badge";
import { Captions } from "../../shared/overlays/Captions";
import { INK, YEL, ease } from "../../shared/overlays/util";
import { shotAt } from "./story";
import { CAPTIONS, cue, type K1Chunk } from "./cues";
import { BoardStakes, BoardMap, BoardPlates, BoardLavaLamp, BoardCooling } from "./boards";

/** the slams by cue id (tests/kafli01.story.test.ts checks each text fits 1000 px at its size, Review Focus 4) */
export const SLAMS = {
  "slam-hose": { text: "BRUNASLÖNGUR?!", top: 170, size: 106, rot: -5 },
  "slam-2cm": { text: "2 cm Á ÁRI", top: 200, size: 190, rot: -4 },
  "slam-1000": { text: "1000 °C", top: 190, size: 240, rot: 4, col: "#ff6a2a", sub: "SJÓÐANDI VATN: 100 °C" },
  "slam-6m": { text: "6 MILLJÓNIR TONNA", top: 190, size: 118, rot: -4, col: "#ffffff", sub: "≈ 2400 ÓLYMPÍULAUGAR", subSize: 56 },
  "slam-100m": { text: "100 m", top: 230, size: 250, rot: 5 },
  "slam-area": { text: "+2,2 km²", top: 200, size: 210, rot: -4, sub: "≈ 300 FÓTBOLTAVELLIR" },
};
const SlamAt: React.FC<{ f: number; id: keyof typeof SLAMS }> = ({ f, id }) => <Slam f={f} a={cue(id).a} b={cue(id).b} {...SLAMS[id]} />;

/** caption top (px): lower on the boards, so the diagrams keep the middle of the frame */
export const captionTop = (f: number) => (shotAt(f).scene === "bord" ? 1610 : 1390);

/** Sóley's question on a coloured field, like the Geysir short's "SÁPA?" card */
const FieldCaption: React.FC<{ f: number; c: K1Chunk; top: number }> = ({ f, c, top }) => {
  const k = ease(f, c.a, c.a + 7), size = Math.round(captionSize(c.text) * 1.15), wob = Math.sin((f - c.a) * 0.35) * 1.5;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: top - 34, display: "flex", justifyContent: "center", transform: `scale(${0.4 + 0.6 * k}) rotate(${-3 + wob}deg)` }}>
      <div style={{ background: "#f08a2c", border: `12px solid ${INK}`, borderRadius: 40, padding: "18px 56px 26px", boxShadow: `0 14px 0 ${INK}` }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: size, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1.05,
          color: YEL, WebkitTextStroke: `${size * 0.11}px ${INK}`, paintOrder: "stroke fill" }}>{c.text}</span>
      </div>
    </div>
  );
};


export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const s = shotAt(f), top = captionTop(f);
  const field = CAPTIONS.find((c) => c.field && f >= c.a && f < c.b);
  const months = cue("badge-months");
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {s.row === 9 && <BoardStakes f={f} />}
      {s.row === 11 && <BoardMap f={f} />}
      {s.row !== undefined && s.row >= 12 && s.row <= 14 && <BoardPlates f={f} />}
      {(s.row === 15 || s.row === 16) && <BoardLavaLamp f={f} />}
      {(s.row === 20 || s.row === 21) && <BoardCooling f={f} />}
      <SlamAt f={f} id="slam-hose" />
      <Badge f={f} a={cue("badge-jan").a} b={cue("badge-jan").b} text="JANÚAR 1973" icon="calendar" digit="23" />
      <Badge f={f} a={cue("badge-clock").a} b={cue("badge-clock").b} text="01:55" icon="clock" />
      <Burst f={f} a={cue("burst-bumm").a} text="BÚMM!" />
      <SlamAt f={f} id="slam-2cm" />
      <SlamAt f={f} id="slam-1000" />
      <Burst f={f} a={cue("cool-snap").a} text="STORKNAR!" size={150} col="#e4e0da" />
      <Badge f={f} a={months.a} b={months.b} text="FEB → JÚLÍ" icon="calendar" digit="" />
      <SlamAt f={f} id="slam-6m" />
      <SlamAt f={f} id="slam-100m" />
      <Stamp f={f} a={cue("stamp-saved").a} b={cue("stamp-saved").b} text="BJARGAÐ!" />
      <SlamAt f={f} id="slam-area" />
      {field ? <FieldCaption f={f} c={field} top={top} /> : <Captions f={f} chunks={CAPTIONS} top={top} />}
    </AbsoluteFill>
  );
};
