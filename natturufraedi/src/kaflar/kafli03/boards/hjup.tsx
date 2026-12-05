// Kafli 3's boards on the air round the Earth (rows 17-20), in the pilot's board style (plum ink, flat fills, popped in
// on their cues), on the night of space. Content stays inside y 300-1560 (the captions sit at 1610).
//   BoardOson  (row 17)     the Earth with the sun above it; violet sunburn arrows rain down on it until, on
//                           "ósonlagið", a thin layer draws on high over it and stops them (a splash where each hits);
//                           it shines on "sólarvörn". No other labels (the Skotlisti). Kári's gasp is the overlay's.
//   BoardHjup  (rows 18-20) the Earth from space; on "koltvíoxíð" CO₂ molecules drift in to a ring round it, and on
//                           "gróðurhúsalofttegund" the clear, unlabelled layer fills between them. Row 19: the sun on
//                           "sólin", yellow light in on "hitar" (the Earth warms), red wavy heat out on "sendir". Row 20:
//                           from "halda" red heat hits the molecules, which glow and send it back out every way, down
//                           to the Earth too; on "gróðurhúsaáhrif" the whole layer glows warm (the effect named; no
//                           tag: the caption's yellow word says it, look round 1 m1).
import React from "react";
import { AbsoluteFill } from "remotion";
import { YEL, ease, lin } from "../../../shared/overlays/util";
import { BOARD_BG, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Earth, Sun, Ray, Wave, CO2, Stars, VIOLET } from "./earth";

/** the strings these boards write (the glyph check): none, the caption names the effect */
export const LABELS: string[] = [];

const rad = (d: number) => (d * Math.PI) / 180;

// ---------------- row 17: the ozone layer ----------------
/** the violet sunburn arrows: one fired every 3 frames from the sun at S toward a spot on the Earth's sunny side; each
 *  stops at the layer (radius R) if the layer is drawn by the time it gets there, else at the ground (a hot splash) */
const BoardOsonArrows: React.FC<{ f: number; a: number; lag: number; E: { x: number; y: number; r: number }; R: number; S: { x: number; y: number; r: number } }> = ({ f, a, lag, E, R, S }) => {
  const out: React.ReactNode[] = [], v = 24;
  // the first distance t along the ray from (sx, sy) in direction (dx, dy) at which it is within radius r of the Earth
  const enter = (sx: number, sy: number, dx: number, dy: number, r: number) => {
    const ox = sx - E.x, oy = sy - E.y, b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, disc = b * b - c;
    return disc < 0 ? Infinity : -b - Math.sqrt(disc);
  };
  for (let n = 0; n < 48; n++) {
    const t0 = a + 3 + n * 3;
    if (f < t0) continue;
    // aim: a spot on the Earth's face toward the sun, spread across it
    const o = [-0.7, 0.2, -0.3, 0.6, -0.55, 0.05, 0.45, -0.15, 0.7][n % 9], toS = Math.atan2(S.y - E.y, S.x - E.x) + o * 0.9;
    const ax = E.x + Math.cos(toS) * E.r * 0.6, ay = E.y + Math.sin(toS) * E.r * 0.6;
    const sx = S.x + o * 30, sy = S.y - o * 30, L = Math.hypot(ax - sx, ay - sy), dx = (ax - sx) / L, dy = (ay - sy) / L;
    const atLayer = enter(sx, sy, dx, dy, R), atGround = enter(sx, sy, dx, dy, E.r), stop = t0 + (atLayer - S.r) / v >= lag + 4 ? atLayer : atGround;
    const head = S.r + v * (f - t0), tip = Math.min(head, stop), tail = Math.max(S.r, tip - 190), hit = head >= stop, since = hit ? (head - stop) / v : 0;
    if (since > 9 || tip <= tail) continue;
    const op = hit ? 1 - since / 9 : 1, ground = stop === atGround;
    out.push(<g key={n} opacity={op}>
      <Ray x0={sx + dx * tail} y0={sy + dy * tail} x1={sx + dx * tip} y1={sy + dy * tip} k={1} col={VIOLET} w={26} />
      {hit && <circle cx={sx + dx * stop} cy={sy + dy * stop} r={16 + 40 * (since / 9)} fill="none" stroke={ground ? "#ff7a3a" : "#e9f4ff"} strokeWidth={10} />}
    </g>);
  }
  return <>{out}</>;
};
export const BoardOson: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("oson").a, lag = cue("oson-lag").a, vorn = cue("oson-vorn").a;
  const k = pop(f, a, 8), E = { x: 540, y: 1250, r: 300 }, R = 430, S = { x: 175, y: 430, r: 80 };
  const draw = lin(f, lag, lag + 12), shine = vorn <= f ? 0.5 + 0.5 * Math.sin(Math.min(1, (f - vorn) / 10) * Math.PI) : 0;
  // the layer: an arc high over the Earth, drawn on from its middle out
  const half = 75 * draw, arc = (r: number) => `M ${E.x + r * Math.cos(rad(-90 - half))} ${E.y + r * Math.sin(rad(-90 - half))} A ${r} ${r} 0 0 1 ${E.x + r * Math.cos(rad(-90 + half))} ${E.y + r * Math.sin(rad(-90 + half))}`;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <Stars f={f} />
        <g transform={`translate(0 ${80 * (1 - k)})`}>
          <Earth cx={E.x} cy={E.y} r={E.r} id="oson" />
          <Sun cx={S.x} cy={S.y} r={S.r} f={f} />
          <BoardOsonArrows f={f} a={a} lag={lag} E={E} R={R} S={S} />
          {draw > 0 && <g>
            <path d={arc(R)} fill="none" stroke="#7fb8ff" strokeWidth={30 + 10 * shine} strokeLinecap="round" opacity={0.35} />
            <path d={arc(R)} fill="none" stroke="#e9f4ff" strokeWidth={10} strokeLinecap="round" opacity={0.9} />
            {shine > 0 && <path d={arc(R)} fill="none" stroke={YEL} strokeWidth={6} strokeLinecap="round" opacity={shine} strokeDasharray="30 40" strokeDashoffset={-f * 4} />}
          </g>}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- rows 18-20: the greenhouse ----------------
const E = { x: 540, y: 1010, r: 230 }, RING = 335;
/** the molecules' places in the ring (degrees round the Earth) */
const SLOTS = [-150, -118, -86, -54, -22, 10, 42, 74, 106, 138, 170, 202];
const molAt = (i: number) => ({ x: E.x + RING * Math.cos(rad(SLOTS[i])), y: E.y + RING * Math.sin(rad(SLOTS[i])) });
/** the heat sent out on row 19 (degrees), and on row 20 the two that hit a molecule (slot index) */
const OUT = [-60, -20, 25];
const HELD = [{ slot: 2, from: -86 }, { slot: 9, from: 138 }, { slot: 5, from: 10 }];

export const BoardHjup: React.FC<{ f: number }> = ({ f }) => {
  const c = (id: string) => cue(id).a;
  const a = c("hjup"), co2 = c("hjup-co2"), lag = c("hjup-lag"), sol = c("hjup-sol"), hit = c("hjup-hitar"), ut = c("hjup-ut"), halda = c("hjup-halda"), tag = c("hjup-tag");
  const k = pop(f, a, 8), fill = lin(f, lag, lag + 14), named = lin(f, tag, tag + 10), throb = named * (0.75 + 0.25 * Math.sin((f - tag) * 0.35));
  const warm = 0.55 * lin(f, hit + 8, hit + 30) + 0.45 * lin(f, halda + 20, halda + 60);
  const sun = { x: 175, y: 420, r: 88 };
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <Stars f={f} />
        <g transform={`translate(0 ${80 * (1 - k)})`}>
          {/* the clear layer: a pale band between the molecules, unlabelled */}
          {fill > 0 && <g opacity={fill}>
            {named > 0 && <circle cx={E.x} cy={E.y} r={RING - 20} fill="none" stroke="#ff9a4a" strokeWidth={150} opacity={0.22 * throb} />}
            <circle cx={E.x} cy={E.y} r={RING} fill="none" stroke={named > 0.5 ? "#ffc98f" : "#bfe3ff"} strokeWidth={70} opacity={0.22 + 0.2 * throb} />
            <circle cx={E.x} cy={E.y} r={RING - 35} fill="none" stroke="#e9f4ff" strokeWidth={4} opacity={0.6} />
            <circle cx={E.x} cy={E.y} r={RING + 35} fill="none" stroke="#e9f4ff" strokeWidth={4} opacity={0.6} />
          </g>}
          <Earth cx={E.x} cy={E.y} r={E.r} warm={warm} id="hjup" />
          {/* row 19: the sun, its light in, the heat out */}
          {f >= sol && <g transform={`translate(${sun.x} ${sun.y}) scale(${pop(f, sol, 8)}) translate(${-sun.x} ${-sun.y})`}><Sun cx={sun.x} cy={sun.y} r={sun.r} f={f} /></g>}
          {[-0.5, 0, 0.5].map((o, i) => {
            const tx = E.x - 120 + o * 260, ty = E.y - 150 + o * 150, d = Math.hypot(tx - sun.x, ty - sun.y), ux = (tx - sun.x) / d, uy = (ty - sun.y) / d;
            return <Ray key={i} x0={sun.x + ux * 130} y0={sun.y + uy * 130} x1={tx - ux * 20} y1={ty - uy * 20} k={lin(f, hit + i * 4, hit + i * 4 + 14)} w={22} />;
          })}
          {OUT.map((deg, i) => {
            const ux = Math.cos(rad(deg)), uy = Math.sin(rad(deg));
            return <Wave key={i} x0={E.x + ux * (E.r + 12)} y0={E.y + uy * (E.r + 12)} x1={E.x + ux * 760} y1={E.y + uy * 760} k={lin(f, ut + i * 5, ut + i * 5 + 18)} f={f} />;
          })}
          {/* row 20: heat that hits a molecule, and the molecule sending it back every way, down to the Earth too */}
          {HELD.map(({ slot, from }, i) => {
            const m = molAt(slot), ux = Math.cos(rad(from)), uy = Math.sin(rad(from)), t0 = halda + i * 8, got = lin(f, t0 + 12, t0 + 16);
            return <g key={i}>
              <Wave x0={E.x + ux * (E.r + 12)} y0={E.y + uy * (E.r + 12)} x1={m.x - ux * 34} y1={m.y - uy * 34} k={lin(f, t0, t0 + 12)} f={f} w={12} />
              {got > 0 && [0, 90, 180, 270].map((d, j) => {
                const back = rad(from + 180 + d), r0 = 40, L = d === 0 ? RING - E.r - 30 : 150;
                return <Wave key={j} x0={m.x + Math.cos(back) * r0} y0={m.y + Math.sin(back) * r0} x1={m.x + Math.cos(back) * (r0 + L)} y1={m.y + Math.sin(back) * (r0 + L)} k={lin(f, t0 + 16 + j * 2, t0 + 28 + j * 2)} f={f} w={d === 0 ? 14 : 10} />;
              })}
            </g>;
          })}
          {/* the molecules: drifting in from outside on "koltvíoxíð" to their places in the ring */}
          {SLOTS.map((_, i) => {
            const t = ease(f, co2 + i * 2, co2 + i * 2 + 22), ang = rad(SLOTS[i]), far = 560 + 80 * (i % 3);
            const x = E.x + Math.cos(ang) * (RING + (far - RING) * (1 - t)), y = E.y + Math.sin(ang) * (RING + (far - RING) * (1 - t));
            const held = HELD.findIndex((h) => h.slot === i), glow = held >= 0 ? lin(f, halda + held * 8 + 12, halda + held * 8 + 16) * (0.6 + 0.4 * Math.sin(f * 0.5)) : 0;
            if (f < co2) return null;
            return <CO2 key={i} x={x + 4 * Math.sin(f * 0.1 + i)} y={y + 4 * Math.cos(f * 0.08 + i)} s={20} rot={SLOTS[i] + 90 + 10 * Math.sin(f * 0.07 + i)} glow={glow} />;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
