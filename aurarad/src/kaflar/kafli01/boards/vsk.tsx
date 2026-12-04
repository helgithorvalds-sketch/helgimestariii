// Kafli 1's boards on the tax hidden in the price (rows 4, 5, 7), in the pilot's board style (night-blue BOARD_BG, plum
// ink, flat fills, Tag / Arrow, every part popped in on its cue). Content stays inside y 420-1560: the slams own the
// top, the captions sit at 1610. Labels are only what the narrator says (and the Skotlisti's VSK merki).
//   BoardSkipting (row 4)  the 10.000 kr. note splits: 8.065 kr. to the shop, 1.935 kr. into the state's coffer
//   BoardVerdmidi (row 5)  the game's price tag: its lid lifts, VSK 24 % inside the price
//   BoardThrir    (row 7)  three more tags, each on its word: headphones, football boots, a hamburger; VSK in each
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { YEL, cl, lin } from "../../../shared/overlays/util";
import { BOARD_BG, Tag, Arrow, pop } from "../../../shared/overlays/board";
import { cue } from "../cues";
import { Note, Shop, Coffer, PriceTag, GameBox, Headphones, Boot, Burger } from "./icons";

/** the strings these boards write (the glyph check) */
export const LABELS = ["10.000 kr.", "8.065 kr.", "1.935 kr.", "LEIKJABÚÐIN", "RÍKIÐ", "VIRÐISAUKASKATTUR", "VSK 24 %", "VSK", "INNIFALINN Í VERÐINU",
  "HEYRNARTÓL", "FÓTBOLTASKÓR", "HAMBORGARI"];
const SHOP_SHARE = 8065 / 10000;

/** the swing a hanging part makes after it pops in at a */
const swing = (f: number, a: number) => 6 * Math.exp(-Math.max(0, f - a) / 14) * Math.sin(Math.max(0, f - a) * 0.45);

// ---------------- row 4: where the 10.000 kr. go ----------------
export const BoardSkipting: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("skipting").a, sp = cue("skipting-split").a, ri = cue("skipting-rikid").a;
  const k = pop(f, a, 8);
  // the note across the top; from "peningunum" it parts at the shop's share: the big part over the shop, the
  // state's narrow part (tinted yellow) over the coffer, each with its arrow down
  const W = 860, H = 330, NY = 700, cut = -W / 2 + W * SHOP_SHARE;
  const t = interpolate(f, [sp, sp + 16], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const wl = cut + W / 2, wr = W / 2 - cut, gap = 46 * t;
  const ks = pop(f, sp + 4, 9), kc = pop(f, ri - 4, 9);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        {/* the shop and the coffer below */}
        {ks > 0 && <g transform={`translate(300 1190) scale(${1.75 * ks})`}><Shop /></g>}
        {kc > 0 && <g transform={`translate(820 1190) scale(${1.55 * kc})`}><Coffer /></g>}
        {/* the note: whole until "peningunum", then its two parts */}
        {f < sp ? (
          <g transform={`translate(540 ${NY + 40 * (1 - k)}) rotate(${swing(f, a)}) scale(${k})`}><Note w={W} h={H} text="10.000 kr." size={104} /></g>
        ) : (
          <>
            <svg x={540 - W / 2 - gap} y={NY - H / 2 - 4} width={wl + 4} height={H + 8} overflow="hidden">
              <g transform={`translate(${W / 2 + 2} ${H / 2 + 4}) rotate(${-2 * t})`}><Note w={W} h={H} /></g>
            </svg>
            <svg x={540 + cut + gap} y={NY - H / 2 - 4 + 20 * t} width={wr + 4} height={H + 8} overflow="hidden">
              <g transform={`translate(${-cut + 2} ${H / 2 + 4}) rotate(${3 * t})`}><Note w={W} h={H} />
                <rect x={cut} y={-H / 2} width={wr} height={H} fill={YEL} opacity={0.55 * lin(f, ri - 4, ri + 6)} /></g>
            </svg>
          </>
        )}
        {f >= sp && <Arrow f={f} a={sp + 8} x0={300} y0={NY + H / 2 + 20} x1={300} y1={1030} w={26} />}
        {f >= sp && <Arrow f={f} a={ri} x0={540 + cut + gap + wr / 2} y0={NY + H / 2 + 40} x1={820} y1={1040} w={26} />}
      </svg>
      <Tag f={f} a={sp + 12} x={300} y={1400} text="LEIKJABÚÐIN" size={46} />
      <Tag f={f} a={sp + 16} x={300} y={1490} text="8.065 kr." size={56} />
      <Tag f={f} a={ri + 2} x={820} y={1400} text="RÍKIÐ" size={46} />
      <Tag f={f} a={ri + 6} x={820} y={1490} text="1.935 kr." size={56} bg={YEL} />
    </AbsoluteFill>
  );
};

// ---------------- row 5: the price tag and what is inside it ----------------
export const BoardVerdmidi: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("verdmidi").a, nafn = cue("verdmidi-nafn").a, lok = cue("verdmidi-lok").a, vor = cue("verdmidi-vorur").a;
  const k = pop(f, a, 9);
  const lid = interpolate(f, [lok, lok + 14], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.6)) });
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(540 ${960 + 60 * (1 - k)}) rotate(${swing(f, a) - 3}) scale(${k})`}>
          <PriceTag w={520} h={760} price="10.000 kr." lid={lid} inside="VSK 24 %"><g transform="scale(1.35)"><GameBox /></g></PriceTag>
        </g>
        {/* the arrow from the name to what the lid shows */}
        {f >= lok && <Arrow f={f} a={lok + 10} x0={880} y0={1440} x1={800} y1={1270} w={24} />}
      </svg>
      <Tag f={f} a={nafn} x={540} y={470} text="VIRÐISAUKASKATTUR" size={62} bg={YEL} rot={-2} />
      <Tag f={f} a={vor} x={540} y={1520} text="INNIFALINN Í VERÐINU" size={50} />
    </AbsoluteFill>
  );
};

// ---------------- row 7: the same with headphones, boots and a burger ----------------
export const BoardThrir: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("thrir").a;
  const items = [
    { a: cue("thrir-heyrnartol").a, Icon: Headphones, label: "HEYRNARTÓL", x: 190 },
    { a: cue("thrir-skor").a, Icon: Boot, label: "FÓTBOLTASKÓR", x: 540 },
    { a: cue("thrir-hamborgari").a, Icon: Burger, label: "HAMBORGARI", x: 890 },
  ];
  const k = pop(f, a, 8);
  return (
    <AbsoluteFill style={{ background: BOARD_BG, overflow: "hidden" }}>
      {/* the game's tag from the board before, small at the top: the same again */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
        <g transform={`translate(540 ${560}) rotate(${-3}) scale(${0.5 * k})`}>
          <PriceTag w={520} h={760} price="10.000 kr." lid={1} inside="VSK 24 %"><g transform="scale(1.35)"><GameBox /></g></PriceTag>
        </g>
        {items.map(({ a: ia, Icon, x }) => {
          const ki = pop(f, ia, 9), lid = interpolate(f, [ia + 12, ia + 24], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.6)) });
          if (ki <= 0) return null;
          return <g key={x} transform={`translate(${x} ${1100 + 40 * (1 - ki)}) rotate(${swing(f, ia) + (x - 540) / 120}) scale(${1.1 * ki})`}>
            <PriceTag w={300} h={440} lid={lid} inside="VSK"><g transform="scale(1.05)"><Icon /></g></PriceTag>
          </g>;
        })}
      </svg>
      {items.map(({ a: ia, label, x }) => <Tag key={label} f={f} a={ia + 4} x={x} y={1440} text={label} size={label.length > 11 ? 36 : 42} />)}
    </AbsoluteFill>
  );
};
