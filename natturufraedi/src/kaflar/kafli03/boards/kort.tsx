// Kafli 3's map (rows 10-11), in the pilot's board style (kafli01/boards.tsx: night-blue BOARD_BG, plum ink, flat
// fills, every part popped in on its cue). Content stays inside y 300-1560: the badge owns the top, the captions sit at
// 1610.
//   row 10  Iceland with its glaciers white; on "byrjunin" Ok (the first to go) turns grey under a yellow ping
//   row 11  from "allir" the glaciers fade one after another, the small ones first, to grey ghosts of where they were
//           (the 200 ÁR badge is the overlay layer's)
import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, YEL, ease, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { ICELAND_COAST } from "../../../shared/kit/iceland";
import { cue } from "../cues";

/** the strings this board writes (the glyph check) */
export const LABELS = ["OK"];
/** how far the map pushes in toward Ok on row 10 (the map is 900 px wide so that, pushed 0.12 about Ok, all of
 *  Iceland stays in frame: the West Fjords and Snæfellsnes, and the East Fjords) */
export const PUSH = 0.12;

const LAND = "#8fb35a", LAND_L = "#a9c46c", SNOW = "#eef4fb", GREY = "#8d8a86";
/** the map's width (px) and the glaciers' size factor (their rx, ry below are at a 960 px width) */
const MAP_W = 900, GS = MAP_W / 960;
/** the glaciers (lon, lat of the middle, rx, ry in px at the map's 960 px width, tilt in degrees), in the order they
 *  fade on row 11: the small ones first, Vatnajökull last */
const GLACIERS: [string, number, number, number, number, number][] = [
  ["Snæfellsjökull", -23.78, 64.8, 9, 7, 0], ["Eyjafjallajökull", -19.62, 63.63, 15, 8, 0], ["Þórisjökull", -20.4, 64.54, 9, 7, 20],
  ["Tungnafellsjökull", -18.0, 64.74, 11, 8, 0], ["Drangajökull", -22.25, 66.17, 17, 14, 30], ["Mýrdalsjökull", -19.08, 63.66, 30, 15, 0],
  ["Hofsjökull", -18.83, 64.82, 25, 21, 0], ["Langjökull", -20.15, 64.66, 19, 34, 35], ["Vatnajökull", -16.75, 64.42, 92, 44, 0],
];
/** Ok: a little cap south-west of Langjökull */
const OK: [number, number] = [-20.88, 64.6];
const proj = (W: number, x0: number, y0: number) => ([lon, lat]: [number, number]): [number, number] =>
  [x0 + ((lon + 24.6) / 11.2) * W, y0 + ((66.6 - lat) / 3.35) * W * 0.7077];
const pathOf = (pts: [number, number][], close = false) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + (close ? " Z" : "");
/** a lumpy ellipse round (x, y): a glacier's outline */
const blob = (x: number, y: number, rx: number, ry: number, rot: number, seed: number) => {
  const pts: [number, number][] = [], c = Math.cos((rot * Math.PI) / 180), s = Math.sin((rot * Math.PI) / 180);
  for (let k = 0; k < 14; k++) {
    const t = (k / 14) * Math.PI * 2, r = 1 + 0.16 * Math.sin(k * 2.7 + seed) + 0.1 * Math.sin(k * 5.1 + seed * 0.7), u = Math.cos(t) * rx * r, v = Math.sin(t) * ry * r;
    pts.push([x + u * c - v * s, y + u * s + v * c]);
  }
  return pathOf(pts, true);
};

const P = proj(MAP_W, 84, 490);
/** the coast in board px (unscaled) */
export const coastPx = () => ICELAND_COAST.map(P);
/** the map's scale about (ox, oy) at frame f: its pop in, then on row 10 a slow push toward Ok, easing back out as all
 *  the glaciers start to go */
export const kortView = (f: number) => {
  const a = cue("kort").a, okA = cue("kort-ok").a, all = cue("kort-allir").a, ok = P(OK);
  const k = pop(f, a, 9), push = PUSH * ease(f, okA - 4, okA + 26) * (1 - ease(f, all - 10, all + 24)), to = Math.min(1, (push / PUSH) * 1.2);
  return { k, push, scale: (0.82 + 0.18 * k) * (1 + push), ox: 540 + (ok[0] - 540) * to, oy: 820 + (ok[1] - 820) * to };
};

export const BoardKort: React.FC<{ f: number }> = ({ f }) => {
  const okA = cue("kort-ok").a, all = cue("kort-allir").a, end = cue("badge-200").a;
  const coast = coastPx(), ok = P(OK), v = kortView(f), k = v.k;
  const grey = lin(f, okA, okA + 8), ping = (f - okA) % 26;
  const zoom = { transform: `scale(${v.scale})`, transformOrigin: `${v.ox}px ${v.oy}px` };
  // row 11: each glacier fades over 12 frames, the next starting 9 frames on, the last gone as the badge lands
  const step = Math.max(6, Math.min(9, (end - all - 12) / (GLACIERS.length - 1)));
  const gone = (i: number) => lin(f, all + 4 + i * step, all + 16 + i * step);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5), ...zoom }}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M 0 ${400 + i * 150} q 90 -16 180 0 t 180 0 t 180 0 t 180 0 t 180 0 t 180 0`} fill="none" stroke="#2c3f75" strokeWidth={5} />)}
        <path d={pathOf(coast.map(([x, y]) => [x + 10, y + 14]), true)} fill={INK} opacity={0.5} />
        <path d={pathOf(coast, true)} fill={LAND} />
        <defs><clipPath id="k3coast"><path d={pathOf(coast, true)} /></clipPath></defs>
        {/* the highland, a paler middle */}
        <path d={blob(84 + 470 * GS, 490 + 270 * GS, 300 * GS, 150 * GS, -4, 3)} fill={LAND_L} opacity={0.7} clipPath="url(#k3coast)" />
        <path d={pathOf(coast, true)} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        {/* the glaciers: white, then each fading to a dashed grey ghost */}
        {GLACIERS.map(([name, lon, lat, rx, ry, rot], i) => {
          const [x, y] = P([lon, lat]), g = gone(i), d = blob(x, y, rx * GS, ry * GS, rot, i);
          return <g key={name}>
            <path d={d} fill={GREY} opacity={0.55 * g} />
            <path d={d} fill={SNOW} opacity={1 - g} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeOpacity={1 - g} />
            {g > 0 && <path d={d} fill="none" stroke="#5d5a58" strokeWidth={4} strokeDasharray="8 8" opacity={g} />}
          </g>;
        })}
        {/* Ok: white until "byrjunin", then grey (the first to go) */}
        <path d={blob(ok[0], ok[1], 8 * GS, 7 * GS, 0, 9)} fill={grey < 1 ? SNOW : GREY} stroke={INK} strokeWidth={5} />
        {grey > 0 && <path d={blob(ok[0], ok[1], 8 * GS, 7 * GS, 0, 9)} fill={GREY} opacity={grey} stroke={INK} strokeWidth={5} />}
        {f >= okA && ping >= 0 && <circle cx={ok[0]} cy={ok[1]} r={16 + ping * 2.4} fill="none" stroke={YEL} strokeWidth={8} opacity={Math.max(0, 1 - ping / 26) * (1 - gone(0))} />}
      </svg>
      {/* (in the map's own push, so it stays on Ok) */}
      <div style={{ position: "absolute", inset: 0, ...zoom }}><Tag f={f} a={okA + 3} x={ok[0] - 60} y={ok[1] + 90} text="OK" size={50} bg={YEL} rot={-4} /></div>
    </AbsoluteFill>
  );
};
