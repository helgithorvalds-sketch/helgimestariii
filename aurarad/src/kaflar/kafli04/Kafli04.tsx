// Auraráð Kafli 4, "Af hverju borgum við í lífeyrissjóð?" (why we pay into a pension fund) — 1080x1920 vertical
// cartoon short: the shared ChapterFilm (shared/film.tsx: the post chain, the layers, the flashes) on one world posed
// per frame (world.ts: Amma's living room, the shared stofa with her farewell bouquet; the snowy hill below Esja where
// the snowball grows on its way down), the timeline (story.ts: the Skotlisti's 39 rows timed to the narration's words)
// and the overlay layer (Overlays.tsx: captions, the questions on their fields, the slams, the badges and the explainer
// boards, more than half the chapter).
import React from "react";
import { ChapterFilm, type FilmTimeline } from "../../shared/film";
import { World } from "./world";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt, is3D } from "./story";
import { Overlays } from "./Overlays";

export const KAFLI04_FRAMES = TOTAL;

const world = () => new World();
const timeline: FilmTimeline = { SHOTS, FLASHES, layersAt, dofAt, is3D };
// the hill's own far ink fades its lines out by the trees (world.ts); the film's ink fade is past Esja
const INK_FADE = { fadeNear: 400, fadeFar: 2400 };
const BG = { board: "#16214a", shot: "#0d1b3d" };

export const Kafli04: React.FC = () => <ChapterFilm world={world} timeline={timeline} Overlays={Overlays} inkFade={INK_FADE} bg={BG} />;
