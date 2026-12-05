// Kafli 3's flat overlay layer, composed as the pilot's (kafli01/Overlays.tsx): word-by-word captions (Plus Jakarta
// Sans, uppercase, white with a plum stroke, highlights in #ffd23f; top 1390 on 3D shots, 1610 on boards), Sóley's
// question on its coloured field, the prediction question held through the pause, the FYRIR JÖKUL?!, 415 and −18 °C
// slams, the ÁGÚST 2019, 2014 and 200 ÁR badges, the EKKI JÖKULL stamp, the FRYSTIKISTA! burst, Kári's two insets, the
// thermal camera's frame (row 22) and the explainer boards (boards/*.tsx). Everything is a pure function of the frame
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
import { INK, lin } from "../../shared/overlays/util";
import { drawKari } from "../../shared/cast/recurring";
import type { Expr } from "../../shared/look/toon";
import { shotAt } from "./story";
import { CAPTIONS, FIELDS, PAUSE_Q, cue } from "./cues";
import { fxThermalBar } from "./fx";
import { BoardKort, LABELS as KORT } from "./boards/kort";
import { BoardPpm, LABELS as SAMEINDIR } from "./boards/sameindir";
import { BoardOson, BoardHjup, LABELS as HJUP } from "./boards/hjup";
import { BoardLiking, LABELS as SAENG } from "./boards/saeng";
import { BoardKista, BoardFrost, LABELS as FROST } from "./boards/frost";

/** the slams by cue id (tests/kafli03.story.test.ts checks each text and sub fits 1000 px at its size) */
export const SLAMS = {
  "slam-jokul": { text: "FYRIR JÖKUL?!", top: 250, size: 118, rot: -5 },
  "slam-415": { text: "415", top: 150, size: 300, rot: -4 },
  "slam-18": { text: "−18 °C", top: 120, size: 180, rot: -4, col: "#cfeeff", sub: "EINS OG Í FRYSTIKISTU", subSize: 54 },
};
/** the bursts by cue id: their words at their sizes (inside the star: burstsFit); the freezer's sits high, clear of the chest */
export const BURSTS: Record<string, { text: string; size: number; col?: string; cy?: number }> = {
  "burst-frysti": { text: "FRYSTIKISTA!", size: 78, col: "#2f86c8", cy: 250 },
};
const BADGES = { agust: "ÁGÚST 2019", y2014: "2014", ar: "200 ÁR" }, STAMP = "EKKI JÖKULL";
/** every string the overlay layer writes (tests/kafli03.story.test.ts checks each glyph is in the embedded faces):
 *  `display` in Plus Jakarta Sans (captions, slams, bursts, badges, the stamp, the boards' labels), `sub` in Inter */
export const OVERLAY_TEXTS = {
  display: [...Object.values(SLAMS).map((s) => s.text), ...Object.values(BURSTS).map((b) => b.text), ...Object.values(BADGES), STAMP,
    ...KORT, ...SAMEINDIR, ...HJUP, ...SAENG, ...FROST, ...FIELDS.map((x) => x.text), PAUSE_Q],
  sub: Object.values(SLAMS).flatMap((s) => ("sub" in s ? [s.sub] : [])),
};
const SlamAt: React.FC<{ f: number; id: keyof typeof SLAMS }> = ({ f, id }) => <Slam f={f} a={cue(id).a} b={cue(id).b} {...SLAMS[id]} />;
const BurstAt: React.FC<{ f: number; id: string }> = ({ f, id }) => <Burst f={f} a={cue(id).a} dur={cue(id).b - cue(id).a} {...BURSTS[id]} />;
const BadgeAt: React.FC<{ f: number; id: string; text: string; icon?: "calendar" | "clock" }> = ({ f, id, text, icon }) => <Badge f={f} a={cue(id).a} b={cue(id).b} text={text} icon={icon} digit="" />;

/** caption top (px): lower on the boards, so the diagrams keep the middle of the frame */
export const captionTop = (f: number) => (shotAt(f).scene === "bord" ? 1610 : 1390);

/** Kári in a round inset over a board for his cue's run: gaping on row 17, shivering on row 25 */
const KariInset: React.FC<{ f: number; id: string; expr: Expr; x: number; y: number; rot: number; shiver?: boolean }> = ({ f, id, expr, x, y, rot, shiver }) => {
  const c = cue(id);
  if (f < c.a || f >= c.b) return null;
  const jit = shiver ? ((f % 2) ? -5 : 5) : 0, out = lin(f, c.b - 5, c.b);
  return (
    <div style={{ position: "absolute", left: x + jit, top: y, width: 330, height: 330, borderRadius: 999, overflow: "hidden", background: shiver ? "#cfe3ef" : "#e9d7b8",
      border: `12px solid ${INK}`, boxShadow: sh(12), transform: `scale(${pop(f, c.a, 8) * (1 - 0.3 * out)}) rotate(${rot}deg)`, opacity: 1 - out }}>
      <PenPic w={330} h={330} k={0.8} dep={`kari-${expr}`} style={{ position: "absolute", left: 0, top: 0 }}
        draw={(p) => { p.g.translate(-92, -176); drawKari(p, expr, { headTilt: shiver ? -4 : 6, lookY: 0, light: -2.1 }); }} />
    </div>
  );
};

/** the thermal camera's frame over row 22: corner brackets, a blinking dot and the heat scale down the right */
const ThermalFrame: React.FC<{ f: number }> = ({ f }) => {
  const c = cue("hitamynd");
  if (f < c.a || f >= c.b) return null;
  const k = pop(f, c.a, 6), L = 110, m = 70, br = (x: number, y: number, sx: number, sy: number) => `M ${x + sx * L} ${y} L ${x} ${y} L ${x} ${y + sy * L}`;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, k * 1.5) }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[[m, 300, 1, 1], [1080 - m, 300, -1, 1], [m, 1330, 1, -1], [1080 - m, 1330, -1, -1]].map(([x, y, sx, sy], i) => (
          <g key={i}><path d={br(x, y, sx, sy)} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
            <path d={br(x, y, sx, sy)} fill="none" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>
        ))}
        {Math.floor((f - c.a) / 12) % 2 === 0 && <circle cx={m + 40} cy={360} r={16} fill="#e8473f" stroke={INK} strokeWidth={6} />}
        <path d="M 520 815 L 560 815 M 540 795 L 540 835" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
      </svg>
      <PenPic w={96} h={512} k={1} dep="thermal-bar" style={{ position: "absolute", left: 1080 - m - 96, top: 440 }} draw={fxThermalBar} />
    </AbsoluteFill>
  );
};

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const s = shotAt(f), top = captionTop(f), row = s.row ?? 0;
  const field = CAPTIONS.find((c) => c.field && f >= c.a && f < c.b);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {(row === 10 || row === 11) && <BoardKort f={f} />}
      {row >= 13 && row <= 15 && <BoardPpm f={f} />}
      {row === 17 && <BoardOson f={f} />}
      {row >= 18 && row <= 20 && <BoardHjup f={f} />}
      {(row === 23 || row === 24) && <BoardLiking f={f} />}
      {row === 25 && <BoardKista f={f} />}
      {row === 26 && <BoardFrost f={f} />}
      <ThermalFrame f={f} />
      <SlamAt f={f} id="slam-jokul" />
      <BadgeAt f={f} id="badge-agust" text={BADGES.agust} />
      <SlamAt f={f} id="slam-415" />
      <BadgeAt f={f} id="badge-2014" text={BADGES.y2014} />
      <Stamp f={f} a={cue("stamp-ekki").a} b={cue("stamp-ekki").b} text={STAMP} size={112} />
      <BadgeAt f={f} id="badge-200" text={BADGES.ar} icon="clock" />
      <KariInset f={f} id="kari-hissa" expr="shock" x={700} y={330} rot={4} />
      <KariInset f={f} id="kari-skelfur" expr="nervous" x={710} y={1190} rot={-4} shiver />
      <BurstAt f={f} id="burst-frysti" />
      <SlamAt f={f} id="slam-18" />
      {field ? <FieldCaption f={f} c={field} top={top} /> : <Captions f={f} chunks={CAPTIONS} top={top} />}
    </AbsoluteFill>
  );
};
