// The series' 2D sets: flat painted places with plum ink lines, in the palette of the natturufraedi films (Amma's
// living room with the diamond wallpaper, the teal sofa and the orange lamp; Icelandic corrugated-iron houses).
// Each set is a full 1080 x 1920 <svg>; characters stand on its floor line FLOOR[set] (px).
import React from "react";
import { INK } from "./overlays/util";
import { hh } from "./anim";

export const FLOOR = { stofa: 1560, bud: 1600, fisk: 1600, gata: 1560, brekka: 1500, herbergi: 1560 } as const;
const S = 8; // ink width

const Frame: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; col?: string }> = ({ x, y, w, h, children, col = "#8a5a3a" }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-8} y={-8} width={w + 16} height={h + 16} fill={col} stroke={INK} strokeWidth={S} />
    <rect x={0} y={0} width={w} height={h} fill="#f6efe0" stroke={INK} strokeWidth={5} />
    {children}
  </g>
);

/** Amma's living room: diamond wallpaper, window on the harbour, pictures, orange pendant lamp, teal sofa, rug */
export const Stofa: React.FC<{ night?: boolean; noSofa?: boolean }> = ({ night, noSofa }) => {
  const dia: React.ReactNode[] = [];
  for (let r = 0; r < 22; r++) for (let c = 0; c < 12; c++) {
    const x = c * 96 + (r % 2) * 48, y = r * 72;
    dia.push(<path key={`${r}-${c}`} d={`M ${x} ${y - 14} L ${x + 10} ${y} L ${x} ${y + 14} L ${x - 10} ${y} Z`} fill="#e2a27a" opacity={0.75} />);
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect width={1080} height={1920} fill="#f4e2c4" />
      {dia}
      {/* window */}
      <g transform="translate(640 420)">
        <rect x={-14} y={-14} width={388} height={448} fill="#f4f1ea" stroke={INK} strokeWidth={S} />
        <rect x={0} y={0} width={360} height={420} fill={night ? "#1d2b57" : "#9fd0ee"} />
        <path d="M 0 250 L 70 170 L 150 150 L 220 190 L 260 250 Z" fill={night ? "#16203f" : "#7fa84a"} stroke={INK} strokeWidth={5} />
        <rect x={0} y={250} width={360} height={170} fill={night ? "#122244" : "#3f7fb8"} />
        {[40, 130, 220, 300].map((x, i) => <g key={i}><rect x={x} y={226} width={46} height={30} fill={["#c94a2c", "#e9bf4c", "#3f6fa8", "#f4f1ea"][i]} stroke={INK} strokeWidth={4} /><path d={`M ${x - 5} ${228} L ${x + 23} ${206} L ${x + 51} ${228} Z`} fill={i % 2 ? "#b33a2e" : "#3f7a4e"} stroke={INK} strokeWidth={4} /></g>)}
        <line x1={180} y1={0} x2={180} y2={420} stroke="#f4f1ea" strokeWidth={14} />
        <line x1={0} y1={200} x2={360} y2={200} stroke="#f4f1ea" strokeWidth={14} />
        <rect x={0} y={0} width={360} height={420} fill="none" stroke={INK} strokeWidth={5} />
        <rect x={-34} y={432} width={428} height={26} rx={6} fill="#f4f1ea" stroke={INK} strokeWidth={S} />
      </g>
      {/* pictures */}
      <Frame x={90} y={470} w={170} h={210}><path d="M 30 170 L 85 60 L 140 170 Z" fill="#a8532e" stroke={INK} strokeWidth={5} /></Frame>
      <Frame x={320} y={560} w={190} h={150} col="#3f6fa8"><rect x={30} y={70} width={130} height={50} fill="#3f7fb8" /><path d="M 60 70 L 95 40 L 130 70 Z" fill="#c94a2c" stroke={INK} strokeWidth={4} /></Frame>
      {/* lamp */}
      <line x1={540} y1={0} x2={540} y2={170} stroke={INK} strokeWidth={6} />
      <path d="M 450 250 L 490 165 L 590 165 L 630 250 Z" fill="#f0703c" stroke={INK} strokeWidth={S} strokeLinejoin="round" />
      <ellipse cx={540} cy={258} rx={30} ry={14} fill="#ffe9a8" stroke={INK} strokeWidth={5} />
      {/* skirting + floor */}
      <rect x={0} y={1330} width={1080} height={40} fill="#e9d6b0" stroke={INK} strokeWidth={S} />
      <rect x={0} y={1370} width={1080} height={550} fill="#c98a4e" />
      {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={0} y1={1370 + i * 64} x2={1080} y2={1370 + i * 64} stroke="#a86d3a" strokeWidth={5} />)}
      {Array.from({ length: 30 }).map((_, i) => { const row = i % 9, x = hh(i, 3) * 1080; return <line key={i} x1={x} y1={1370 + row * 64} x2={x} y2={1434 + row * 64} stroke="#a86d3a" strokeWidth={5} />; })}
      {/* rug */}
      <ellipse cx={540} cy={1640} rx={470} ry={130} fill="#3f5fa8" stroke={INK} strokeWidth={S} />
      <ellipse cx={540} cy={1640} rx={400} ry={100} fill="none" stroke="#f4d35e" strokeWidth={10} strokeDasharray="30 22" />
      {!noSofa && (
        <g>
          <rect x={60} y={1120} width={420} height={250} rx={40} fill="#2a9d8f" stroke={INK} strokeWidth={S} />
          <rect x={40} y={1250} width={460} height={160} rx={30} fill="#33b3a3" stroke={INK} strokeWidth={S} />
          <rect x={80} y={1400} width={22} height={60} fill="#5a3b2a" stroke={INK} strokeWidth={5} />
          <rect x={440} y={1400} width={22} height={60} fill="#5a3b2a" stroke={INK} strokeWidth={5} />
        </g>
      )}
      {/* plant */}
      <g transform="translate(940 1330)">
        <path d="M -50 0 L -38 110 L 38 110 L 50 0 Z" fill="#c94a2c" stroke={INK} strokeWidth={S} strokeLinejoin="round" />
        {[-60, -25, 10, 45].map((a, i) => <path key={i} d={`M 0 0 Q ${a} -90 ${a * 1.6} -170`} fill="none" stroke="#3f8a4f" strokeWidth={18} strokeLinecap="round" />)}
      </g>
      {night && <rect width={1080} height={1920} fill="#0d1430" opacity={0.35} />}
    </svg>
  );
};

/** a supermarket checkout seen from behind the till: shelves, the till with its screen (screen = text), the belt */
export const Bud: React.FC<{ screen?: React.ReactNode }> = ({ screen }) => {
  const shelves: React.ReactNode[] = [];
  const cols = ["#e8473f", "#ffd23f", "#3f7fd8", "#3fae6a", "#f08a2c", "#b25ad1", "#f4f1ea"];
  for (let r = 0; r < 4; r++) {
    const y = 420 + r * 210;
    shelves.push(<rect key={"s" + r} x={40} y={y + 150} width={1000} height={24} fill="#d9d4c8" stroke={INK} strokeWidth={6} />);
    for (let c = 0; c < 14; c++) {
      const w = 50 + hh(c, r) * 22, x = 60 + c * 70, h = 80 + hh(c, r + 9) * 60;
      shelves.push(<rect key={`${r}-${c}`} x={x} y={y + 150 - h} width={w} height={h} rx={6} fill={cols[Math.floor(hh(c * 3, r) * cols.length)]} stroke={INK} strokeWidth={5} />);
    }
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect width={1080} height={1920} fill="#dfeee6" />
      <rect x={0} y={170} width={1080} height={90} fill="#e8473f" stroke={INK} strokeWidth={S} />
      <text x={540} y={238} textAnchor="middle" fontFamily='"Plus Jakarta Sans"' fontWeight={800} fontSize={64} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">BÚÐIN</text>
      <rect x={30} y={300} width={1020} height={900} fill="#c9c2b2" stroke={INK} strokeWidth={S} />
      {shelves}
      <rect x={0} y={1200} width={1080} height={720} fill="#cfc8bb" />
      {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={i * 150} y1={1200} x2={i * 150 - 300} y2={1920} stroke="#b8b1a3" strokeWidth={5} />)}
      {/* till */}
      <rect x={-20} y={1560} width={1120} height={400} fill="#6b7280" stroke={INK} strokeWidth={S} />
      <rect x={-20} y={1540} width={1120} height={40} fill="#3a3f4a" stroke={INK} strokeWidth={S} />
      <g transform="translate(760 1300)">
        <rect x={-20} y={150} width={40} height={100} fill="#3a3f4a" stroke={INK} strokeWidth={S} />
        <rect x={-150} y={0} width={300} height={170} rx={20} fill="#2b2f38" stroke={INK} strokeWidth={S} />
        <rect x={-128} y={20} width={256} height={128} rx={10} fill="#bfe8c8" stroke={INK} strokeWidth={5} />
        {screen}
      </g>
    </svg>
  );
};

/** a fish plant: tiled wall, steel table, blue fish tubs, a window on the harbour */
export const Fisk: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect width={1080} height={1920} fill="#d7e8ef" />
    {Array.from({ length: 16 }).map((_, i) => <line key={"h" + i} x1={0} y1={i * 90} x2={1080} y2={i * 90} stroke="#bcd3dd" strokeWidth={4} />)}
    {Array.from({ length: 12 }).map((_, i) => <line key={"v" + i} x1={i * 90} y1={0} x2={i * 90} y2={1360} stroke="#bcd3dd" strokeWidth={4} />)}
    <g transform="translate(120 300)">
      <rect x={-12} y={-12} width={404} height={284} fill="#f4f1ea" stroke={INK} strokeWidth={S} />
      <rect width={380} height={260} fill="#9fd0ee" />
      <rect y={150} width={380} height={110} fill="#2f7fbf" />
      <path d="M 120 150 L 160 100 L 260 100 L 290 150 Z" fill="#b8402e" stroke={INK} strokeWidth={5} />
      <line x1={200} y1={100} x2={200} y2={30} stroke={INK} strokeWidth={6} />
      <rect width={380} height={260} fill="none" stroke={INK} strokeWidth={5} />
    </g>
    <rect x={640} y={250} width={300} height={90} rx={14} fill="#ffd23f" stroke={INK} strokeWidth={S} />
    <text x={790} y={312} textAnchor="middle" fontFamily='"Plus Jakarta Sans"' fontWeight={800} fontSize={52} fill={INK}>VINNSLA</text>
    <rect x={0} y={1360} width={1080} height={560} fill="#9aa7ad" />
    {/* steel table */}
    <rect x={60} y={1080} width={960} height={50} rx={10} fill="#c9d1d6" stroke={INK} strokeWidth={S} />
    {[110, 960].map((x) => <rect key={x} x={x} y={1130} width={26} height={420} fill="#a7b1b8" stroke={INK} strokeWidth={6} />)}
    {[180, 420, 660].map((x, i) => (
      <g key={i} transform={`translate(${x} 1080)`}>
        <path d="M 0 0 Q 70 -60 160 -20 L 210 -50 L 200 0 Z" fill="#8aa3b0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={34} cy={-18} r={7} fill={INK} />
      </g>
    ))}
    {[200, 560, 880].map((x, i) => (
      <g key={i} transform={`translate(${x} 1640)`}>
        <path d="M -150 -150 L 150 -150 L 130 60 L -130 60 Z" fill="#2f6fd8" stroke={INK} strokeWidth={S} strokeLinejoin="round" />
        <rect x={-150} y={-170} width={300} height={30} rx={8} fill="#3f86f0" stroke={INK} strokeWidth={S} />
      </g>
    ))}
  </svg>
);

/** an Icelandic street: Esja over the bay, corrugated-iron houses, pavement, a street lamp */
export const Gata: React.FC<{ dusk?: boolean }> = ({ dusk }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dusk ? "#f08a5c" : "#5a96dc"} /><stop offset="1" stopColor={dusk ? "#ffd1a0" : "#cfe5f6"} /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#sky)" />
    {[[160, 260], [760, 200], [980, 330]].map(([x, y], i) => <g key={i}>{[[0, 0, 60], [55, -20, 72], [120, 4, 52]].map(([dx, dy, r], j) => <circle key={j} cx={x + dx} cy={y + dy} r={r} fill="#fff" />)}</g>)}
    <path d="M -40 800 L 120 640 L 260 600 L 420 650 L 560 560 L 720 600 L 880 540 L 1120 700 L 1120 820 L -40 820 Z" fill="#6e7fa6" stroke={INK} strokeWidth={S} strokeLinejoin="round" />
    <path d="M 260 600 L 300 640 L 330 625 L 360 660 M 560 560 L 600 610 L 640 600 M 880 540 L 920 590 L 960 575" fill="none" stroke="#f4f1ea" strokeWidth={10} strokeLinecap="round" />
    <rect x={0} y={800} width={1080} height={120} fill="#3f7fb8" />
    {[
      [20, "#c94a2c", "#3f7a4e"], [270, "#e9bf4c", "#b33a2e"], [520, "#f4f1ea", "#c94a2c"], [780, "#3f6fa8", "#3f7a4e"],
    ].map(([x, wall, roof], i) => (
      <g key={i} transform={`translate(${x as number} 900)`}>
        <rect x={0} y={150} width={250} height={420} fill={wall as string} stroke={INK} strokeWidth={S} />
        {Array.from({ length: 9 }).map((_, k) => <line key={k} x1={14 + k * 27} y1={160} x2={14 + k * 27} y2={560} stroke={INK} strokeWidth={2} opacity={0.18} />)}
        <path d="M -24 160 L 125 20 L 274 160 Z" fill={roof as string} stroke={INK} strokeWidth={S} strokeLinejoin="round" />
        <rect x={34} y={220} width={70} height={84} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
        <rect x={146} y={220} width={70} height={84} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
        <rect x={92} y={390} width={70} height={180} fill="#5a3b2a" stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <rect x={0} y={1470} width={1080} height={110} fill="#b9b4aa" stroke={INK} strokeWidth={S} />
    <rect x={0} y={1580} width={1080} height={340} fill="#4a4f5e" />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={i * 200 + 20} y={1740} width={110} height={16} fill="#f4f1ea" />)}
    <rect x={980} y={1000} width={20} height={480} fill="#3a3f4a" stroke={INK} strokeWidth={5} />
    <path d="M 990 1000 Q 990 960 940 960" fill="none" stroke="#3a3f4a" strokeWidth={14} />
    <ellipse cx={930} cy={968} rx={34} ry={16} fill="#ffe9a8" stroke={INK} strokeWidth={5} />
  </svg>
);

/** a snowy hill under Esja: for the snowball (pension) */
export const Brekka: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><linearGradient id="skyb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a96dc" /><stop offset="1" stopColor="#dbeaf6" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#skyb)" />
    <path d="M -40 900 L 200 640 L 380 700 L 600 520 L 840 660 L 1120 560 L 1120 980 L -40 980 Z" fill="#8aa0c4" stroke={INK} strokeWidth={S} strokeLinejoin="round" />
    <path d="M 200 640 L 250 700 L 300 690 M 600 520 L 650 590 L 700 570 L 740 610 M 1120 560 L 1060 610" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    <path d="M -60 640 Q 400 760 1140 1500 L 1140 1960 L -60 1960 Z" fill="#f4f7fb" stroke={INK} strokeWidth={S} />
    {Array.from({ length: 14 }).map((_, i) => { const x = hh(i, 2) * 1000 + 40, y = 900 + hh(i, 5) * 900; return <ellipse key={i} cx={x} cy={y} rx={40} ry={6} fill="#dbe4ef" />; })}
  </svg>
);

/** night-blue explainer board background (the boards of the natturufraedi films) */
export const BOARD_BG = "linear-gradient(#1d2b57, #0d1430)";
export const Board: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", inset: 0, background: BOARD_BG }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.08 }}>
      {Array.from({ length: 25 }).map((_, i) => <line key={"v" + i} x1={i * 45} y1={0} x2={i * 45} y2={1920} stroke="#fff" strokeWidth={2} />)}
      {Array.from({ length: 43 }).map((_, i) => <line key={"h" + i} x1={0} y1={i * 45} x2={1080} y2={i * 45} stroke="#fff" strokeWidth={2} />)}
    </svg>
    {children}
  </div>
);
