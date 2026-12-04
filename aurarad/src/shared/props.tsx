// Props drawn as SVG <g> groups centred on (0, 0), in the series' flat inked style: krónur, notes, the payslip, the
// phone, a calendar page, buildings that taxes pay for, a jar, a snowball. Place them with <g transform=...>.
import React from "react";
import { INK, YEL } from "./overlays/util";

const S = 8;
const T: React.FC<{ x?: number; y?: number; size?: number; col?: string; w?: number; anchor?: "start" | "middle" | "end"; children: React.ReactNode; stroke?: string }> = ({ x = 0, y = 0, size = 40, col = INK, w = 800, anchor = "middle", children, stroke }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily='"Plus Jakarta Sans", Inter' fontWeight={w} fontSize={size} fill={col}
    stroke={stroke} strokeWidth={stroke ? size * 0.16 : 0} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);
export { T as SvgText };

/** a króna coin, radius r */
export const Coin: React.FC<{ r?: number; label?: string; silver?: boolean }> = ({ r = 60, label = "kr", silver }) => (
  <g>
    <circle r={r} cy={r * 0.12} fill={silver ? "#8f949c" : "#c98a1e"} stroke={INK} strokeWidth={S} />
    <circle r={r} fill={silver ? "#d7dbe0" : "#ffc93c"} stroke={INK} strokeWidth={S} />
    <circle r={r * 0.74} fill="none" stroke={silver ? "#b3b8bf" : "#e6a92a"} strokeWidth={r * 0.08} />
    <T y={r * 0.2} size={r * 0.62} col={silver ? "#5a6068" : "#8a5a12"}>{label}</T>
  </g>
);

/** a banknote w px wide with its value */
export const Note: React.FC<{ w?: number; value?: string; col?: string }> = ({ w = 300, value = "10.000", col = "#5b8fd0" }) => {
  const h = w * 0.5;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={col} stroke={INK} strokeWidth={S} />
      <rect x={-w / 2 + 16} y={-h / 2 + 16} width={w - 32} height={h - 32} rx={8} fill="none" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={4} />
      <circle cx={w * 0.22} cy={0} r={h * 0.26} fill="#ffffff" fillOpacity={0.35} stroke={INK} strokeWidth={4} />
      <T x={-w * 0.12} y={h * 0.12} size={h * 0.34} col="#fff" stroke={INK}>{value}</T>
    </g>
  );
};

/** a smartphone showing `children` on its screen (screen box -150..150 x -260..260) */
export const Phone: React.FC<{ children?: React.ReactNode; scale?: number }> = ({ children, scale = 1 }) => (
  <g transform={`scale(${scale})`}>
    <rect x={-185} y={-340} width={370} height={680} rx={52} fill="#2b2f38" stroke={INK} strokeWidth={S} />
    <rect x={-160} y={-290} width={320} height={580} rx={18} fill="#f7f8fb" />
    <rect x={-50} y={-320} width={100} height={14} rx={7} fill="#11141a" />
    {children}
  </g>
);

/** a wall calendar page with a month name and a big number */
export const Calendar: React.FC<{ month: string; day?: string; w?: number; tint?: string }> = ({ month, day = "", w = 220, tint = "#e8473f" }) => (
  <g>
    <rect x={-w / 2} y={-w * 0.55} width={w} height={w * 1.1} rx={18} fill="#fff" stroke={INK} strokeWidth={S} />
    <rect x={-w / 2} y={-w * 0.55} width={w} height={w * 0.34} rx={16} fill={tint} stroke={INK} strokeWidth={S} />
    <T y={-w * 0.29} size={w * 0.17} col="#fff">{month}</T>
    <T y={w * 0.34} size={w * 0.42}>{day}</T>
  </g>
);

/** a bag of sweets (nammipoki) */
export const CandyBag: React.FC = () => (
  <g>
    <path d="M -90 -120 L 90 -120 L 110 120 L -110 120 Z" fill="#f2f6fb" fillOpacity={0.85} stroke={INK} strokeWidth={S} strokeLinejoin="round" />
    {[[-50, 40, "#e8473f"], [10, 70, "#ffd23f"], [60, 20, "#3fae6a"], [-20, -10, "#b25ad1"], [40, -50, "#3f7fd8"], [-60, -60, "#f08a2c"], [0, 100, "#e8473f"]].map(([x, y, c], i) => (
      <ellipse key={i} cx={x as number} cy={y as number} rx={30} ry={22} fill={c as string} stroke={INK} strokeWidth={5} transform={`rotate(${i * 37} ${x} ${y})`} />
    ))}
    <rect x={-100} y={-150} width={200} height={40} rx={10} fill="#e8473f" stroke={INK} strokeWidth={S} />
    <T y={-118} size={30} col="#fff">NAMMI</T>
  </g>
);

/** a glass jar (sjóður) filled to `fill` (0..1) with coins, a label on it */
export const Jar: React.FC<{ fill?: number; label?: string; w?: number }> = ({ fill = 0.5, label, w = 260 }) => {
  const h = w * 1.25, top = -h / 2, fh = (h - 30) * fill;
  return (
    <g>
      <rect x={-w / 2} y={top} width={w} height={h} rx={36} fill="#e8f4fb" fillOpacity={0.7} stroke={INK} strokeWidth={S} />
      <clipPath id={`jar${w}`}><rect x={-w / 2 + 6} y={top + 6} width={w - 12} height={h - 12} rx={30} /></clipPath>
      <g clipPath={`url(#jar${w})`}>
        <rect x={-w / 2} y={h / 2 - fh} width={w} height={fh + 10} fill="#ffc93c" />
        {Array.from({ length: Math.ceil(fh / 34) }).map((_, i) => <line key={i} x1={-w / 2} y1={h / 2 - i * 34} x2={w / 2} y2={h / 2 - i * 34 - 8} stroke="#e6a92a" strokeWidth={6} />)}
      </g>
      <rect x={-w / 2 - 10} y={top - 34} width={w + 20} height={44} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={S} />
      {label && <><rect x={-w * 0.4} y={-30} width={w * 0.8} height={70} rx={10} fill="#fff" stroke={INK} strokeWidth={6} /><T y={18} size={Math.min(40, (w * 0.75) / (0.62 * label.length))}>{label}</T></>}
    </g>
  );
};

/** a building icon that taxes pay for, about 240 px wide */
export type Bld = "spitali" | "skoli" | "vegur" | "logregla" | "sundlaug" | "slokkvi";
export const Building: React.FC<{ kind: Bld; label?: string }> = ({ kind, label }) => {
  const body = (() => {
    switch (kind) {
      case "spitali": return (<g>
        <rect x={-120} y={-110} width={240} height={200} fill="#f4f1ea" stroke={INK} strokeWidth={S} />
        <rect x={-40} y={-170} width={80} height={70} fill="#f4f1ea" stroke={INK} strokeWidth={S} />
        <path d="M -12 -160 h 24 v 18 h 18 v 24 h -18 v 18 h -24 v -18 h -18 v -24 h 18 Z" fill="#e8473f" stroke={INK} strokeWidth={4} />
        {[-80, -20, 40].map((x) => <rect key={x} x={x} y={-70} width={40} height={40} fill="#9fd0ee" stroke={INK} strokeWidth={5} />)}
        <rect x={-30} y={20} width={60} height={70} fill="#5b8fd0" stroke={INK} strokeWidth={5} /></g>);
      case "skoli": return (<g>
        <rect x={-120} y={-80} width={240} height={170} fill="#e9bf4c" stroke={INK} strokeWidth={S} />
        <path d="M -140 -76 L 0 -160 L 140 -76 Z" fill="#b33a2e" stroke={INK} strokeWidth={S} strokeLinejoin="round" />
        <circle cy={-108} r={20} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M 0 -108 v -12 M 0 -108 h 9" stroke={INK} strokeWidth={4} />
        {[-90, -40, 40, 90].map((x) => <rect key={x} x={x - 18} y={-50} width={36} height={40} fill="#9fd0ee" stroke={INK} strokeWidth={5} />)}
        <rect x={-26} y={10} width={52} height={80} fill="#5a3b2a" stroke={INK} strokeWidth={5} /></g>);
      case "vegur": return (<g>
        <path d="M -130 90 L -40 -150 L 40 -150 L 130 90 Z" fill="#4a4f5e" stroke={INK} strokeWidth={S} strokeLinejoin="round" />
        {[0, 1, 2].map((i) => <rect key={i} x={-6 + i * -1} y={-120 + i * 70} width={12 + i * 4} height={36 + i * 8} fill="#ffd23f" />)}
        <g transform="translate(60 40)"><rect x={-50} y={-30} width={100} height={46} rx={14} fill="#e8473f" stroke={INK} strokeWidth={6} /><rect x={-30} y={-52} width={58} height={28} rx={8} fill="#9fd0ee" stroke={INK} strokeWidth={5} /><circle cx={-28} cy={18} r={13} fill={INK} /><circle cx={28} cy={18} r={13} fill={INK} /></g></g>);
      case "logregla": return (<g>
        <rect x={-130} y={-40} width={260} height={100} rx={30} fill="#f4f1ea" stroke={INK} strokeWidth={S} />
        <rect x={-130} y={0} width={260} height={30} fill="#3f6fd8" />
        <rect x={-70} y={-100} width={140} height={66} rx={20} fill="#9fd0ee" stroke={INK} strokeWidth={S} />
        <rect x={-30} y={-130} width={30} height={30} fill="#3f6fd8" stroke={INK} strokeWidth={5} /><rect x={0} y={-130} width={30} height={30} fill="#e8473f" stroke={INK} strokeWidth={5} />
        <circle cx={-80} cy={64} r={28} fill={INK} /><circle cx={80} cy={64} r={28} fill={INK} /></g>);
      case "sundlaug": return (<g>
        <rect x={-130} y={-60} width={260} height={150} rx={20} fill="#4fb3e8" stroke={INK} strokeWidth={S} />
        {[-60, 0, 60].map((x) => <path key={x} d={`M ${x - 30} -10 q 15 -12 30 0 q 15 12 30 0`} fill="none" stroke="#fff" strokeWidth={6} />)}
        <path d="M 90 -60 v -90 M 130 -60 v -90 M 90 -130 h 40 M 90 -100 h 40" stroke="#c0c6cc" strokeWidth={10} strokeLinecap="round" />
        {[-100, -40, 20].map((x, i) => <path key={i} d={`M ${x} 60 q 10 -30 20 0`} stroke="#bfe3f6" strokeWidth={6} fill="none" />)}
        <path d="M -60 -90 q 10 -30 0 -50 M -20 -90 q 10 -30 0 -50" stroke="#fff" strokeWidth={6} fill="none" opacity={0.8} /></g>);
      case "slokkvi": return (<g>
        <rect x={-140} y={-60} width={280} height={110} rx={14} fill="#e8473f" stroke={INK} strokeWidth={S} />
        <rect x={-120} y={-110} width={150} height={56} rx={10} fill="#9fd0ee" stroke={INK} strokeWidth={S} />
        <path d="M 40 -80 L 150 -130" stroke="#c0c6cc" strokeWidth={14} strokeLinecap="round" />
        <circle cx={-90} cy={56} r={30} fill={INK} /><circle cx={90} cy={56} r={30} fill={INK} /></g>);
    }
  })();
  return (
    <g>
      {body}
      {label && <g transform="translate(0 150)"><rect x={-label.length * 14 - 24} y={-36} width={label.length * 28 + 48} height={62} rx={18} fill={YEL} stroke={INK} strokeWidth={6} /><T y={10} size={40}>{label}</T></g>}
    </g>
  );
};

/** a snowball of radius r rolled by `spin` degrees */
export const Snowball: React.FC<{ r: number; spin?: number }> = ({ r, spin = 0 }) => (
  <g>
    <ellipse cx={0} cy={r * 0.98} rx={r * 0.9} ry={r * 0.14} fill="#9fb0c8" opacity={0.5} />
    <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={Math.max(6, r * 0.04)} />
    <g transform={`rotate(${spin})`}>
      {[[0.3, 0.2, 0.18], [-0.4, 0.1, 0.12], [0.05, -0.45, 0.14], [-0.2, 0.5, 0.1]].map(([x, y, s], i) => (
        <path key={i} d={`M ${x * r - s * r} ${y * r} q ${s * r} ${-s * r * 0.6} ${2 * s * r} 0`} fill="none" stroke="#c9d6e6" strokeWidth={Math.max(4, r * 0.03)} strokeLinecap="round" />
      ))}
    </g>
    <path d={`M ${-r * 0.62} ${-r * 0.35} A ${r * 0.75} ${r * 0.75} 0 0 1 ${-r * 0.2} ${-r * 0.7}`} fill="none" stroke="#fff" strokeWidth={r * 0.06} opacity={0.9} />
  </g>
);

/** a pizza cut in n slices, `gone` slices lifted out (for "everyone chips in") */
export const Pizza: React.FC<{ r?: number; n?: number; gone?: number[] }> = ({ r = 220, n = 8, gone = [] }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2, m = (a0 + a1) / 2, off = gone.includes(i) ? r * 0.35 : 0;
      const ox = Math.cos(m) * off, oy = Math.sin(m) * off;
      return (
        <g key={i} transform={`translate(${ox} ${oy})`}>
          <path d={`M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`} fill="#f2b84b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M 0 0 L ${Math.cos(a0) * r * 0.86} ${Math.sin(a0) * r * 0.86} A ${r * 0.86} ${r * 0.86} 0 0 1 ${Math.cos(a1) * r * 0.86} ${Math.sin(a1) * r * 0.86} Z`} fill="#e8573f" />
          {[0.45, 0.68].map((k, j) => <circle key={j} cx={Math.cos(m + (j ? 0.12 : -0.1)) * r * k} cy={Math.sin(m + (j ? 0.12 : -0.1)) * r * k} r={r * 0.07} fill="#b33a2e" stroke={INK} strokeWidth={3} />)}
        </g>
      );
    })}
  </g>
);
