// Kafli 4's boards on the return (rows 19, 21, 22), in the pilot's board style. Content inside y 420-1560 (the slam owns
// the top in row 21, captions at 1610).
//   BoardFjarfest (row 19)  the fund invests: coins go into a company and a block of flats and come back bigger
//   BoardDaemi    (row 21)  the example: one 1.000 kr. note at 17, at the start of the time line
//   BoardVerdb    (row 22)  3,5 % real return: the return's column above the inflation thermometer
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Coin, Note, Piggy, Factory, Flats, Thermo, GREEN, NAVY_L } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["SJÓÐURINN", "FYRIRTÆKI", "HÚSNÆÐI", "DÆMI", "1.000 kr.", "17 ÁRA", "3,5 % Á ÁRI", "RAUNÁVÖXTUN", "ÁVÖXTUN", "VERÐBÓLGA", "3,5 %"];

// ---------------- row 19: the fund invests ----------------
export const BoardFjarfest: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("fjarfest").a, av = cue("fjarfest-avaxtar").a, fy = cue("fjarfest-fyrirtaeki").a, hu = cue("fjarfest-husnaedi").a;
  const k = pop(f, a, 9), PX = 540, PY = 700;
  const sites = [{ at: fy, x: 270, y: 1260, Icon: Factory, label: "FYRIRTÆKI", sc: 1.5 }, { at: hu, x: 810, y: 1240, Icon: Flats, label: "HÚSNÆÐI", sc: 1.25 }];
  // each site: a coin flies out of the box to it, and comes back bigger, again and again (a 36-frame loop)
  const trip = (s: typeof sites[0], i: number) => {
    const t0 = av + 4 + i * 18 + (s.x > PX ? 9 : 0), u = (f - t0) / 36;
    if (u < 0) return null;
    const p = u % 1, out = p < 0.5, q = out ? p * 2 : (p - 0.5) * 2, round = Math.floor(u);
    const x = out ? PX + (s.x - PX) * q : s.x + (PX - s.x) * q, y = out ? PY + 60 + (s.y - 200 - PY - 60) * q : s.y - 200 + (PY + 60 - s.y + 200) * q;
    return <g key={`${s.label}${i}`} transform={`translate(${x} ${y - 160 * Math.sin(Math.PI * q)})`}><Coin r={out ? 26 : 26 + 6 + 2 * Math.min(round, 3)} /></g>;
  };
  const grow = 1 + 0.12 * lin(f, av + 40, hu + 60);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* both sites stand dimmed from the board's start; each lights on its word */}
        {sites.map((s) => { const lit = lin(f, s.at, s.at + 8); return <g key={s.label} opacity={0.35 + 0.65 * lit} transform={`translate(${s.x} ${s.y}) scale(${s.sc * (0.9 + 0.1 * pop(f, s.at, 9))})`}><s.Icon /></g>; })}
        <g transform={`translate(${PX} ${PY + 40 * (1 - k)}) scale(${1.6 * k * grow})`}><Piggy /></g>
        {sites.flatMap((s) => [0, 1].map((i) => trip(s, i)))}
      </svg>
      <Tag f={f} a={a + 4} x={PX} y={470} text="SJÓÐURINN" size={60} />
      {sites.map((s) => <Tag key={s.label} f={f} a={s.at + 6} x={s.x} y={1500} text={s.label} size={48} bg={YEL} />)}
    </AbsoluteFill>
  );
};

// ---------------- row 21: the example ----------------
export const BoardDaemi: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("daemi").a, se = cue("daemi-sedill").a, s17 = cue("daemi-17").a;
  const k = pop(f, a, 9), kn = pop(f, se, 10);
  // the time line along the bottom; on "sautján" the note drops onto its start, marked 17 ÁRA
  const LY = 1180, X0 = 140, X1 = 960;
  const down = interpolate(f, [s17, s17 + 16], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const nx = 540 + (X0 + 200 - 540) * down, ny = 820 + (LY - 190 - 820) * down;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <Arrow f={f} a={a + 4} x0={X0} y0={LY} x1={X1} y1={LY} w={26} col="#9fb4d4" />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${X0 + 20 + i * 140} ${LY - 30} L ${X0 + 20 + i * 140} ${LY + 30}`} stroke={INK} strokeWidth={8} opacity={lin(f, a + 8 + i * 2, a + 12 + i * 2)} />)}
        {kn > 0 && <g transform={`translate(${nx} ${ny}) rotate(${-4 + 4 * down}) scale(${kn * (1 - 0.3 * down)})`}><Note w={640} h={230} text="1.000 kr." size={72} /></g>}
      </svg>
      <Tag f={f} a={a + 2} x={540} y={600} text="DÆMI" size={56} bg={YEL} rot={-2} />
      <Tag f={f} a={s17 + 6} x={X0 + 200} y={LY + 110} text="17 ÁRA" size={60} bg={YEL} />
    </AbsoluteFill>
  );
};

// ---------------- row 22: real return, above inflation ----------------
export const BoardVerdb: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("verdb").a, p35 = cue("verdb-35").a, ra = cue("verdb-raun").a, av = cue("verdb-avoxtun").a, um = cue("verdb-umfram").a, vb = cue("verdb-verdbolga").a;
  const k = pop(f, a, 9), BASE = 1400;
  // the return's column rises on "raunávöxtun"; the thermometer on "umfram" to below it; on "verðbólgu" the gap between
  // them lights: the 3,5 %
  const colH = 620 * interpolate(f, [ra - 2, ra + 18], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const th = interpolate(f, [um, um + 18], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }), kt = pop(f, um - 6, 9);
  const TOPC = BASE - 620, TOPT = BASE - 330, gap = lin(f, vb, vb + 8);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <path d={`M 90 ${BASE + 12} L 990 ${BASE + 12}`} stroke={NAVY_L} strokeWidth={12} strokeLinecap="round" />
        {kt > 0 && <g transform={`translate(330 ${BASE - 300}) scale(${kt * 1.15})`}><Thermo h={520} fill={0.62 * th} /></g>}
        {colH > 2 && <g>
          <rect x={620} y={BASE - colH} width={170} height={colH} rx={12} fill={GREEN} stroke={INK} strokeWidth={10} />
          <path d={`M 600 ${BASE - colH + 30} L 705 ${BASE - colH - 60} L 810 ${BASE - colH + 30} Z`} fill={GREEN} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        </g>}
        {/* inflation's level carried across to the column, and the gap above it lit */}
        {gap > 0 && <g opacity={gap}>
          <path d={`M 380 ${TOPT} L 810 ${TOPT}`} stroke="#e8473f" strokeWidth={8} strokeDasharray="22 14" />
          <rect x={620} y={TOPC} width={170} height={TOPT - TOPC} fill={YEL} stroke={INK} strokeWidth={10} />
        </g>}
      </svg>
      <Tag f={f} a={p35} x={540} y={470} text="3,5 % Á ÁRI" size={64} />
      <Tag f={f} a={ra} x={540} y={580} text="RAUNÁVÖXTUN" size={58} bg={YEL} rot={-2} />
      <Tag f={f} a={av} x={705} y={BASE + 90} text="ÁVÖXTUN" size={46} />
      <Tag f={f} a={vb} x={330} y={BASE + 90} text="VERÐBÓLGA" size={46} />
      <Tag f={f} a={vb + 6} x={900} y={(TOPC + TOPT) / 2} text="3,5 %" size={44} bg={YEL} />
    </AbsoluteFill>
  );
};
