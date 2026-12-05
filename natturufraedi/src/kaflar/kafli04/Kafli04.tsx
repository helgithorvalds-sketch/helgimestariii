// "Orka – jarðhiti og vatnsafl" (Kafli 4: the rotten-egg shower, the hot water of 1930, the bike's hot brakes and the
// hydropower plant) — 1080x1920 vertical cartoon science short: the shared ChapterFilm (shared/film.tsx: the post
// chain, the layers, the flashes) on one world posed per frame (world.ts: today's bathroom and kitchen, Reykjavík and
// Þvottalaugar in 1930, the classroom, the long hill, the reservoir, the cut and the machine hall), the timeline from
// the narration's words (story.ts) and the overlay layer (Overlays.tsx: captions, slams, badges, the stamp, the burst,
// Kári's inset and the explainer boards, timed from cues.ts).
import React from "react";
import { ChapterFilm, type FilmTimeline } from "../../shared/film";
import { World } from "./world";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt, is3D } from "./story";
import { Overlays } from "./Overlays";

export const KAFLI04_FRAMES = TOTAL;

const world = () => new World();
const timeline: FilmTimeline = { SHOTS, FLASHES, layersAt, dofAt, is3D };
// the rooms are metres across and the maps look down from kilometres: the film's ink fade is the middle ground, each
// outdoor set widens it per frame (world.ts FAR_INK)
const INK_FADE = { fadeNear: 400, fadeFar: 2400 };
const BG = { board: "#16214a", shot: "#0d1b3d" };

export const Kafli04: React.FC = () => <ChapterFilm world={world} timeline={timeline} Overlays={Overlays} inkFade={INK_FADE} bg={BG} />;
