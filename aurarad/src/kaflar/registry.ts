// Every chapter's timeline by composition id, for tools/export_shots.ts (shots.json for the mix, the QA and the
// final render). A new chapter adds one line here when its story.ts and cues.ts exist.
import * as K01 from "./kafli01/story";
import { CUES as K01_CUES } from "./kafli01/cues";
import * as K02 from "./kafli02/story";
import { CUES as K02_CUES } from "./kafli02/cues";
import * as K03 from "./kafli03/story";
import { CUES as K03_CUES } from "./kafli03/cues";
import * as K04 from "./kafli04/story";
import { CUES as K04_CUES } from "./kafli04/cues";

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
  // the world sampler until the chapter's timeline and cues.ts
  Kafli01: { SHOTS: K01.SHOTS, TOTAL: K01.TOTAL, XFADE: K01.XFADE, FLASHES: K01.FLASHES, FPS: K01.FPS, CUES: K01_CUES },
  Kafli02: { SHOTS: K02.SHOTS, TOTAL: K02.TOTAL, XFADE: K02.XFADE, FLASHES: K02.FLASHES, FPS: K02.FPS, CUES: K02_CUES },
  Kafli03: { SHOTS: K03.SHOTS, TOTAL: K03.TOTAL, XFADE: K03.XFADE, FLASHES: K03.FLASHES, FPS: K03.FPS, CUES: K03_CUES },
  Kafli04: { SHOTS: K04.SHOTS, TOTAL: K04.TOTAL, XFADE: K04.XFADE, FLASHES: K04.FLASHES, FPS: K04.FPS, CUES: K04_CUES },
};
