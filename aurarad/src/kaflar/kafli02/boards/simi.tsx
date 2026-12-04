// Kafli 2's phone and agreement pictures, in the pilot's board style: the hook (row 1: the phone, a LAUN notification,
// the bubble of what you expected, popped when the bank app shows less), the collective agreement (row 4: it slides in,
// its stamp thumps, the wage is written at its foot), and two pictures over the 3D shots: Kári's dream of the boss
// tiptoeing out with a sack of money (row 8) and the agreement drifting past the till, its stamp blinking (row 18).
// Board content inside y 420-1560 (the slams own the top, the captions sit at 1610).
//   BoardSimi       (row 1)   the phone, LAUN, the bubble, the app, the burst
//   BoardSamningur  (row 4)   KJARASAMNINGUR, the stamp, 481.932 kr.
//   DreamBubble     (row 8)   over the room: the boss with the sack
//   AgreementDrift  (row 18)  over the shop: the agreement from row 4
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Phone, Bubble, Stack, Agreement, RED, GREEN } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["LAUN", "kr.", "KJARASAMNINGUR", "481.932 kr."];

/** the bank app's screen inside the phone (300 x 560 from -150, -280): its green head, the balance as a short coin
 *  stack with "kr." and, once `down` > 0, a red arrow down */
const App: React.FC<{ down: number }> = ({ down }) => (
  <g>
    <rect x={-150} y={-280} width={300} height={120} rx={16} fill="#2f8a6a" />
    <circle cx={-96} cy={-220} r={26} fill="#f4f6f8" /><rect x={-56} y={-232} width={140} height={22} rx={11} fill="#bfe3d2" />
    <rect x={-120} y={-130} width={240} height={250} rx={16} fill="#fff" stroke="#d8dde3" strokeWidth={6} />
    <g transform="translate(-30 90)"><Stack w={110} h={110} /></g>
    <text x={84} y={70} fontFamily={DISPLAY} fontWeight={800} fontSize={54} textAnchor="middle" fill={INK}>kr.</text>
    {down > 0 && <g opacity={Math.min(1, down * 2)} transform={`translate(70 ${-100 + 30 * down})`}>
      <path d="M -18 -50 L 18 -50 L 18 0 L 40 0 L 0 46 L -40 0 L -18 0 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    </g>}
    {[160, 205, 250].map((y) => <rect key={y} x={-120} y={y - 14} width={240} height={26} rx={10} fill="#e3e7ec" />)}
  </g>
);

// ---------------- row 1: the hook ----------------
export const BoardSimi: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("simi").a, ln = cue("simi-laun").a, bo = cue("simi-bola").a, ap = cue("simi-app").a, sp = cue("simi-springur").a;
  const k = pop(f, a, 10), kn = pop(f, ln, 8), kb = pop(f, bo, 10), ka = lin(f, ap, ap + 8);
  // the bubble swells and bursts on "lægri": its pieces fly out and fade
  const burst = lin(f, sp, sp + 10), down = interpolate(f, [sp, sp + 12], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const BX = 720, BY = 600, PY = 1090;
  // after the burst the phone eases to the middle, alone on the board
  const PX = 370 + (540 - 370) * interpolate(f, [sp + 8, sp + 30], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(${PX} ${PY + 60 * (1 - k)}) rotate(-4) scale(${1.35 * k})`}>
          <Phone>
            {/* the lock screen, then the app */}
            <rect x={-150} y={-280} width={300} height={560} rx={16} fill="#22325e" opacity={1 - ka} />
            {ka < 1 && <rect x={-80} y={-200} width={160} height={56} rx={20} fill="#fff" opacity={0.85 * (1 - ka)} />}
            {ka > 0 && <g opacity={ka}><App down={down} /></g>}
            {/* the LAUN notification sliding down the lock screen */}
            {kn > 0 && ka < 1 && <g transform={`translate(0 ${-60 - 40 * (1 - kn)})`} opacity={(1 - ka) * Math.min(1, kn * 1.5)}>
              <rect x={-134} y={-44} width={268} height={88} rx={20} fill="#fff" stroke={INK} strokeWidth={6} />
              <circle cx={-90} cy={0} r={24} fill={GREEN} />
              <text x={20} y={16} fontFamily={DISPLAY} fontWeight={800} fontSize={46} textAnchor="middle" fill={INK}>LAUN</text>
            </g>}
          </Phone>
        </g>
        {/* the bubble of what you expected: a tall stack of coins */}
        {kb > 0 && burst < 1 && <g transform={`translate(${BX} ${BY}) scale(${1.2 * kb * (1 + 0.35 * burst)})`} opacity={1 - burst}>
          <Bubble tx={-230} ty={260}>
            <g transform="translate(-40 110)"><Stack w={130} h={250 + 8 * Math.sin(f / 6)} /></g>
            <text x={100} y={40} fontFamily={DISPLAY} fontWeight={800} fontSize={64} textAnchor="middle" fill={INK}>kr.</text>
            {[[-150, -120], [130, -130], [150, 70]].map(([x, y], i) => <path key={i} d={`M ${x} ${y - 18} L ${x + 6} ${y - 4} L ${x + 20} ${y} L ${x + 6} ${y + 6} L ${x} ${y + 20} L ${x - 6} ${y + 6} L ${x - 20} ${y} L ${x - 6} ${y - 4} Z`} fill={YEL} stroke={INK} strokeWidth={4} />)}
          </Bubble>
        </g>}
        {/* the burst */}
        {burst > 0 && burst < 1 && Array.from({ length: 10 }, (_, i) => {
          const ang = (i / 10) * Math.PI * 2, r0 = 160 + 200 * burst, r1 = r0 + 70;
          return <path key={i} d={`M ${BX + Math.cos(ang) * r0} ${BY + Math.sin(ang) * r0 * 0.8} L ${BX + Math.cos(ang) * r1} ${BY + Math.sin(ang) * r1 * 0.8}`} stroke={YEL} strokeWidth={16} strokeLinecap="round" opacity={1 - burst} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- row 4: the collective agreement ----------------
export const BoardSamningur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("samningur").a, st = cue("samningur-stimpill").a, tl = cue("samningur-tala").a;
  const slide = interpolate(f, [a, a + 16], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const stamp = lin(f, st + 4, st + 10), wage = lin(f, tl, tl + 10);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${-400 + 940 * slide} 1010) rotate(${-14 + 11 * slide}) scale(1.45)`}><Agreement stamp={stamp} wage={wage} /></g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- row 8: Kári's dream ----------------
/** the boss tiptoeing off with a sack of money (local about 360 x 300) */
const Boss: React.FC<{ f: number }> = ({ f }) => {
  const step = Math.sin(f / 4) * 8;
  return (
    <g>
      <path d={`M -36 110 L ${-50 - step} 150 M 20 110 L ${30 + step} 150`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M -60 110 L -60 10 Q -60 -30 -10 -30 Q 40 -30 40 10 L 40 110 Z" fill="#4a4f5e" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -10 -28 L -20 30 L -10 50 L 0 30 Z" fill={RED} stroke={INK} strokeWidth={4} />
      <circle cx={-10} cy={-72} r={44} fill="#f5c9a0" stroke={INK} strokeWidth={8} />
      <path d="M -50 -92 Q -10 -132 30 -92" fill="#5a4636" stroke={INK} strokeWidth={6} />
      <circle cx={6} cy={-74} r={5} fill={INK} /><circle cx={-22} cy={-74} r={5} fill={INK} />
      <path d="M -24 -50 Q -10 -42 6 -52" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {/* the sack over his shoulder */}
      <path d="M 30 -40 L 70 -80" stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <path d="M 70 -120 Q 140 -110 140 -30 Q 140 30 80 30 Q 20 30 30 -40 Q 40 -100 70 -120 Z" fill="#d9b382" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <text x={86} y={-20} fontFamily={DISPLAY} fontWeight={800} fontSize={42} textAnchor="middle" fill={INK}>kr.</text>
    </g>
  );
};
export const DreamBubble: React.FC<{ f: number }> = ({ f }) => {
  const c = cue("draumur"), k = pop(f, c.a, 10);
  if (f < c.a || f >= c.b) return null;
  const sneak = lin(f, c.a + 6, c.b);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(300 400) scale(${1.25 * k})`} opacity={Math.min(1, k * 1.5)}>
        <Bubble tx={170} ty={260}>
          <g transform={`translate(${60 - 150 * sneak} 0) scale(0.78)`}><Boss f={f} /></g>
        </Bubble>
      </g>
    </svg>
  );
};

// ---------------- row 18: the agreement drifts past ----------------
export const AgreementDrift: React.FC<{ f: number }> = ({ f }) => {
  const c = cue("samningur-svif");
  if (f < c.a || f >= c.b) return null;
  const u = interpolate(f, [c.a, c.a + 40], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const blink = 0.55 + 0.45 * Math.max(0, Math.sin((f - c.a) / 4));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${1260 - 400 * u} ${560 + 12 * Math.sin(f / 14)}) rotate(${12 - 4 * u + 2 * Math.sin(f / 18)}) scale(0.62)`}>
        <Agreement stamp={blink} wage={1} />
      </g>
    </svg>
  );
};
