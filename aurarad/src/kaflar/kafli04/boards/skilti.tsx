// Kafli 4's age signs drawn flat over the slope (row 18, "Brekkan er tíminn"): seen from the hill, the 17 and 27
// signs sit behind its crest and 47 is a speck, so the four signs are drawn here instead, in the board style, down a
// dotted trail from the little ball at the top (small and far) to the bottom of the frame (big and near), each
// springing up on its share of the ramp as the 3D signs would (stateOf's `signs`). No ages are spoken yet here, so
// the signs carry no numbers: each shows an hourglass (the slope is time). The little ball sits at the trail's top
// through the whole shot. The World hides its own signs in this shot. Everything stays inside y 360-1360 and 60 px
// from the sides (captions at 1390).
import React from "react";
import { INK } from "../../../shared/overlays/util";

/** the strings this overlay writes (the glyph check): none, the signs are blank but for an hourglass */
export const LABELS: string[] = [];

/** each sign's foot on the screen and its size, top of the slope (17) to its foot (67) */
export const SIGN_SPOTS = [
  { x: 740, y: 600, sc: 0.62 }, { x: 640, y: 800, sc: 0.74 }, { x: 500, y: 1040, sc: 0.88 }, { x: 330, y: 1350, sc: 1.0 },
] as const;
/** the ball at the top of the run, where the trail starts (row 18's lens) */
const TOP = { x: 662, y: 420 };
const W = 330, H = 120, POST = 170;

/** an hourglass, centred on the sign's board: two glass bulbs between two bars, sand low in the bottom one */
const Hourglass: React.FC<{ cy: number }> = ({ cy }) => (
  <g transform={`translate(0 ${cy})`} stroke={INK} strokeLinejoin="round">
    <path d="M -26 -36 L 26 -36 L 4 0 L 26 36 L -26 36 L -4 0 Z" fill="#f4f8ff" strokeWidth={6} />
    <path d="M -15 33 L 0 14 L 15 33 Z" fill="#e9c27a" stroke="none" />
    <path d="M -12 -30 L 12 -30 L 0 -14 Z" fill="#e9c27a" stroke="none" />
    {[-1, 1].map((s) => <rect key={s} x={-38} y={s * 40 - 6} width={76} height={12} rx={5} fill="#7a4a2f" strokeWidth={5} />)}
  </g>
);

const Sign: React.FC<{ k: number }> = ({ k }) => (
  <g transform={`scale(${Math.max(0.01, Math.min(1, k))} ${Math.max(0.01, k)})`}>
    {[-1, 1].map((s) => <rect key={s} x={s * W * 0.3 - 9} y={-POST - 4} width={18} height={POST + 4} rx={4} fill="#7a4a2f" stroke={INK} strokeWidth={6} />)}
    <rect x={-W / 2} y={-POST - H} width={W} height={H} rx={12} fill="#d9a35a" stroke={INK} strokeWidth={9} />
    <path d={`M ${-W / 2 - 4} ${-POST - H + 6} Q 0 ${-POST - H - 22} ${W / 2 + 4} ${-POST - H + 6}`} fill="#f4f8ff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <Hourglass cy={-POST - H / 2 + 6} />
  </g>
);

/** the four signs over row 18's slope; `signs` is how far up each is (0..~1.1) */
export const SignsOverlay: React.FC<{ signs: readonly number[] }> = ({ signs }) => {
  const pts = [TOP, ...SIGN_SPOTS];
  const trail = pts.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ");
  const shown = signs.filter((k) => k > 0.01).length;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {shown > 0 && <path d={trail} fill="none" stroke="#9fb6d8" strokeWidth={10} strokeDasharray="4 22" strokeLinecap="round" opacity={0.9} />}
      <circle cx={TOP.x} cy={TOP.y - 16} r={17} fill="#f4f8ff" stroke={INK} strokeWidth={5} />
      {SIGN_SPOTS.map((p, i) => signs[i] > 0.01 && <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.sc})`}><Sign k={signs[i]} /></g>)}
    </svg>
  );
};
