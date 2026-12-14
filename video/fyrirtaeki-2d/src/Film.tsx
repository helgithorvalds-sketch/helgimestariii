import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {arrive, B, curtain, glide, pop, S, TOTAL, tw} from './timing';

// Palette and type from the svif.is "heimili" theme.
export const C = {
	cream: '#f6f5ec',
	peach: '#efe7da',
	chalk: '#e1daca',
	sand: '#c1b6a4',
	rose: '#b29079',
	roseDeep: '#9a7a64',
	stage: '#4a4438',
	stageDeep: '#2e2a24',
	ink: '#2a2420',
	inkSoft: '#6f655b',
	card: '#fbf9f4',
	hint: '#e2c4ae',
	cover: '#3d372e',
};
export const STAGE_GRADIENT = 'radial-gradient(120% 95% at 28% 8%, #6e6455 0%, #4a4438 46%, #2e2a24 100%)';
export const JOST = 'Jost, Inter, sans-serif';
export const SERIF = '"Instrument Serif", Georgia, serif';
const GROUND = 868;

const hash = (a: number, b: number) => {
	const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return x - Math.floor(x);
};

/* ---------------------------------------------------------------- captions */

export const Caption: React.FC<{
	f: number;
	inAt: number;
	outAt: number;
	kicker: string;
	lines: string[];
	sub?: {text: string; at: number};
	dark?: boolean;
	align?: 'center' | 'left';
	top?: number;
}> = ({f, inAt, outAt, kicker, lines, sub, dark, align = 'center', top = 86}) => {
	if (f < inAt - 2 || f > outAt + 2) return null;
	const out = tw(f, outAt - 10, outAt, 1, 0, glide);
	const fg = dark ? C.cream : C.ink;
	const soft = dark ? C.hint : C.rose;
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: align === 'center' ? 0 : 190,
				width: align === 'center' ? 1920 : 900,
				textAlign: align,
				opacity: out,
				transform: `translateY(${(1 - out) * -14}px)`,
				color: fg,
			}}
		>
			<div
				style={{
					fontFamily: JOST,
					fontWeight: 500,
					fontSize: 17,
					letterSpacing: '0.34em',
					textTransform: 'uppercase',
					color: soft,
					opacity: tw(f, inAt, inAt + 12),
					marginBottom: 22,
					display: 'flex',
					gap: 18,
					alignItems: 'center',
					justifyContent: align === 'center' ? 'center' : 'flex-start',
				}}
			>
				<span style={{width: 44 * tw(f, inAt, inAt + 18), height: 1, background: soft}} />
				{kicker}
				{align === 'center' ? <span style={{width: 44 * tw(f, inAt, inAt + 18), height: 1, background: soft}} /> : null}
			</div>
			{lines.map((line, i) => {
				const p = tw(f, inAt + 3 + i * 5, inAt + 19 + i * 5);
				return (
					<div key={i} style={{overflow: 'hidden', padding: '2px 0 10px', marginBottom: -10}}>
						<div
							style={{
								fontFamily: JOST,
								fontWeight: 300,
								fontSize: 60,
								lineHeight: 1.16,
								letterSpacing: '0.08em',
								transform: `translateY(${(1 - p) * 105}%)`,
								opacity: p,
								whiteSpace: 'nowrap',
							}}
						>
							{line.split('*').map((part, j) =>
								j % 2 === 1 ? (
									<span
										key={j}
										style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 74, letterSpacing: '-0.01em', lineHeight: 0.9}}
									>
										{part}
									</span>
								) : (
									<span key={j} style={{textTransform: 'uppercase'}}>
										{part}
									</span>
								),
							)}
						</div>
					</div>
				);
			})}
			{sub ? (
				<div
					style={{
						fontFamily: 'Inter, sans-serif',
						fontSize: 25,
						marginTop: 18,
						color: dark ? C.chalk : C.inkSoft,
						opacity: tw(f, sub.at, sub.at + 14),
						transform: `translateY(${(1 - tw(f, sub.at, sub.at + 14)) * 10}px)`,
					}}
				>
					{sub.text}
				</div>
			) : null}
		</div>
	);
};

/* ------------------------------------------------------------------ street */

type FacadeProps = {
	id: number;
	x: number;
	w: number;
	h: number;
	floors: number;
	cols: number;
	grow?: number;
	awning?: string;
	body?: string;
	sign?: number;
	bar: number;
	opacity?: number;
};

const Facade: React.FC<FacadeProps> = ({id, x, w, h, floors, cols, grow = 1, awning = C.rose, body = C.card, sign = 0, bar, opacity = 1}) => {
	if (grow <= 0.001) return null;
	const shop = 150;
	const upper = h - shop - 30;
	const fh = upper / floors;
	const cw = (w - 40) / cols;
	const wins: React.ReactNode[] = [];
	for (let r = 0; r < floors; r++) {
		for (let c = 0; c < cols; c++) {
			const lit = hash(id * 13 + r * 7 + c, bar) > 0.72;
			wins.push(
				<rect
					key={`${r}-${c}`}
					x={20 + c * cw + cw * 0.18}
					y={-h + 30 + r * fh + fh * 0.2}
					width={cw * 0.64}
					height={fh * 0.6}
					rx={3}
					fill={lit ? C.hint : C.stage}
					opacity={lit ? 1 : 0.82}
				/>,
			);
		}
	}
	return (
		<g transform={`translate(${x},${GROUND}) scale(1,${grow})`} opacity={opacity}>
			<rect x={0} y={-h} width={w} height={h} fill={body} />
			<rect x={w - 14} y={-h} width={14} height={h} fill={C.chalk} opacity={0.7} />
			<rect x={-8} y={-h - 12} width={w + 16} height={14} rx={2} fill={C.sand} />
			{wins}
			<rect x={0} y={-shop - 8} width={w} height={3} fill={C.chalk} />
			{/* shop front */}
			<rect x={22} y={-shop + 34} width={w * 0.52} height={shop - 60} rx={3} fill={C.stage} opacity={0.82} />
			<rect x={w - 22 - w * 0.2} y={-shop + 34} width={w * 0.2} height={shop - 34} rx={3} fill={C.roseDeep} />
			<circle cx={w - 22 - w * 0.2 + 12} cy={-58} r={3.5} fill={C.card} />
			<path d={`M10 ${-shop} H${w - 10} L${w + 6} ${-shop + 36} H-6 Z`} fill={awning} />
			<path d={`M-6 ${-shop + 36} H${w + 6}`} stroke={C.roseDeep} strokeWidth={3} opacity={0.5} />
			{sign > 0.001 ? (
				<g transform={`translate(${w + 34},0)`}>
					<rect x={-3} y={-196} width={6} height={196} fill={C.sand} />
					<g transform={`translate(0,-186) rotate(${(1 - sign) * -18}) scale(${sign})`}>
						<rect x={-6} y={-4} width={96} height={5} rx={2} fill={C.sand} />
						<rect x={8} y={8} width={82} height={46} rx={3} fill={C.card} stroke={C.sand} strokeWidth={2} />
						<text x={49} y={39} textAnchor="middle" fontFamily={JOST} fontWeight={500} fontSize={19} letterSpacing="0.18em" fill={C.roseDeep}>
							NÝTT
						</text>
					</g>
				</g>
			) : null}
		</g>
	);
};

const SKYLINE = Array.from({length: 46}, (_, i) => ({
	x: i * 190 - 200 + hash(i, 1) * 60,
	w: 120 + hash(i, 2) * 110,
	h: 170 + hash(i, 3) * 250,
}));

const taskLabels = ['Bókhald', 'Tryggingar', 'Vefsíða', 'Banki', 'Tölvur', 'Hönnun', 'Lögfræði', 'Prentun'];
const taskPos = [
	[-560, -470], [-640, -300], [-590, -120], [-380, -590],
	[380, -590], [600, -470], [650, -300], [590, -120],
];

const ROW = [
	{h: 290, fresh: false}, {h: 340, fresh: true}, {h: 260, fresh: false}, {h: 360, fresh: true},
	{h: 300, fresh: false}, {h: 330, fresh: true}, {h: 270, fresh: false},
];
const ROW_X = (i: number) => 5120 + i * 248;

const Street: React.FC<{f: number}> = ({f}) => {
	const cam =
		tw(f, S.tasks - 24, S.tasks + 6, 0, 1750, glide) +
		tw(f, S.offers - 24, S.offers + 6, 0, 1550, glide) +
		tw(f, S.system - 24, S.system + 6, 0, 1700, glide);
	const bar = Math.floor((f - 2) / 72);
	const beat = (k: number) => S.street + B(k) - B(0);

	// A: the street fills up, one building per beat.
	const A = [
		{x: 130, w: 300, h: 430, floors: 2, cols: 3, sign: 2.5},
		{x: 470, w: 260, h: 570, floors: 3, cols: 3, awning: C.sand},
		{x: 770, w: 390, h: 480, floors: 2, cols: 4, sign: 4.5},
		{x: 1200, w: 270, h: 630, floors: 4, cols: 3, awning: C.sand},
		{x: 1510, w: 300, h: 450, floors: 2, cols: 3, sign: 6},
	];
	const heroX = 2490;
	const tasksAt = (i: number) => S.tasks + B(0.5 + i * 0.5) - B(0);

	// D: the row the system scans.
	const scanP = tw(f, S.system + 8, S.system + B(4) - B(0), 0, 1, glide);
	const scanX = 5000 + 40 + scanP * 1840;
	const fresh = ROW.map((r, i) => (r.fresh ? pop(f, S.system + B(1 + Math.floor(i / 2)) - B(0)) : 0));

	return (
		<AbsoluteFill style={{background: `linear-gradient(${C.cream} 0%, ${C.peach} 100%)`}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<g transform={`translate(${-cam * 0.35},0)`}>
					{SKYLINE.map((b, i) => (
						<rect key={i} x={b.x} y={GROUND - b.h} width={b.w} height={b.h} fill={C.chalk} opacity={0.55} />
					))}
				</g>
				<rect x={0} y={GROUND} width={1920} height={1080 - GROUND} fill={C.chalk} />
				<rect x={0} y={GROUND} width={1920} height={2} fill={C.sand} />
				<g transform={`translate(${-cam},0)`}>
					{Array.from({length: 60}, (_, i) => (
						<rect key={i} x={i * 130} y={GROUND + 96} width={62} height={4} rx={2} fill={C.sand} opacity={0.6} />
					))}

					{A.map((b, i) => (
						<Facade key={i} id={i} {...b} bar={bar} grow={pop(f, beat(i), 15)} sign={b.sign ? pop(f, beat(b.sign)) : 0} />
					))}

					{/* B: one new business and everything it suddenly needs */}
					<Facade id={22} x={heroX - 220} w={440} h={520} floors={2} cols={4} bar={bar} sign={1} />
					{taskLabels.map((label, i) => {
						const p = pop(f, tasksAt(i));
						if (p <= 0.001) return null;
						const [dx, dy] = taskPos[i];
						const fade = tw(f, S.offers - 26, S.offers - 12, 1, 0, glide);
						const bx = heroX + (dx > 0 ? 200 : -200);
						const by = GROUND - 330;
						return (
							<g key={label} opacity={fade}>
								<path
									d={`M${bx} ${by} Q${heroX + dx * 0.55} ${GROUND + dy - 30} ${heroX + dx} ${GROUND + dy}`}
									stroke={C.rose}
									strokeWidth={1.6}
									fill="none"
									strokeDasharray="3 7"
									strokeLinecap="round"
									opacity={p}
								/>
								<g transform={`translate(${heroX + dx},${GROUND + dy}) scale(${p})`}>
									<rect x={-122} y={-31} width={244} height={62} rx={31} fill={C.card} stroke={C.sand} strokeWidth={1.5} />
									<circle cx={-92} cy={0} r={7} fill={i % 2 ? C.rose : C.stage} />
									<text x={-70} y={8} fontFamily={JOST} fontWeight={400} fontSize={23} letterSpacing="0.1em" fill={C.ink}>
										{label.toUpperCase()}
									</text>
								</g>
							</g>
						);
					})}

					{/* C: quiet backdrop behind the booklet */}
					{[3420, 3760, 4130, 4560, 4840].map((x, i) => (
						<Facade key={x} id={30 + i} x={x} w={230 + (i % 2) * 60} h={330 + ((i * 97) % 160)} floors={2} cols={3} awning={i % 2 ? C.sand : C.rose} bar={bar} opacity={0.42} />
					))}

					{/* D: the registry scan */}
					{ROW.map((r, i) => (
						<Facade
							key={i}
							id={50 + i}
							x={ROW_X(i)}
							w={196}
							h={r.h}
							floors={r.h > 320 ? 2 : 1}
							cols={2}
							awning={r.fresh ? C.rose : C.sand}
							body={r.fresh ? C.card : '#f1ece1'}
							bar={bar}
							sign={0}
						/>
					))}
					{f > S.system && scanP < 1 ? (
						<g opacity={tw(f, S.system + 4, S.system + 16) * tw(f, S.system + B(4) - B(0) - 10, S.system + B(4) - B(0), 1, 0)}>
							<rect x={scanX - 150} y={250} width={150} height={GROUND - 250} fill="url(#scan)" />
							<rect x={scanX - 1} y={250} width={2.5} height={GROUND - 250} fill={C.rose} />
						</g>
					) : null}
					{ROW.map((r, i) =>
						r.fresh && fresh[i] > 0.001 ? (
							<g key={i} transform={`translate(${ROW_X(i) + 98},${GROUND - r.h - 78 - (1 - fresh[i]) * 40})`} opacity={Math.min(1, fresh[i] * 1.4)}>
								<circle r={30 + 16 * (1 - Math.min(1, fresh[i]))} fill="none" stroke={C.rose} strokeWidth={1.5} opacity={0.5} />
								<circle r={19} fill={C.rose} />
								<circle r={6} fill={C.card} />
								<rect x={-1} y={19} width={2} height={34} fill={C.rose} />
								<text x={0} y={-44} textAnchor="middle" fontFamily={JOST} fontWeight={500} fontSize={16} letterSpacing="0.22em" fill={C.roseDeep}>
									NÝSKRÁÐ
								</text>
							</g>
						) : null,
					)}

					{/* booklets leave the stack and land on each new doorstep */}
					{[1, 3, 5, 7, 8].map((target, n) => {
						const start = S.send + B(0.5 + n) - B(0);
						const p = tw(f, start, start + 30, 0, 1, glide);
						if (p <= 0 || (p >= 1 && target < 7 && f > start + 60)) return null;
						const x0 = 5000 + 250;
						const y0 = GROUND + 90;
						const x1 = target < 7 ? ROW_X(target) + 150 : 5000 + 2100 + n * 60;
						const y1 = target < 7 ? GROUND - 50 : 300 + n * 30;
						const x = x0 + (x1 - x0) * p;
						const y = y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 420;
						const done = target < 7 ? tw(f, start + 30, start + 44, 1, 0) : 1;
						return (
							<g key={n}>
								<g transform={`translate(${x},${y}) rotate(${-25 + p * 200}) scale(${1 + 0.7 * Math.sin(p * Math.PI)})`} opacity={done}>
									<rect x={-30} y={-30} width={60} height={60} rx={3} fill={C.cover} />
									<rect x={-22} y={-22} width={44} height={44} fill="none" stroke={C.hint} strokeWidth={1} opacity={0.6} />
									<rect x={-12} y={-3} width={24} height={3} fill={C.cream} />
								</g>
								{target < 7 && p >= 1 ? (
									<circle cx={x1} cy={y1} r={10 + (1 - done) * 70} fill="none" stroke={C.rose} strokeWidth={2} opacity={done} />
								) : null}
							</g>
						);
					})}
				</g>
				<defs>
					<linearGradient id="scan" x1="0" x2="1">
						<stop offset="0" stopColor={C.rose} stopOpacity={0} />
						<stop offset="1" stopColor={C.rose} stopOpacity={0.3} />
					</linearGradient>
				</defs>
			</svg>

			{/* the SVIF stack the booklets leave from, and the monthly counter */}
			{f > S.send - 6 ? (
				<div
					style={{
						position: 'absolute',
						left: 190,
						top: 898,
						opacity: tw(f, S.send - 4, S.send + 10),
						transform: `translateY(${(1 - tw(f, S.send - 4, S.send + 14)) * 60}px)`,
					}}
				>
					{[3, 2, 1, 0].map((i) => (
						<div key={i} style={{position: 'absolute', left: i * 7, top: i * 7, width: 120, height: 120, background: C.cover, border: `1.5px solid ${C.sand}`, boxSizing: 'border-box'}}>
							{i === 0 ? <div style={{position: 'absolute', inset: 12, border: `1px solid ${C.hint}`, opacity: 0.6}} /> : null}
						</div>
					))}
				</div>
			) : null}
			{f > S.send ? (
				<div style={{position: 'absolute', left: 150, top: 236, textAlign: 'left', opacity: tw(f, S.send + 22, S.send + 34) * tw(f, S.outro - 16, S.outro - 4, 1, 0)}}>
					<div style={{fontFamily: SERIF, fontSize: 150, lineHeight: 0.9, color: C.roseDeep}}>
						{Math.round(tw(f, S.send + 22, S.send + B(5) - B(0), 0, 250, glide))}
					</div>
					<div style={{fontFamily: JOST, fontWeight: 400, fontSize: 19, letterSpacing: '0.26em', color: C.inkSoft, marginTop: 10}}>BÆKLINGAR Á MÁNUÐI</div>
				</div>
			) : null}
			{f > S.system && f < S.send + 4 ? (
				<div
					style={{
						position: 'absolute',
						left: 960,
						transform: 'translateX(-50%)',
						top: 272,
						padding: '16px 26px',
						borderRadius: 40,
						background: C.card,
						border: `1.5px solid ${C.sand}`,
						fontFamily: JOST,
						fontSize: 21,
						letterSpacing: '0.16em',
						color: C.ink,
						opacity: tw(f, S.system + 10, S.system + 20) * tw(f, S.send - 10, S.send, 1, 0),
					}}
				>
					<span style={{color: C.roseDeep, fontWeight: 500}}>SVIF KERFIÐ</span> · {fresh.filter((v) => v > 0.2).length} NÝ FYRIRTÆKI
				</div>
			) : null}
		</AbsoluteFill>
	);
};

/* ----------------------------------------------------------------- booklet */

const PAGE = 400;

const Cover: React.FC = () => (
	<g>
		<rect width={PAGE} height={PAGE} fill={C.cover} />
		<rect x={22} y={22} width={PAGE - 44} height={PAGE - 44} fill="none" stroke={C.hint} strokeWidth={1} opacity={0.5} />
		<text x={PAGE / 2} y={104} textAnchor="middle" fontFamily={JOST} fontWeight={300} fontSize={38} letterSpacing="0.2em" fill={C.cream}>
			NÝR REKSTUR
		</text>
		<text x={PAGE / 2} y={136} textAnchor="middle" fontFamily={JOST} fontWeight={500} fontSize={11} letterSpacing="0.34em" fill={C.hint}>
			SÉRKJÖR FYRIR NÝ FYRIRTÆKI
		</text>
		{/* a desk under an arch window */}
		<path d={`M132 330 V222 a68 68 0 0 1 136 0 V330 Z`} fill={C.stage} />
		<path d={`M150 330 V224 a50 50 0 0 1 100 0 V330 Z`} fill={C.hint} opacity={0.85} />
		<rect x={92} y={300} width={216} height={10} rx={2} fill={C.rose} />
		<rect x={108} y={310} width={8} height={40} fill={C.rose} />
		<rect x={284} y={310} width={8} height={40} fill={C.rose} />
		<rect x={176} y={270} width={60} height={30} rx={3} fill={C.cover} />
		<circle cx={270} cy={288} r={12} fill={C.sand} />
	</g>
);

const coupons = [
	{pct: '20%', label: 'Bókhald', to: [-610, -200, -9]},
	{pct: '15%', label: 'Tryggingar', to: [500, -210, 8]},
	{pct: '25%', label: 'Vefsíða', to: [470, 60, -5]},
];
const cells = ['Bókhald', 'Tryggingar', 'Vefsíða', 'Banki', 'Tölvur', 'Hönnun', 'Lögfræði', 'Prentun'];

const Booklet: React.FC<{f: number}> = ({f}) => {
	if (f < S.offers - 14 || f > S.system + 2) return null;
	const rise = tw(f, S.offers - 12, S.offers + 10, 0, 1, arrive);
	const drop = tw(f, S.system - 24, S.system, 0, 1, curtain);
	const open = tw(f, S.offers + 18, S.offers + 44, 0, 1, glide);
	const swap = tw(f, S.category - 8, S.category + 6, 0, 1, glide);
	const zoom = 1.18 + 0.1 * tw(f, S.category - 10, S.category + 30, 0, 1, glide);
	const flip = Math.cos(open * Math.PI);
	const cy = 640 + (1 - rise) * 700 + drop * 760;
	const cellAt = (i: number) => S.category + B(0.5 + i * 0.5) - B(0);

	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<ellipse cx={960} cy={cy + PAGE * zoom * 0.5 + 34} rx={(PAGE * (0.55 + 0.5 * open)) * zoom} ry={20} fill={C.ink} opacity={0.12 * rise * (1 - drop)} />
				<g transform={`translate(${960 - (1 - open) * PAGE * 0.5 * zoom},${cy - PAGE * zoom * 0.5}) scale(${zoom})`}>
					{/* right page */}
					<g>
						<rect width={PAGE} height={PAGE} fill={C.card} />
						<rect width={18} height={PAGE} fill={C.chalk} opacity={0.6} />
						<g opacity={1 - swap}>
							<text x={40} y={62} fontFamily={JOST} fontWeight={500} fontSize={13} letterSpacing="0.3em" fill={C.rose}>SÉRKJÖR</text>
							<text x={40} y={104} fontFamily={SERIF} fontStyle="italic" fontSize={34} fill={C.ink}>fyrir nýjan rekstur</text>
							{[0, 1, 2].map((i) => (
								<rect key={i} x={40} y={134 + i * 80} width={320} height={64} rx={6} fill="none" stroke={C.sand} strokeWidth={1.5} strokeDasharray="5 6" />
							))}
						</g>
						<g opacity={swap}>
							<text x={PAGE / 2} y={64} textAnchor="middle" fontFamily={JOST} fontWeight={400} fontSize={24} letterSpacing="0.3em" fill={C.ink}>FLOKKAR</text>
							{cells.map((c, i) => {
								const on = pop(f, cellAt(i), 16);
								const x = 36 + (i % 2) * 168;
								const y = 92 + Math.floor(i / 2) * 70;
								return (
									<g key={c}>
										<rect x={x} y={y} width={160} height={58} rx={5} fill={C.peach} />
										<rect x={x} y={y} width={160 * Math.min(1, on)} height={58} rx={5} fill={C.rose} />
										<text x={x + 14} y={y + 34} fontFamily={JOST} fontWeight={500} fontSize={12} letterSpacing="0.12em" fill={on > 0.5 ? C.card : C.inkSoft}>
											{c.toUpperCase()}
										</text>
										<g transform={`translate(${x + 136},${y + 29}) scale(${on})`}>
											<circle r={12} fill={C.card} />
											<text y={6} textAnchor="middle" fontFamily={SERIF} fontSize={18} fill={C.roseDeep}>1</text>
										</g>
									</g>
								);
							})}
						</g>
					</g>
					{/* cover / inside-left page, hinged on the spine */}
					<g transform={`scale(${flip},1)`}>
						{flip > 0 ? (
							<Cover />
						) : (
							<g>
								<rect width={PAGE} height={PAGE} fill={C.card} />
								<g transform={`translate(${PAGE},0) scale(-1,1)`}>
									<rect x={PAGE - 18} width={18} height={PAGE} fill={C.chalk} opacity={0.6} />
									<g opacity={1 - swap}>
										<rect x={36} y={40} width={PAGE - 72} height={190} rx={4} fill={C.stage} />
										<path d="M150 230 V150 a50 50 0 0 1 100 0 V230 Z" fill={C.hint} opacity={0.8} />
										<rect x={36} y={254} width={210} height={12} rx={3} fill={C.ink} opacity={0.8} />
										<rect x={36} y={280} width={300} height={7} rx={3} fill={C.sand} />
										<rect x={36} y={298} width={260} height={7} rx={3} fill={C.sand} />
										<rect x={36} y={330} width={120} height={34} rx={17} fill={C.rose} />
									</g>
									<g opacity={swap}>
										<text x={40} y={150} fontFamily={JOST} fontWeight={300} fontSize={30} letterSpacing="0.14em" fill={C.ink}>EITT FYRIRTÆKI</text>
										<text x={40} y={198} fontFamily={SERIF} fontStyle="italic" fontSize={44} fill={C.roseDeep}>í hverjum flokki</text>
										<rect x={40} y={226} width={70} height={1.5} fill={C.rose} />
									</g>
								</g>
							</g>
						)}
					</g>
				</g>

				{/* coupons lift off the page, one per beat */}
				{coupons.map((c, i) => {
					const at = S.offers + B(2 + i) - B(0);
					const p = pop(f, at, 14) * (1 - tw(f, S.category - 16, S.category - 2, 0, 1, glide));
					if (p <= 0.001) return null;
					const [tx, ty, rot] = c.to;
					const float = Math.sin((f + i * 20) / 22) * 6;
					return (
						<g key={i} transform={`translate(${960 + 230 + (tx - 230) * p},${cy - 40 + i * 90 + (ty + 40 - i * 90) * p + float}) rotate(${rot * p}) scale(${0.5 + 0.5 * p})`} opacity={Math.min(1, p * 2)}>
							<rect x={-170} y={-84} width={340} height={168} rx={10} fill={C.ink} opacity={0.1} transform="translate(8,10)" />
							<rect x={-170} y={-84} width={340} height={168} rx={10} fill={C.card} />
							<rect x={-158} y={-72} width={316} height={144} rx={6} fill="none" stroke={C.sand} strokeWidth={1.5} strokeDasharray="5 6" />
							<text x={-136} y={24} fontFamily={SERIF} fontSize={92} fill={C.roseDeep}>{c.pct}</text>
							<text x={148} y={-24} textAnchor="end" fontFamily={JOST} fontWeight={500} fontSize={13} letterSpacing="0.26em" fill={C.inkSoft}>AFSLÁTTUR</text>
							<text x={148} y={14} textAnchor="end" fontFamily={JOST} fontWeight={400} fontSize={17} letterSpacing="0.14em" fill={C.ink}>{c.label.toUpperCase()}</text>
							<rect x={86} y={34} width={62} height={3} fill={C.rose} />
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------ intro / outro */

const Intro: React.FC<{f: number}> = ({f}) => {
	if (f > S.street + 10) return null;
	const lift = tw(f, S.street - 20, S.street + 6, 0, 1, curtain);
	const inP = tw(f, 2, 40, 0, 1, arrive);
	const float = Math.sin(f / 26) * 10;
	return (
		<AbsoluteFill style={{background: STAGE_GRADIENT, transform: `translateY(${-lift * 100}%)`}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute'}}>
				<g transform={`translate(1330,${540 + float + (1 - inP) * 160}) rotate(${-9 + inP * 3 + Math.sin(f / 40) * 1.5}) scale(1.22)`} opacity={inP}>
					<rect x={-PAGE / 2 + 16} y={-PAGE / 2 + 22} width={PAGE} height={PAGE} fill="#000" opacity={0.28} />
					<g transform={`translate(${-PAGE / 2},${-PAGE / 2})`}>
						<Cover />
					</g>
				</g>
				{[0, 1, 2, 3, 4, 5].map((i) => {
					const p = pop(f, B(4 + i * 0.5), 16);
					const a = (i / 6) * Math.PI * 2 + 0.5;
					return (
						<circle key={i} cx={1330 + Math.cos(a) * (340 + i * 12)} cy={540 + Math.sin(a) * (300 + i * 8) + Math.sin((f + i * 30) / 24) * 12} r={(6 + (i % 3) * 5) * p} fill={i % 2 ? C.rose : C.hint} opacity={0.75} />
					);
				})}
			</svg>
			<Caption f={f} inAt={B(1.5)} outAt={S.street - 14} kicker="SVIF · Fyrir ný fyrirtæki" lines={['Við tengjum ykkur við', '*öll ný fyrirtæki*', 'á Íslandi.']} dark align="left" top={370} />
		</AbsoluteFill>
	);
};

export const Outro: React.FC<{f: number}> = ({f}) => {
	if (f < S.outro - 26) return null;
	const drop = tw(f, S.outro - 24, S.outro + 2, 0, 1, curtain);
	const logo = pop(f, S.outro + 2, 18);
	const lineAt = S.outro + B(2) - B(0);
	return (
		<AbsoluteFill style={{background: STAGE_GRADIENT, transform: `translateY(${(1 - drop) * 100}%)`, alignItems: 'center', justifyContent: 'center'}}>
			<Img src={staticFile('logo-cream.png')} style={{width: 380, marginTop: -150, opacity: Math.min(1, logo), transform: `scale(${0.86 + 0.14 * logo})`}} />
			<div style={{width: 1.5, height: 70 * tw(f, lineAt - 8, lineAt + 10), background: C.hint, opacity: 0.6, margin: '26px 0 30px'}} />
			<div style={{color: C.cream, textAlign: 'center'}}>
				{['Bókið pláss í', '*næsta bæklingi.*'].map((line, i) => {
					const p = tw(f, lineAt + i * 5, lineAt + 16 + i * 5);
					return (
						<div key={i} style={{overflow: 'hidden', padding: '2px 0 12px', marginBottom: -12}}>
							<div style={{fontFamily: JOST, fontWeight: 300, fontSize: 50, letterSpacing: '0.1em', transform: `translateY(${(1 - p) * 105}%)`, opacity: p}}>
								{line.startsWith('*') ? (
									<span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 68, letterSpacing: 0}}>{line.replace(/\*/g, '')}</span>
								) : (
									line.toUpperCase()
								)}
							</div>
						</div>
					);
				})}
			</div>
			<div style={{fontFamily: JOST, fontWeight: 500, fontSize: 19, letterSpacing: '0.4em', color: C.hint, marginTop: 44, opacity: tw(f, lineAt + B(2) - B(0), lineAt + B(2) - B(0) + 14)}}>SVIF.IS</div>
		</AbsoluteFill>
	);
};

/* -------------------------------------------------------------------- film */

export const Film: React.FC = () => {
	const f = useCurrentFrame();
	const cap = (start: number, end: number) => ({inAt: start + 2, outAt: end - 12});
	return (
		<AbsoluteFill style={{background: C.cream}}>
			<Audio src={staticFile('music.mp3')} volume={(fr) => interpolate(fr, [TOTAL - 45, TOTAL - 5], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
			<Street f={f} />
			<Booklet f={f} />
			<Caption f={f} {...cap(S.street, S.tasks)} kicker="01 · Ný fyrirtæki" lines={['Hundruð *nýrra fyrirtækja*', 'í hverjum mánuði.']} />
			<Caption f={f} {...cap(S.tasks, S.offers)} kicker="02 · Verkefnin" lines={['Nýjum rekstri fylgja *ótal verkefni.*']} />
			<Caption f={f} {...cap(S.offers, S.category)} kicker="03 · Bæklingurinn" lines={['Sérkjör frá þeim', '*sem nýr rekstur þarf.*']} />
			<Caption f={f} {...cap(S.category, S.system)} kicker="04 · Flokkarnir" lines={['Eitt fyrirtæki *í hverjum flokki.*']} />
			<Caption f={f} {...cap(S.system, S.send)} kicker="05 · Kerfið" lines={['Kerfið finnur *nýskráð fyrirtæki.*']} />
			<Caption f={f} {...cap(S.send, S.outro - 8)} kicker="06 · Dreifingin" lines={['Við *sendum* bæklinginn', 'til nýrra fyrirtækja.']} sub={{text: 'Um 250 á mánuði, um allt land.', at: S.send + B(2) - B(0)}} />
			<Intro f={f} />
			<Outro f={f} />
			<AbsoluteFill style={{background: C.stageDeep, opacity: tw(f, TOTAL - 16, TOTAL - 2, 0, 1, glide)}} />
		</AbsoluteFill>
	);
};
