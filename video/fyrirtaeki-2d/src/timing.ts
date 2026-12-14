import {Easing, interpolate, spring} from 'remotion';
import beats from './beats.json';

export const FPS = 30;

// librosa finds a steady grid once the percussion enters; the solo-piano intro
// has no detectable beats, so the grid is extended backwards at the same period.
const period = (beats.beats[beats.beats.length - 1] - beats.beats[0]) / (beats.beats.length - 1);
const first = beats.beats[beats.downbeatPhase];
const origin = first - Math.floor(first / (period * 4)) * period * 4;

/** Frame of the k-th beat (fractions allowed). */
export const B = (k: number) => Math.round((origin + k * period) * FPS);
/** Frame of the n-th bar's downbeat (4/4). */
export const BAR = (n: number) => B(n * 4);

export const TOTAL = Math.round(41.5 * FPS);

/** Scene starts, all on downbeats. */
export const S = {
	intro: 0,
	street: BAR(3),
	tasks: BAR(5),
	offers: BAR(7),
	category: BAR(9),
	system: BAR(11),
	send: BAR(13),
	outro: BAR(15),
};

export const glide = Easing.bezier(0.65, 0, 0.35, 1);
export const arrive = Easing.bezier(0.19, 1, 0.22, 1);
export const curtain = Easing.bezier(0.76, 0, 0.24, 1);

export const tw = (f: number, a: number, b: number, from = 0, to = 1, easing = arrive) =>
	interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

export const pop = (f: number, at: number, damping = 13) =>
	f < at ? 0 : spring({frame: f - at, fps: FPS, config: {damping, stiffness: 170, mass: 0.7}});
