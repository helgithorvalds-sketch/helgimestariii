// "Jöklar og ytri öfl" (Kafli 2, Skeiðarárhlaup 1996) — 1080x1920 vertical cartoon science short: the shared
// ChapterFilm (shared/film.tsx: the post chain, the layers, the flashes) on one Skeiðarársandur world posed per frame
// (world.ts), the timeline (story.ts: until Task 2.2 the world sampler, one 20-frame shot per 3D scene) and the
// overlay layer (none until Task 2.2: captions, slams and boards come with the real timeline).
import React from "react";
import { ChapterFilm, type FilmTimeline } from "../../shared/film";
import { World } from "./world";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt, is3D } from "./story";

export const KAFLI02_FRAMES = TOTAL;

const world = () => new World();
const timeline: FilmTimeline = { SHOTS, FLASHES, layersAt, dofAt, is3D };
// the plain is ~10 km across and the aerial looks down from 2.3 km: keep the ink on far silhouettes a long way
const INK_FADE = { fadeNear: 1500, fadeFar: 6000 };
const BG = { board: "#16214a", shot: "#0d1b3d" };
const Overlays: React.FC = () => null;

export const Kafli02: React.FC = () => <ChapterFilm world={world} timeline={timeline} Overlays={Overlays} inkFade={INK_FADE} bg={BG} />;
