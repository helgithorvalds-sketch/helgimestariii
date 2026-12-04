// Kafli 3's phone close-ups (the Skotlisti's `simi` rows), flat on the boards' night blue: the phone's credit
// (INNEIGN) that tops up every month and keeps, until the clock passes midnight on 31 December and it empties (rows
// 13-15); the tax office's service site, the button that fetches the statement for the employer, the statement flying
// to the meter and its lock opening (row 24); Sóley's reminder for next summer, saved on the last word (row 36).
// Content inside y 420-1560 (the captions sit at 1610).
//   BoardInneign  (rows 13-15)  the credit bar, the months, 31. DES. 23:59 -> 00:00, the fireworks
//   BoardVefur    (row 24)      the service site, the button, the statement, the lock
//   BoardAminning (row 36)      the reminder, Sóley, VISTA
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../../../fonts";
import { INK, YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Phone, Meter, Person, ShieldMini, GREEN, GREEN_D, BLUE, RED } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["INNEIGN", "+72.492 kr.", "31. DES.", "23:59", "00:00", "JANÚAR", "FEBRÚAR", "MARS", "APRÍL", "MAÍ", "JÚNÍ", "JÚLÍ", "ÁGÚST",
  "SEPTEMBER", "OKTÓBER", "NÓVEMBER", "DESEMBER", "0 kr.", "869.904 kr.", "ÞJÓNUSTUVEFUR", "UPPSAFNAÐUR PERSÓNUAFSLÁTTUR", "434.952 kr.",
  "SÆKJA YFIRLIT", "TIL LAUNAGREIÐANDA", "YFIRLIT", "ÁMINNING", "NÆSTA SUMAR", "Muna eftir", "uppsafnaða", "persónuafslættinum!", "VISTA"];
const MONTHS = ["JANÚAR", "FEBRÚAR", "MARS", "APRÍL", "MAÍ", "JÚNÍ", "JÚLÍ", "ÁGÚST", "SEPTEMBER", "OKTÓBER", "NÓVEMBER", "DESEMBER"];
/** n months of 72.492 kr., written the Icelandic way */
export const kr = (n: number) => `${String(n * 72492).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} kr.`;
const io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const T: React.FC<{ x: number; y: number; s: number; children: React.ReactNode; col?: string; anchor?: "start" | "middle" | "end"; w?: number }> = ({ x, y, s, children, col = INK, anchor = "middle", w = 800 }) =>
  <text x={x} y={y} fontFamily={DISPLAY} fontWeight={w} fontSize={s} textAnchor={anchor} fill={col}>{children}</text>;

// ---------------- rows 13-15: the phone's credit ----------------
export const BoardInneign: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const a = cue("simi").a, inn = cue("simi-inneign").a, mn = cue("simi-manudur").a, ge = cue("simi-geymist").a, se = cue("simi-seinna").a;
  const re = cue("simi-regla").a, ar = cue("simi-arid").a, am = cue("simi-aramot").a;
  const k = pop(f, a, 9);
  // the months filled: 1 on "inneign", 2 on "hverjum mánuði", then one a beat through row 14 up to 7, all 12 on
  // "gildir bara út árið", and at New Year (on "áramót") it drains to nothing
  const months = f < inn ? 0 : f < mn ? 1 : f < ge ? 2 : f < re ? Math.min(7, 2 + Math.floor((f - ge) / 16)) : f < ar ? 7 : 7 + Math.round(5 * io(f, ar, ar + 24));
  const drain = io(f, am + 6, am + 30), fill = months * (1 - drain);
  const midnight = f >= am, clock = row === 15 && f >= re;
  const W = 520, H = 1060, X = 540 - W / 2, Y = 470, sw = W - 56;
  const bump = f >= mn && f < mn + 30 ? pop(f, mn, 8) : 0;
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(0 ${40 * (1 - k)})`}>
          <Phone x={X} y={Y} w={W} h={H} id="inneign">
            <rect x={0} y={0} width={sw} height={130} fill={GREEN} />
            <T x={sw / 2} y={86} s={56} col="#fff">INNEIGN</T>
            {/* the clock (row 15) or the month */}
            {clock ? <g><T x={sw / 2} y={200} s={40}>31. DES.</T><T x={sw / 2} y={280} s={86} col={midnight ? RED : INK}>{midnight ? "00:00" : "23:59"}</T></g>
              : months > 0 && <T x={sw / 2} y={230} s={58}>{MONTHS[Math.max(0, Math.min(11, months - 1))]}</T>}
            {/* the bar: twelve cells */}
            <g transform={`translate(${sw / 2 - 90} 330)`}><Meter x={0} y={0} w={180} h={480} n={12} fill={fill} /></g>
            <T x={sw / 2} y={880} s={50}>{fill > 0.5 || !midnight ? kr(Math.round(fill)) : "0 kr."}</T>
          </Phone>
        </g>
        {/* New Year: fireworks over the phone */}
        {midnight && [[300, 560, 0], [790, 640, 5], [560, 470, 10]].map(([x, y, d], i) => {
          const u = lin(f, am + d, am + d + 22);
          if (u <= 0 || u >= 1) return null;
          return <g key={i} transform={`translate(${x} ${y})`} opacity={1 - u}>
            {Array.from({ length: 12 }, (_, j) => { const t = (j / 12) * Math.PI * 2, r0 = 30 + 120 * u, r1 = 60 + 170 * u; return <path key={j} d={`M ${r0 * Math.cos(t)} ${r0 * Math.sin(t)} L ${r1 * Math.cos(t)} ${r1 * Math.sin(t)}`} stroke={[YEL, RED, "#7fd0ff"][(i + j) % 3]} strokeWidth={12} strokeLinecap="round" />; })}
          </g>;
        })}
      </svg>
      {bump > 0 && <Tag f={f} a={mn} x={850} y={900 - 40 * bump} text="+72.492 kr." size={46} bg={YEL} rot={-4} />}
      {row === 14 && <Tag f={f} a={se} x={840} y={1260} text="+72.492 kr." size={40} bg={YEL} rot={-4} />}
      {row === 15 && <Tag f={f} a={re + 6} x={210} y={560} text="31. DES." size={50} rot={-4} />}
    </AbsoluteFill>
  );
};

// ---------------- row 24: the service site ----------------
export const BoardVefur: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("vefur").a, th = cue("vefur-thjonusta").a, sa = cue("vefur-saekja").a, se = cue("vefur-senda").a, op = cue("vefur-opnast").a;
  const k = pop(f, a, 9), ks = pop(f, th, 9);
  const W = 500, H = 1000, X = 90, Y = 500, sw = W - 56;
  // the finger comes to the button and presses it on "sótti"; the statement flies out on "sendi" to the meter's lock
  const reach = io(f, sa - 16, sa), press = f >= sa && f < sa + 8 ? 1 : 0, fly = io(f, se, se + 20), open = io(f, op, op + 12);
  const bx = X + 28 + sw / 2, by = Y + 70 + 700;
  const MX = 760, MY = 560, LOCK: [number, number] = [MX + 90 + 50, MY + 620 + 60];
  const docX = bx + (LOCK[0] - bx) * fly, docY = by - 120 + (LOCK[1] - 80 - by + 120) * fly - 220 * Math.sin(Math.PI * fly);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(0 ${40 * (1 - k)})`}>
          <Phone x={X} y={Y} w={W} h={H} id="vefur">
            <rect x={0} y={0} width={sw} height={120} fill="#1d3b6e" />
            <T x={sw / 2} y={78} s={38} col="#fff">ÞJÓNUSTUVEFUR</T>
            <g opacity={ks}>
              <rect x={24} y={170} width={sw - 48} height={300} rx={22} fill="#e6ecf6" stroke={INK} strokeWidth={6} />
              <T x={sw / 2} y={232} s={26}>UPPSAFNAÐUR</T>
              <T x={sw / 2} y={270} s={26}>PERSÓNUAFSLÁTTUR</T>
              <T x={sw / 2} y={380} s={56} col={GREEN_D}>434.952 kr.</T>
              {/* the button */}
              <g transform={`translate(${sw / 2} 630) scale(${press ? 0.94 : 1})`}>
                <rect x={-190} y={-80} width={380} height={160} rx={30} fill={f >= sa ? GREEN : YEL} stroke={INK} strokeWidth={8} />
                <T x={0} y={-12} s={36}>SÆKJA YFIRLIT</T>
                <T x={0} y={36} s={28}>TIL LAUNAGREIÐANDA</T>
              </g>
            </g>
          </Phone>
        </g>
        {/* the meter with its locked tap, beside the phone */}
        <g opacity={Math.min(1, ks * 1.5)}><Meter x={MX} y={MY} w={180} h={620} n={6} fill={6} tap lock={1 - open} flow={io(f, op + 10, op + 30)} /></g>
        {/* the statement flying */}
        {fly > 0 && fly < 1 && <g transform={`translate(${docX} ${docY}) rotate(${-10 + 30 * fly}) scale(${1 - 0.3 * fly})`}>
          <rect x={-70} y={-90} width={140} height={180} rx={8} fill="#f7f3ea" stroke={INK} strokeWidth={8} />
          <rect x={-70} y={-90} width={140} height={40} fill={BLUE} stroke={INK} strokeWidth={8} />
          <T x={0} y={-58} s={24} col="#fff">YFIRLIT</T>
          {[0, 1, 2].map((i) => <rect key={i} x={-48} y={-24 + i * 32} width={96} height={12} rx={6} fill="#c3c6cf" />)}
        </g>}
        {/* the finger */}
        {reach > 0 && <g transform={`translate(${bx + 60 + 300 * (1 - reach)} ${by + 70 + 260 * (1 - reach) + (press ? 6 : 0)}) rotate(-20)`}>
          <rect x={-26} y={-20} width={52} height={130} rx={26} fill="#f5c9a0" stroke={INK} strokeWidth={8} />
          <rect x={-56} y={70} width={112} height={150} rx={40} fill="#f5c9a0" stroke={INK} strokeWidth={8} />
        </g>}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- row 36: the reminder ----------------
export const BoardAminning: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("aminning").a, st = cue("aminning-stillir").a, mu = cue("aminning-muna").a, vi = cue("aminning-vista").a;
  const k = pop(f, a, 9), kc = pop(f, st, 10), saved = f >= vi + 4;
  const W = 560, H = 1080, X = 470, Y = 460, sw = W - 56;
  const lines = ["Muna eftir", "uppsafnaða", "persónuafslættinum!"];
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(0 ${40 * (1 - k)})`}>
          <Phone x={X} y={Y} w={W} h={H} id="aminning">
            <rect x={0} y={0} width={sw} height={120} fill={BLUE} />
            <T x={sw / 2} y={80} s={44} col="#fff">ÁMINNING</T>
            {kc > 0 && <g transform={`translate(${sw / 2} 470) scale(${kc})`}>
              <rect x={-sw / 2 + 20} y={-290} width={sw - 40} height={560} rx={28} fill="#fff8de" stroke={INK} strokeWidth={8} />
              {/* a bell */}
              <g transform="translate(0 -205)"><path d="M -40 30 Q -40 -40 0 -44 Q 40 -40 40 30 L 52 44 L -52 44 Z" fill={YEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" /><circle cx={0} cy={54} r={11} fill={YEL} stroke={INK} strokeWidth={6} /></g>
              <T x={0} y={-100} s={30} col={GREEN_D}>NÆSTA SUMAR</T>
              {lines.map((l, i) => <g key={l} opacity={lin(f, mu + 8 * i, mu + 8 * i + 6)}><T x={0} y={-20 + i * 62} s={i === 2 ? 40 : 48} w={800}>{l}</T></g>)}
              <g transform={`translate(0 200) scale(${f >= vi && f < vi + 6 ? 0.92 : 1})`}>
                <rect x={-120} y={-44} width={240} height={88} rx={44} fill={saved ? GREEN : YEL} stroke={INK} strokeWidth={8} />
                <T x={saved ? -14 : 0} y={16} s={44} col={saved ? "#fff" : INK}>VISTA</T>
                {saved && <path d="M 64 -2 L 78 14 L 102 -16" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              </g>
            </g>}
          </Phone>
        </g>
        {saved && <g transform={`translate(${X + W / 2} ${Y + 40}) scale(${pop(f, vi + 4, 8)})`}><g transform="scale(0.32)"><ShieldMini /></g></g>}
      </svg>
      <Person who="soley" expr="smile" x={200} y={1570} k={1.0 * pop(f, a + 8, 10)} dep={`${pop(f, a + 8, 10) > 0.99}`} opts={{ look: 0.6, lookY: -0.2, reach: [{ side: 1, to: [560, 600] }] }} />
    </AbsoluteFill>
  );
};
