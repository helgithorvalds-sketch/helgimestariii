// Auraráð Kafli 1, "Við borgum skatta" (why we pay taxes) — 1080x1920 vertical cartoon short: the shared ChapterFilm
// (shared/film.tsx: the post chain, the layers, the flashes) on one world posed per frame (world.ts: the video-game shop
// Leikjabúðin inside; the Reykjavík street outside it, by day and at dusk under its lamps; Amma's living room, the
// shared stofa), the timeline (story.ts: the Skotlisti's 39 rows timed to the narration's words) and the overlay layer
// (Overlays.tsx: captions, Kári's questions on their fields, the slams, the street's service chips and the explainer
// boards, about half the chapter).
import React from "react";
import { ChapterFilm, type FilmTimeline } from "../../shared/film";
import { World } from "./world";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt, is3D } from "./story";
import { Overlays } from "./Overlays";

export const KAFLI01_FRAMES = TOTAL;

const world = () => new World();
const timeline: FilmTimeline = { SHOTS, FLASHES, layersAt, dofAt, is3D };
// the rooms and the street are metres across, Esja kilometres off: the film's ink fade is the middle ground, the street
// sets its own per frame (world.ts FAR_INK)
const INK_FADE = { fadeNear: 400, fadeFar: 2400 };
const BG = { board: "#16214a", shot: "#0d1b3d" };

export const Kafli01: React.FC = () => <ChapterFilm world={world} timeline={timeline} Overlays={Overlays} inkFade={INK_FADE} bg={BG} />;
