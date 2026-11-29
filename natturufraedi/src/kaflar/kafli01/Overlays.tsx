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

const at = (id: string) => cue(id);

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const s = shotAt(f), top = captionTop(f);
  const field = CAPTIONS.find((c) => c.field && f >= c.a && f < c.b);
  const months = at("badge-months");
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {s.row === 9 && <BoardStakes f={f} />}
      {s.row === 11 && <BoardMap f={f} />}
      {s.row !== undefined && s.row >= 12 && s.row <= 14 && <BoardPlates f={f} />}
      {(s.row === 15 || s.row === 16) && <BoardLavaLamp f={f} />}
      {(s.row === 20 || s.row === 21) && <BoardCooling f={f} />}
      <Slam f={f} a={at("slam-hose").a} b={at("slam-hose").b} text="BRUNASLÖNGUR?!" top={170} size={106} rot={-5} />
      <Badge f={f} a={at("badge-jan").a} b={at("badge-jan").b} text="JANÚAR 1973" icon="calendar" digit="23" />
      <Badge f={f} a={at("badge-clock").a} b={at("badge-clock").b} text="01:55" icon="clock" />
      <Burst f={f} a={at("burst-bumm").a} text="BÚMM!" />
      <Slam f={f} a={at("slam-2cm").a} b={at("slam-2cm").b} text="2 cm Á ÁRI" top={200} size={190} rot={-4} />
      <Slam f={f} a={at("slam-1000").a} b={at("slam-1000").b} text="1000 °C" top={190} size={240} rot={4} col="#ff6a2a" sub="SJÓÐANDI VATN: 100 °C" />
      <Burst f={f} a={at("cool-snap").a} text="STORKNAR!" size={150} col="#e4e0da" />
      <Badge f={f} a={months.a} b={months.b} text="FEB → JÚLÍ" icon="calendar" digit="" />
      <Slam f={f} a={at("slam-6m").a} b={at("slam-6m").b} text="6 MILLJÓNIR TONNA" top={190} size={118} rot={-4} col="#ffffff" sub="≈ 2400 ÓLYMPÍULAUGAR" />
      <Slam f={f} a={at("slam-100m").a} b={at("slam-100m").b} text="100 m" top={230} size={250} rot={5} />
      <Stamp f={f} a={at("stamp-saved").a} b={at("stamp-saved").b} text="BJARGAÐ!" />
      <Slam f={f} a={at("slam-area").a} b={at("slam-area").b} text="+2,2 km²" top={200} size={210} rot={-4} sub="≈ 300 FÓTBOLTAVELLIR" />
      {field ? <FieldCaption f={f} c={field} top={top} /> : <Captions f={f} chunks={CAPTIONS} top={top} />}
    </AbsoluteFill>
  );
};
