// Auraráð Kafli 2, "Hvað færðu útborgað?" (what lands in your account) — 1080x1920 vertical cartoon short: the shared
// ChapterFilm (shared/film.tsx: the post chain, the layers, the flashes) on one world posed per frame (world.ts: the
// supermarket where Sóley works the till, with its stockroom; Amma's living room, the shared stofa), the timeline
// (story.ts: the Skotlisti's 38 rows timed to the narration's words) and the overlay layer (Overlays.tsx: captions,
// Sóley's questions on their fields, the slams and badges, and the explainer boards, the payslip read line by line:
// about three quarters of the chapter).
import React from "react";
import { ChapterFilm, type FilmTimeline } from "../../shared/film";
import { World } from "./world";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt, is3D } from "./story";
import { Overlays } from "./Overlays";

export const KAFLI02_FRAMES = TOTAL;

const world = () => new World();
const timeline: FilmTimeline = { SHOTS, FLASHES, layersAt, dofAt, is3D };
// the shop and the room are metres across: the film's ink fade is far past them
const INK_FADE = { fadeNear: 400, fadeFar: 2400 };
const BG = { board: "#16214a", shot: "#0d1b3d" };

export const Kafli02: React.FC = () => <ChapterFilm world={world} timeline={timeline} Overlays={Overlays} inkFade={INK_FADE} bg={BG} />;
