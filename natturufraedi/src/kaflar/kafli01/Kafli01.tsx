// "Ísland verður til – eldgos" (Kafli 1, Heimaey 1973) — 1080x1920 vertical cartoon science short: the shared
// ChapterFilm (shared/film.tsx: the post chain, the layers, the flashes) on one Heimaey world posed per frame
// (world.ts), the timeline built from the narration's word timings (story.ts), and the captions, slams, badges and
// explainer boards as the flat overlay layer (Overlays.tsx; "bord" shots are flat and have no 3D layer).
import React from "react";
import { ChapterFilm, type FilmTimeline } from "../../shared/film";
import { World } from "./world";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt, is3D } from "./story";
import { Overlays } from "./Overlays";

export const KAFLI01_FRAMES = TOTAL;

const world = () => new World();
const timeline: FilmTimeline = { SHOTS, FLASHES, layersAt, dofAt, is3D };
// the island is ~1.5 km across: keep the ink on far silhouettes (cones, terrain) longer than the Geysir valley does
const INK_FADE = { fadeNear: 450, fadeFar: 1500 };
const BG = { board: "#16214a", shot: "#0d1b3d" };

export const Kafli01: React.FC = () => <ChapterFilm world={world} timeline={timeline} Overlays={Overlays} inkFade={INK_FADE} bg={BG} />;
