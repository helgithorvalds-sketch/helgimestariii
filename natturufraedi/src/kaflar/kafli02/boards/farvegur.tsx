// Kafli 2's river board (rows 13-15), in the pilot's board style (kafli01/boards.tsx), one continuous section that
// grows with the words: a cut along a river's bed (rows 13: the current's arrows, and the ice, rock and sand riding in
// it, each tagged on its word), a speedometer going from 1x to 2x as the arrows lengthen and the load speeds up
// (row 14), then a pebble rolling over the bed and a balance with a fist-sized boulder 64 times heavier, Kári gaping in
// an inset (row 15). Content stays inside y 300-1560 (the slams own the top, the captions sit at 1610).
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, PenPic, pop, sh } from "../../../shared/overlays/board";
import { drawKari } from "../../../shared/cast/recurring";
import { cue } from "../cues";

const WATER = "#3d8fd0", WATER_D = "#2a6fae", BED = "#6b5a4c", BED_D = "#54463c", ROCK = "#8d8a86", SAND = "#d9b77a", ICE = "#e8f4fb";
/** the strings this board writes (the glyph check) */
export const LABELS = ["ÍS", "GRJÓT", "SAND", "1×", "2×", "64×"];
/** the section: the water from y TOP to the bed's line at BED_Y (wavy), across the whole board */
const TOP = 540, BED_Y = (x: number) => 1090 + 18 * Math.sin(x * 0.012 + 0.6) + 10 * Math.sin(x * 0.031);
const pathOf = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/** the flow's speed factor: 1 until "tvöfalt", then 2 (eased over 16 frames) */
const speedAt = (f: number) => 1 + interpolate(f, [cue("farvegur-2x").a, cue("farvegur-2x").a + 16], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
/** how far the water has carried things by frame f (px), the integral of the speed */
const carried = (f: number, a: number) => {
  const s0 = cue("farvegur-2x").a, n = Math.max(0, f - a);
  return 6 * (n + Math.max(0, f - Math.max(a, s0)) * (speedAt(f) - 1) * 0.92);
};

/** an inked chunk of ice riding the water (w px) */
const IceChunk: React.FC<{ w: number; rot: number }> = ({ w, rot }) => (
  <g transform={`rotate(${rot})`}>
    <path d={`M ${-w / 2} ${-w * 0.2} L ${-w * 0.2} ${-w * 0.42} L ${w * 0.35} ${-w * 0.36} L ${w / 2} ${-w * 0.05} L ${w * 0.3} ${w * 0.32} L ${-w * 0.4} ${w * 0.28} Z`} fill={ICE} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M ${-w * 0.3} ${-w * 0.18} L ${w * 0.1} ${-w * 0.26}`} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />
    <path d={`M ${-w * 0.36} ${w * 0.18} L ${w * 0.24} ${w * 0.22}`} stroke="#a9d3ec" strokeWidth={7} strokeLinecap="round" />
  </g>
);
/** a rounded stone (r px), with a pale top */
const Stone: React.FC<{ r: number; rot?: number; col?: string }> = ({ r, rot = 0, col = ROCK }) => (
  <g transform={`rotate(${rot})`}>
    <path d={`M ${-r} 0 Q ${-r} ${-r * 0.8} ${-r * 0.1} ${-r * 0.82} Q ${r * 0.95} ${-r * 0.75} ${r} ${r * 0.05} Q ${r * 0.85} ${r * 0.72} 0 ${r * 0.7} Q ${-r * 0.9} ${r * 0.7} ${-r} 0 Z`} fill={col} stroke={INK} strokeWidth={Math.max(4, r * 0.14)} strokeLinejoin="round" />
    <ellipse cx={-r * 0.25} cy={-r * 0.4} rx={r * 0.42} ry={r * 0.18} fill="#ffffff" opacity={0.35} />
  </g>
);

/** the speedometer (row 14): a dial from 1x to 2x, its needle at v (1..2) */
const Speedo: React.FC<{ x: number; y: number; v: number; k: number }> = ({ x, y, v, k }) => {
  const ang = -60 + 120 * (v - 1), r = 170;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={`M ${-r} 40 A ${r} ${r} 0 0 1 ${r} 40 Z`} fill="#ffffff" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <path d={`M ${-r * 0.78} 20 A ${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.78} 20`} fill="none" stroke="#e9eef2" strokeWidth={34} />
      <path d={`M ${r * 0.1} ${-r * 0.79} A ${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.78} 20`} fill="none" stroke="#ff8a3a" strokeWidth={34} opacity={lin(v, 1.2, 2)} />
      {[[-60, "1×"], [60, "2×"]].map(([a, t]) => { const rad = ((a as number) * Math.PI) / 180; return <text key={t as string} x={Math.sin(rad) * r * 0.55} y={-Math.cos(rad) * r * 0.55 + 22} fontFamily={DISPLAY} fontWeight={800} fontSize={56} textAnchor="middle" fill={INK}>{t}</text>; })}
      <g transform={`rotate(${ang})`}><path d={`M -12 10 L 0 ${-r * 0.82} L 12 10 Z`} fill="#e8473f" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>
      <circle r={20} fill={INK} />
    </g>
  );
};
/** the balance (row 15): a pebble on the left pan, the 64x boulder on the right; tip 0..1 as the boulder lands */
const Balance: React.FC<{ x: number; y: number; tip: number; boulder: number; k: number }> = ({ x, y, tip, boulder, k }) => {
  const ang = 16 * tip, L = 230, dy = (s: number) => s * L * Math.sin((ang * Math.PI) / 180), py = 150;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M -60 250 L 60 250 L 22 0 L -22 0 Z" fill="#c9ccd2" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <g transform={`rotate(${ang})`}><rect x={-L - 20} y={-14} width={2 * L + 40} height={28} rx={12} fill="#c9ccd2" stroke={INK} strokeWidth={9} /></g>
      <circle r={20} fill={YEL} stroke={INK} strokeWidth={8} />
      {[-1, 1].map((s) => {
        const px = s * L * Math.cos((ang * Math.PI) / 180), pyy = dy(s) + py;
        return <g key={s}>
          <line x1={px} y1={dy(s)} x2={px - 70} y2={pyy} stroke={INK} strokeWidth={6} /><line x1={px} y1={dy(s)} x2={px + 70} y2={pyy} stroke={INK} strokeWidth={6} />
          <path d={`M ${px - 100} ${pyy} Q ${px} ${pyy + 50} ${px + 100} ${pyy} Z`} fill="#eef1f4" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          {s < 0 ? <g transform={`translate(${px} ${pyy - 14})`}><Stone r={16} /></g>
            : boulder > 0 && <g transform={`translate(${px} ${pyy - 62 + 220 * (1 - boulder) ** 2})`}><Stone r={64} rot={-8} col="#9a9590" /></g>}
        </g>;
      })}
    </g>
  );
};

export const BoardFarvegur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("farvegur").a, flow = cue("farvegur-flow").a, cIs = cue("farvegur-is").a, cGr = cue("farvegur-grjot").a, cSa = cue("farvegur-sand").a;
  const c2 = cue("farvegur-2x").a, roll = cue("farvegur-roll").a, c64 = cue("farvegur-64").a, kari = cue("kari-gapir").a;
  const k = pop(f, a, 9), v = speedAt(f), d = carried(f, flow);
  const bed: [number, number][] = []; for (let x = -40; x <= 1120; x += 20) bed.push([x, BED_Y(x)]);
  // the load riding the water: it enters at the left on its word and is carried right (wrapping), bobbing
  const ride = (t0: number, x0: number, y: number, span = 1300) => { const x = ((x0 + carried(f, t0)) % span) - 120; return { x, y: y + 10 * Math.sin(f * 0.18 + x0) }; };
  const ice = ride(cIs, 220, 650), rocks = [0, 1, 2].map((i) => ride(cGr, 160 + i * 380, 930 + 40 * (i % 2))), sand = Array.from({ length: 30 }, (_, i) => ride(cSa, (i * 151) % 1300, 720 + ((i * 47) % 280)));
  // row 15: the pebble rolls along the bed; the balance comes in on "sextíu", the boulder drops onto it
  const late = f >= cue("farvegur-roll").a - 30, bal = pop(f, c64, 9), boulder = interpolate(f, [c64 + 6, c64 + 16], [0, 1], { ...cl, easing: Easing.in(Easing.quad) });
  const tip = interpolate(f, [c64 + 15, c64 + 30], [-0.3, 1], { ...cl, easing: Easing.out(Easing.back(2)) });
  const speedoK = pop(f, c2 - 10, 8) * (1 - lin(f, roll - 22, roll - 10)), pebX = 180 + Math.max(0, f - roll) * 9;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* the water body and the bed under it */}
        <rect x={-40} y={TOP} width={1160} height={620} fill={WATER} />
        <path d={`M -40 ${TOP} L 1120 ${TOP} L 1120 ${TOP + 70} L -40 ${TOP + 70} Z`} fill="#5ea6dc" />
        <path d={pathOf([...bed, [1120, 1300], [-40, 1300]]) + " Z"} fill={BED} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        {Array.from({ length: 18 }, (_, i) => <ellipse key={i} cx={(i * 131) % 1100} cy={1150 + ((i * 53) % 120)} rx={18 + (i % 3) * 6} ry={10} fill={BED_D} />)}
        <path d={`M -40 ${TOP} L 1120 ${TOP}`} stroke={INK} strokeWidth={10} />
        {/* the surface's ripples, sliding with the flow */}
        {Array.from({ length: 6 }, (_, i) => { const x = ((i * 220 + d * 1.2) % 1320) - 140; return <path key={i} d={`M ${x} ${TOP + 30} q 30 -16 60 0 t 60 0`} fill="none" stroke="#d8eefb" strokeWidth={8} strokeLinecap="round" />; })}
        {/* the current's arrows: they appear on "hratt" and stretch at twice the speed */}
        {[0, 1, 2, 3, 4].map((i) => {
          if (f < flow) return null;
          const y = 660 + i * 92, L = (170 + 30 * (i % 3)) * (v - 0.15) * pop(f, flow + i * 3, 7) * (i === 4 ? 0.7 : 1), x = ((i * 430 + d * (0.9 - 0.08 * Math.abs(i - 1.5))) % 1180) - 100;
          return <Arrow key={i} f={f} a={flow + i * 3} x0={x} y0={y} x1={x + L} y1={y} w={32 + 6 * (v - 1)} col={YEL} />;
        })}
        {/* the load */}
        {f >= cSa && sand.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={7 + (i % 3) * 2} fill={SAND} stroke={INK} strokeWidth={3.5} opacity={pop(f, cSa + (i % 5), 6)} />)}
        {f >= cGr && rocks.map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y})`}><Stone r={34 + 8 * (i % 2)} rot={(f - cGr) * (4 + i) * v} /></g>)}
        {f >= cIs && <g transform={`translate(${ice.x} ${ice.y})`}><IceChunk w={150} rot={6 * Math.sin(f * 0.1)} /></g>}
        {/* row 15: the pebble rolling over the bed */}
        {f >= roll && <g transform={`translate(${pebX % 1200} ${BED_Y(pebX % 1200) - 24})`}><Stone r={22} rot={(f - roll) * 24} /></g>}
        {speedoK > 0 && <Speedo x={540} y={1490} v={v} k={speedoK} />}
        {late && bal > 0 && <Balance x={380} y={1335} tip={tip} boulder={boulder} k={0.9 * bal} />}
      </svg>
      {/* the tags ride with their things (white, the Skotlisti's ÍS, GRJÓT, SAND), then settle once the speed doubles */}
      <Tag f={f} a={cIs} x={Math.max(130, Math.min(950, ice.x))} y={ice.y - 115} text="ÍS" size={54} />
      <Tag f={f} a={cGr} x={Math.max(150, Math.min(930, rocks[1].x))} y={rocks[1].y + 100} text="GRJÓT" size={54} />
      <Tag f={f} a={cSa} x={Math.max(140, Math.min(940, sand[3].x))} y={sand[3].y - 70} text="SAND" size={54} />
      {late && <Tag f={f} a={c64 + 18} x={600} y={1235} text="64×" size={64} bg={YEL} rot={-4} />}
      {/* Kári, inset, gaping */}
      {f >= kari && (
        <div style={{ position: "absolute", left: 720, top: 1185, width: 330, height: 330, borderRadius: 999, overflow: "hidden", background: "#e9d7b8",
          border: `12px solid ${INK}`, boxShadow: sh(12), transform: `scale(${pop(f, kari, 8)}) rotate(4deg)` }}>
          <PenPic w={330} h={330} k={0.8} dep="kari-shock" style={{ position: "absolute", left: 0, top: 0 }}
            draw={(p) => { p.g.translate(-92, -176); drawKari(p, "shock", { headTilt: 6, lookY: 0, light: -2.1 }); }} />
        </div>
      )}
    </AbsoluteFill>
  );
};
