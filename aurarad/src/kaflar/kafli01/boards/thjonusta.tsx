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
      const x = i % 2 ? 790 : 290, y = 250 + Math.floor(i / 2) * 170;
      return (
        <div key={id} style={{ position: "absolute", left: x - 230, top: y - 70, width: 460, height: 140, transform: `scale(${k}) rotate(${i % 2 ? 2 : -2}deg)`,
          background: "#fff", border: `8px solid ${INK}`, borderRadius: 30, boxShadow: sh(8), display: "flex", alignItems: "center" }}>
          <svg width={140} height={124} style={{ flex: "none" }}><g transform="translate(70 62) scale(0.5)"><Icon /></g></svg>
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, color: INK, whiteSpace: "nowrap" }}>{text}</div>
        </div>
      );
    })}
  </>
);
