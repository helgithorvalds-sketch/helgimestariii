// "Hafið og lífríki þess" (Kafli 7: the puffling rescue in Vestmannaeyjar, and the food chain under it) — 1080x1920
// vertical cartoon science short: the shared ChapterFilm (shared/film.tsx: the post chain, the layers, the flashes) on
// one world posed per frame (world.ts: Heimaey today, the pilot's island with its street lamps and quay lights, its
// puffin slope on Heimaklettur and Höfðavík's beach; Amma's living room by night, the shared stofa; the sea off the
// islands under water), the timeline (story.ts: until Task 7.2 the world sampler, one 20-frame shot per 3D row) and the
// overlay layer (none until Task 7.2: captions, slams and boards come with the real timeline).
import React from "react";
import { ChapterFilm, type FilmTimeline } from "../../shared/film";
import { World } from "./world";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt, is3D } from "./story";

export const KAFLI07_FRAMES = TOTAL;

const world = () => new World();
const timeline: FilmTimeline = { SHOTS, FLASHES, layersAt, dofAt, is3D };
// the street and the room are metres across, the island kilometres: the film's ink fade is the middle ground, each
// place sets its own per frame (world.ts FAR_INK)
const INK_FADE = { fadeNear: 400, fadeFar: 2400 };
const BG = { board: "#16214a", shot: "#0d1b3d" };
const Overlays: React.FC = () => null;

export const Kafli07: React.FC = () => <ChapterFilm world={world} timeline={timeline} Overlays={Overlays} inkFade={INK_FADE} bg={BG} />;
