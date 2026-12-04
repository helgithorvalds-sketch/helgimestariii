// Kafli 3's chips over the 3D shots, in the boards' tag style: 16 ÁRA as Kári and Sóley walk in (row 3); the summer's
// three months, each on its word (row 4); JÚNÍ, ÁRIÐ EFTIR over Sóley's long wait (row 29); 15 ÁRA as Bjarki rolls in
// (row 30, held on over row 31's board). High in the frame, clear of the faces; each pops on its cue and fades at its end.
//   Chips (rows 3, 4, 29, 30)
import React from "react";
import { YEL, lin } from "../../../shared/overlays/util";
import { Tag } from "../../../shared/overlays/board";
import { cue } from "../cues";

/** the strings the chips write (the glyph check) */
export const LABELS = ["16 ÁRA", "JÚNÍ", "JÚLÍ", "ÁGÚST", "JÚNÍ, ÁRIÐ EFTIR", "15 ÁRA"];
const CHIPS: { id: string; text: string; x: number; y: number; size: number; yel?: boolean; rot?: number }[] = [
  { id: "chip-16", text: "16 ÁRA", x: 540, y: 250, size: 76, yel: true, rot: -3 },
  { id: "chip-juni", text: "JÚNÍ", x: 230, y: 230, size: 58 },
  { id: "chip-juli", text: "JÚLÍ", x: 540, y: 230, size: 58 },
  { id: "chip-agust", text: "ÁGÚST", x: 850, y: 230, size: 58 },
  { id: "chip-juni-eftir", text: "JÚNÍ, ÁRIÐ EFTIR", x: 640, y: 170, size: 60, yel: true, rot: -2 },
  { id: "chip-15", text: "15 ÁRA", x: 540, y: 250, size: 76, yel: true, rot: 3 },
];

export const Chips: React.FC<{ f: number }> = ({ f }) => (
  <>
    {CHIPS.map((c) => {
      const q = cue(c.id);
      if (f < q.a || f >= q.b) return null;
      return <div key={c.id} style={{ position: "absolute", inset: 0, opacity: 1 - lin(f, q.b - 6, q.b) }}>
        <Tag f={f} a={q.a} x={c.x} y={c.y} text={c.text} size={c.size} bg={c.yel ? YEL : "#fff"} rot={c.rot ?? 0} />
      </div>;
    })}
  </>
);
