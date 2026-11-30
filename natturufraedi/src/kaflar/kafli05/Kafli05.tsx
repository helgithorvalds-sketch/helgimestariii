// "Rafmagn, segulmagn og norðurljós" (Kafli 5: the static spark from a wool hat, scaled up to the northern lights
// over Akureyri) — 1080x1920 vertical cartoon science short: the shared ChapterFilm (shared/film.tsx: the post chain,
// the layers, the flashes) on one world posed per frame (world.ts: Sóley's room, the shared herbergi, standing in her
// house in Akureyri, the shared himinn, on a frosty January evening under the aurora), the timeline (story.ts: until
// Task 5.2 the world sampler, one 20-frame shot per row whose world differs) and the overlay layer (none until Task
// 5.2: captions, slams and boards come with the real timeline).
import React from "react";
import { ChapterFilm, type FilmTimeline } from "../../shared/film";
import { World } from "./world";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt, is3D } from "./story";

export const KAFLI05_FRAMES = TOTAL;

const world = () => new World();
const timeline: FilmTimeline = { SHOTS, FLASHES, layersAt, dofAt, is3D };
// the room is metres across and the town and its mountains kilometres off: the film's ink fade is the middle ground,
// each outdoor framing widens it per frame (world.ts FAR_INK)
const INK_FADE = { fadeNear: 400, fadeFar: 2400 };
const BG = { board: "#16214a", shot: "#0d1b3d" };
const Overlays: React.FC = () => null;

export const Kafli05: React.FC = () => <ChapterFilm world={world} timeline={timeline} Overlays={Overlays} inkFade={INK_FADE} bg={BG} />;
