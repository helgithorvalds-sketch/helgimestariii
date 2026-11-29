// "Gróðurhúsaáhrif og hlýnun" (Kafli 3, the funeral for Okjökull in 2019) — 1080x1920 vertical cartoon science short:
// the shared ChapterFilm (shared/film.tsx: the post chain, the layers, the flashes) on one world posed per frame
// (world.ts: Ok's top, its ice cap before, the stone and the plaque, the far land; Sóley's room), the timeline
// (story.ts: until Task 3.2 the world sampler, one 20-frame shot per row whose world differs) and the overlay layer
// (none until Task 3.2: captions, slams and boards come with the real timeline).
import React from "react";
import { ChapterFilm, type FilmTimeline } from "../../shared/film";
import { World } from "./world";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt, is3D } from "./story";

export const KAFLI03_FRAMES = TOTAL;

const world = () => new World();
const timeline: FilmTimeline = { SHOTS, FLASHES, layersAt, dofAt, is3D };
// Ok's top is ~3 km across and the aerials look down from 2.5 km: keep the ink on far ridges a long way
const INK_FADE = { fadeNear: 1500, fadeFar: 6000 };
const BG = { board: "#16214a", shot: "#0d1b3d" };
const Overlays: React.FC = () => null;

export const Kafli03: React.FC = () => <ChapterFilm world={world} timeline={timeline} Overlays={Overlays} inkFade={INK_FADE} bg={BG} />;
