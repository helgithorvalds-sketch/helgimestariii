import React from 'react';
import {Composition, continueRender, delayRender} from 'remotion';
import '@fontsource/jost/300.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import {Film} from './Film';
import {Film3D} from './Film3D';
import {FilmHeimili} from './FilmHeimili';
import {FPS, TOTAL} from './timing';

const fontsReady = delayRender('fonts');
Promise.all(
	[
		'300 20px Jost',
		'400 20px Jost',
		'500 20px Jost',
		'400 20px "Instrument Serif"',
		'italic 400 20px "Instrument Serif"',
		'400 20px Inter',
		'500 20px Inter',
	].map((f) => document.fonts.load(f, 'Íslenskt þæö ÁÐ 250')),
).then(() => continueRender(fontsReady));

export const Root: React.FC = () => (
	<>
		<Composition id="Fyrirtaeki" component={Film} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
		<Composition id="Fyrirtaeki3D" component={Film3D} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
		<Composition id="Heimili3D" component={FilmHeimili} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
	</>
);
