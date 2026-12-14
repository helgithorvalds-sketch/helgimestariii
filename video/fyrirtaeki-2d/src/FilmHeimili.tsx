import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C, Caption, JOST, Outro, SERIF, STAGE_GRADIENT} from './Film';
import {B, curtain, glide, S, TOTAL, tw} from './timing';

/**
 * Homeowner film ("Nýi kaflinn"): 3D plates rendered in Blender
 * (../heimili-3d/build_scene.py) on the shared beat grid, with the type,
 * counter and end card composited here. Copy follows svif.is.
 */
export const FilmHeimili: React.FC = () => {
	const f = useCurrentFrame();
	const cap = (start: number, end: number) => ({inAt: start + 2, outAt: end - 12});
	// curtain rises over the hard cut from the dark intro set to the street
	const cover = tw(f, S.street - 13, S.street, 100, 0, curtain) - tw(f, S.street, S.street + 16, 0, 100, curtain);
	const found = [1, 2, 3].filter((n) => f >= S.system + B(n) - B(0)).length;
	return (
		<AbsoluteFill style={{background: C.cream}}>
			<Audio src={staticFile('music.mp3')} volume={(fr) => interpolate(fr, [TOTAL - 45, TOTAL - 5], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
			<OffthreadVideo src={staticFile('plates-heimili.mp4')} muted style={{width: 1920, height: 1080}} />

			<Caption f={f} inAt={B(1.5)} outAt={S.street - 14} kicker="SVIF · Nýi kaflinn" lines={['Við tengjum ykkur við', '*alla nýja húseigendur*', 'á höfuðborgarsvæðinu.']} dark align="left" top={360} />
			<Caption f={f} {...cap(S.street + 8, S.tasks)} kicker="01 · Nýir húseigendur" lines={['Hundruð *nýrra húseigenda*', 'í hverjum mánuði.']} />
			<Caption f={f} {...cap(S.tasks, S.offers)} kicker="02 · Verkefnin" lines={['Nýju heimili fylgja *ótal verkefni.*']} />
			<Caption f={f} {...cap(S.offers, S.category)} kicker="03 · Bæklingurinn" lines={['Sérkjör frá þeim', '*sem nýtt heimili þarf.*']} />
			<Caption f={f} {...cap(S.category, S.system)} kicker="04 · Flokkarnir" lines={['Eitt fyrirtæki *í hverjum flokki.*']} />
			<Caption f={f} {...cap(S.system, S.send)} kicker="05 · Kerfið" lines={['Kerfið finnur *nýja húseigendur.*']} />
			<Caption f={f} {...cap(S.send, S.outro - 8)} kicker="06 · Dreifingin" lines={['Við *sendum* bæklinginn', 'heim til nýrra húseigenda.']} sub={{text: '350–500 á mánuði, á höfuðborgarsvæðinu.', at: S.send + B(2) - B(0)}} />

			{f > S.system && f < S.send + 4 ? (
				<div
					style={{
						position: 'absolute', left: 960, transform: 'translateX(-50%)', top: 226, padding: '13px 26px', borderRadius: 40, whiteSpace: 'nowrap',
						background: C.card, border: `1.5px solid ${C.sand}`, fontFamily: JOST, fontSize: 21, letterSpacing: '0.16em', color: C.ink,
						opacity: tw(f, S.system + 10, S.system + 20) * tw(f, S.send - 10, S.send, 1, 0),
					}}
				>
					<span style={{color: C.roseDeep, fontWeight: 500}}>SVIF KERFIÐ</span> · {found} NÝ HEIMILI
				</div>
			) : null}
			{f > S.send ? (
				<div style={{position: 'absolute', right: 120, top: 120, textAlign: 'right', opacity: tw(f, S.send + 22, S.send + 34) * tw(f, S.outro - 16, S.outro - 4, 1, 0)}}>
					<div style={{fontFamily: SERIF, fontSize: 96, lineHeight: 0.9, color: C.roseDeep, whiteSpace: 'nowrap'}}>
						350–{Math.round(tw(f, S.send + 22, S.send + B(5) - B(0), 350, 500, glide))}
					</div>
					<div style={{fontFamily: JOST, fontWeight: 400, fontSize: 19, letterSpacing: '0.26em', color: C.inkSoft, marginTop: 12}}>HEIMILI Á MÁNUÐI</div>
				</div>
			) : null}

			{Math.abs(cover) < 100 ? <AbsoluteFill style={{background: STAGE_GRADIENT, transform: `translateY(${cover}%)`}} /> : null}
			<Outro f={f} />
			<AbsoluteFill style={{background: C.stageDeep, opacity: tw(f, TOTAL - 16, TOTAL - 2, 0, 1, glide)}} />
		</AbsoluteFill>
	);
};
