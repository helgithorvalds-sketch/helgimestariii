// The explainer boards' parts, shared by every chapter's boards/*.tsx (moved from Kafli 1's boards.tsx): flat inked
// diagrams in the Geysir short's board style (plum ink, flat fills, yellow arrows and white or yellow tags, Plus Jakarta
// Sans labels) on the night-blue of the explanations. Each part pops or draws in from the frame its cue gives it.
import React, { useLayoutEffect, useRef } from "react";
import { Easing, interpolate } from "remotion";
import { DISPLAY } from "../../fonts";
import { INK, YEL, cl, ease } from "./util";
import { Pen } from "../look/toon";

/** the boards' background: night blue, lighter at the top */
export const BOARD_BG = "linear-gradient(#1d2b57, #0d1430)";
/** a hard ink drop shadow s px down */
export const sh = (s: number) => `0 ${s}px 0 ${INK}`;
/** 0 -> 1 with an overshoot over n frames from a: how a board part pops in */
export const pop = (f: number, a: number, n = 7) => ease(f, a, a + n);

/** a label in a rounded pill (white or yellow), centred on (x, y), popped in at a */
export const Tag: React.FC<{ f: number; a: number; x: number; y: number; text: string; size?: number; bg?: string; col?: string; rot?: number }> = ({ f, a, x, y, text, size = 46, bg = "#fff", col = INK, rot = 0 }) => {
  const k = pop(f, a);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${k})` }}>
      <div style={{ whiteSpace: "nowrap", background: bg, border: `8px solid ${INK}`, borderRadius: 22, padding: "8px 26px", boxShadow: sh(8),
        fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1.05, color: col, textAlign: "center" }}>{text}</div>
    </div>
  );
};
/** a fat inked arrow from (x0, y0) to (x1, y1), drawn on over [a, a + 8] (an SVG <g>: inside the board's <svg>) */
export const Arrow: React.FC<{ f: number; a: number; x0: number; y0: number; x1: number; y1: number; w?: number; col?: string }> = ({ f, a, x0, y0, x1, y1, w = 22, col = YEL }) => {
  const k = interpolate(f, [a, a + 8], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  if (k <= 0) return null;
  const L = Math.hypot(x1 - x0, y1 - y0), ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, l = L * k, hw = w * 1.35, hl = w * 1.6;
  const d = `M 0 ${-w / 2} L ${Math.max(0, l - hl)} ${-w / 2} L ${Math.max(0, l - hl)} ${-hw} L ${l} 0 L ${Math.max(0, l - hl)} ${hw} L ${Math.max(0, l - hl)} ${w / 2} L 0 ${w / 2} Z`;
  return <g transform={`translate(${x0} ${y0}) rotate(${ang})`}><path d={d} fill={col} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>;
};
/** draws a Pen picture (the cast's ink style) on a w x h canvas at scale k inside a board; redrawn when `dep` changes */
export const PenPic: React.FC<{ w: number; h: number; k: number; draw: (p: Pen) => void; dep: string; style?: React.CSSProperties }> = ({ w, h, k, draw, dep, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(k, 0, 0, k, 0, 0);
    draw(new Pen(g));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dep, w, h, k]);
  return <canvas ref={ref} width={w} height={h} style={{ width: w, height: h, ...style }} />;
};
