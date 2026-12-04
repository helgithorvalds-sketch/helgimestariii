// Kafli 4's board on the ageing nation (rows 33-35), in the pilot's board style: an elder sits on a plank; five people
// of working age hold it up on their raised hands (Í DAG: ≈ 5 Á MÓTI 1); three walk out of the frame and two are left (EFTIR 50
// ÁR: ≈ 2 Á MÓTI 1); the two buckle under the load, the plank riding down with their hands. One board across the three rows, building on the words; content inside y 420-1560
// (captions at 1610).
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Fig, FIG_COLS } from "./icons";

/** the strings this board writes (the glyph check) */
export const LABELS = ["Í DAG: ≈ 5 Á MÓTI 1", "EFTIR 50 ÁR: ≈ 2 Á MÓTI 1", "UNGA FÓLKIÐ"];

const BASE = 1420, SC = 1.5;
/** where the raised hands are (Fig's `up` arm ends 230 px over its feet, less 26 per unit of sag), at scale SC */
const HANDS = (sag: number) => BASE - SC * (230 - 26 * sag);
/** the five workers' places with five under the plank, and with the two left (the 2nd and 4th) spread under it */
const X5 = [180, 360, 540, 720, 900], STAY = [1, 3], X2 = [330, 750];

export const BoardThjodin: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("eldast").a, el = cue("eldast-eldri").a, fi = cue("eldast-fimm").a, hl = cue("eldast-hlutfall").a;
  const fa = row >= 34 ? cue("tvaer-fara").a : 1e9, tv = row >= 34 ? cue("tvaer-hlutfall").a : 1e9;
  const un = row >= 35 ? cue("thungt-unga").a : 1e9, sg = row >= 35 ? cue("thungt-sag").a : 1e9;
  const k = pop(f, a, 9);
  // the plank rides on the workers' raised hands from the start
  const walk = interpolate(f, [fa, fa + 30], [0, 1], { ...cl, easing: Easing.in(Easing.quad) });
  const spread = interpolate(f, [fa + 22, fa + 40], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const sag = row >= 35 ? interpolate(f, [sg - 30, sg + 6], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }) * (0.85 + 0.15 * Math.sin(f * 0.6)) : 0;
  const plankY = HANDS(sag) - 20;
  const tilt = 3 * sag * Math.sin(f * 0.25);
  const glowYoung = row >= 35 ? lin(f, un, un + 8) : 0;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <path d={`M 40 ${BASE + 8} L 1040 ${BASE + 8}`} stroke="#2c3f75" strokeWidth={14} strokeLinecap="round" />
        {/* the workers */}
        {X5.map((x0, i) => {
          // the five stand dimmed from "eldast" (the board is never just the elder) and light up, one by one, on "fimm"
          const ki = row > 33 ? 1 : pop(f, el + 6 + i * 2, 9), lit = row > 33 ? 1 : lin(f, fi + i * 4, fi + i * 4 + 6), stays = STAY.includes(i);
          if (ki <= 0) return null;
          const x = stays ? x0 + (X2[STAY.indexOf(i)] - x0) * spread : x0 + 1250 * walk;
          if (!stays && x > 1200) return null;
          return <g key={i} opacity={0.35 + 0.65 * lit} transform={`translate(${x} ${BASE + 60 * (1 - ki)}) scale(${SC * ki})`}>
            {stays && glowYoung > 0 && <ellipse cx={0} cy={-100} rx={62} ry={118} fill="none" stroke={YEL} strokeWidth={6} opacity={glowYoung} />}
            <Fig col={FIG_COLS[i]} hair={["#5a3b2a", "#e0b25a", "#2a1f1a", "#a8552a", "#5a3b2a"][i]} up={stays || walk < 0.05} sag={stays ? sag : 0} smile={!(stays && sag > 0.3)} />
          </g>;
        })}
        {/* the plank and the elder on it */}
        <g transform={`translate(540 ${plankY}) rotate(${tilt})`}>
          <rect x={-430} y={-18} width={860} height={36} rx={10} fill="#a0703f" stroke={INK} strokeWidth={9} />
          {pop(f, el, 10) > 0 && <g transform={`translate(0 -20) scale(${1.5 * pop(f, el, 10)})`}><Fig elder col="#8a8f9a" /></g>}
        </g>
        {/* drops of sweat off the two */}
        {sag > 0.4 && X2.map((x, i) => { const t = ((f * 0.05 + i * 0.5) % 1); return <path key={i} d={`M ${x + 44} ${BASE - 330 + 120 * t} q 10 16 0 26 q -10 -10 0 -26 Z`} fill="#9fd0ee" stroke={INK} strokeWidth={4} opacity={1 - t} />; })}
      </svg>
      {/* the ratios, each on its word: 2026's, then 2076's in its place */}
      {!(row >= 34 && f >= tv) && <Tag f={f} a={hl} x={540} y={520} text="Í DAG: ≈ 5 Á MÓTI 1" size={60} />}
      {row >= 34 && <Tag f={f} a={tv} x={540} y={520} text="EFTIR 50 ÁR: ≈ 2 Á MÓTI 1" size={54} bg={YEL} />}
      {row >= 35 && <Tag f={f} a={un + 4} x={540} y={1520} text="UNGA FÓLKIÐ" size={52} bg={YEL} />}
    </AbsoluteFill>
  );
};
