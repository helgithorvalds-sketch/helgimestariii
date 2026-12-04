import React from "react";
import { DISPLAY } from "../../fonts";
import { fieldSize } from "../timing";
import { INK, YEL, ease } from "./util";

/** A question held on a coloured field, like the Geysir short's "SÁPA?" card (moved from Kafli 1's Overlays.tsx on its
 *  first reuse, Kafli 2): the chunk's text set 15 % larger than a caption of its length, popped in from c.a with a
 *  wobble, its top `top` px. */
export const FieldCaption: React.FC<{ f: number; c: { text: string; a: number }; top: number }> = ({ f, c, top }) => {
  const k = ease(f, c.a, c.a + 7), size = fieldSize(c.text), wob = Math.sin((f - c.a) * 0.35) * 1.5;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: top - 34, display: "flex", justifyContent: "center", transform: `scale(${0.4 + 0.6 * k}) rotate(${-3 + wob}deg)` }}>
      <div style={{ background: "#f08a2c", border: `12px solid ${INK}`, borderRadius: 40, padding: "18px 56px 26px", boxShadow: `0 14px 0 ${INK}` }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: size, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1.05,
          color: YEL, WebkitTextStroke: `${size * 0.11}px ${INK}`, paintOrder: "stroke fill" }}>{c.text}</span>
      </div>
    </div>
  );
};
