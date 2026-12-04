// Auraráð Kafli 3, "Uppsafnaður persónuafsláttur" (the saved-up personal allowance) — 1080x1920 vertical cartoon short: the shared
// ChapterFilm (shared/film.tsx: the post chain, the layers, the flashes) on one world posed per frame (world.ts: the
// supermarket where Kári and Sóley stack shelves, with its stockroom (Kafli 2's set); Amma's living room, the shared stofa), the timeline
// (story.ts: the Skotlisti's 36 rows timed to the narration's words) and the overlay layer (Overlays.tsx: captions, the
// questions on their fields, the slams, the chips, and the explainer boards and phone close-ups, well over half the
// chapter).
import React from "react";
import { ChapterFilm, type FilmTimeline } from "../../shared/film";
import { World } from "./world";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt, is3D } from "./story";
import { Overlays } from "./Overlays";

export const KAFLI03_FRAMES = TOTAL;

const world = () => new World();
const timeline: FilmTimeline = { SHOTS, FLASHES, layersAt, dofAt, is3D };
// the shop and the room are metres across: the film's ink fade is far past them
const INK_FADE = { fadeNear: 400, fadeFar: 2400 };
const BG = { board: "#16214a", shot: "#0d1b3d" };

export const Kafli03: React.FC = () => <ChapterFilm world={world} timeline={timeline} Overlays={Overlays} inkFade={INK_FADE} bg={BG} />;
