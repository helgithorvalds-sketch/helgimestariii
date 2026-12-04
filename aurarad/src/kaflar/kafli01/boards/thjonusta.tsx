// Kafli 1's service chips over the street (row 14): "skóla, sjúkrahús, lögreglu, slökkvilið, vegi og götulýsingu":
// each pops in as a white chip (its icon and its word) on its own word, in two columns across the sky, and they stay
// until the shot ends. Above the captions (1390) and clear of Kári, who stands low in the frame.
import React from "react";
import { pop, sh } from "../../../shared/overlays/board";
import { DISPLAY } from "../../../fonts";
import { INK } from "../../../shared/overlays/util";
import { cue } from "../cues";
import { School, Hospital, Police, Fire, Road, Lamp } from "./icons";

export const CHIPS = [
  { id: "gata-skoli", text: "SKÓLI", Icon: School },
  { id: "gata-sjukrahus", text: "SJÚKRAHÚS", Icon: Hospital },
  { id: "gata-logregla", text: "LÖGREGLA", Icon: Police },
  { id: "gata-slokkvilid", text: "SLÖKKVILIÐ", Icon: Fire },
  { id: "gata-vegir", text: "VEGIR", Icon: Road },
  { id: "gata-ljos", text: "GÖTULÝSING", Icon: Lamp },
] as const;
/** the strings the chips write (the glyph check) */
export const LABELS = CHIPS.map((c) => c.text);

export const ServiceChips: React.FC<{ f: number }> = ({ f }) => (
  <>
    {CHIPS.map(({ id, text, Icon }, i) => {
      const c = cue(id), k = pop(f, c.a, 8);
      if (f < c.a || f >= c.b || k <= 0) return null;
      const x = i % 2 ? 790 : 290, y = 240 + Math.floor(i / 2) * 150;
      return (
        <div key={id} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${0.86 * k}) rotate(${i % 2 ? 2 : -2}deg)`,
          background: "#fff", border: `8px solid ${INK}`, borderRadius: 30, boxShadow: sh(8), display: "flex", alignItems: "center", padding: "0 30px 0 6px", height: 128, whiteSpace: "nowrap" }}>
          <svg width={124} height={116} style={{ flex: "none" }}><g transform="translate(62 58) scale(0.46)"><Icon /></g></svg>
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, color: INK, whiteSpace: "nowrap" }}>{text}</div>
        </div>
      );
    })}
  </>
);
