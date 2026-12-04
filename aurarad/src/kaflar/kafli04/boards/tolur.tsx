// Kafli 4's boards on the funds' size (rows 9-11), in the pilot's board style. Content inside y 420-1560 (the slams own
// the top in rows 9 and 10, the captions sit at 1610).
//   BoardTurn  (row 9)   a tower of banknote bundles growing up to just under the slam: the funds' 8.878 ma. kr.
//   BoardMann  (row 10)  the tower parts into rows of little people, each with a bundle; Kári, shocked, in an inset
//   BoardSulur (row 11)  the funds as a share of the economy: Denmark's bar, then Iceland's rising beside it
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, PenPic, pop } from "../../../shared/overlays/board";
import { bodyFront } from "../../../shared/look/toon";
import { KARI, SEEDS } from "../../../shared/cast/recurring";
import { cue } from "../cues";
import { Fig, FIG_COLS, MONEY, MONEY_D, PAPER, NAVY_L, RED, BLUE } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["LÍFEYRISSJÓÐIRNIR", "ÍSLAND", "DANMÖRK", "MIÐAÐ VIÐ STÆRÐ ÞJÓÐARINNAR", "EITT STÆRSTA Í HEIMI"];

/** a bundle of banknotes seen from the side (w x h), its paper band */
const Bundle: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={MONEY} stroke={INK} strokeWidth={6} />
    <path d={`M ${-w / 2 + 10} ${-h / 6} L ${w / 2 - 10} ${-h / 6} M ${-w / 2 + 10} ${h / 6} L ${w / 2 - 10} ${h / 6}`} stroke={MONEY_D} strokeWidth={4} />
    <rect x={-w * 0.09} y={-h / 2} width={w * 0.18} height={h} fill={PAPER} stroke={INK} strokeWidth={5} />
  </g>
);
const TW = 420, BH = 46, BASE = 1440, LAYERS = 19;

// ---------------- row 9: the tower ----------------
export const BoardTurn: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("turn").a, vex = cue("turn-vex").a, sj = cue("turn-sjodir").a, end = cue("slam-8878").a + 6;
  const k = pop(f, a, 9);
  // four bundles at first; from "eiga" the tower grows layer by layer, up to just under the slam by "níu"
  const n = Math.round(4 + (LAYERS - 4) * interpolate(f, [vex, end], [0, 1], { ...cl, easing: Easing.in(Easing.quad) }));
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <path d={`M 120 ${BASE + BH / 2 + 6} L 960 ${BASE + BH / 2 + 6}`} stroke={NAVY_L} strokeWidth={14} strokeLinecap="round" />
        {Array.from({ length: n }, (_, i) => {
          const ki = i < 4 ? k : pop(f, vex + (i - 4) * ((end - vex) / (LAYERS - 4)), 5);
          return <g key={i} transform={`translate(${540 + ((i * 37) % 3 - 1) * 8} ${BASE - i * BH}) scale(${ki})`}><Bundle w={TW} h={BH - 4} /></g>;
        })}
      </svg>
      <Tag f={f} a={sj} x={540} y={1545} text="LÍFEYRISSJÓÐIRNIR" size={52} bg={YEL} />
    </AbsoluteFill>
  );
};

// ---------------- row 10: per head ----------------
const COLS = 5, ROWS = 4;
export const BoardMann: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("mann").a, sk = cue("mann-skipt").a, ka = cue("mann-kari").a;
  const k = pop(f, a, 6);
  // the tower (from the board before) sinks and fades as the people pop in row by row, each with a bundle
  const gone = lin(f, sk, sk + 14), kk = pop(f, ka, 10);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {gone < 1 && Array.from({ length: LAYERS }, (_, i) => <g key={i} opacity={1 - gone} transform={`translate(${540 + ((i * 37) % 3 - 1) * 8} ${BASE - i * BH + 400 * gone})`}><Bundle w={TW} h={BH - 4} /></g>)}
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const c = i % COLS, r = Math.floor(i / COLS), ki = pop(f, sk + 6 + r * 6 + c * 2, 8);
          if (ki <= 0 || (r === ROWS - 1 && c >= COLS - 2)) return null; // Kári's inset sits there
          const x = 150 + c * 195 + (r % 2) * 40, y = 700 + r * 215;
          return <g key={i} transform={`translate(${x} ${y}) scale(${0.95 * ki})`}>
            <Fig col={FIG_COLS[(i * 3) % FIG_COLS.length]} hair={["#5a3b2a", "#e0b25a", "#2a1f1a", "#a8552a"][i % 4]} up />
            <g transform="translate(0 -232)"><Bundle w={96} h={34} /></g>
          </g>;
        })}
      </svg>
      {/* Kári, shocked, in a round inset at the bottom right */}
      {kk > 0 && <div style={{ position: "absolute", left: 860 - 130, top: 1420 - 130, width: 260, height: 260, borderRadius: 130, overflow: "hidden", background: "#9fd0ee",
        border: `12px solid ${INK}`, boxShadow: `0 10px 0 ${INK}`, transform: `scale(${kk}) rotate(4deg)` }}>
        <div style={{ position: "absolute", left: -32, top: -36 }}>
          <PenPic w={360} h={600} k={0.6} dep="kariShock" draw={(p) => bodyFront(p, KARI, { mode: "stand", expr: "shock", seed: SEEDS.kari, look: -0.2, lookY: -0.2 })} />
        </div>
      </div>}
    </AbsoluteFill>
  );
};

// ---------------- row 11: among the biggest in the world ----------------
const BARS = [
  { h: 780, col: RED, label: "DANMÖRK" },
  { h: 720, col: BLUE, label: "ÍSLAND" },
  { h: 470, col: NAVY_L }, { h: 360, col: NAVY_L }, { h: 250, col: NAVY_L }, { h: 170, col: NAVY_L },
];
const BX0 = 150, BW = 120, BG = 22, BBASE = 1420;
export const BoardSulur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("sulur").a, ad = cue("sulur-adrir").a, is = cue("sulur-island").a, he = cue("sulur-heimi").a;
  const k = pop(f, a, 9);
  const grow = (i: number) => (i === 1 ? interpolate(f, [is - 6, is + 18], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.2)) }) : interpolate(f, [ad + i * 3, ad + i * 3 + 14], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }));
  const star = pop(f, he, 10);
  const xOf = (i: number) => BX0 + i * (BW + BG) + BW / 2;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <path d={`M 100 ${BBASE} L 1000 ${BBASE}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d={`M 100 ${BBASE} L 1000 ${BBASE}`} stroke={NAVY_L} strokeWidth={8} strokeLinecap="round" />
        {BARS.map((b, i) => { const h = b.h * grow(i); return h > 1 && <g key={i}>
          <rect x={xOf(i) - BW / 2} y={BBASE - h} width={BW} height={h} rx={10} fill={b.col} stroke={INK} strokeWidth={9} />
        </g>; })}
        {/* Iceland's bar glows on "heimi" */}
        {star > 0 && <rect x={xOf(1) - BW / 2 - 14} y={BBASE - BARS[1].h - 14} width={BW + 28} height={BARS[1].h + 14} rx={16} fill="none" stroke={YEL} strokeWidth={10} opacity={star * (0.6 + 0.4 * Math.sin(f / 5))} />}
      </svg>
      <Tag f={f} a={a + 4} x={540} y={470} text="MIÐAÐ VIÐ STÆRÐ ÞJÓÐARINNAR" size={42} />
      {/* the two named bars carry their names, upright along them */}
      <Tag f={f} a={ad + 10} x={xOf(0)} y={BBASE - BARS[0].h / 2} text="DANMÖRK" size={42} rot={-90} />
      <Tag f={f} a={is + 14} x={xOf(1)} y={BBASE - BARS[1].h / 2} text="ÍSLAND" size={46} bg={YEL} rot={-90} />
      <Tag f={f} a={he + 2} x={680} y={760} text="EITT STÆRSTA Í HEIMI" size={46} bg={YEL} rot={-3} />
    </AbsoluteFill>
  );
};
