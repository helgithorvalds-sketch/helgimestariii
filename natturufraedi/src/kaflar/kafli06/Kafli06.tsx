// "Efnin í kringum okkur" (Kafli 6: Carbfix on Hellisheiði, where carbon dioxide turned to stone; atoms, molecules,
// hamskipti and efnabreyting) — 1080x1920 vertical cartoon science short: the shared ChapterFilm (shared/film.tsx: the
// post chain, the layers, the flashes) on one world posed per frame (world.ts: the mossy lava heath with the power
// plant and its steam, the injection well in the 2012 snow, the monitoring well and its small crane in 2013, today's
// domed well houses, the cut under the injection well, Kári's kitchen), the timeline (story.ts: until Task 6.2 the
// world sampler, one 20-frame shot per row whose world differs) and the overlay layer (none until Task 6.2: captions,
// slams and boards come with the real timeline).
import React from "react";
import { ChapterFilm, type FilmTimeline } from "../../shared/film";
import { World } from "./world";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt, is3D } from "./story";

export const KAFLI06_FRAMES = TOTAL;

const world = () => new World();
const timeline: FilmTimeline = { SHOTS, FLASHES, layersAt, dofAt, is3D };
// the kitchen and the wells are metres across and the heath reaches the plant a kilometre off: the film's ink fade is
// the middle ground, each framing sets its own per frame (world.ts FAR_INK)
const INK_FADE = { fadeNear: 400, fadeFar: 2400 };
const BG = { board: "#16214a", shot: "#0d1b3d" };
const Overlays: React.FC = () => null;

export const Kafli06: React.FC = () => <ChapterFilm world={world} timeline={timeline} Overlays={Overlays} inkFade={INK_FADE} bg={BG} />;
