// Every chapter's timeline by composition id, for tools/export_shots.ts (shots.json for the mix, the QA and the
// final render). A static table: a new chapter adds one line here when its story.ts and cues.ts exist (Recipe W).
import * as K01 from "./kafli01/story";
import { CUES as K01_CUES } from "./kafli01/cues";
import * as K02 from "./kafli02/story";
import { CUES as K02_CUES } from "./kafli02/cues";
import * as K03 from "./kafli03/story";
import { CUES as K03_CUES } from "./kafli03/cues";
import * as K04 from "./kafli04/story";
import { CUES as K04_CUES } from "./kafli04/cues";
import * as K05 from "./kafli05/story";
import * as K06 from "./kafli06/story";
import * as K07 from "./kafli07/story";

/** a shot as shots.json lists it */
export type RegistryShot = {
  id: number; a: number; b: number; row?: number; scene: string; light: string; set?: string;
  anchor?: { word: string; nth: number };
};
/** an overlay cue as shots.json lists it */
export type RegistryCue = { kind: string; id: string; word: string; nth: number; lead: number; a: number; b: number };
export type ChapterTimeline = {
  SHOTS: RegistryShot[]; TOTAL: number; XFADE: Record<number, number>; FLASHES: number[]; FPS: number;
  CUES: RegistryCue[];
};

export const REGISTRY: Record<string, ChapterTimeline> = {
  Kafli01: { SHOTS: K01.SHOTS, TOTAL: K01.TOTAL, XFADE: K01.XFADE, FLASHES: K01.FLASHES, FPS: K01.FPS, CUES: K01_CUES },
  Kafli02: { SHOTS: K02.SHOTS, TOTAL: K02.TOTAL, XFADE: K02.XFADE, FLASHES: K02.FLASHES, FPS: K02.FPS, CUES: K02_CUES },
  // the world sampler (Task 3.1) until Task 3.2's timeline and cues.ts
  Kafli03: { SHOTS: K03.SHOTS, TOTAL: K03.TOTAL, XFADE: K03.XFADE, FLASHES: K03.FLASHES, FPS: K03.FPS, CUES: K03_CUES },
  // the world sampler (Task 4.1) until Task 4.2's timeline and cues.ts
  Kafli04: { SHOTS: K04.SHOTS, TOTAL: K04.TOTAL, XFADE: K04.XFADE, FLASHES: K04.FLASHES, FPS: K04.FPS, CUES: K04_CUES },
  // the world sampler (Task 5.1) until Task 5.2's timeline and cues.ts
  Kafli05: { SHOTS: K05.SHOTS, TOTAL: K05.TOTAL, XFADE: K05.XFADE, FLASHES: K05.FLASHES, FPS: K05.FPS, CUES: [] },
  // the world sampler (Task 6.1) until Task 6.2's timeline and cues.ts
  Kafli06: { SHOTS: K06.SHOTS, TOTAL: K06.TOTAL, XFADE: K06.XFADE, FLASHES: K06.FLASHES, FPS: K06.FPS, CUES: [] },
  // the world sampler (Task 7.1) until Task 7.2's timeline and cues.ts
  Kafli07: { SHOTS: K07.SHOTS, TOTAL: K07.TOTAL, XFADE: K07.XFADE, FLASHES: K07.FLASHES, FPS: K07.FPS, CUES: [] },
};
