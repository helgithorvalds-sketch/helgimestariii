// Kafli 4's age signs drawn flat over the slope (row 18, "Brekkan er tíminn"): seen from the hill, the 17 and 27
// signs sit behind its crest and 47 is a speck, so the four signs are drawn here instead, in the board style, down a
// dotted trail from the little ball at the top (17 ÁRA, small and far) to the bottom of the frame (67 ÁRA, big and
// near), each springing up on its share of the ramp as the 3D signs would (stateOf's `signs`). The World hides its
// own signs in this shot. Everything stays inside y 360-1360 and 60 px from the sides (captions at 1390).
import React from "react";
import { DISPLAY } from "../../../fonts";
import { INK } from "../../../shared/overlays/util";
import { AGE_SIGNS } from "../geo";

/** the strings this overlay writes (the glyph check) */
export const LABELS = AGE_SIGNS.map((s) => s.text);

/** each sign's foot on the screen and its size, top of the slope (17) to its foot (67) */
export const SIGN_SPOTS = [
  { x: 740, y: 600, sc: 0.62 }, { x: 640, y: 800, sc: 0.74 }, { x: 500, y: 1040, sc: 0.88 }, { x: 330, y: 1350, sc: 1.0 },
] as const;
/** the ball at the top of the run, where the trail starts (row 18's lens) */
const TOP = { x: 662, y: 420 };
const W = 330, H = 120, POST = 170;

const Sign: React.FC<{ text: string; k: number }> = ({ text, k }) => (
  <g transform={`scale(${Math.max(0.01, Math.min(1, k))} ${Math.max(0.01, k)})`}>
    {[-1, 1].map((s) => <rect key={s} x={s * W * 0.3 - 9} y={-POST - 4} width={18} height={POST + 4} rx={4} fill="#7a4a2f" stroke={INK} strokeWidth={6} />)}
    <rect x={-W / 2} y={-POST - H} width={W} height={H} rx={12} fill="#d9a35a" stroke={INK} strokeWidth={9} />
    <path d={`M ${-W / 2 - 4} ${-POST - H + 6} Q 0 ${-POST - H - 22} ${W / 2 + 4} ${-POST - H + 6}`} fill="#f4f8ff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <text x={0} y={-POST - H / 2 + 26} fontFamily={DISPLAY} fontWeight={800} fontSize={72} textAnchor="middle" fill={INK}>{text}</text>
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
      {SIGN_SPOTS.map((p, i) => signs[i] > 0.01 && <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.sc})`}><Sign text={AGE_SIGNS[i].text} k={signs[i]} /></g>)}
    </svg>
  );
};
