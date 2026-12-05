// Kafli 4's snowball boards (rows 15-17, 20), in the pilot's board style: the fund is the snowball. The snow is the
// contributions: flakes turn into coins, one a month (15); two buckets pour onto the ball, yours (4 %) and your
// employer's (11,5 %) (16), and run together into one (15,5 %, 17); the return lays a new layer on the ball, and next
// year that layer gets its own (20). Content inside y 420-1560 (the slam owns the top in row 17, captions at 1610).
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Coin, Snowball, Flake, Bucket, BLUE, RED } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["LÍFEYRISSJÓÐUR", "SNJÓRINN", "=", "IÐGJÖLDIN", "Í HVERJUM MÁNUÐI", "ÞÚ", "VINNUVEITANDINN", "4 %", "11,5 %", "15,5 %",
  "SAMTALS", "ÁVÖXTUN", "VAXTAVEXTIR"];

/** a falling thing's place: column x0, starting `lag` frames after `from`, falling `fall` frames from y0 to y1 */
const drop = (f: number, from: number, lag: number, fall: number, y0: number, y1: number) => {
  const t = (f - from - lag) / fall;
  return t < 0 || t > 1 ? null : y0 + (y1 - y0) * t * t;
};

// ---------------- row 15: the snow is the contributions ----------------
export const BoardSnjor: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("snjor").a, fl = cue("snjor-flygsur").a, my = cue("snjor-mynt").a, ma = cue("snjor-manudur").a, end = cue("snjor").b;
  const k = pop(f, a, 9);
  const BX = 540, BY = 1220, R0 = 170;
  // the ball grows a little with every flake and coin it catches
  const r = R0 + 40 * lin(f, fl, end);
  // flakes from "snjórinn" in many columns; from "iðgjöldin" they are coins; from "mánuði" one coin a beat, big
  const items: { x: number; y: number; coin: boolean; big?: boolean }[] = [];
  for (let i = 0; i < 40; i++) {
    const lag = i * 4, x = BX + ((i * 97) % 9 - 4) * 50, start = fl + lag;
    if (start > end) break;
    const y = drop(f, fl, lag, 34, 560, BY - r * 0.8);
    if (y !== null) items.push({ x, y, coin: start >= my - 10 });
  }
  for (let i = 0; i < 6; i++) { const y = drop(f, ma, i * 10, 26, 640, BY - r); if (y !== null) items.push({ x: BX, y, coin: true, big: true }); }
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <ellipse cx={BX} cy={BY + r + 6} rx={r * 1.3} ry={26} fill="rgba(255,255,255,0.12)" />
        {items.map((it, i) => <g key={i} transform={`translate(${it.x} ${it.y}) rotate(${(it.y * 0.9) % 360})`}>{it.coin ? <Coin r={it.big ? 34 : 24} /> : <Flake r={22} />}</g>)}
        <g transform={`translate(${BX} ${BY + 40 * (1 - k)}) scale(${k})`}><Snowball r={r} turn={(f - a) * 0.6} /></g>
      </svg>
      <Tag f={f} a={a + 4} x={540} y={1500} text="LÍFEYRISSJÓÐUR" size={52} />
      <Tag f={f} a={fl} x={290} y={470} text="SNJÓRINN" size={54} />
      <Tag f={f} a={my - 2} x={540} y={470} text="=" size={54} bg={YEL} />
      <Tag f={f} a={my} x={800} y={470} text="IÐGJÖLDIN" size={54} bg={YEL} />
      <Tag f={f} a={ma} x={540} y={585} text="Í HVERJUM MÁNUÐI" size={42} />
    </AbsoluteFill>
  );
};

/** a bucket tipped by `tip` (0 upright .. 1 over), its stream of snow falling to (tx, ty) while it pours */
const Pour: React.FC<{ x: number; y: number; w: number; tip: number; side: number; tx: number; ty: number; col: string; text: string; pouring: boolean; f: number }> = ({ x, y, w, tip, side, tx, ty, col, text, pouring, f }) => {
  const lipX = x + side * w * 0.55 * tip, lipY = y - w * 0.3 + w * 0.25 * tip;
  return (
    <g>
      {pouring && <path d={`M ${lipX} ${lipY} Q ${lipX + side * 30} ${(lipY + ty) / 2} ${tx} ${ty}`} fill="none" stroke="#f4f8ff" strokeWidth={w * 0.22} strokeLinecap="round" strokeDasharray={`${w * 0.3} ${w * 0.12}`} strokeDashoffset={-f * 9} opacity={0.95} />}
      <g transform={`translate(${x} ${y}) rotate(${side * 110 * tip})`}><Bucket w={w} col={col} text={text} size={w * 0.24} /></g>
    </g>
  );
};

// ---------------- rows 16-17: yours and your employer's; together ----------------
export const BoardFotur: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("fotur").a, thu = cue("fotur-thu").a, vi = cue("fotur-vinnu").a, el = cue("fotur-ellefu").a, sa = cue("samtals").a;
  const k = pop(f, a, 9), BX = 540, BY = 1260;
  const tipL = interpolate(f, [thu + 6, thu + 18], [0, 0.55], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const tipR = interpolate(f, [el + 6, el + 18], [0, 0.55], { ...cl, easing: Easing.inOut(Easing.cubic) });
  // the red bucket is blank until "ellefu" is spoken, then printed "11,5 %" with its tag
  // row 17: the two buckets slide together and become one, which pours on
  const merge = row >= 17 ? interpolate(f, [sa, sa + 16], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }) : 0;
  const one = row >= 17 && f >= sa + 14, tipOne = one ? interpolate(f, [sa + 18, sa + 30], [0, 0.55], cl) : 0;
  const r = 150 + 20 * lin(f, thu + 18, thu + 60) + 40 * lin(f, el + 18, el + 70) + 40 * (one ? lin(f, sa + 30, sa + 90) : 0);
  const LX = 260 + 280 * merge, RX = 800 - 260 * merge, Y = row >= 17 ? 820 : 700;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(${BX} ${BY + 40 * (1 - k)}) scale(${k})`}><Snowball r={r} turn={(f - a) * 0.5} /></g>
        {!one && pop(f, thu - 4, 9) > 0 && <g opacity={1 - lin(f, sa + 8, sa + 14)}><Pour x={LX} y={Y} w={160 * pop(f, thu - 4, 9)} tip={tipL * (1 - merge)} side={1} tx={BX - 40} ty={BY - r + 10} col={BLUE} text="4 %" pouring={tipL > 0.4 && merge === 0} f={f} /></g>}
        {!one && pop(f, vi, 9) > 0 && <g opacity={1 - lin(f, sa + 8, sa + 14)}><Pour x={RX} y={Y} w={280 * pop(f, vi, 9)} tip={tipR * (1 - merge)} side={-1} tx={BX + 40} ty={BY - r + 10} col={RED} text={f >= el ? "11,5 %" : ""} pouring={tipR > 0.4 && merge === 0} f={f} /></g>}
        {one && <Pour x={BX} y={Y} w={330 * pop(f, sa + 12, 9)} tip={tipOne} side={1} tx={BX + 20} ty={BY - r + 10} col="#6a4a9a" text="15,5 %" pouring={tipOne > 0.4} f={f} />}
      </svg>
      {row === 16 && <Tag f={f} a={thu} x={260} y={430} text="ÞÚ" size={58} />}
      {row === 16 && <Tag f={f} a={vi + 2} x={760} y={430} text="VINNUVEITANDINN" size={46} />}
      {/* the two shares, each on its number, under its owner */}
      {row === 16 && <Tag f={f} a={thu} x={260} y={530} text="4 %" size={54} bg={YEL} />}
      {row === 16 && <Tag f={f} a={el} x={760} y={530} text="11,5 %" size={54} bg={YEL} />}
      {row >= 17 && <Tag f={f} a={sa} x={540} y={1500} text="SAMTALS" size={56} bg={YEL} />}
    </AbsoluteFill>
  );
};

// ---------------- row 20: the return's own layers (compound interest) ----------------
export const BoardLag: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("lag").a, bv = cue("lag-baetist").a, na = cue("lag-naesta").a, vv = cue("lag-vaxtavextir").a;
  const k = pop(f, a, 9), CX = 540, CY = 960;
  // the core; on "Ávöxtunin" a gold layer wraps it; on "ávaxtast" a second, round the first; on "vaxtavextir" a third
  const R = [210, 260, 305, 345];
  const g1 = interpolate(f, [a + 6, bv + 6], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const g2 = interpolate(f, [na, na + 18], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const g3 = interpolate(f, [vv, vv + 18], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const ring = (r0: number, r1: number, g: number, col: string, key: string) => g > 0 && <circle key={key} cx={CX} cy={CY} r={r0 + (r1 - r0) * g} fill={col} stroke={INK} strokeWidth={10} />;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {ring(R[2], R[3], g3, "#fff6d4", "3")}
        {ring(R[1], R[2], g2, "#ffe58a", "2")}
        {ring(R[0], R[1], g1, YEL, "1")}
        <g transform={`translate(${CX} ${CY}) scale(${k})`}><Snowball r={R[0]} turn={(f - a) * 0.3} /></g>
        {f >= bv && <Arrow f={f} a={bv} x0={890} y0={700} x1={CX + 0.75 * R[1]} y1={CY - 0.7 * R[1]} w={22} />}
        {f >= na && <Arrow f={f} a={na + 6} x0={190} y0={1330} x1={CX - 0.72 * R[2]} y1={CY + 0.72 * R[2]} w={22} />}
        {f >= na && <text x={160} y={1420} fontFamily={DISPLAY} fontWeight={800} fontSize={54} fill="#fff" opacity={lin(f, na + 8, na + 16)}>+</text>}
      </svg>
      <Tag f={f} a={bv - 4} x={860} y={620} text="ÁVÖXTUN" size={50} bg={YEL} rot={3} />
      <Tag f={f} a={na + 10} x={270} y={1420} text="ÁVÖXTUN" size={46} />
      <Tag f={f} a={vv} x={540} y={470} text="VAXTAVEXTIR" size={70} bg={YEL} rot={-2} />
    </AbsoluteFill>
  );
};
