// One chapter film: the shots (2D sets, cast, boards) under the flat overlay layer of the natturufraedi films:
// word-by-word captions (yellow key words), number slams, badges, bursts, stamps, and a question on a coloured field.
// Everything is a pure function of the frame, timed from the words of the narration.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DISPLAY } from "../fonts";
import { captionChunks, fieldSize, norm, type Chunk, type Word } from "./timing";
import { Shots, shotIdAt, type Shot } from "./film";
import { Slam } from "./overlays/Slam";
import { Burst } from "./overlays/Burst";
import { Stamp } from "./overlays/Stamp";
import { Badge } from "./overlays/Badge";
import { Captions } from "./overlays/Captions";
import { INK, YEL, ease } from "./overlays/util";

export type SlamDef = { a: number; b: number; text: string; top?: number; size?: number; rot?: number; col?: string; sub?: string; subSize?: number };
export type BadgeDef = { a: number; b: number; text: string; icon?: "calendar" | "clock"; digit?: string };
export type BurstDef = { a: number; text: string; size?: number; col?: string };
export type StampDef = { a: number; b: number; text: string };
export type FieldDef = { a: number; b: number; text: string; col?: string };

export type ChapterDef = {
  words: Word[];
  total: number;
  shots: Shot[];
  /** key words (normalised) shown in yellow */
  highlight: string[];
  slams?: SlamDef[]; badges?: BadgeDef[]; bursts?: BurstDef[]; stamps?: StampDef[];
  /** a question held on an orange field instead of the running caption */
  fields?: FieldDef[];
  /** shots (id prefix) whose captions sit lower, so a board keeps the middle */
  boardPrefix?: string;
  /** frames where no caption shows (e.g. a big title card) */
  hideCaptions?: [number, number][];
};

const FieldCaption: React.FC<{ f: number; c: FieldDef; top: number }> = ({ f, c, top }) => {
  const k = ease(f, c.a, c.a + 7), size = fieldSize(c.text), wob = Math.sin((f - c.a) * 0.35) * 1.5;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: top - 34, display: "flex", justifyContent: "center", transform: `scale(${0.4 + 0.6 * k}) rotate(${-3 + wob}deg)` }}>
      <div style={{ background: c.col ?? "#f08a2c", border: `12px solid ${INK}`, borderRadius: 40, padding: "18px 56px 26px", boxShadow: `0 14px 0 ${INK}` }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: size, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1.05,
          color: YEL, WebkitTextStroke: `${size * 0.11}px ${INK}`, paintOrder: "stroke fill" }}>{c.text}</span>
      </div>
    </div>
  );
};

export const chunksOf = (d: ChapterDef): Chunk[] => captionChunks(d.words, new Set(d.highlight.map(norm)), 30, { noOverlap: true });

export const ChapterFilm: React.FC<{ def: ChapterDef }> = ({ def }) => {
  const f = useCurrentFrame();
  const chunks = React.useMemo(() => chunksOf(def), [def]);
  const id = shotIdAt(def.shots, f), onBoard = id.startsWith(def.boardPrefix ?? "bord");
  const top = onBoard ? 1610 : 1390;
  const field = def.fields?.find((c) => f >= c.a && f < c.b);
  const hidden = def.hideCaptions?.some(([a, b]) => f >= a && f < b);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shots shots={def.shots} total={def.total} />
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {def.badges?.map((b, i) => <Badge key={"b" + i} f={f} {...b} />)}
        {def.slams?.map((s, i) => <Slam key={"s" + i} f={f} top={200} size={180} {...s} />)}
        {def.bursts?.map((s, i) => <Burst key={"u" + i} f={f} {...s} />)}
        {def.stamps?.map((s, i) => <Stamp key={"t" + i} f={f} {...s} />)}
        {hidden ? null : field ? <FieldCaption f={f} c={field} top={top} /> : <Captions f={f} chunks={chunks} top={top} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
